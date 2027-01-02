"""Notify IndexNow only after the corresponding production Pages deployment."""
import json
import os
import re
import subprocess
import time
import urllib.request
import urllib.error
from xml.etree import ElementTree

HOST = "fuelingcuriosity.com"
ROOT = "https://" + HOST + "/"
KEY = "8d81661cf79d6cdfb42d858255e05d3a"
KEY_URL = ROOT + KEY + ".txt"
ENDPOINT = "https://api.indexnow.org/indexnow"


def run(*args):
    return subprocess.check_output(args, text=True).strip()


def api(path):
    return json.loads(run("gh", "api", "repos/" + os.environ["GITHUB_REPOSITORY"] + "/" + path))


def wait_for_pages(sha):
    for _ in range(60):
        if api("commits/main")["sha"] != sha:
            print("Superseded by a newer release. It will include outstanding changes.")
            return False
        runs = api("actions/runs?event=dynamic&head_sha=" + sha)["workflow_runs"]
        pages = next((r for r in runs if r["name"] == "pages build and deployment"), None)
        if pages and pages["status"] == "completed":
            if pages["conclusion"] != "success":
                raise RuntimeError("GitHub Pages did not deploy this revision")
            return True
        time.sleep(10)
    raise TimeoutError("No completed Pages deployment for " + sha)


def urls(rev):
    xml = run("git", "show", rev + ":sitemap.xml")
    result = set()
    for loc in ElementTree.fromstring(xml).findall("{*}url/{*}loc"):
        url = loc.text.strip()
        if not url.startswith(ROOT) or not re.fullmatch(r"(?:[A-Za-z0-9_/-]+\.(?:html|pdf))?", url[len(ROOT):]):
            raise ValueError("Unexpected sitemap URL " + url)
        result.add(url)
    if not result:
        raise ValueError("Empty sitemap")
    return result


def select(old, new, changed, read):
    send = old ^ new
    scripts = {p for p in changed if p.endswith(".js") and p not in ("site.js", "measure.js")}
    for url in new:
        path = url[len(ROOT):] or "index.html"
        if path in changed:
            send.add(url)
        elif scripts and path.endswith(".html"):
            sources = re.findall(r'<script[^>]*\bsrc=["\x27]([^"\x27?]+)', read(path))
            if scripts.intersection(src.lstrip("./") for src in sources):
                send.add(url)
    return send


def submit(batch):
    if not batch:
        print("No changed search URLs.")
        return
    if run("git", "show", "HEAD:" + KEY + ".txt") != KEY:
        raise RuntimeError("Published revision has a mismatched key")
    for attempt in range(6):
        try:
            probe = urllib.request.Request(KEY_URL, headers={"User-Agent": "FuelingCuriosity-IndexNow/1.0 (+https://fuelingcuriosity.com/)"})
            with urllib.request.urlopen(probe, timeout=12) as r:
                if r.geturl() == KEY_URL and r.read(128).decode().strip() == KEY:
                    break
        except urllib.error.HTTPError as error:
            if error.code == 403:
                print("::warning::Runner denied by web host. IndexNow will verify the deployed key directly.")
                break
            print("Verification file unavailable", error)
        except OSError as error:
            print("Verification file unavailable", error)
        if attempt == 5:
            raise RuntimeError("Live IndexNow key did not verify")
        time.sleep(10)
    ordered = sorted(batch)
    for start in range(0, len(ordered), 10000):
        part = ordered[start:start + 10000]
        data = dict(host=HOST, key=KEY, keyLocation=KEY_URL, urlList=part)
        request = urllib.request.Request(ENDPOINT, data=json.dumps(data).encode(),
                                         headers={"Content-Type": "application/json; charset=utf-8"})
        with urllib.request.urlopen(request, timeout=30) as r:
            if r.status not in (200, 202):
                raise RuntimeError("Unexpected response " + str(r.status))
            print("IndexNow HTTP", r.status, "for", len(part), "URLs", *part, sep="\n")
            with open(os.environ["GITHUB_STEP_SUMMARY"], "a") as summary:
                print(f"IndexNow HTTP {r.status} for {len(part)} URLs", file=summary)
                for url in part:
                    print("- " + url, file=summary)


def main():
    sha = os.environ["GITHUB_SHA"]
    if not wait_for_pages(sha):
        return
    current = urls(sha)
    previous = api("actions/workflows/indexnow.yml/runs?branch=main&event=push&status=success&per_page=100")["workflow_runs"]
    # A superseded run never submitted. Only use a baseline deployed by Pages.
    base = None
    for r in previous:
        if r["id"] == int(os.environ["GITHUB_RUN_ID"]):
            continue
        jobs = api(f"actions/runs/{r['id']}/jobs")["jobs"]
        if any(step["name"] == "Record successful notification" and step["conclusion"] == "success"
               for job in jobs for step in (job.get("steps") or [])):
            base = r["head_sha"]
            break
    if not base or os.environ.get("FULL") == "true":
        batch = current
    else:
        changed = set(run("git", "diff", "--name-only", "--no-renames", base, sha).splitlines())
        batch = select(urls(base), current, changed, lambda p: run("git", "show", sha + ":" + p))
    submit(batch)
    with open(os.environ["GITHUB_OUTPUT"], "a") as out:
        print("sent=true", file=out)


if __name__ == "__main__":
    main()

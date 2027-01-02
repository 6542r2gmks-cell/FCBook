"""Read-only checks for the public site. Do not follow redirects or submit forms."""
import datetime as dt
import json
import math
import re
import subprocess
import sys
import time
from xml.etree import ElementTree
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit, unquote
from zoneinfo import ZoneInfo

ROOT = 'https://fuelingcuriosity.com/'
TODAY = dt.datetime.now(ZoneInfo('America/Chicago')).date()


def require(ok, message):
    if not ok:
        raise ValueError(message)


def get(path):
    require(re.fullmatch(r'[a-zA-Z0-9_./-]*(?:\?[\w.=&-]+)?', path)
            and '..' not in path and not path.startswith(('/', '.', 'cdn-cgi/'))
            and (not path.startswith('api/') or path == 'api/quote'), 'Unexpected public path')
    result = subprocess.run(['curl', '-sS', '--max-time', '25', '--max-filesize', '25000000',
                             '-H', 'Cache-Control: no-cache', '-A', 'FuelingCuriosity-Health/1.0',
                             '-w', '\n%{http_code} %{content_type}', ROOT + path],
                            capture_output=True, check=True)
    body, _, meta = result.stdout.rpartition(b'\n')
    require(meta.startswith(b'200 ') and body, 'Empty response or HTTP '+meta[:3].decode())
    return body, meta.lower()


def price_ok(obj, today=TODAY):
    v = obj['price']
    d = dt.date.fromisoformat(obj['date'])
    return type(v) in (float, int) and math.isfinite(v) and v > 0 and d.isoformat() == obj['date'] and 0 <= (today-d).days <= 7


def check(path):
    body, mime = get(path)
    name = path.split('?')[0] or 'index.html'
    if name == 'api/quote':
        key = json.loads(body)['sitekey']
        require(isinstance(key, str) and key.strip(), 'Quote configuration unavailable')
    elif name == 'jet-price.json':
        require(price_ok(json.loads(body)), 'Invalid or stale benchmark')
    elif name.endswith('.html'):
        require(b'text/html' in mime, 'Expected HTML')
        if name == 'game.html':
            require(b'splash-title' in body, 'Missing game title')
            src = re.search(rb'<script[^>]+src="((?:/)?script\.js(?:\?[^"]+)?)"', body)
            require(src, 'Missing game entry point')
            check(src[1].decode().lstrip('/'))
        else:
            require(b'learn.html' in body and b'class="category"' in body, 'Missing Learn menu')
            if name in ('schools.html', 'sponsor.html'):
                require(re.search(rb'<form[^>]+id="quote"', body), 'Missing quote form')
    elif name.endswith('.pdf'):
        require(body.startswith(b'%PDF-'), 'Expected PDF')
    elif name.endswith('.js'):
        require(b'javascript' in mime and not body.lstrip().startswith(b'<'), 'Expected JavaScript')
    else:
        require(b'text/html' not in mime, 'Unexpected HTML')
    return body


class Page(HTMLParser):
    def __init__(self, data):
        super().__init__()
        self.ids, self.links, self.canonical = set(), [], []
        self.feed(data.decode())

    def handle_starttag(self, tag, attrs):
        fields = dict(attrs)
        if 'id' in fields:
            self.ids.add(fields['id'])
        if tag == 'link' and fields.get('rel') == 'canonical':
            self.canonical.append(fields.get('href'))
        if tag in ('a','link','img','script','video','source','audio','use','image'):
            link = fields.get('href') or fields.get('src')
            if link:
                self.links.append(link)


def inventory():
    pages = {p.name: Page(p.read_bytes()) for p in Path('.').glob('*.html')}
    locs = [node.text for node in ElementTree.parse('sitemap.xml').findall('{*}url/{*}loc')]
    require(len(locs) == len(set(locs)), 'Duplicate sitemap destination')
    assets = set()
    for name, page in pages.items():
        target = ROOT + ('' if name == 'index.html' else name)
        require(page.canonical == [target] and target in locs, name+' canonical or sitemap mismatch')
    for loc in locs:
        if loc == ROOT or (loc.startswith(ROOT) and loc[len(ROOT):] in pages and loc != ROOT+"index.html"):
            continue
        require(re.fullmatch(re.escape(ROOT)+r'[a-zA-Z0-9_-]+[.]pdf', loc) and
                Path(loc[len(ROOT):]).is_file(), 'Unexpected sitemap entry')
        assets.add(loc[len(ROOT):])
    directory = Path('learn.html').read_text()
    topics = re.findall(r'<div id="topic[0-9]+"><strong>(.*?)</strong>(.*?)</div>', directory, re.S)
    require(topics and topics[-1][0] == 'Reference', 'Check Learn directory')
    def links(block):
        return {urlsplit(href).path for href in re.findall(r'<a [^>]*href="([^"]+)"', block)}
    questions = [x for _, block in topics[:-1] for x in links(block)]
    require(len(set(questions)) == len(questions) and questions, 'Duplicate or missing lessons')
    label = f'Explore all {len(questions)} questions'
    require('<h2>'+label+'</h2>' in directory, 'Learn directory total')
    for name in pages:
        if name == 'game.html':
            continue
        nav = Path(name).read_text().split('<nav id="nav">')[-1].split('</nav>')[0]
        groups = re.findall(r'<details class="category"[^>]*><summary>(.*?)<b aria-hidden="true">([0-9]+)</b></summary>(.*?)</details>', nav, re.S)
        require(label in nav and len(groups) == len(topics), name+' Learn categories')
        for (heading, count, body), (title, block) in zip(groups, topics):
            require(heading == title and int(count) == len(links(block)) and
                    sorted(links(body)) == sorted(links(block)), name+' Learn mismatch in '+title)
    for name, page in pages.items():
        for href in page.links:
            u = urlsplit(urljoin(ROOT+name, href))
            if u.netloc != 'fuelingcuriosity.com' or u.scheme != 'https':
                continue
            path = unquote(u.path[1:]) or 'index.html'
            if path in pages:
                if u.fragment:
                    require(unquote(u.fragment) in pages[path].ids, name+' broken fragment to '+path)
            else:
                require(Path(path).is_file() and not path.startswith(('.', '/')) and '..' not in path,
                        name+' missing local asset '+path)
                assets.add(path)
    print('Local links checked', len(pages), 'pages and', len(assets), 'assets')
    return pages, assets


def verify(path, deep):
    data = check(path)
    if not deep or path in ('api/quote', 'jet-price.json'):
        return
    expected = Path(path or 'index.html').read_bytes()
    if not path or path.endswith('.html'):
        # Cloudflare rewrites email addresses and may append inline scripts.
        live, source = Page(data), Page(expected)
        require(source.ids <= live.ids, 'Missing deployed anchor')
        require(live.canonical == source.canonical, 'Canonical mismatch')
        def stable(page):
            return [x for x in page.links if not x.startswith(('mailto:', '/cdn-cgi/'))]
        require(stable(live) == stable(source), 'Link or asset revision mismatch')
        def nav(b):
            return re.findall(rb'<nav id="nav">.*?</nav>', b, re.S)
        require(nav(data) == nav(expected), 'Navigation mismatch')
        def content(b):
            m = re.search(rb'<main\b.*?</main>', b, re.S)
            if not m:
                return b''
            x = re.sub(rb'<(?:a|span) [^>]*data-cfemail="[^"]+"[^>]*>.*?</(?:a|span)>', b'hello@fuelingcuriosity.com', m[0])
            return re.sub(rb'(?:mailto:|/cdn-cgi/l/email-protection#)[^"]+', b'EMAIL', x)
        require(content(data) == content(expected), 'Content mismatch')
    elif path.endswith(('.css','.js','.xml')):
        require(data == expected, 'Deployed file differs from repository')


def main(mode):
    paths = {'', 'game.html', 'schools.html', 'sponsor.html', 'api/quote', 'jet-price.json'}
    deep = mode == 'release'
    if deep or mode == 'local':
        pages, assets = inventory()
        if not deep:
            return
        paths.update(pages)
        paths.update(assets)
        paths.add('sitemap.xml')

    def attempt(path):
        for retry in range(3):
            try:
                verify(path, deep)
                return 0
            except Exception as exc:
                if retry == 2:
                    print('Failed', path or '/', str(exc) if isinstance(exc, ValueError) else type(exc).__name__)
                    return 1
                time.sleep(15 if deep else 5)
    with ThreadPoolExecutor(5) as pool:
        failures = sum(pool.map(attempt, sorted(paths)))
    print('Checked', len(paths), 'public paths. Failures', failures)
    return bool(failures)


if __name__ == '__main__':
    sys.exit(main(sys.argv[1]))

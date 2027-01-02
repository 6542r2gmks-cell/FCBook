// Check the reviewed downloads without requiring Python on the CI runner.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const manifest = 'tests/resources/reviewed.json';
const output = 'test-results/guide/';
const files = ['educator-guide.pdf', 'student-worksheet.pdf', 'teacher-key.pdf',
  'fueling-curiosity-stem-activity-pack.pdf', 'refinery-coloring-book.pdf'];
const inputs = ['game.html','script.js','styles.css','run.css','units56.js','units56.css',
  'mission-question.js','tests/resources/capture.js','tests/resources/build.py',
  ...['DMSans_400Regular','DMSans_700Bold','Fraunces_700Bold'].map(n=>'media/'+n+'.woff2')];
const hash = path => createHash('sha256').update(fs.readFileSync(path)).digest('hex');
const snapshot = paths => Object.fromEntries(paths.map(path=>[path,hash(path)]));
const read = path => fs.readFileSync(path,'utf8');
if (process.argv.includes('--capture')) {
  fs.mkdirSync(output,{recursive:true});
  fs.writeFileSync(output+'inputs.json',JSON.stringify(snapshot(inputs)));
  process.exit(0);
}
for (const f of files) {
  assert(read('educators.html').includes('href="'+f+'"'), f);
  const pdf = fs.readFileSync(f);
  assert(pdf.subarray(0,5).equals(Buffer.from('%PDF-')) && pdf.length<2000000, f);
}
assert.match(read('glossary.html'),/id="term-instrument"><strong><a href="process-control\.html"/);
assert(read('script.js').includes('educator-guide.pdf?v='+read('game.html').match(/Version ([\d.]+)/)[1].replaceAll('.','')));
const actual = snapshot([...inputs,...files]);
if (process.argv.includes('--record')) {
  assert.deepEqual(snapshot(inputs),JSON.parse(read(output+'inputs.json')));
  for (const f of files) assert.equal(hash(output+f),actual[f],f);
  fs.writeFileSync(manifest,JSON.stringify(actual,null,2)+'\n');
}
assert.deepEqual(actual, JSON.parse(read(manifest)), 'Review game downloads using npm run resources:build and README');
console.log('PASS classroom resource links, size and reviewed game inputs for 5 PDFs');

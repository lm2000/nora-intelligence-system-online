import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { parse } from 'parse5';

for (const [page, image, subject] of [
  ['reproduce', 'atlas-replay', /rollback rehearsal/i],
  ['case-studies/ai-data-readiness', 'ai-data-readiness', /measurable pilot/i],
  ['use-cases', 'use-cases', /workflow examples/i],
]) {
  test(`Social preview for /${page}/`, () => {
    const doc = parse(readFileSync(`dist/${page}/index.html`, 'utf8'));
    const head = doc.childNodes.find(n => n.tagName === 'html').childNodes.find(n => n.tagName === 'head');
    const tags = head.childNodes.filter(n => n.tagName === 'meta')
      .map(n => Object.fromEntries(n.attrs.map(a => [a.name, a.value])));
    const values = key => tags.filter(t => (t.property || t.name) === key).map(t => t.content);
    const path = `/images/social/${image}.png`;
    const url = new URL(path, process.env.SITE_URL || 'https://nora-intelligence-system.com').href;
    assert.deepEqual(values('og:image'), [url]);
    assert.deepEqual(values('twitter:image'), [url]);
    assert.deepEqual(values('twitter:card'), ['summary_large_image']);
    assert.match(values('og:image:alt')[0], subject);
    assert.deepEqual(values('twitter:image:alt'), values('og:image:alt'));
    const png = readFileSync('dist' + path);
    assert.equal(png.toString('hex', 0, 8), '89504e470d0a1a0a');
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630]);
    assert.deepEqual(values('og:image:width'), ['1200']);
    assert.deepEqual(values('og:image:height'), ['630']);
  });
}

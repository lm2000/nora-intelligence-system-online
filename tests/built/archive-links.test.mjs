import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { parse } from 'parse5';

function pageLinks(file, page) {
  const links = new Map();
  function text(node) {
    return node.value ?? (node.childNodes ?? []).map(text).join('');
  }
  function visit(node) {
    if (node.tagName === 'a') {
      const href = node.attrs.find(attr => attr.name === 'href')?.value;
      if (href) links.set(text(node).trim(), new URL(href, page).href);
    }
    node.childNodes?.forEach(visit);
  }
  visit(parse(fs.readFileSync(file, 'utf8')));
  return links;
}

const prefix = (process.env.SITE_BASE || '').replace(/^\/+|\/+$/g, '');
const root = new URL(prefix ? '/' + prefix + '/' : '/', 'https://nora-intelligence-system.com');

test('archived pilot navigation stays on the offering page', () => {
  const page = new URL('archive/offerings/boutique-marketing-agency/', root);
  const links = pageLinks('dist/archive/offerings/boutique-marketing-agency/index.html', page);
  assert.equal(links.get('See the pilot flow →'), new URL('#pilot', page).href);
});

test('archived agency navigation reaches the intended pages and contact section', () => {
  const file = 'archive/use-cases/boutique-marketing-agency.html';
  const links = pageLinks(path.join('dist', file), new URL(file, root));
  for (const [label, target] of [
    ['Home', 'archive/'],
    ['Business Value', 'archive/business-value/'],
    ['Foundation', 'archive/foundation/'],
    ['Use Cases', 'use-cases/'],
    ['← Back to Use Cases', 'use-cases/'],
    ['See other use cases', 'use-cases/'],
    ['Start a conversation', 'use-cases/#workflow-contact'],
  ]) {
    assert.equal(links.get(label), new URL(target, root).href, label);
  }
});

test('checker validates fragments on the redirect destination, including missing and duplicate targets', t => {
  const output = fs.mkdtempSync(path.join(os.tmpdir(), 'nora-link-test-'));
  t.after(() => fs.rmSync(output, { recursive: true, force: true }));
  fs.cpSync('dist', output, { recursive: true });
  const link = new URL('foundation/#redirect-probe', root);
  fs.writeFileSync(path.join(output, 'probe.html'), `<a href="${link}">Probe</a>`);
  const id = '<section id="redirect-probe"></section>';
  const stub = path.join(output, 'foundation/index.html');
  const destination = path.join(output, 'architecture/index.html');
  function check(status, diagnostic) {
    const result = spawnSync(process.execPath, ['scripts/check-site.mjs', output], { encoding: 'utf8' });
    assert.equal(result.status, status, result.stderr);
    if (diagnostic) assert.match(result.stderr, diagnostic);
  }
  fs.appendFileSync(stub, id);
  check(1, /found 0 in architecture\/index\.html/);
  fs.appendFileSync(destination, id);
  check(0);
  fs.appendFileSync(destination, id);
  check(1, /found 2 in architecture\/index\.html/);
});

test('Validation run links open the corresponding Reproduce instructions', () => {
  const links = pageLinks('dist/validation/index.html', new URL('validation/', root));
  for (const [label, section] of [
    ['Run the replay', 'atlas-replay'],
    ['Run the retrieval check', 'retrieval-smoke'],
    ['Run the check', 'browser-acceptance'],
  ]) {
    assert.equal(links.get(label), new URL('reproduce/#' + section, root).href, label);
  }
});

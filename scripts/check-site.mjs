import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'parse5';

const outDir = process.argv[2] || 'dist';
const SITE_BASE = (process.env.SITE_BASE || '/').replace(/^\/+|\/+$/g, '');
const BASE_PREFIX = SITE_BASE ? '/' + SITE_BASE : '';
const PAGES_PREFIX = '/nora-intelligence-system-online/';

const primary = [
  '/', '/architecture/', '/walkthroughs/', '/use-cases/', '/founders/',
  '/decisions/', '/validation/', '/reproduce/', '/workflows/',
  '/case-studies/ai-harness-landscape/', '/case-studies/interview-preparation/',
  '/case-studies/client-research/', '/case-studies/ai-data-readiness/',
  '/case-study/', '/case-study/evolution/', '/case-study/choices/',
  '/case-study/learning/', '/case-study/career/'
];
const legacy = ['/foundation/', '/foundation/operating-principles/', '/business-value/', '/offerings/boutique-marketing-agency/', '/offerings/boutique-marketing-agency/presentation.html', '/offerings/boutique-marketing-agency/walkthrough.html', '/offerings/career-interview-system/', '/use-cases/boutique-marketing-agency.html'];

function walk(dir, arr = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, arr);
    else if (/\.html$/i.test(e.name)) arr.push(p);
  }
  return arr;
}

function stripBase(p) {
  if (BASE_PREFIX && (p === BASE_PREFIX || p.startsWith(BASE_PREFIX + '/'))) return p.substring(BASE_PREFIX.length);
  if (p.startsWith(PAGES_PREFIX)) return p.substring(PAGES_PREFIX.length - 1);
  return p;
}

const origin = 'https://nora-intelligence-system.com';
const { redirects } = JSON.parse(fs.readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));
const redirectTargets = new Map(redirects.map(({ source, destination }) => [source, destination]));

function followRedirects(url) {
  const visited = new Set();
  while (url.origin === origin && redirectTargets.has(url.pathname)) {
    if (visited.has(url.pathname)) throw new Error(`Redirect loop at ${url.pathname}`);
    visited.add(url.pathname);
    const destination = redirectTargets.get(url.pathname);
    const next = new URL(destination, url);
    if (!destination.includes('#')) next.hash = url.hash;
    url = next;
  }
  return url;
}

const htmlFiles = walk(outDir);
const documents = new Map();
const errors = [];
let checked = 0;
let fragments = 0;

for (const file of htmlFiles) {
  const targets = new Map();
  const links = [];
  function visit(node) {
    const attrs = Object.fromEntries((node.attrs ?? []).map(({ name, value }) => [name, value]));
    const names = new Set([attrs.id, node.tagName === 'a' && attrs.name]);
    for (const name of names) {
      if (name) targets.set(name, (targets.get(name) ?? 0) + 1);
    }
    for (const attr of ['href', 'src']) {
      const value = attrs[attr];
      if (!value) continue;
      const navigation = attr === 'href' && ['a', 'area'].includes(node.tagName);
      if (!navigation && /^(?:https?:)?\/\//i.test(value)) continue;
      links.push({ value, navigation });
    }
    for (const child of node.childNodes ?? []) visit(child);
  }
  visit(parse(fs.readFileSync(file, 'utf8')));
  documents.set(path.resolve(file), { links, targets });
}

for (const [file, { links }] of documents) {
  const from = path.relative(outDir, file);
  const page = new URL(BASE_PREFIX + '/' + from, origin);
  for (const { value, navigation } of links) {
    let url, pathname, fragment;
    try {
      url = new URL(value, page);
      if (url.origin !== origin) continue;
      url.pathname = stripBase(url.pathname);
      if (navigation) url = followRedirects(url);
      if (url.origin !== origin) continue;
      pathname = decodeURIComponent(url.pathname);
      fragment = decodeURIComponent(url.hash.slice(1));
    } catch (error) {
      errors.push(`Invalid URL ${value} from ${from}: ${error.message}`);
      continue;
    }
    let target = path.join(outDir, pathname);
    if (fs.statSync(target, { throwIfNoEntry: false })?.isDirectory()) target = path.join(target, 'index.html');
    if (!fs.existsSync(target)) {
      errors.push(`Missing ${value} from ${from}`);
      continue;
    }
    checked++;
    const document = documents.get(path.resolve(target));
    if (navigation && document && fragment) {
      fragments++;
      const count = document.targets.get(fragment) ?? 0;
      if (count !== 1 && !(count === 0 && fragment.toLowerCase() === 'top')) {
        errors.push(`Expected one target for ${value} from ${from}, found ${count} in ${path.relative(outDir, target)}`);
      }
    }
  }
}

for (const p of [...primary, ...legacy]) {
  let cleanP = p.startsWith(PAGES_PREFIX) ? p.substring(PAGES_PREFIX.length - 1) : p;
  cleanP = cleanP.replace(/^\/+/, '/');
  let file = path.join(outDir, cleanP === '/' ? 'index.html' : cleanP.replace(/\/$/, '/index.html').replace(/^\//, ''));
  if (!fs.existsSync(file)) errors.push(`Missing route: ${p}`);
}

if (errors.length > 0) {
  console.error(`Failed. ${errors.length} errors:`);
  for (const e of errors.slice(0, 20)) console.error(`- ${e}`);
  process.exit(1);
}
console.log(`Success. ${checked} links checked, including ${fragments} section links, across ${htmlFiles.length} files. Primary and legacy paths verified.`);

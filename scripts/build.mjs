#!/usr/bin/env node
// Validates every demo and generates demos.js + the DEMOS.md table from the demo:* metas in demos/<slug>/index.html.
// Usage: node scripts/build.mjs [--check | --only-validate | --self-test] [--root <dir>]
// Node 20, no dependencies.
import { readFileSync, writeFileSync, readdirSync, existsSync, statSync, mkdtempSync, mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE = 'https://spro1.github.io/three-wonders/';
const CDN = 'https://cdn.jsdelivr.net/npm/three@0.170.0/';
const NPM = 'https://cdn.jsdelivr.net/npm/';
// One row per engine: key -> [label, the only URL prefix it may load (none = no network at all)].
const ENGINES = {
  three: ['Three.js', CDN], babylon: ['Babylon.js', NPM + 'babylonjs@9.39.0/'], playcanvas: ['PlayCanvas', NPM + 'playcanvas@2.24.4/'],
  ogl: ['OGL', NPM + 'ogl@1.0.11/'], p5: ['p5.js', NPM + 'p5@2.4.0/'], webgl2: ['WebGL2'], webgpu: ['WebGPU'],
  canvas2d: ['Canvas 2D'], css: ['CSS'], svg: ['SVG'],
};
const IMPORT_MAP = `<script type="importmap">{"imports":{"three":"${CDN}build/three.module.js","three/addons/":"${CDN}examples/jsm/"}}</script>`;
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const KB = 1024;
// Demos run on the gallery's origin, so no network, storage or code-eval APIs. Reviewers still read every demo.
const BANNED = [
  ['fetch(', /\bfetch\s*\(/], ['XMLHttpRequest', /XMLHttpRequest/], ['WebSocket', /WebSocket/],
  ['EventSource', /EventSource/], ['sendBeacon', /sendBeacon/], ['document.cookie', /document\s*\.\s*cookie/],
  ['localStorage', /localStorage/], ['sessionStorage', /sessionStorage/], ['indexedDB', /indexedDB/],
  ['importScripts', /importScripts/], ['eval(', /\beval\s*\(/], ['new Function(', /new\s+Function\s*\(/],
  ['dynamic import()', /\bimport\s*\(/],
];

const ENT = { amp: '&', quot: '"', lt: '<', gt: '>', '#39': "'" };
function parseMetas(html) {
  const out = {};
  for (const [, k, v] of html.matchAll(/<meta\s+name="demo:([a-z-]+)"\s+content="([^"]*)"\s*\/?>/g))
    out[k] = v.replace(/&(amp|quot|lt|gt|#39);/g, (_, e) => ENT[e]).replace(/\s+/g, ' ').trim();
  return out;
}

// Every absolute URL must start with the engine's pinned prefix. The author-url meta and XML namespaces are exempt.
function badUrls(html, prefix) {
  const text = html.replace(/<meta\s+name="demo:author-url"[^>]*>/g, '').replace(/\\/g, ''); // unescape "https:\/\/"
  const bad = [];
  for (const [u] of text.matchAll(/https?:\/\/[^\s"'`<>()]+/gi)) {
    if (u.startsWith('http://www.w3.org/')) continue;
    let ok = false;
    try { ok = !!prefix && new URL(u).href.startsWith(prefix); } catch {} // URL() resolves "../" tricks
    if (!ok) bad.push(u);
  }
  for (const [u] of text.matchAll(/["'`(=]\s*(\/\/[\w-]+\.[\w.-]+)/g)) bad.push(u.replace(/^[^/]*/, '')); // protocol-relative
  return bad;
}

function validate(root, slug, html) {
  const p = [], m = parseMetas(html);
  if (!SLUG.test(slug)) p.push('folder name must be lowercase letters/digits joined by single hyphens, e.g. demos/my-demo/');
  for (const k of ['title', 'description', 'tags', 'engine', 'author', 'added'])
    if (!m[k]) p.push(`missing or empty <meta name="demo:${k}" content="..."> in <head> (copy the block from demos/_template/index.html)`);
  if (m.author === 'Your Name') p.push('replace the placeholder metadata from demos/_template/index.html with your own');
  if (m.description?.length > 140) p.push(`demo:description is ${m.description.length} characters; shorten it to 140 or fewer`);
  const tags = (m.tags || '').split(',').map(t => t.trim()).filter(Boolean);
  if (m.tags && (tags.length < 1 || tags.length > 3)) p.push(`demo:tags has ${tags.length} tags; use 1-3 comma-separated techniques`);
  if (m.added && !/^\d{4}-\d{2}-\d{2}$/.test(m.added)) p.push('demo:added must be a date like 2026-12-13 (YYYY-MM-DD)');
  const eng = ENGINES[m.engine];
  if (m.engine && !eng) p.push(`unknown demo:engine "${m.engine}"; use one of: ${Object.keys(ENGINES).join(', ')} (see CONTRIBUTING.md)`);
  const url = m['author-url'];
  if (url && !/^https:\/\/[^\s"'<>]+$/.test(url)) p.push('demo:author-url must be a plain https:// link (or remove the meta)');
  const shot = join(root, 'demos', slug, 'thumb.jpg');
  if (!existsSync(shot)) p.push('missing thumb.jpg; add a 960x540 JPEG screenshot of your demo next to index.html');
  else if (statSync(shot).size > 400 * KB) p.push(`thumb.jpg is ${Math.round(statSync(shot).size / KB)} KB; compress it to 400 KB or less`);
  for (const f of readdirSync(join(root, 'demos', slug)))
    if (!['index.html', 'thumb.jpg', '.DS_Store'].includes(f)) p.push(`unexpected file ${f}; a demo folder holds only index.html and thumb.jpg`);
  const size = Buffer.byteLength(html);
  if (size > 300 * KB) p.push(`file is ${Math.round(size / KB)} KB; keep it to 300 KB or less`);
  if (m.engine === 'three' && !html.includes(IMPORT_MAP)) p.push(`must contain this exact import map line (copy it from demos/_template/index.html): ${IMPORT_MAP}`);
  if (!html.includes('href="../../"')) p.push('add the overlay link back to the gallery: <a class="ui back" href="../../">');
  for (const u of badUrls(html, eng?.[1]))
    p.push(`external URL not allowed: ${u}. ${eng?.[1] ? `Only ${eng[1]} may be loaded` : 'This engine loads nothing from the network'}; generate assets in code and put credits in your PR description`);
  for (const [name, re] of BANNED)
    if (re.test(html)) p.push(`${name} is not allowed: demos may not use network, storage or code-eval APIs`);
  const entry = { slug, title: m.title, desc: m.description, tags, engine: m.engine, author: m.author };
  if (url) entry.authorUrl = url;
  entry.added = m.added;
  return { problems: p, entry };
}

const cell = s => String(s ?? '').replace(/\|/g, '\\|');
const md = s => cell(s).replace(/([[\]])/g, '\\$1');

const MARKERS = /<!-- demos:start -->[\s\S]*?<!-- demos:end -->/;
const DEMOS_MD = `# All demos\n\nEvery demo in the gallery, oldest first. See them running in the [live gallery](${SITE}).\n\n<!-- demos:start -->\n<!-- demos:end -->\n`;

function render(entries, list) {
  const js = '// GENERATED by scripts/build.mjs — do not edit. Metadata lives in each demo\'s <meta name="demo:*"> tags.\n'
    + 'window.ENGINES = ' + JSON.stringify(Object.fromEntries(Object.entries(ENGINES).map(([k, [label]]) => [k, label]))) + ';\n'
    + 'window.DEMOS = [\n' + entries.map(e => '  ' + JSON.stringify(e) + ',\n').join('') + '];\n';
  const rows = entries.map((e, i) => `| [<img src="demos/${e.slug}/thumb.jpg" width="160">](${SITE}demos/${e.slug}/) | ${i + 1} | [${md(e.title)}](${SITE}demos/${e.slug}/) | ${cell(e.desc)} | ${cell(e.tags.join(', '))} | ${cell(ENGINES[e.engine]?.[0] ?? e.engine)} | `
    + (e.authorUrl ? `[${md(e.author)}](${e.authorUrl})` : md(e.author)) + ' |');
  const table = ['<!-- demos:start -->', '| | # | Demo | Description | Techniques | Engine | Author |', '|---|---|------|-------------|------------|--------|--------|', ...rows, '<!-- demos:end -->'].join('\n');
  return { js, list: list.replace(MARKERS, () => table) };
}

function scan(root) {
  const problems = [], entries = [];
  for (const d of readdirSync(join(root, 'demos'), { withFileTypes: true }).filter(d => !d.name.startsWith('_') && d.name !== '.DS_Store').sort((a, b) => a.name.localeCompare(b.name))) {
    const index = join(root, 'demos', d.name, 'index.html');
    if (!d.isDirectory()) { problems.push(`demos/${d.name}: stray file; each demo is a folder demos/<slug>/ with index.html and thumb.jpg`); continue; }
    if (!existsSync(index)) { problems.push(`demos/${d.name}/: missing index.html`); continue; }
    const { problems: p, entry } = validate(root, d.name, readFileSync(index, 'utf8'));
    problems.push(...p.map(msg => `demos/${d.name}/: ${msg}`));
    entries.push(entry);
  }
  entries.sort((a, b) => (a.added || '').localeCompare(b.added || '') || a.slug.localeCompare(b.slug));
  return { problems, entries };
}

function main(args) {
  const ri = args.indexOf('--root');
  const root = ri >= 0 ? args[ri + 1] : join(dirname(fileURLToPath(import.meta.url)), '..');
  const { problems, entries } = scan(root);
  const listPath = join(root, 'DEMOS.md'), jsPath = join(root, 'demos.js');
  const list = existsSync(listPath) ? readFileSync(listPath, 'utf8') : '';
  if (list && !MARKERS.test(list)) problems.push('DEMOS.md: missing <!-- demos:start --> / <!-- demos:end --> markers');
  if (args.includes('--only-validate')) return done(problems, `${entries.length} demos valid.`);
  const out = render(entries, list || DEMOS_MD);
  const oldJs = existsSync(jsPath) ? readFileSync(jsPath, 'utf8') : '';
  if (args.includes('--check')) {
    if (out.js !== oldJs) problems.push('demos.js: out of date; run node scripts/build.mjs');
    if (out.list !== list) problems.push('DEMOS.md: demo table out of date; run node scripts/build.mjs');
    return done(problems, `${entries.length} demos valid, generated files up to date.`);
  }
  if (problems.length) return done(problems);
  if (out.js !== oldJs) writeFileSync(jsPath, out.js);
  if (out.list !== list) writeFileSync(listPath, out.list);
  done(problems, `${entries.length} demos built.`);
}

function done(problems, ok) {
  if (problems.length) {
    console.error(problems.join('\n') + `\n\n${problems.length} problem(s). See CONTRIBUTING.md.`);
    process.exit(1);
  }
  console.log(ok);
}

function selfTest() {
  const assert = (c, msg) => { if (!c) throw new Error('self-test failed: ' + msg); };
  const m = parseMetas('<meta name="demo:title" content="A &amp; B">\n<meta name="demo:tags" content="X, Y">');
  assert(m.title === 'A & B' && m.tags === 'X, Y', 'meta parser');
  assert(badUrls(`<script src="${CDN}build/three.module.js"></script><svg xmlns="http://www.w3.org/2000/svg">`, CDN).length === 0, 'allowed URLs');
  assert(badUrls('<meta name="demo:author-url" content="https://github.com/me">').length === 0, 'author-url exempt');
  assert(badUrls(`img.src = "https:\\/\\/evil.example/x.png"; s.src = "${CDN}../evil@1/x.js"; u = '//evil.example/a'`, CDN).length === 3, 'blocked URLs');
  const babylon = ENGINES.babylon[1];
  assert(badUrls(`<script src="${babylon}babylon.js"></script>`, babylon).length === 0 && badUrls(`<script src="${CDN}build/three.module.js"></script>`, babylon).length === 1, 'per-engine prefix');
  assert(badUrls(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"></svg>`).length === 0 && badUrls(`<img src="${CDN}x.png">`).length === 1, 'no-library engines load nothing');
  const tmp = mkdtempSync(join(tmpdir(), 'tw-'));
  mkdirSync(join(tmp, 'demos', 'x'), { recursive: true });
  writeFileSync(join(tmp, 'demos', 'x', 'index.html'), ''); writeFileSync(join(tmp, 'demos', 'x', 'extra.png'), '');
  writeFileSync(join(tmp, 'demos', 'stray.html'), '');
  const v = h => validate(tmp, 'x', h).problems.join('\n');
  assert(/unknown demo:engine "unity"; use one of: three, babylon/.test(v('<meta name="demo:engine" content="unity">')), 'unknown engine');
  assert(/missing or empty <meta name="demo:engine"/.test(v('')), 'engine required');
  assert(/exact import map/.test(v('<meta name="demo:engine" content="three">')) && !/exact import map/.test(v('<meta name="demo:engine" content="webgpu">')), 'import map only for three');
  const msgs = scan(tmp).problems.join('\n');
  rmSync(tmp, { recursive: true });
  assert(/unexpected file extra\.png/.test(msgs) && /demos\/stray\.html: stray file/.test(msgs) && /missing thumb\.jpg/.test(msgs), 'folder layout checks');
  console.log('self-test passed');
}

process.argv.includes('--self-test') ? selfTest() : main(process.argv.slice(2));

// Generates the static site from content/ modules.
// Usage: node tools/build.mjs
// Output (committed, so GitHub Pages needs no build step):
//   index.html, setup.html, glossary.html, days/day-NN.html, projects/*.html,
//   assets/data/manifest.json, assets/data/review-bank.json
import { readdir, writeFile, mkdir, readFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pad = (n) => String(n).padStart(2, '0');
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const slugify = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

async function loadDir(dir) {
  const abs = path.join(ROOT, dir);
  const files = (await readdir(abs)).filter((f) => f.endsWith('.mjs')).sort();
  return Promise.all(files.map(async (f) => (await import(pathToFileURL(path.join(abs, f)).href)).default));
}
async function out(rel, text) {
  const file = path.join(ROOT, rel);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, text.replace(/\r\n/g, '\n'), 'utf8');
}

const progress = JSON.parse(await readFile(path.join(ROOT, 'progress.json'), 'utf8'));
const phaseOf = (id) => progress.phases.find((p) => p.id === id);
const days = (await loadDir('content/days')).sort((a, b) => a.day - b.day);
const projects = await loadDir('content/projects');
const baseline = (await import(pathToFileURL(path.join(ROOT, 'content/baseline.mjs')).href)).default;
const setup = (await import(pathToFileURL(path.join(ROOT, 'content/setup.mjs')).href)).default;
const dayByNum = new Map(days.map((d) => [d.day, d]));
const dayUrl = (n) => `days/day-${pad(n)}.html`;

// ---------- layout ----------
function layout({ title, root, kind, body, attrs = '', description = '' }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description || 'White Knight: a hands-on 60-day cybersecurity course.')}">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ctext y='.9em' font-size='90'%3E%E2%99%9E%3C/text%3E%3C/svg%3E">
<link rel="stylesheet" href="${root}assets/css/site.css">
<script>try{var t=localStorage.getItem('wk-theme');if(t)document.documentElement.dataset.theme=t;}catch(e){}</script>
</head>
<body data-root="${root}" data-kind="${kind}"${attrs}>
<a class="skip" href="#main">Skip to content</a>
<header class="topbar">
  <div class="topbar-in">
    <a class="brand" href="${root}index.html"><span class="brand-mark" aria-hidden="true">♞</span> White Knight</a>
    <nav class="topnav" aria-label="Site">
      <a href="${root}index.html">Dashboard</a>
      <a href="${root}setup.html">Lab setup</a>
      <a href="${root}glossary.html">Glossary</a>
    </nav>
    <button class="theme-toggle" type="button" aria-label="Toggle dark mode" title="Toggle theme">◐</button>
  </div>
</header>
<main id="main" class="wrap">
${body}
</main>
<footer class="foot">
  <div class="wrap">Only test what you're authorized to test: your own lab, deliberately vulnerable platforms, your own projects, or an in-scope program after reading its rules. <a href="${root}days/day-01.html#roe">Rules of engagement</a></div>
</footer>
<script src="${root}assets/js/site.js" defer></script>
</body>
</html>
`;
}

function startBox(cmd, what) {
  return `<aside class="start-box" aria-label="Start">
  <div>
    <h2>Start ${esc(what)}</h2>
    <p>In PowerShell, in your clone (<code>D:\\white-knight</code>):</p>
    <div class="cmd"><code>${esc(cmd)}</code><button class="copy" type="button" data-copy="${esc(cmd)}">Copy</button></div>
    <p class="muted small">Marks it in progress, commits and pushes, so the reminder knows. Finishing goes through a Claude Code session, which checks the completion bar.</p>
  </div>
</aside>`;
}

function hintBlock(hints) {
  const labels = ['Where to look', 'Stronger nudge', 'Technique'];
  return `<div class="hints">${(hints || []).map((h, i) => `<details class="hint"><summary>Hint ${i + 1} · ${labels[i] || 'More'}</summary><div>${h}</div></details>`).join('')}</div>`;
}

// ---------- day pages ----------
function dayPage(d) {
  const ph = phaseOf(d.phase);
  const prev = dayByNum.get(d.day - 1);
  const nextN = d.day + 1;
  const next = dayByNum.get(nextN);
  const nextProg = progress.phases.flatMap((p) => p.days).find((x) => x.day === nextN);
  const labs = d.labs.map((l, i) => `<li class="lab">
  <label class="lab-title"><input type="checkbox" data-key="d${d.day}-l${i + 1}"> <span>${l.title}</span></label>
  ${l.target ? `<p class="target"><span class="pill">Target</span> ${l.target}</p>` : ''}
  <div class="lab-body">${l.steps}</div>
  ${hintBlock(l.hints)}
</li>`).join('\n');
  const quiz = d.quiz.map((q) => `<li class="qa">
  <p class="q"><span class="kind kind-${q.kind || 'recall'}">${q.kind === 'scenario' ? 'Scenario' : 'Recall'}</span> ${q.q}</p>
  <details><summary>Show answer</summary><div class="a">${q.a}</div></details>
</li>`).join('\n');
  const refs = (d.refs || []).map((r) => `<li><a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.title)}</a>${r.note ? ` <span class="muted">· ${r.note}</span>` : ''}</li>`).join('\n');
  const body = `
<nav class="crumbs" aria-label="Breadcrumb"><a href="../index.html">Dashboard</a> <span>/</span> Phase ${d.phase} · ${esc(ph?.name)} <span>/</span> Day ${d.day}</nav>
<header class="page-head">
  <p class="eyebrow">Phase ${d.phase} · Day ${d.day}${d.minutes ? ` · ${esc(d.minutes)}` : ''}</p>
  <h1>${esc(d.title)}</h1>
  <p class="lede">${d.summary}</p>
  <div class="status-banner" id="item-status" data-item="day" data-day="${d.day}">Loading progress…</div>
</header>
${startBox(`.\\course.ps1 start ${d.day}`, 'this day')}
${d.objectives ? `<section class="objectives"><h2 class="h-small">By the end you can</h2><ul>${d.objectives.map((o) => `<li>${o}</li>`).join('')}</ul></section>` : ''}
<nav class="section-nav" aria-label="Sections"><a href="#warmup">1 Warm-up</a><a href="#theory">2 Theory</a><a href="#labs">3 Lab</a><a href="#quiz">4 Recap quiz</a><a href="#log">5 Log</a></nav>

<section id="warmup" class="block">
  <h2><span class="num">1</span> Warm-up <span class="muted small">· 5 min</span></h2>
  <p class="muted">Three spaced-review questions from earlier material, weighted toward older topics and the weak spots in LOG.md. Answer out loud or on paper before revealing.</p>
  <ol class="warmup-list" id="warmup-list" data-day="${d.day}"><li class="muted">Loading questions…</li></ol>
  <button type="button" class="btn ghost" id="warmup-reroll">Different questions</button>
  <noscript><p>The warm-up needs JavaScript.</p></noscript>
</section>

<section id="theory" class="block prose">
  <h2><span class="num">2</span> Theory <span class="muted small">· ~15 min</span></h2>
  ${d.theory}
  ${refs ? `<div class="refs"><h3>Go deeper</h3><ul>${refs}</ul></div>` : ''}
</section>

<section id="labs" class="block">
  <h2><span class="num">3</span> Lab</h2>
  <p class="note">Ticks are saved in this browser only (display-only). They don't mark the day done.</p>
  <ol class="labs">
${labs}
  </ol>
</section>

<section id="quiz" class="block">
  <h2><span class="num">4</span> Recap quiz</h2>
  <p class="muted">Answer each before revealing. In the Claude Code session that finishes this day you'll get asked a few of these, plus a twist.</p>
  <ol class="quiz">
${quiz}
  </ol>
</section>

<section id="log" class="block">
  <h2><span class="num">5</span> Log entry</h2>
  <p>${d.log}</p>
  <pre class="log-tpl"><code>### Day ${d.day} — YYYY-MM-DD
(1–3 lines, your own words)</code></pre>
  <p class="muted small">Add it under <em>Entries</em> in <code>LOG.md</code>. If something was hard, add a tagged line under <em>Weak spots</em> too.</p>
</section>

<nav class="pager" aria-label="Lessons">
  ${prev ? `<a class="prev" href="day-${pad(prev.day)}.html">← Day ${prev.day}: ${esc(prev.title)}</a>` : '<span></span>'}
  ${next ? `<a class="next" href="day-${pad(next.day)}.html">Day ${next.day}: ${esc(next.title)} →</a>` : nextProg ? `<span class="next muted">Day ${nextN}: ${esc(nextProg.title)} (written one phase ahead)</span>` : '<span></span>'}
</nav>`;
  return layout({ title: `Day ${d.day}: ${d.title} · White Knight`, root: '../', kind: 'day', body, attrs: ` data-day="${d.day}"`, description: d.summaryPlain || '' });
}

// ---------- project pages ----------
function projectPage(p) {
  const ph = phaseOf(p.phase);
  const page = `projects/${p.slug}.html`;
  const cmd = p.kind === 'oneoff' ? `.\\course.ps1 start oneoff ${p.phase}${p.oneOffIndex && p.oneOffIndex > 1 ? ' ' + p.oneOffIndex : ''}` : `.\\course.ps1 start project ${p.phase}`;
  const skills = (p.skills || []).map((s) => `<li><strong>${esc(s.from)}:</strong> ${s.items.join('; ')}</li>`).join('');
  const deliver = p.deliverables.map((x, i) => `<li><label><input type="checkbox" data-key="${p.slug}-d${i + 1}"> <span>${x}</span></label></li>`).join('');
  const body = `
<nav class="crumbs" aria-label="Breadcrumb"><a href="../index.html">Dashboard</a> <span>/</span> Phase ${p.phase} · ${esc(ph?.name)} <span>/</span> ${p.kind === 'oneoff' ? 'One-off' : 'Project'}</nav>
<header class="page-head">
  <p class="eyebrow">Phase ${p.phase} · ${p.kind === 'oneoff' ? 'One-off project' : 'Phase project'}${p.time ? ` · ${esc(p.time)}` : ''}</p>
  <h1>${esc(p.title)}</h1>
  <p class="lede">${p.summary}</p>
  <div class="status-banner" id="item-status" data-item="page" data-page="${page}">Loading progress…</div>
</header>
${startBox(cmd, p.kind === 'oneoff' ? 'this one-off' : 'this project')}
<section class="block prose"><h2>Brief</h2>${p.brief}</section>
${skills ? `<section class="block"><h2>Earlier skills this uses</h2><ul class="skills">${skills}</ul></section>` : ''}
${p.extra ? `<section class="block prose">${p.extra}</section>` : ''}
<section class="block">
  <h2>Deliverables</h2>
  <p class="note">Ticks are saved in this browser only (display-only). A Claude Code session checks the real thing before marking it done.</p>
  <ul class="deliverables">${deliver}</ul>
</section>
${p.hints ? `<section class="block"><h2>If you're stuck</h2>${p.hints.map((h) => `<div class="hint-group"><h3>${h.title}</h3>${hintBlock(h.hints)}</div>`).join('')}</section>` : ''}`;
  return layout({ title: `${p.title} · White Knight`, root: '../', kind: 'project', body, attrs: ` data-page="${page}"` });
}

// ---------- setup page ----------
function setupPage() {
  const toc = setup.sections.map((s, i) => `<li><a href="#${s.id}">${i + 1}. ${esc(s.title)}</a></li>`).join('');
  const secs = setup.sections.map((s, i) => `<section class="block prose" id="${s.id}"><h2><span class="num">${i + 1}</span> ${esc(s.title)}</h2>${s.html}</section>`).join('\n');
  const body = `
<header class="page-head"><p class="eyebrow">Reference</p><h1>${esc(setup.title)}</h1><p class="lede">${setup.intro}</p></header>
<nav class="toc-box" aria-label="Contents"><h2 class="h-small">Contents</h2><ol>${toc}</ol></nav>
${secs}`;
  return layout({ title: 'Lab setup · White Knight', root: '', kind: 'setup', body });
}

// ---------- glossary ----------
function glossaryPage() {
  const map = new Map();
  for (const d of days) for (const t of d.terms || []) {
    const key = t.term.toLowerCase();
    if (!map.has(key)) map.set(key, { ...t, day: d.day });
  }
  const terms = [...map.values()].sort((a, b) => a.term.localeCompare(b.term, 'en', { sensitivity: 'base' }));
  const groups = new Map();
  for (const t of terms) {
    const L = /[a-z]/i.test(t.term[0]) ? t.term[0].toUpperCase() : '#';
    if (!groups.has(L)) groups.set(L, []);
    groups.get(L).push(t);
  }
  const letters = [...groups.keys()].map((L) => `<a href="#g-${L === '#' ? 'num' : L}">${L}</a>`).join('');
  const html = [...groups.entries()].map(([L, ts]) => `<section class="g-group" id="g-${L === '#' ? 'num' : L}"><h2>${L}</h2><dl>${ts.map((t) => `<div class="g-item" id="t-${slugify(t.term)}" data-text="${esc((t.term + ' ' + t.def).toLowerCase().replace(/<[^>]+>/g, ''))}"><dt>${esc(t.term)} <a class="g-day" href="days/day-${pad(t.day)}.html">Day ${t.day}</a></dt><dd>${t.def}</dd></div>`).join('')}</dl></section>`).join('\n');
  const body = `
<header class="page-head"><p class="eyebrow">Reference</p><h1>Glossary</h1><p class="lede">Every term the lessons introduce, with the day it first appears. It grows as new phases are written.</p></header>
<div class="g-tools"><input type="search" id="g-search" placeholder="Filter ${terms.length} terms…" aria-label="Filter terms"><nav class="g-letters" aria-label="Letters">${letters}</nav></div>
<div id="g-list">${html}</div>
<p id="g-empty" class="muted" hidden>No matching terms.</p>`;
  return { html: layout({ title: 'Glossary · White Knight', root: '', kind: 'glossary', body }), count: terms.length };
}

// ---------- dashboard ----------
function indexPage() {
  const body = `
<header class="page-head dash-head">
  <p class="eyebrow">60-day hands-on cybersecurity course</p>
  <h1>White Knight</h1>
  <p class="lede">Build a lab, learn how web apps, APIs and networks break, and finish by auditing your own project. Fundamentals first, hands-on always.</p>
</header>
<section id="dash-current" class="current-card" aria-live="polite"><p class="muted">Loading progress…</p></section>
<section id="dash-stats" class="stats"></section>
<section class="block">
  <div class="legend"><span class="chip st-done">done</span><span class="chip st-in_progress">in progress</span><span class="chip st-not_started">not started</span><span class="chip st-unwritten">not written yet</span></div>
  <div id="dash-phases" class="phases"></div>
</section>
<section class="block roe-card">
  <h2>Rules of engagement</h2>
  <ul>
    <li>Test only your own lab, deliberately vulnerable platforms, your own projects (local copy), or a bug bounty/VDP target after reading its published scope.</li>
    <li>Vulnerable VMs stay on host-only networks; vulnerable containers bind to <code>127.0.0.1</code>.</li>
    <li>Real-program findings live in <code>private/</code> (git-ignored), never in this public repo.</li>
    <li>Do each bug class by hand before using a tool for it.</li>
  </ul>
</section>
<noscript><p>The dashboard needs JavaScript to read progress.json.</p></noscript>`;
  return layout({ title: 'White Knight · Dashboard', root: '', kind: 'dashboard', body });
}

// ---------- data ----------
const manifest = {
  generated: new Date().toISOString().slice(0, 10),
  days: Object.fromEntries(days.map((d) => [d.day, { title: d.title, phase: d.phase, url: dayUrl(d.day) }])),
  pages: projects.map((p) => `projects/${p.slug}.html`),
};
const bank = [];
for (const q of baseline) bank.push({ day: 0, phase: -1, q: q.q, a: q.a, tags: q.tags || [] });
for (const d of days) {
  for (const q of d.quiz) if (q.review !== false) bank.push({ day: d.day, phase: d.phase, q: q.q, a: q.a, tags: q.tags || [] });
  for (const q of d.review || []) bank.push({ day: d.day, phase: d.phase, q: q.q, a: q.a, tags: q.tags || [] });
}

// ---------- write ----------
for (const d of days) await out(dayUrl(d.day), dayPage(d));
for (const p of projects) await out(`projects/${p.slug}.html`, projectPage(p));
await out('setup.html', setupPage());
const g = glossaryPage();
await out('glossary.html', g.html);
await out('index.html', indexPage());
await out('assets/data/manifest.json', JSON.stringify(manifest, null, 2) + '\n');
await out('assets/data/review-bank.json', JSON.stringify(bank, null, 1) + '\n');
console.log(`Built ${days.length} days, ${projects.length} projects, ${g.count} glossary terms, ${bank.length} review questions.`);

/* White Knight — shared client script (no dependencies).
 * - theme toggle, copy buttons, display-only checkbox memory
 * - reads progress.json: dashboard, per-page status banner
 * - spaced-review warm-up on lesson pages
 */
(function () {
  'use strict';
  const ROOT = document.body.dataset.root || '';
  const KIND = document.body.dataset.kind;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pad = (n) => String(n).padStart(2, '0');
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage unavailable */ } },
  };

  // ---------- theme ----------
  const tbtn = $('.theme-toggle');
  if (tbtn) tbtn.addEventListener('click', () => {
    const cur = document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    const next = cur === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    store.set('wk-theme', next);
  });

  // ---------- copy ----------
  function copyText(text, btn) {
    const done = () => { const o = btn.textContent; btn.textContent = 'Copied'; setTimeout(() => (btn.textContent = o), 1200); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, () => fallback());
    else fallback();
    function fallback() {
      const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { /* ignore */ }
      ta.remove();
    }
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.copy');
    if (!b) return;
    const text = b.dataset.copy ?? (b.parentElement.querySelector('code') || b.parentElement).innerText.replace(/\nCopy$/, '');
    copyText(text, b);
  });
  // add copy buttons to multi-line code blocks
  $$('pre').forEach((pre) => {
    if (pre.classList.contains('log-tpl') || pre.querySelector('.copy')) return;
    const code = pre.querySelector('code') || pre;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'copy'; b.textContent = 'Copy';
    b.addEventListener('click', (e) => { e.stopPropagation(); copyText(code.innerText, b); });
    pre.appendChild(b);
  });

  // ---------- display-only checkboxes ----------
  $$('input[type=checkbox][data-key]').forEach((cb) => {
    const k = 'wk-cb-' + cb.dataset.key;
    cb.checked = store.get(k) === '1';
    cb.addEventListener('change', () => store.set(k, cb.checked ? '1' : '0'));
  });

  // ---------- dates ----------
  function parseDate(s) { if (!s) return null; const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); }
  function today() { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); }
  function daysSince(s) { const d = parseDate(s); return d ? Math.round((today() - d) / 86400000) : null; }
  function openFor(s) { const n = daysSince(s); if (n == null) return ''; return n === 0 ? 'started today' : `open ${n} day${n === 1 ? '' : 's'}`; }
  function fmt(s) { const d = parseDate(s); return d ? d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : ''; }

  const getJSON = (p) => fetch(ROOT + p, { cache: 'no-store' }).then((r) => { if (!r.ok) throw new Error(p + ' ' + r.status); return r.json(); });

  // flatten progress into items
  function itemsOf(progress) {
    const out = [];
    for (const ph of progress.phases) {
      for (const d of ph.days) out.push({ type: 'day', phase: ph.id, day: d.day, title: d.title, status: d.status, started: d.started, completed: d.completed, page: `days/day-${pad(d.day)}.html` });
      (ph.oneOffs || []).forEach((o, i) => out.push({ type: 'oneoff', phase: ph.id, idx: i + 1, title: o.title, status: o.status, started: o.started, completed: o.completed, page: o.page }));
      if (ph.project) out.push({ type: 'project', phase: ph.id, title: ph.project.title, status: ph.project.status, started: ph.project.started, completed: ph.project.completed, page: ph.project.page });
    }
    return out;
  }
  function startCmd(it) {
    if (it.type === 'day') return `.\\course.ps1 start ${it.day}`;
    if (it.type === 'project') return `.\\course.ps1 start project ${it.phase}`;
    return `.\\course.ps1 start oneoff ${it.phase}${it.idx > 1 ? ' ' + it.idx : ''}`;
  }
  function label(it) { return it.type === 'day' ? `Day ${it.day}` : it.type === 'project' ? `Phase ${it.phase} project` : 'One-off'; }
  const shortTitle = (t) => String(t || '').replace(/^(One-off|Phase \d+ project|Capstone deliverable):\s*/i, '');

  // ---------- status banner on lesson/project pages ----------
  const banner = $('#item-status');
  if (banner) {
    getJSON('progress.json').then((progress) => {
      const items = itemsOf(progress);
      const it = banner.dataset.item === 'day' ? items.find((x) => x.type === 'day' && x.day === Number(banner.dataset.day)) : items.find((x) => x.page === banner.dataset.page);
      if (!it) { banner.textContent = 'Not tracked in progress.json'; return; }
      banner.classList.add('st-' + it.status);
      if (it.status === 'done') banner.textContent = `✓ Done${it.completed ? ' on ' + fmt(it.completed) : ''}`;
      else if (it.status === 'in_progress') banner.textContent = `● In progress since ${fmt(it.started)} (${openFor(it.started)})`;
      else banner.textContent = '○ Not started';
      if (it.status !== 'not_started') { const sb = $('.start-box'); if (sb) sb.hidden = true; }
    }).catch(() => { banner.textContent = 'Progress unavailable (open via the site or tools/serve.mjs, not file://)'; });
  }

  // ---------- dashboard ----------
  if (KIND === 'dashboard') {
    Promise.all([getJSON('progress.json'), getJSON('assets/data/manifest.json').catch(() => ({ days: {}, pages: [] }))])
      .then(([progress, manifest]) => renderDashboard(progress, manifest))
      .catch((e) => { $('#dash-current').innerHTML = `<p>Couldn't load progress.json (${esc(e.message)}). If you opened the file directly, run <code>node tools/serve.mjs</code> instead.</p>`; });
  }

  function renderDashboard(progress, manifest) {
    const items = itemsOf(progress);
    const written = (it) => (it.type === 'day' ? !!manifest.days[it.day] : manifest.pages.includes(it.page));
    const inProg = items.filter((x) => x.status === 'in_progress').sort((a, b) => (a.started || '').localeCompare(b.started || ''));
    const dayItems = items.filter((x) => x.type === 'day');
    const lastDone = dayItems.filter((x) => x.status === 'done').reduce((m, x) => Math.max(m, x.day), 0);
    const nextDay = dayItems.find((x) => x.status === 'not_started' && x.day > lastDone) || dayItems.find((x) => x.status === 'not_started');

    // current card
    const cur = $('#dash-current');
    if (inProg.length) {
      const f = inProg[0];
      cur.classList.add('is-prog');
      cur.innerHTML = `<p class="eyebrow">In progress · ${esc(openFor(f.started))}</p>
        <h2>${esc(label(f))}: ${esc(shortTitle(f.title))}</h2>
        <p class="muted">Started ${esc(fmt(f.started))}. Finish it in a Claude Code session (labs, recap quiz, LOG.md entry).</p>
        <div class="actions"><a class="btn primary" href="${ROOT}${f.page}">Continue →</a></div>
        ${inProg.length > 1 ? `<ul class="others">${inProg.slice(1).map((x) => `<li><a href="${ROOT}${x.page}">${esc(label(x))}: ${esc(shortTitle(x.title))}</a> · ${esc(openFor(x.started))}</li>`).join('')}</ul>` : ''}`;
    } else if (nextDay) {
      const cmd = startCmd(nextDay);
      cur.innerHTML = `<p class="eyebrow">Next up</p>
        <h2>Day ${nextDay.day}: ${esc(nextDay.title)}</h2>
        <p class="muted">Nothing in progress. Read the lesson, then start it so the reminders know.</p>
        <div class="actions">${written(nextDay) ? `<a class="btn primary" href="${ROOT}${nextDay.page}">Open lesson →</a>` : '<span class="muted">Lesson not written yet: ask Claude Code to write the next phase.</span>'}
        <div class="cmd"><code>${esc(cmd)}</code><button class="copy" type="button" data-copy="${esc(cmd)}">Copy</button></div></div>`;
    } else {
      cur.innerHTML = '<h2>All 60 days done.</h2><p>Stretch goal time: ask Claude Code for the weak-spot challenges.</p>';
    }

    // stats
    const doneDays = dayItems.filter((x) => x.status === 'done').length;
    const projs = items.filter((x) => x.type !== 'day');
    const doneProj = projs.filter((x) => x.status === 'done').length;
    const sinceStart = progress.startedCourse ? daysSince(progress.startedCourse) : null;
    $('#dash-stats').innerHTML = [
      [`${doneDays}/${dayItems.length}`, 'days done'],
      [`${doneProj}/${projs.length}`, 'projects done'],
      [inProg.length, 'in progress'],
      [progress.startedCourse ? `${sinceStart}` : '—', progress.startedCourse ? `days since start (${fmt(progress.startedCourse)})` : 'course not started'],
    ].map(([b, s]) => `<div class="stat"><b>${esc(b)}</b><span>${esc(s)}</span></div>`).join('');

    // phases
    $('#dash-phases').innerHTML = progress.phases.map((ph) => {
      const mine = items.filter((x) => x.phase === ph.id);
      const total = mine.length, done = mine.filter((x) => x.status === 'done').length;
      const range = ph.days.length ? `Days ${ph.days[0].day}–${ph.days[ph.days.length - 1].day}` : 'After Phase 6';
      const tiles = mine.filter((x) => x.type === 'day').map((x) => {
        const w = written(x);
        const inner = `<span class="dn">Day ${x.day}<i class="dot" title="${x.status.replace('_', ' ')}"></i></span><span class="dt">${esc(x.title)}</span>${x.status === 'in_progress' ? `<span class="age">${esc(openFor(x.started))}</span>` : ''}`;
        return w ? `<a class="day-tile st-${x.status}" href="${ROOT}${x.page}" title="${x.status.replace('_', ' ')}">${inner}</a>`
          : `<div class="day-tile st-${x.status} unwritten" title="Not written yet">${inner}</div>`;
      }).join('');
      const extras = mine.filter((x) => x.type !== 'day').map((x) => {
        const w = written(x);
        const st = w ? x.status : (x.status === 'not_started' ? 'unwritten' : x.status);
        const stLabel = st === 'unwritten' ? 'not written yet' : x.status === 'in_progress' ? `in progress · ${openFor(x.started)}` : x.status.replace('_', ' ');
        const t = esc(shortTitle(x.title));
        return `<div class="extra-row"><span><span class="kind-label">${x.type === 'project' ? 'Project' : 'One-off'}</span>${w ? `<a href="${ROOT}${x.page}">${t}</a>` : t}</span><span class="chip st-${st}">${esc(stLabel)}</span></div>`;
      }).join('');
      return `<div class="phase"><div class="phase-head"><h3>Phase ${ph.id} · ${esc(ph.name)}</h3><span class="muted small">${range} · ${done}/${total} done</span></div>
        <div class="bar"><i style="width:${total ? Math.round((done / total) * 100) : 0}%"></i></div>
        ${tiles ? `<div class="day-grid">${tiles}</div>` : ''}<div class="extras">${extras}</div></div>`;
    }).join('');
  }

  // ---------- warm-up ----------
  const wl = $('#warmup-list');
  if (wl) {
    const dayN = Number(wl.dataset.day);
    let seedBump = 0, bank = null, weak = [];
    Promise.all([
      getJSON('assets/data/review-bank.json'),
      fetch(ROOT + 'LOG.md', { cache: 'no-store' }).then((r) => (r.ok ? r.text() : '')).catch(() => ''),
    ]).then(([b, log]) => {
      bank = b;
      const m = log.match(/##\s*Weak spots([\s\S]*?)(\n##\s|$)/i);
      if (m) weak = Array.from(new Set((m[1].match(/^\s*-\s*\[([a-z0-9-]+)\]/gim) || []).map((x) => x.replace(/^\s*-\s*\[|\]$/g, '').toLowerCase())));
      drawWarmup();
    }).catch(() => { wl.innerHTML = '<li class="muted">Couldn\'t load the review bank (open via the site or tools/serve.mjs).</li>'; });
    const rr = $('#warmup-reroll');
    if (rr) rr.addEventListener('click', () => { seedBump++; drawWarmup(); });

    function rng(seedStr) {
      let h = 1779033703 ^ seedStr.length;
      for (let i = 0; i < seedStr.length; i++) { h = Math.imul(h ^ seedStr.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
      let a = h >>> 0;
      return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    }
    function drawWarmup() {
      if (!bank) return;
      const curPhase = (bank.find((q) => q.day === dayN) || {}).phase;
      const pool = bank.filter((q) => q.day < dayN).map((q) => {
        const age = dayN - q.day;
        let w = q.day === 0 ? 1 : 1 + age * 0.25;              // older material weighs more
        if (q.tags && q.tags.some((t) => weak.includes(t))) w *= 3; // weak spots weigh most
        if (curPhase != null && q.phase !== curPhase && q.day !== 0) w *= 1.3; // earlier phases
        return { q, w };
      });
      const d = new Date();
      const rand = rng(`${dayN}|${d.getFullYear()}-${d.getMonth()}-${d.getDate()}|${seedBump}`);
      const picked = [];
      while (picked.length < 3 && pool.length) {
        const total = pool.reduce((s, x) => s + x.w, 0);
        let r = rand() * total, i = 0;
        for (; i < pool.length - 1; i++) { r -= pool[i].w; if (r <= 0) break; }
        const [x] = pool.splice(i, 1);
        picked.push(x.q);
        pool.forEach((y) => { if (y.q.day === x.q.day) y.w /= 4; }); // spread across days
      }
      wl.innerHTML = picked.map((q) => {
        const isWeak = q.tags && q.tags.some((t) => weak.includes(t));
        const src = q.day === 0 ? 'baseline' : `Day ${q.day}`;
        return `<li><p class="q">${q.q}<span class="src">· ${src}${isWeak ? ' · weak spot' : ''}</span></p><details><summary>Show answer</summary><div class="a">${q.a}</div></details></li>`;
      }).join('') || '<li class="muted">No earlier questions yet.</li>';
    }
  }

  // ---------- glossary filter ----------
  const gs = $('#g-search');
  if (gs) gs.addEventListener('input', () => {
    const v = gs.value.trim().toLowerCase();
    let any = false;
    $$('.g-group').forEach((g) => {
      let vis = 0;
      $$('.g-item', g).forEach((it) => { const show = !v || it.dataset.text.includes(v); it.hidden = !show; if (show) vis++; });
      g.hidden = vis === 0; if (vis) any = true;
    });
    $('#g-empty').hidden = any;
  });
})();

export default {
  slug: '1-juice-shop-recon',
  phase: 1,
  kind: 'project',
  title: 'Phase 1 project: full recon of Juice Shop',
  time: '4–6 hours',
  summary: 'Run your recon checklist end to end against a fresh Juice Shop: endpoint inventory (including JS-only routes), auth mechanism, tech stack, and every information leak, then a prioritised test list for Phase 2.',
  brief: `
<p>Start from a <strong>fresh</strong> container so earlier poking doesn't skew results:</p>
<pre><code>docker rm -f juice-shop
docker run -d --name juice-shop --restart unless-stopped -p 127.0.0.1:3000:3000 bkimminich/juice-shop</code></pre>
<p>Then follow <em>your</em> <code>notes/recon-checklist.md</code>, not this page. Deliver a single report, <code>notes/juice-shop-recon.md</code>, with these sections:</p>
<ol>
<li><strong>Scope and isolation:</strong> what's in scope (one container), proof it's bound to 127.0.0.1 (<code>ss</code> and <code>docker ps</code> output), and an nmap of Kali's host-only IP confirming port 3000 is <em>not</em> exposed there.</li>
<li><strong>Architecture:</strong> frontend, API styles, data stores you can infer, auth flow and where the token lives.</li>
<li><strong>Tech stack</strong> with evidence for each item (header, error, file path, JS).</li>
<li><strong>Endpoint inventory:</strong> method, path, parameters, auth required, source (UI / JS / ffuf / robots). At least 30 entries; mark the JS-only ones.</li>
<li><strong>Information leaks:</strong> each with where, what, and why it matters.</li>
<li><strong>Prioritised test list:</strong> the 10 endpoints or features you'd test first in Phase 2, each with the bug class you suspect and why.</li>
<li><strong>Checklist changelog:</strong> what you improved in your methodology because of this run.</li>
</ol>
<div class="callout warn"><p>Recon only: no exploitation. If you stumble on a bug, write it in the test list, don't chase it. (Juice Shop will award some challenges just for finding things, and that's fine.)</p></div>`,
  skills: [
    { from: 'Phase 0', items: ['Docker bind addresses and isolation checks (Days 3–4)', 'nmap port verification (Day 5)', 'HTTP and cookie analysis, Burp proxy (Day 6)', 'Linux text processing for output (Day 2)'] },
    { from: 'Phase 1', items: ['trust boundaries and auth model (Day 7)', 'manual recon and fingerprinting (Day 8)', 'JS endpoint extraction (Day 9)', 'calibrated ffuf (Day 10)', 'Burp site map, Intruder, Comparer (Day 11)', 'encodings and JWT decoding (Day 13)', 'your checklist (Day 14)'] },
  ],
  deliverables: [
    'Fresh Juice Shop container; binding proof and nmap of Kali\'s host-only IP showing 3000 not exposed',
    'Architecture section incl. auth flow and token storage',
    'Tech stack list with evidence for each item',
    'Endpoint inventory with ≥30 entries, JS-only routes marked',
    'Information leaks list (where / what / why it matters)',
    'Prioritised test list: 10 targets with suspected bug class and reasoning',
    'Checklist updated with a changelog entry',
  ],
  hints: [
    {
      title: 'Stuck below 30 endpoints',
      hints: [
        '<p>Have you visited every page <em>while logged in</em> and with items in the basket? Lazy-loaded JS chunks only appear then.</p>',
        '<p>The generic <code>/api/RESOURCE</code> routes support several methods and an <code>/:id</code> form. Each method + path pair is an entry.</p>',
        '<p>Technique: combine sources (UI, JS, ffuf, robots, errors) and dedupe. No single source finds everything.</p>',
      ],
    },
    {
      title: 'How do I prioritise the test list?',
      hints: [
        '<p>Which endpoints take an ID? Which reflect input? Which change state? Which are admin-ish or hidden?</p>',
        '<p>Rank by likely impact × likelihood the developers missed it. "Not in UI" bumps likelihood.</p>',
        '<p>Technique: map each to a Phase 2 class: IDs → access control/IDOR, reflected input → XSS, search/filter → injection, URL parameters → SSRF/open redirect, uploads → file upload.</p>',
      ],
    },
  ],
};

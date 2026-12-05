export default {
  day: 14,
  phase: 1,
  title: 'Build your recon methodology',
  minutes: '60–90 min',
  summary: 'Turn Days 7–13 into your own repeatable recon checklist: a document you\'ll run against every target for the rest of the course. Then dry-run it against DVWA to find the gaps.',
  objectives: [
    'Write a personal recon checklist covering scope, architecture, surface, content, JS, auth and leaks',
    'Define what "done" looks like for each recon step (an artifact, not a feeling)',
    'Run the checklist end to end on a target and improve it',
  ],
  terms: [
    { term: 'Methodology', def: 'Your repeatable process for testing: the steps, their order, and what each produces.' },
    { term: 'Endpoint inventory', def: 'A table of every endpoint with method, parameters, auth requirement and source (UI, JS, fuzzing, archive).' },
    { term: 'Attack surface map', def: 'The combined picture of hosts, apps, endpoints, inputs, roles and integrations you can test.' },
  ],
  theory: `
<h3>Why a checklist</h3>
<p>Recon without a checklist depends on mood: one day you remember robots.txt, another you forget JS files. A written methodology makes you consistent, shows you what you skipped, and improves every time you use it. Experienced bug hunters all have one; most started by copying someone else's and rewriting it until it was theirs.</p>

<h3>What goes in it</h3>
<p>Every step should name an <strong>artifact</strong> it produces, so "done" is checkable:</p>
<table>
<tr><th>Section</th><th>Steps (examples)</th><th>Artifact</th></tr>
<tr><td>0. Scope &amp; rules</td><td>Read the scope; note excluded hosts, techniques, rate limits</td><td>Scope block at the top of the notes</td></tr>
<tr><td>1. Isolation / setup</td><td>Lab: verify bindings and adapters. Real: test account, Burp scope</td><td>Checked box + command output</td></tr>
<tr><td>2. Hosts &amp; ports</td><td>nmap of in-scope hosts, versions</td><td>Saved nmap output</td></tr>
<tr><td>3. Architecture</td><td>Frontend type, API style, auth mechanism, token storage</td><td>One-paragraph summary</td></tr>
<tr><td>4. Feature walk</td><td>Use every feature with Burp recording, every role</td><td>Feature table</td></tr>
<tr><td>5. Files &amp; fingerprints</td><td>robots, sitemap, security.txt, headers, cookies, errors</td><td>Tech-stack list with evidence</td></tr>
<tr><td>6. JavaScript</td><td>Bundles, router config, API routes, source maps, secrets</td><td>Endpoint inventory (JS source)</td></tr>
<tr><td>7. Content discovery</td><td>Calibrated ffuf, stack-specific lists, parameters</td><td>Hits list with filters used</td></tr>
<tr><td>8. Passive sources</td><td>CT, archives, docs (own or in-scope assets only)</td><td>Extra hosts/URLs, marked in/out of scope</td></tr>
<tr><td>9. Leaks</td><td>Versions, stack traces, comments, tokens, PII</td><td>Leak list with evidence</td></tr>
<tr><td>10. Hypotheses</td><td>Rank endpoints by "most likely broken"</td><td>Prioritised test list for Phase 2</td></tr>
</table>

<h3>Making it yours</h3>
<ul>
<li>Write it in your own words, as commands you actually run, with the flags you settled on.</li>
<li>Keep it short enough to use: one or two pages. Link out to details.</li>
<li>Version it. After every target, add one improvement ("check .map files", "include 403 in matches").</li>
<li>Add stop conditions: e.g. "if a port is bound to 0.0.0.0 in the lab, stop and fix before continuing".</li>
</ul>

<h3>The output you're aiming for</h3>
<p>Recon ends in a <strong>prioritised test list</strong>, not a pile of data. "These 12 endpoints take object IDs; these 4 reflect input; this one fetches a URL; this admin route is guarded only client-side." That's the bridge into Phase 2, where each of those becomes a bug class to test.</p>
`,
  refs: [
    { title: 'OWASP WSTG checklist', url: 'https://github.com/OWASP/wstg/tree/master/checklists', note: 'a big reference checklist to borrow from' },
    { title: 'PortSwigger: Methodology (Burp docs)', url: 'https://portswigger.net/burp/documentation/desktop/testing-workflow', note: 'Burp\'s suggested testing workflow' },
  ],
  labs: [
    {
      title: 'Write notes/recon-checklist.md',
      target: 'this repo (public is fine: it\'s methodology, not findings)',
      steps: `<p>Write your checklist with sections 0–10 (rename or reorder as you like). Every step: what to do, the exact command or tool, and the artifact. Pull from your notes on Days 7–13, especially what you'd do differently.</p>`,
      hints: [
        '<p>Re-read your LOG.md entries for Days 7–13. Each one probably holds a step you\'d want to keep.</p>',
        '<p>Use Markdown checkboxes (<code>- [ ]</code>) so you can copy the file per target and tick it off.</p>',
        '<p>Technique: artifact-driven steps. If you can\'t say what a step produces, it\'s not a step yet.</p>',
      ],
    },
    {
      title: 'Dry run against DVWA',
      target: 'DVWA (127.0.0.1:4280)',
      steps: `<p>Copy the checklist to <code>notes/dvwa-recon.md</code> and run every step against DVWA. Time-box it to about 60 minutes. Mark anything that didn't fit, was unclear or was missing.</p>`,
      hints: [
        '<p>DVWA isn\'t an SPA, so the JS section will be thin. That\'s a useful lesson: the checklist needs "if/then" branches.</p>',
        '<p>Don\'t forget the scope and isolation steps even though it\'s your lab. The habit is the point.</p>',
        '<p>Technique: the dry run tests the checklist, not the target. Expect to edit it.</p>',
      ],
    },
    {
      title: 'Revise the checklist',
      target: 'notes/recon-checklist.md',
      steps: `<p>Apply at least three improvements from the dry run. Add a "Changelog" line at the bottom with today's date and what changed. Commit it: <code>git add notes &amp;&amp; git commit -m "Add recon checklist v1"</code>.</p>`,
      hints: [
        '<p>Typical improvements: branch for SPA vs server-rendered, a calibration step before fuzzing, a reminder to test every role.</p>',
        '<p>Before committing, run <code>git status</code> and make sure nothing from <code>private/</code> appears.</p>',
        '<p>Technique: methodology as code. Version it like you\'d version a script.</p>',
      ],
    },
  ],
  quiz: [
    { kind: 'recall', q: 'Why should every checklist step name an artifact?', a: '<p>So "done" is checkable and repeatable, and the output feeds the next step (inventory → test list → findings).</p>', tags: ['recon'] },
    { kind: 'recall', q: 'What\'s the final output of recon, and why that rather than raw data?', a: '<p>A prioritised test list (which endpoints, which bug classes, in what order). Raw data doesn\'t tell you what to do next.</p>', tags: ['recon'] },
    { kind: 'scenario', q: 'Your checklist worked well on Juice Shop but half of it didn\'t apply to DVWA. Is the checklist bad?', a: '<p>No, it needs branches: SPA + JSON API vs server-rendered pages, auth via token vs session cookie. Add if/then sections instead of deleting steps.</p>', tags: ['recon'] },
    { kind: 'scenario', q: 'Mid-recon on a real program you find a host that isn\'t in scope but looks very vulnerable. What does your checklist say?', a: '<p>Record it as out of scope, don\'t test it. Optionally ask the program whether it\'s in scope. Never "just check quickly". The scope section is step 0 for this reason.</p>', tags: ['scope', 'recon'] },
  ],
  review: [
    { q: 'Name five sections a recon checklist should have.', a: '<p>For example scope, hosts/ports, architecture, feature walk, files and fingerprints, JS, content discovery, passive sources, leaks, prioritised hypotheses.</p>', tags: ['recon'] },
  ],
  log: 'What did the DVWA dry run reveal about your checklist? Paste the changelog line.',
};

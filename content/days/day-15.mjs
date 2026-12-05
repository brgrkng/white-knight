export default {
  day: 15,
  phase: 1,
  title: 'Buffer + Phase 1 quiz',
  minutes: '60–120 min',
  summary: 'Catch up on anything unfinished from Phases 0–1, take a longer cumulative quiz, and check your weak spots before Phase 2 starts breaking things.',
  objectives: [
    'Close any open lab tasks from Days 1–14',
    'Pass a cumulative quiz across networking, HTTP, Linux and recon',
    'Update the Weak spots section of LOG.md honestly',
  ],
  terms: [],
  theory: `
<h3>How to use a buffer day</h3>
<ol>
<li><strong>Audit:</strong> scroll the dashboard. Any day with unchecked labs? Any one-off (Natas 0–10) or the Phase 1 project not started? Pick what you'll finish today.</li>
<li><strong>Weak spots first:</strong> open LOG.md's <em>Weak spots</em>. For each tag, redo one lab task from that day without hints.</li>
<li><strong>Quiz:</strong> do the cumulative quiz below cold, on paper. Mark anything you'd hesitate on, even if you got it right.</li>
<li><strong>Update LOG.md:</strong> add or remove weak-spot tags. The warm-ups bias towards them from now on.</li>
</ol>
<div class="callout"><p><strong>Before Phase 2:</strong> Phase 2 assumes you can, without notes: scope a target, verify lab isolation, read raw HTTP, use Burp Repeater and Intruder, extract endpoints from JS, run calibrated ffuf, and subnet a /2x by hand. If any of those feel shaky, spend today there.</p></div>
<h3>A note on pace</h3>
<p>Being behind the 60-day calendar doesn't matter; skipping fundamentals does. If the Phase 1 project isn't done, do it before Day 16. It's the best preparation for Phase 2 there is.</p>
`,
  refs: [
    { title: 'Your LOG.md', url: 'https://github.com/brgrkng/white-knight/blob/main/LOG.md', note: 'weak spots drive the warm-ups' },
  ],
  labs: [
    {
      title: 'Close open lab tasks',
      target: 'anything unchecked in Days 1–14',
      steps: '<p>List every unfinished task, finish them, and note in LOG.md anything that took more than one attempt.</p>',
      hints: ['<p>The dashboard and your LOG.md entries are the quickest way to spot gaps.</p>', '<p>If a lab depends on a broken lab target, rebuild it from your notes (the Day 4 drill again).</p>', '<p>Technique: finish before you add. Unfinished fundamentals compound.</p>'],
    },
    {
      title: 'Weak-spot redo',
      target: 'one lab task per weak-spot tag',
      steps: '<p>For each tag in LOG.md\'s Weak spots, redo one related lab task with no hints. If it\'s now easy, remove the tag. If not, keep it and say what\'s still unclear.</p>',
      hints: ['<p>Subnets: do five fresh CIDR calculations. Ports: write the port table from memory.</p>', '<p>Burp or JS recon: repeat Day 9\'s endpoint extraction on DVWA or a PortSwigger lab.</p>', '<p>Technique: retrieval practice. Doing it cold is what makes it stick, not re-reading.</p>'],
    },
    {
      title: 'Natas 0–10 (if not done)',
      target: 'OverTheWire Natas: see the one-off page',
      steps: '<p>If you haven\'t done the Natas one-off yet, today is a good day. See <a href="../projects/1-natas.html">the one-off page</a>.</p>',
      hints: ['<p>Natas is web-only: the browser, view-source, DevTools and Burp.</p>', '<p>Each level is one recon or HTTP idea from this phase.</p>', '<p>Technique: everything from Days 6–13 applies.</p>'],
    },
  ],
  quiz: [
    { kind: 'recall', q: 'Give network, broadcast and usable host range for <code>10.20.30.40/28</code>.', a: '<p>Block 16 in octet 4: 32–47. Network 10.20.30.32, broadcast 10.20.30.47, hosts .33–.46 (14).</p>', tags: ['subnets'] },
    { kind: 'scenario', q: 'You start a new Docker target in Kali and <code>ss -tlnp</code> shows <code>0.0.0.0:8000</code>. What do you do and why?', a: '<p>Stop it and re-run with <code>-p 127.0.0.1:8000:...</code>. 0.0.0.0 exposes it on every interface Kali has, and Docker bypasses ufw.</p>', tags: ['docker', 'isolation'] },
    { kind: 'recall', q: 'Which request headers and cookie attributes would you check first on a login response, and why?', a: '<p>Set-Cookie flags (HttpOnly, Secure, SameSite, Domain/Path, expiry), Cache-Control on authenticated pages, and any token returned in the body (where is it stored?).</p>', tags: ['cookies', 'http'] },
    { kind: 'scenario', q: 'An SPA\'s router lists <code>/support/console</code> with a role guard. Your next three steps?', a: '<p>1) Find the API calls that page makes (JS search). 2) Send them as a normal user and unauthenticated, compare responses. 3) Record status and data. If data comes back, it\'s an access control bug.</p>', tags: ['js-recon'] },
    { kind: 'scenario', q: 'ffuf against an app returns 200 for every word with size 2,931 except <code>/api</code> (size 87) and <code>/admin</code> (2,931). Which is interesting, and why might <code>/admin</code> still be worth a look?', a: '<p><code>/api</code> is clearly different: real content. <code>/admin</code> matches the catch-all size, so it\'s probably the SPA shell, but SPAs can have a client route at /admin. Check the JS router for it.</p>', tags: ['fuzzing'] },
    { kind: 'recall', q: 'Passive or active: crt.sh lookup; Wayback snapshot reading; dig axfr; nmap -sV.', a: '<p>Passive, passive, active, active.</p>', tags: ['recon', 'scope'] },
    { kind: 'recall', q: 'What does each look like: URL-encoded <code>&lt;</code>, HTML-encoded <code>&lt;</code>, Base64 of <code>{"</code>?', a: '<p><code>%3C</code>, <code>&amp;lt;</code>, <code>eyI</code>... (JWTs start <code>eyJ</code> because they begin <code>{"a</code>).</p>', tags: ['encoding'] },
    { kind: 'scenario', q: 'You\'re on Metasploitable as a normal user. Name two Linux commands that might lead to root, and why.', a: '<p><code>sudo -l</code> (commands allowed as root) and <code>find / -perm -4000 2&gt;/dev/null</code> (SUID binaries running as their owner). Also writable cron scripts, docker group membership, readable credentials in configs.</p>', tags: ['linux', 'permissions'] },
    { kind: 'recall', q: 'What are the five stages of a security test and which two take most of a professional\'s time?', a: '<p>Recon, enumeration, exploitation, post-exploitation, reporting. Recon and enumeration (and reporting is often underestimated).</p>', tags: ['recon'] },
    { kind: 'recall', q: 'Why does SYN scanning need root, and what does <code>-sT</code> do differently?', a: '<p>Crafting raw SYN packets needs raw sockets (root). <code>-sT</code> uses the OS connect() call to complete full handshakes: no root needed, but slower and more visible.</p>', tags: ['tcp', 'ports'] },
  ],
  log: 'Which questions did you hesitate on? Update the Weak spots tags, and write one line on how ready you feel for Phase 2.',
};

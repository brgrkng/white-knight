export default {
  day: 8,
  phase: 1,
  title: 'Manual recon',
  minutes: '60–90 min',
  summary: 'Browse like a tester: map every feature, read robots.txt and sitemaps, view source and comments, and fingerprint the technology from headers, errors and files. No automated scanners today.',
  objectives: [
    'Walk an app systematically and record every feature and input',
    'Pull information from robots.txt, sitemaps, comments and error pages',
    'Fingerprint the stack from headers, cookies, file paths and errors',
    'Solve three PortSwigger information-disclosure labs',
  ],
  terms: [
    { term: 'robots.txt', def: 'A file asking crawlers not to visit certain paths. Not access control, and often a list of interesting places.' },
    { term: 'sitemap.xml', def: 'A file listing URLs a site wants indexed. Sometimes includes pages not linked from the UI.' },
    { term: 'Fingerprinting', def: 'Identifying software and versions (server, framework, CMS, libraries) from observable clues.' },
    { term: 'Wappalyzer', def: 'Browser extension that identifies technologies on a page from headers, scripts and markup.' },
    { term: 'whatweb', def: 'Kali command-line fingerprinting tool, like Wappalyzer for the terminal.' },
    { term: 'Information disclosure', def: 'The app reveals data it shouldn\'t: versions, stack traces, internal paths, keys, other users\' data.' },
    { term: 'Stack trace', def: 'An error dump showing the call chain, file paths and often framework versions. Gold for recon.' },
    { term: 'Directory listing', def: 'A server showing the contents of a folder when no index file exists.' },
    { term: 'Backup file', def: 'Leftover copies like index.php.bak, config.old or file~ that the server returns as plain text, exposing source code.' },
  ],
  theory: `
<h3>Use the app first</h3>
<p>Before any tool, use the application like a curious customer, with Burp recording. Register, log in, buy something, review something, reset your password, change your profile, upload a file. Every feature is a bundle of endpoints and parameters you'll test later, and you can't test what you didn't trigger. Keep a <strong>feature list</strong>: feature → URL(s) → parameters → who should be allowed.</p>

<h3>Files that talk</h3>
<ul>
<li><code>/robots.txt</code>: "please don't crawl these" is effectively "here's what we'd rather you didn't see".</li>
<li><code>/sitemap.xml</code>: pages the owner wants indexed, sometimes including forgotten ones.</li>
<li><code>/.well-known/security.txt</code>: security contact and policy (and on a real target, the first thing to read).</li>
<li>Common leftovers: <code>/backup</code>, <code>*.bak</code>, <code>*.old</code>, <code>~</code> editor files, <code>/.git/</code>, <code>/.env</code>, <code>/server-status</code>, <code>/phpinfo.php</code>. Day 10 automates guessing these; today you check by hand what the app hints at.</li>
</ul>

<h3>View source and comments</h3>
<p>Right-click → View Page Source (not just DevTools Elements, which shows the live DOM). Look for HTML comments (<code>&lt;!-- TODO remove debug link --&gt;</code>), hidden form fields, commented-out links, script and stylesheet paths (they reveal frameworks and versions), and inline config objects with API URLs or keys.</p>

<h3>Fingerprinting the stack</h3>
<table>
<tr><th>Clue</th><th>Example</th><th>Suggests</th></tr>
<tr><td>Headers</td><td><code>Server: Apache/2.2.8 (Ubuntu)</code>, <code>X-Powered-By: Express</code></td><td>Web server, framework and often exact version</td></tr>
<tr><td>Cookies</td><td><code>PHPSESSID</code>, <code>JSESSIONID</code>, <code>ASP.NET_SessionId</code>, <code>connect.sid</code></td><td>PHP, Java, .NET, Node/Express</td></tr>
<tr><td>Paths</td><td><code>/wp-content/</code>, <code>.aspx</code>, <code>/static/js/main.*.js</code></td><td>WordPress, ASP.NET, a bundled SPA</td></tr>
<tr><td>Errors</td><td>Stack traces, default 404 pages</td><td>Framework, language, file paths, debug mode</td></tr>
<tr><td>Favicon / page titles</td><td>Default framework icons</td><td>Off-the-shelf products</td></tr>
</table>
<p>Why versions matter: a version maps to known CVEs (Day 45). Why errors matter: <strong>force them</strong>. Wrong types (<code>id=abc</code>), missing parameters, huge values, unexpected methods. A verbose error can hand you the framework, a file path and a SQL query in one response.</p>

<h3>Writing it down</h3>
<p>Recon only pays off if it's recorded. From today keep a recon file per target with sections: <em>Tech stack</em>, <em>Features</em>, <em>Endpoints</em>, <em>Interesting files</em>, <em>Leaks</em>, <em>Ideas to test</em>. Day 14 turns your process into a reusable checklist.</p>
`,
  refs: [
    { title: 'PortSwigger: Information disclosure', url: 'https://portswigger.net/web-security/information-disclosure', note: 'today\'s labs come from here' },
    { title: 'OWASP WSTG: Information gathering', url: 'https://owasp.org/www-project-web-security-testing-guide/latest/4-Web_Application_Security_Testing/01-Information_Gathering/', note: 'the full recon chapter' },
    { title: 'Wappalyzer (Firefox add-on)', url: 'https://addons.mozilla.org/en-US/firefox/addon/wappalyzer/', note: 'install in your burp profile' },
  ],
  labs: [
    {
      title: 'Feature walk with Burp recording',
      target: 'Juice Shop',
      steps: `<p>Use every feature you can find (register, login, search, basket, checkout, reviews, complaints, profile, password change, photo wall...). Build a table in <code>notes/juice-shop-recon.md</code>: feature, request(s), parameters, who should be allowed.</p>`,
      hints: [
        '<p>Open the side menu, the account menu, and the footer. Some features only appear after login or after adding items to the basket.</p>',
        '<p>Use Burp\'s Target → Site map to see every path you\'ve touched so far.</p>',
        '<p>Technique: aim for 15+ features. The recon table is the backbone of the Phase 1 project.</p>',
      ],
    },
    {
      title: 'robots.txt, comments, and forced errors',
      target: 'Juice Shop',
      steps: `<p>Check <code>/robots.txt</code> and follow what it hints. Read the page source of the main page. Then force at least three errors (bad IDs, wrong types, unknown API routes) and record what each reveals.</p>`,
      hints: [
        '<p>robots.txt points at a directory. Try browsing it.</p>',
        '<p>Try <code>/rest/products/abc/reviews</code>, <code>/api/Users/999999</code>, <code>/rest/nonexistent</code>.</p>',
        '<p>Technique: one of Juice Shop\'s error pages is a full stack trace with framework names and file paths. Note the versions you see.</p>',
      ],
    },
    {
      title: 'Fingerprint DVWA and Metasploitable\'s web server',
      target: 'DVWA (127.0.0.1:4280) and http://METASPLOITABLE-IP/',
      steps: `<pre><code>whatweb -v http://127.0.0.1:4280
curl -sI http://192.168.56.M/
whatweb http://192.168.56.M/</code></pre>
<p>List server software, language, framework and versions for each, and how you know (which clue).</p>`,
      hints: [
        '<p><code>curl -sI</code> fetches headers only.</p>',
        '<p>Metasploitable\'s root page links to several apps. Fingerprint the main page and at least one of them.</p>',
        '<p>Technique: corroborate. A version from a header plus the same version from an error page is a fact; one clue alone is a guess.</p>',
      ],
    },
    {
      title: 'PortSwigger: three information-disclosure labs',
      target: 'PortSwigger Academy (hosted labs)',
      steps: `<p>Solve, in order:</p>
<ol><li><em>Information disclosure in error messages</em></li><li><em>Information disclosure on debug page</em></li><li><em>Source code disclosure via backup files</em></li></ol>
<p>Use only Burp and the browser. After each, write one line on how you found it.</p>`,
      hints: [
        '<p>Lab 1: what happens if a parameter gets a value of the wrong type? Lab 2: read the HTML comments. Lab 3: what does robots.txt tell crawlers to avoid?</p>',
        '<p>Lab 1 wants a framework version, lab 2 wants an environment variable value, lab 3 wants a hard-coded password.</p>',
        '<p>Technique: forced errors; comments pointing to debug pages; robots.txt pointing to backup directories with <code>.bak</code> source files.</p>',
      ],
    },
  ],
  quiz: [
    { kind: 'recall', q: 'Is robots.txt a security control?', a: '<p>No. It\'s a polite request to crawlers that anyone can read, and it often lists exactly the paths an owner considers sensitive.</p>', tags: ['recon'] },
    { kind: 'recall', q: 'Name four places that reveal the tech stack without any scanner.', a: '<p>Response headers (Server, X-Powered-By), cookie names, file paths and extensions, error pages and stack traces. Also page source (script names), favicons and titles.</p>', tags: ['recon'] },
    { kind: 'scenario', q: 'You see <code>Server: Apache/2.2.8 (Ubuntu) DAV/2</code>. What do you write in your notes and what do you do next?', a: '<p>Record the exact version and modules. Next, check it corroborates elsewhere (error page, -sV), then later look up known CVEs for that version (Day 45). It\'s also an info-disclosure finding by itself (version banner).</p>', tags: ['recon'] },
    { kind: 'scenario', q: 'An HTML comment says <code>&lt;!-- old admin at /admin-v1 --&gt;</code>. What\'s your next request, and what are you looking for?', a: '<p>Request <code>/admin-v1</code> (and variants) unauthenticated and as a low-privilege user. Look for missing access control, old vulnerable code, or default credentials. Old features are often forgotten by whoever maintains access checks.</p>', tags: ['recon'] },
    { kind: 'recall', q: 'Why deliberately cause errors during recon?', a: '<p>Error handlers are often the least-reviewed code. Verbose errors leak frameworks, versions, file paths, queries and sometimes data.</p>', tags: ['recon'] },
  ],
  review: [
    { q: 'What sections belong in a per-target recon file?', a: '<p>Tech stack, features, endpoints, interesting files, leaks, ideas to test (plus scope at the top).</p>', tags: ['recon'] },
  ],
  log: 'What was the single most useful leak you found today, and how did you find it?',
};

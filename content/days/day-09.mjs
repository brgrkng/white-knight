export default {
  day: 9,
  phase: 1,
  title: 'Finding endpoints in JavaScript',
  minutes: '90–120 min',
  summary: 'Modern apps ship their whole client, including routes the UI never shows you, as JavaScript. Learn to read bundles with DevTools, pretty-print and search them, use source maps, and pull out every API route and parameter.',
  objectives: [
    'Use DevTools Network and Sources to find and read JS bundles',
    'Extract API routes and parameters from minified code',
    'Explain what source maps expose and how to spot them',
    'Find Juice Shop\'s hidden routes from its JavaScript alone',
  ],
  terms: [
    { term: 'Bundle', def: 'One or a few large JS files produced by a build tool (webpack, Vite, esbuild) containing the app and its libraries.' },
    { term: 'Minification', def: 'Shrinking JS by removing whitespace and renaming variables. It hinders reading, but string literals like URLs survive intact.' },
    { term: 'Pretty-print', def: 'Reformatting minified code with indentation ({} button in DevTools Sources) so it\'s readable.' },
    { term: 'Source map', def: 'A .map file that maps minified code back to the original source files, comments and names. Shipping it to production exposes the source.' },
    { term: 'Endpoint', def: 'A specific URL + method the server handles, e.g. POST /api/Feedbacks.' },
    { term: 'Hidden route', def: 'A client route or API endpoint that exists in code but isn\'t linked from the UI. Hidden ≠ protected.' },
    { term: 'DevTools', def: 'The browser\'s built-in developer tools (F12): Elements, Console, Sources, Network, Application/Storage.' },
  ],
  theory: `
<h3>Why JavaScript is the best recon source</h3>
<p>A single-page app has to know every API route it might ever call, for every role, so the strings are in the bundle you downloaded. Admin screens, debug features, old API versions, feature flags: if the client can render it, the client contains it. Reading JS is how testers find the endpoints scanners and wordlists never guess.</p>

<h3>DevTools workflow</h3>
<ol>
<li><strong>Network tab</strong> (filter: JS): which scripts load? Note <code>main.*.js</code>, <code>vendor.*.js</code>, lazily-loaded chunks (they appear when you visit certain pages, so visit everything).</li>
<li><strong>Sources tab</strong>: open a file, click <code>{}</code> to pretty-print. <code>Ctrl+Shift+F</code> searches across <em>all</em> loaded sources.</li>
<li>Search terms that pay off: <code>/api/</code>, <code>/rest/</code>, <code>/v1</code>, <code>http</code>, <code>path:</code>, <code>route</code>, <code>admin</code>, <code>token</code>, <code>key</code>, <code>secret</code>, <code>debug</code>, <code>.post(</code>, <code>.get(</code>, <code>fetch(</code>.</li>
<li>For each hit, read the surrounding code: what method, what parameters, what does it do with the response, which UI component calls it?</li>
</ol>

<h3>Reading minified code</h3>
<p>Variables become <code>e</code>, <code>t</code>, <code>n</code>, but string literals, object keys and API paths stay. A typical Angular service call looks like this after pretty-printing:</p>
<pre><code>this.http.get(this.hostServer + "/rest/user/authentication-details/", ...)
this.http.post(this.host + "/", e).pipe(...)       // host = ".../api/Feedbacks"</code></pre>
<p>Find where <code>host</code> is set to get the full path. Router configs are a goldmine: an array of <code>{path: "administration", component: ..., canActivate: [...]}</code> objects lists every client route, and <code>canActivate</code> tells you there's a guard, which is client-side only.</p>

<h3>Source maps</h3>
<p>If a bundle ends with <code>//# sourceMappingURL=main.js.map</code> and that <code>.map</code> file is served, DevTools rebuilds the original source tree, comments and all. In production that's an information disclosure finding, and it makes your reading far easier. Check for <code>.map</code> files even when the comment is missing: try <code>main.js.map</code> next to <code>main.js</code>.</p>

<h3>Command-line extraction</h3>
<p>For big apps, grep beats scrolling:</p>
<pre><code>curl -s http://127.0.0.1:3000/main.js -o main.js
grep -oE '"/(api|rest)/[A-Za-z0-9_/.-]*' main.js | sort -u
grep -oE '"(https?:)?//[^"]+"' main.js | sort -u | head -50</code></pre>
<p>Tools like LinkFinder automate this. The course rule is manual first: you'll recognise what tools miss only if you've done it by hand.</p>

<h3>From route list to test list</h3>
<p>Every endpoint you extract goes into your inventory with: method, path, parameters, auth required (yes/no/unknown), and where in the UI it's used (or "not in UI"). The "not in UI" ones are top priority: they're the least tested by the developers.</p>
`,
  refs: [
    { title: 'Chrome DevTools: Sources panel', url: 'https://developer.chrome.com/docs/devtools/sources', note: 'search, pretty-print, breakpoints' },
    { title: 'Firefox DevTools: Debugger', url: 'https://firefox-source-docs.mozilla.org/devtools-user/debugger/', note: 'same in Firefox' },
    { title: 'MDN: Source maps', url: 'https://developer.mozilla.org/en-US/docs/Glossary/Source_map', note: 'what a .map file is' },
    { title: 'Pwning Juice Shop: Finding the score board', url: 'https://pwning.owasp-juice.shop/companion-guide/latest/part1/challenges.html', note: 'only after you\'ve tried' },
  ],
  labs: [
    {
      title: 'Find the Score Board from the JavaScript',
      target: 'Juice Shop',
      steps: `<p>Juice Shop has a hidden page listing all its challenges, linked from nowhere in the UI. Find its route by reading the JS, not by guessing, then visit it. It becomes your progress tracker for Juice Shop.</p>`,
      hints: [
        '<p>Network tab → JS → the biggest file that isn\'t vendor/polyfills. Pretty-print it.</p>',
        '<p>Search for <code>path:</code> to find the Angular router config, and look for a route name that sounds like scoring.</p>',
        '<p>Technique: router config extraction. Client routes live after <code>#/</code> in the URL.</p>',
      ],
    },
    {
      title: 'Extract every API route',
      target: 'Juice Shop main bundle',
      steps: `<p>Use both DevTools search and the <code>curl | grep</code> approach from the theory. Build an endpoint inventory in your recon notes with columns: method, path, parameters, auth required?, seen in UI?</p>
<p>Aim for 25+ endpoints. Mark the ones you never saw in Burp's history while browsing.</p>`,
      hints: [
        '<p>There are two families: <code>/api/...</code> (generic REST resources) and <code>/rest/...</code> (custom routes). The <code>/api/</code> ones are often built as <code>host + "/"</code> + id, so search for the resource names too.</p>',
        '<p>For methods, look at whether the call is <code>.get(</code>, <code>.post(</code>, <code>.put(</code>, <code>.delete(</code>.</p>',
        '<p>Technique: diff the JS route list against Burp\'s site map. Routes in the JS but not in the site map are untested surface.</p>',
      ],
    },
    {
      title: 'Hidden admin route: what\'s client-side, what\'s server-side?',
      target: 'Juice Shop administration route',
      steps: `<p>Find the administration route in the JS and visit it as a normal logged-in user. Then answer: is the block (if any) enforced in the browser or by the server? Prove it by looking at which API calls the page makes and what they return to you. (Don't escalate privileges yet. Observe and record.)</p>`,
      hints: [
        '<p>Look for <code>canActivate</code> on that route in the router config.</p>',
        '<p>The page loads data from API endpoints. Check in Burp whether those requests succeed for your user.</p>',
        '<p>Technique: client route guards decide what the browser shows; only the API response decides what you actually get. You\'ll exploit this pattern on Day 17.</p>',
      ],
    },
    {
      title: 'Check for source maps',
      target: 'Juice Shop and DVWA',
      steps: `<p>For each JS file Juice Shop loads, check whether a <code>.map</code> exists (look for <code>sourceMappingURL</code> and request <code>FILE.js.map</code>). Do the same on DVWA. Record what you find either way.</p>`,
      hints: [
        '<p><code>tail -c 200 main.js</code> shows the end of the file, where the comment lives.</p>',
        '<p>Request the .map URL with curl and check the status code and Content-Type.</p>',
        '<p>Technique: no map is a fine result. Write it down. "Checked, not present" is part of good notes.</p>',
      ],
    },
  ],
  quiz: [
    { kind: 'recall', q: 'Why do API paths survive minification?', a: '<p>Minifiers rename variables and strip whitespace but can\'t change string literals or object keys the code depends on. URLs are strings.</p>', tags: ['js-recon'] },
    { kind: 'recall', q: 'What does a production source map give an attacker?', a: '<p>The original, readable source: file structure, comments, real names, sometimes secrets and internal URLs. It\'s an information-disclosure finding.</p>', tags: ['js-recon'] },
    { kind: 'scenario', q: 'The router has <code>{path: "admin", canActivate: [AdminGuard]}</code>. A normal user is redirected away. Is the admin area secure?', a: '<p>Not proven. The guard is client-side. Find the API calls the admin page makes and send them yourself as a normal user. Only the server\'s answer matters.</p>', tags: ['js-recon'] },
    { kind: 'scenario', q: 'You find <code>/api/v1/users/export</code> in JS but never see it in Burp history. What do you do with it?', a: '<p>Add it to the inventory as "not in UI", high priority. Work out its method and parameters from the surrounding code, then request it unauthenticated and as a normal user, and record responses.</p>', tags: ['js-recon', 'recon'] },
    { kind: 'recall', q: 'Name five search terms worth trying in a JS bundle.', a: '<p>For example <code>/api/</code>, <code>/rest/</code>, <code>admin</code>, <code>token</code>, <code>secret</code>, <code>key</code>, <code>debug</code>, <code>path:</code>, <code>fetch(</code>, <code>.post(</code>.</p>', tags: ['js-recon'] },
  ],
  review: [
    { q: 'Where do you look in DevTools to search across every loaded script at once?', a: '<p>Sources/Debugger panel, global search (Ctrl+Shift+F).</p>', tags: ['js-recon'] },
  ],
  log: 'How many endpoints did you find that never appeared in the UI? Which one looks most promising and why?',
};

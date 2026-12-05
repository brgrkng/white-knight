export default {
  day: 7,
  phase: 1,
  title: 'Web apps from an attacker\'s view',
  minutes: '60–90 min',
  summary: 'Re-read the backend knowledge you already have with an attacker\'s eyes: what runs where, how state is kept, what the same-origin policy actually protects, and where the trust boundaries sit.',
  objectives: [
    'Classify any check as client-side or server-side and say which one counts',
    'Compare server-side sessions and bearer tokens, including their failure modes',
    'Explain the same-origin policy and what CORS relaxes',
    'Draw trust boundaries on an app diagram',
  ],
  terms: [
    { term: 'Client-side', def: 'Code and checks that run in the user\'s browser (HTML, JS, SPA frameworks). Fully controlled by the user, and therefore by an attacker.' },
    { term: 'Server-side', def: 'Code that runs on infrastructure the app owner controls. The only place a security check actually counts.' },
    { term: 'SPA', def: 'Single-page application: one HTML shell, with JavaScript (Angular, React, Vue) rendering views and calling a JSON API.' },
    { term: 'Routing', def: 'Mapping a URL (and method) to code. SPAs have client routes (#/admin) and server API routes (/api/...); only the latter are enforced.' },
    { term: 'Session (server-side)', def: 'State stored on the server, referenced by a random session ID in a cookie.' },
    { term: 'Bearer token', def: 'A token whose possession alone grants access, sent as Authorization: Bearer TOKEN. Often a JWT.' },
    { term: 'JWT', def: 'JSON Web Token: header.payload.signature, each part base64url-encoded. The payload is readable by anyone; only the signature stops tampering.' },
    { term: 'Origin', def: 'Scheme + host + port, e.g. https://app.example.com:443. Different in any part = different origin.' },
    { term: 'Same-origin policy (SOP)', def: 'Browser rule: a page\'s scripts can send requests to other origins but can\'t read their responses (unless CORS allows).' },
    { term: 'CORS', def: 'Cross-Origin Resource Sharing: response headers (Access-Control-Allow-Origin, -Credentials) that let a server opt in to cross-origin reads.' },
    { term: 'Trust boundary', def: 'A line where data passes from a less trusted zone to a more trusted one (browser → API, API → database, app → third-party). Validation belongs at each crossing.' },
  ],
  theory: `
<h3>The only rule that matters</h3>
<p><strong>Anything that runs in the browser is a suggestion.</strong> Disabled buttons, hidden fields, client-side validation, routes hidden from the menu, prices calculated in JavaScript: the user owns all of it and can change it with DevTools or Burp. A security property only exists if the <em>server</em> enforces it on every request.</p>
<p>As a developer you put validation in the frontend for UX and (hopefully) repeat it on the backend for security. As a tester you hunt for the places where step two was forgotten.</p>

<h3>How a modern app is shaped</h3>
<pre><code>Browser                         |  Server side
  Angular/React SPA (main.js)   |   Reverse proxy / CDN
   - client routes #/admin      |     -> API (Node, .NET, Python...)
   - stores token               |          - auth middleware
   - calls  /api/... /rest/...  |          - business logic
                                |          -> DB, cache, file storage,
                                |             third-party APIs, queues</code></pre>
<p>Juice Shop is exactly this: an Angular SPA calling a Node/Express REST API backed by SQLite and a MongoDB-like store. The <code>#/administration</code> page exists in the JS for everyone; whether its API calls work for <em>you</em> is up to the server.</p>

<h3>Sessions vs tokens</h3>
<table>
<tr><th></th><th>Server-side session</th><th>Bearer token (JWT)</th></tr>
<tr><td>Browser holds</td><td>Random ID in a cookie</td><td>Signed token (cookie, localStorage, or memory)</td></tr>
<tr><td>Server holds</td><td>The session data</td><td>Nothing (stateless) or a denylist</td></tr>
<tr><td>Logout / revoke</td><td>Delete the session: instant</td><td>Hard: token valid until expiry unless denylisted</td></tr>
<tr><td>Sent automatically?</td><td>Yes (cookie), so CSRF matters</td><td>Only if in a cookie; a header must be added by JS</td></tr>
<tr><td>Typical bugs</td><td>Predictable IDs, fixation, no rotation on login</td><td>Weak/none algorithm, unverified signature, sensitive data in payload, stored where XSS can read it</td></tr>
</table>
<p>A JWT payload is only base64url-encoded: paste one into a decoder and read it. Never assume anything inside is secret.</p>

<h3>Same-origin policy and CORS</h3>
<p>An <strong>origin</strong> is scheme + host + port. The SOP says a script from origin A can <em>send</em> a request to origin B (forms and images always could) but can't <em>read</em> B's response. That one asymmetry explains two bug classes:</p>
<ul>
<li><strong>CSRF</strong>: sending is allowed, and cookies ride along, so a malicious site can make your browser perform actions on another site (Day 24; SameSite cookies are the fix).</li>
<li><strong>CORS misconfig</strong>: a server that answers <code>Access-Control-Allow-Origin: &lt;whatever Origin you sent&gt;</code> plus <code>Allow-Credentials: true</code> lets any website read your authenticated data (Day 28).</li>
</ul>

<h3>Trust boundaries</h3>
<p>Draw the app, then draw a line wherever data crosses from less trusted to more trusted: browser→API, API→database (SQL injection lives here), API→OS shell (command injection), API→another internal service (SSRF), user upload→file system. Every bug class in Phase 2 is "untrusted data crossed a boundary without being handled". That's the mental model you'll test with.</p>
`,
  refs: [
    { title: 'PortSwigger: Same-origin policy', url: 'https://portswigger.net/web-security/cors/same-origin-policy', note: 'short and precise' },
    { title: 'MDN: Same-origin policy', url: 'https://developer.mozilla.org/en-US/docs/Web/Security/Same-origin_policy', note: 'what counts as same origin' },
    { title: 'OWASP Session Management Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html', note: 'the defender\'s checklist' },
    { title: 'jwt.io introduction', url: 'https://jwt.io/introduction', note: 'JWT structure' },
  ],
  labs: [
    {
      title: 'Map Juice Shop\'s architecture from the outside',
      target: 'Juice Shop (127.0.0.1:3000) through Burp',
      steps: `<p>Browse every visible page with Burp's HTTP history recording. Then write a one-paragraph architecture note: what's the frontend framework, what URL prefixes does the API use, what format does it speak, where's the auth token stored and how is it sent?</p>`,
      hints: [
        '<p>Filter HTTP history to hide images and CSS. What\'s left is the API.</p>',
        '<p>Look for two API prefixes (they behave differently), and check the <code>Authorization</code> header after login.</p>',
        '<p>Technique: architecture first, bugs later. Knowing it\'s an SPA + JSON API tells you to look for hidden client routes and unprotected API endpoints.</p>',
      ],
    },
    {
      title: 'Client-side vs server-side checks in DVWA',
      target: 'DVWA (127.0.0.1:4280)',
      steps: `<p>Log in, then look at your cookies. DVWA has a "security level" setting. Find where that level is stored and change it <em>without</em> using the DVWA Security page. What does that tell you about the app's trust boundary? (DVWA does this on purpose; the lesson is spotting it.)</p>`,
      hints: [
        '<p>DevTools → Application/Storage → Cookies, or Burp\'s HTTP history.</p>',
        '<p>One cookie has a very readable value.</p>',
        '<p>Technique: a security decision taken from a client-controlled cookie is client-side, whatever the server does with it. Real apps make the same mistake with <code>isAdmin=false</code> or <code>role</code> cookies.</p>',
      ],
    },
    {
      title: 'Decode a JWT by hand',
      target: 'your Juice Shop token',
      steps: `<p>Copy your Juice Shop token. In Kali, decode the payload without any website:</p>
<pre><code>TOKEN='paste-here'
echo "$TOKEN" | cut -d. -f2 | tr '_-' '/+' | base64 -d 2>/dev/null; echo</code></pre>
<p>What's inside? Anything that shouldn't be? What algorithm does the header claim?</p>`,
      hints: [
        '<p>Decode the first part (header) the same way: <code>cut -d. -f1</code>.</p>',
        '<p>Base64url drops padding (<code>=</code>), so <code>base64 -d</code> may complain at the end. The content is still readable.</p>',
        '<p>Technique: the payload is public. Look for emails, roles, password hashes, internal IDs. Juice Shop puts something in there that should never be in a token.</p>',
      ],
    },
    {
      title: 'Trust boundaries on your own project',
      target: 'one backend you\'ve built (diagram only, no testing)',
      steps: `<p>Draw your own app (paper, Excalidraw, or ASCII in <code>notes/</code>). Mark each trust boundary and, for each one, write which bug class lives there and whether you remember validating at that crossing. This becomes input for the capstone.</p>`,
      hints: [
        '<p>Start from the browser and follow one request all the way to the database and back.</p>',
        '<p>Don\'t forget the less obvious ones: file uploads, webhooks from third parties, admin tools, background jobs.</p>',
        '<p>Technique: browser→API = auth/access control/injection; API→DB = SQLi; API→shell = command injection; API→URL fetch = SSRF; upload→disk = file upload/path traversal.</p>',
      ],
    },
  ],
  quiz: [
    { kind: 'recall', q: 'A "Delete" button is hidden for non-admins in the UI. Is the delete function protected?', a: '<p>Unknown, and probably not: hiding is client-side. It\'s protected only if the server checks the role on the delete request itself. Test by sending the request as a normal user.</p>', tags: ['http'] },
    { kind: 'recall', q: 'Why is logout harder with stateless JWTs than with server sessions?', a: '<p>The server keeps no state, so a stolen or "logged-out" token stays valid until it expires, unless the server keeps a denylist (which re-introduces state).</p>', tags: ['cookies'] },
    { kind: 'recall', q: 'Are <code>https://a.example.com</code> and <code>https://example.com</code> the same origin? And <code>http://example.com</code> vs <code>https://example.com</code>?', a: '<p>No and no. Host differs in the first, scheme (and port) in the second.</p>', tags: ['http'] },
    { kind: 'scenario', q: 'An API returns <code>Access-Control-Allow-Origin</code> equal to whatever <code>Origin</code> you send, plus <code>Access-Control-Allow-Credentials: true</code>. Why care?', a: '<p>Any website can make a logged-in victim\'s browser call this API with cookies and <em>read</em> the response, stealing their data. Reflected origin + credentials is the classic CORS misconfig.</p>', tags: ['http'] },
    { kind: 'scenario', q: 'You decode a JWT and see <code>"role":"customer"</code>. What two things do you test?', a: '<p>(1) Change the role and re-sign it with "none" or no signature, and see if the server still accepts it (signature not verified). (2) Whether the server actually uses the role claim for authorization. Day 19 covers JWT attacks properly.</p>', tags: ['encoding'] },
  ],
  review: [
    { q: 'Name four trust boundaries in a typical web app and the bug class at each.', a: '<p>Browser→API (access control, injection), API→DB (SQLi), API→OS (command injection), API→outbound URL (SSRF), upload→filesystem (upload/path traversal).</p>', tags: ['http'] },
  ],
  log: 'Which trust boundary in your own project worries you most, and why?',
};

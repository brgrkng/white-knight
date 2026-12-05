export default {
  day: 6,
  phase: 0,
  title: 'HTTP in depth + Burp setup',
  minutes: '90–120 min',
  summary: 'HTTP is the language of every web and API target. Learn to read raw requests and responses, cookies and their flags, redirects and caching, then put Burp Suite in the middle and change your first request.',
  objectives: [
    'Read a raw HTTP request and response line by line',
    'Explain each cookie flag and what attack it limits',
    'Configure Burp\'s proxy, browser, CA trust and target scope',
    'Intercept, modify and replay a request',
  ],
  terms: [
    { term: 'HTTP request line', def: 'The first line of a request: METHOD PATH VERSION, e.g. GET /api/users?id=5 HTTP/1.1.' },
    { term: 'Status code', def: 'Three-digit result: 2xx success, 3xx redirect, 4xx client error, 5xx server error.' },
    { term: 'Header', def: 'Name: value metadata on a request or response (Host, Cookie, Content-Type, Location, Set-Cookie...).' },
    { term: 'Host header', def: 'Required in HTTP/1.1: tells the server which site you want, since many sites share one IP. Trusting it blindly causes bugs.' },
    { term: 'Cookie', def: 'Data the server asks the browser to store (Set-Cookie) and send back automatically (Cookie) on matching requests.' },
    { term: 'HttpOnly', def: 'Cookie flag: JavaScript can\'t read it via document.cookie. Limits session theft through XSS.' },
    { term: 'Secure (cookie flag)', def: 'Cookie flag: only sent over HTTPS.' },
    { term: 'SameSite', def: 'Cookie flag controlling cross-site sending: Strict, Lax (modern default) or None (must be Secure). Main CSRF defence.' },
    { term: 'Redirect', def: '3xx response with a Location header. 301/308 permanent, 302/303/307 temporary; 307/308 keep the method and body.' },
    { term: 'Cache-Control', def: 'Header controlling who may cache a response and for how long (no-store, private, max-age...).' },
    { term: 'Content-Type', def: 'Media type of the body: text/html, application/json, application/x-www-form-urlencoded, multipart/form-data.' },
    { term: 'Intercepting proxy', def: 'A tool (Burp, ZAP) sitting between browser and server, letting you view, pause, modify and replay traffic.' },
    { term: 'Burp Repeater', def: 'Burp tool to edit and resend one request repeatedly and compare responses.' },
    { term: 'CA certificate (Burp)', def: 'Burp\'s own certificate authority. Trusting it lets Burp decrypt HTTPS by issuing certificates on the fly.' },
  ],
  theory: `
<h3>Anatomy of an exchange</h3>
<pre><code>POST /rest/user/login HTTP/1.1            <- method, path(+query), version
Host: 127.0.0.1:3000                      <- which site
User-Agent: Mozilla/5.0 ...
Content-Type: application/json            <- how to parse the body
Content-Length: 44
Cookie: language=en; welcomebanner_status=dismiss
                                          <- blank line ends headers
{"email":"a@b.c","password":"hunter2"}    <- body

HTTP/1.1 401 Unauthorized                 <- version, status, reason
Content-Type: text/html; charset=utf-8
Set-Cookie: session=abc123; Path=/; HttpOnly; Secure; SameSite=Lax
Cache-Control: no-store
                                          <- blank line
Invalid email or password.</code></pre>
<p>HTTP is text (HTTP/2 is binary on the wire, but Burp shows it as text). Everything the browser does is just requests like this, which means you can send any of them yourself, with any values. The UI is a suggestion; the request is the truth.</p>

<h3>Methods and status codes worth knowing cold</h3>
<table>
<tr><th>Method</th><th>Meaning</th><th>Code</th><th>Meaning / tester's note</th></tr>
<tr><td>GET</td><td>Read; params in URL</td><td>200</td><td>OK</td></tr>
<tr><td>POST</td><td>Create/act; params in body</td><td>301/302</td><td>Redirect: read the <code>Location</code></td></tr>
<tr><td>PUT / PATCH</td><td>Replace / partially update</td><td>304</td><td>Not modified (cache)</td></tr>
<tr><td>DELETE</td><td>Delete</td><td>401 vs 403</td><td>Not authenticated vs authenticated but not allowed</td></tr>
<tr><td>OPTIONS</td><td>What's allowed? (CORS preflight)</td><td>404</td><td>Not found, or "hiding" something you lack access to</td></tr>
<tr><td>HEAD</td><td>GET without body</td><td>405 / 500</td><td>Method not allowed / server error: errors leak info</td></tr>
</table>

<h3>Cookies and their flags</h3>
<p>The server sets a cookie with <code>Set-Cookie</code>; the browser sends it back with every matching request. Attributes:</p>
<ul>
<li><strong>HttpOnly</strong>: no access from JavaScript, so XSS can't simply read the session cookie.</li>
<li><strong>Secure</strong>: HTTPS only, so it isn't leaked over plain HTTP.</li>
<li><strong>SameSite</strong>: <code>Strict</code> (never cross-site), <code>Lax</code> (only top-level GET navigations cross-site; Chrome's default), <code>None</code> (always; requires Secure). This is the main modern CSRF defence (Day 24).</li>
<li><strong>Domain / Path</strong>: which hosts and paths receive it. <code>Domain=example.com</code> also sends it to every subdomain, so one weak subdomain can then read or set it.</li>
<li><strong>Expires / Max-Age</strong>: persistent vs session cookie.</li>
</ul>
<p>Checking these flags on session cookies is part of every web assessment.</p>

<h3>Redirects and caching (briefly)</h3>
<p>A redirect is just a 3xx response with a <code>Location</code> header; the browser follows it. If the app builds <code>Location</code> from user input you get open redirects (Day 25). 307/308 keep the method and body; 301/302 often turn POST into GET.</p>
<p><code>Cache-Control: no-store</code> on sensitive responses stops shared caches (and the browser) keeping them. Missing it on account pages is a finding; misconfigured CDNs caching personal pages is a serious one (web cache deception).</p>

<h3>Burp Suite: the tool you'll live in</h3>
<p>Burp Community is a proxy: browser → Burp (127.0.0.1:8080) → server. For HTTPS, Burp decrypts traffic by acting as a certificate authority, which only works if the browser trusts Burp's CA. The easy path is Burp's built-in Chromium (<em>Proxy → Intercept → Open browser</em>), which already trusts it. The course also has you set up a dedicated Firefox profile, because that's what you'll use against real in-scope targets.</p>
<div class="callout warn"><p>Only trust Burp's CA in a <strong>dedicated</strong> browser profile used for testing, never your everyday one. Anyone with that CA's private key could intercept that browser's HTTPS traffic.</p></div>
<p><strong>Scope</strong> in Burp (<em>Target → Scope</em>) limits what's logged and what tools act on. Set it to your lab target every time. It keeps noise out of your history, and later it stops you accidentally sending payloads at third-party domains the target loads (analytics, CDNs).</p>
`,
  refs: [
    { title: 'MDN: An overview of HTTP', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview', note: 'plus the Messages and Cookies pages' },
    { title: 'MDN: Set-Cookie', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie', note: 'every attribute' },
    { title: 'PortSwigger: Getting started with Burp Suite', url: 'https://portswigger.net/burp/documentation/desktop/getting-started', note: 'official tutorial' },
    { title: 'PortSwigger: Installing Burp\'s CA certificate', url: 'https://portswigger.net/burp/documentation/desktop/external-browser-config/certificate', note: 'Firefox steps' },
  ],
  labs: [
    {
      title: 'Read HTTP with curl first',
      target: 'Juice Shop at http://127.0.0.1:3000 (inside Kali)',
      steps: `<pre><code>curl -v http://127.0.0.1:3000/ -o /dev/null
curl -i http://127.0.0.1:3000/rest/admin/application-version
curl -i -X OPTIONS http://127.0.0.1:3000/api/Products
curl -i http://127.0.0.1:3000/ftp</code></pre>
<p>For each response note: status, Content-Type, any Set-Cookie, any header that reveals technology, and anything that surprises you.</p>`,
      hints: [
        '<p><code>-v</code> shows the request lines starting with <code>&gt;</code> and the response headers with <code>&lt;</code>.</p>',
        '<p>Look at headers like <code>X-Powered-By</code>, <code>Access-Control-Allow-Origin</code>, <code>Feature-Policy</code>, and at what <code>/ftp</code> returns.</p>',
        '<p>Technique: every response header is a fingerprint, and every directory listing is a gift. Write both into your recon notes.</p>',
      ],
    },
    {
      title: 'Set up Burp, scope, and intercept your first request',
      target: 'Burp Community in Kali + Juice Shop',
      steps: `<ol><li>Start Burp (<code>burpsuite</code>), temporary project, defaults.</li>
<li><em>Target → Scope</em>: add <code>http://127.0.0.1:3000</code>. Answer "yes" to stop logging out-of-scope items.</li>
<li><em>Proxy → Intercept → Open browser</em>, browse Juice Shop, then turn Intercept on.</li>
<li>Try to log in with any email and password. Burp pauses the request. Change the email in the body and forward it. Does the error change?</li></ol>`,
      hints: [
        '<p>If nothing is intercepted, check that Intercept is "on" and you\'re using Burp\'s browser, not Kali\'s Firefox.</p>',
        '<p>Juice Shop\'s login is <code>POST /rest/user/login</code> with a JSON body. Edit it in the raw tab.</p>',
        '<p>Technique: intercept = pause and edit live. Most of the time you leave Intercept off and work from <em>HTTP history</em> instead.</p>',
      ],
    },
    {
      title: 'Repeater: replay and vary',
      target: 'Burp + Juice Shop',
      steps: `<p>From HTTP history, send <code>GET /rest/products/search?q=apple</code> to Repeater (Ctrl+R). Vary <code>q</code>: empty, a single quote <code>'</code>, a very long string. Note status, length and anything odd in each response. (You're observing, not exploiting. Injection is Day 20.)</p>`,
      hints: [
        '<p>The search box on the Juice Shop front page triggers the request.</p>',
        '<p>Watch the response length and status at the bottom right, and look for anything that looks like an error from a database.</p>',
        '<p>Technique: Repeater is a lab bench. Change one variable at a time, record what changes. An error from a single quote is a signal worth writing down for Day 21.</p>',
      ],
    },
    {
      title: 'Dedicated Firefox profile trusting Burp\'s CA',
      target: 'Kali\'s Firefox',
      steps: `<ol><li><code>firefox -P</code> → create a profile called <code>burp</code>.</li>
<li>In that profile, set a manual proxy to <code>127.0.0.1:8080</code> (Settings → Network Settings), and also tick the HTTPS option.</li>
<li>Browse to <code>http://burp</code> → CA Certificate → download → Settings → Certificates → Import → trust for websites.</li>
<li>Visit an HTTPS page and confirm Burp shows the decrypted traffic (then remove it from history: it's out of scope).</li></ol>`,
      hints: [
        '<p>If <code>http://burp</code> doesn\'t load, the proxy isn\'t set in this profile.</p>',
        '<p>Firefox has its own certificate store, separate from the OS one. Import it there.</p>',
        '<p>Technique: a dedicated testing profile keeps the trusted CA and proxy settings away from your everyday browsing. Add the FoxyProxy extension later for quick toggling.</p>',
      ],
    },
    {
      title: 'Audit Juice Shop\'s cookies',
      target: 'Juice Shop, after registering and logging in',
      steps: `<p>Register an account, log in, then find every <code>Set-Cookie</code> in HTTP history and check the browser's storage (DevTools → Application/Storage). For each cookie and token: name, flags, and what it seems to be for. Where is the session or auth token actually kept?</p>`,
      hints: [
        '<p>Not every app uses a session cookie. Check Local Storage too.</p>',
        '<p>Juice Shop puts a JWT in a cookie <em>and</em> in local storage, and sends it as an <code>Authorization: Bearer</code> header.</p>',
        '<p>Technique: if a token lives somewhere JavaScript can read (localStorage or a non-HttpOnly cookie), any XSS can steal it. Note it for Day 22.</p>',
      ],
    },
  ],
  quiz: [
    { kind: 'recall', q: 'What\'s the difference between 401 and 403?', a: '<p>401 = not authenticated (who are you?). 403 = authenticated but not allowed. Apps often misuse them, and a 403 confirms the resource exists.</p>', tags: ['http'] },
    { kind: 'recall', q: 'Which cookie flag limits XSS session theft, which limits CSRF, and which limits network sniffing?', a: '<p>HttpOnly; SameSite; Secure.</p>', tags: ['cookies', 'http'] },
    { kind: 'scenario', q: 'A request carries <code>role=user</code> as a hidden form field. What do you try, and with which Burp tool?', a: '<p>Change it to <code>admin</code> (or similar) in Repeater or with Intercept, and see if the server trusts it. Client-side values are attacker-controlled. This is an access control test (Day 17).</p>', tags: ['http', 'burp'] },
    { kind: 'recall', q: 'Why use a dedicated browser profile for Burp\'s CA?', a: '<p>Trusting a CA means anything signed by it is believed. Keep that trust (and the proxy setting) away from your everyday browsing, banking and so on.</p>', tags: ['burp', 'tls'] },
    { kind: 'scenario', q: 'You see <code>Set-Cookie: session=...; Domain=example.com</code> with no HttpOnly. What two risks do you write down?', a: '<p>JavaScript can read it, so any XSS steals the session. And it\'s sent to every subdomain, so any compromised or takeover-able subdomain receives it.</p>', tags: ['cookies'] },
    { kind: 'recall', q: 'Why does Burp scope matter beyond tidiness?', a: '<p>It keeps tools and your attention on authorized hosts. Without it, active tools might send payloads to third-party domains the target page loads, which is out of scope.</p>', tags: ['burp', 'scope'] },
  ],
  review: [
    { q: 'Which redirect codes preserve the request method and body?', a: '<p>307 (temporary) and 308 (permanent). 301/302 often become GET.</p>', tags: ['http'] },
  ],
  log: 'Where does Juice Shop keep its auth token, and what does that mean for XSS later? What did intercepting your first request feel like?',
};

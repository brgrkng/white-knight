export default {
  day: 11,
  phase: 1,
  title: 'Burp in depth',
  minutes: '90–120 min',
  summary: 'Go from "Burp is a proxy" to Burp as a workbench: site map and scope, Repeater for careful experiments, Intruder for controlled automation (throttled in Community), Comparer, Decoder and Logger, and a method for working a target section by section.',
  objectives: [
    'Use the site map and scope to organise an app',
    'Run Intruder attacks with the right attack type and payloads',
    'Spot subtle response differences with Comparer',
    'Decode and encode data with Decoder',
  ],
  terms: [
    { term: 'Site map', def: 'Burp\'s tree of every host, path and request seen, under Target. Grey entries were linked but not yet requested.' },
    { term: 'Burp Intruder', def: 'Automates sending a request many times with payloads in marked positions. Rate-throttled in Community edition.' },
    { term: 'Payload position', def: 'A marked spot (§like this§) in an Intruder request that gets replaced by each payload.' },
    { term: 'Sniper', def: 'Intruder attack type: one payload set, tried in each position one at a time.' },
    { term: 'Battering ram', def: 'Intruder attack type: the same payload placed in all positions at once.' },
    { term: 'Pitchfork', def: 'Intruder attack type: several payload sets iterated in parallel (username1+password1, username2+password2...).' },
    { term: 'Cluster bomb', def: 'Intruder attack type: every combination of several payload sets. Request count multiplies.' },
    { term: 'Burp Comparer', def: 'Diffs two requests or responses by words or bytes to reveal small differences.' },
    { term: 'Burp Decoder', def: 'Encodes and decodes URL, HTML, Base64, hex and more, and hashes data.' },
    { term: 'Grep - Match / Extract', def: 'Intruder options that flag or pull specific strings out of each response for quick comparison.' },
  ],
  theory: `
<h3>A method, not a tool tour</h3>
<p>Professionals work a target in passes: <strong>map</strong> (browse everything with Burp recording), <strong>scope</strong> (trim to what's authorized), <strong>triage</strong> (pick interesting requests from the site map), <strong>experiment</strong> (Repeater, one change at a time), <strong>automate</strong> (Intruder, only once you know what you're looking for), <strong>record</strong> (notes and Burp comments or highlights). Burp has a tool for each step.</p>

<h3>Site map and scope</h3>
<ul>
<li>Target → Site map shows everything seen. Right-click a host → <em>Add to scope</em>. Use the filter bar: <em>Show only in-scope items</em>, hide images and CSS.</li>
<li>Grey items were referenced (links, scripts) but not requested. Free leads.</li>
<li>Highlight and comment interesting requests in Proxy history (right-click → Highlight). Your future self will thank you.</li>
</ul>

<h3>Repeater: the lab bench</h3>
<p>Send a request with Ctrl+R; tabs keep your experiments. Rename tabs (double-click) with what you're testing. Change one thing per send, watch status, length and response time. Use <code>Ctrl+Space</code> to send, and the arrows to move through your send history.</p>

<h3>Intruder: controlled automation</h3>
<p>Mark positions, choose an attack type, load payloads, run. In Community, Intruder is time-throttled, which is fine for learning and an incentive to keep payload lists small and smart (or to use ffuf for big lists).</p>
<table>
<tr><th>Type</th><th>Sets</th><th>Example use</th><th>Requests</th></tr>
<tr><td>Sniper</td><td>1</td><td>Iterate an ID 1–50 in one position</td><td>payloads × positions</td></tr>
<tr><td>Battering ram</td><td>1</td><td>Same value in header and body</td><td>payloads</td></tr>
<tr><td>Pitchfork</td><td>n</td><td>Known username/password pairs</td><td>shortest list</td></tr>
<tr><td>Cluster bomb</td><td>n</td><td>All usernames × all passwords</td><td>product of lists</td></tr>
</table>
<p>Results: sort by <strong>status</strong>, <strong>length</strong> and response time; add <em>Grep - Match</em> for strings like "Invalid" or "Welcome". The odd one out is the finding.</p>

<h3>Comparer and Decoder</h3>
<p><strong>Comparer</strong>: send two responses (right-click → Send to Comparer), compare by words. Classic use: login with a valid vs invalid username. If anything differs (a word, a byte, a header), that's username enumeration.</p>
<p><strong>Decoder</strong>: paste anything odd-looking. Base64, URL encoding, HTML entities, hex. "Smart decode" guesses. Use it on cookies, tokens and parameters that look encoded. Day 13 goes deep on encodings.</p>

<h3>Small things that save hours</h3>
<ul>
<li><em>Proxy → Options/Settings → Match and replace</em>: e.g. automatically add a header to every request.</li>
<li><em>Logger</em>: sees requests from every tool, including Intruder and Repeater.</li>
<li>Save your project state (Community: you can export items, or keep notes) and your Repeater tabs' insights in your recon file.</li>
</ul>
`,
  refs: [
    { title: 'Burp docs: Intruder attack types', url: 'https://portswigger.net/burp/documentation/desktop/tools/intruder/configure-attack/attack-types', note: 'with diagrams' },
    { title: 'Burp docs: Repeater', url: 'https://portswigger.net/burp/documentation/desktop/tools/repeater', note: 'including request groups' },
    { title: 'Burp docs: Comparer', url: 'https://portswigger.net/burp/documentation/desktop/tools/comparer', note: '' },
    { title: 'PortSwigger: Burp Suite Essentials (video course)', url: 'https://portswigger.net/burp/documentation/desktop/getting-started', note: 'free official walkthroughs' },
  ],
  labs: [
    {
      title: 'Map and scope Juice Shop cleanly',
      target: 'Juice Shop',
      steps: `<p>Start a fresh Burp session. Set scope to <code>http://127.0.0.1:3000</code>, filter the site map to in-scope only and hide static files. Browse everything again (use your Day 8 feature list as a route). Highlight and comment the 10 requests you find most interesting, and say why in your notes.</p>`,
      hints: [
        '<p>Use colours meaningfully, e.g. red = possible access control, yellow = input reflected, green = leak.</p>',
        '<p>Interesting usually means: takes an ID, takes user input that comes back in the response, changes state, or is admin-flavoured.</p>',
        '<p>Technique: triage. You can\'t test everything at once. Ranking requests is half the job.</p>',
      ],
    },
    {
      title: 'Intruder sniper: enumerate products',
      target: 'Juice Shop API',
      steps: `<p>Send a single-product request (e.g. <code>GET /api/Products/1</code>) to Intruder. Mark the ID, use a Numbers payload 1–50, run Sniper. Sort by status and length. Which IDs exist? Are there any products the shop UI doesn't show?</p>`,
      hints: [
        '<p>Payloads tab → Payload type: Numbers, from 1 to 50 step 1.</p>',
        '<p>Compare the product names you get with what the storefront lists. Is anything missing from the UI?</p>',
        '<p>Technique: sequential ID enumeration. On a real app this is how IDOR is found at scale (Day 16), and it\'s why unpredictable IDs (UUIDs) help, though they\'re not a fix by themselves.</p>',
      ],
    },
    {
      title: 'Comparer: does login leak which emails exist?',
      target: 'Juice Shop login',
      steps: `<p>Send two login attempts to Comparer: one with an email you registered (wrong password) and one with an email that doesn't exist. Compare responses by words and by bytes. Then do the same with the "Forgot password" flow. Which flow (if either) leaks?</p>`,
      hints: [
        '<p>Compare status code, length, body text and headers. Timing can also differ, though Comparer won\'t show that.</p>',
        '<p>The password reset flow asks a security question. What happens for an unknown email?</p>',
        '<p>Technique: differential analysis. Any consistent difference between valid and invalid input is an oracle.</p>',
      ],
    },
    {
      title: 'Decoder drill',
      target: 'values from Juice Shop and DVWA',
      steps: `<p>Decode each with Burp Decoder and write what it is: your Juice Shop JWT (each part), DVWA's cookies, and a URL from Juice Shop search with special characters in the query. Then encode <code>&lt;b&gt;hi&lt;/b&gt; &amp; 'x'</code> as URL, HTML and Base64.</p>`,
      hints: [
        '<p>"Decode as..." → Base64 for JWT parts (Burp handles missing padding).</p>',
        '<p>Type special characters into the Juice Shop search box and look at how they appear in the request.</p>',
        '<p>Technique: encodings are layers. Peel them one at a time and note the order, which matters for filter bypasses later (Day 13 and 23).</p>',
      ],
    },
  ],
  quiz: [
    { kind: 'recall', q: 'You have 100 usernames and 100 passwords. How many requests do pitchfork and cluster bomb send?', a: '<p>Pitchfork: 100 (paired). Cluster bomb: 10,000 (every combination).</p>', tags: ['burp'] },
    { kind: 'recall', q: 'What do grey entries in Burp\'s site map mean?', a: '<p>Burp saw them referenced (links, scripts) but they haven\'t been requested yet. They\'re unexplored leads.</p>', tags: ['burp'] },
    { kind: 'scenario', q: 'Intruder over IDs 1–500: every response is 200 and the same length, except ID 137, which is 200 but 3x longer. What next?', a: '<p>Open 137 in Repeater and read it. It may be a different object type, an admin record, or someone else\'s data. Check whether you should be able to see it (authorization).</p>', tags: ['burp'] },
    { kind: 'scenario', q: 'Valid and invalid usernames give identical bodies and status. Is the login safe from enumeration?', a: '<p>Not necessarily. Check headers, cookies, redirects, and response time: valid users may trigger a slow password hash, so they take measurably longer.</p>', tags: ['burp', 'http'] },
    { kind: 'recall', q: 'When should you reach for Repeater rather than Intruder?', a: '<p>Repeater for understanding: crafting and varying one request by hand. Intruder only once you know what to vary and what a "hit" looks like.</p>', tags: ['burp'] },
  ],
  review: [
    { q: 'Which Intruder attack type puts the same payload in every position at once?', a: '<p>Battering ram.</p>', tags: ['burp'] },
  ],
  log: 'Which Burp tool clicked today, and what did the Comparer test show about Juice Shop\'s login and reset flows?',
};

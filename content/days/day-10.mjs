export default {
  day: 10,
  phase: 1,
  title: 'Automated content discovery (ffuf, Gobuster)',
  minutes: '90–120 min',
  summary: 'Guess paths at speed with ffuf and Gobuster, using SecLists wordlists, and, the real skill, filter out the noise by status, size and words so the few real hits stand out. Plus the rate etiquette that keeps you welcome on real programs.',
  objectives: [
    'Run directory and file discovery with ffuf and Gobuster',
    'Pick the right SecLists wordlist for the job',
    'Calibrate filters (-fc, -fs, -fw, -fl) against a catch-all app',
    'Set rate limits and explain why programs care',
  ],
  terms: [
    { term: 'Content discovery', def: 'Finding unlinked paths, files and parameters by requesting many guesses from a wordlist.' },
    { term: 'Fuzzing', def: 'Sending many generated or listed inputs to see which ones behave differently. Directory brute-forcing is one kind.' },
    { term: 'ffuf', def: 'Fast web fuzzer in Go. Replaces the FUZZ keyword anywhere in the request (path, parameter, header, body).' },
    { term: 'Gobuster', def: 'Go tool for directory/file, DNS and vhost brute-forcing. Simpler than ffuf, with fewer knobs.' },
    { term: 'SecLists', def: 'The standard collection of wordlists (paths, parameters, usernames, passwords, payloads). /usr/share/seclists on Kali.' },
    { term: 'Wordlist', def: 'A text file of candidates, one per line. Choosing it well matters more than the tool.' },
    { term: 'Catch-all / soft 404', def: 'An app that returns 200 (often the same page) for any path, so status codes alone can\'t tell real from fake.' },
    { term: 'Rate limiting', def: 'Throttling your request rate to avoid overloading a target, or a server-side control that blocks clients sending too fast.' },
    { term: 'Recursion (fuzzing)', def: 'Automatically fuzzing inside each directory found. Powerful but multiplies request count.' },
  ],
  theory: `
<h3>What brute-forcing adds to JS recon</h3>
<p>JavaScript tells you what the <em>client</em> knows. Servers also host things no client references: backups, admin panels, old versions, config files, debug endpoints, uploads. Content discovery finds those by asking for thousands of likely names and watching which answers differ.</p>

<h3>ffuf essentials</h3>
<pre><code>ffuf -u http://127.0.0.1:4280/FUZZ -w /usr/share/seclists/Discovery/Web-Content/common.txt
ffuf -u http://TARGET/FUZZ -w words.txt -e .php,.bak,.txt,.old     # also try extensions
ffuf -u 'http://TARGET/item?FUZZ=1' -w /usr/share/seclists/Discovery/Web-Content/burp-parameter-names.txt
ffuf -u http://TARGET/FUZZ -w words.txt -recursion -recursion-depth 1
ffuf ... -o results.json -of json        # save output</code></pre>
<p><code>FUZZ</code> can go anywhere: path, query parameter name or value, header, POST body. That makes ffuf a general tool you'll reuse for parameters, IDs and later for login testing.</p>

<h3>Filtering is the skill</h3>
<table>
<tr><th>Flag</th><th>Meaning</th><th>Use when</th></tr>
<tr><td><code>-mc 200,301,302,403</code></td><td>Match these statuses</td><td>Default matcher; include 403 (exists but forbidden)</td></tr>
<tr><td><code>-fc 404</code></td><td>Filter (hide) status</td><td>Server returns a weird code for "not found"</td></tr>
<tr><td><code>-fs 1234</code></td><td>Filter response size</td><td>Catch-all apps returning the same page for everything</td></tr>
<tr><td><code>-fw 57</code> / <code>-fl 12</code></td><td>Filter word / line count</td><td>Size varies slightly (reflected path) but word count doesn't</td></tr>
<tr><td><code>-ac</code></td><td>Auto-calibrate</td><td>Let ffuf probe random paths and filter what they look like</td></tr>
</table>
<p><strong>Calibrate by hand first:</strong> request two obviously fake paths (<code>/asdkjh123</code>, <code>/zzzz.php</code>), note status, size, words and lines. Whatever "not found" looks like becomes your filter. Juice Shop is a perfect teacher here: as an SPA it answers almost any unknown path with <code>200</code> and the same <code>index.html</code>, so an unfiltered run shows thousands of false hits.</p>

<h3>Choosing a wordlist</h3>
<ul>
<li><code>Discovery/Web-Content/common.txt</code> (about 4.7k): quick first pass.</li>
<li><code>Discovery/Web-Content/raft-medium-directories.txt</code> / <code>-files.txt</code>: thorough.</li>
<li><code>Discovery/Web-Content/directory-list-2.3-medium.txt</code> (220k): slow; use on promising directories only.</li>
<li>Tech-specific lists (<code>Discovery/Web-Content/CMS/</code>, <code>api/</code>, <code>quickhits.txt</code>) once you've fingerprinted the stack. Fingerprint first, then pick the list.</li>
<li>Build your own: words from the site itself (product names, JS route names, company jargon).</li>
</ul>

<h3>Rate etiquette</h3>
<p>Against your lab, go fast. Against a real program later, read the rules: many cap requests per second (often 5–10) or ban automated scanning outright. ffuf: <code>-rate 10</code> (requests/second) and <code>-t 5</code> (threads). Gobuster: <code>--delay 200ms -t 5</code>. Hammering a target is how researchers get IP-banned or removed from programs, and an accidental DoS is never "in scope".</p>

<h3>Gobuster in one line</h3>
<pre><code>gobuster dir -u http://127.0.0.1:4280 -w /usr/share/seclists/Discovery/Web-Content/common.txt -x php,txt,bak -b 404</code></pre>
<p>Gobuster is simpler; ffuf is more flexible. Know both, default to ffuf.</p>
`,
  refs: [
    { title: 'ffuf on GitHub (README)', url: 'https://github.com/ffuf/ffuf', note: 'every flag with examples' },
    { title: 'Gobuster on GitHub', url: 'https://github.com/OJ/gobuster', note: 'modes and flags' },
    { title: 'SecLists', url: 'https://github.com/danielmiessler/SecLists', note: 'browse what\'s in each folder' },
    { title: 'OWASP WSTG: Enumerate infrastructure and admin interfaces', url: 'https://owasp.org/www-project-web-security-testing-guide/latest/4-Web_Application_Security_Testing/02-Configuration_and_Deployment_Management_Testing/05-Enumerate_Infrastructure_and_Application_Admin_Interfaces', note: 'what you\'re hunting for' },
  ],
  labs: [
    {
      title: 'Install SecLists and run your first ffuf against DVWA',
      target: 'DVWA (127.0.0.1:4280)',
      steps: `<pre><code>sudo apt install -y seclists ffuf gobuster
ffuf -u http://127.0.0.1:4280/FUZZ -w /usr/share/seclists/Discovery/Web-Content/common.txt -mc 200,301,302,403</code></pre>
<p>List what you found and, for each hit, what it is. Which ones would be findings on a real app?</p>`,
      hints: [
        '<p>DVWA is PHP on Apache, so also try <code>-e .php,.bak,.txt</code>.</p>',
        '<p>Look closely at anything 403 (exists but forbidden), and at anything that looks like documentation, config or version control.</p>',
        '<p>Technique: discovery, then fingerprint, then a targeted re-run with extensions that match the stack.</p>',
      ],
    },
    {
      title: 'Tame the catch-all: Juice Shop',
      target: 'Juice Shop (127.0.0.1:3000)',
      steps: `<p>Run ffuf on Juice Shop with no filters and watch it "find" everything. Then calibrate by hand with curl on two fake paths, and re-run with the right filter. Compare the results with what JS recon (Day 9) and robots.txt (Day 8) already told you.</p>`,
      hints: [
        '<p><code>curl -s http://127.0.0.1:3000/doesnotexist | wc -c</code> gives the size of the fake answer.</p>',
        '<p>Filter by that size with <code>-fs</code>, or try <code>-ac</code> and compare.</p>',
        '<p>Technique: catch-all handling. Real hits on an SPA are API routes and static files whose size differs from the shell page.</p>',
      ],
    },
    {
      title: 'Parameter discovery',
      target: 'DVWA',
      steps: `<p>Pick one DVWA page that takes a GET parameter. Use ffuf with <code>burp-parameter-names.txt</code> to see whether the page reacts to any <em>other</em> parameter names. You'll need your DVWA session cookie (<code>-b 'PHPSESSID=...; security=low'</code>).</p>`,
      hints: [
        '<p>Without the cookie every request gets redirected to the login page, so the results are meaningless. Check one request in Burp first.</p>',
        '<p>Filter by the size of the normal response so only different-looking responses show.</p>',
        '<p>Technique: hidden parameter discovery (debug=1, admin=true, redirect=...) finds features the UI never sends.</p>',
      ],
    },
    {
      title: 'Rate-limited run and Gobuster comparison',
      target: 'DVWA',
      steps: `<p>Repeat your DVWA directory scan at <code>-rate 10</code> and time it. Then run the equivalent Gobuster command. Write down: total requests, time taken at 10 req/s vs unlimited, and any differences in results.</p>`,
      hints: [
        '<p>Prefix with <code>time</code> to measure.</p>',
        '<p>Requests = wordlist lines × extensions (+1 for no extension).</p>',
        '<p>Technique: estimate the cost before running. 4,700 words × 4 extensions at 10 req/s is about 30 minutes. Choose wordlists for real programs with that in mind.</p>',
      ],
    },
  ],
  quiz: [
    { kind: 'recall', q: 'Why does unfiltered ffuf against Juice Shop report thousands of hits?', a: '<p>It\'s an SPA with a catch-all route: unknown paths return 200 with the same index.html. Filter by response size (or words or lines).</p>', tags: ['fuzzing'] },
    { kind: 'recall', q: 'Why include 403 in matched status codes?', a: '<p>403 means the path exists but access is denied. It\'s worth noting, testing with other methods or headers, and checking for bypasses (Day 17).</p>', tags: ['fuzzing', 'http'] },
    { kind: 'scenario', q: 'A program allows max 5 req/s. Your list has 30,000 words and you want 3 extensions. How long, and how do you configure ffuf?', a: '<p>30,000 × 4 = 120,000 requests ÷ 5 = 24,000 s ≈ 6.7 hours. Use <code>-rate 5</code>, and probably a smaller, stack-specific list.</p>', tags: ['fuzzing', 'scope'] },
    { kind: 'scenario', q: 'ffuf finds <code>/backup</code> (301) on a PHP site. What do you run next?', a: '<p>Fuzz inside it: <code>-u http://T/backup/FUZZ</code> with extensions like <code>.bak,.zip,.tar.gz,.sql,.old,.php~</code>, and check for a directory listing by browsing it.</p>', tags: ['fuzzing'] },
    { kind: 'recall', q: 'ffuf vs Gobuster: when would you pick ffuf?', a: '<p>When you need FUZZ somewhere other than the path (parameters, headers, body), finer filtering, or multiple wordlists. Gobuster is fine for simple dir and DNS runs.</p>', tags: ['fuzzing'] },
  ],
  review: [
    { q: 'What\'s the first thing you do before fuzzing a new app?', a: '<p>Calibrate: request a couple of fake paths and note status, size, words and lines, so you know what "not found" looks like.</p>', tags: ['fuzzing'] },
  ],
  log: 'What filter did Juice Shop need, and how did you work it out?',
};

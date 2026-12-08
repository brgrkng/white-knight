export default {
  day: 13,
  phase: 1,
  title: 'Encoding, hashing and encryption',
  minutes: '60–90 min',
  summary: 'Three things beginners blur together. Encoding changes representation, hashing is one-way, encryption is reversible with a key. Then URL, HTML and Base64 encoding in practice, why encoding matters when input is filtered, and TLS at the level a tester needs.',
  objectives: [
    'Say for any transformation whether it\'s encoding, hashing or encryption, and what it protects',
    'Encode and decode URL, HTML, Base64 and hex by tool and by recognition',
    'Explain salts, slow hashes and HMAC',
    'Describe what TLS protects and what it doesn\'t',
  ],
  terms: [
    { term: 'Encoding', def: 'Reversible change of representation with no secret (URL, HTML, Base64, hex). Provides zero confidentiality.' },
    { term: 'URL encoding', def: 'Percent-encoding: unsafe bytes become %XX (space = %20 or +, \' = %27). Applied to query strings and paths.' },
    { term: 'HTML entity encoding', def: 'Representing characters as &lt; &gt; &amp; &quot; &#39; so the browser shows them instead of parsing them as markup. A core XSS defence.' },
    { term: 'Double encoding', def: 'Encoding twice (\' → %27 → %2527). Bypasses filters that decode once before checking while the app decodes twice.' },
    { term: 'Hash function', def: 'One-way function producing a fixed-size digest (SHA-256). Same input, same output; tiny change, completely different output.' },
    { term: 'Salt', def: 'Random per-user value mixed into a password hash so identical passwords get different hashes and precomputed tables don\'t work.' },
    { term: 'bcrypt / Argon2', def: 'Deliberately slow, salted password-hashing algorithms. MD5/SHA-1/SHA-256 alone are far too fast for passwords.' },
    { term: 'HMAC', def: 'Hash-based message authentication code: a hash keyed with a secret, proving data wasn\'t altered by someone without the key (e.g. JWT HS256).' },
    { term: 'Symmetric encryption', def: 'One shared key encrypts and decrypts (AES).' },
    { term: 'Asymmetric encryption', def: 'Key pair: public key encrypts or verifies, private key decrypts or signs (RSA, ECC).' },
    { term: 'TLS', def: 'Transport Layer Security: encrypts and authenticates the connection (HTTPS). Protects data in transit, not the app logic.' },
    { term: 'Certificate', def: 'A signed statement binding a public key to a hostname, issued by a certificate authority (CA) the client trusts.' },
    { term: 'CyberChef', def: 'GCHQ\'s browser-based "cyber Swiss army knife" for chaining encodings, hashes and transforms. Runs locally in the page.' },
  ],
  theory: `
<h3>Three different things</h3>
<table>
<tr><th></th><th>Reversible?</th><th>Needs a secret?</th><th>Purpose</th><th>Examples</th></tr>
<tr><td><strong>Encoding</strong></td><td>Yes, by anyone</td><td>No</td><td>Safe transport/representation</td><td>URL, HTML entities, Base64, hex</td></tr>
<tr><td><strong>Hashing</strong></td><td>No</td><td>No (HMAC: yes)</td><td>Integrity, password storage, fingerprints</td><td>SHA-256, bcrypt, Argon2</td></tr>
<tr><td><strong>Encryption</strong></td><td>Yes, with the key</td><td>Yes</td><td>Confidentiality</td><td>AES, RSA, TLS</td></tr>
</table>
<p>Common real-world bugs come from confusing them: "encrypted" passwords that are Base64, "secure" tokens that are hex-encoded user IDs, MD5 used for password storage, encryption used where integrity was needed.</p>

<h3>Recognising encodings on sight</h3>
<ul>
<li><strong>URL</strong>: <code>%27%20OR%201%3D1</code>. Percent signs and two hex digits.</li>
<li><strong>Base64</strong>: <code>eyJhbGciOi...</code>. A–Z a–z 0–9 + /, length a multiple of 4, maybe trailing <code>=</code>. <code>eyJ</code> is the start of <code>{"</code>, so you're looking at JSON (JWTs!). Base64url swaps <code>+/</code> for <code>-_</code> and drops padding.</li>
<li><strong>Hex</strong>: <code>3c7363726970743e</code>. Only 0–9 a–f, even length.</li>
<li><strong>HTML entities</strong>: <code>&amp;lt;script&amp;gt;</code>, <code>&amp;#x27;</code>.</li>
<li><strong>Hashes</strong> by length (hex): 32 chars = MD5, 40 = SHA-1, 64 = SHA-256; <code>$2b$12$...</code> = bcrypt; <code>$argon2id$...</code> = Argon2.</li>
</ul>

<h3>Why encoding matters to an attacker</h3>
<p>Input passes through layers (browser → proxy/WAF → framework → app → database or HTML), and each may decode. A filter that blocks <code>'</code> but runs <em>before</em> a decoding step can be bypassed with <code>%27</code>, or <code>%2527</code> if the app decodes twice. In the other direction, <strong>output encoding</strong> is the main defence against XSS: <code>&lt;</code> rendered as <code>&amp;lt;</code> is just text. You'll use both ideas constantly in Phase 2 (Days 21 and 23).</p>

<h3>Hashing passwords properly</h3>
<p>Fast hashes (MD5, SHA-1, SHA-256) let a GPU try billions of guesses a second. Proper password storage uses a <strong>salt</strong> (defeats precomputed rainbow tables and hides identical passwords) and a <strong>slow</strong> algorithm (bcrypt, scrypt, Argon2) so each guess costs time. If you find unsalted MD5 password hashes in a lab, cracking most of them takes minutes (Day 44).</p>
<p><strong>HMAC</strong> = hash + secret key. It proves integrity and authenticity: a JWT with HS256 is signed with an HMAC, so if the secret is weak it can be cracked offline and tokens forged (Day 19).</p>

<h3>TLS at tester level</h3>
<p>TLS gives you <strong>confidentiality</strong> (encrypted), <strong>integrity</strong> (not altered) and <strong>server authentication</strong> (the certificate chain proves you're talking to the right host). The handshake agrees on a version and cipher, the server proves it owns the certificate's private key, and both derive session keys.</p>
<p>What TLS doesn't do: fix any bug in the application. SQL injection works just as well over HTTPS. Burp's interception works by being a CA your test browser trusts (Day 6), which shows the trust model: whoever controls a trusted CA can impersonate any site to that browser.</p>
<p>Tester checks: old protocol versions (TLS 1.0/1.1), weak ciphers, expired or mismatched certificates, missing HSTS. These are usually low-severity findings, and many programs exclude them.</p>
`,
  refs: [
    { title: 'PortSwigger: Obfuscating attacks using encodings', url: 'https://portswigger.net/web-security/essential-skills/obfuscating-attacks-using-encodings', note: 'the attacker\'s view of encoding' },
    { title: 'OWASP Password Storage Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html', note: 'what good looks like' },
    { title: 'CyberChef', url: 'https://gchq.github.io/CyberChef/', note: 'runs locally in your browser' },
    { title: 'The Illustrated TLS 1.3 Connection', url: 'https://tls13.xargs.org/', note: 'every byte of a handshake explained' },
  ],
  labs: [
    {
      title: 'Identify and decode the mystery strings',
      target: 'Burp Decoder or CyberChef, plus the Kali command line',
      steps: `<p>Identify what each one is (encoding? hash? which?), then decode the ones that can be decoded:</p>
<pre><code>1) aGVsbG8gd2hpdGUga25pZ2h0
2) %3Cimg%20src%3Dx%3E
3) 5f4dcc3b5aa765d61d8327deb882cf99
4) 3c623e74657374262333393b</code></pre>
<pre><code>5) &amp;lt;script&amp;gt;alert(1)&amp;lt;/script&amp;gt;
6) %253Cb%253E
7) $2b$12$KIXQJ6vY0h0P8h3VvZ6a1eQ7q8Wm3gq1i8a9oVfA3x5o0WQm8yH1e</code></pre>`,
      hints: [
        '<p>Use the recognition rules: character set, length, prefixes.</p>',
        '<p>#3 is 32 hex chars. You can\'t decode a hash, but you can recognise a very famous one (search it, since it\'s a public test value). #6 has been encoded twice. #4 decodes to something that\'s still encoded.</p>',
        '<p>Technique: peel one layer at a time and re-identify after each. In Kali: <code>echo STR | base64 -d</code>, <code>echo STR | xxd -r -p</code>, <code>python3 -c "import urllib.parse,sys;print(urllib.parse.unquote(sys.argv[1]))" STR</code>.</p>',
      ],
    },
    {
      title: 'Hashing behaviour by experiment',
      target: 'Kali',
      steps: `<pre><code>echo -n 'password' | md5sum
echo -n 'password' | sha256sum
echo -n 'Password' | sha256sum        # one letter changed
openssl passwd -6 password       # run this twice
<p>Explain: why do the last two runs differ when the input is the same? What's stored in the output that makes verification possible later?</p>`,
      hints: [
        '<p>Look at the format of the salted output: it has several <code>$</code>-separated parts.</p>',
        '<p><code>$6$SALT$HASH</code>: the salt is stored with the hash, in the clear.</p>',
        '<p>Technique: the salt isn\'t secret. It just makes every hash unique, so attackers can\'t crack all users at once or use precomputed tables.</p>',
      ],
    },
    {
      title: 'Encoding through a real app',
      target: 'Juice Shop search, via Burp',
      steps: `<p>Search Juice Shop for <code>&lt;b&gt;test&lt;/b&gt; &amp; 'x'</code>. In Burp, find how the browser encoded it in the request, then look at the page: is it shown as bold text, as literal tags, or something else? Write down each layer: what you typed → what was sent → what came back → what rendered.</p>`,
      hints: [
        '<p>Check the raw request in HTTP history and the response body for the search term.</p>',
        '<p>Compare the response (raw) with what DevTools Elements shows. The DOM is what the browser built from it.</p>',
        '<p>Technique: tracing input through encode/decode layers is exactly how you\'ll find XSS on Day 22. Note whether the output was HTML-encoded.</p>',
      ],
    },
    {
      title: 'Look at a TLS handshake and certificate',
      target: 'your own site: brgrkng.github.io',
      steps: `<pre><code>openssl s_client -connect brgrkng.github.io:443 -servername brgrkng.github.io &lt;/dev/null 2&gt;/dev/null | openssl x509 -noout -subject -issuer -dates -ext subjectAltName
curl -sI https://brgrkng.github.io/white-knight/ | grep -i strict</code></pre>
<p>Record: who issued it, validity dates, which hostnames it covers (SAN), TLS version negotiated (drop the <code>| openssl x509...</code> part to see it), and whether HSTS is set.</p>`,
      hints: [
        '<p>The SAN list is how one certificate covers many names. Look for a wildcard.</p>',
        '<p>Run <code>openssl s_client -connect ... &lt;/dev/null</code> without the pipe and look for "Protocol" and "Cipher".</p>',
        '<p>Technique: a normal TLS connection to your own site is just like visiting it. Running TLS scanners (testssl.sh) against hosts you don\'t own is active scanning, though, so keep that to your own or in-scope assets.</p>',
      ],
    },
  ],
  quiz: [
    { kind: 'recall', q: 'A config file has <code>password: c2VjcmV0MTIz</code> and a developer calls it "encrypted". Respond.', a: '<p>It\'s Base64 (decodes to "secret123"). Encoding isn\'t encryption: no key, anyone can reverse it. It\'s a plaintext credential exposure.</p>', tags: ['encoding'] },
    { kind: 'recall', q: 'Why are salts stored in the clear, and what do they actually defeat?', a: '<p>They don\'t need to be secret: they make each hash unique, defeating precomputed (rainbow) tables and preventing one crack from revealing everyone with the same password. Slowness (bcrypt or Argon2) is what defeats brute force.</p>', tags: ['hashing'] },
    { kind: 'scenario', q: 'A WAF blocks requests containing <code>&lt;script&gt;</code>. The app URL-decodes parameters twice. What might you try?', a: '<p>Double encoding: <code>%253Cscript%253E</code>. The WAF decodes once, sees <code>%3Cscript%3E</code> (no match), and the app decodes again to <code>&lt;script&gt;</code>. Lab only.</p>', tags: ['encoding'] },
    { kind: 'recall', q: 'Identify by format: a 40-hex-char string; <code>$2y$10$...</code>; <code>eyJ...</code>.', a: '<p>SHA-1 (likely); bcrypt; Base64url JSON (very likely a JWT part).</p>', tags: ['hashing', 'encoding'] },
    { kind: 'scenario', q: 'A site uses HTTPS everywhere. A colleague says that means it\'s secure against SQL injection. What do you say?', a: '<p>TLS protects data in transit (confidentiality, integrity, server authentication). It does nothing about how the app handles input. SQLi travels inside the encrypted tunnel just fine.</p>', tags: ['tls'] },
    { kind: 'recall', q: 'What does HMAC add over a plain hash?', a: '<p>A secret key. Only someone with the key can produce a valid MAC, so it proves integrity and authenticity, not just integrity.</p>', tags: ['hashing'] },
  ],
  review: [
    { q: 'What do the hex lengths 32, 40 and 64 usually indicate?', a: '<p>MD5, SHA-1, SHA-256.</p>', tags: ['hashing'] },
  ],
  log: 'Which of the three (encoding, hashing, encryption) did you have blurred before today? What was the trickiest mystery string?',
};

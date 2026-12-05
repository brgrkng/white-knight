export default {
  day: 12,
  phase: 1,
  title: 'Passive recon, scope, dangling DNS',
  minutes: '90–120 min',
  summary: 'Learn the line between passive recon (reading public information) and active recon (sending traffic to the target), and why only one of them is safe without authorization. Then DNS records, certificate transparency, archived URLs and dangling records, practised on your own domains and a DNS server you build in the lab.',
  objectives: [
    'Classify a recon action as passive or active and say what authorization it needs',
    'Query DNS records with dig, including zone transfers against your own lab server',
    'Explain certificate transparency and archived URLs as recon sources',
    'Explain how a dangling CNAME becomes a subdomain takeover',
  ],
  terms: [
    { term: 'Passive recon', def: 'Gathering information without sending traffic to the target: public DNS answers already cached, CT logs, archives, search engines, docs.' },
    { term: 'Active recon', def: 'Interacting with the target\'s systems: scanning, brute-forcing subdomains or paths, zone-transfer attempts. Needs authorization.' },
    { term: 'Subdomain', def: 'A name under a domain, e.g. api.example.com under example.com. Often a separate app with separate security.' },
    { term: 'Certificate transparency (CT)', def: 'Public, append-only logs of every TLS certificate issued. Searchable (e.g. crt.sh), so they reveal hostnames.' },
    { term: 'Zone transfer (AXFR)', def: 'A DNS request that copies an entire zone from an authoritative server. Should only be allowed to secondary servers.' },
    { term: 'Authoritative name server', def: 'The server that holds the real records for a zone (listed in its NS records).' },
    { term: 'Dangling DNS record', def: 'A record (often a CNAME) pointing at a resource that no longer exists, such as a deleted cloud bucket or app.' },
    { term: 'Subdomain takeover', def: 'Claiming the resource a dangling record points to, so you control content on the victim\'s subdomain.' },
    { term: 'Wayback Machine', def: 'web.archive.org\'s archive of historical page snapshots, a source of old URLs, parameters and files.' },
    { term: 'OSINT', def: 'Open-source intelligence: information gathered from publicly available sources.' },
  ],
  theory: `
<h3>Passive vs active: the line that matters legally</h3>
<table>
<tr><th>Passive (reading public info)</th><th>Active (touching the target)</th></tr>
<tr><td>Searching CT logs on crt.sh</td><td>Brute-forcing subdomains against their DNS</td></tr>
<tr><td>Reading archived URLs on the Wayback Machine</td><td>Requesting those URLs on the live site at scale</td></tr>
<tr><td>Normal lookups of a published record (like a browser does)</td><td>Zone-transfer attempts against their name servers</td></tr>
<tr><td>Reading docs, GitHub, job ads</td><td>Port scanning, fuzzing, vulnerability scanning</td></tr>
</table>
<p>Passive recon on public sources is generally legal, but <strong>this course only does it on your own domains and lab</strong>, because the next step after passive recon is always active, and the habit to build is "no scope, no target". On a real program, active recon is fine only for in-scope assets; many programs explicitly ask you not to brute-force their DNS.</p>

<h3>Why subdomains are where the bugs are</h3>
<p>The main site gets the security budget. <code>staging.</code>, <code>old-api.</code>, <code>jenkins.</code>, <code>grafana.</code> get forgotten: old software, debug modes, default credentials. That's why recon on wildcard-scope programs (<code>*.example.com</code>) starts with finding subdomains.</p>

<h3>Certificate transparency</h3>
<p>Every publicly trusted TLS certificate must be logged in public CT logs. Each certificate names the hosts it covers, so searching CT for <code>%.example.com</code> lists hostnames the owner got certificates for, including internal-sounding ones. It's passive because you query the log, not the target. Wildcard certificates (<code>*.example.com</code>) hide individual names.</p>

<h3>Archived URLs</h3>
<p>The Wayback Machine and similar archives keep old pages, and with them old endpoints, parameters, JS files and sometimes documents that were later removed but still exist on the server. Tools like waybackurls pull these lists in bulk.</p>

<h3>Zone transfers</h3>
<p>Secondary DNS servers sync from the primary using <strong>AXFR</strong>. If a server allows AXFR to anyone, a single <code>dig axfr @ns1.example.com example.com</code> dumps every record in the zone: a complete subdomain list. It's a misconfiguration and an active request. Today you'll build a deliberately misconfigured server in your lab and pull the zone from it.</p>

<h3>Dangling records and subdomain takeover</h3>
<pre><code>promo.example.com.  CNAME  example-promo.herokuapp.com.
                           ^ app deleted, record forgotten</code></pre>
<p>If anyone can now register <code>example-promo</code> on that platform, they serve their content on <code>promo.example.com</code>: phishing on a trusted domain, stealing cookies scoped to <code>.example.com</code> (Day 6), bypassing CORS or CSP allowlists. Telltale sign: the hostname resolves to a platform that answers with a "no such app/bucket" error page. The fix is boring: delete DNS records when you delete resources.</p>
<div class="callout warn"><p>Demonstrating a takeover on a real program means claiming a resource on someone else's domain. Do it only where the program explicitly allows it, and follow its rules (many want a harmless proof page, nothing more).</p></div>
`,
  refs: [
    { title: 'crt.sh', url: 'https://crt.sh/', note: 'certificate transparency search (use on your own domains)' },
    { title: 'can-i-take-over-xyz', url: 'https://github.com/EdOverflow/can-i-take-over-xyz', note: 'which platforms are vulnerable to takeover and their fingerprints' },
    { title: 'OWASP WSTG: Test for subdomain takeover', url: 'https://owasp.org/www-project-web-security-testing-guide/latest/4-Web_Application_Security_Testing/02-Configuration_and_Deployment_Management_Testing/10-Test_for_Subdomain_Takeover', note: '' },
    { title: 'Cloudflare: DNS zone transfers', url: 'https://www.cloudflare.com/learning/dns/dns-records/', note: 'record types refresher' },
  ],
  labs: [
    {
      title: 'Classify 10 recon actions',
      target: 'paper',
      steps: `<p>For each, mark passive or active, and whether it's OK on (a) a random company, (b) an in-scope program asset, (c) your lab:</p>
<ol><li>Searching crt.sh for their domain</li><li>Running ffuf on their site</li><li>Reading their public GitHub repos</li><li><code>dig axfr</code> against their name server</li><li>Opening their homepage in a browser</li><li>Brute-forcing subdomains with a 100k wordlist against their DNS</li><li>Reading Wayback snapshots</li><li>nmap on their mail server</li><li>Reading their security.txt</li><li>Fetching 5,000 archived URLs from their live site with a script</li></ol>`,
      hints: [
        '<p>Ask: does my traffic reach a system they own or operate?</p>',
        '<p>Opening a homepage is normal use, but scripted mass-requesting isn\'t "normal use".</p>',
        '<p>Technique: the passive/active test is "who receives my packets", and the authorization test is "is it in a scope I\'ve read". Discuss your answers in the next Claude Code session.</p>',
      ],
    },
    {
      title: 'Build a lab DNS server with a deliberately open zone',
      target: 'a BIND container in Kali, bound to 127.0.0.1',
      steps: `<p>Create <code>~/lab-dns/</code> with two files. You write the zone yourself: include an A record, two CNAMEs (one pointing at a name that doesn't exist, which is your dangling record), an MX and a TXT.</p>
<pre><code># ~/lab-dns/named.conf
options { directory "/var/cache/bind"; recursion no; allow-transfer { any; }; };
zone "lab.test" { type master; file "/etc/bind/db.lab.test"; };

# ~/lab-dns/db.lab.test   (fill in the records yourself)
$TTL 300
@   IN SOA ns1.lab.test. admin.lab.test. ( 1 3600 600 86400 300 )
@   IN NS  ns1.lab.test.
ns1 IN A   127.0.0.1
; your records here: www, api (CNAME), promo (CNAME to a missing target), mail (MX), a TXT</code></pre>
<pre><code>docker run -d --name lab-dns -p 127.0.0.1:5353:53/udp -p 127.0.0.1:5353:53/tcp \\
  -v ~/lab-dns/named.conf:/etc/bind/named.conf:ro -v ~/lab-dns/db.lab.test:/etc/bind/db.lab.test:ro \\
  ubuntu/bind9
dig @127.0.0.1 -p 5353 www.lab.test</code></pre>`,
      hints: [
        '<p>If the container exits, <code>docker logs lab-dns</code> shows the BIND parse error with a line number. Missing trailing dots on names are the usual cause.</p>',
        '<p>Record syntax: <code>www IN A 10.0.0.5</code>, <code>api IN CNAME www</code>, <code>mail IN MX 10 www</code>, <code>@ IN TXT "v=spf1 -all"</code>.</p>',
        '<p>Technique: <code>allow-transfer { any; }</code> is the misconfiguration. Real servers restrict it to their secondaries\' IPs.</p>',
      ],
    },
    {
      title: 'Query the zone like an attacker',
      target: 'your lab-dns container',
      steps: `<pre><code>dig @127.0.0.1 -p 5353 lab.test NS
dig @127.0.0.1 -p 5353 lab.test MX
dig @127.0.0.1 -p 5353 promo.lab.test
dig @127.0.0.1 -p 5353 lab.test AXFR</code></pre>
<p>What does AXFR give you that individual queries don't? How would you spot the dangling record if you only had the AXFR output? Then fix the config (<code>allow-transfer { none; };</code>), restart, and confirm AXFR is refused.</p>`,
      hints: [
        '<p>Look at the status line of the <code>promo</code> query and at what its CNAME target resolves to.</p>',
        '<p>After editing named.conf: <code>docker restart lab-dns</code>.</p>',
        '<p>Technique: for each CNAME, resolve the target. NXDOMAIN or a platform\'s "not found" page is the dangling signal.</p>',
      ],
    },
    {
      title: 'Passive recon on your own assets',
      target: 'domains and sites you own (e.g. your GitHub Pages sites); skip any you don\'t own',
      steps: `<p>Look up your own domain(s) on crt.sh, check <code>brgrkng.github.io</code> pages in the Wayback Machine, and dig your own records. If you don't own a custom domain, note what CT would show for one and why GitHub Pages' wildcard certificate hides individual names.</p>`,
      hints: [
        '<p>On crt.sh, search <code>%.yourdomain.com</code>.</p>',
        '<p>On the Wayback Machine, use the URL list view ("URLs" tab) for a site prefix.</p>',
        '<p>Technique: everything you find is what an attacker would find about you. Note anything you\'d want to clean up for the capstone.</p>',
      ],
    },
  ],
  quiz: [
    { kind: 'recall', q: 'Is searching crt.sh for a company\'s domain active or passive, and why?', a: '<p>Passive: you query public CT logs, not the company\'s systems. (In this course you still only do it on your own domains.)</p>', tags: ['recon', 'scope'] },
    { kind: 'recall', q: 'What does a successful AXFR return, and why is allowing it to anyone a misconfiguration?', a: '<p>The entire zone: every record and hostname. It should only be allowed to the zone\'s secondary servers; otherwise anyone can map your infrastructure in one request.</p>', tags: ['dns'] },
    { kind: 'scenario', q: '<code>shop-old.example.com</code> CNAMEs to <code>exshop.azurewebsites.net</code>, which shows "404 Web Site not found". What does that suggest, and what may you do?', a: '<p>A possibly dangling record and subdomain takeover. Check the program\'s scope and rules. Report it if in scope; only claim the resource if the program explicitly allows takeover proofs, and then harmlessly.</p>', tags: ['dns', 'scope'] },
    { kind: 'recall', q: 'Why are subdomains often weaker than the main site?', a: '<p>They\'re forgotten or low-priority: staging, old versions, internal tools, third-party services, often with old software, debug modes or default credentials.</p>', tags: ['recon'] },
    { kind: 'scenario', q: 'A program\'s rules say "no subdomain brute-forcing". How can you still find subdomains?', a: '<p>Passive sources: CT logs, archives, public DNS datasets, JS files and links from in-scope apps, the program\'s own docs. Then only test hosts that are in scope.</p>', tags: ['recon', 'scope'] },
  ],
  review: [
    { q: 'Give two impacts of a subdomain takeover.', a: '<p>Phishing or malicious content on a trusted domain; stealing cookies scoped to the parent domain; bypassing CORS or CSP allowlists that trust subdomains.</p>', tags: ['dns'] },
  ],
  log: 'Write one sentence on the passive/active line in your own words. Did AXFR or the dangling record surprise you?',
};

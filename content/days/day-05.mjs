export default {
  day: 5,
  phase: 0,
  title: 'Networking refresh + nmap basics',
  minutes: '90–120 min',
  summary: 'The parts of networking you\'ll lean on every day: layers and encapsulation, the TCP handshake, ports and services done properly, subnetting by hand, and DNS. Then your first real scans, against Metasploitable.',
  objectives: [
    'Calculate network, broadcast, host range and host count for any IPv4 CIDR by hand',
    'Describe the TCP handshake and what a SYN scan does with it',
    'Map 15 common ports to their services from memory',
    'Run host discovery, a port scan and version detection with nmap and read the output',
  ],
  terms: [
    { term: 'TCP/IP model', def: 'Four practical layers: link (Ethernet/Wi-Fi), internet (IP), transport (TCP/UDP), application (HTTP, DNS, SSH...).' },
    { term: 'OSI model', def: 'The seven-layer reference model. People say "layer 7" for application and "layer 3" for IP, even when using TCP/IP.' },
    { term: 'Encapsulation', def: 'Each layer wraps the one above: HTTP data inside a TCP segment inside an IP packet inside an Ethernet frame.' },
    { term: 'Three-way handshake', def: 'How TCP opens a connection: SYN → SYN-ACK → ACK.' },
    { term: 'RST', def: 'TCP reset flag: "no, go away". A closed port answers a SYN with RST.' },
    { term: 'CIDR', def: 'Classless notation like 10.0.0.0/22: the /22 is how many leading bits are the network part.' },
    { term: 'Subnet mask', def: 'The network bits written as an address: /24 = 255.255.255.0, /22 = 255.255.252.0.' },
    { term: 'Broadcast address', def: 'The last address in a subnet (all host bits 1). Not assignable to a host.' },
    { term: 'Private address ranges', def: 'RFC 1918: 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16. Not routed on the internet.' },
    { term: 'Well-known ports', def: 'Ports 0–1023, assigned to standard services (22 SSH, 80 HTTP, 443 HTTPS...). Binding them needs root on Linux.' },
    { term: 'nmap', def: 'The standard network scanner: host discovery, port scanning, service/version and OS detection, scripting (NSE).' },
    { term: 'SYN scan (-sS)', def: 'nmap\'s default as root: sends SYN, reads the reply (SYN-ACK = open, RST = closed), never completes the handshake.' },
    { term: 'Banner', def: 'Text a service sends identifying itself (e.g. "220 (vsFTPd 2.3.4)"). Version detection reads banners and probes.' },
    { term: 'A / AAAA record', def: 'DNS records mapping a name to an IPv4 / IPv6 address.' },
    { term: 'CNAME record', def: 'A DNS alias: "this name is really that name". Key to subdomain takeover (Day 12).' },
    { term: 'MX / TXT / NS / PTR records', def: 'Mail servers; free text (SPF, verification tokens); authoritative name servers; reverse lookup (IP → name).' },
  ],
  theory: `
<h3>Layers and encapsulation</h3>
<p>When your browser sends <code>GET /</code>, the HTTP text goes into a <strong>TCP segment</strong> (adds source/destination <em>ports</em>, sequence numbers, flags), which goes into an <strong>IP packet</strong> (adds source/destination <em>addresses</em>), which goes into an <strong>Ethernet frame</strong> (adds MAC addresses for the next hop only). Each layer only reads its own header. Testers care because each layer has its own tools: nmap mostly speaks layer 3/4, Burp speaks layer 7, Wireshark shows them all.</p>

<h3>TCP handshake, and what scanners do with it</h3>
<pre><code>client                server
  SYN  (seq=x)    --->            "I want to talk on port 80"
       <---  SYN-ACK (seq=y, ack=x+1)   port OPEN
  ACK  (ack=y+1)  --->            connection established

  SYN             --->
       <---  RST                        port CLOSED
  SYN             --->
       (nothing / ICMP unreachable)     port FILTERED (firewall)</code></pre>
<p>A <strong>SYN scan</strong> (<code>-sS</code>, needs root) sends the SYN, reads the answer, then sends RST instead of finishing. A <strong>connect scan</strong> (<code>-sT</code>) asks the OS to complete the full handshake: slower, louder (it shows up in app logs), but needs no root. UDP (<code>-sU</code>) has no handshake, so it's slow and ambiguous: no reply could mean open or filtered.</p>

<h3>Ports and services, properly</h3>
<table>
<tr><th>Port</th><th>Service</th><th>Port</th><th>Service</th></tr>
<tr><td>21</td><td>FTP</td><td>139/445</td><td>NetBIOS / SMB (file shares)</td></tr>
<tr><td>22</td><td>SSH</td><td>161/udp</td><td>SNMP</td></tr>
<tr><td>23</td><td>Telnet (plain text)</td><td>389</td><td>LDAP</td></tr>
<tr><td>25</td><td>SMTP</td><td>443</td><td>HTTPS</td></tr>
<tr><td>53</td><td>DNS (udp+tcp)</td><td>1433 / 3306 / 5432</td><td>MSSQL / MySQL / PostgreSQL</td></tr>
<tr><td>80</td><td>HTTP</td><td>3389</td><td>RDP</td></tr>
<tr><td>110 / 143</td><td>POP3 / IMAP</td><td>5900</td><td>VNC</td></tr>
<tr><td>111</td><td>rpcbind</td><td>8080 / 8443</td><td>alt HTTP(S), admin panels, proxies</td></tr>
</table>
<p>A port number is a <em>convention</em>, not a guarantee. SSH can run on 2222 and a web server on 21. That's why you run version detection (<code>-sV</code>) instead of trusting the number.</p>

<h3>Subnetting by hand</h3>
<p>An IPv4 address is 32 bits. <code>/n</code> means the first <em>n</em> bits are network, the remaining <code>32−n</code> are host. Hosts per subnet = 2<sup>(32−n)</sup> − 2 (minus network and broadcast).</p>
<p><strong>The block-size method</strong> (no binary needed): find the octet where the mask "cuts", then block size = 256 − mask value in that octet.</p>
<p>Worked example: <code>172.16.45.130/22</code></p>
<ol>
<li>/22 → mask 255.255.<strong>252</strong>.0. The cut is in the 3rd octet.</li>
<li>Block size = 256 − 252 = <strong>4</strong>. Networks start at multiples of 4 in octet 3: …44, 48…</li>
<li>45 falls in the block starting at 44 → network <code>172.16.44.0</code>.</li>
<li>Next network is 172.16.48.0, so broadcast = <code>172.16.47.255</code>.</li>
<li>Hosts: <code>172.16.44.1 – 172.16.47.254</code>, count 2<sup>10</sup> − 2 = <strong>1022</strong>.</li>
</ol>
<p>Mask values to memorise: /25=128, /26=192, /27=224, /28=240, /29=248, /30=252 (in the cut octet; the same series repeats for /17–/24 in octet 3, and /9–/16 in octet 2).</p>
<p>Why testers care: scope documents list CIDRs. "10.10.8.0/21 is in scope" means you must know whether 10.10.16.5 is in (it isn't: 8.0–15.255).</p>

<h3>DNS: records and resolution</h3>
<p>Your machine asks a <strong>recursive resolver</strong> (your ISP's, 1.1.1.1, etc.). On a cache miss the resolver walks the tree: root servers → <code>.com</code> TLD servers → the domain's <strong>authoritative</strong> NS → answer. Records: A/AAAA (address), CNAME (alias), MX (mail), TXT (SPF, verification), NS (who's authoritative), PTR (reverse), SOA (zone metadata).</p>
<pre><code>dig example.com A +short
dig example.com MX
dig -x 192.168.56.1          # reverse lookup
dig @1.1.1.1 example.com     # ask a specific resolver</code></pre>
<p>Looking up public DNS records is normal internet use. <em>Enumerating</em> a domain (brute-forcing subdomains, zone transfer attempts) is active recon and needs authorization: Day 12.</p>
`,
  refs: [
    { title: 'Nmap Reference Guide (official)', url: 'https://nmap.org/book/man.html', note: 'port scanning basics and scan types chapters' },
    { title: 'Practical Networking: subnetting mastery', url: 'https://www.practicalnetworking.net/stand-alone/subnetting-mastery/', note: 'the clearest subnetting series around' },
    { title: 'How DNS works (comic)', url: 'https://howdns.works/', note: 'resolution walkthrough' },
    { title: 'Cloudflare Learning: What is DNS?', url: 'https://www.cloudflare.com/learning/dns/what-is-dns/', note: 'record types and resolvers' },
  ],
  labs: [
    {
      title: 'Subnetting by hand (no calculator)',
      target: 'paper',
      steps: `<p>For each, give network, broadcast, first and last host, and host count:</p>
<ol><li><code>192.168.10.77/26</code></li><li><code>10.4.19.200/20</code></li><li><code>172.20.5.9/30</code></li><li>Your lab network <code>192.168.56.0/24</code>: how many VMs could it hold?</li><li>Scope says <code>10.10.8.0/21</code>. Are <code>10.10.15.250</code> and <code>10.10.16.3</code> in scope?</li></ol>
<p>Check yourself afterwards with <code>ipcalc</code> in Kali (<code>sudo apt install ipcalc</code>).</p>`,
      hints: [
        '<p>Find which octet the mask cuts. /26 cuts octet 4, /20 cuts octet 3, /21 cuts octet 3.</p>',
        '<p>Block sizes: /26 → 64, /20 → 16 (in octet 3), /30 → 4, /21 → 8 (in octet 3).</p>',
        '<p>Technique: network = largest multiple of the block size ≤ the address\'s value in that octet; broadcast = next network − 1. For #5: 8–15 is in, 16 starts the next /21.</p>',
      ],
    },
    {
      title: 'Host discovery on the lab network',
      target: '192.168.56.0/24 (your host-only network only)',
      steps: `<pre><code>ip -br a                          # confirm you're on 192.168.56.x
sudo nmap -sn 192.168.56.0/24     # ping sweep: who's alive?</code></pre>
<p>Identify every host found: which is Windows, which is Kali, which is Metasploitable, which is the DHCP server?</p>`,
      hints: [
        '<p>Compare the IPs with what you recorded on Days 3–4.</p>',
        '<p>On a local network nmap uses ARP for <code>-sn</code>, so it also shows MAC vendors. VirtualBox NICs show as "Oracle VirtualBox".</p>',
        '<p>Technique: always check your own interface and target range first. Scanning the wrong range (e.g. your real LAN) is how lab work leaks into the real world.</p>',
      ],
    },
    {
      title: 'Port scan and version detection on Metasploitable',
      target: 'Metasploitable (host-only IP)',
      steps: `<pre><code>sudo nmap -sS 192.168.56.M                 # top 1000 TCP ports
sudo nmap -sS -p- --min-rate 1000 192.168.56.M -oN ms-allports.txt
sudo nmap -sV -sC -p 21,22,23,80,139,445,3306 192.168.56.M -oN ms-versions.txt</code></pre>
<p>For each open port, write: port, service nmap guessed, version, and what you think it is. Don't exploit anything; that's Phase 4.</p>`,
      hints: [
        '<p><code>-p-</code> scans all 65535 ports. Several services on Metasploitable live above 1000.</p>',
        '<p><code>-sC</code> runs default NSE scripts. Read their output under each port: anonymous FTP, SMB info, HTTP titles.</p>',
        '<p>Technique: discover broadly (<code>-p-</code>), then interrogate narrowly (<code>-sV -sC -p LIST</code>). Saving with <code>-oN</code> lets you diff later.</p>',
      ],
    },
    {
      title: 'SYN vs connect scan',
      target: 'Metasploitable',
      steps: `<p>Scan port 80 both ways and compare the timing and anything Metasploitable's web log records:</p>
<pre><code>sudo nmap -sS -p 80 192.168.56.M
nmap -sT -p 80 192.168.56.M
# on Metasploitable:
sudo tail /var/log/apache2/access.log</code></pre>`,
      hints: [
        '<p>Does either scan show up in the Apache access log? Why might neither?</p>',
        '<p>Apache logs HTTP requests, not TCP connections. Neither scan sends HTTP. Try <code>-sV</code> on port 80 and check again.</p>',
        '<p>Technique: <code>-sT</code> completes handshakes (visible to connection-level logging and IDS); <code>-sV</code> sends real probes (visible to application logs). Stealth is a spectrum, not a switch.</p>',
      ],
    },
  ],
  quiz: [
    { kind: 'recall', q: 'Give network, broadcast and host count for <code>10.1.1.100/27</code>.', a: '<p>/27 → block 32 in octet 4. 100 falls in 96–127. Network 10.1.1.96, broadcast 10.1.1.127, hosts .97–.126 = 30.</p>', tags: ['subnets'] },
    { kind: 'recall', q: 'What does nmap conclude from SYN→RST, SYN→SYN-ACK, and SYN→(nothing)?', a: '<p>Closed; open; filtered (a firewall dropped it, or the host is down).</p>', tags: ['tcp', 'ports'] },
    { kind: 'scenario', q: 'nmap shows port 2222 open with service "EtherNetIP-1?". What next?', a: '<p>Don\'t trust the port-number guess. Run <code>-sV -p 2222</code>, or grab the banner manually with <code>nc 192.168.56.M 2222</code>. It\'s quite possibly SSH on a non-standard port.</p>', tags: ['ports'] },
    { kind: 'recall', q: 'Name the services on 21, 22, 25, 53, 139/445, 3306, 3389.', a: '<p>FTP, SSH, SMTP, DNS, SMB, MySQL, RDP.</p>', tags: ['ports'] },
    { kind: 'scenario', q: 'Scope: <code>203.0.113.64/26</code>. A host at 203.0.113.130 looks interesting. In scope?', a: '<p>No. /26 = block 64: 64–127. .130 is in the next block (128–191). Out of scope.</p>', tags: ['subnets', 'scope'] },
    { kind: 'recall', q: 'What does a CNAME record do, and what happens if it points at something that no longer exists?', a: '<p>It aliases one name to another. If the target is deleted (e.g. a cloud resource) but the CNAME stays, it\'s "dangling", and whoever claims that target name can serve content on your subdomain: subdomain takeover (Day 12).</p>', tags: ['dns'] },
  ],
  review: [
    { q: 'What\'s the block size for /21, and in which octet?', a: '<p>256 − 248 = 8, in the 3rd octet.</p>', tags: ['subnets'] },
    { q: 'Why is a UDP scan slow and ambiguous?', a: '<p>No handshake: an open UDP port often sends nothing back, the same as a filtered one. nmap has to wait for timeouts and retry; only an ICMP "port unreachable" proves closed.</p>', tags: ['ports', 'tcp'] },
  ],
  log: 'How did the hand subnetting go: which step trips you? List three Metasploitable services that made you curious.',
};

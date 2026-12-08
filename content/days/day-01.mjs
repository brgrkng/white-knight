export default {
  day: 1,
  phase: 0,
  title: 'Orientation, ethics and scope, machine check',
  minutes: '60–90 min',
  summary: 'What security testing actually is, the vocabulary you need from day one, the legal line you never cross, and a check of whether your Windows machine is ready to host a lab.',
  objectives: [
    'Name the five stages of a security test and what each produces',
    'Tell a vulnerability, an exploit, a threat and a risk apart',
    'Explain authorization and scope well enough to say "no" to an out-of-scope request',
    'Read your own machine\'s virtualization state and explain what it means for the lab',
  ],
  terms: [
    { term: 'Vulnerability', def: 'A weakness in a system (code, configuration, design) that could be abused. It exists whether or not anyone abuses it.' },
    { term: 'Exploit', def: 'A concrete technique or piece of code that abuses a vulnerability to achieve something the system should not allow.' },
    { term: 'Threat', def: 'Someone or something that could exploit a vulnerability (an attacker, a bot, an insider).' },
    { term: 'Risk', def: 'Likelihood × impact of a threat exploiting a vulnerability. Drives what gets fixed first.' },
    { term: 'Attack surface', def: 'Everything an attacker can interact with: endpoints, parameters, ports, files, users, third-party integrations.' },
    { term: 'Scope', def: 'The written list of what you may test (domains, IPs, apps, techniques) and what you may not. Anything not listed is out of scope.' },
    { term: 'Rules of engagement (RoE)', def: 'The agreed conditions of a test: scope, allowed techniques, timing, contacts, data handling.' },
    { term: 'Authorization', def: 'Explicit permission from someone entitled to give it. Without it, "testing" is unauthorized access.' },
    { term: 'VDP', def: 'Vulnerability Disclosure Program: a published way to report bugs to an organization, with safe-harbour terms but usually no payment.' },
    { term: 'Bug bounty', def: 'A program that pays for valid, in-scope vulnerability reports under published rules.' },
    { term: 'Safe harbour', def: 'A program\'s promise not to pursue legal action against good-faith research that follows its rules.' },
    { term: 'Hypervisor', def: 'Software that runs virtual machines. Type 1 runs directly on hardware (Hyper-V, ESXi); type 2 runs on a host OS (VirtualBox, VMware Workstation).' },
    { term: 'VBS', def: 'Virtualization-Based Security: Windows features (Memory Integrity, Credential Guard) that run on the Hyper-V hypervisor, keeping it active even if you never installed Hyper-V yourself.' },
    { term: 'WSL2', def: 'Windows Subsystem for Linux v2: a real Linux kernel in a lightweight Hyper-V VM.' },
    { term: 'Recon', def: 'Reconnaissance: gathering information about a target before interacting with it heavily.' },
    { term: 'Enumeration', def: 'Actively listing a target\'s details: open ports, services, users, directories, endpoints, versions.' },
    { term: 'Post-exploitation', def: 'What you do after gaining access: understand where you are, escalate privileges, find data, assess impact.' },
  ],
  theory: `
<h3>What a security test is</h3>
<p>Every test, from a bug bounty on one web app to a full internal pentest, follows the same loop:</p>
<table>
<tr><th>Stage</th><th>Question</th><th>Output</th></tr>
<tr><td><strong>Recon</strong></td><td>What exists?</td><td>Hosts, domains, apps, tech stack, people, docs</td></tr>
<tr><td><strong>Enumeration</strong></td><td>What exactly is exposed?</td><td>Ports, services and versions, endpoints, parameters, roles</td></tr>
<tr><td><strong>Exploitation</strong></td><td>Can a weakness be abused?</td><td>A confirmed vulnerability with proof</td></tr>
<tr><td><strong>Post-exploitation</strong></td><td>How bad is it?</td><td>Impact: data reachable, privilege gained, lateral movement</td></tr>
<tr><td><strong>Reporting</strong></td><td>Can someone else fix it?</td><td>A clear write-up: summary, impact, reproduction steps, fix</td></tr>
</table>
<p>Beginners skip to exploitation. Professionals spend most of their time in recon and enumeration, because you can't exploit what you haven't found. Phase 1 of this course is entirely recon for exactly this reason.</p>

<h3>The vocabulary that matters</h3>
<p>A <strong>vulnerability</strong> is a weakness; an <strong>exploit</strong> abuses it; a <strong>threat</strong> is who might; <strong>risk</strong> is how likely and how bad. Example from your own world: an API endpoint <code>GET /api/invoices/{id}</code> that never checks the invoice belongs to the logged-in user is a vulnerability (IDOR). Changing the ID in Burp to read someone else's invoice is the exploit. Any logged-in user is the threat. Risk is high: trivial to find, exposes financial data.</p>
<p>The <strong>attack surface</strong> is everything you can touch. As a developer you think in features; as a tester you think in inputs: every parameter, header, cookie, file upload, WebSocket message and API route is a door.</p>

<h3 id="roe">Law, scope and rules of engagement</h3>
<p>Accessing a computer system without authorization is a crime almost everywhere (UK Computer Misuse Act, US CFAA and equivalents). "I was only looking", "I didn't change anything" and "it was public" are not defences. Intent to help is not authorization.</p>
<div class="callout warn">
<p><strong>The course rules (non-negotiable):</strong></p>
<ul>
<li>Test only: your own lab VMs and containers; deliberately vulnerable platforms (PortSwigger Academy, Juice Shop, DVWA, WebGoat, crAPI, VAmPI, Metasploitable, VulnHub, TryHackMe/OverTheWire free content, picoCTF); your own projects (a local copy, not the live deployment); a bug bounty or VDP target <em>after</em> you've read its published scope, and only within it.</li>
<li>Never scan, fuzz or enumerate anything else, "just to look" included. A port scan of a random company is the most common way curious beginners get in trouble.</li>
<li>Vulnerable VMs stay on host-only networks; vulnerable containers bind to <code>127.0.0.1</code>.</li>
<li>Real-program findings go in <code>private/</code>, never the public repo.</li>
</ul>
</div>
<p><strong>Scope</strong> is a whitelist. If a program lists <code>app.example.com</code>, then <code>api.example.com</code> is out unless it's also listed, even if the app calls it. Programs also exclude techniques (no DoS, no social engineering, no automated scanning above N requests/second) and bug types (self-XSS, missing headers). Reading scope carefully is a skill; you'll practise it on Day 53–55.</p>
<p>A <strong>VDP</strong> gives safe harbour but no money; a <strong>bug bounty</strong> pays. Both protect you only while you follow their rules.</p>

<h3>Your machine as a lab host</h3>
<p>The lab (built on Day 3) runs VMs: a Kali Linux attacker VM, a Metasploitable target VM, and Docker targets inside Kali. That needs hardware virtualization (Intel VT-x / AMD-V) enabled in firmware, and it interacts with whatever hypervisor Windows is already running.</p>
<ul>
<li><strong>Hyper-V is a type 1 hypervisor.</strong> When it's active, Windows itself runs as a guest on top of it. WSL2, Docker Desktop, Windows Sandbox and VBS/Memory Integrity all switch it on.</li>
<li>When Hyper-V is active, Windows reports <code>VirtualizationFirmwareEnabled = False</code> even though VT-x is on, because the hypervisor has claimed it and hides it from the guest. A check that only looks at that flag gives the wrong answer. Check <code>HypervisorPresent</code> too.</li>
<li><strong>VirtualBox 7</strong> works alongside Hyper-V by running through Microsoft's hypervisor API, but slower (and some features degrade). VMware Workstation does the same. If VMs crawl later, Hyper-V is the first thing to check.</li>
</ul>
<p>RAM plan for 16 GB: Windows keeps about 5–6 GB, Kali gets about 4 GB, one target VM gets 1–2 GB. Never run more than about two VMs at once.</p>
`,
  refs: [
    { title: 'OWASP WSTG: Penetration testing methodologies', url: 'https://owasp.org/www-project-web-security-testing-guide/latest/3-The_OWASP_Testing_Framework/1-Penetration_Testing_Methodologies', note: 'how the common methodologies break a test into stages' },
    { title: 'OWASP Web Security Testing Guide', url: 'https://owasp.org/www-project-web-security-testing-guide/', note: 'the reference methodology you\'ll grow into' },
    { title: 'HackerOne: Disclosure guidelines', url: 'https://docs.hackerone.com/en/articles/8494502-disclosure-guidelines', note: 'what a platform expects of researchers' },
    { title: 'disclose.io: safe harbour terms', url: 'https://disclose.io/', note: 'what good-faith legal protection looks like' },
    { title: 'Microsoft: VirtualBox/VMware with Hyper-V', url: 'https://learn.microsoft.com/en-us/virtualization/hyper-v-on-windows/user-guide/nested-virtualization', note: 'background on how hypervisors coexist' },
  ],
  labs: [
    {
      title: 'Machine check: what is installed and what is running',
      target: 'your Windows host (read-only commands)',
      steps: `<p>In a normal (non-admin) PowerShell window, run each and write the result in a scratch note:</p>
<pre><code>(Get-CimInstance Win32_Processor).Name
(Get-CimInstance Win32_Processor).VirtualizationFirmwareEnabled
(Get-CimInstance Win32_ComputerSystem).HypervisorPresent
[math]::Round((Get-CimInstance Win32_ComputerSystem).TotalPhysicalMemory/1GB,1)
wsl --status
Get-Command docker, VBoxManage, vmrun -ErrorAction SilentlyContinue
Get-PSDrive -PSProvider FileSystem</code></pre>
<p>Then answer: is a hypervisor running, is VT-x actually enabled, and on which drive will the VMs live (they need 60+ GB)?</p>`,
      hints: [
        '<p>Look at the two virtualization lines together, not separately. One of them can lie when the other is true.</p>',
        '<p>If <code>HypervisorPresent</code> is True, something started Hyper-V. Open <em>Windows Security → Device security → Core isolation</em> and check Memory Integrity, and look at whether WSL is installed.</p>',
        '<p>Technique: Hyper-V hides VT-x from the Windows "guest", so firmware-enabled reads False. Confirm in Task Manager → Performance → CPU: "Virtualization: Enabled" and/or "A hypervisor has been detected".</p>',
      ],
    },
    {
      title: 'Read a real program policy and extract its scope',
      target: 'a public bug bounty / VDP policy page (reading only, no testing)',
      steps: `<p>Pick any public program on HackerOne or Bugcrowd (or a company's <code>/.well-known/security.txt</code> policy link). Without touching the target, write down:</p>
<ol><li>Three assets that are in scope and one that is explicitly out.</li><li>Two forbidden techniques.</li><li>Two bug types they won't accept.</li><li>What the safe-harbour clause promises, and what would void it.</li></ol>
<p>Keep the notes in <code>private/</code> since they're about a real program. Make the folder now: <code>mkdir private</code>.</p>`,
      hints: [
        '<p>Most policy pages have headed sections: "In scope", "Out of scope", "Program rules" or "Prohibited", and "Safe harbor".</p>',
        '<p>Bug types they won\'t accept are often a long list near the bottom: things like missing headers, self-XSS, clickjacking on non-sensitive pages, rate limiting.</p>',
        '<p>Technique: treat scope as a whitelist. If an asset isn\'t written down as in scope, it\'s out, including subdomains and APIs the in-scope app talks to.</p>',
      ],
    },
    {
      title: 'Create your training accounts',
      target: 'PortSwigger Web Security Academy (required); TryHackMe and picoCTF (optional now)',
      steps: `<p>Register at <a href="https://portswigger.net/web-security" target="_blank" rel="noopener">portswigger.net/web-security</a>. Its labs are hosted for you, legal to attack, and reset on demand. Use a password manager; don't reuse a password.</p>`,
      hints: [
        '<p>The "Academy" link is on the PortSwigger site header; sign-up is free.</p>',
        '<p>You don\'t need Burp Suite yet; that\'s Day 6.</p>',
        '<p>Nothing to hack here: this one is just setup.</p>',
      ],
    },
    {
      title: 'Kick off the big downloads (or schedule them)',
      target: 'kali.org and the Metasploitable 2 download page',
      steps: `<p>Day 3 needs the Kali VirtualBox image (a 3–4 GB <code>.7z</code>) and Day 4 needs Metasploitable 2 (about 0.9 GB zip). They were already downloaded into <code>D:\\VMs\\downloads\\</code> during setup (Dec 2026). Check both files are there; you'll verify their hashes yourself on Days 3 and 4. The <a href="../setup.html#downloads">lab setup guide</a> has the exact links and the checksum step.</p>
<p>If you're deferring the lab for now, note it in your log and do it before starting Day 3.</p>`,
      hints: [
        '<p>On kali.org pick "Virtual Machines", then the VirtualBox build, not the installer ISO.</p>',
        '<p>Every Kali download page lists a SHA256 sum. You\'ll verify it with <code>Get-FileHash</code>.</p>',
        '<p>Technique: verifying a checksum proves the file wasn\'t corrupted or swapped; it only proves authenticity if you got the hash from a trusted page over HTTPS.</p>',
      ],
    },
  ],
  quiz: [
    { kind: 'recall', q: 'Put these in order and say what each produces: exploitation, reporting, recon, post-exploitation, enumeration.', a: '<p>Recon (what exists) → enumeration (exactly what\'s exposed) → exploitation (confirmed vuln) → post-exploitation (impact) → reporting (fixable write-up).</p>', tags: ['scope'] },
    { kind: 'recall', q: 'A login form leaks whether a username exists. Which word fits: vulnerability, exploit, threat or risk? And what would the exploit be?', a: '<p>It\'s a <strong>vulnerability</strong> (username enumeration). The exploit is scripting guesses to build a list of valid usernames, then password-spraying them. Risk depends on lockout and MFA.</p>' },
    { kind: 'scenario', q: 'A program\'s scope lists <code>shop.example.com</code>. While testing it you see it calls <code>api.example.com</code>. What may you do with the API?', a: '<p>Only what the in-scope app does through normal use. You may not test <code>api.example.com</code> directly unless it is listed. Ask the program if you think it should be in scope.</p>', tags: ['scope'] },
    { kind: 'scenario', q: 'A friend says "just nmap my company\'s website, I work there, it\'s fine." What do you do?', a: '<p>Decline. An employee usually can\'t authorize testing; you\'d need written permission from someone with authority over those systems (security team or owner), with scope. Offer to scan your lab instead.</p>', tags: ['scope'] },
    { kind: 'recall', q: 'Your PC shows <code>VirtualizationFirmwareEnabled = False</code> and <code>HypervisorPresent = True</code>. Is VT-x disabled?', a: '<p>No. Hyper-V is running and has claimed VT-x, hiding it from Windows (now a guest). VT-x is on. VirtualBox will run on top of Hyper-V, more slowly.</p>', tags: ['virtualization'] },
    { kind: 'recall', q: 'What does a VDP give you that a random company with no policy doesn\'t?', a: '<p>Permission and safe harbour for good-faith research within its rules, plus a channel to report. Without a policy you have no authorization to test at all.</p>', tags: ['scope'] },
  ],
  review: [
    { q: 'What\'s the difference between recon and enumeration?', a: '<p>Recon gathers what exists (often passively: public info, docs, DNS). Enumeration actively interrogates the target for specifics: ports, versions, endpoints, users.</p>', tags: ['recon'] },
  ],
  log: 'What surprised you about scope or the law? And what state is your machine in for the lab (hypervisor, drive, RAM)?',
};

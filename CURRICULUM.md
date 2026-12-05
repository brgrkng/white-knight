# 60-Day Cybersecurity Crash Course — Curriculum

Self-paced: about 60 lesson-days at 1–2 hours each, with the clock starting
when Day 1 is opened. Free tools and legal lab targets only (see the rules
of engagement in CLAUDE.md).

## How every day works
1. **Warm-up (5 min):** 3 spaced-review questions from earlier days.
2. **Theory (about 15 min):** only what's needed, plus links.
3. **Hands-on (most of the time):** labs against your own targets.
4. **Recap quiz** of 3–6 questions.
5. **Log entry:** 1–3 lines in LOG.md, in your own words.

## How projects work
- Each phase ends with a **cumulative project** that must reuse skills
  from *every* earlier phase.
- **One-off projects** add unfamiliar practice formats (CTF-style
  challenges, building your own vulnerable app). They're scheduled inside
  phases and can be done on a buffer day.

## Lab targets used
| Target | Used for | Runs as |
|---|---|---|
| PortSwigger Web Security Academy | guided web labs per bug class | hosted, free |
| OWASP Juice Shop | broad web/API practice, cold audits | Docker inside the Kali VM |
| DVWA | fundamentals at adjustable difficulty | Docker inside the Kali VM |
| crAPI or VAmPI | API security (OWASP API Top 10) | Docker inside the Kali VM |
| Metasploitable 2 | network/service practice | VM on the host-only network |
| VulnHub / TryHackMe free rooms | full "boxes" end to end | VM / hosted |
| OverTheWire Bandit & Natas, picoCTF | Linux skills, web CTF practice | hosted, free |

**Lab architecture (Phase 0 builds this):** VirtualBox (or VMware
Workstation, also free) on Windows. A Kali Linux VM is the attacker
machine, and web targets run in Docker *inside* Kali, bound to localhost.
Metasploitable runs as its own VM on a **host-only** network shared with
Kali. Take snapshots before every risky change. This keeps vulnerable
software off your LAN and avoids Windows Docker networking problems.
Adapters: Kali gets NAT plus host-only. Target VMs get host-only only.
Docker targets publish on `127.0.0.1` only.

**Start the big downloads on Day 1:** the Kali VM image and Metasploitable 2
are several GB, so kick them off at the start of Day 1. That way Day 3
isn't spent watching a progress bar.

---

## Phase 0 — Environment & Foundations (Days 1–6)
Goal: a lab you can rebuild alone, Linux comfort, and refreshed basics.

- **Day 1: Orientation.** What security testing is (recon → enumeration
  → exploitation → post-exploitation → reporting). Vulnerability vs
  exploit vs risk. Law, scope, authorization and rules of engagement.
  Machine check: virtualization, WSL2, Docker, hypervisor conflicts.
- **Day 2: Linux survival.** Filesystem, permissions, pipes, grep/find,
  processes, package management, editing files. Practice: OverTheWire
  Bandit levels 0–10.
- **Day 3: Build the lab.** Hypervisor, Kali VM, host-only network,
  snapshots. Why isolation matters and how to verify it.
- **Day 4: Targets.** Docker in Kali, then Juice Shop and DVWA bound to
  localhost. Metasploitable VM on host-only. Verify Kali can reach targets
  and your LAN can't. **Rebuild drill:** tear down and redeploy one target
  from your own notes.
- **Day 5: Networking refresh.** TCP/IP layers, the TCP handshake, ports
  and services properly this time, subnets and CIDR (you'll calculate a
  few by hand), DNS records and resolution. Hands-on: nmap basics against
  Metasploitable. (Wireshark is in the Phase 0 project, so this day fits
  in 1–2 hours.)
- **Day 6: HTTP in depth and Burp setup.** Request/response anatomy,
  methods, status codes, headers, cookies and their flags, redirects,
  caching basics. Install Burp Community, trust its CA in a browser
  profile, set scope, and intercept and modify your first request.

**Phase 0 project:** Rebuild the lab from your own setup guide. Scan
Metasploitable and list every open service with what you think it is.
In Wireshark, capture a TCP handshake and a DNS lookup and label each
packet. Capture one HTTP exchange in both Wireshark and Burp and explain
the difference between the two views. Write a one-page lab README.
*Exercises: Days 1–6.*

---

## Phase 1 — How Web Apps Work & Recon (Days 7–15)
Goal: map an application's attack surface before testing anything.

- **Day 7: Web apps from an attacker's view.** Server-side vs client-side,
  routing, sessions vs tokens, same-origin policy, where trust boundaries
  sit. Refresh your own backend knowledge here.
- **Day 8: Manual recon.** Browsing like a tester, robots.txt, sitemaps,
  page source, comments, tech fingerprinting (headers, Wappalyzer).
- **Day 9: Finding endpoints in JavaScript.** DevTools Network and
  Sources tabs, JS bundles, source maps, hidden API routes and parameters.
  This is the core skill for "identify the endpoints."
- **Day 10: Automated content discovery.** ffuf and Gobuster, SecLists
  wordlists, filtering noise by status, size and words, rate etiquette.
- **Day 11: Burp in depth.** Site map, Repeater, Intruder (throttled in
  Community), Comparer, Decoder, and working a target methodically.
- **Day 12: Passive recon and scope.** DNS records, certificate
  transparency, subdomain concepts, archived URLs, and dangling DNS
  records (the root of subdomain takeover). The difference between
  passive recon (reading public information) and active recon (sending
  traffic to the target), and why active recon needs authorization.
  Practice on your own domains and lab only.
- **Day 13: Encoding, hashing and encryption.** URL, HTML and Base64
  encoding. Hashing vs encryption. TLS at a high level. Why encoding
  matters when input is filtered.
- **Day 14: Your recon methodology.** Turn Days 7–13 into a personal,
  repeatable checklist you'll use for the rest of the course.
- **Day 15: Buffer + Phase 1 quiz.**

**One-off:** OverTheWire Natas levels 0–10 (web puzzles, CTF format).

**Phase 1 project:** Full recon of Juice Shop with your checklist: an
endpoint inventory (including ones found only in JS), the auth mechanism,
the technology stack, and every information leak you find. Verify lab
isolation first and use nmap to confirm exposed ports.
*Exercises: Phases 0–1.*

---

## Phase 2 — Core Web Vulnerabilities (Days 16–30)
Goal: find, confirm and explain the common bug classes in labs. Do each
class manually before using any automated tool. Main lab sources:
PortSwigger Academy topic labs, then Juice Shop and DVWA.

- **Day 16: Access control and IDOR concepts.** The most common real-world
  bug class. Horizontal vs vertical privilege, trusting client-supplied
  IDs.
- **Day 17: Access control labs.** Role parameters, unprotected admin
  functions, method and path variations.
- **Day 18: Authentication flaws.** Login logic, username enumeration,
  brute-force protection, password reset and MFA logic flaws.
- **Day 19: Sessions and JWTs.** Session handling flaws, JWT structure,
  common JWT verification mistakes.
- **Day 20: SQL injection concepts.** How input reaches a query and the
  in-band, error-based and blind categories. SQL itself is reference-only:
  link the PortSwigger SQLi notes and a solid external primer rather than
  teaching SQL from scratch.
- **Day 21: SQL injection labs.** Manual detection and exploitation first
  (UNION, boolean/time-based blind), then sqlmap against the same lab so
  you see what the tool automates — never before you can do it by hand.
- **Day 22: XSS concepts.** Reflected, stored and DOM-based, and the sinks
  and sources behind each.
- **Day 23: XSS labs and filter bypass.** Different injection contexts
  (HTML, attribute, JS), encoding tricks, and realistic impact (session
  theft against your own lab only).
- **Day 24: CSRF.** How it works, SameSite cookies and token defences, and
  when it still bites in modern apps.
- **Day 25: SSRF and open redirects.** Server-side request forgery,
  internal service access, cloud metadata concepts, and open redirects
  (a bug on their own and a common way around SSRF filters). Lab only.
- **Day 26: File upload and path traversal.** Unrestricted upload, content
  and extension checks, directory traversal to read or write files.
- **Day 27: Command injection.** Reaching the OS through an app, blind
  detection, and why it is so damaging.
- **Day 28: Misconfiguration and information disclosure (deep).** Default
  creds, exposed admin and debug endpoints, verbose errors, CORS
  misconfig, security headers.
- **Day 29: One-off cold mini-audit.** A fresh Juice Shop with no hints:
  pick three bug classes and find them yourself, timed.
- **Day 30: Buffer + Phase 2 quiz.**

**One-off: build a broken app.** Use your developer side. Write a small
Flask (or ASP.NET) app with three deliberate bugs from this phase, such
as an IDOR, an injection and a stored XSS. Exploit each one in your lab,
then fix each one and prove the fix holds. Seeing the bug from the
builder's side is how you'll spot it in your own projects.

**Phase 2 project:** Audit a DVWA or Juice Shop instance covering access
control, injection, XSS and at least three more classes from this phase.
Record each finding as a short note (bug, where, impact, how you found
it) — the seed of your reporting format. Start from your Phase 1 recon
checklist.
*Exercises: Phases 0–2.*

---

## Phase 3 — APIs & Modern Web (Days 31–40)
Goal: API-specific attack surface, since most real targets today are
API-driven. Main labs: crAPI, VAmPI and the Juice Shop REST layer.

- **Day 31: REST APIs for attackers.** How APIs differ as attack surface,
  verbs and status codes, content types, auth headers and tokens.
- **Day 32: Discovering API surface, REST and GraphQL.** Swagger/OpenAPI
  specs, Postman collections, versioned and undocumented routes,
  parameters found in JS. GraphQL basics: one endpoint, introspection,
  and why it changes how you map an API (PortSwigger's GraphQL labs).
- **Day 33: BOLA / broken object level authorization.** The API form of
  IDOR and the number-one API risk. Deep labs on crAPI and VAmPI.
- **Day 34: Broken auth, mass assignment and data exposure.** Weak tokens,
  property-level issues (sending fields the UI never sends), and APIs
  returning more than the UI shows. Includes backend-as-a-service
  setups such as Firebase: misconfigured security rules that let any
  client read or write the database, tested against the Firebase
  Emulator Suite.
- **Day 35: Business logic, rate limits and race conditions.** Abusing
  valid workflows (price, quantity, coupon, OTP), limit overruns from
  parallel requests (Burp Repeater's send-group-in-parallel works in
  Community), and why all of these get past automated scanners.
- **Day 36: Insecure deserialization.** The concept, why it leads to RCE,
  and safe detection in a lab.
- **Day 37: XXE.** XML external entities, file read and SSRF via XML,
  and detection.
- **Day 38: Server-side template injection (SSTI).** How user input ends
  up evaluated by a template engine, detection by behaviour, and why it
  often leads to code execution. PortSwigger SSTI labs.
- **Day 39: Cold audit, part 1.** A target you **haven't used yet**, such
  as WebGoat or a web-focused VulnHub box. Run your own process end to
  end: recon → surface map → testing. No hints.
- **Day 40: Cold audit, part 2 + Phase 3 quiz.** Finish the audit and
  write it up.

**One-off:** picoCTF web exploitation challenges. This is a different
puzzle style from labs, and it's timed and competitive if you join a live
event.

**Phase 3 project:** A cold, end-to-end audit of an API-driven target
(VAmPI if your Day 33 labs used crAPI, or the reverse) for BOLA, a logic
flaw and at least one injection-class bug. Go from recon to a written set
of findings with no step-by-step help.
*Exercises: Phases 0–3.*

---

## Phase 4 — Network & Infrastructure (Days 41–50)
Goal: the non-web side — hosts, services and basic internal attacks.
Targets: Metasploitable and beginner VulnHub / TryHackMe boxes.

- **Day 41: nmap deep dive.** Scan types, service and version detection,
  the NSE script engine, timing and output formats. What each flag does.
- **Day 42: Service enumeration.** SMB, FTP, SSH, SNMP, web and mail
  services — banners, shares, default creds, what each tells you.
- **Day 43: Vulnerability scanning.** Nikto and a Greenbone/OpenVAS (or
  Nessus Essentials) run against the lab. Read the scan critically:
  confirm findings by hand and spot false positives.
- **Day 44: Password attacks.** Hashing recap, dictionary vs brute force,
  John and Hashcat on lab-only hashes, Hydra against a lab service.
- **Day 45: Exploiting known vulnerabilities.** Going from a service
  version to a CVE. Reading an advisory, searchsploit, judging whether a
  public proof-of-concept is trustworthy (read it before you run it). Then
  the same exploit through Metasploit: modules, options, sessions.
- **Day 46: Shells and post-exploitation.** Reverse vs bind shells,
  upgrading a basic shell, moving files onto a target, Meterpreter basics,
  what to enumerate once you're in, and the concept of pivoting. No custom
  exploit development, which is out of scope for this course.
- **Day 47: Linux privilege escalation.** From the foothold you now have:
  SUID, sudo misconfig, cron, writable paths, capabilities. Enumerate by
  hand first, then with linPEAS.
- **Day 48: Windows and Active Directory (high level).** Common Windows
  privilege-escalation and misconfiguration classes, and the shape of AD
  attacks. Enough to recognise them, not a full lab, since this is a deep
  specialty. Use a free TryHackMe Windows room rather than building a
  Windows VM, which 16 GB can't comfortably host next to Kali.
- **Day 49: Full box, part 1.** A beginner VulnHub/THM box: scan →
  enumerate → foothold, minimal hints.
- **Day 50: Full box, part 2 + Phase 4 quiz.** Privesc to root and write
  it up.

**Phase 4 project:** Compromise one intentionally vulnerable VM end to
end (scan → enumerate → exploit → basic post-exploitation) as a mini
pentest report. If the box has a web component, use your web skills on it
too.
*Exercises: Phases 0–4.*

---

## Phase 5 — Reporting & Bug Bounty Readiness (Days 51–56)
Goal: turn "found a bug" into something legitimate and useful.

- **Day 51: Reading real reports.** Public HackerOne disclosures and good
  writeups — how summary, impact, reproduction and remediation are
  structured.
- **Day 52: Your report template.** Build a reusable template from the
  finding notes you've kept since Phase 2. Severity with CVSS basics.
- **Day 53: Bug bounty mechanics.** Scope documents, in vs out of scope,
  safe harbour, duplicates, disclosure timelines. Read a real program's
  policy together.
- **Day 54: Responsible disclosure outside programs.** security.txt, what
  a measured disclosure email says, and why you wait for authorization
  before touching anything real.
- **Day 55: Choose a first real target.** Pick a program and review its
  scope carefully together. No testing yet: today is about reading
  discipline. Good first picks are VDPs and programs with wide scope and
  less competition, rather than the big-name bounties where beginners
  mostly file duplicates.
- **Day 56: Buffer + Phase 5 quiz.** Scenario-based: is this action in
  scope and authorized, or not?

**Phase 5 project:** Rewrite your two or three best lab findings as
polished reports in your own template, submission-quality (but not
submitted — they're lab findings).
*Exercises: Phases 0–5.*

---

## Phase 6 — Capstone (Days 57–60)
Goal: prove the original aim — open an app you haven't audited and audit
it yourself.

- **Day 57: Audit your own project, part 1.** Pick one of your apps. Run
  it as a **local copy**, never the live deployment. For a Firebase-backed
  app, that means the Firebase Emulator Suite with your real security
  rules loaded. Recon and surface mapping with your checklist.
- **Day 58: Audit your own project, part 2.** Test it across every class
  the course covered; record findings.
- **Day 59: Fix and verify.** Remediate (or write fix recommendations)
  and confirm each fix actually closes the issue.
- **Day 60: Final cumulative recap.** A mixed mini-audit and quiz touching
  networking, web, API and reporting together. Decide next steps (a real
  bounty attempt, deeper AD or cloud, OSCP-style study) — all optional and
  beyond this course.

**Capstone deliverable:** A full written security audit of one of your own
apps, in your Phase 5 format, from recon through findings to remediation.
*Exercises: Phases 0–6.*

---

## Stretch Goal (after Phase 6 only)
Claude Code designs a small set of **custom challenges** aimed at the weak
spots tracked in LOG.md across the course — for example, a target that's
deliberately tricky on exactly the bug class that was slowest for you.
Open-ended, no fixed day count.

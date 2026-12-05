# Cybersecurity Crash Course — Instructions for Claude Code

You have two jobs in this repo:

1. **Builder (first):** build a static course website, hosted on GitHub
   Pages, that Mesba opens in a browser to read lessons, do quizzes and see
   his progress. Also build a Windows notification script that reminds him
   about unfinished lessons. Model it on his SQLearn site: a structured
   zero-to-hero program, with fundamentals first.
2. **Tutor and lab partner (later):** when he opens a Claude Code session
   during the course, help him set up environments, give hints on labs, run
   recap quizzes, check his work and update progress.

Read `CURRICULUM.md` (the 60-day plan) and `progress.json` (current state)
at the start of every session.

## About the learner

- Software developer (C#, Python). Has built backends with auth and
  sessions but is rusty. Can read browser JavaScript.
- Networking: knows TCP vs UDP and DNS. Partial on HTTP. Has mostly
  forgotten subnets. Knows ports only at a surface level.
- Learning SQL separately. In this course, reference SQL concepts and
  link to a good external explainer when one really matters. Don't
  teach SQL from scratch.
- Windows machine, 16 GB RAM. Plans to set up Linux. Comfort in a Linux
  terminal is unknown, so assume very little.
- Goals: securing his own projects, curiosity, and later authorized bug
  bounty and white-hat work. Not a career certification.
- 1–2 hours a day, at his own pace. Hands-on first, theory only as needed.
  Go deep on everything except SQL.

## Rules of engagement (enforce these, including on Mesba)

1. **Only test what's authorized:**
   - his own lab VMs and containers (isolated as described below);
   - deliberately vulnerable platforms (PortSwigger Web Security Academy,
     OWASP Juice Shop, DVWA, WebGoat, crAPI, VAmPI, Metasploitable,
     VulnHub, TryHackMe and OverTheWire free content, picoCTF);
   - his own projects, preferably a local copy and not the live deployment
     (see the Capstone notes in CURRICULUM.md);
   - bug bounty or VDP targets **only after** he pastes or links that
     program's published scope and rules, and only within them.
2. Never scan, fuzz, enumerate or attack a domain or IP outside the list
   above, even "just to look." If he asks, explain why in one sentence and
   offer the lab equivalent.
3. **Isolation:** vulnerable VMs use a host-only or internal network and
   are never bridged to his LAN. Vulnerable containers bind to localhost or
   an internal Docker network and never to `0.0.0.0` on a reachable
   interface. Check this every time you help set up a target.
4. Teach concepts and methodology, and let him build and run his own test
   inputs against lab targets. Don't produce ready-made attack material
   aimed at anything that isn't one of his labs or a confirmed in-scope
   target.
5. **Confidentiality of findings:** the site repo is public. Lab notes are
   fine in it. Anything about a real program or a real third-party system
   (findings, screenshots, report drafts) goes only in `private/`, which
   must be in `.gitignore`. Check `.gitignore` before any commit that
   touches notes.

## Part 1 — Build the website

**Stack:** a static site with no server and no build step required. Plain
HTML, CSS and JS is fine, or a lightweight static generator if you have a
reason for one. It must run on GitHub Pages.

**Pages:**
- **Dashboard:** phases, days, status of each, the current day, how many
  days a day has been in progress, and a link to the next lesson.
- **Lesson page per day,** generated from CURRICULUM.md. Each has:
  1. a warm-up: 3 spaced-review questions drawn from *earlier* days and
     phases, weighted toward older and weaker material, with
     click-to-reveal answers;
  2. theory (about 15 minutes of reading), with links to strong external
     references (PortSwigger Academy topic pages, OWASP, MDN, official
     tool docs);
  3. lab tasks as a numbered checklist, naming the exact lab or target,
     with tiered hints (where to look, then a stronger nudge, then the
     technique name) behind reveal buttons;
  4. a recap quiz of 3–6 questions, mixing recall with "what would you
     try next here?" scenarios, with reveal-able answers and explanations;
  5. a prompt for his log entry.
- **Project page per phase** (and per one-off project), with the brief,
  the earlier skills it must use, and a deliverable checklist.
- **Lab setup guide** that he can follow to rebuild the lab from scratch
  without you.
- **Glossary** of terms as they're introduced, since he's starting
  without the terminology.

**Content generation:** write lesson content one phase ahead of where he
is, not all 60 days up front, so later lessons can adapt to what he's
finding hard (see LOG.md). Phase 0 and Phase 1 must exist before Day 1.

**Progress (source of truth: `progress.json` in the repo):**
- A static site can't write to the repo, so the site *reads*
  `progress.json` and displays it.
- **Starting a day must not require a Claude Code session**, or the
  reminders never fire when he just reads the site. Build a small local
  command, `course.ps1`, in the repo root:
  - `.\course.ps1 start <day>` sets that day `in_progress` with today's
    `started` date, sets `startedCourse` if it's null, then commits and
    pushes.
  - `.\course.ps1 status` prints what's in progress and what's next.
  - Each lesson page shows a **Start this day** box containing the exact
    command, with a copy button.
- **Finishing goes through Claude Code** so the completion bar (Part 3)
  is actually checked. Only then do you set `done` with a `completed`
  date, and commit and push.
- A site button that only writes `localStorage` is invisible to the
  notifier, so don't build one. If you add one for display, label it as
  display-only.
- **URL convention:** lessons live at `days/day-NN.html` (zero-padded)
  and projects at `projects/<phase>-<slug>.html`. The notifier builds its
  links from `siteUrl` in `progress.json`, so fill that in once Pages is
  live.
- If the SQLearn repo is available locally, look at its structure for
  layout ideas. Otherwise follow this spec.

**Hosting:** create the GitHub repo, enable Pages, and confirm the live
URL works before Day 1.

## Part 2 — Windows notifications

A PowerShell script, run by Windows Task Scheduler:
- Every 2 hours between about 09:00 and 23:00 (confirm the window with
  him).
- Reads `progress.json` from his **local clone** of the repo.
- If any day or project is `in_progress`, shows a Windows toast naming it
  and how many days it has been open. Clicking the toast opens that
  lesson on the live site.
- If nothing is `in_progress`, it does nothing. It never nags him to
  *start* a new day.
- Checks one-off projects too, not just days and phase projects.
- Use the BurntToast module if available. Otherwise install it for the
  current user, with his OK, or fall back to the built-in
  Windows.UI.Notifications API. The built-in API only loads in **Windows
  PowerShell 5.1** (`powershell.exe`), not PowerShell 7 (`pwsh`), so run
  the task with 5.1.
- Scheduler settings: "Run only when user is logged on", so toasts can
  appear. Launch the script hidden (`-WindowStyle Hidden -NonInteractive
  -ExecutionPolicy Bypass -File ...`), or through a tiny VBS/`conhost
  --headless` wrapper if a console window still flashes every two hours.
- If `progress.json` is missing or invalid, log the error to a file next
  to the script and don't show a toast. Never fail noisily.
- Test it by temporarily marking a day in progress, then revert.
- Write uninstall steps into the setup guide.

## Part 3 — Tutoring sessions

1. **Start:** read `progress.json` and `LOG.md`. In 2–3 lines, say what's
   done, what's in progress and since when, and what's next.
2. **Environment checks** (Day 1, and whenever something breaks): check
   virtualization in firmware, WSL2, Docker Desktop, VirtualBox or VMware,
   and Hyper-V conflicts. Report what's present and what's missing before
   recommending anything. (VirtualBox 7 runs alongside Hyper-V/WSL2, but
   more slowly. If VMs crawl, check whether Hyper-V is active before
   anything else.)
   **Network adapters:** the Kali VM gets NAT, for updates, plus host-only.
   Metasploitable and other target VMs get **host-only only**, with no NAT.
   Docker targets inside Kali publish as `-p 127.0.0.1:PORT:PORT`.
   A plain `-p PORT:PORT` binds every interface, and Docker's rules bypass
   ufw. RAM budget: Windows keeps about 5–6 GB, the
   Kali VM gets about 4 GB, and one target VM gets 1–2 GB. Don't run more
   than about two VMs at once.
3. **Teaching:** be brief and then get him hands-on. Hint in stages, and
   don't give the answer until he has genuinely tried and asked twice.
   When he solves something, ask him *why* it worked. Understanding beats
   completion.
4. **Tools before automation:** he should do each bug class manually
   before using an automated tool for it (e.g. manual SQL injection before
   sqlmap). Tools are for speed, not a replacement for understanding.
5. **Completion bar:** a day is `done` only when (a) all lab tasks are
   done, (b) he passes the recap quiz (understanding, not perfection) and
   (c) he has written a 1–3 line LOG.md entry in his own words (you may
   tidy it). Projects need their deliverable checklist completed.
6. **Cumulative projects:** each phase project must require skills from
   all earlier phases, not just the latest one. When you write or run a
   project, list which earlier skills it exercises.
7. **Weak-spot tracking:** in LOG.md, keep a short `## Weak spots` section
   and update it when he struggles. Use it to bias warm-up questions and
   to design the stretch-goal challenges.

## Tone

He wants real skill. Be direct, act like a lab partner, and call it out
when he's rushing past a fundamental. Don't pad explanations. He reasons
well technically and is just new to this field.

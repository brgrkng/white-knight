# White Knight

A self-paced, 60-day, hands-on cybersecurity course: lab building, web
and API security, network attacks on deliberately vulnerable targets,
and reporting. Live site: https://brgrkng.github.io/white-knight/

Everything here targets **only** my own lab VMs/containers, deliberately
vulnerable training platforms, and my own projects. See the rules of
engagement in `CLAUDE.md`.

## Layout

| Path | What |
|---|---|
| `index.html` | Dashboard (reads `progress.json`) |
| `days/day-NN.html` | Lessons (generated) |
| `projects/<phase>-<slug>.html` | Phase and one-off projects (generated) |
| `setup.html`, `glossary.html` | Lab rebuild guide, glossary (generated) |
| `content/` | Lesson source (JS modules with HTML strings) |
| `tools/build.mjs` | Regenerates all pages from `content/` |
| `tools/serve.mjs` | Local static server for previewing |
| `progress.json` | Source of truth for progress |
| `course.ps1` | `start <day>`, `start project <phase>`, `status`, `open` |
| `scripts/` | Windows toast reminder + Task Scheduler install/uninstall |
| `LOG.md` | Learning log and weak-spot tags |
| `notes/` | Lab notes (public) |
| `private/` | Real-program material, git-ignored, never committed |

## Commands

```powershell
.\course.ps1 status            # what's in progress, what's next
.\course.ps1 start 3           # start Day 3 (commits + pushes)
.\course.ps1 start project 0   # start the Phase 0 project
.\course.ps1 start oneoff 1    # start Phase 1's one-off
.\course.ps1 open              # open the current lesson in the browser
node tools/build.mjs           # rebuild pages after editing content/
node tools/serve.mjs           # preview at http://localhost:8642
```

Finishing a day is done in a Claude Code session, which checks the
completion bar (labs done, recap quiz passed, LOG.md entry written).

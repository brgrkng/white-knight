export default {
  slug: '1-natas',
  phase: 1,
  kind: 'oneoff',
  oneOffIndex: 1,
  title: 'One-off: OverTheWire Natas 0–10',
  time: '2–4 hours, any time after Day 8',
  summary: 'Web puzzles in CTF format: each level hides the next password somewhere a web tester should look. Pure Phase 1 skills, with no lab needed.',
  brief: `
<p><a href="https://overthewire.org/wargames/natas/" target="_blank" rel="noopener">Natas</a> is a free web wargame run by OverTheWire, legal to attack within its own levels. Level <em>N</em> lives at <code>http://natasN.natas.labs.overthewire.org</code>, protected by HTTP Basic auth (<code>natasN</code> / password found in level <em>N−1</em>).</p>
<ul>
<li>Use the browser, view-source, DevTools, curl and Burp. Nothing automated.</li>
<li>Keep passwords in a <strong>local</strong> file only; don't publish them or walkthroughs.</li>
<li>For each level, write one line in <code>notes/natas.md</code>: the concept, not the password. E.g. "L3: robots.txt reveals a hidden directory".</li>
<li>Natas 9–10 involve server-side command injection, which you'll study properly on Day 27. It's fine to solve them by reasoning now, or to stop at 8 and come back.</li>
</ul>
<div class="callout"><p>Natas uses HTTP Basic auth. Look at the <code>Authorization: Basic ...</code> header in Burp and decode it: Base64 of <code>user:password</code>. That's Day 13 in action.</p></div>`,
  skills: [
    { from: 'Day 6', items: ['raw HTTP, headers, cookies', 'Burp Repeater'] },
    { from: 'Day 8', items: ['view-source, comments, robots.txt, directory listings'] },
    { from: 'Day 13', items: ['Base64, hex and other encodings'] },
    { from: 'Day 2', items: ['grep and Linux command syntax (levels 9–10)'] },
  ],
  deliverables: [
    'Reached natas11 (or natas9 if stopping before command injection)',
    '<code>notes/natas.md</code> has one concept line per level (no passwords)',
    'For at least two levels, wrote what the real-world version of the bug would be',
  ],
  hints: [
    {
      title: 'Levels 0–4: where is it?',
      hints: [
        '<p>Not everything in a page is visible. Not every file is linked. Not every request header is set by the page.</p>',
        '<p>Source code, linked files and folders, robots.txt, and the header that says where you came from.</p>',
        '<p>Technique: view-source, directory listing, robots.txt, and editing the <code>Referer</code> header in Burp.</p>',
      ],
    },
    {
      title: 'Levels 5–8: the server trusts something it shouldn\'t',
      hints: [
        '<p>What does the server use to decide you\'re "logged in"? Where does that live?</p>',
        '<p>Read the source the levels show you (they often link it). Look at what files are included and how an "encoded secret" is checked.</p>',
        '<p>Technique: cookie tampering, include-path disclosure, and reversing an encoding chain step by step (Day 13).</p>',
      ],
    },
    {
      title: 'Levels 9–10: user input meets a shell',
      hints: [
        '<p>The page runs a Linux command with your input inside it. What does that command look like?</p>',
        '<p>Shell metacharacters (<code>;</code>, <code>|</code>, and friends) separate commands. Level 10 filters some of them.</p>',
        '<p>Technique: command injection. In 10, think about what <code>grep</code> itself can do with extra arguments, without any forbidden character.</p>',
      ],
    },
  ],
};

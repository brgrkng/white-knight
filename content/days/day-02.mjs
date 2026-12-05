export default {
  day: 2,
  phase: 0,
  title: 'Linux survival (Bandit 0–10)',
  minutes: '90–120 min',
  summary: 'Enough Linux to move around, read and find files, understand permissions, chain commands with pipes and manage processes. You practise on OverTheWire Bandit over SSH, straight from Windows.',
  objectives: [
    'Navigate the filesystem with absolute and relative paths',
    'Read <code>ls -l</code> permissions and change them with <code>chmod</code>',
    'Chain commands with pipes and redirection, and search with <code>grep</code> and <code>find</code>',
    'Clear Bandit levels 0→10 and explain the trick behind each',
  ],
  terms: [
    { term: 'Shell', def: 'The program that reads your commands and runs them (bash, zsh on Kali). The terminal is just the window it runs in.' },
    { term: 'Root (user)', def: 'The superuser (UID 0) who can do anything. Also "/" is the root of the filesystem: different meaning, same word.' },
    { term: 'sudo', def: 'Runs one command as another user (root by default) if /etc/sudoers allows it. Misconfigured sudo is a classic privilege escalation path.' },
    { term: 'Permissions (rwx)', def: 'Read/write/execute bits for the owner, group and others, shown by ls -l like -rwxr-x---. Octal form: r=4, w=2, x=1, so 750.' },
    { term: 'Pipe', def: 'The | operator: sends one command\'s standard output into the next command\'s standard input.' },
    { term: 'stdin / stdout / stderr', def: 'The three standard streams (file descriptors 0, 1, 2). 2>/dev/null throws error messages away.' },
    { term: 'Hidden file', def: 'A file whose name starts with a dot. ls hides it unless you pass -a.' },
    { term: 'SSH', def: 'Secure Shell: encrypted remote login on TCP 22 by default. ssh user@host -p PORT.' },
    { term: 'Package manager', def: 'Installs and updates software from repositories. apt on Debian/Kali: sudo apt update && sudo apt install NAME.' },
    { term: 'Process', def: 'A running program with a PID. List with ps aux, watch with top, stop with kill PID.' },
    { term: 'Base64', def: 'An encoding (not encryption) that represents bytes as 64 printable characters. Reversible by anyone: base64 -d.' },
  ],
  theory: `
<h3>Why Linux first</h3>
<p>Your attacker box (Kali), most of your targets and most servers you'll ever test run Linux. Every tool in this course is a command-line program. You don't need to love the terminal, but you need to be fast in it.</p>

<h3>The filesystem in one table</h3>
<table>
<tr><th>Path</th><th>What lives there</th><th>Why a tester cares</th></tr>
<tr><td><code>/</code></td><td>Root of everything. There are no drive letters.</td><td></td></tr>
<tr><td><code>/home/USER</code> (<code>~</code>)</td><td>Users' files</td><td>SSH keys, history files, notes</td></tr>
<tr><td><code>/root</code></td><td>root's home</td><td>Usually the "flag" on CTF boxes</td></tr>
<tr><td><code>/etc</code></td><td>Configuration</td><td><code>/etc/passwd</code>, <code>/etc/shadow</code>, service configs, credentials in plain text</td></tr>
<tr><td><code>/var</code></td><td>Variable data: logs, web roots</td><td><code>/var/www/html</code>, <code>/var/log</code></td></tr>
<tr><td><code>/tmp</code></td><td>World-writable scratch</td><td>Where you drop tools after getting a foothold</td></tr>
<tr><td><code>/usr/bin</code>, <code>/usr/share</code></td><td>Programs, shared data</td><td>Wordlists live in <code>/usr/share/wordlists</code> and <code>/usr/share/seclists</code> on Kali</td></tr>
</table>
<p>Paths are <strong>absolute</strong> (start with <code>/</code>) or <strong>relative</strong> to where you are (<code>pwd</code> shows that). <code>.</code> is "here", <code>..</code> is "up one", <code>~</code> is home.</p>

<h3>The 20 commands you'll use constantly</h3>
<pre><code>pwd  ls -la  cd DIR  cat FILE  less FILE  head/tail -n 20 FILE
cp SRC DST   mv SRC DST   rm FILE   mkdir -p DIR   touch FILE
file FILE        # what kind of data is this, regardless of name
grep -ri WORD .  # search text recursively, case-insensitive
find / -name '*.conf' -type f 2>/dev/null
sort  uniq -c  wc -l  cut -d: -f1  strings BINARY
man CMD   CMD --help</code></pre>
<p><code>man</code> is the manual. Searching it with <code>/word</code> then <code>n</code> answers most questions faster than Google.</p>

<h3>Permissions</h3>
<p><code>ls -l</code> prints something like <code>-rwxr-x--- 1 alice devs 4096 notes.sh</code>. Split the first block: type (<code>-</code> file, <code>d</code> directory, <code>l</code> link), then three triples for <strong>owner</strong>, <strong>group</strong>, <strong>others</strong>. Here alice can read, write and execute; members of devs can read and execute; everyone else gets nothing.</p>
<p>Octal: r=4, w=2, x=1, summed per triple, so <code>rwxr-x---</code> = <code>750</code>. <code>chmod 640 file</code>, <code>chmod +x script.sh</code>, <code>chown user:group file</code>. On a directory, <code>x</code> means "may enter".</p>
<p>There's one special bit you'll exploit in Phase 4: <strong>SUID</strong> (<code>rws</code> in the owner triple). A SUID program runs as its <em>owner</em>, not as you. A SUID-root binary that can be tricked into running your commands is a root shell.</p>

<h3>Pipes and redirection: composing tools</h3>
<pre><code>cmd > out.txt      # stdout to file (overwrite)    cmd >> out.txt   # append
cmd 2> err.txt     # stderr to file               cmd 2>/dev/null  # discard errors
cmd1 | cmd2        # stdout of cmd1 into stdin of cmd2
cat access.log | cut -d' ' -f1 | sort | uniq -c | sort -rn | head
# -> the top IP addresses in a web log, from five small tools</code></pre>
<p>This "small tools glued together" style is how you'll process scan output, wordlists and responses all course.</p>

<h3>Processes, packages, editing</h3>
<ul>
<li><code>ps aux | grep apache</code>, <code>top</code>, <code>kill PID</code> (<code>kill -9</code> if it won't die). <code>Ctrl+C</code> stops the foreground program; <code>Ctrl+Z</code> suspends it.</li>
<li><code>sudo apt update</code> refreshes the package list; <code>sudo apt install nmap</code> installs.</li>
<li>Editing: <code>nano file</code> (save Ctrl+O, quit Ctrl+X). Learn just enough <code>vim</code> to escape: <code>i</code> insert, <code>Esc</code>, <code>:wq</code> save and quit, <code>:q!</code> quit without saving. You'll meet vim on targets with no nano.</li>
</ul>
<div class="callout"><p><strong>Quoting:</strong> filenames with spaces or leading dashes break commands. <code>cat "my file"</code>, <code>cat ./-file</code> (or <code>cat -- -file</code>). Bandit tests exactly this.</p></div>
`,
  refs: [
    { title: 'OverTheWire Bandit', url: 'https://overthewire.org/wargames/bandit/', note: 'today\'s lab; each level page lists useful commands' },
    { title: 'The Linux Command Line (free book)', url: 'https://linuxcommand.org/tlcl.php', note: 'chapters 1–10 cover everything above' },
    { title: 'explainshell.com', url: 'https://explainshell.com/', note: 'paste any command to see what each part does' },
    { title: 'Linux file permissions explained', url: 'https://www.redhat.com/en/blog/linux-file-permissions-explained', note: 'Red Hat' },
  ],
  labs: [
    {
      title: 'Connect to Bandit from Windows',
      target: 'bandit.labs.overthewire.org, port 2220 (OverTheWire wargame, authorized for everyone)',
      steps: `<p>Windows ships an SSH client. In PowerShell:</p>
<pre><code>ssh bandit0@bandit.labs.overthewire.org -p 2220</code></pre>
<p>Password is on the Level 0 page. Accept the host key fingerprint. Keep a <strong>local</strong> text file of each level's password, because you'll need them to log back in. Don't publish them anywhere; that spoils the game.</p>`,
      hints: [
        '<p>If it hangs, check the port flag. SSH defaults to 22; Bandit uses 2220.</p>',
        '<p>The fingerprint prompt only happens once; it\'s SSH remembering the server\'s identity in <code>~/.ssh/known_hosts</code>.</p>',
        '<p>Technique: <code>ssh user@host -p PORT</code>. Exit with <code>exit</code> or Ctrl+D.</p>',
      ],
    },
    {
      title: 'Levels 0→4: reading awkward files',
      target: 'Bandit levels 0–4',
      steps: `<p>Each level's goal is on its page. You'll hit: a file in your home dir, a file named <code>-</code>, a filename with spaces, and a hidden file. For each one, write down <em>why</em> the obvious command failed.</p>`,
      hints: [
        '<p>Always start with <code>ls -la</code>. The <code>-a</code> matters by Level 3.</p>',
        '<p>A leading <code>-</code> makes programs think it\'s an option. Spaces split one name into several arguments.</p>',
        '<p>Technique: path prefixes (<code>./-</code>), quoting (<code>"..."</code>) or escaping (<code>\\ </code>), and <code>ls -a</code> for dotfiles.</p>',
      ],
    },
    {
      title: 'Levels 4→7: finding the right file',
      target: 'Bandit levels 4–7',
      steps: `<p>Now the file is one of many and you're told its <em>properties</em>: human-readable, a size, an owner and group. Build the search from those properties, don't guess.</p>`,
      hints: [
        '<p>Level 4: the <code>file</code> command reports what data actually is. You can run it on many files at once with a wildcard.</p>',
        '<p>Levels 5–6: <code>find</code> filters by size, owner, group and permissions. Read <code>man find</code> for <code>-size</code>, <code>-user</code>, <code>-group</code>, <code>-executable</code>.</p>',
        '<p>Technique: <code>find</code> with predicates like <code>-size 1033c</code> (c = bytes) and <code>2&gt;/dev/null</code> to hide "Permission denied" noise when searching from <code>/</code>.</p>',
      ],
    },
    {
      title: 'Levels 7→10: filtering text',
      target: 'Bandit levels 7–10',
      steps: `<p>Big files, one needle. You'll need text filters, a line that appears only once, readable strings inside binary data, and a decoding step.</p>`,
      hints: [
        '<p>Every level lists "commands you may need". Each one here is a filter: <code>grep</code>, <code>sort</code>, <code>uniq</code>, <code>strings</code>, <code>base64</code>.</p>',
        '<p>For "the only line that occurs once": <code>uniq</code> only compares <em>adjacent</em> lines, so something must come before it.</p>',
        '<p>Technique: pipelines. <code>sort | uniq -u</code>, <code>strings file | grep =</code>, and <code>base64 -d</code>.</p>',
      ],
    },
    {
      title: 'Permissions drill (local)',
      target: 'any Linux shell: Bandit /tmp, or WSL/Kali once you have it',
      steps: `<p>In a scratch directory (<code>mktemp -d</code> on Bandit gives you one): create a script, try to run it, fix the permission, then set it to owner-only. Predict each <code>ls -l</code> line before you run it.</p>
<pre><code>cd "$(mktemp -d)"
printf '#!/bin/sh\\necho hello\\n' > hi.sh
./hi.sh          # why does this fail?
chmod u+x hi.sh && ./hi.sh
chmod 700 hi.sh && ls -l hi.sh</code></pre>`,
      hints: [
        '<p>Read the error text exactly: it tells you which permission is missing.</p>',
        '<p>Files are created without the execute bit by default (your umask decides the starting permissions).</p>',
        '<p>Technique: <code>chmod u+x</code> (symbolic) vs <code>chmod 700</code> (octal). Both set owner execute; octal also sets everything else.</p>',
      ],
    },
  ],
  quiz: [
    { kind: 'recall', q: 'Translate <code>-rw-r-----</code> to octal and say who can read the file.', a: '<p><code>640</code>. Owner reads/writes, group reads, others nothing.</p>', tags: ['permissions', 'linux'] },
    { kind: 'recall', q: 'Why does <code>cat -file</code> fail, and give two fixes.', a: '<p><code>cat</code> parses <code>-file</code> as options. Fix: <code>cat ./-file</code> or <code>cat -- -file</code> (<code>--</code> ends option parsing).</p>', tags: ['linux'] },
    { kind: 'recall', q: 'What does <code>2&gt;/dev/null</code> do, and why is it nearly always on a <code>find /</code>?', a: '<p>Redirects stderr (fd 2) to the null device. <code>find /</code> prints thousands of "Permission denied" errors for dirs you can\'t read; this hides them so only results remain.</p>', tags: ['linux'] },
    { kind: 'scenario', q: 'You land on a box as a low-privilege user. Name three places or commands you\'d check first, and why.', a: '<p>Examples: <code>sudo -l</code> (what can I run as root?); <code>find / -perm -4000 2&gt;/dev/null</code> (SUID binaries); <code>/etc/passwd</code> and home directories (users, readable keys or history); <code>/var/www</code> or config files in <code>/etc</code> (credentials). Phase 4 builds on exactly this.</p>', tags: ['linux', 'permissions'] },
    { kind: 'recall', q: 'Is Base64 encryption? What\'s the security consequence?', a: '<p>No. It\'s a reversible encoding with no key. Anything "protected" by Base64 (tokens, passwords in configs, Basic Auth headers) is readable by anyone who sees it.</p>', tags: ['encoding'] },
    { kind: 'scenario', q: 'A log file has 50,000 lines. Write a pipeline giving the 5 most frequent values in its 3rd space-separated column.', a: '<pre><code>cut -d\' \' -f3 file | sort | uniq -c | sort -rn | head -5</code></pre><p><code>uniq -c</code> needs sorted input; the second sort orders by count.</p>', tags: ['linux'] },
  ],
  review: [
    { q: 'What does the SUID bit do and why do attackers look for it?', a: '<p>A SUID program runs with its owner\'s privileges. If it\'s owned by root and can be abused to run commands or read files, you get root.</p>', tags: ['permissions', 'linux'] },
  ],
  log: 'Which Bandit level made you stop and think, and what was the concept behind it? How comfortable do you feel in the terminal now (1–5)?',
};

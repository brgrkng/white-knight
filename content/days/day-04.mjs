export default {
  day: 4,
  phase: 0,
  title: 'Targets + rebuild drill',
  minutes: '90–120 min',
  summary: 'Install Docker inside Kali, run Juice Shop and DVWA bound to localhost, bring up Metasploitable on host-only, prove what can and can\'t reach what, and then tear one target down and rebuild it from your own notes.',
  objectives: [
    'Explain images, containers and port publishing, and why the bind address matters',
    'Run Juice Shop and DVWA on 127.0.0.1 only and prove it',
    'Bring up Metasploitable on host-only and confirm it has no internet',
    'Rebuild a target from your own notes without looking anything up',
  ],
  terms: [
    { term: 'Docker image', def: 'A packaged, read-only filesystem plus metadata for running an app (e.g. bkimminich/juice-shop).' },
    { term: 'Container', def: 'A running instance of an image, isolated with Linux namespaces and cgroups. Lighter than a VM: it shares the host kernel.' },
    { term: 'Port publishing', def: 'Mapping a host port to a container port with -p. -p 127.0.0.1:3000:3000 listens on localhost only; -p 3000:3000 listens on every interface.' },
    { term: 'Bind address', def: 'The local IP a server listens on. 127.0.0.1 means only this machine; 0.0.0.0 means every interface.' },
    { term: 'Loopback', def: 'The 127.0.0.0/8 network (usually 127.0.0.1, "localhost") that never leaves the machine.' },
    { term: 'ufw', def: 'Uncomplicated Firewall, a front-end for Linux iptables/nftables. Docker writes its own rules that bypass it.' },
    { term: 'OWASP Juice Shop', def: 'A deliberately insecure modern web shop (Angular + Node.js REST API) with 100+ challenges and a hidden score board.' },
    { term: 'DVWA', def: 'Damn Vulnerable Web Application: a PHP/MySQL app with one page per bug class and adjustable security levels.' },
    { term: 'Metasploitable 2', def: 'A deliberately vulnerable Ubuntu VM full of old, backdoored and misconfigured network services.' },
  ],
  theory: `
<h3>Docker in 5 minutes</h3>
<p>An <strong>image</strong> is a recipe-plus-filesystem; a <strong>container</strong> is that image running. <code>docker run</code> pulls an image if needed and starts a container. Containers share Kali's kernel, so they start in seconds and use little RAM, which is why web targets run as containers while Metasploitable (a whole old OS) is a VM.</p>
<pre><code>docker ps -a              # containers (running and stopped)
docker images             # downloaded images
docker logs -f NAME       # follow a container's output
docker stop NAME; docker rm NAME   # stop and delete (the image stays)
docker exec -it NAME sh   # shell inside a running container</code></pre>

<h3>The bind address is the whole game</h3>
<p><code>-p HOSTPORT:CONTAINERPORT</code> publishes a container port. What people miss is the optional IP in front:</p>
<table>
<tr><th>Flag</th><th>Listens on</th><th>Reachable from</th></tr>
<tr><td><code>-p 127.0.0.1:3000:3000</code></td><td>Kali's loopback</td><td>Only Kali itself</td></tr>
<tr><td><code>-p 3000:3000</code></td><td><code>0.0.0.0</code>: every interface</td><td>Anything that can reach Kali, including the host-only network and potentially NAT port-forwards</td></tr>
</table>
<div class="callout warn"><p><strong>Docker bypasses ufw.</strong> Docker inserts its own iptables rules (the DOCKER chains) that are evaluated before ufw's. A plain <code>-p 3000:3000</code> stays reachable even with <code>ufw deny 3000</code>. The only reliable control is the bind address. This is a real-world misconfiguration too: plenty of "firewalled" production databases were exposed exactly this way.</p></div>

<h3>Your targets</h3>
<table>
<tr><th>Target</th><th>Runs as</th><th>Address</th><th>Login</th></tr>
<tr><td>OWASP Juice Shop</td><td>Docker in Kali</td><td><code>http://127.0.0.1:3000</code></td><td>register any account</td></tr>
<tr><td>DVWA</td><td>Docker in Kali</td><td><code>http://127.0.0.1:4280</code></td><td><code>admin</code> / <code>password</code>, then Create/Reset Database</td></tr>
<tr><td>Metasploitable 2</td><td>VM, host-only only</td><td><code>192.168.56.x</code> (DHCP)</td><td><code>msfadmin</code> / <code>msfadmin</code></td></tr>
</table>
<p>DVWA uses port 4280, not 8080, because Burp Suite (Day 6) listens on 127.0.0.1:8080.</p>

<h3>The reachability matrix</h3>
<p>"Isolated" should be a table of tests you ran, not a feeling:</p>
<table>
<tr><th>From → To</th><th>Expected</th></tr>
<tr><td>Kali → Juice Shop/DVWA (127.0.0.1)</td><td>✅ works</td></tr>
<tr><td>Windows host → Kali:3000</td><td>❌ refused (bound to Kali's loopback)</td></tr>
<tr><td>Kali → Metasploitable (host-only)</td><td>✅ works</td></tr>
<tr><td>Metasploitable → internet</td><td>❌ no route</td></tr>
<tr><td>Phone on your Wi-Fi → 192.168.56.x</td><td>❌ no route</td></tr>
</table>

<h3>The rebuild drill</h3>
<p>You'll rebuild this lab in the Phase 0 project and whenever something breaks. If your notes can't rebuild it, they're not notes yet. Today you'll delete a target and redeploy it using <em>only</em> what you wrote down.</p>
`,
  refs: [
    { title: 'Kali docs: Installing Docker on Kali', url: 'https://www.kali.org/docs/containers/installing-docker-on-kali/', note: 'official' },
    { title: 'Docker docs: Published ports', url: 'https://docs.docker.com/engine/network/port-publishing/', note: 'read the "bind to localhost" part' },
    { title: 'Docker docs: Docker with ufw / iptables', url: 'https://docs.docker.com/engine/network/packet-filtering-firewalls/', note: 'why ufw doesn\'t protect published ports' },
    { title: 'Pwning OWASP Juice Shop (free book)', url: 'https://pwning.owasp-juice.shop/', note: 'the official companion; avoid the solutions appendix' },
    { title: 'Metasploitable 2 exploitability guide', url: 'https://docs.rapid7.com/metasploit/metasploitable-2-exploitability-guide/', note: 'for later: Phase 4. Don\'t read ahead yet' },
  ],
  labs: [
    {
      title: 'Install Docker in Kali',
      target: 'your Kali VM (snapshot first)',
      steps: `<pre><code>sudo apt update
sudo apt install -y docker.io
sudo systemctl enable docker --now
sudo usermod -aG docker $USER     # then log out and back in
docker run --rm hello-world</code></pre>`,
      hints: [
        '<p>"permission denied ... docker.sock" means your group change hasn\'t applied yet. Log out and in (or reboot).</p>',
        '<p>On Kali the package is <code>docker.io</code>, not <code>docker</code> (that\'s an unrelated tray app).</p>',
        '<p>Technique: membership in the <code>docker</code> group is effectively root, because you can mount the host filesystem into a container. Remember this for privilege escalation in Phase 4.</p>',
      ],
    },
    {
      title: 'Run Juice Shop and DVWA on localhost and prove the binding',
      target: 'Docker in Kali',
      steps: `<pre><code>docker run -d --name juice-shop --restart unless-stopped -p 127.0.0.1:3000:3000 bkimminich/juice-shop
docker run -d --name dvwa --restart unless-stopped -p 127.0.0.1:4280:80 vulnerables/web-dvwa
docker ps
ss -tlnp | grep -E ':3000|:4280'</code></pre>
<p>Open both in Kali's Firefox. In DVWA log in, click <em>Create / Reset Database</em>, log in again. Then explain exactly what the <code>ss</code> output proves.</p>`,
      hints: [
        '<p>Look at the "Local Address" column. What IP is in front of the port?</p>',
        '<p>Juice Shop takes 20–60 s to start. <code>docker logs -f juice-shop</code> shows when it\'s listening.</p>',
        '<p>Technique: <code>127.0.0.1:3000</code> in <code>ss</code> = loopback only. If you ever see <code>0.0.0.0:3000</code> or <code>*:3000</code>, stop and fix it.</p>',
      ],
    },
    {
      title: 'Bring up Metasploitable on host-only',
      target: 'the Metasploitable 2 zip from Day 1',
      steps: `<ol><li>Unzip to <code>D:\\VMs\\Metasploitable2</code>.</li>
<li>New VM: type Linux, version Ubuntu (32-bit), 1024 MB RAM, "Use an existing virtual hard disk" → <code>Metasploitable.vmdk</code>.</li>
<li>Network: Adapter 1 = <strong>Host-only Adapter</strong>. No other adapters.</li>
<li>Boot, log in <code>msfadmin</code>/<code>msfadmin</code>, run <code>ifconfig</code> to get its IP.</li>
<li>Snapshot it as <code>clean</code>.</li></ol>`,
      hints: [
        '<p>Metasploitable ships as a VMware disk; VirtualBox reads <code>.vmdk</code> directly. You only create the VM wrapper.</p>',
        '<p>If it gets no IP, check the host-only network\'s DHCP server is enabled, then <code>sudo dhclient eth0</code> inside it.</p>',
        '<p>Technique: one adapter, host-only. Double-check in Settings → Network that adapters 2–4 are disabled.</p>',
      ],
    },
    {
      title: 'Fill in the reachability matrix',
      target: 'Kali, Metasploitable, Windows host',
      steps: `<p>Run each test and record pass/fail with the command you used:</p>
<pre><code># Kali -> Metasploitable
ping -c 2 192.168.56.X
# Metasploitable -> internet (should FAIL)
ping -c 2 8.8.8.8
# Windows host -> Kali's Juice Shop (should FAIL: refused or timeout)
Test-NetConnection 192.168.56.K -Port 3000</code></pre>
<p>If any expected-fail succeeds, stop and fix it before going further.</p>`,
      hints: [
        '<p>Use Kali\'s host-only address for the Windows test, not 127.0.0.1. 127.0.0.1 on Windows is Windows itself.</p>',
        '<p>"Network is unreachable" on Metasploitable is the good answer: no default route at all.</p>',
        '<p>Technique: test the negative cases, not just the positive. Isolation is defined by what fails.</p>',
      ],
    },
    {
      title: 'Rebuild drill',
      target: 'DVWA container',
      steps: `<p>Write your own 5-line rebuild note for DVWA in <code>notes/lab.md</code> (in the repo, public is fine). Then destroy it and rebuild from the note alone:</p>
<pre><code>docker rm -f dvwa</code></pre>
<p>Didn't work first time? Fix the note, not just the container.</p>`,
      hints: [
        '<p>A good note has: the exact run command, the URL, the login, and the one-time setup click.</p>',
        '<p>If you had to look anything up, that thing was missing from the note.</p>',
        '<p>Technique: notes as runbooks. You\'re practising the habit you\'ll use for every report\'s "steps to reproduce".</p>',
      ],
    },
  ],
  quiz: [
    { kind: 'recall', q: 'What is the difference between <code>-p 3000:3000</code> and <code>-p 127.0.0.1:3000:3000</code>?', a: '<p>The first listens on all interfaces (0.0.0.0) and is reachable from any network Kali is on. The second listens on loopback only, so only Kali itself can connect.</p>', tags: ['docker', 'isolation'] },
    { kind: 'scenario', q: 'You ran Juice Shop with <code>-p 3000:3000</code>, then <code>sudo ufw deny 3000</code>. Is it safe now?', a: '<p>No. Docker\'s iptables rules are evaluated before ufw\'s, so the port stays reachable. Recreate the container bound to 127.0.0.1.</p>', tags: ['docker', 'isolation'] },
    { kind: 'recall', q: 'Why is Metasploitable a VM but Juice Shop a container?', a: '<p>Metasploitable is a whole old OS with many network services, and you attack the OS itself. A container shares Kali\'s kernel, and Juice Shop is just one app. Containers are lighter for app targets.</p>', tags: ['docker', 'virtualization'] },
    { kind: 'scenario', q: 'Metasploitable can ping 8.8.8.8. What\'s wrong and how do you fix it?', a: '<p>It has a route out: likely a NAT or bridged adapter is enabled. Power off, set only Adapter 1 = host-only, disable others, boot, retest.</p>', tags: ['isolation'] },
    { kind: 'recall', q: 'Why is being in the <code>docker</code> group equivalent to root?', a: '<p>You can start a container that mounts the host\'s <code>/</code> (e.g. <code>-v /:/host</code>) and run as root inside it, giving full read/write to the host filesystem.</p>', tags: ['docker', 'permissions'] },
  ],
  review: [
    { q: 'What does <code>ss -tlnp</code> show and what do you look for when checking a lab target?', a: '<p>Listening TCP sockets with the owning process. Check the local address: 127.0.0.1 = loopback only; 0.0.0.0 or * = every interface.</p>', tags: ['docker', 'isolation'] },
  ],
  log: 'Paste your reachability matrix results (pass/fail). Did the rebuild drill work from your note on the first try?',
};

export default {
  title: 'Lab setup guide',
  intro: 'Everything needed to rebuild the White Knight lab and course tooling from scratch, without help: host checks, VirtualBox, Kali, Metasploitable, Docker targets, isolation tests, Burp, the course scripts and the reminder notifier, and how to remove it all.',
  sections: [
    {
      id: 'overview',
      title: 'Architecture and budget',
      html: `
<pre><code>Windows 10 host (16 GB)  -- keeps ~5-6 GB
 |-- VirtualBox 7 (native VT-x, no Hyper-V)
 |    |-- Kali VM  (attacker)  4 GB RAM, 2 CPU
 |    |     eth0: NAT              -> internet (updates)
 |    |     eth1: host-only        -> 192.168.56.0/24
 |    |     Docker: juice-shop 127.0.0.1:3000, dvwa 127.0.0.1:4280, (lab-dns 127.0.0.1:5353)
 |    |-- Metasploitable 2 (target) 1 GB RAM
 |          eth0: host-only ONLY   -> 192.168.56.0/24, no internet
 |-- host-only adapter 192.168.56.1</code></pre>
<ul>
<li>Run at most two VMs at once. Kali plus one target is the normal state.</li>
<li>VM files live on <strong>D:\\VMs</strong> (D: is the 2 TB SSD; C: is short on space). Budget about 80 GB.</li>
<li>Rules: targets are host-only only; Docker publishes on <code>127.0.0.1</code> only; never bridged.</li>
</ul>`,
    },
    {
      id: 'host-check',
      title: 'Host checks',
      html: `
<p>Read-only checks in PowerShell:</p>
<pre><code>(Get-CimInstance Win32_Processor).VirtualizationFirmwareEnabled
(Get-CimInstance Win32_ComputerSystem).HypervisorPresent
wsl --status
Get-Command VBoxManage -ErrorAction SilentlyContinue
Get-PSDrive -PSProvider FileSystem</code></pre>
<p>If <code>HypervisorPresent</code> is True, Hyper-V is active (VBS/Memory Integrity, WSL2 or Docker Desktop) and the firmware flag will read False even though VT-x is on. Task Manager → Performance → CPU confirms it. VirtualBox 7 works on top of Hyper-V, but slower (turtle icon). Don't disable security features unless VMs are unusable, and decide that deliberately.</p>
<p>This host (Dec 2026): <code>HypervisorPresent</code> False, VT-x enabled, no WSL, no Docker Desktop, so VirtualBox runs at full speed. Installing WSL2 or Docker Desktop, or turning on Memory Integrity, would switch Hyper-V on. The lab doesn't need any of them (Docker runs inside Kali).</p>`,
    },
    {
      id: 'downloads',
      title: 'Downloads and checksums',
      html: `
<table>
<tr><th>What</th><th>Where</th><th>Size</th></tr>
<tr><td>Kali Linux, prebuilt <strong>VirtualBox</strong> image (<code>kali-linux-YYYY.N-virtualbox-amd64.7z</code>)</td><td><a href="https://www.kali.org/get-kali/#kali-virtual-machines" target="_blank" rel="noopener">kali.org/get-kali → Virtual Machines</a></td><td>~3–4 GB</td></tr>
<tr><td>Metasploitable 2 (<code>metasploitable-linux-2.0.0.zip</code>)</td><td><a href="https://sourceforge.net/projects/metasploitable/files/Metasploitable2/" target="_blank" rel="noopener">SourceForge: Metasploitable2</a> (linked from Rapid7's docs)</td><td>~0.9 GB</td></tr>
</table>
<p>Save to <code>D:\\VMs\\downloads\\</code>, then verify against the SHA256 shown on the download page:</p>
<pre><code>New-Item -ItemType Directory -Force D:\\VMs\\downloads | Out-Null
Get-FileHash D:\\VMs\\downloads\\kali-linux-*-virtualbox-amd64.7z -Algorithm SHA256</code></pre>
<p>Extract the <code>.7z</code> with 7-Zip (<code>winget install 7zip.7zip</code>) (Windows 10 has no built-in <code>.7z</code> support).</p>`,
    },
    {
      id: 'virtualbox',
      title: 'VirtualBox and the host-only network',
      html: `
<ol>
<li>Install: <code>winget install Oracle.VirtualBox</code> (approve UAC). The Extension Pack isn't needed.</li>
<li>File → Preferences → General → Default Machine Folder: <code>D:\\VMs</code>.</li>
<li>File → Tools → Network Manager → Host-only Networks: ensure one exists with <code>192.168.56.1/24</code> and DHCP server enabled (create one if not).</li>
</ol>
<p>CLI equivalent (from <code>C:\\Program Files\\Oracle\\VirtualBox</code>):</p>
<pre><code>.\\VBoxManage list hostonlyifs
.\\VBoxManage list dhcpservers</code></pre>`,
    },
    {
      id: 'kali',
      title: 'Kali VM',
      html: `
<ol>
<li>Machine → Add → select the extracted <code>.vbox</code>.</li>
<li>Settings → System: 4096 MB RAM, 2 CPUs.</li>
<li>Settings → Network: <strong>Adapter 1 = NAT</strong>; <strong>Adapter 2 = Host-only Adapter</strong> (the 192.168.56.0/24 network). Adapters 3–4 off.</li>
<li>Boot, log in <code>kali</code>/<code>kali</code>, run <code>passwd</code> immediately.</li>
<li>Check networking, then update:</li>
</ol>
<pre><code>ip -br a; ip route
ping -c 2 192.168.56.1; ping -c 2 kali.org
sudo apt update &amp;&amp; sudo apt full-upgrade -y
sudo apt install -y docker.io seclists ffuf gobuster ipcalc</code></pre>
<p>Shut down and snapshot as <code>clean-install</code>.</p>`,
    },
    {
      id: 'metasploitable',
      title: 'Metasploitable 2 VM',
      html: `
<ol>
<li>Unzip to <code>D:\\VMs\\Metasploitable2</code>.</li>
<li>New VM → name <code>Metasploitable2</code>, type Linux, version Ubuntu (32-bit), 1024 MB, <em>Use an existing virtual hard disk</em> → <code>Metasploitable.vmdk</code>.</li>
<li>Network: <strong>Adapter 1 = Host-only Adapter</strong>. Nothing else.</li>
<li>Boot, log in <code>msfadmin</code>/<code>msfadmin</code>, <code>ifconfig</code> for the IP. Snapshot as <code>clean</code>.</li>
</ol>
<div class="callout warn"><p>Never give Metasploitable a NAT or bridged adapter, not even "just to update". It has no updates; it's meant to be broken.</p></div>`,
    },
    {
      id: 'docker-targets',
      title: 'Docker targets inside Kali',
      html: `
<pre><code>sudo systemctl enable docker --now
sudo usermod -aG docker $USER      # log out/in afterwards

docker run -d --name juice-shop --restart unless-stopped -p 127.0.0.1:3000:3000 bkimminich/juice-shop
docker run -d --name dvwa       --restart unless-stopped -p 127.0.0.1:4280:80   vulnerables/web-dvwa
docker ps
ss -tlnp | grep -E ':3000|:4280'    # must show 127.0.0.1, never 0.0.0.0 or *</code></pre>
<ul>
<li>Juice Shop: <code>http://127.0.0.1:3000</code>. Register any account.</li>
<li>DVWA: <code>http://127.0.0.1:4280</code>, <code>admin</code>/<code>password</code>, then <em>Create / Reset Database</em>, then log in again.</li>
<li>Reset a target: <code>docker rm -f NAME</code> and re-run its command.</li>
<li>Later phases add crAPI/VAmPI the same way: <strong>always</strong> <code>-p 127.0.0.1:PORT:PORT</code>. For docker-compose files, edit every <code>ports:</code> entry to start with <code>127.0.0.1:</code>.</li>
</ul>
<div class="callout warn"><p>Docker's iptables rules bypass ufw. A plain <code>-p PORT:PORT</code> is reachable from every network Kali touches even with ufw denying it. The bind address is the only control that counts.</p></div>`,
    },
    {
      id: 'isolation',
      title: 'Isolation tests (run after every change)',
      html: `
<table>
<tr><th>Test</th><th>Command</th><th>Expected</th></tr>
<tr><td>Kali → Metasploitable</td><td><code>ping -c 2 192.168.56.M</code></td><td>replies</td></tr>
<tr><td>Metasploitable → internet</td><td><code>ping -c 2 8.8.8.8</code> (on Metasploitable)</td><td>fails ("Network is unreachable")</td></tr>
<tr><td>Docker bindings</td><td><code>ss -tlnp</code> in Kali</td><td>targets on 127.0.0.1 only</td></tr>
<tr><td>Host → Kali web targets</td><td><code>Test-NetConnection 192.168.56.K -Port 3000</code> (Windows)</td><td>fails</td></tr>
<tr><td>Kali host-only exposure</td><td><code>sudo nmap -p- 192.168.56.K</code> from Metasploitable or the host</td><td>no target ports open</td></tr>
<tr><td>No bridged adapters</td><td>VirtualBox → each VM → Network</td><td>NAT/host-only only</td></tr>
</table>`,
    },
    {
      id: 'burp',
      title: 'Burp Suite and the testing browser',
      html: `
<ol>
<li>Burp Community is preinstalled on Kali: <code>burpsuite</code> (or <code>sudo apt install burpsuite</code>). It listens on <code>127.0.0.1:8080</code>.</li>
<li>Easiest: <em>Proxy → Intercept → Open browser</em> (built-in Chromium, already trusts Burp's CA).</li>
<li>Dedicated Firefox profile: <code>firefox -P</code> → new profile <code>burp</code> → Network Settings → manual proxy 127.0.0.1:8080 (also for HTTPS) → visit <code>http://burp</code> → download CA → Settings → Certificates → Import → trust for websites.</li>
<li>Every session: <em>Target → Scope</em> → add the lab target; hide out-of-scope items.</li>
</ol>
<p>Only ever trust Burp's CA in the dedicated profile, never your everyday browser.</p>`,
    },
    {
      id: 'snapshots',
      title: 'Snapshot policy',
      html: `
<ul>
<li><code>clean-install</code> on Kali after first setup; <code>clean</code> on Metasploitable.</li>
<li>New snapshot before: big upgrades, installing new tool stacks, any lab that says "this may break things".</li>
<li>Prune old ones monthly (they consume disk). Snapshots aren't backups; your notes are your real backup.</li>
</ul>`,
    },
    {
      id: 'course-tools',
      title: 'Course repo and commands',
      html: `
<pre><code>git clone https://github.com/brgrkng/white-knight.git D:\\white-knight   # if rebuilding the host
cd D:\\white-knight
.\\course.ps1 status
.\\course.ps1 start 1              # sets in_progress + started date, commits, pushes
.\\course.ps1 start project 0
.\\course.ps1 start oneoff 1
.\\course.ps1 open                 # opens the current lesson
node tools\\build.mjs              # regenerate pages after editing content\\
node tools\\serve.mjs              # preview at http://localhost:8642</code></pre>
<ul>
<li>Finishing a day happens in a Claude Code session, which checks the completion bar and sets <code>done</code>.</li>
<li><code>notes/</code> is public lab notes. <code>private/</code> is git-ignored, for anything about real programs or third-party systems. Check <code>git status</code> before committing notes.</li>
<li>If PowerShell blocks the script: <code>Set-ExecutionPolicy -Scope CurrentUser RemoteSigned</code>, or run <code>powershell -ExecutionPolicy Bypass -File .\\course.ps1 status</code>.</li>
</ul>`,
    },
    {
      id: 'notifier',
      title: 'Reminder notifier (install, test, uninstall)',
      html: `
<p>A scheduled task runs <code>scripts\\notify.ps1</code> (Windows PowerShell 5.1) every 2 hours between 09:00 and 23:00. If anything is in progress it shows one toast naming it and how long it's been open; clicking opens the page on the live site. Nothing in progress: no toast. Errors go to <code>scripts\\notify.log</code>.</p>
<p><strong>Requirements:</strong> the BurntToast module (<code>Install-Module BurntToast -Scope CurrentUser</code>). Without it, the script falls back to the built-in Windows toast API.</p>
<p><strong>Install</strong> (no admin needed; reads the window from <code>progress.json → notify</code>):</p>
<pre><code>powershell -ExecutionPolicy Bypass -File D:\\white-knight\\scripts\\install-notifier.ps1</code></pre>
<p><strong>Test:</strong></p>
<pre><code>powershell -ExecutionPolicy Bypass -File D:\\white-knight\\scripts\\notify.ps1 -Force    # ignores the time window
Start-ScheduledTask -TaskName 'White Knight reminders'                              # runs the real task
Get-ScheduledTaskInfo -TaskName 'White Knight reminders'                            # LastTaskResult 0 = ok</code></pre>
<p><strong>Change the window:</strong> edit <code>notify.startHour</code>, <code>endHour</code>, <code>everyHours</code> in <code>progress.json</code>, then re-run the installer.</p>
<p><strong>Uninstall:</strong></p>
<pre><code>powershell -ExecutionPolicy Bypass -File D:\\white-knight\\scripts\\uninstall-notifier.ps1
# or manually:
Unregister-ScheduledTask -TaskName 'White Knight reminders' -Confirm:$false
# optional: remove the toast module and the log
Uninstall-Module BurntToast
Remove-Item D:\\white-knight\\scripts\\notify.log -ErrorAction SilentlyContinue</code></pre>`,
    },
    {
      id: 'troubleshooting',
      title: 'Troubleshooting',
      html: `
<table>
<tr><th>Symptom</th><th>Check</th></tr>
<tr><td>VMs very slow, turtle icon</td><td>Something switched Hyper-V on (WSL2, Docker Desktop, Memory Integrity): check <code>HypervisorPresent</code>. If you need it on, reduce to one VM, give Kali 2 CPUs. Disabling Memory Integrity is a security trade-off: decide deliberately.</td></tr>
<tr><td>Kali has no internet</td><td><code>ip route</code>: default route must be via eth0 (NAT). Adapter 1 must be NAT.</td></tr>
<tr><td>VM gets no 192.168.56.x address</td><td>Host-only DHCP server enabled? <code>sudo dhclient eth1</code> (Kali) / <code>eth0</code> (Metasploitable).</td></tr>
<tr><td><code>docker: permission denied</code></td><td>Log out/in after <code>usermod -aG docker</code>.</td></tr>
<tr><td>Juice Shop not loading</td><td><code>docker logs juice-shop</code>; it needs ~30 s after start.</td></tr>
<tr><td>DVWA errors about the database</td><td>Click <em>Create / Reset Database</em> on <code>/setup.php</code>.</td></tr>
<tr><td>Site shows "progress unavailable" locally</td><td>Don't open HTML via file://. Use <code>node tools\\serve.mjs</code>.</td></tr>
<tr><td>No toasts</td><td>Something must be <code>in_progress</code>, time must be inside the window, Focus Assist/Do Not Disturb off; check <code>scripts\\notify.log</code>.</td></tr>
</table>`,
    },
    {
      id: 'teardown',
      title: 'Full teardown',
      html: `
<ol>
<li>Uninstall the notifier (section above).</li>
<li>In Kali: <code>docker rm -f juice-shop dvwa lab-dns</code>; <code>docker system prune -a</code>.</li>
<li>VirtualBox: right-click each VM → Remove → Delete all files.</li>
<li>Remove the host-only network in Network Manager; uninstall VirtualBox (<code>winget uninstall Oracle.VirtualBox</code>).</li>
<li>Delete <code>D:\\VMs</code>.</li>
</ol>`,
    },
  ],
};

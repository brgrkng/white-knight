export default {
  day: 3,
  phase: 0,
  title: 'Build the lab (Kali, host-only network, snapshots)',
  minutes: '90–120 min',
  summary: 'Install a hypervisor, create an isolated host-only network, import the Kali attacker VM with the right adapters, and take your first snapshot. Then prove the isolation actually works.',
  objectives: [
    'Explain NAT, bridged, host-only and internal network modes and which one each lab machine gets',
    'Import and boot Kali with NAT + host-only adapters',
    'Verify addressing and routes from inside the VM',
    'Use snapshots as an undo button',
  ],
  terms: [
    { term: 'Virtual machine (VM)', def: 'A complete computer emulated in software, with its own virtual CPU, RAM, disk and network cards.' },
    { term: 'Host / guest', def: 'The host is your real Windows machine; a guest is an OS running inside a VM.' },
    { term: 'NAT adapter', def: 'VM network mode where the guest reaches out to the internet through the host, but nothing outside can initiate connections in. Used on Kali for updates.' },
    { term: 'Bridged adapter', def: 'Puts the VM directly on your physical LAN as if it were another device. Never use it for vulnerable machines.' },
    { term: 'Host-only network', def: 'A private virtual network shared by the host and VMs only, with no route to the LAN or internet. Default in VirtualBox: 192.168.56.0/24.' },
    { term: 'Internal network', def: 'A virtual network between VMs only; even the host isn\'t on it.' },
    { term: 'Snapshot', def: 'A saved point-in-time state of a VM you can roll back to. Take one before every risky change.' },
    { term: 'Guest Additions', def: 'VirtualBox drivers inside the guest for screen resizing, clipboard and shared folders. Kali\'s prebuilt image includes them.' },
    { term: 'Kali Linux', def: 'A Debian-based distribution packaged with security tools. Your attacker machine.' },
    { term: 'DHCP', def: 'Dynamic Host Configuration Protocol: hands out IP addresses automatically on a network.' },
  ],
  theory: `
<h3>Why a lab, and why isolation</h3>
<p>You're about to run software that is <em>designed</em> to be broken: Metasploitable has backdoored services, Juice Shop and DVWA accept injected commands. Put one on your home network and anything else on that network (or anyone on a shared Wi-Fi) can break it too, and then use it as a foothold. Isolation means vulnerable machines can talk to your attacker box and nothing else.</p>

<h3>Virtual network modes</h3>
<table>
<tr><th>Mode</th><th>Guest can reach</th><th>Can reach guest</th><th>Use for</th></tr>
<tr><td>NAT</td><td>Internet (via host)</td><td>Nothing (without port forwards)</td><td>Kali adapter 1, for <code>apt update</code></td></tr>
<tr><td>Bridged</td><td>Your whole LAN + internet</td><td>Anything on your LAN</td><td><strong>Never</strong> for this lab</td></tr>
<tr><td>Host-only</td><td>Host + other VMs on that network</td><td>Host + those VMs</td><td>Kali adapter 2; targets' only adapter</td></tr>
<tr><td>Internal</td><td>Other VMs on that network</td><td>Those VMs</td><td>Alternative if you want even the host excluded</td></tr>
</table>
<p>The lab design:</p>
<pre><code>             Internet
                 ^
                 | NAT (outbound only)
   +-------------+--------------+
   |  Kali VM  (attacker)       |   Docker targets inside Kali,
   |  eth0: NAT                 |   published on 127.0.0.1 only
   |  eth1: host-only .56.x     |
   +-------------+--------------+
                 | host-only 192.168.56.0/24   (Windows host is .56.1)
   +-------------+--------------+
   |  Metasploitable  (target)  |   host-only ONLY: no NAT, no internet
   +----------------------------+</code></pre>
<p>Kali has NAT so it can update, which makes it the one machine with a foot in both worlds. That's fine because it isn't the vulnerable one. Targets get <strong>host-only only</strong>: even if compromised, they have no route out.</p>

<h3>Hypervisor choice on your machine</h3>
<p>VirtualBox 7 (free, open source) is the default here. On your PC no hypervisor is running (Day 1: <code>HypervisorPresent</code> False, VT-x enabled), so VirtualBox gets VT-x directly and runs at full speed. Keep it that way: installing WSL2 or Docker Desktop, or turning on Memory Integrity, starts Hyper-V and VirtualBox drops to the slower Windows Hypervisor Platform path (a "turtle" icon in the VM status bar). The lab doesn't need any of them.</p>
<p>Put VM files on <strong>D:</strong>, the 2 TB SSD (C: has under 20 GB free). In VirtualBox: <em>File → Preferences → General → Default Machine Folder</em> → <code>D:\\VMs</code>.</p>

<h3>Snapshots</h3>
<p>A snapshot freezes disk (and optionally RAM) state. Take one named <code>clean-install</code> right after setup, then before every risky change: big updates, new tools, anything a lab tells you to break. Restoring takes seconds and is far cheaper than a reinstall. Snapshots are not backups, though: they live on the same disk.</p>

<h3>Proving isolation</h3>
<p>Isolation you haven't tested is a guess. From Kali you should see two interfaces: <code>eth0</code> on a 10.0.2.x NAT address with the default route, and <code>eth1</code> on 192.168.56.x. Tomorrow, once Metasploitable exists, you'll prove it can reach Kali but not the internet or your LAN.</p>
`,
  refs: [
    { title: 'Kali: VirtualBox guest import', url: 'https://www.kali.org/docs/virtualization/import-premade-virtualbox/', note: 'official steps for the prebuilt image' },
    { title: 'VirtualBox manual: Virtual networking', url: 'https://www.virtualbox.org/manual/topics/networkingdetails.html', note: 'every network mode in detail' },
    { title: 'White Knight lab setup guide', url: '../setup.html', note: 'the exact click-path you\'ll rebuild from' },
  ],
  labs: [
    {
      title: 'Install VirtualBox and set the VM folder',
      target: 'your Windows host',
      steps: `<p>VirtualBox 7 was installed during setup (<code>winget install Oracle.VirtualBox</code>) with the default machine folder set to <code>D:\\VMs</code>. Confirm both: <code>&amp; "C:\\Program Files\\Oracle\\VirtualBox\\VBoxManage.exe" --version</code> and <em>File → Preferences → General</em>. Skip the Extension Pack: you don't need it and it has a separate licence.</p>`,
      hints: [
        '<p>Preferences live under File in the VirtualBox Manager.</p>',
        '<p>If the install warns about network interfaces resetting briefly, that\'s expected. It\'s adding the host-only adapter driver.</p>',
        '<p>Technique: keep VMs on the drive with space. A Kali disk grows to 20–80 GB.</p>',
      ],
    },
    {
      title: 'Create the host-only network',
      target: 'VirtualBox Network Manager',
      steps: `<p><em>File → Tools → Network Manager → Host-only Networks</em>. Make sure one exists with IPv4 <code>192.168.56.1/24</code> and DHCP enabled. Then in PowerShell find the host side of it:</p>
<pre><code>Get-NetIPAddress -AddressFamily IPv4 | Where-Object IPAddress -like '192.168.56.*'</code></pre>`,
      hints: [
        '<p>VirtualBox may already have created one during install. Check before making a second.</p>',
        '<p>The DHCP server tab shows the address range VMs will get (often .100 to .254, or .101 upward).</p>',
        '<p>Technique: the host gets .1 on this network, which is why the host can reach targets but your other LAN devices can\'t. There\'s no router between them.</p>',
      ],
    },
    {
      title: 'Import Kali with two adapters',
      target: 'the Kali VirtualBox image from Day 1\'s download',
      steps: `<ol><li>Verify the download hash: <code>Get-FileHash D:\\VMs\\downloads\\kali-*.7z -Algorithm SHA256</code> and compare with kali.org.</li>
<li>Extract it (7-Zip: right-click → 7-Zip → Extract to…) and add the <code>.vbox</code> file (<em>Machine → Add</em>).</li>
<li>Settings: RAM 4096 MB, 2 CPUs. Network: <strong>Adapter 1 = NAT</strong>, <strong>Adapter 2 = Host-only Adapter</strong> (the network from the previous task).</li>
<li>Boot, log in (default <code>kali</code>/<code>kali</code>), and immediately run <code>passwd</code>.</li></ol>`,
      hints: [
        '<p>Check both adapters are ticked "Enable Network Adapter". Adapter 2 is off by default.</p>',
        '<p>If the VM won\'t start with a VT-x/AMD-V error, revisit Day 1. If Hyper-V got switched on since, VirtualBox should still start, just slowly.</p>',
        '<p>Technique: NAT on adapter 1 gives the default route for updates; host-only on adapter 2 is the lab network.</p>',
      ],
    },
    {
      title: 'Verify networking from inside Kali, update, snapshot',
      target: 'your Kali VM',
      steps: `<pre><code>ip -br a          # which interfaces, which addresses?
ip route          # where does the default route go?
ping -c 3 192.168.56.1     # the Windows host on host-only
ping -c 3 kali.org         # internet via NAT
sudo apt update && sudo apt full-upgrade -y</code></pre>
<p>Write down Kali's host-only address. Shut down and take a snapshot named <code>clean-install</code>.</p>`,
      hints: [
        '<p>If eth1 has no address, the host-only DHCP server may be off. Run <code>sudo dhclient eth1</code> or check the Network Manager.</p>',
        '<p>The default route should point out of eth0 (NAT). If it goes via eth1, the internet won\'t work.</p>',
        '<p>Technique: <code>ip -br a</code> + <code>ip route</code> is the two-command health check you\'ll repeat whenever networking looks odd. If the Windows host doesn\'t answer pings, it\'s Windows Firewall blocking ICMP, which is normal.</p>',
      ],
    },
  ],
  quiz: [
    { kind: 'recall', q: 'Why does Metasploitable get host-only only, while Kali gets NAT + host-only?', a: '<p>Metasploitable is the vulnerable machine: if compromised it must have no route out (no internet, no LAN). Kali needs updates and tools, and isn\'t intentionally vulnerable.</p>', tags: ['isolation', 'virtualization'] },
    { kind: 'recall', q: 'What would go wrong if Metasploitable were bridged to your Wi-Fi?', a: '<p>It would appear as a device on your LAN. Anyone on the network (or malware on another device) could exploit its backdoors and pivot from it to your other devices.</p>', tags: ['isolation'] },
    { kind: 'scenario', q: '<code>ip route</code> in Kali shows the default route via eth1 (host-only) and apt fails. What\'s happening and what do you check?', a: '<p>Traffic for the internet is sent to the host-only network, which has no gateway out. Check adapter order (NAT should be adapter 1/eth0) and that the NAT adapter is enabled and has a 10.0.2.x address.</p>', tags: ['virtualization'] },
    { kind: 'recall', q: 'Your Windows host is on the host-only network at .56.1. Is that a hole in isolation?', a: '<p>No, it\'s by design: the host is the trusted boundary and needs it to manage VMs. Other LAN devices still can\'t reach 192.168.56.x because nothing routes to it. Keep Windows Firewall on.</p>', tags: ['isolation'] },
    { kind: 'recall', q: 'What\'s a snapshot good for, and what isn\'t it?', a: '<p>A fast rollback point before risky changes. It isn\'t a backup: it lives on the same disk and dies with it.</p>', tags: ['virtualization'] },
  ],
  review: [
    { q: 'Name the four VirtualBox network modes and the one you must never use for a vulnerable VM.', a: '<p>NAT, bridged, host-only, internal. Never bridged.</p>', tags: ['isolation'] },
  ],
  log: 'What does your lab look like now (adapters, IPs)? Anything that didn\'t work first time and how you fixed it?',
};

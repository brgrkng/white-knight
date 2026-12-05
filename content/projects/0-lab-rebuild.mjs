export default {
  slug: '0-lab-rebuild',
  phase: 0,
  kind: 'project',
  title: 'Phase 0 project: rebuild, scan, capture',
  time: '3–5 hours',
  summary: 'Prove the lab is yours: rebuild it from your own guide, enumerate Metasploitable, label real packets in Wireshark, and compare the network view with Burp\'s HTTP view.',
  brief: `
<p>Phase 0 gave you a lab, Linux basics, networking and HTTP. This project checks all of it together, with no step-by-step instructions.</p>
<ol>
<li><strong>Rebuild.</strong> Using only <em>your</em> notes (<code>notes/lab.md</code>) plus the site's setup guide as a fallback, rebuild at least one VM target and both Docker targets from scratch (restore Kali to <code>clean-install</code> or start fresh). Note every place your notes failed you, and fix them.</li>
<li><strong>Verify isolation.</strong> Re-run the reachability matrix from Day 4 and paste the results.</li>
<li><strong>Enumerate Metasploitable.</strong> Full TCP scan plus version detection. For every open port: service, version, and one sentence on what you think it is or does. No exploitation.</li>
<li><strong>Wireshark: handshake + DNS.</strong> In Kali, capture a TCP three-way handshake (e.g. to Metasploitable's port 80) and a DNS lookup. Label each packet: who sent it, flags or record type, and what it means.</li>
<li><strong>Wireshark vs Burp.</strong> Capture one HTTP exchange with Juice Shop or DVWA in <em>both</em> Wireshark (listen on <code>lo</code>) and Burp. Explain in a paragraph what each view shows that the other doesn't.</li>
<li><strong>Lab README.</strong> One page in <code>notes/lab-README.md</code>: architecture diagram (ASCII is fine), machines and adapters, addresses, how to start/stop everything, isolation checks, snapshot policy.</li>
</ol>
<div class="callout"><p>Wireshark is preinstalled on Kali. Run it with <code>sudo wireshark</code> or add yourself to the <code>wireshark</code> group. Useful display filters: <code>tcp.flags.syn==1</code>, <code>dns</code>, <code>http</code>, <code>ip.addr==192.168.56.M</code>.</p></div>`,
  skills: [
    { from: 'Day 1', items: ['scope and authorization discipline', 'machine/hypervisor awareness'] },
    { from: 'Day 2', items: ['Linux navigation, permissions, pipes', 'package management'] },
    { from: 'Days 3–4', items: ['VM networking modes', 'Docker bind addresses', 'reachability testing', 'rebuild from notes'] },
    { from: 'Day 5', items: ['TCP handshake', 'ports and services', 'DNS records', 'nmap -sS/-sV/-p-'] },
    { from: 'Day 6', items: ['HTTP anatomy', 'Burp proxy and history'] },
  ],
  deliverables: [
    'Rebuilt at least one VM target and both Docker targets from your own notes; notes updated where they failed',
    'Reachability matrix re-run with all expected passes and fails (output pasted in notes)',
    'Metasploitable service table: port, service, version, one-line explanation for every open TCP port',
    'Wireshark: TCP handshake packets labelled (SYN, SYN-ACK, ACK with seq/ack explained)',
    'Wireshark: DNS query and response labelled (record type, resolver, answer)',
    'Paragraph comparing the Wireshark and Burp views of the same HTTP exchange',
    '<code>notes/lab-README.md</code> written (architecture, adapters, addresses, start/stop, isolation checks, snapshots)',
  ],
  hints: [
    {
      title: 'Wireshark shows nothing for my local HTTP request',
      hints: [
        '<p>Juice Shop and DVWA are on 127.0.0.1, so the traffic never touches eth0/eth1.</p>',
        '<p>Capture on the loopback interface <code>lo</code>.</p>',
        '<p>Technique: pick the interface the traffic actually crosses. For Metasploitable traffic that\'s eth1 (host-only).</p>',
      ],
    },
    {
      title: 'Burp vs Wireshark: what am I supposed to notice?',
      hints: [
        '<p>Think about layers: what does each tool show below HTTP?</p>',
        '<p>Wireshark shows TCP segments, handshakes, retransmits, timing and all protocols. Burp shows only HTTP, but lets you edit and replay it, and decrypts TLS.</p>',
        '<p>Technique: Wireshark is a layer 2–7 observer; Burp is a layer 7 participant (man-in-the-middle).</p>',
      ],
    },
  ],
};

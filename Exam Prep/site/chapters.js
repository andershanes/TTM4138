/* TTM4138 study site – syllabus chapters.
   Add a chapter: push an object to TTM.chapters. Source tags inside html:
   <i class=sc>…</i> course material, <i class=so>…</i> official 2025 solution, <i class=sm>…</i> own analysis / supplementary. */
window.TTM = window.TTM || {};
TTM.topics = [
  {id:'radio', name:'Radio & physical layer', w:5},
  {id:'sec', name:'Security notions & attacks', w:6},
  {id:'crypto', name:'Crypto toolbox', w:6},
  {id:'dh', name:'Diffie–Hellman & groups', w:7},
  {id:'auth', name:'Entity authentication & ZK', w:6},
  {id:'wifi', name:'802.11, 802.1X & EAP', w:6},
  {id:'hs', name:'4-way handshake', w:10},
  {id:'fsm', name:'Finite state machines', w:10},
  {id:'sae', name:'SAE / Dragonfly', w:10},
  {id:'mobile', name:'Mobile AKA & SUCI', w:7},
  {id:'imsi', name:'IMSI catchers & privacy', w:5},
  {id:'signal', name:'Essay: Signal ratchet', w:4},
  {id:'osnma', name:'Essay: Galileo OSNMA', w:4},
  {id:'lab', name:'Lab project', w:4}
];
TTM.exam = {date:'2026-12-21T09:00:00', length:'4 hours, written', aids:'Calculator + 10 handwritten A4 sheets (20 pages)',
  parts:[{p:'I',name:'Miscellaneous',w:35,n:7,min:80},{p:'II',name:'Known protocol (lab)',w:40,n:4,min:95},{p:'III',name:'Protocol variation',w:25,n:6,min:60}]};

TTM.chapters = [
/* ---------------------------------------------------------------- */
{id:'radio', topic:'radio', title:'Radio physics, decibels and jamming',
 lead:'Why a wireless network has no walls: power spreads as 1/d², and the attacker chooses the antenna.',
 simple:'Radio waves spread out like ripples. The further away, the weaker – a quarter of the power each time you double the distance. Decibels are just a way to write big multiplications as small additions. Because anyone with a good antenna can listen from far away, wireless security can never rely on "being inside the building".',
 sections:[
 {id:'hist', t:'Where it starts: Maskelyne 1903', h:`<p>At Marconi's demonstration of "secure, tuned" wireless telegraphy at the Royal Institution, Nevil Maskelyne (hired by a cable company) injected the word "Rats" and a mocking poem in Morse. Earlier he had built a mast in Cornwall and <b>eavesdropped</b> on Marconi's traffic. <i class=sc>L1</i></p><p>The two basic threats of every wireless system are already there: <b>passive interception</b> by anyone with an antenna, and <b>active injection</b> that looks exactly like legitimate traffic.</p>`},
 {id:'db', t:'Decibels: dB, dBm, dBi, EIRP', h:`<p>A decibel is a ratio on a log scale: <code>dB = 10·log10(P1/P2)</code>. Multiplying powers becomes adding decibels.</p>
 <table><tr><th>Change</th><th>Factor</th></tr><tr><td>+3 dB</td><td>×2</td></tr><tr><td>+6 dB</td><td>×4</td></tr><tr><td>+10 dB</td><td>×10</td></tr><tr><td>+20 dB</td><td>×100</td></tr><tr><td>−3 dB</td><td>½</td></tr></table>
 <p><b>dBm</b> is absolute, relative to 1 mW: 0 dBm = 1 mW, 20 dBm = 100 mW, 30 dBm = 1 W, −90 dBm = 1 pW. <b>dBi</b> is antenna gain relative to an isotropic antenna. <b>EIRP</b> = transmit power + antenna gain, which regulators limit (Wi-Fi 2.4 GHz in Europe: 20 dBm).</p>
 <p>Link budget: <code>Pr[dBm] = Pt + Gt + Gr − FSPL − other losses</code>.</p>
 <table><tr><th>Device</th><th>Typical power</th></tr><tr><td>Macro base station</td><td>40–46 dBm (10–40 W)</td></tr><tr><td>Smartphone</td><td>≤ 23 dBm (200 mW)</td></tr><tr><td>Wi-Fi AP / laptop</td><td>≤ 20 dBm EIRP</td></tr><tr><td>Received Wi-Fi</td><td>−30 (close) … −90 dBm (edge)</td></tr><tr><td>Noise floor, 20 MHz</td><td>≈ −101 dBm</td></tr></table>`},
 {id:'fspl', t:'Free-space path loss', h:`<p>A transmitter's power spreads over a sphere of area 4πd², so power density falls as <b>1/d²</b> (the inverse-square law). Friis: <code>Pr = Pt·Gt·Gr·(λ/4πd)²</code>.</p>
 <div class=formula>FSPL[dB] = 20·log10(d) + 20·log10(f) − 147.55 &nbsp; (d in m, f in Hz)</div>
 <p>At 2.4 GHz the loss at 1 m is ≈ 40 dB (≈ 46 dB at 5 GHz). Doubling the distance adds 6 dB of loss; ten times the distance adds 20 dB.</p>
 <div class=official><b>2025 Q1.</b> "FSPL is −6 dB per doubling of distance" follows from the inverse-square law: P ∝ 1/d², doubling d gives ¼ of the power, and 10·log10(¼) = −6 dB. <i class=so>2025 solution: inverse-square law</i></div>
 <p><b>Antenna gain stretches range:</b> G dB more gain multiplies range by 10^(G/20). A 24 dBi directional antenna gives 10^1.2 ≈ 16× range: a signal readable at 50 m becomes readable at 800 m.</p>
 <img src="img/fspl.png" alt="Path loss versus distance at 2.4 and 5 GHz" loading=lazy>
 <div class=warn>The network "perimeter" is decided by the attacker's antenna, not your walls.</div>`},
 {id:'mod', t:'Modulation, baud and bit rate', h:`<p>A symbol from a constellation of M points carries log2 M bits: BPSK 1, QPSK 2, 16-QAM 4, 64-QAM 6, 256-QAM 8, 1024-QAM 10. Baud rate = symbols per second. <code>Bit rate = baud × log2 M × code rate</code>.</p>
 <p>Denser constellations need a higher signal-to-noise ratio, so the rate drops with distance.</p>
 <div class=formula>802.11a/g 54 Mbit/s = 48 data subcarriers × 6 bit × ¾ / 4 µs</div>
 <img src="img/constellations.png" alt="QAM constellations" loading=lazy>`},
 {id:'ss', t:'DSSS, FHSS and OFDM', h:`<table><tr><th>Technique</th><th>How</th><th>Property</th></tr>
 <tr><td>DSSS (802.11b)</td><td>Each bit × 11-chip Barker code</td><td>Processing gain ≈ 10.4 dB, robust against narrowband interference, slow</td></tr>
 <tr><td>FHSS (Bluetooth)</td><td>79 × 1 MHz channels, 1600 hops/s</td><td>A jammer without the hop pattern hits only some hops</td></tr>
 <tr><td>OFDM (a/g/n/ac/ax, 4G, 5G)</td><td>Many orthogonal narrow subcarriers (802.11a/g: 64 × 312.5 kHz)</td><td>Fast, handles multipath, fragile when many subcarriers are hit</td></tr></table>
 <img src="img/ofdm_subcarriers.png" alt="Orthogonal OFDM subcarriers" loading=lazy>`},
 {id:'jam', t:'Jamming (Lab S10)', h:`<p>In the lab, a USRP B210 transmitted ≈15 MHz of noise inside a 20 MHz Wi-Fi channel while two boards ran a UDP echo test. <i class=sc>Lab S10</i></p>
 <ul><li><b>OFDM</b>: much higher throughput when clean, but <b>collapses abruptly</b> once many subcarriers are corrupted.</li><li><b>DSSS</b>: slow, but <b>degrades gracefully</b>.</li></ul>
 <p>Jamming is an availability attack. No cryptography can stop it.</p><img src="img/jamming_ofdm_dsss.png" alt="Throughput under jamming" loading=lazy>`},
 {id:'chan', t:'Channels, scanning and handover', h:`<p>2.4 GHz channels are 5 MHz apart but 20 MHz wide, so only <b>1, 6, 11</b> do not overlap (Europe: 1, 5, 9, 13).</p>
 <img src="img/wifi_channels.png" alt="Overlapping 2.4 GHz channels" loading=lazy>
 <div class=official><b>2025 Q3.</b> The AP is configured to one channel and beacons only there; the station doesn't know which, so it must <b>scan all channels</b>, passively (listen for beacons) or actively (probe requests, which leak privacy). <i class=so>2025 solution</i></div>
 <div class=official><b>2025 Q2.</b> In mobile networks the UE measures and reports signal strength, and the <b>network</b> decides and initiates handover. In Wi-Fi, the <b>station</b> decides itself. <i class=so>2025 solution</i></div>
 <p>RSSI (Received Signal Strength Indicator) is the receiver's measure, usually in dBm. In idle mode a phone selects cells itself (C1/C2 criteria, see IMSI catchers).</p>`}
 ],
 summary:['Power ∝ 1/d²: −6 dB per doubling, −20 dB per decade.','Antenna gain G dB ⇒ range × 10^(G/20).','Bit rate = baud × log2 M × code rate.','OFDM fast but collapses under jamming; DSSS slow but graceful.','Mobile: network decides handover. Wi-Fi: station decides.'],
 pitfalls:['dB is a ratio; dBm is an absolute power. Never add two dBm values.','"Out of range" for your laptop is not out of range for an attacker with 24 dBi.'],
 mnemonic:'"3-6-10-20": ×2, ×4, ×10, ×100.',
 links:['sec','imsi']},
/* ---------------------------------------------------------------- */
{id:'sec', topic:'sec', title:'Security notions, attacks and adversaries',
 lead:'The vocabulary every answer is built from: services, attacks and who the attacker is.',
 simple:'Before analysing a protocol you need words for what can go wrong. Is the message secret? Unchanged? From the right person? Sent just now, or replayed from yesterday? And is the attacker only listening, or also sending?',
 sections:[
 {id:'special', t:'What is special about wireless (L2 s15)', h:`<p>In theory, wireless has the same threat model as wired. In practice: <i class=sc>L2 s15</i></p><ol>
 <li><b>Geographically blurred perimeter</b>: a broadcast medium whose range is set by the attacker's antenna.</li>
 <li><b>Non-invasive tap</b>: listening needs no access and is undetectable.</li><li><b>Anonymous reception</b>: the receiver can't be identified.</li>
 <li><b>Many-to-one</b>: one AP or base station serves many users (virtual ports).</li><li><b>Dynamic participation</b>: mobility, roaming, handover.</li>
 <li><b>Easy MitM</b>: transmit louder than the real AP.</li><li><b>Jamming</b>: physical DoS with no crypto defence.</li></ol>
 <div class=card><b>Wiretap vs eavesdrop.</b> A wiretap is a physical attachment to a cable: invasive, it needs access and leaves traces (the US submarine <i>Parche</i> tapping a Soviet cable in 1979). Eavesdropping is passive radio reception with an antenna: non-invasive, undetectable, from a distance.</div>`},
 {id:'services', t:'Security services', h:`<table><tr><th>Service</th><th>Meaning</th></tr>
 <tr><td>Confidentiality</td><td>Content not disclosed to unauthorised parties</td></tr><tr><td>Integrity</td><td>Unauthorised modification is detected</td></tr>
 <tr><td>Message authentication</td><td>Who produced the message (says nothing about <i>when</i>)</td></tr>
 <tr><td>Entity authentication</td><td>The peer is present and participating <b>now</b> (liveness, needs a fresh challenge)</td></tr>
 <tr><td>Availability</td><td>Usable when needed</td></tr><tr><td>Authorisation</td><td>What an authenticated entity may do</td></tr>
 <tr><td>Non-repudiation</td><td>Sender can't deny. Needs signatures: with a shared key, either side could have made the tag</td></tr>
 <tr><td>Privacy (mobile)</td><td>An observer can't identify, link or locate a subscriber</td></tr></table>
 <p><b>Fiat–Shamir's three strengths</b> <i class=sc>L8 s4</i>:<br>(1) <b>authentication</b>: Peggy proves to Vic that she is Peggy;<br>(2) <b>identification</b>: in addition, Vic can't then convince Charles that he is Peggy;<br>(3) <b>signature</b>: in addition, Vic can't even convince himself he could have produced the proof.</p>`},
 {id:'attacks', t:'Attack vocabulary', h:`<table><tr><th>Attack</th><th>Meaning</th><th>Defence</th></tr>
 <tr><td>Replay</td><td>Resend an old valid message</td><td>Freshness: nonce, counter, time</td></tr>
 <tr><td>Preplay</td><td>Obtain the answer to a <i>predictable</i> challenge in advance</td><td>Unpredictable random challenges</td></tr>
 <tr><td>Reflection</td><td>Send a party's own message back to it</td><td>Identities, direction or message number inside the protected data</td></tr>
 <tr><td>MitM</td><td>Relay and modify between two parties</td><td>Authenticated key exchange</td></tr>
 <tr><td>Downgrade</td><td>Force a weaker version, cipher, group or generation</td><td>Authenticate the negotiation</td></tr>
 <tr><td>Spoofing</td><td>Impersonate an address, AP, base station or satellite</td><td>Authentication</td></tr>
 <tr><td>Meaconing</td><td>Record and rebroadcast navigation signals</td><td>Timing checks, signal authentication</td></tr>
 <tr><td>Relay</td><td>Forward a challenge to the real holder elsewhere</td><td>Distance bounding (crypto alone can't)</td></tr>
 <tr><td>Jamming / DoS</td><td>Deny service</td><td>PMF, anti-clogging tokens; jamming has no crypto fix</td></tr></table>`},
 {id:'adv', t:'Adversary models', h:`<ul><li><b>Dolev–Yao: "Malice is the network"</b> <i class=sc>L4 s19</i>. She reads, blocks, modifies, injects and replays every message, but cannot break the cryptographic primitives.</li>
 <li><b>Passive vs active</b>; <b>outsider vs insider</b> (an insider holds legitimate credentials, e.g. another user of the same WPA2-Personal network).</li>
 <li><b>Online</b> dictionary attack: each guess is a real protocol run. It is slow, visible and can be rate-limited. <b>Offline</b>: record once, then test guesses at full speed, invisibly.</li>
 <li><b>Games</b>: security is defined as a game between challenger and adversary. A proof covers only the modelled game.</li></ul>
 <div class=warn><b>The course's big lesson:</b> a proof covers only what its model includes. Each of these attacks broke the system outside the proved model:<br>• KRACK (key installation);<br>• Dragonblood (password encoding, timing, downgrade);<br>• the Signal attacks (stored state);<br>• OSNMA (the clock).</div>`}
 ],
 summary:['Message authentication ≠ entity authentication (liveness needs freshness).','Replay / preplay / reflection have different fixes: nonces, unpredictability, identities.','Malice is the network, but cannot break primitives.','Offline guessing is the real danger for password protocols.'],
 pitfalls:['A valid MAC on an old message still verifies: integrity is not replay protection.','Non-repudiation is impossible with shared symmetric keys.'],
 mnemonic:'R-P-R: Replay needs fresh, Preplay needs unpredictable, Reflection needs identities.',
 links:['crypto','auth','hs']},
/* ---------------------------------------------------------------- */
{id:'crypto', topic:'crypto', title:'Crypto toolbox: AEAD, Ascon, KDF, randomness',
 lead:'The primitives every protocol in the course is built from – and how each one breaks when misused.',
 simple:'An AEAD cipher is a lock that both hides a message and seals it: if anyone changes a bit, the seal breaks. It needs a key and a "nonce", a number you must never reuse with the same key. A password is not a key – it has to be stretched, and even then it can be guessed.',
 sections:[
 {id:'zoo', t:'WPA3 primitive zoo (L5.1)', h:`<table><tr><th>Function</th><th>WPA3-Personal</th><th>WPA3-Enterprise</th></tr>
 <tr><td>Authenticated encryption</td><td>AES-CCMP-128</td><td>GCMP-128/256</td></tr><tr><td>Integrity</td><td>AES-CMAC</td><td>AES-GMAC-256</td></tr>
 <tr><td>Key derivation PRF</td><td>HMAC-SHA-256</td><td>HMAC-SHA-384</td></tr><tr><td>DH operations</td><td>SAE over P-256</td><td>EAP-TLS, P-384</td></tr>
 <tr><td>Key wrapping (GTK, IGTK)</td><td>AES Key Wrap</td><td>AES Key Wrap</td></tr></table><p>The lab replaces all of them with one family, <b>Ascon</b>, so the protocol structure stands out. <i class=sc>L5.1 s2–3</i></p>`},
 {id:'aead', t:'AEAD and nonce reuse', h:`<div class=formula>Enc(K, N, A, P) → (C, T) &nbsp;&nbsp; Dec(K, N, A, C, T) → P or ⊥</div>
 <p>Here K is the key, N the nonce, A the associated data (sent in clear but authenticated), P the plaintext, C the ciphertext and T the tag. In lab notation, <code>⟨a, [x]⟩K</code> is AEAD with A = a and P = x.</p>
 <p>AES-CCMP = CTR mode + CBC-MAC. Counter block = Flags(1) ‖ Nonce(13) ‖ Counter(2); Nonce = Priority(1) ‖ Tx address(6) ‖ <b>PN (48-bit packet number)</b>. <i class=sc>L5.1 s5</i></p>
 <div class=warn><b>CTR breaks with nonce reuse.</b> The keystream is AES<sub>K</sub>(N ‖ counter) and C = P ⊕ keystream. The same (K, N) twice gives the same keystream, so C1 ⊕ C2 = P1 ⊕ P2. Known IP headers then reveal the other plaintext. KRACK forced exactly this. A nonce must be <b>unique</b>; it need not be secret.</div>
 <p>A tag proves "made by the key holder, unmodified". It does not prove <b>freshness</b>.</p>`},
 {id:'ascon', t:'Ascon (NIST SP 800-232)', h:`<ul><li>One <b>320-bit permutation</b> (5 × 64-bit words); rounds = constant addition + 5-bit S-box + linear diffusion.</li>
 <li>Modes: <b>AEAD128</b> (128-bit key, nonce and tag), <b>Hash256</b>, <b>XOF128</b>, <b>CXOF128</b> (customisation string), plus the lab's non-standard <b>prf</b> and <b>auth</b>.</li>
 <li>Why the lab uses it: lightweight, a single construction, single pass, inverse-free. <i class=sc>L5.1 s6</i></li></ul>
 <pre>int ascon_aead_encrypt(c, &clen, m, mlen, ad, adlen, npub, k);
int auth(out, in, inlen, k);   int auth_verify(tag, in, inlen, k);
int prf(out, outlen, in, inlen, k);   int hash(out, in, inlen);</pre>`},
 {id:'kdf', t:'Hash, MAC, PRF, KDF – and passwords', h:`<table><tr><td>Hash</td><td>Public, one-way, collision resistant</td></tr><tr><td>MAC / MIC</td><td>Keyed tag; symmetric, so no non-repudiation</td></tr>
 <tr><td>PRF</td><td>Keyed function whose output looks random without the key</td></tr><tr><td>KDF</td><td>Secret + context (identities, nonces, labels) → keys bound to the session</td></tr>
 <tr><td>Signature</td><td>Asymmetric: anyone verifies, only the signer creates. ECDSA P-256 = 512 bits</td></tr></table>
 <div class=formula>WPA2: PMK = PBKDF2-HMAC-SHA1(passphrase, SSID, 4096 iterations, 256 bits)</div>
 <div class=warn>A password is not a key. Iterations slow each guess by a constant factor; the SSID salt only defeats precomputed tables. It is still offline-crackable. Only a <b>PAKE</b> removes offline guessing.</div>`},
 {id:'rng', t:'Random numbers (Lab S4)', h:`<ul><li><b>TRNG</b>: samples physical noise (ESP32 <code>esp_fill_random</code>). It is slow and possibly biased, so it seeds a PRNG.</li>
 <li><b>CSPRNG</b>: no efficient algorithm can predict the next bit with probability noticeably above ½. Statistical tests find defects but never prove unpredictability.</li>
 <li><b>Uniform mod q</b>: "rand mod q" is biased. Use <b>rejection sampling</b>, e.g. for {0..99}: take a byte, clear the top bit, accept if &lt; 100, else retry.</li>
 <li><b>Endianness</b>: standards are big-endian, the ESP32 little-endian, so 256-bit integers must be byte-reversed.</li></ul>`},
 {id:'fs', t:'Forward secrecy vs post-compromise security', h:`<table><tr><th></th><th>Definition</th><th>Mechanism</th></tr>
 <tr><td><b>FS</b></td><td>A later leak of a long-term key does not reveal <b>past</b> session keys</td><td>Ephemeral DH, erased after use</td></tr>
 <tr><td><b>PCS</b></td><td>After a compromise, security is <b>restored</b> for future messages</td><td>Keep injecting fresh secret randomness (DH ratchet); attacker must be passive</td></tr></table>
 <div class=official><b>2025 Q7.</b> FS: knowledge of the long-term key does not reveal past session keys. PCS: restricting the consequences to communication security if one party has been compromised. <i class=so>2025 solution</i></div>
 <div class=warn>Rekeying is not FS. WPA2 makes a new PTK every handshake, but each one is recomputable from a recording plus the passphrase.</div>`}
 ],
 summary:['Never reuse (key, nonce) in CTR/AEAD.','Tags give integrity + origin, not freshness.','PBKDF2 slows guessing but never stops offline attacks.','FS protects the past; PCS heals the future.'],
 pitfalls:['A nonce does not need to be secret – it needs to be unique.','"New key per session" ≠ forward secrecy.'],
 mnemonic:'"Unique, not secret" – the nonce rule.',
 links:['hs','signal','dh']},
/* ---------------------------------------------------------------- */
{id:'dh', topic:'dh', title:'Diffie–Hellman, safe primes and elliptic curves',
 lead:'The algebra behind SAE and SUCI, the checks that keep it safe, and the hard problems your offline-attack arguments rest on.',
 simple:'Two people each pick a secret number and publish g raised to it. Each raises the other\'s public value to their own secret and gets the same result, while a listener who sees only the public values is stuck. The catch: without authentication, someone in the middle can do the trick with both.',
 sections:[
 {id:'basic', t:'Basic Diffie–Hellman', h:`<pre>Public: prime p, generator g of a subgroup of prime order q
A: a ∈R Zq, sends A = g^a mod p      B: b ∈R Zq, sends B = g^b mod p
A: K = B^a = g^(ab)                  B: K = A^b = g^(ab)</pre>
 <p><b>Toy example</b>: p = 23, q = 11, g = 2. a = 6 gives A = 18; b = 7 gives B = 13; both get K = 6.</p>
 <div class=warn>Unauthenticated DH gives MitM: Malice runs one exchange with A and another with B. The fix is to authenticate the exchange with signatures, a PSK, or a <b>password (PAKE)</b>.</div>`},
 {id:'modp', t:'MODP groups and safe primes', h:`<ul><li>Z*<sub>p</sub> has order p−1, so small subgroups exist. <b>Pohlig–Hellman</b>: the DLP is only as hard as in the largest prime-order subgroup. So work in a subgroup of prime order q; <b>exponents live mod q</b>.</li>
 <li><b>Safe prime p = 2q + 1</b>: the only subgroup orders are 1, 2, q and 2q. Any square ≠ 1 generates the order-q subgroup.</li>
 <li><b>Validate a received y</b>: 1 &lt; y &lt; p−1 and y<sup>q</sup> ≡ 1 (mod p). This blocks small-subgroup confinement.</li></ul>
 <div class=official><b>2025 Q13.</b> (1) Generate a large random odd r. (2) If r passes a probabilistic primality test, set q = r. (3) If p = 2q + 1 also passes, accept p; otherwise repeat. Advantage: the order of the multiplicative group has a large prime factor, which resists attacks such as Pollard's p−1. <i class=so>2025 solution</i></div>`},
 {id:'ec', t:'Elliptic curves', h:`<ul><li>Points on y² = x³ + ax + b over F<sub>p</sub>. g<sup>x</sup> ↔ x·G; multiplication ↔ point addition; g<sup>−m</sup> ↔ −m·G.</li>
 <li><b>P-256</b> has prime order n, so it has no small subgroups. It is the mandatory WPA3 group.</li>
 <li>Still validate received points: they must lie <b>on the curve</b> and not be O. Otherwise an <b>invalid-curve attack</b> is possible.</li>
 <li>256-bit EC ≈ 3072-bit MODP in security.</li></ul>
 <div class=official><b>2025 Q12.</b> For similar security, ECC gives (1) smaller keys, (2) faster computation and (3) shorter messages. <i class=so>2025 solution</i></div>`},
 {id:'hard', t:'Hard problems: DLP, CDH, DDH', h:`<table><tr><td><b>DLP</b></td><td>Given g<sup>x</sup>, find x</td></tr><tr><td><b>CDH</b></td><td>Given g<sup>a</sup>, g<sup>b</sup>, compute g<sup>ab</sup></td></tr><tr><td><b>DDH</b></td><td>Given g<sup>a</sup>, g<sup>b</sup>, z, decide whether z = g<sup>ab</sup></td></tr></table>
 <p>Solving DLP solves CDH, and solving CDH solves DDH. Assuming DDH is hard is the <b>strongest</b> assumption. Offline-attack arguments end with "testing a guess requires solving CDH (SAE) / DDH (2025 variant) / DLP".</p>
 <pre>(g^a)^b = g^(ab)   g^a·g^b = g^(a+b)   g^(−m)·g^m = 1   exponents mod q
a·(b·G) = (ab)·G   (r+m)·G − m·G = r·G</pre>`},
 {id:'attacks', t:'Group attacks to name', h:`<ul><li><b>Small-subgroup</b>: send an element of small order. Fix: a safe prime plus the y<sup>q</sup> = 1 check.</li>
 <li><b>Invalid curve</b>: send a point off the curve. Fix: an on-curve check.</li>
 <li><b>Identity element</b> (1 or O): the key becomes 1 or O for everyone. Fix: reject it.</li>
 <li><b>Bad randomness</b>: constant exponents give no freshness and no FS.</li></ul>`}
 ],
 summary:['Exponents mod q; validate y^q = 1 and 1 < y < p−1.','Safe prime ⇒ only bad subgroups have order 1 or 2.','EC: smaller, faster, shorter – but check points are on the curve.','DLP ⇒ CDH ⇒ DDH; DDH-hard is the strongest assumption.'],
 pitfalls:['Doing exponent arithmetic mod p instead of mod q.','Assuming EC needs no validation because P-256 has prime order (invalid-curve!).'],
 mnemonic:'"Square it, check it": g = h², accept y only if y^q = 1.',
 links:['sae','mobile','auth']},
/* ---------------------------------------------------------------- */
{id:'auth', topic:'auth', title:'Entity authentication, challenge–response and zero-knowledge',
 lead:'From the military IFF to the lab\'s mutual challenge–response and the Schnorr proof of knowledge.',
 simple:'To prove you are really there now, the other side sends you a fresh random number, and you answer with something only you can compute from it. Zero-knowledge proofs go further: you prove you know a secret without revealing anything about it.',
 sections:[
 {id:'iff', t:'IFF – Identify Friend or Foe', h:`<pre>Radar (K)                          Aircraft (K)
x ∈R {0,1}^n   ──── x ────▶
               ◀─── y ─────     y = E_K(x)  (or MAC_K(x), or Sig(x))
accept iff y = E_K(x)</pre>
 <ul><li>The verifier never decrypts, so any keyed one-way function (a MAC) suffices.</li>
 <li><b>Implicit challenge</b>: a synchronised counter or clock replaces x, so only one message is needed (car keys, OSNMA).</li>
 <li>Repeating x ⇒ replay; predictable x ⇒ preplay. <b>Relay</b> always works: crypto proves <i>who</i>, not <i>where</i>.</li></ul>`},
 {id:'lab7', t:'Lab S7 mutual challenge–response', h:`<pre>A (K)                                          B (K)
m1 = ⟨1, A, B, "Ready?", [ ]⟩K   ───────▶  Check m̃1
                                ◀───────  m2 = ⟨2, B, A, "Go!", [ ]⟩K
Check; r1 ∈R {0,1}^32
m3 = ⟨3, A, B, [r1]⟩K           ───────▶  Check; s1 = r̃1; r2 ∈R
                                ◀───────  m4 = ⟨4, B, A, [s1, r2]⟩K
Check; Assert s̃1 = r1 (B live)
m5 = ⟨5, A, B, [s2 = r̃2]⟩K      ───────▶  Assert s̃2 = r2 (A live)
                                ◀───────  m6 = ⟨6, B, A, [sk]⟩K
sk = h(K, A, B, r1, r2) on both sides</pre>
 <ul><li><b>Check</b> means: parse, compare the message number with the state, compare the identities and their order, and verify the tag before using the content.</li>
 <li>Ordered identities and numbers inside the authenticated header defeat <b>reflection</b>.</li>
 <li>r1 echoed inside B's tagged m4 proves B is live. A constant r1 would let an old m4 be replayed.</li>
 <li>32-bit challenges repeat after ≈ 2<sup>16</sup> runs (birthday bound).</li>
 <li><b>The m6 flaw</b> <i class=sm>own analysis</i>: m6 <i>transports</i> sk instead of proving possession of it. Better: ⟨6, B, A, [ ]⟩<sub>sk</sub>.</li>
 <li><b>No FS</b>: K plus a recording reveals r1 and r2, hence sk.</li></ul>`},
 {id:'zk', t:'Zero-knowledge: three steps (L8)', h:`<ol><li><b>Full-knowledge proof</b>: P sends the secret. It convinces, but is a total release.</li><li>V computes a transcript alone: zero-knowledge, but it convinces nobody.</li><li><b>Interactive proof</b>: commit → challenge → open. It convinces and reveals nothing.</li></ol>
 <p>L8 s2 calls SAE "symmetric knowledge of the access token g". <i class=sc>L8</i></p>
 <table><tr><td>Completeness</td><td>An honest prover always convinces</td></tr><tr><td>Soundness</td><td>A cheater succeeds only with negligible probability</td></tr><tr><td>Zero-knowledge</td><td>The transcript can be simulated without the secret</td></tr></table>`},
 {id:'schnorr', t:'Schnorr identification', h:`<pre>Prover (w)                         Verifier (x = g^w)
r ∈R Zq, c = g^r  ── commit c ──▶
                  ◀─ challenge b ─  b ∈R Zq
a = r + b·w mod q ── open a ────▶   accept iff g^a = c · x^b</pre>
 <ul><li>Completeness: g<sup>r+bw</sup> = c·x<sup>b</sup>.</li><li>Soundness: two answers to b ≠ b′ for the same c give w = (a−a′)/(b−b′).</li>
 <li>ZK: choose a and b first, then set c = g<sup>a</sup>x<sup>−b</sup>. Only the <b>order</b> (commit before challenge) makes a real run convincing.</li><li>Fiat–Shamir transform: b = H(c, m) gives a Schnorr signature.</li></ul>
 <p>Worked example (p = 23, q = 11, g = 2): w = 3, x = 8; r = 5, c = 9; b = 4; a = 6; g<sup>6</sup> = 18 = 9·8<sup>4</sup> mod 23 ✔</p>`},
 {id:'commit', t:'Commitments: hiding vs binding', h:`<table><tr><th>Commitment to r</th><th>Hiding</th><th>Binding</th></tr>
 <tr><td>s = r + m mod q, m uniform (lab SAE)</td><td><b>Perfect</b>: a one-time pad over Z<sub>q</sub></td><td>Not by itself</td></tr>
 <tr><td>s = g<sup>r</sup> mod p (2025 variant)</td><td><b>Computational</b>: hidden only by the DLP</td><td>Perfect</td></tr></table>
 <p>No commitment is both perfectly hiding and perfectly binding.</p>
 <div class=official><b>2025 Q16.</b> "Computational vs. perfect (alt. unconditional) commitment hiding." <i class=so>2025 solution</i></div>`}
 ],
 summary:['Liveness = my fresh value inside your tagged reply.','Identities + numbers inside the tag block reflection.','Schnorr: commit, challenge, open; soundness from two answers.','r+m perfectly hiding, g^r computationally hiding.'],
 pitfalls:['Relay attacks are not stopped by any challenge–response.','Key confirmation should prove the key, not send it.'],
 mnemonic:'"C-C-O": Commit, Challenge, Open – never the other order.',
 links:['sae','sec','osnma']},
/* ---------------------------------------------------------------- */
{id:'wifi', topic:'wifi', title:'802.11 architecture, 802.1X/EAP and Personal vs Enterprise',
 lead:'How a station finds, joins and gets authorised on a WLAN – and which frames are protected.',
 simple:'Your laptop listens for beacons, picks a network and joins it. At home, everyone shares one password (Personal). At work or university, each person logs in through a server (Enterprise, 802.1X). Either way, the 4-way handshake finishes the job.',
 sections:[
 {id:'arch', t:'Roles and frames', h:`<ul><li><b>STA</b> (station) + <b>AP</b> = a BSS, identified by the BSSID (the AP's MAC address). Several APs with the same <b>SSID</b> = an ESS.</li><li><b>802.11s mesh</b>: mesh STAs peer as equals via AMPE, which is where SAE comes from. <i class=sc>L4</i></li></ul>
 <table><tr><th>Frames</th><th>Examples</th><th>Protection</th></tr><tr><td>Control</td><td>ACK, RTS, CTS</td><td>Never</td></tr>
 <tr><td>Management</td><td>Beacon, probe, auth/deauth, assoc</td><td>Only with <b>PMF</b> (802.11w, mandatory in WPA3)</td></tr>
 <tr><td>Data</td><td>Data, QoS data</td><td>CCMP/GCMP with TK (unicast) or GTK (group)</td></tr></table>
 <p>Legacy state machine: State 1 (unauthenticated) → authentication → State 2 → association → State 3 (data allowed). A <b>forged deauthentication</b> without PMF kicks anyone off and forces the handshake to repeat.</p>`},
 {id:'disc', t:'Discovery, tracking, evil twin', h:`<ul><li>Beacons (~100 ms) advertise the SSID and the <b>RSN IE</b> (AKM :2 = PSK, :8 = SAE).</li><li>Probe requests and IE fingerprints track devices even with <b>MAC randomisation</b>.</li>
 <li><b>Evil twin</b>: same SSID and channel. Broadcast parameters authenticate nothing; only the handshake does.</li>
 <li><b>Captive portal</b> <i class=sc>L4</i>:<br>(1) the controller blocks IP;<br>(2) the browser is redirected to the controller's page;<br>(3) login, terms or payment;<br>(4) credentials are checked against an access list or RADIUS;<br>(5) if accepted, redirect to the chosen URL.<br>It gives no link protection. A <b>VPN</b> gives end-to-end protection independent of the link.</li></ul>`},
 {id:'dot1x', t:'802.1X, EAP and RADIUS', h:`<pre>Supplicant (STA)    Authenticator (AP)     Authentication Server
      │  EAP over EAPOL   │  EAP over RADIUS  │
      ├──────────────────▶├──────────────────▶│
      │◀── EAP-Success ───┤◀── Accept + MSK ──┤
uncontrolled port: only EAP passes · controlled port opens after success</pre>
 <ul><li>PAE = Port Access Entity. On a WLAN, <b>each association is a virtual port</b> (many-to-one).</li>
 <li>EAPOL messages: Start, Key, Packet, Logoff. EAP messages: Request/Response, Success/Failure. The AP only <b>relays</b>.</li>
 <li>Methods: EAP-TLS (certificate/certificate), TTLS and PEAP (password/certificate; eduroam), EAP-SIM/AKA, LEAP (broken), OTP. There are ≈40 methods.</li>
 <li>RADIUS = AAA (authentication, authorisation, accounting). The MSK goes to the AP; its first 256 bits become the <b>PMK</b>.</li>
 <li>Group key: the AP generates a 256-bit random GTK = f(GMK, Nonce, 'AP') and delivers it by the group key handshake.</li></ul>`},
 {id:'modes', t:'WPA2-P vs WPA3-P vs Enterprise', h:`<table><tr><th>Step</th><th>WPA2-Personal</th><th>WPA3-Personal</th><th>Enterprise</th></tr>
 <tr><td>Auth</td><td>Open System</td><td><b>SAE</b> Commit + Confirm</td><td>Open System</td></tr><tr><td>Then</td><td>Association</td><td>Association</td><td>Association + <b>802.1X/EAP</b></td></tr>
 <tr><td>Then</td><td>4-way handshake</td><td>4-way handshake</td><td>4-way handshake</td></tr>
 <tr><td>PMK</td><td>PBKDF2(pw, SSID): static</td><td>SAE output: fresh per run</td><td>From EAP MSK: per user</td></tr>
 <tr><td>Weakness</td><td>Offline crack, insider, no FS</td><td>Dragonblood</td><td>Needs a server; certificate validation</td></tr></table>
 <p>The 4WHS uses EAPOL-Key frames even in Personal mode, so everything after the PMK is shared code.</p>`}
 ],
 summary:['Control frames never protected; management only with PMF.','802.1X: supplicant – authenticator – server; AP relays EAP.','Personal = shared password; Enterprise = per-user PMK from EAP.','Nothing broadcast authenticates the AP – only the handshake.'],
 pitfalls:['Captive portals authenticate the user to the operator, not the link to the user.','MAC randomisation alone does not stop tracking.'],
 mnemonic:'"S-A-S": Supplicant asks, Authenticator relays, Server decides.',
 links:['hs','sae','sec']},
/* ---------------------------------------------------------------- */
{id:'hs', topic:'hs', title:'The WPA2 4-way handshake',
 lead:'Part II of the 2025 exam (40 %). Know every value, every check and every attack by heart.',
 simple:'Both sides already share a secret (the PMK). Each throws in a fresh random number, both mix the two numbers with the secret into a new session key, and each proves to the other that it got the same key – without ever sending the key.',
 sections:[
 {id:'keys', t:'Key hierarchy', h:`<pre>PMK = PBKDF2-HMAC-SHA1(passphrase, SSID, 4096, 256 bit)
  ▼ 4-way handshake
PTK = KDF(PMK, ANonce, SNonce, MAC_AP, MAC_STA)
  ├─ KCK  Key Confirmation Key → handshake MICs
  ├─ KEK  Key Encryption Key  → protects the GTK in M3
  └─ TK   Temporal Key        → unicast data (CCMP/GCMP)
GTK = f(GMK, Nonce, 'AP') – group traffic</pre>`},
 {id:'proto', t:'The lab protocol (Fig. 2) and the 2025 version', h:`<pre>Station S                                      Access point A
PMK                                            PMK; nA ∈R {0,1}^64
                    ◀──── m1 = (A, nA, "Ascon")
Check m̃1; nS ∈R {0,1}^64
KS = prf(PMK, S, A, ñA, nS)
m2 = ⟨S, nS, [.]⟩KS ────▶                     Check m̃2
                                              KA = prf(PMK, S, A, nA, ñS)
                                              Verify authentic
                    ◀──── m3 = ⟨A, nA, [.]⟩KA
Check m̃3; Assert authentic key KS
m4 = ⟨S, [.]⟩KS     ────▶                     Check m̃4; Assert authentic key KA</pre>
 <p>The <b>2025 exam version adds</b> message numbers 1–4, "fresh" in the asserts, and "Install keys" on both sides. <i class=sc>Exam 2025 Fig. 1</i></p>
 <table><tr><th>Value</th><th>Secret?</th><th>Purpose</th></tr><tr><td>PMK</td><td>Yes, never sent</td><td>Proves membership</td></tr><tr><td>S, A</td><td>No</td><td>Bind the key to this pair</td></tr>
 <tr><td>nA, nS</td><td>No</td><td>Each side's freshness</td></tr><tr><td>KS = KA</td><td>Yes</td><td>Session key (the PTK's role)</td></tr><tr><td>Tag</td><td>No, unforgeable</td><td>Proof of key possession + integrity</td></tr></table>`},
 {id:'msgs', t:'Message by message', h:`<ul><li><b>m1</b> is unprotected: no key exists yet, because the key needs nS.</li>
 <li><b>m2</b>: the AP must derive KA <i>before</i> it can verify the tag. A valid tag tells the AP that S holds the PMK and made m2 after seeing nA.</li>
 <li><b>m3</b> repeats nA under a tag, which authenticates m1 after the fact. In real 802.11, m3 also carries the RSN IE and {GTK}<sub>KEK</sub>.</li>
 <li><b>m4</b> says "keys accepted". It contains no nonce. The <b>last-message problem</b>: S never knows whether m4 arrived.</li></ul>
 <table><tr><th>Real EAPOL-Key</th><th>M1</th><th>M2</th><th>M3</th><th>M4</th></tr><tr><td>Replay counter</td><td>r</td><td>r</td><td>r+1</td><td>r+1</td></tr><tr><td>Nonce</td><td>ANonce</td><td>SNonce</td><td>ANonce</td><td>—</td></tr><tr><td>MIC</td><td>—</td><td>✔</td><td>✔</td><td>✔</td></tr><tr><td>Key data</td><td>—</td><td>RSN IE</td><td>RSN IE + GTK</td><td>—</td></tr></table>
 <p>The lab figure has no replay counter and no RSN IE under the MIC. <i class=sm>Own analysis: the "Ascon" suite field is never repeated under a tag.</i></p>`},
 {id:'props', t:'Five properties and their analysis', h:`<ol><li>Supplicant authenticated to authenticator (m2 MIC).</li><li>Authenticator authenticated to supplicant (m3 MIC).</li><li>A fresh PTK (both nonces + addresses).</li><li>Key synchronisation verified.</li><li>Temporal keys installed and activated. <i class=sc>L5.2 s8</i></li></ol>
 <div class=official><b>2025 Q11 – chosen-message attack? No.</b> If the attacker modifies nA in m1, A detects it when checking the tag on m2, because KS ≠ KA. The tagged m2 repeats no values from a possibly forged m1, and A builds m3 from its own original values. <i class=so>2025 solution</i></div>
 <ul><li><b>Integrity ≠ replay protection</b>: an old frame still has a valid tag. Only state (a counter, or my nonce) detects replay.</li><li><b>No forward secrecy</b>: the PMK plus a recording gives every PTK.</li>
 <li><b>Insider</b>: everyone on a WPA2-P network knows the PMK; nonces are public, so an insider can compute your PTK.</li></ul>`},
 {id:'offline', t:'Offline dictionary attack', h:`<pre>1 Capture m1 + m2 (forge a deauth to force a reconnect)
2 for each guess w':  PMK' = PBKDF2(w', SSID)
                      KCK' = KDF(PMK', A, S, nA, nS)
                      MIC' = MIC(KCK', m2)
3 MIC' = MIC₂  ⇒ password found
3.59 M RockYou words at 10 000 guesses/s ≈ 6 minutes</pre>
 <p>It works because the guess determines the PMK, and <b>every other input to the MIC is public</b>. Your group cracked <b>"Solveig123"</b> in Lab S8.</p><img src="img/wpa2_cracking.png" alt="Cracking time versus dictionary size" loading=lazy>`},
 {id:'krack', t:'KRACK – key reinstallation', h:`<pre>STA ◀── M3 ── AP        install PTK, PN := 0, send M4 → MitM blocks M4
STA sends data with PN 1, 2, …
STA ◀── M3 (retransmitted, valid) ── AP
STA REINSTALLS the same PTK, PN := 0 → same (TK, nonce) → keystream reuse</pre>
 <p>Fix: <code>if MIC valid and PTK not yet installed: install, else ignore</code>. Still answer with M4, but never reset the PN.</p>
 <div class=warn>The 4WHS was proven secure, and CCMP was proven secure. Together they broke, because the proofs did not model key installation.</div>`},
 {id:'lost', t:'Lost messages (2025 Q10)', h:`<div class=official><b>2025 Q10.</b> If m2 is lost, the Authenticator resends m1, but the Supplicant (waiting for m3, with no timeout) discards it as unexpected. <b>Stuck!</b> Solutions: add a timeout and resend in the Supplicant, carefully matching both roles' timeout values; or let the Supplicant start over whenever it receives an m1. <i class=so>2025 solution</i></div>
 <p><i class=sm>Own analysis</i>: restarting on m1 must never reinstall keys, and it opens a DoS because m1 is unauthenticated. If m4 is lost, the AP resends m3; a supplicant in Success must answer with m4 again without reinstalling, or the run ends inconsistently.</p>`}
 ],
 summary:['m1 is unprotected because no key exists yet.','Each side trusts only its own nonce for freshness.','Offline attack: guess ⇒ PMK, everything else public.','KRACK: reinstall ⇒ nonce reset ⇒ keystream reuse.','2025 Q10: lost m2 ⇒ supplicant stuck.'],
 pitfalls:['The AP cannot check m2\'s tag before computing KA from ñS.','A new PTK each run is not forward secrecy.'],
 mnemonic:'"Nonce, nonce, prove, prove": m1 nA, m2 nS+tag, m3 tag, m4 tag.',
 links:['fsm','sae','crypto']},
/* ---------------------------------------------------------------- */
{id:'fsm', topic:'fsm', title:'Finite state machines for protocols',
 lead:'30 of the 40 Part II points in 2025. A method that turns any protocol figure into two correct FSMs.',
 simple:'A protocol drawing shows one perfect run. In reality messages get lost, duplicated or forged. An FSM says, for every situation ("I am waiting for message 3") and every event ("a frame arrived", "the timer ran out"), exactly what to do and where to go next.',
 sections:[
 {id:'blocks', t:'Building blocks: Mealy machines and EFSMs', h:`<table><tr><td>State</td><td>A circle with a name only: "what am I waiting for?"</td></tr><tr><td>Event</td><td>recv(m2), timeout, start</td></tr><tr><td>Guard [ ]</td><td>A condition choosing between edges with the same event</td></tr><tr><td>Action</td><td>After "/": send, resend, drop, derive key, start timer, install</td></tr></table>
 <div class=formula>(s) ── event [guard] / action ──▶ (s′)</div>
 <ul><li><b>Mealy</b> (used in the course): the action sits on the edge, and "nothing happens within a node". <b>Moore</b>: output belongs to the state, so far more states are needed. <i class=sc>Lab App. C</i></li>
 <li><b>EFSM</b>: adds variables (retry count k, timer, nonces, keys, last_msg, installed flag) to avoid state explosion.</li></ul>`},
 {id:'styles', t:'Two drawing styles', h:`<table><tr><th>Fig. 6 – classify</th><th>Fig. 7 – guards</th></tr><tr><td>frame_received / check_frame → a transient HANDLE state emits internal events (accept, duplicate, replay, invalid)</td><td>recv(x)[x = n+1 ∧ k &lt; t−1] / … directly from the waiting state</td></tr><tr><td>Clean, and maps to classify() in code</td><td><b>Fewer states – fastest in the exam</b></td></tr></table>`},
 {id:'method', t:'The 8-step method', h:`<ol><li><b>Split</b> the figure into one FSM per role: always two graphs.</li><li><b>States</b>: every send-then-wait gives "Wait_mX", plus Idle, Success and Fail.</li><li><b>Happy path</b>: each line of the column becomes an action on a forward edge.</li>
 <li><b>Error edges</b>: ask the five questions in every waiting state.</li><li><b>Constraints</b>: write the exam's letter (a), (b)… beside each edge.</li><li><b>Legend</b>: variables, external and internal events, actions.</li>
 <li><b>Trace</b>: the happy run, then lost m1–m4 and duplicates. Is anything stuck or inconsistent?</li><li><b>Analysis text</b> under the drawing.</li></ol>
 <div class=card><b>Five questions per waiting state:</b><br>① Wrong, unexpected or malformed frame? Drop it (self-loop).<br>② Tag fails? Drop or Fail, per the constraints.<br>③ Authentic but stale? Drop it.<br>④ Nothing arrives? timeout[k&lt;N] / resend; timeout[k≥N] → Fail.<br>⑤ The peer's previous message again? Resend my last message.<br>In Success: answer a duplicate trigger again, but <b>never reinstall keys</b>.</div>`},
 {id:'q9', t:'2025 Q9: the 4WHS FSMs', h:`<p><b>Authenticator constraints</b>: (a) start in Idle; (b) drop malformed frames; (c) resend after a timeout with counter k; (d) k > 3 ⇒ Fail; (e) bad m2 tag ⇒ Fail; (f) bad m4 tag ⇒ Fail, otherwise install keys ⇒ Success.<br><b>Supplicant</b>: (a) drop malformed frames; (b) bad m3 tag ⇒ Fail; (c) good m3 and keys not installed ⇒ install ⇒ Success; (d) no timeouts.</p>
 <img src="img/fsm_4whs_authenticator.png" alt="Authenticator FSM" loading=lazy><img src="img/fsm_4whs_supplicant.png" alt="Supplicant FSM" loading=lazy style="max-width:60%">
 <div class=official><b>2025 Q9.</b> "FSMs may have different internal structures but produce equivalent external behaviour." Q8: "Expect individual answer … labelled with states and transitions, preferably Event/Response." <i class=so>2025 solution</i></div>
 <table><tr><th>Lost</th><th>Outcome in the Q9 model</th></tr><tr><td>m1</td><td>A resends ✔</td></tr><tr><td>m2</td><td>A resends m1, S drops it ⇒ A Fail, S <b>stuck</b></td></tr><tr><td>m3</td><td>A resends ✔</td></tr><tr><td>m4</td><td>A resends m3, S in Success drops it ⇒ <b>inconsistent ending</b></td></tr></table>`},
 {id:'labfsm', t:'Your group\'s lab FSMs (recall for Q8)', h:`<pre>AP: AP_IDLE → (START / send m1) → AP_WAIT_M2 → (RX_OK / send m3) → AP_WAIT_M4
    → (RX_OK / accept ks) → AP_DONE ; TIMEOUT[=N] → AP_ERROR
STA: STA_IDLE → (RX_OK m1 / send m2) → STA_WAIT_M3 → (RX_OK, nA match / send m4)
     → STA_DONE (duplicate m3 ⇒ resend m4, no reinstall)
Events: RECEIVED_FRAME; internal START, TIMEOUT, RX_OK, RX_DUP, RX_BADVAL, RX_INVALID</pre>
 <p>The lab design drops a bad tag and keeps waiting; the Q9 constraints go to Fail. <i class=sm>Own analysis: the Q9 rule lets a single forged frame kill the handshake (DoS).</i></p>`},
 {id:'arq', t:'Why MAC-layer ARQ is not enough', h:`<p>802.11 retransmits with ACKs, CRC-32 and a retry limit, then silently gives up. ACKs and CRCs are not cryptographic: a MitM can block a frame and fake the ACK. Only timers inside the security protocol can end a run cleanly. <i class=sc>App. C.3</i></p>
 <pre>switch (state) {           // outer: where am I?
 case WAIT_M2: switch (event) {   // inner: what happened?
   case RX_OK: derive_key(); send_m3(); state = WAIT_M4; break;
   case TIMEOUT: if (k &lt; N) { resend(last); k++; } else state = FAIL; break;
   default: break; }        // drop
}</pre>`}
 ],
 summary:['Two graphs, Mealy style, event [guard] / action on every edge.','Five questions per waiting state.','Trace lost messages: stuck? inconsistent?','Never reinstall keys on a duplicate (KRACK guard).'],
 pitfalls:['Writing actions inside circles.','One graph for both roles.','Retries modelled as extra states instead of a counter.','Forgetting the legend and the start arrow.'],
 mnemonic:'"W-E-T": Wrong, Expired timer, Twice-received – check them in every state.',
 links:['hs','sae','lab']},
/* ---------------------------------------------------------------- */
{id:'sae', topic:'sae', title:'SAE / Dragonfly (WPA3-Personal)',
 lead:'A password-authenticated key exchange: Diffie–Hellman whose generator is secret, derived from the password.',
 simple:'SAE is Diffie–Hellman where the starting point g is made from the password. If you know the password, the exchanged values unmask into a normal key exchange. If you don\'t, they look random, and a recording gives you nothing to test password guesses against.',
 sections:[
 {id:'what', t:'What and where', h:`<ul><li>SAE = Simultaneous Authentication of Equals (Harkins) = the Dragonfly key exchange (RFC 7664). It is used in WPA3-Personal and 802.11s mesh.</li><li>It replaces Open System authentication in the Authentication frames. Input: a password. <b>Output: the PMK</b>, which then feeds the normal 4WHS.</li>
 <li><b>PAKE requirements</b> <i class=sc>L6</i>: offline dictionary attacks must be infeasible by passive listening; online attacks must be no faster than one guess at a time. The idea goes back to EKE (Bellovin–Merritt, 1992).</li></ul>`},
 {id:'mp', t:'MP-SAE (MODP, lab Fig. 5)', h:`<pre>A (g secret, from password)                      B (g)
ra, ma ∈R;  sa = ra + ma (mod q)
ta = g^(−ma) mod p;  ma = 0   ← erase the mask!
c1 = (sa, ta)        ──── COMMIT ───▶   Check; rb, mb; sb, tb; mb = 0
Check                ◀─── COMMIT ────   c2 = (sb, tb)
ka = (g^s̃b · t̃b)^ra
va = prf(ka, sa, ta, s̃b, t̃b) ── CONFIRM ─▶  kb = (g^s̃a · t̃a)^rb
                                         vb = prf(kb, s̃a, t̃a, sb, tb); Verify vb = ṽa
Verify va = ṽb       ◀─── CONFIRM ───   c4 = vb</pre>
 <p><i class=sm>Own note</i>: Fig. 5 writes "mod p" for s, but exponent arithmetic must be done mod q, the order of g.</p>`},
 {id:'ec', t:'EC-SAE (lab Fig. 4, P-256)', h:`<pre>sa = (ra + ma) mod q;  Ta = −ma·G;  ma = 0
Ka = ra·(s̃b·G + T̃b);  ka = e(Ka)  (x-coordinate)
va = prf(ka, sa, Ta, s̃b, T̃b)</pre>
 <p>Your group implemented EC-SAE on P-256. It checks 0 &lt; s &lt; n and rejects the identity point, but has <b>no on-curve check</b> (a documented limitation).</p>`},
 {id:'correct', t:'Correctness', h:`<pre>Honest run: received = sent.
g^sb · tb = g^(rb+mb) · g^(−mb) = g^rb   (the mask cancels)
ka = (g^rb)^ra = g^(ra·rb) = (g^ra)^rb = kb
EC: sb·G + Tb = rb·G  ⇒  Ka = ra·rb·G = Kb
Same key, same four values in the same order ⇒ confirms verify.</pre>`},
 {id:'offline', t:'Why there is no offline attack', h:`<ol><li>Malice has sa, ta, sb, tb, va, vb.</li><li>A guess w′ gives a candidate g′.</li><li>The only checkable values are the confirms, and they need k = g<sup>ra·rb</sup>.</li>
 <li>With g′ she gets X′ = g′<sup>sa</sup>·ta and Y′ = g′<sup>sb</sup>·tb (equal to g<sup>ra</sup> and g<sup>rb</sup> if the guess is right).</li><li>Computing g<sup>ra·rb</sup> from these is the <b>CDH</b> problem, and ra, rb are erased.</li><li>More runs don't help: each uses independent randomness.</li></ol>
 <div class=card><b>Active attacker</b>: one password guess per run, which can be rate-limited. <b>Forward secrecy</b>: ra and rb are erased, so a later password leak doesn't reveal old keys.</div>`},
 {id:'valid', t:'Validation, anti-clogging, reflection', h:`<table><tr><th>Check</th><th>Prevents</th></tr><tr><td>1 &lt; s &lt; q</td><td>Degenerate values</td></tr><tr><td>EC point on the curve, ≠ O</td><td>Invalid-curve attack</td></tr><tr><td>MODP: t<sup>q</sup> = 1</td><td>Small-subgroup attack</td></tr><tr><td>Commit ≠ my own</td><td>Reflection</td></tr></table>
 <p><b>Anti-clogging token</b>: commits are expensive to process, so an AP under load demands a cookie tied to the sender's MAC address first.</p>
 <div class=own><b>Reflection flaw in the lab abstraction</b> <i class=sm>rundown ‡</i>. Both confirms list A's commit first, so in an honest run va = vb (your report: "byte-identical"). Malice can reflect A's own confirm back as c4. Fix: asymmetric confirms, each side putting its own commit first (as in the 2025 variant).</div>`},
 {id:'dragonblood', t:'Dragonblood and WPA2 vs WPA3', h:`<table><tr><th>Attack</th><th>How</th></tr><tr><td>Transition-mode downgrade</td><td>A rogue WPA2-only AP makes the client run a WPA2 handshake with the same password ⇒ offline attack</td></tr><tr><td>Group downgrade</td><td>Reject commits until the client falls back to a weaker group</td></tr><tr><td>Timing / cache side channels</td><td>Hunting-and-pecking iterations depend on the password</td></tr></table>
 <p>The fix is <b>H2E</b> (hash-to-element, constant time) and constant-time code. The lesson is the same as KRACK: the attacks came from what the figure doesn't show.</p>
 <table><tr><th></th><th>WPA2-P</th><th>WPA3-P</th></tr><tr><td>Offline attack on a recording</td><td>Possible (minutes)</td><td>Infeasible</td></tr><tr><td>Forward secrecy</td><td>None</td><td>Yes</td></tr><tr><td>Insider reads others' traffic</td><td>Yes</td><td>No</td></tr><tr><td>PMF</td><td>Optional</td><td>Mandatory</td></tr></table>`},
 {id:'v2025', t:'2025 Part III: the MODP variant', h:`<pre>h = hash2groupelement(w, A, B);  g public
sa = g^ra, ta = h^ra   (no additive mask)
ka = t̃b^ra = h^(ra·rb) = t̃a^rb = kb
m3 = prf(ka, sa, ta, s̃b, t̃b)   m4 = prf(kb, sb, tb, s̃a, t̃a)   (asymmetric)
PMK = prf(k, sa·sb mod p, ta·tb mod p)</pre>
 <div class=official><b>Q14</b>: ka = t̃b<sup>ra</sup> = h<sup>ra·rb</sup> = kb. <b>Q15</b>: modifications of m1 or m2 fail to verify when m3 or m4 is checked. <b>Q17</b>: to check a guessed h, Malice needs one of the exponents x, y (a random guess or the discrete log), or ka/kb, which is the same discrete-log problem. Accumulating runs doesn't help. "Malice is stumped!" <i class=so>2025 solution</i></div>
 <p><i class=sm>Rundown</i>: testing h′ means deciding whether (g, sa, h′, ta) is a DH tuple, i.e. the variant relies on <b>DDH</b>.</p><img src="img/sae_fsm.png" alt="SAE FSMs" loading=lazy>`}
 ],
 summary:['Secret generator from the password; output PMK.','Mask cancels: g^s·t = g^r. Erase m at once.','Offline test needs CDH (lab) / DDH (2025 variant).','Validate s, t, points; asymmetric confirms against reflection.'],
 pitfalls:['Saying SAE prevents online guessing – it limits it to one guess per run.','Forgetting that a WPA2 fallback with the same password re-opens offline attacks.'],
 mnemonic:'"Mask, commit, confirm, erase."',
 links:['dh','hs','auth']},
/* ---------------------------------------------------------------- */
{id:'mobile', topic:'mobile', title:'Mobile authentication: EPS-AKA, 5G-AKA and SUCI',
 lead:'Symmetric challenge–response between the SIM and the home network, relayed through a possibly foreign serving network.',
 simple:'Your SIM card and your operator share a secret key. When you connect, the network sends a random challenge plus a token proving it knows the key, and the SIM answers. 5G adds two things: the home operator checks the answer itself, and your permanent identity is encrypted before it is sent.',
 sections:[
 {id:'ids', t:'Identities and generations', h:`<ul><li><b>IMSI</b> = MCC (3 digits, country; 242 = Norway) ‖ MNC (operator) ‖ MSIN (subscriber). The temporary TMSI (2G/3G) or GUTI (4G) is assigned over an encrypted link.</li><li>5G: <b>SUPI</b> (permanent, never sent in clear), <b>SUCI</b> (encrypted), 5G-GUTI.</li></ul>
 <table><tr><th>Gen</th><th>Authentication</th></tr><tr><td>2G</td><td>One-way only + weak A5 ciphers ⇒ a false base station is a full MitM</td></tr><tr><td>3G</td><td>+ network authentication (AUTN with SQN)</td></tr><tr><td>4G</td><td>+ key hierarchy bound to the serving network</td></tr><tr><td>5G</td><td>+ home control, SUCI, user-plane integrity</td></tr></table>`},
 {id:'eps', t:'EPS-AKA (4G, L2 s20)', h:`<pre>SIM/UE (K)          MME (serving)                 HSS (K)
── IMSI/GUTI ──────────▶ ── IMSI, SNid ──────────▶
                                                 RAND, AUTN = [SQN⊕AK, MAC]
                         ◀── RAND, AUTN, XRES, KM ─
◀── RAND, AUTN ─────────
check MAC, SQN; RES
── RES ─────────────────▶ XRES = RES ?
◀── {NAS Security Mode}KM ;  then {AS Security Mode}KB via the eNB</pre>
 <pre>MAC = f1(K, SQN, RAND, AMF)   XRES = f2(K, RAND)
CK = f3, IK = f4, AK = f5 (K, RAND)    AUTN = (SQN⊕AK) ‖ AMF ‖ MAC
K_ASME = KDF(CK, IK, SNid, SQN⊕AK)  (slide: KM; K_eNB: KB)</pre>
 <p>The SQN gives the network's freshness without a challenge from the UE. <b>Resynchronisation</b>: AUTS = (SQN<sub>MS</sub> ⊕ AK*) ‖ MAC-S, computed with f1* and f5*. <i class=sc>L2 s21</i></p>
 <p><b>4G weaknesses</b>:<br>• the IMSI can be requested in clear;<br>• the home network trusts the visited network's report;<br>• no user-plane integrity (the ALTER attack);<br>• paging leaks IMSI bits;<br>• GUTI refresh is optional.</p>`},
 {id:'5g', t:'5G-AKA: home control (L3 s32)', h:`<pre>UE ── SUCI ──▶ SEAF ── SUCI, SNid ──▶ AUSF ──▶ UDM/ARPF/SIDF (SUCI→SUPI)
                     ◀── RAND, AUTN, HXRES* ── AUSF keeps XRES*
UE ── RES* ──▶ SEAF: H(RES*) = HXRES* ? ── RES* ──▶ AUSF: RES* = XRES* ?
                     ◀── result, SUPI, K_SEAF (only after success)</pre>
 <p>HXRES* = SHA-256(RAND ‖ XRES*) lets the serving network reject wrong answers locally, while the home network decides. This stops roaming billing fraud.</p>
 <div class=official><b>2025 Q4.</b> Non-standalone 5G is anchored in a 4G core, so 4G identity handling applies: the IMSI can be requested and the GUTI isn't refreshed. IMSI catchers still work. <i class=so>2025 solution</i></div>`},
 {id:'suci', t:'SUCI with ECIES (L9 s37–38)', h:`<p>The <b>fundamental problem</b>: you must identify yourself <i>before</i> any keys exist, but to set up keys the network must know who you are. Public-key cryptography breaks the circle.</p>
 <pre>1 fresh ephemeral (sk_eph, PK_eph)      5 C = AES-128-CTR(EK, ICB, MSIN)
2 Z = DH(sk_eph, PK_HN)                 6 T = MSB64(HMAC-SHA-256(MK, C))
3 K = X9.63-KDF(Z, PK_eph)              7 SUCI = {type, MCC‖MNC, routing ind.,
4 EK 16 B ‖ ICB 16 B ‖ MK 32 B                   scheme, key id, PK_eph‖C‖T}</pre>
 <p>Profile A: X25519. Profile B: secp256r1. A fresh ephemeral key per SUCI makes two SUCIs unlinkable.</p>
 <p><b>Still leaking</b>:<br>• MCC/MNC in clear;<br>• the null scheme;<br>• downgrade to LTE;<br>• asking the operator for the SUPI;<br>• AKA linkability ("SUCI catchers");<br>• radio fingerprints.</p>`}
 ],
 summary:['AUTN = SQN⊕AK ‖ AMF ‖ MAC: network authentication + freshness.','5G: home verifies RES*, releases SUPI and K_SEAF only after success.','SUCI = ECIES of MSIN under home public key, fresh ephemeral each time.','NSA 5G inherits 4G weaknesses.'],
 pitfalls:['AUTS is not interchangeable with AUTN (f1*, f5* differ).','SUCI does not hide the home operator (MCC/MNC in clear).'],
 mnemonic:'"RAND asks, AUTN proves, RES answers."',
 links:['imsi','dh','auth']},
/* ---------------------------------------------------------------- */
{id:'imsi', topic:'imsi', title:'IMSI catchers, the Oslo case and linking attacks',
 lead:'Why a fake base station can collect identities – and how to spot one in measurement data.',
 simple:'Phones in idle mode choose the strongest-looking cell themselves. A fake base station shouts louder and pretends to be a new area, so phones connect and announce themselves. Then it simply asks for their permanent identity.',
 sections:[
 {id:'idle', t:'Idle mode and location update', h:`<ul><li>In idle mode the UE selects and reselects cells itself, using C1 (the path-loss criterion) and C2 (C1 + the cell reselection offset). A <b>new LAC</b> triggers a location update.</li><li>The location update carries the TMSI, or the IMSI if an Identity Request asks for it. TMSIs defeat passive observers, not an active false base station.</li></ul>`},
 {id:'stages', t:'Catcher stages (L9 s35)', h:`<ol><li><b>Attract</b>: strong power, a false LAC, a high reselection offset (≈ 1 min).</li><li><b>Identify</b>: an Identity Request returns the IMSI and IMEI (a few seconds); then send Location Updating Reject.</li><li><b>Keep</b> the phone camped: forward calls and texts, collect content.</li></ol>
 <p>2G: full MitM. 3G and later: the catcher can't produce a valid AUTN, so it gets identities only, unless it downgrades the phone to 2G. <b>LTE works too</b> (Mjølsnes & Olimid 2017): a jammer detaches the UE, and a collector imitates the operator on the second-priority frequency. Police use catchers because the HLR only knows the location area, and a warrant leaves a formal record.</p>`},
 {id:'oslo', t:'Oslo case 2014–15', h:`<p>Aftenposten's measurements near government buildings suggested IMSI catchers. PST first denied this, then found indications, and the 2015 budget funded detection.</p>
 <table><tr><th>Anomaly</th><th>Why suspicious</th></tr><tr><td>LAC changes while other parameters stay static</td><td>A transmitter faking a new location area</td></tr><tr><td>A single-cell location area</td><td>Catchers use a unique LAC</td></tr><tr><td>Abnormally high C2</td><td>Attracts reselection</td></tr><tr><td><b>C2 − C1 odd</b></td><td>Impossible for a real cell: the offset is set in 2 dB steps. Strongest sign: cell 32478, Myntgata</td></tr></table>`},
 {id:'link', t:'Linking attacks and beyond the radio', h:`<ul><li><b>Failure-message linking</b>: replay a captured (RAND, AUTN) to every phone. The target answers with a sync failure, the others with a MAC failure.</li><li><b>XOR in AUTS</b>: two AUTS for the same RAND reveal SQN<sub>1</sub> ⊕ SQN<sub>2</sub>.</li>
 <li><b>Downgrade</b> via unprotected reject messages.</li><li><b>Beyond the radio</b>: the Greek wiretapping scandal (lawful interception abused), SS7 location tracking, Snowden revelations about operators being targeted.</li></ul>`}
 ],
 summary:['Idle UE chooses its cell ⇒ louder fake cell wins.','Identity Request ⇒ IMSI in clear (pre-5G SA).','Oslo: odd C2−C1 impossible for legit cells.','AKA failure messages link users even without IDs.'],
 pitfalls:['TMSI protects only against passive observers.','5G SUCI is useless if the phone is downgraded.'],
 mnemonic:'"Attract, Identify, Keep."',
 links:['mobile','radio']},
/* ---------------------------------------------------------------- */
{id:'signal', topic:'signal', title:'Essay: the Signal Double Ratchet (Oset)',
 lead:'Session protocols cannot heal; a ratchet can – under four conditions.',
 simple:'WPA2, WPA3 and TLS derive every key from one handshake, so one stolen key exposes the rest of the session. Signal keeps mixing fresh randomness into its keys, so even after a break-in the conversation becomes private again – as long as keys are really deleted and the attacker only watches.',
 sections:[
 {id:'ratchets', t:'X3DH/PQXDH and the two ratchets', h:`<ul><li>Bob publishes an identity key, a signed prekey and one-time prekeys, so Alice can start while Bob is offline (X3DH). <b>PQXDH</b> adds an ML-KEM (Kyber-1024) encapsulation against harvest-now-decrypt-later.</li></ul>
 <table><tr><th>Ratchet</th><th>Gives</th><th>Why</th></tr><tr><td>Symmetric (KDF chain)</td><td><b>Forward secrecy</b></td><td>One-way KDF + deletion</td></tr><tr><td>DH ratchet</td><td><b>Post-compromise security</b></td><td>New DH output on each change of direction; private again after one round trip</td></tr></table>
 <p><b>SPQR</b> (Sparse Post-Quantum Ratchet) cuts KEM keys into 37/34 erasure-coded chunks; the hybrid Triple Ratchet requires breaking both ECC and ML-KEM. There is no formal proof of SPQR yet.</p>`},
 {id:'attacks', t:'Attacks outside the proved model', h:`<ul><li>Bienstock et al. 2022: rapid repeated compromise.</li><li>Cheval, Jacomme & Richards 2026 (ProVerif):<br>(1) an unset chain key equal to None (spec only);<br>(2) storing an unconfirmed session, including the private signed prekey (libsignal, fixed within a week);<br>(3) replaying a PQXDH message with a <b>low-order Curve25519 point</b> added: a different key, the same secret.</li></ul>
 <div class=card><b>Four conditions for trust</b>: keys erased · randomness fresh · identity keys authenticated (Safety Numbers compared) · stored state bounded. Endpoint spyware and wireless metadata remain out of scope.</div>`}
 ],
 summary:['Symmetric ratchet = FS, DH ratchet = PCS.','PCS needs a passive attacker afterwards.','All 2026 attacks hit stored state, not the KDF chain.'],
 pitfalls:['PQXDH does not make recovery post-quantum.','Safety Numbers detect MitM at setup only.'],
 mnemonic:'"Chain forward, DH heals."',
 links:['crypto','dh']},
/* ---------------------------------------------------------------- */
{id:'osnma', topic:'osnma', title:'Essay: Galileo OSNMA and the receiver\'s clock (Shouaib)',
 lead:'OSNMA authenticates data, not distance – and only if the clock is right.',
 simple:'Galileo signs its navigation messages using TESLA: each message gets a tag made with a key that is revealed a bit later. You must check that a tag arrived before its key became public, which you can only do with a correct clock. If someone sets your clock back, old disclosed keys look secret, and forged messages pass.',
 sections:[
 {id:'tesla', t:'Why TESLA, and how it works', h:`<p>Only 40 bits per 2-second page = <b>600 bits per 30-second sub-frame</b>. An ECDSA P-256 signature is 512 bits, so signing everything is impossible.</p>
 <pre>K_N → … → K_i = H(K_{i+1}) → … → K_0 (root, signed with ECDSA)
sub-frame i: data_i + 40-bit tag MAC(K_i, m_i)   (K_i still secret)
sub-frame i+1: disclose K_i → check the chain, then the buffered tag</pre>
 <img src="img/tesla_timeline.png" alt="TESLA timeline" loading=lazy>
 <div class=warn>Accept a tag only if it <b>arrived before its key was disclosed</b>. The receiver needs |t<sub>local</sub> − t<sub>GST</sub>| &lt; B ≤ 30 s.</div>`},
 {id:'threats', t:'Threats and the clock asymmetry', h:`<table><tr><th>Threat</th><th>Detected?</th></tr><tr><td>Message forgery</td><td>Yes</td></tr><tr><td>Replay / meaconing</td><td>Only via the timing check</td></tr><tr><td>Ranging manipulation</td><td>No</td></tr><tr><td>Jamming</td><td>No</td></tr></table>
 <div class=official><b>2025 Q5.</b> An advanced spoofer copies the authenticated data while slowly drifting amplitude, delay and phase. The physical signal is not authenticated. <i class=so>2025 solution</i></div>
 <table><tr><th>Clock</th><th>Result</th></tr><tr><td><b>Behind</b> true time</td><td>Accepts forgeries – a security failure</td></tr><tr><td>Ahead</td><td>Rejects valid data – availability only</td></tr></table>
 <p>Wang et al. 2026: a receiver with B = 15 s accepted a replay more than 2 days late. Consistency is not correctness: the initial time offset is inherited. Remedies: slow mode, NTS, refusing backward corrections, cross-checking sources.</p>`}
 ],
 summary:['600 bits per sub-frame ⇒ TESLA, not signatures.','Tag must arrive before key disclosure.','Clock behind = security failure; ahead = availability.','Data authenticated, distance not.'],
 pitfalls:['OSNMA does not authenticate your position.','A stricter bound B does not help if the time source itself is manipulated.'],
 mnemonic:'"Behind is bad."',
 links:['auth','sec']},
/* ---------------------------------------------------------------- */
{id:'lab', topic:'lab', title:'The lab project S1–S10',
 lead:'Part II is built on the lab protocols. Know what each session was for and what your group found.',
 simple:'Ten sessions on ESP32-C6 boards: from blinking and sniffing, via stream ciphers and random numbers, to building challenge–response, the 4-way handshake and SAE, and finally jamming.',
 sections:[
 {id:'sessions', t:'Sessions', h:`<table><tr><th>S</th><th>Key points</th></tr><tr><td>1</td><td>ESP32-C6: RISC-V 160 MHz, Wi-Fi 6, BLE, 802.15.4, hardware AES/SHA/ECC, a TRNG. Battery life = weighted average of the TX/RX/sleep currents</td></tr><tr><td>2</td><td>ESP-IDF: <code>app_main()</code> task on FreeRTOS</td></tr>
 <tr><td>3</td><td>RC4 on a lossy channel: a lost frame desynchronises one continuous stream, so each frame needs its own key. WEP: 24-bit IV, FMS attack, linear CRC-32</td></tr><tr><td>4</td><td>TRNG vs PRNG, rejection sampling, endianness</td></tr>
 <tr><td>5</td><td>Promiscuous sniffer: beacons, RSN AKM :2 vs :8, PMF, deauthentication</td></tr><tr><td>6</td><td>Peer-to-peer ping-pong, FSMs, nested switch, Ascon AEAD (MAC header and AD stay visible)</td></tr>
 <tr><td>7</td><td>Challenge–response (Fig. 1)</td></tr><tr><td>8</td><td>4WHS (Fig. 2), offline crack: "Solveig123"</td></tr><tr><td>9</td><td>SAE (Fig. 4/5) on P-256</td></tr><tr><td>10</td><td>Jamming with a USRP B210: DSSS vs OFDM</td></tr></table>`},
 {id:'blueborne', t:'BlueBorne (2025 Q6)', h:`<div class=official><b>2025 Q6.</b> The BlueBorne Bluetooth stack-overflow bugs (2017) are exploitable over the air without pairing. The data overwritten on the stack is the <b>function's return address</b>, which redirects execution to the attacker's code. <i class=so>2025 solution</i></div>`}
 ],
 summary:['Lab protocols = Part II material.','Integrity ≠ replay protection (S8).','EC-SAE implemented without on-curve check.'],
 pitfalls:['Saying the binary is big because of your code – it links OS, Wi-Fi stack and runtime.'],
 mnemonic:'"Sniff, ping, prove, shake, dragon, jam."',
 links:['fsm','hs','sae']}
];

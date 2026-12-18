/* TTM4138 study site – question bank, exam sets, flashcards, glossary, formulas.
   Question fields: id, topic, diff (1 basic, 2 exam, 3 hard), part (I/II/III), type (mcq | num | text),
   q, ref ('chapterId#sectionId' – opens "Show syllabus"), src ('2025 exam' | 'new' | 'old exam').
   mcq: opts [{t, ok, why}] · num: ans, tol (relative), unit, sol · text: model, rubric[] */
window.TTM = window.TTM || {};
TTM.questions = [
/* ---------- Radio ---------- */
{id:'r1',topic:'radio',diff:1,part:'I',type:'text',src:'2025 exam',ref:'radio#fspl',pts:5,q:'Free-space path loss is often stated as "−6 dB per doubling of distance". Which physical law explains this, and how do you get the number 6?',
 model:'The <b>inverse-square law</b>. The power spreads over a sphere of area 4πd², so the power density is ∝ 1/d². Doubling d gives ¼ of the power, and 10·log10(¼) = −6.02 dB (equivalently 20·log10 2).',
 rubric:['Names the inverse-square law','Power spreads over a sphere 4πd², so P ∝ 1/d²','Doubling distance gives ¼ power','10·log10(¼) ≈ −6 dB']},
{id:'r2',topic:'radio',diff:1,part:'I',type:'text',src:'2025 exam',ref:'radio#chan',pts:5,q:'Who initiates handover in a mobile network, and how does this differ from Wi-Fi?',
 model:'The UE measures signal strength and <b>reports</b> it to the network; the <b>network</b> (source base station, possibly with the core) decides and initiates handover to the target cell. In Wi-Fi the <b>station decides</b> itself and re-associates. (In idle mode a mobile phone does cell reselection itself.)',
 rubric:['UE measures and reports','Network decides and initiates','Wi-Fi: the station decides itself']},
{id:'r3',topic:'radio',diff:1,part:'I',type:'text',src:'2025 exam',ref:'radio#chan',pts:5,q:'Which channel(s) must a Wi-Fi station listen to in order to receive the beacons of an AP it has not seen before? Explain.',
 model:'<b>All channels.</b> The AP is configured to one channel and beacons only there, and the station doesn\'t know which one. It scans passively (listening ~100 ms per channel) or actively (probe requests, which reveal information about the device).',
 rubric:['All channels','AP beacons only on its one configured channel','Passive vs active scanning mentioned']},
{id:'r4',topic:'radio',diff:2,part:'I',type:'num',src:'new',ref:'radio#fspl',q:'An attacker replaces an isotropic antenna with a 24 dBi directional antenna. By what factor does the distance at which she can receive the same signal level increase?',ans:15.85,tol:0.05,unit:'×',sol:'Range factor = 10^(G/20) = 10^(24/20) = 10^1.2 ≈ 15.8. A signal readable at 50 m becomes readable at ≈ 800 m.'},
{id:'r5',topic:'radio',diff:2,part:'I',type:'num',src:'new',ref:'radio#fspl',q:'2.4 GHz, transmit power 20 dBm, isotropic antennas, free space. What is the received power in dBm at 50 m? (FSPL at 1 m ≈ 40 dB.)',ans:-54,tol:0.04,unit:'dBm',sol:'FSPL(50 m) = 40 + 20·log10(50) = 40 + 34 = 74 dB. Pr = 20 − 74 = −54 dBm.'},
{id:'r6',topic:'radio',diff:1,part:'I',type:'num',src:'new',ref:'radio#mod',q:'How many bits does one 256-QAM symbol carry?',ans:8,tol:0,unit:'bits',sol:'log2(256) = 8.'},
{id:'r7',topic:'radio',diff:2,part:'I',type:'num',src:'new',ref:'radio#mod',q:'An OFDM system has 48 data subcarriers, 64-QAM, code rate 3/4 and a symbol time of 4 µs. What is the bit rate in Mbit/s?',ans:54,tol:0.01,unit:'Mbit/s',sol:'48 × 6 × 0.75 = 216 bits per 4 µs = 54 Mbit/s (802.11a/g).'},
{id:'r8',topic:'radio',diff:2,part:'I',type:'mcq',src:'new',ref:'radio#jam',q:'In Lab S10, wideband noise was injected into a 20 MHz channel. What was observed?',opts:[
 {t:'OFDM throughput collapsed abruptly while DSSS degraded gradually',ok:1,why:'Correct: OFDM loses whole symbols once many subcarriers are hit; DSSS spreading gives graceful degradation at low rates.'},
 {t:'DSSS collapsed abruptly while OFDM degraded gradually',ok:0,why:'Reversed. DSSS is the robust-but-slow scheme.'},
 {t:'Both schemes were unaffected because the frames were encrypted',ok:0,why:'Encryption does nothing against jamming, which is an availability attack.'},
 {t:'Both schemes degraded identically, since noise affects all modulations alike',ok:0,why:'The lab showed a clear difference in how the two degrade.'}]},
{id:'r9',topic:'radio',diff:1,part:'I',type:'mcq',src:'new',ref:'radio#db',q:'Which is 100 mW expressed in dBm?',opts:[{t:'20 dBm',ok:1,why:'10·log10(100 mW / 1 mW) = 20 dBm.'},{t:'10 dBm',ok:0,why:'10 dBm is 10 mW.'},{t:'30 dBm',ok:0,why:'30 dBm is 1 W.'},{t:'100 dBm',ok:0,why:'dBm is logarithmic; 100 dBm would be 10^7 W.'}]},
/* ---------- Security notions ---------- */
{id:'s1',topic:'sec',diff:1,part:'I',type:'mcq',src:'new',ref:'sec#services',q:'An attacker replays a correctly MAC\'ed message recorded yesterday. Which property is violated if the receiver accepts it?',opts:[
 {t:'Entity authentication (liveness)',ok:1,why:'The message is authentic but not fresh; the sender is not shown to be present now.'},
 {t:'Message integrity',ok:0,why:'The content is unchanged, so integrity holds.'},
 {t:'Message origin authentication',ok:0,why:'It really was produced by the key holder, so origin holds.'},
 {t:'Confidentiality of the content',ok:0,why:'Replaying reveals nothing new about the content.'}]},
{id:'s2',topic:'sec',diff:1,part:'I',type:'mcq',src:'new',ref:'sec#attacks',q:'A protocol uses a counter as its challenge. An attacker queries the device in advance for future counter values. What is this called?',opts:[
 {t:'Preplay attack',ok:1,why:'Predictable challenges let the attacker obtain responses in advance.'},{t:'Reflection attack',ok:0,why:'Reflection sends a party its own message back.'},
 {t:'Downgrade attack',ok:0,why:'Downgrade forces a weaker version or algorithm.'},{t:'Meaconing attack',ok:0,why:'Meaconing rebroadcasts navigation signals.'}]},
{id:'s3',topic:'sec',diff:2,part:'I',type:'text',src:'new',ref:'sec#special',pts:5,q:'Explain the difference between wiretapping and eavesdropping, and why the difference matters for wireless security.',
 model:'A <b>wiretap</b> is a physical attachment to a cable: it is invasive, needs access and can leave traces. <b>Eavesdropping</b> on radio needs only an antenna: it is non-invasive, undetectable and possible from a distance (extended further by antenna gain). So wireless systems must assume every frame is recorded, and protect content cryptographically.',
 rubric:['Wiretap = physical, invasive, needs access','Eavesdrop = passive radio, non-invasive, undetectable','Distance / antenna gain','Consequence: assume everything is recorded']},
{id:'s4',topic:'sec',diff:2,part:'I',type:'mcq',src:'new',ref:'sec#services',q:'Why can a MAC (shared symmetric key) never give non-repudiation?',opts:[
 {t:'Either key holder could have produced the tag',ok:1,why:'With a shared key, the receiver could have made the tag itself, so a judge can\'t tell who did.'},
 {t:'MAC tags are too short to be legally binding',ok:0,why:'Length is not the issue; symmetry is.'},
 {t:'MACs do not protect the integrity of the message',ok:0,why:'MACs do protect integrity.'},
 {t:'MAC keys are derived from passwords and can be guessed',ok:0,why:'MAC keys need not come from passwords.'}]},
{id:'s5',topic:'sec',diff:2,part:'I',type:'text',src:'new',ref:'sec#adv',pts:5,q:'Explain the difference between an online and an offline dictionary attack, and why protocol designers care so much about it.',
 model:'<b>Online</b>: each guess is a protocol run with an honest party. It is slow, visible and can be rate-limited or locked out. <b>Offline</b>: the attacker records a transcript once and tests guesses on her own hardware at full speed, invisibly (WPA2: millions of guesses in minutes). A good PAKE makes the transcript useless for testing, leaving only online guessing.',
 rubric:['Online = one guess per real run, detectable, rate-limited','Offline = record once, test locally at full speed','Example (WPA2 / PAKE)']},
/* ---------- Crypto ---------- */
{id:'c1',topic:'crypto',diff:1,part:'I',type:'text',src:'2025 exam',ref:'crypto#fs',pts:5,q:'Define forward secrecy and post-compromise security.',
 model:'<b>Forward secrecy</b>: knowledge of the long-term key does not reveal past session keys. <b>Post-compromise security</b>: restricting the consequences to communication security if one party has been compromised, i.e. security is restored for future communication once fresh randomness is mixed in (attacker passive).',
 rubric:['FS: long-term key leak does not reveal past sessions','PCS: security recovers after compromise','Mechanisms: ephemeral DH + erasure / DH ratchet']},
{id:'c2',topic:'crypto',diff:2,part:'I',type:'text',src:'new',ref:'crypto#aead',pts:5,q:'Explain why reusing a (key, nonce) pair in AES-CTR or AES-CCMP is catastrophic.',
 model:'CTR generates keystream = AES<sub>K</sub>(nonce ‖ counter) and C = P ⊕ keystream. The same (K, N) gives the same keystream, so C1 ⊕ C2 = P1 ⊕ P2. Known plaintext (headers) then reveals the other plaintext, and with GCMP or TKIP forgeries become possible. KRACK forced exactly this by resetting the packet number.',
 rubric:['Keystream depends only on (K, N)','C1 ⊕ C2 = P1 ⊕ P2','Known plaintext recovers the other','Example: KRACK / WEP']},
{id:'c3',topic:'crypto',diff:1,part:'I',type:'mcq',src:'new',ref:'crypto#aead',q:'Which statement about an AEAD nonce is correct?',opts:[
 {t:'It must be unique per key but may be sent in clear',ok:1,why:'Uniqueness is the requirement; secrecy is not.'},{t:'It must be secret, or the ciphertext can be decrypted',ok:0,why:'Nonces are usually sent in clear.'},
 {t:'It must be derived from the password for each frame',ok:0,why:'There is no such requirement.'},{t:'It can be reused freely as long as the key is long',ok:0,why:'Reuse breaks CTR-based schemes regardless of key length.'}]},
{id:'c4',topic:'crypto',diff:2,part:'I',type:'mcq',src:'new',ref:'crypto#rng',q:'You need a uniform value in {0,…,99} from random bytes. Which method is correct?',opts:[
 {t:'Mask the byte to 0–127 and retry when the value is ≥ 100',ok:1,why:'Rejection sampling gives an exactly uniform result.'},{t:'Take the byte mod 100',ok:0,why:'Values 0–55 then appear more often (256 is not a multiple of 100).'},
 {t:'Take the byte and divide it by 2.56',ok:0,why:'Rounding gives a non-uniform distribution.'},{t:'Use the lowest two decimal digits of the system time',ok:0,why:'This is predictable, not random.'}]},
{id:'c5',topic:'crypto',diff:2,part:'I',type:'mcq',src:'new',ref:'crypto#kdf',q:'WPA2 uses PBKDF2 with 4096 iterations and the SSID as salt. What does this achieve against an attacker with a captured handshake?',opts:[
 {t:'Each guess costs more, and precomputed tables only work for one SSID',ok:1,why:'Iterations give a constant slow-down; the salt defeats generic tables. Offline guessing still works.'},{t:'Offline guessing becomes impossible',ok:0,why:'No: the MIC test still works for each guess.'},
 {t:'It gives forward secrecy',ok:0,why:'The PMK is static, so there is no FS.'},{t:'The password can no longer be guessed online',ok:0,why:'PBKDF2 does not affect online guessing.'}]},
{id:'c6',topic:'crypto',diff:1,part:'I',type:'mcq',src:'new',ref:'crypto#ascon',q:'Which is NOT a reason the lab uses Ascon?',opts:[
 {t:'It is the cipher mandated by WPA3-Personal',ok:1,why:'WPA3-Personal uses AES-CCMP; Ascon is the lab\'s simplification.'},{t:'It is lightweight',ok:0,why:'This is a stated reason (L5.1).'},
 {t:'One construction serves all modes',ok:0,why:'This is a stated reason.'},{t:'It is inverse-free and single-pass',ok:0,why:'This is a stated reason.'}]},
/* ---------- DH ---------- */
{id:'d1',topic:'dh',diff:1,part:'III',type:'text',src:'2025 exam',ref:'dh#ec',pts:2,q:'Give three advantages of using an elliptic-curve group instead of a MODP group.',model:'For similar security: (1) smaller key size, (2) faster computation, (3) shorter messages. (Also less energy, which matters for IoT.)',rubric:['Smaller keys','Faster computation','Shorter messages']},
{id:'d2',topic:'dh',diff:2,part:'III',type:'text',src:'2025 exam',ref:'dh#modp',pts:3,q:'Describe a procedure for generating a safe prime p, and state its advantage.',
 model:'(1) Generate a large random odd r. (2) If r passes a probabilistic primality test, set q = r; otherwise go to (1). (3) If p = 2q + 1 passes the primality test, accept p; otherwise go to (1). <b>Advantage</b>: the order of the multiplicative group has a large prime factor, which resists attacks such as Pollard\'s p−1 / Pohlig–Hellman; the only subgroups have order 1, 2, q and 2q, so validation is easy.',
 rubric:['Random odd r, probabilistic primality test','q = r, test p = 2q + 1','Repeat on failure','Advantage: large prime factor ⇒ resists Pollard p−1 / small subgroups']},
{id:'d3',topic:'dh',diff:2,part:'I',type:'num',src:'new',ref:'dh#basic',q:'p = 23, g = 2. Alice\'s secret a = 6, Bob\'s secret b = 7. What is the shared key g^(ab) mod 23?',ans:6,tol:0,unit:'',sol:'A = 2^6 mod 23 = 18, B = 2^7 mod 23 = 13. K = 13^6 mod 23 = 6 = 18^7 mod 23.'},
{id:'d4',topic:'dh',diff:2,part:'I',type:'mcq',src:'new',ref:'dh#modp',q:'p = 23 is a safe prime (q = 11). You receive y = 22. What should you do?',opts:[
 {t:'Reject it: y has order 2, so y^q ≠ 1',ok:1,why:'22 = −1 mod 23 and (−1)^11 = −1, so y is not in the order-11 subgroup and the key would be ±1.'},{t:'Accept it: it lies in 1 < y < p',ok:0,why:'The range check alone is not sufficient.'},
 {t:'Accept it: every element of Z*23 is safe',ok:0,why:'Small-subgroup elements are not safe.'},{t:'Square it first, then accept it',ok:0,why:'Silently modifying the peer\'s value breaks the protocol.'}]},
{id:'d5',topic:'dh',diff:3,part:'I',type:'mcq',src:'new',ref:'dh#hard',q:'Which ordering of assumption strength is correct (strongest assumption first)?',opts:[
 {t:'DDH hard, then CDH hard, then DLP hard',ok:1,why:'Solving DLP solves CDH, which solves DDH; so assuming DDH is hard assumes the most.'},{t:'DLP hard, then CDH hard, then DDH hard',ok:0,why:'Reversed.'},
 {t:'CDH hard, then DDH hard, then DLP hard',ok:0,why:'DDH is implied by neither of the others.'},{t:'All three are equivalent in every group',ok:0,why:'DDH is easy in some groups where CDH is believed hard.'}]},
{id:'d6',topic:'dh',diff:2,part:'I',type:'mcq',src:'new',ref:'dh#ec',q:'Why must received EC points be validated even on the prime-order curve P-256?',opts:[
 {t:'An off-curve point can confine the computation to a weak curve',ok:1,why:'This is the invalid-curve attack: the formulas don\'t use b, so a point on another curve leaks the scalar.'},{t:'P-256 has many small subgroups',ok:0,why:'P-256 has prime order, so no small subgroups.'},
 {t:'Points must be compressed before use',ok:0,why:'Compression is an encoding choice, not a security check.'},{t:'The x-coordinate may be negative',ok:0,why:'Coordinates are field elements mod p.'}]},
{id:'d7',topic:'dh',diff:3,part:'I',type:'num',src:'new',ref:'dh#modp',q:'p = 23, q = 11. Compute 18^11 mod 23. (Tells you whether 18 is in the order-11 subgroup.)',ans:1,tol:0,unit:'',sol:'18 = 2^6 and 2 has order 11, so 18^11 = (2^11)^6 = 1. 18 is in the subgroup: accept.'},
/* ---------- Auth / ZK ---------- */
{id:'a1',topic:'auth',diff:2,part:'I',type:'text',src:'new',ref:'auth#iff',pts:5,q:'Why can no challenge–response protocol (like IFF) prevent relay attacks? What would?',
 model:'A relay attacker simply forwards the challenge to a real friend elsewhere and returns the friend\'s valid answer. The cryptography proves "someone holding K answered", not where that party is. Only timing, i.e. <b>distance bounding</b> (the speed of light limits the round-trip time), can detect it.',
 rubric:['Attacker forwards challenge and answer','Crypto proves who, not where','Distance bounding / timing']},
{id:'a2',topic:'auth',diff:2,part:'I',type:'mcq',src:'new',ref:'auth#schnorr',q:'In Schnorr identification, why must the prover send the commitment c before seeing the challenge b?',opts:[
 {t:'Knowing b first, anyone can forge a transcript with c = g^a·x^(−b)',ok:1,why:'This is exactly the simulator; the order is what makes a real run convincing.'},{t:'The commitment is needed to compute the secret w',ok:0,why:'w is the prover\'s fixed secret.'},
 {t:'It saves one message in the protocol',ok:0,why:'The order has nothing to do with the message count.'},{t:'The verifier needs c to choose a random b',ok:0,why:'b is chosen independently of c.'}]},
{id:'a3',topic:'auth',diff:2,part:'III',type:'text',src:'2025 exam',ref:'auth#commit',pts:5,q:'The lab SAE commits to r with s = r + m mod q (m uniform). The 2025 variant uses s = g^r mod p. Characterise the difference in commitment hiding.',
 model:'<b>Perfect (unconditional) vs computational hiding.</b> r + m with a uniform m is a one-time pad over Z<sub>q</sub>: every r is equally likely given s. g<sup>r</sup> determines r uniquely, so r is hidden only by the hardness of the DLP (and that commitment is perfectly binding).',
 rubric:['r+m: perfectly / unconditionally hiding (one-time pad)','g^r: computationally hiding (DLP)','g^r is perfectly binding']},
{id:'a4',topic:'auth',diff:2,part:'II',type:'mcq',src:'new',ref:'auth#lab7',q:'In the lab challenge–response protocol, what prevents an attacker from reflecting A\'s own m3 back to A as m4?',opts:[
 {t:'Message number and ordered identities in the authenticated header',ok:1,why:'A reflected m3 reads (3, A, B), but A expects (4, B, A).'},{t:'The AEAD nonce being random',ok:0,why:'A random nonce does not distinguish the direction.'},
 {t:'The secrecy of the challenge r1',ok:0,why:'Secrecy of r1 does not prevent reflection.'},{t:'The session key sk sent in m6',ok:0,why:'That comes too late, and is itself a design flaw.'}]},
{id:'a5',topic:'auth',diff:3,part:'I',type:'num',src:'new',ref:'auth#schnorr',q:'Schnorr with p = 23, q = 11, g = 2, w = 3, r = 5, challenge b = 4. What is the response a?',ans:6,tol:0,unit:'',sol:'a = r + b·w mod q = 5 + 12 = 17 mod 11 = 6. Check: g^6 = 18 and c·x^b = 9·8^4 = 18 (mod 23).'},
/* ---------- Wi-Fi ---------- */
{id:'w1',topic:'wifi',diff:1,part:'I',type:'mcq',src:'new',ref:'wifi#arch',q:'Which 802.11 frames are never protected, not even with PMF?',opts:[
 {t:'Control frames such as ACK, RTS and CTS',ok:1,why:'Control frames have neither integrity nor encryption.'},{t:'Deauthentication frames',ok:0,why:'These are protected with PMF.'},
 {t:'Unicast data frames',ok:0,why:'These are protected with the TK.'},{t:'Broadcast data frames',ok:0,why:'These are protected with the GTK.'}]},
{id:'w2',topic:'wifi',diff:2,part:'I',type:'text',src:'new',ref:'wifi#dot1x',pts:5,q:'Describe the three roles in 802.1X and the controlled/uncontrolled port concept in a WLAN.',
 model:'<b>Supplicant</b> (station), <b>authenticator</b> (AP, which relays EAP), <b>authentication server</b> (RADIUS/AAA, which decides). Before success, only EAP (EAPOL) frames pass the <b>uncontrolled port</b>. The <b>controlled port</b> opens after EAP-Success and the 4WHS. In a WLAN each association is a virtual port (many-to-one). The MSK in the RADIUS Accept gives the PMK.',
 rubric:['Three roles named correctly','AP only relays EAP','Uncontrolled vs controlled port','Virtual port per association / MSK → PMK']},
{id:'w3',topic:'wifi',diff:1,part:'I',type:'mcq',src:'new',ref:'wifi#modes',q:'In WPA3-Personal, where does SAE run?',opts:[
 {t:'In the 802.11 Authentication frames, before association',ok:1,why:'It replaces Open System authentication.'},{t:'Inside the EAPOL-Key frames of the 4WHS',ok:0,why:'The 4WHS runs after SAE.'},
 {t:'Inside EAP, through a RADIUS server',ok:0,why:'That is Enterprise mode.'},{t:'In beacon frames, before scanning',ok:0,why:'Beacons are broadcast and unauthenticated.'}]},
{id:'w4',topic:'wifi',diff:2,part:'I',type:'text',src:'new',ref:'wifi#disc',pts:5,q:'Why does a captive portal provide no security for the user\'s traffic, even though users must log in?',
 model:'The portal authenticates the <b>user to the operator</b> (access control, billing). The link stays open and unencrypted, so anyone can eavesdrop. Admission is tied to the MAC/IP address, which can be spoofed. Nothing authenticates the network to the user (an evil twin can show the same page). Use a VPN or TLS end to end.',
 rubric:['Authenticates user to operator only','No link encryption','MAC spoofing of admitted client','No AP authentication / evil twin / VPN']},
{id:'w5',topic:'wifi',diff:2,part:'I',type:'mcq',src:'new',ref:'wifi#arch',q:'What does PMF (802.11w) protect against?',opts:[
 {t:'Forged deauthentication and disassociation frames',ok:1,why:'PMF authenticates these management frames.'},{t:'Jamming of the channel',ok:0,why:'No crypto stops jamming.'},
 {t:'Offline dictionary attacks on WPA2',ok:0,why:'The handshake is still crackable.'},{t:'Tracking by probe requests',ok:0,why:'Probe requests are sent before any keys exist.'}]},
/* ---------- 4WHS ---------- */
{id:'h1',topic:'hs',diff:1,part:'II',type:'mcq',src:'new',ref:'hs#msgs',q:'Why is m1 of the 4-way handshake not protected?',opts:[
 {t:'The session key needs nS, which the AP does not yet have',ok:1,why:'KS/KA = prf(PMK, S, A, nA, nS), and nS arrives only in m2.'},{t:'m1 contains nothing worth protecting',ok:0,why:'An attacker can modify nA; it is just detected later.'},
 {t:'Protection would make the handshake too slow',ok:0,why:'Speed is not the reason.'},{t:'The PMK must not be used before association',ok:0,why:'The PMK is used to derive the keys.'}]},
{id:'h2',topic:'hs',diff:2,part:'II',type:'text',src:'2025 exam',ref:'hs#props',pts:10,q:'m1 is unprotected. Can Malice use this for a chosen-message attack, i.e. get the AP or the station to tag a message of her choice?',
 model:'<b>No.</b> If Malice modifies nA in m1, the station derives KS with the wrong ñA, so KS ≠ KA and A detects it when checking the tag on m2. The tagged m2 does not repeat any value from the possibly forged m1. A constructs m3 from its own original values. Each tag covers only values its maker chose or has verified.',
 rubric:['Answer: no','Modified nA ⇒ KS ≠ KA ⇒ m2 tag fails at A','m2 does not echo values from m1','m3 uses A\'s own values']},
{id:'h3',topic:'hs',diff:2,part:'II',type:'text',src:'2025 exam',ref:'hs#lost',pts:10,q:'Using your FSMs: what happens if m2 is lost? Propose a solution.',
 model:'The Authenticator times out and resends m1. The Supplicant is in Wait_m3 with no timeout, so it discards m1 as unexpected. The Authenticator eventually reaches Fail, and the Supplicant is <b>stuck</b>. Solutions: (a) a timeout and resend of m2 in the Supplicant, with timeout values carefully matched to the Authenticator\'s; or (b) the Supplicant starts over (new nS, new m2) whenever it receives an m1. <i class=sm>Own addition: (b) must never reinstall keys, and it opens a DoS because m1 is unauthenticated.</i>',
 rubric:['A resends m1 after timeout','S in Wait_m3 drops m1 ⇒ stuck / deadlock','Fix 1: supplicant timeout with matched values','Fix 2: restart on m1']},
{id:'h4',topic:'hs',diff:1,part:'II',type:'mcq',src:'new',ref:'hs#offline',q:'Why does the WPA2 offline dictionary attack work?',opts:[
 {t:'A guess fixes the PMK and every other MIC input is public',ok:1,why:'Nonces and addresses are in the captured frames, so each guess can be tested against the MIC.'},{t:'The PMK is sent in clear inside m3',ok:0,why:'The PMK is never sent.'},
 {t:'The nonces are predictable counters',ok:0,why:'The nonces are random; they are simply public.'},{t:'AES-CCMP is broken',ok:0,why:'The attack does not touch the data cipher.'}]},
{id:'h5',topic:'hs',diff:2,part:'II',type:'mcq',src:'new',ref:'hs#krack',q:'What exactly goes wrong in KRACK?',opts:[
 {t:'A retransmitted M3 makes the station reinstall the PTK and reset its nonce',ok:1,why:'The same (TK, nonce) is reused, giving keystream reuse.'},{t:'The attacker learns the PMK from M3',ok:0,why:'No keys are learned directly.'},
 {t:'The MIC of M3 can be forged by the attacker',ok:0,why:'The retransmitted M3 is genuine.'},{t:'The AP sends the GTK unencrypted',ok:0,why:'The GTK is encrypted under the KEK.'}]},
{id:'h6',topic:'hs',diff:2,part:'II',type:'text',src:'new',ref:'hs#props',pts:5,q:'Does the 4-way handshake give forward secrecy? Justify.',
 model:'<b>No.</b> PTK = KDF(PMK, nonces, addresses). The nonces and addresses are public, so anyone who later learns the PMK (or the passphrase) and has a recording can recompute every past PTK. A new PTK per run is rekeying, not FS. FS needs ephemeral DH whose secrets are erased.',
 rubric:['No','PTK depends only on PMK + public values','Recording + PMK ⇒ all past keys','Rekeying ≠ FS']},
{id:'h7',topic:'hs',diff:3,part:'II',type:'text',src:'new',ref:'hs#props',pts:5,q:'What happens if the AP\'s nonce nA is a constant (e.g. because of a broken RNG), while nS is still random?',
 model:'The keys are still fresh, because nS changes, so the station gets a fresh key. But the <b>AP</b> loses its own freshness guarantee: it can no longer be sure that m2 was made in response to this run. If the station\'s nS ever repeats (or the attacker has an old m2 for the same nS), a replayed m2 verifies. Each side should trust only its own randomness.',
 rubric:['Key still fresh via nS','AP loses liveness guarantee of STA','Replay of old m2 possible if nS repeats','Each side relies on its own nonce']},
{id:'h8',topic:'hs',diff:2,part:'I',type:'num',src:'new',ref:'hs#offline',q:'A dictionary of 3.59 million passwords is tested at 10 000 guesses per second. How many minutes does a full pass take?',ans:5.98,tol:0.03,unit:'min',sol:'3 590 000 / 10 000 = 359 s ≈ 6.0 minutes.'},
/* ---------- FSM ---------- */
{id:'f1',topic:'fsm',diff:1,part:'II',type:'mcq',src:'new',ref:'fsm#blocks',q:'In a Mealy-style protocol FSM, where are actions written?',opts:[
 {t:'On the transition, after the slash: event [guard] / action',ok:1,why:'"Nothing happens within a node."'},{t:'Inside the state circles',ok:0,why:'That is Moore style, which the course does not use.'},
 {t:'In a separate table beside the diagram',ok:0,why:'A legend lists them, but each action belongs on its edge.'},{t:'Only at the terminal states',ok:0,why:'Actions occur on every edge.'}]},
{id:'f2',topic:'fsm',diff:2,part:'II',type:'mcq',src:'new',ref:'fsm#blocks',q:'Why use an EFSM rather than a plain FSM for retries?',opts:[
 {t:'A counter variable avoids one state per retry',ok:1,why:'This avoids state explosion; guards test k.'},{t:'EFSMs can handle infinitely many states',ok:0,why:'An EFSM is still finite if its variable domains are finite.'},
 {t:'Plain FSMs cannot have timers',ok:0,why:'Timer events can exist in either.'},{t:'EFSMs remove the need for guards',ok:0,why:'EFSMs use guards on their variables.'}]},
{id:'f3',topic:'fsm',diff:2,part:'II',type:'text',src:'2025 exam',ref:'fsm#q9',pts:15,q:'Draw separate FSMs for the Authenticator and the Supplicant of the 4WHS with these constraints. Authenticator: (a) start in Idle; (b) drop malformed/unexpected messages; (c) resend after a timeout, retry counter k; (d) k > 3 ⇒ Fail; (e) bad m2 tag ⇒ Fail; (f) bad m4 tag ⇒ Fail, otherwise install keys ⇒ Success. Supplicant: (a) drop malformed; (b) bad m3 tag ⇒ Fail; (c) good m3 and keys not installed ⇒ install ⇒ Success; (d) no timeouts.',
 model:'<b>Authenticator</b>: Idle –recv(assoc)/nA∈R, send m1, k←0, start T→ Wait_m2. Wait_m2: recv(m2)[tag ok]/derive KA, send m3, k←0, restart T → Wait_m4; timeout[k≤3]/resend m1, k++ ↺; timeout[k>3] → Fail; recv(m2)[tag fails] → Fail; recv(x)[malformed] / drop ↺. Wait_m4: recv(m4)[ok]/install → Success; timeout[k≤3]/resend m3 ↺; [k>3] or bad tag → Fail.<br><b>Supplicant</b>: Idle –recv(m1)[ok]/nS∈R, derive KS, send m2→ Wait_m3. Wait_m3: recv(m3)[tag ok ∧ ¬installed]/send m4, install → Success; recv(m3)[tag fails] → Fail; malformed / drop ↺.<br>Official: "FSMs may have different internal structures but produce equivalent external behaviour." See the figures under Show syllabus.',
 rubric:['Two separate graphs with start arrows','Every edge labelled event [guard] / action','Timeout with retry counter, k > 3 ⇒ Fail','Integrity failures ⇒ Fail as specified','Drop self-loops for malformed messages','Install keys only once; Success/Fail terminal states','Legend of events and variables']},
{id:'f4',topic:'fsm',diff:3,part:'II',type:'text',src:'new',ref:'fsm#q9',pts:5,q:'In the 2025 Q9 model, what happens if m4 is lost? Why is this outcome worse than a clean failure?',
 model:'The Authenticator times out and resends m3. The Supplicant is already in Success and drops it. After k > 3 the Authenticator goes to Fail while the Supplicant believes it succeeded: an <b>inconsistent ending</b>. The station thinks it is connected and sends encrypted data the AP won\'t accept. Fix: in Success, answer a duplicate m3 with m4 again, <b>without reinstalling keys</b> (the KRACK guard).',
 rubric:['A resends m3, S in Success drops it','A Fail vs S Success = inconsistent','Fix: resend m4 without reinstalling']},
{id:'f5',topic:'fsm',diff:2,part:'II',type:'text',src:'2025 exam',ref:'fsm#labfsm',pts:5,q:'Recall the FSMs your group designed for the 4WHS in the lab, labelled with states and transitions (preferably Event/Response).',
 model:'Individual answer expected. Your group: AP_IDLE → (START / send m1) → AP_WAIT_M2 → (RX_OK / derive ks, send m3) → AP_WAIT_M4 → (RX_OK / accept) → AP_DONE; TIMEOUT[retries=N] → AP_ERROR; RX_DUP, RX_BADVAL, RX_INVALID / drop or resend. STA_IDLE → (RX_OK m1 / send m2) → STA_WAIT_M3 → (RX_OK, nA matches / send m4) → STA_DONE (duplicate m3 ⇒ resend m4, no reinstall). Events: RECEIVED_FRAME; internal START, TIMEOUT, RX_OK, RX_DUP, RX_BADVAL, RX_INVALID.',
 rubric:['States named','Transitions as Event / Response','Error and timeout handling included','Event list / legend']},
/* ---------- SAE ---------- */
{id:'e1',topic:'sae',diff:2,part:'III',type:'text',src:'2025 exam',ref:'sae#v2025',pts:4,q:'2025 variant: sa = g^ra, ta = h^ra, sb = g^rb, tb = h^rb with h = hash2groupelement(w, A, B); ka = t̃b^ra, kb = t̃a^rb. Show that both parties compute the same PMK when nothing is modified.',
 model:'(1) Honest run: s̃a = sa, s̃b = sb, t̃a = ta, t̃b = tb. (2) ka = t̃b<sup>ra</sup> = (h<sup>rb</sup>)<sup>ra</sup> = h<sup>ra·rb</sup>. (3) kb = t̃a<sup>rb</sup> = (h<sup>ra</sup>)<sup>rb</sup> = h<sup>ra·rb</sup>. So ka = kb = k, and both compute PMK = prf(k, sa·sb mod p, ta·tb mod p); m3 and m4 verify.',
 rubric:['States the honest-run assumption','ka = h^(ra·rb)','kb = h^(ra·rb)','Concludes the same PMK / confirms verify']},
{id:'e2',topic:'sae',diff:2,part:'III',type:'text',src:'2025 exam',ref:'sae#v2025',pts:4,q:'Why can Malice not modify m1 or m2 without being detected?',
 model:'Modifications of m1 or m2 fail to verify when m3 or m4 is checked. A changed s or t changes the key computed by the receiver and/or the transcript inside the prf, so the confirm made by one side doesn\'t match what the other side computes.',
 rubric:['Changed commit ⇒ different key and/or transcript','Detected at m3/m4 verification']},
{id:'e3',topic:'sae',diff:3,part:'III',type:'text',src:'2025 exam',ref:'sae#v2025',pts:7,q:'Show that Malice cannot run an offline dictionary attack on recorded transcripts of the 2025 variant.',
 model:'Malice knows all four messages. Suppose she guesses the right w and so computes the right h. To check the guess she knows ta = h<sup>x</sup> and tb = h<sup>y</sup>, but needs one of the exponents x or y. That means guessing a random exponent (infeasible) or solving the discrete log in the order-q subgroup (hard). Without x or y, neither m3 nor m4 can test h, because that requires ka or kb first: the same problem. Accumulating runs doesn\'t help, since the values are independent. Offline verification requires solving the DH problem: "Malice is stumped". (Precisely: deciding whether (g, sa, h, ta) is a DH tuple, i.e. DDH.) Online she gets only one guess per run.',
 rubric:['Lists what Malice has','Guess ⇒ candidate h','Test needs x / y or k','= DLP / DH problem in the order-q subgroup','More runs don\'t help','Online: one guess per run']},
{id:'e4',topic:'sae',diff:2,part:'III',type:'text',src:'new',ref:'sae#correct',pts:4,q:'Show the correctness of MP-SAE (lab Fig. 5): ka = (g^s̃b · t̃b)^ra, kb = (g^s̃a · t̃a)^rb.',
 model:'Honest run. g<sup>sb</sup>·tb = g<sup>rb+mb</sup>·g<sup>−mb</sup> = g<sup>rb</sup> (the mask cancels; exponents mod q). ka = (g<sup>rb</sup>)<sup>ra</sup> = g<sup>ra·rb</sup>. Symmetrically, g<sup>sa</sup>·ta = g<sup>ra</sup>, so kb = g<sup>ra·rb</sup> = ka. Both confirms are computed with the same key over the same four values, so the verifications succeed.',
 rubric:['Mask cancels: g^s·t = g^r','ka = g^(ra·rb) = kb','Confirms verify']},
{id:'e5',topic:'sae',diff:2,part:'II',type:'mcq',src:'new',ref:'sae#correct',q:'Why must the mask m be erased immediately in SAE?',opts:[
 {t:'With m and the public s, r = s − m, so the session key follows',ok:1,why:'A later memory leak would expose that session and remove its forward secrecy.'},{t:'m is needed by the peer and must not be reused',ok:0,why:'The peer never needs m.'},
 {t:'Keeping m wastes memory on the ESP32',ok:0,why:'Memory is not the reason.'},{t:'m reveals the password directly',ok:0,why:'It reveals r, and through it the session key, not the password directly.'}]},
{id:'e6',topic:'sae',diff:3,part:'II',type:'text',src:'new',ref:'sae#valid',pts:5,q:'In the lab abstraction both confirms are prf(k, sa, ta, sb, tb), so va = vb. Describe the resulting attack and a fix.',
 model:'<b>Reflection</b>. Malice, impersonating B, sends any commit c2 and waits for A\'s confirm c3 = va. She sends it back as c4. A checks va =? ṽb, which matches, and wrongly concludes the peer knows the password. Malice gets no usable key (the 4WHS would fail later), but SAE\'s authentication claim is broken. Fix: asymmetric confirms (each side puts its own commit first, as in the IEEE standard and the 2025 variant), or a role identifier or send-confirm counter in the prf input. <i class=sm>Rundown ‡ analysis</i>',
 rubric:['Identifies reflection','va = vb lets c3 be echoed','Consequence: false authentication, no key','Fix: asymmetric confirms / role id']},
{id:'e7',topic:'sae',diff:2,part:'I',type:'mcq',src:'new',ref:'sae#dragonblood',q:'Which Dragonblood attack brings back the WPA2 offline dictionary attack?',opts:[
 {t:'A transition-mode downgrade via a rogue WPA2-only AP',ok:1,why:'The client runs a WPA2 handshake with the same password, which can then be cracked offline.'},{t:'A cache side channel on hunting-and-pecking',ok:0,why:'That leaks partial information over many observations; it is not a WPA2 fallback.'},
 {t:'Anti-clogging token flooding',ok:0,why:'That is a DoS.'},{t:'An invalid-curve point in the commit',ok:0,why:'That targets missing validation.'}]},
{id:'e8',topic:'sae',diff:3,part:'III',type:'text',src:'new',ref:'sae#offline',pts:5,q:'Variant: SAE without a mask, i.e. s = r and t = 1. What goes wrong?',
 model:'The commit reveals r directly. For a guessed g′, Malice computes k′ = (g′<sup>sb</sup>)<sup>ra</sup> from public values and checks it against the recorded confirm, so the <b>offline dictionary attack</b> is back. There is also no FS (r is public), and any eavesdropper with the password gets the key.',
 rubric:['r public','Guess ⇒ compute k ⇒ test confirm offline','No FS / password reveals key']},
/* ---------- Mobile ---------- */
{id:'m1',topic:'mobile',diff:1,part:'I',type:'text',src:'2025 exam',ref:'mobile#5g',pts:5,q:'Why are IMSI catchers still a problem with non-standalone (NSA) 5G?',
 model:'NSA 5G radio is anchored in a <b>4G core</b>, so 4G identity handling applies. The phone can be asked for its IMSI in clear, or downgraded, and the GUTI is not mandatorily refreshed (one operator kept the same GUTI for more than 10 days). SUCI and the other 5G protections exist only in standalone 5G.',
 rubric:['NSA uses the 4G core','IMSI can be requested in clear / downgrade','SUCI etc. only in SA']},
{id:'m2',topic:'mobile',diff:2,part:'I',type:'mcq',src:'new',ref:'mobile#eps',q:'What does verifying AUTN give the UE in EPS-AKA?',opts:[
 {t:'Network authentication (MAC) and freshness (SQN)',ok:1,why:'The MAC proves the network knows K, and the SQN window rejects replays.'},{t:'Encryption of the IMSI',ok:0,why:'AKA doesn\'t conceal the IMSI.'},
 {t:'Authentication of the UE to the network',ok:0,why:'That is RES = XRES, checked by the network.'},{t:'User-plane integrity protection',ok:0,why:'4G has no user-plane integrity.'}]},
{id:'m3',topic:'mobile',diff:2,part:'I',type:'text',src:'new',ref:'mobile#5g',pts:5,q:'Explain what "increased home control" means in 5G-AKA and why it was introduced.',
 model:'In 4G the home network handed XRES and K<sub>ASME</sub> to the visited MME and trusted its report, which enabled billing fraud by dishonest roaming partners. In 5G the AUSF (home) keeps XRES*, gives the SEAF only HXRES* = SHA-256(RAND ‖ XRES*) for a local check, verifies RES* itself, and releases the SUPI and K<sub>SEAF</sub> only after success. The keys are bound to the serving network name.',
 rubric:['4G problem: home trusts visited network','5G: AUSF verifies RES* itself','HXRES* for the local check','SUPI/K_SEAF released only after success']},
{id:'m4',topic:'mobile',diff:2,part:'I',type:'mcq',src:'new',ref:'mobile#suci',q:'Why does the UE use a fresh ephemeral key for every SUCI?',opts:[
 {t:'So two SUCIs of the same subscriber cannot be linked',ok:1,why:'A fixed key would give identical ciphertexts, i.e. just a new stable identifier.'},{t:'So the home network can decrypt without its private key',ok:0,why:'The SIDF always uses its private key.'},
 {t:'So the SUCI becomes shorter',ok:0,why:'Length is not the reason.'},{t:'So the visited network can recover the SUPI',ok:0,why:'The visited network must not recover it.'}]},
{id:'m5',topic:'mobile',diff:3,part:'III',type:'text',src:'new',ref:'mobile#eps',pts:5,q:'Variant: AKA without SQN (AUTN = MAC over RAND only). What attack becomes possible?',
 model:'The UE can no longer tell a fresh challenge from an old one. A false base station replays a recorded (RAND, AUTN), the MAC verifies, and the UE "authenticates" the network. Network authentication is lost, and with it the 3G+ protection against false base stations. Keys derived from the old RAND are the same as before, which helps an attacker who learned them.',
 rubric:['No freshness for the network','Replay of old vector accepted','Network authentication lost / false BS']},
{id:'m6',topic:'mobile',diff:2,part:'I',type:'text',src:'new',ref:'mobile#suci',pts:5,q:'Explain the "fundamental problem" of subscriber privacy and how SUCI solves it.',
 model:'To protect the identity you need keys, but to know which subscriber\'s key to use the network must know the identity first: a circle. Symmetric encryption can\'t break it. SUCI uses <b>public-key</b> ECIES: one home-network public key serves every subscriber. The UE encrypts its MSIN with a fresh ephemeral DH key, the KDF and AES-CTR, plus an HMAC. Only the SIDF can decrypt. The MCC/MNC stay in clear for routing.',
 rubric:['Circularity identity ↔ keys','Public key breaks the circle','ECIES steps (ephemeral DH, KDF, enc + MAC)','MCC/MNC in clear']},
/* ---------- IMSI ---------- */
{id:'i1',topic:'imsi',diff:2,part:'I',type:'mcq',src:'new',ref:'imsi#oslo',q:'In the Oslo measurements, why was an odd value of C2 − C1 a strong indicator of an IMSI catcher?',opts:[
 {t:'The legitimate offset is set in 2 dB steps, so the difference is even',ok:1,why:'An odd difference is impossible for a properly configured cell.'},{t:'Odd values mean the cell uses 2G only',ok:0,why:'There is no such relation.'},
 {t:'C2 must always equal C1 for real cells',ok:0,why:'Real cells can have offsets.'},{t:'Odd values indicate encryption is disabled',ok:0,why:'This is unrelated to encryption.'}]},
{id:'i2',topic:'imsi',diff:2,part:'I',type:'text',src:'new',ref:'imsi#stages',pts:5,q:'Describe the stages of a 2G/3G IMSI catcher attack.',
 model:'(1) <b>Attract</b>: transmit strongly with a new false LAC and a high reselection offset, so idle phones reselect and do a location update. (2) <b>Identify</b>: send an Identity Request and receive the IMSI (and IMEI), then send Location Updating Reject so the phone returns to the real network. (3) Optionally <b>keep</b> the phone: in 2G a full MitM is possible, since there is no network authentication; in 3G and later only after a downgrade to 2G.',
 rubric:['Attract (power, false LAC)','Identity Request ⇒ IMSI','Reject or keep','2G MitM vs 3G downgrade']},
{id:'i3',topic:'imsi',diff:3,part:'I',type:'mcq',src:'new',ref:'imsi#link',q:'How does the failure-message linking attack locate a target without any identifier?',opts:[
 {t:'A replayed (RAND, AUTN) gives a sync failure at the target, a MAC failure elsewhere',ok:1,why:'Only the target\'s SIM has the right K, so only its MAC verifies, and then the SQN check fails.'},{t:'It decrypts the SUCI with a stolen home key',ok:0,why:'No key is stolen.'},
 {t:'It reads the IMEI from the beacon frames',ok:0,why:'Beacons carry no IMEI.'},{t:'It measures the battery level of each phone',ok:0,why:'This is not part of the attack.'}]},
/* ---------- Signal / OSNMA ---------- */
{id:'g1',topic:'signal',diff:2,part:'I',type:'mcq',src:'new',ref:'signal#ratchets',q:'In the Double Ratchet, which component provides post-compromise security?',opts:[
 {t:'The DH ratchet step on each change of direction',ok:1,why:'Fresh DH output that the attacker hasn\'t seen heals the state.'},{t:'The symmetric KDF chain',ok:0,why:'The chain gives forward secrecy only.'},
 {t:'The Safety Numbers comparison',ok:0,why:'That detects MitM at setup.'},{t:'The one-time prekeys',ok:0,why:'They protect the initial secret.'}]},
{id:'g2',topic:'signal',diff:2,part:'I',type:'text',src:'new',ref:'signal#attacks',pts:5,q:'Why can session protocols such as WPA2, WPA3 or TLS not offer post-compromise security, and what does Signal need for it?',
 model:'Every key in a session derives from the initial handshake. Key updates derive the next key from the current one, with no new secret entering, so an exposed traffic key exposes the rest of the session. Signal\'s DH ratchet mixes new DH secrets into the root key on each change of direction, so the state heals after one round trip. That requires: keys erased, fresh randomness, a passive attacker after the compromise, authenticated identity keys, and bounded stored state.',
 rubric:['Session keys all derive from one handshake','No fresh secret enters','DH ratchet injects fresh randomness','Conditions: passive attacker, erasure, fresh randomness']},
{id:'o1',topic:'osnma',diff:1,part:'I',type:'text',src:'2025 exam',ref:'osnma#threats',pts:5,q:'Why is OSNMA not sufficient to defend against spoofing?',
 model:'OSNMA authenticates the navigation <b>data</b>, not the physical signal. An advanced spoofer copies the real authenticated data and slowly drifts the signal\'s amplitude, delay and phase. Positioning uses travel time, which is not authenticated, so the tags still verify.',
 rubric:['Data vs physical signal / distance','Spoofer copies valid data','Delay manipulation not detected']},
{id:'o2',topic:'osnma',diff:2,part:'I',type:'mcq',src:'new',ref:'osnma#threats',q:'A TESLA receiver\'s clock runs behind true time by more than the disclosure delay. What happens?',opts:[
 {t:'It accepts forgeries made with already-disclosed keys',ok:1,why:'It wrongly believes the key is still secret – a security failure.'},{t:'It rejects valid data',ok:0,why:'That happens when the clock is ahead.'},
 {t:'Nothing happens, because the key chain is still verified',ok:0,why:'The chain check passes; the timing check is what fails.'},{t:'It switches automatically to signatures',ok:0,why:'There is no such fallback.'}]},
{id:'o3',topic:'osnma',diff:2,part:'I',type:'num',src:'new',ref:'osnma#tesla',q:'OSNMA gets 40 bits per page and 15 pages per sub-frame. How many bits are available per sub-frame?',ans:600,tol:0,unit:'bits',sol:'40 × 15 = 600 bits, whereas an ECDSA P-256 signature is 512 bits – hence TESLA.'},
{id:'o4',topic:'osnma',diff:2,part:'I',type:'num',src:'new',ref:'osnma#tesla',q:'What is the probability that a random 40-bit tag is accepted? Give the answer ×10^13 (e.g. 9.1).',ans:9.09,tol:0.02,unit:'×10⁻¹³',sol:'2^−40 ≈ 9.09·10^−13.'},
/* ---------- Lab ---------- */
{id:'l1',topic:'lab',diff:1,part:'I',type:'text',src:'2025 exam',ref:'lab#blueborne',pts:5,q:'BlueBorne exploited stack buffer overflows in Bluetooth stacks. Which data on the stack was overwritten to take control?',
 model:'The <b>return address</b> of the function, saved on the stack. When the function returns, execution jumps to attacker-chosen code, giving remote code execution over the air without pairing.',
 rubric:['Return address','Execution redirected to attacker code','Over the air, no pairing']},
{id:'l2',topic:'lab',diff:2,part:'II',type:'text',src:'new',ref:'hs#props',pts:5,q:'Lab S8: "integrity protection is not replay protection". Explain using the 4WHS m3.',
 model:'An old m3 from a previous run still carries a valid tag under that run\'s key. If the key were reused, integrity checking alone would accept it. Replay is detected only by <b>state</b>: the station checks that nA in m3 equals the nA it received in this run (your group: RX_BADVAL), or a replay counter. So you need two checks: tag (integrity), then nonce/counter (freshness).',
 rubric:['Old message keeps valid tag','Freshness needs state (nonce / counter)','Two separate checks']},
{id:'l3',topic:'lab',diff:2,part:'I',type:'mcq',src:'new',ref:'lab#sessions',q:'Lab S3: why does one continuous RC4 stream fail on a lossy wireless channel?',opts:[
 {t:'A lost frame desynchronises the keystream position for all later frames',ok:1,why:'Each frame must be decryptable independently (per-frame key/offset).'},{t:'RC4 cannot encrypt frames longer than 256 bytes',ok:0,why:'There is no such limit.'},
 {t:'The receiver cannot compute the CRC',ok:0,why:'The CRC is computable.'},{t:'RC4 requires the frames to be acknowledged',ok:0,why:'RC4 is independent of ACKs.'}]}
];

/* Exam sets for Part II and III: each set shares an intro (figure) and lists question ids with points. */
TTM.examSets = {
 II:[
  {id:'II-4whs',title:'Handshake protocol (lab Fig. 2, 2025 version)',intro:'Station S and access point A share a 128-bit PMK. m1 = (1, A, nA, "Ascon"); KS = prf(PMK, S, A, ñA, nS); m2 = ⟨2, S, nS, [.]⟩KS; KA = prf(PMK, S, A, nA, ñS); m3 = ⟨3, A, nA, [.]⟩KA; m4 = ⟨4, S, [.]⟩KS; both install keys.',items:[['f5',5],['f3',15],['h3',10],['h2',10]]},
  {id:'II-4whs-b',title:'Handshake protocol – analysis set',intro:'Same 4-way handshake as in the lab (Fig. 2).',items:[['f5',5],['f3',15],['f4',10],['h7',10]]},
  {id:'II-sae',title:'SAE as the known protocol (lab Fig. 4/5)',intro:'The lab MP-SAE/EC-SAE protocol: commits (s, t) with s = r + m, t = g^(−m); confirms v = prf(k, …).',items:[['e4',10],['e5',5],['e6',15],['l2',10]]}
 ],
 III:[
  {id:'III-2025',title:'Dragonfly variant (2025 exam)',intro:'Shared: safe prime p = 2q+1, password w, public g, prf(). h = hash2groupelement(w, A, B). A: sa = g^ra, ta = h^ra; B: sb = g^rb, tb = h^rb. ka = t̃b^ra, kb = t̃a^rb. m3 = prf(ka, sa, ta, s̃b, t̃b), m4 = prf(kb, sb, tb, s̃a, t̃a). PMK = prf(k, sa·sb, ta·tb).',items:[['d1',2],['d2',3],['e1',4],['e2',4],['a3',5],['e3',7]]},
  {id:'III-mobile',title:'Mobile identity variant',intro:'A modified AKA/SUCI design is proposed. Analyse it.',items:[['m5',8],['m6',8],['d1',2],['a3',7]]},
  {id:'III-nomask',title:'SAE without a mask',intro:'A simplified SAE where s = r (no mask) and t = 1.',items:[['e8',8],['e4',5],['d2',3],['e3',9]]}
 ]
};
TTM.examPartI = ['r1','r2','r3','s3','s5','c1','c2','w2','w4','a1','m1','m3','m6','i2','g2','o1','l1','h6','r5','r4','d3','h8'];
TTM.hardPartI = ['s5','c2','a1','m3','m6','i2','g2','h6','h7','f4','e6','e8','m5','d7','a5','o4'];

TTM.cards = [
 ['What does the inverse-square law say about Wi-Fi range?','Power ∝ 1/d²: −6 dB per doubling, −20 dB per decade. Antenna gain G dB ⇒ range × 10^(G/20).','radio'],
 ['dBm values: 0, 20, 30 dBm?','1 mW, 100 mW, 1 W.','radio'],
 ['Bit rate formula','baud × log2 M × code rate (802.11a/g: 48×6×¾/4 µs = 54 Mbit/s)','radio'],
 ['Who decides handover in mobile vs Wi-Fi?','Mobile: network (UE reports). Wi-Fi: station.','radio'],
 ['Non-overlapping 2.4 GHz channels?','1, 6, 11 (EU 1, 5, 9, 13).','radio'],
 ['Message vs entity authentication','Message: who made it. Entity: peer present now (liveness, needs freshness).','sec'],
 ['Replay vs preplay','Replay: resend old valid message. Preplay: get answer to predictable challenge in advance.','sec'],
 ['Dolev–Yao attacker','Malice is the network: read, block, modify, inject, replay – cannot break primitives.','sec'],
 ['Seven special wireless properties (L2 s15)','Blurred perimeter, non-invasive tap, anonymous reception, many-to-one, dynamic participation, easy MitM, jamming.','sec'],
 ['AEAD inputs and outputs','Enc(K,N,A,P)→(C,T); Dec returns P or ⊥.','crypto'],
 ['CCMP nonce structure','Priority(1) ‖ Tx address(6) ‖ PN(6) = 13 bytes.','crypto'],
 ['Why is nonce reuse fatal in CTR?','Same keystream: C1⊕C2 = P1⊕P2.','crypto'],
 ['WPA2 PMK derivation','PBKDF2-HMAC-SHA1(passphrase, SSID, 4096, 256 bits).','crypto'],
 ['FS vs PCS','FS: long-term key leak doesn\'t reveal past. PCS: security restored after compromise.','crypto'],
 ['Rejection sampling','Draw, reject values outside range, retry – uniform result.','crypto'],
 ['Safe prime','p = 2q+1, q prime; subgroups only 1, 2, q, 2q; resists Pollard p−1.','dh'],
 ['Validate received MODP y','1 < y < p−1 and y^q ≡ 1 mod p.','dh'],
 ['Three EC advantages','Smaller keys, faster computation, shorter messages.','dh'],
 ['DLP / CDH / DDH','g^x→x · g^a,g^b→g^ab · decide z = g^ab?','dh'],
 ['Invalid-curve attack','Point off the curve confines computation to a weak curve; fix: on-curve check.','dh'],
 ['Schnorr verification equation','g^a = c · x^b','auth'],
 ['Schnorr soundness','Two answers to b ≠ b′ for same c ⇒ w = (a−a′)/(b−b′).','auth'],
 ['r+m vs g^r commitments','r+m perfectly hiding; g^r computationally hiding, perfectly binding.','auth'],
 ['Why can\'t IFF stop relay?','Crypto proves who, not where – needs distance bounding.','auth'],
 ['Three 802.1X roles','Supplicant, authenticator (relays EAP), authentication server (RADIUS).','wifi'],
 ['Which frames are never protected?','Control frames (ACK, RTS, CTS).','wifi'],
 ['RSN AKM suite values','00-0F-AC:2 = PSK, :8 = SAE.','wifi'],
 ['MSK → PMK','First 256 bits of the EAP MSK become the PMK.','wifi'],
 ['PTK split','KCK (MICs), KEK (GTK wrapping), TK (data).','hs'],
 ['Why is m1 unprotected?','No key yet: key needs nS from m2.','hs'],
 ['2025 Q10 answer','Lost m2: A resends m1, S in Wait_m3 drops it – stuck. Fix: supplicant timeout or restart on m1.','hs'],
 ['2025 Q11 answer','No chosen-message attack: modified nA ⇒ KS≠KA ⇒ m2 tag fails; m2 doesn\'t echo m1; m3 uses A\'s own values.','hs'],
 ['KRACK fix','Install PTK only if not yet installed; never reset PN.','hs'],
 ['Five 4WHS properties','Auth S→A, auth A→S, fresh PTK, key sync verified, keys installed.','hs'],
 ['Mealy vs Moore','Mealy: action on edge (course). Moore: output by state.','fsm'],
 ['Five FSM questions per waiting state','Wrong/malformed? Bad tag? Stale? Timeout? Peer\'s previous again?','fsm'],
 ['Lost m4 in Q9 model','A resends m3, S in Success drops ⇒ A Fail, S Success: inconsistent.','fsm'],
 ['Lab FSM internal events','START, TIMEOUT, RX_OK, RX_DUP, RX_BADVAL, RX_INVALID.','fsm'],
 ['SAE commit (MODP)','s = r + m mod q, t = g^(−m); erase m.','sae'],
 ['SAE correctness key step','g^s · t = g^(r+m) g^(−m) = g^r.','sae'],
 ['Why no offline attack on SAE?','Testing a guess needs g^(ra·rb) from g^ra, g^rb: CDH.','sae'],
 ['2025 variant hardness','Testing h′ = deciding DH tuple (g, sa, h′, ta): DDH.','sae'],
 ['Reflection flaw in lab SAE','va = vb ⇒ echo confirm. Fix: asymmetric confirms.','sae'],
 ['Dragonblood attacks','Transition downgrade, group downgrade, timing/cache side channels; fix H2E.','sae'],
 ['AUTN','(SQN ⊕ AK) ‖ AMF ‖ MAC','mobile'],
 ['f1–f5','MAC, XRES, CK, IK, AK (all from K, RAND; f1 also SQN, AMF).','mobile'],
 ['HXRES*','SHA-256(RAND ‖ XRES*) – serving network local check.','mobile'],
 ['SUCI steps','Ephemeral key, Z = DH, X9.63 KDF → EK/ICB/MK, AES-128-CTR, 64-bit HMAC tag.','mobile'],
 ['SUCI profiles','A: X25519. B: secp256r1.','mobile'],
 ['IMSI catcher stages','Attract, Identify (Identity Request), Keep or Reject.','imsi'],
 ['Oslo strongest indicator','C2 − C1 odd (offset is in 2 dB steps); cell 32478 Myntgata.','imsi'],
 ['Failure-message linking','Replay (RAND,AUTN): target ⇒ sync failure, others ⇒ MAC failure.','imsi'],
 ['Double Ratchet: which gives what?','Symmetric chain = FS; DH ratchet = PCS.','signal'],
 ['Four conditions for Signal trust','Erasure, fresh randomness, authenticated identity keys, bounded state.','signal'],
 ['OSNMA bits per sub-frame','600 (40 bits × 15 pages) vs 512-bit ECDSA signature.','osnma'],
 ['TESLA acceptance rule','Tag must arrive before its key is disclosed.','osnma'],
 ['Clock behind vs ahead','Behind: accept forgeries (security). Ahead: reject valid (availability).','osnma'],
 ['BlueBorne overwritten data','Return address on the stack.','lab'],
 ['Group\'s cracked password (S8)','Solveig123','lab']
];

TTM.glossary = [
 ['AEAD','Authenticated Encryption with Associated Data – encrypts P and authenticates P and A with one key.','crypto'],['AKA','Authentication and Key Agreement (mobile).','mobile'],['AK','Anonymity Key f5(K, RAND), hides SQN.','mobile'],
 ['AMF','Authentication Management Field (4G) / Access and Mobility Management Function (5G).','mobile'],['AUSF','Authentication Server Function – home network judge in 5G.','mobile'],['AUTN','Authentication token: SQN⊕AK ‖ AMF ‖ MAC.','mobile'],
 ['AUTS','Resynchronisation token: SQN_MS⊕AK* ‖ MAC-S.','mobile'],['BSSID','MAC address of the AP, identifies a BSS.','wifi'],['CCMP','Counter mode with CBC-MAC Protocol (AES).','crypto'],
 ['CDH','Computational Diffie–Hellman problem.','dh'],['CSPRNG','Cryptographically secure PRNG – unpredictable.','crypto'],['DDH','Decisional Diffie–Hellman problem.','dh'],
 ['DLP','Discrete Logarithm Problem.','dh'],['DSSS','Direct Sequence Spread Spectrum.','radio'],['EAP','Extensible Authentication Protocol.','wifi'],
 ['EAPOL','EAP over LAN; frames Start, Key, Packet, Logoff.','wifi'],['ECIES','Elliptic Curve Integrated Encryption Scheme (SUCI).','mobile'],['EFSM','Extended FSM – FSM plus variables.','fsm'],
 ['EIRP','Equivalent Isotropically Radiated Power.','radio'],['FS','Forward secrecy.','crypto'],['FSPL','Free-space path loss.','radio'],
 ['GTK','Group Temporal Key for broadcast/multicast.','hs'],['GUTI','Globally Unique Temporary Identity (4G).','mobile'],['H2E','Hash-to-element – constant-time password element for SAE.','sae'],
 ['HSS','Home Subscriber Server (4G).','mobile'],['IFF','Identify Friend or Foe.','auth'],['IMSI','International Mobile Subscriber Identity = MCC‖MNC‖MSIN.','mobile'],
 ['KCK','Key Confirmation Key – handshake MICs.','hs'],['KEK','Key Encryption Key – wraps the GTK.','hs'],['KRACK','Key Reinstallation Attack (2017).','hs'],
 ['LAC','Location Area Code.','imsi'],['Mealy machine','FSM whose actions sit on transitions.','fsm'],['MIC','Message Integrity Code (Wi-Fi name for MAC).','hs'],
 ['MSK','Master Session Key from EAP.','wifi'],['NSA / SA','Non-standalone / standalone 5G.','mobile'],['OFDM','Orthogonal Frequency Division Multiplexing.','radio'],
 ['OSNMA','Open Service Navigation Message Authentication (Galileo).','osnma'],['PAE','Port Access Entity (802.1X).','wifi'],['PAKE','Password-Authenticated Key Exchange.','sae'],
 ['PBKDF2','Password-Based KDF 2.','crypto'],['PCS','Post-compromise security.','crypto'],['PMF','Protected Management Frames (802.11w).','wifi'],
 ['PMK','Pairwise Master Key.','hs'],['PN','Packet number – CCMP nonce counter.','crypto'],['PTK','Pairwise Transient Key = KCK + KEK + TK.','hs'],
 ['RADIUS','Remote Authentication Dial-In User Service (AAA).','wifi'],['RSN IE','Robust Security Network information element.','wifi'],['RSSI','Received Signal Strength Indicator.','radio'],
 ['SAE','Simultaneous Authentication of Equals (Dragonfly).','sae'],['SEAF','Security Anchor Function (5G serving network).','mobile'],['SIDF','Subscription Identifier De-concealing Function.','mobile'],
 ['SQN','Sequence number – network freshness in AKA.','mobile'],['SSID','Network name.','wifi'],['SUCI / SUPI','Concealed / permanent 5G subscriber identifier.','mobile'],
 ['TESLA','Timed Efficient Stream Loss-tolerant Authentication.','osnma'],['TK','Temporal Key – unicast data encryption.','hs'],['TMSI','Temporary Mobile Subscriber Identity.','mobile'],
 ['TRNG','True random number generator.','crypto'],['UDM / ARPF','Unified Data Management / credential repository holding K.','mobile']
];

TTM.formulas = [
 {g:'Radio',f:[['dB ratio','dB = 10·log10(P1/P2)'],['dBm','P[dBm] = 10·log10(P / 1 mW)'],['Wavelength','c = λ·f'],['FSPL','20·log10 d + 20·log10 f − 147.55 (m, Hz)'],['Link budget','Pr = Pt + Gt + Gr − FSPL'],['Range from gain','factor = 10^(G/20)'],['Bit rate','baud × log2 M × R']]},
 {g:'Probability',f:[['Birthday bound','collision after ≈ 2^(n/2) values'],['Tag forgery','2^(−n) per attempt'],['Dictionary time','words / rate'],['Password entropy','L · log2(alphabet)']]},
 {g:'Diffie–Hellman',f:[['Key','K = (g^b)^a = (g^a)^b = g^(ab)'],['Validation','1 < y < p−1, y^q ≡ 1 (mod p)'],['Generator','g = h² mod p, g ≠ 1'],['Inverse','a^(−1) = a^(q−2) mod q']]},
 {g:'Protocols',f:[['4WHS key','K = prf(PMK, S, A, nA, nS)'],['WPA2 PMK','PBKDF2-HMAC-SHA1(pw, SSID, 4096, 256)'],['SAE commit','s = r + m mod q, t = g^(−m)'],['SAE key','k = (g^s̃ · t̃)^r = g^(ra·rb)'],['2025 variant','k = t̃^r = h^(ra·rb)'],['Schnorr','a = r + b·w; g^a = c·x^b']]},
 {g:'Mobile',f:[['AUTN','(SQN⊕AK) ‖ AMF ‖ MAC'],['MAC','f1(K, SQN, RAND, AMF)'],['K_ASME','KDF(CK, IK, SNid, SQN⊕AK)'],['HXRES*','SHA-256(RAND ‖ XRES*)'],['SUCI keys','EK 16 B ‖ ICB 16 B ‖ MK 32 B']]}
];

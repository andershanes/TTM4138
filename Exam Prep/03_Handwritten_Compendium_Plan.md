# Plan for your handwritten compendium (10 A4 sheets = 20 pages)

**Rules (syllabus):**
* ≤ 10 A4 sheets, both sides.
* **Everything in your own handwriting** (pen, pencil, or stylus then printed).
* Copying your own handwritten notes onto paper is allowed.

**Principle** (rundown App. C.3): fill it with what is **hard to rebuild under time pressure**: protocol diagrams, algebra, FSMs, tables and numbers. Leave out definitions you can explain anyway; the exam doesn't reward them. Writing it in week 3 *is* the revision.

Use the guide's diagrams as models, but **redraw them yourself**. Use a colour code:
* black for messages;
* blue for computations;
* red for checks, attacks and pitfalls.

| Page | Content | Source |
|---|---|---|
| **1** | **Index** + exam timing plan + the **11-point protocol-analysis checklist** (guide §14) + notation key (x ∈R X, x̃, ⟨a,[x]⟩_K, Check, (a =? b)) | §14 |
| **2** | **Radio:** c = λf; FSPL formula + sketch (6 dB/doubling, 20 dB/decade, 40 dB at 1 m @2.4 GHz); dB↔ratio table (3 dB = ×2, 10 dB = ×10, 20 dB = ×100); dBm ladder (46/40/23/20/0/−30/−67/−90/−101); link budget; eavesdropper example (24 dBi ⇒ 16× range) | §1, figures |
| **3** | **Modulation:** baud vs bit rate; constellation sketches (BPSK/QPSK/16-QAM) with bits/symbol; the 54 Mbit/s calculation; DSSS processing gain (10.4 dB, Barker 11); FHSS (79 ch, 1600 hops/s); OFDM orthogonality sketch; jamming curve (OFDM collapses, DSSS graceful); 2.4 GHz channel picture (1/6/11) + scan all channels; handover (who decides: network vs STA) | §1 |
| **4** | **Security vocabulary as a table**: the attack list with *one-line defence* each (replay/preplay/reflection/downgrade/meaconing…); 7 "what's special about wireless" points; Fiat–Shamir three levels; adversary models (Dolev–Yao, insider, online vs offline) | §2 |
| **5** | **Crypto 1:** AEAD ⟨a,[x]⟩_K; CCMP nonce layout (prio‖TA‖PN48); CTR nonce reuse C1⊕C2 = P1⊕P2; Ascon duplex sketch (320-bit state, p¹²/p⁸, key in at init and final) + 4 reasons for Ascon; nonce strategies; TRNG/PRNG/CSPRNG; rejection sampling; endianness | §3.1–3.5 |
| **6** | **Crypto 2:** DH + MitM picture; safe-prime algorithm + why; subgroup check y^q ≡ 1; EC facts (P-256 prime order, point validation, 256 ≈ 3072); 3 EC advantages; FS vs PCS picture; key periods; PBKDF2(pw, SSID, 4096, 256) | §3.6–3.7 |
| **7** | **Entity auth & ZK:** IFF diagram + implicit challenge + relay weakness; Schnorr diagram + completeness / soundness (w = (a−a′)/(b−b′)) / simulator c = gᵃx⁻ᵇ; Fiat–Shamir transform; commitments table (r+m perfect hiding vs gʳ computational) | §4 |
| **8** | **Lab challenge–response** diagram (m1–m6) + what A/B assert + 5 critique points (constant r1, 32-bit, m6 transports key, no FS, reflection defence) | §4.2 |
| **9** | **802.11:** frame types table + PMF/Beacon protection; 3-state auth/assoc diagram; 802.1X triangle with ports; EAP layers; Personal vs Enterprise table; RSNA 6 stages | §5 |
| **10** | **Key hierarchy** (PMK sources → PTK = KCK‖KEK‖TK, GTK from GMK, wrapped by KEK); PTK PRF inputs with min/max; EAPOL replay counter rules | §6.1–6.2 |
| **11** | **4WHS (lab abstraction)** full diagram; 5 properties; analysis (correctness, constant nonce, no FS, unprotected M1 / He–Mitchell, chosen-message argument) | §6.3–6.4 |
| **12** | **Offline dictionary attack** flowchart + 6-minute RockYou calculation; insider problem; **KRACK** sequence + root cause + one-line fix + "proofs cover models" lesson | §6.5–6.7 |
| **13** | **SAE MODP** full diagram + **EC** commit/key lines; correctness algebra for both; mask erasure; reflection flaw in the lab confirms + fix | §7.3–7.4 |
| **14** | **SAE security:** offline-resistance argument (CDH) step by step; active = 1 guess/run; FS; validation checklist; anti-clogging; Dragonblood (3 attacks + fixes); WPA2 vs WPA3 table; **2025 variant** (s = gʳ, t = hʳ) correctness + DDH argument | §7.5–7.8 |
| **15** | **FSM method:** Mealy vs Moore vs EFSM; events (external/internal); guards; errors vs attacks table; deadlock/livelock; 3-stage design process; why MAC-layer ARQ isn't enough (unauthenticated ACK) | §8.1–8.4 |
| **16** | **FSM drawings:** 4WHS Authenticator + Supplicant (2025 constraints) + extensions (restart on m1; answer m3 in SUCCESS without reinstall); **your own lab FSMs** for Fig. 2 and Fig. 3 (SAE) + event lists | §8.5, C1 |
| **17** | **C skeleton** (nested switch) + why switch/jump table; **lab checklist** (S1–S10 one line each: WEP/RC4 failures, ping-pong, sniffing, jamming setup) | §8.6, §9 |
| **18** | **Mobile AKA:** EPS-AKA diagram with f1–f5, AUTN, K_ASME; AUTS resync (f1\*/f5\*); 5G-AKA diagram (SEAF/AUSF/UDM, HXRES\*, SUPI only after success); generation progression; 4G UP no integrity (ALTER); AKA linkability (sync vs MAC failure, AUTS XOR); downgrade; **NSA vs SA feature table** | §10 |
| **19** | **Privacy:** idle/connected, C1/C2, location update; IMSI catcher sequence + 3 stages + 2G vs 3G+ vs LTE (jammer + collector); Oslo evidence table (C2−C1 odd!); **SUCI/ECIES** steps + why each part + what leaks | §11 |
| **20** | **Essays:** Double Ratchet diagram (symmetric = FS, DH = PCS); X3DH/PQXDH/SPQR/hybrid; 3 proof assumptions; 3 attacks of 2026 (None key / unconfirmed session stored / low-order point replay); Safety Numbers. **OSNMA:** 600 bits/sub-frame vs 512-bit sig; TESLA chain + timeline; 4-threat table; clock-asymmetry table; consistency ≠ correctness; init inheritance; remedies | §12–13 |

**Tips:**
* Write small but legible. Use landscape for the wide protocol diagrams.
* Leave a 2 cm margin on each page for *"exam hooks"*: the 2025 question numbers and the likely question types for that page.
* Put page 1 (index + checklist) on the **front of sheet 1**, so it's the first thing you see in the exam.

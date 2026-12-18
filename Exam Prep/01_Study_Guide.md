# TTM4138 Wireless Network Security: Illustrated Study Guide (exam 21 Dec 2026)

This guide puts the whole syllabus (lectures L0–L9, the lab project and the two essays) into one exam-oriented document, with diagrams. It is built from every file in this repository. The **Course Rundown** (`Compendium/TTM4138_course_rundown.pdf`) is the long-form reference; section references like *[CR §7.4]* point into it.

> **What the professor rewards** (syllabus §1): *explanations, analyses and evaluations*, **not** recall of acronyms and formulas. For every mechanism, learn **why it exists, what it assumes, and how it fails**.

**Exam shape (same as 2025):**

| Part | Weight | What it looks like | 2025 example |
|---|---|---|---|
| I Miscellaneous | 35 % | ~7 short-answer questions across the syllabus (≈2 from essays) | FSPL −6 dB, handover, beacons, NSA-5G IMSI catchers, OSNMA, FS/PCS |
| II Known protocol | 40 % | Deep analysis of a protocol from the lab/lectures, **mostly FSMs** | 4-way handshake → FSMs, lost m2, chosen-message attack |
| III Problem variation | 25 % | A *new* variant of a known protocol | Dragonfly in MODP with s = gʳ, t = hʳ |

---

## Contents
1. [Wireless physical layer](#1-wireless-physical-layer)
2. [Security notions, attacks, adversaries](#2-security-notions-attacks-and-adversaries)
3. [Cryptographic building blocks](#3-cryptographic-building-blocks)
4. [Entity authentication & zero-knowledge](#4-entity-authentication-and-zero-knowledge)
5. [802.11 architecture & 802.1X](#5-ieee-80211-architecture-and-8021x-access-control)
6. [WPA2 and the 4-way handshake](#6-wpa2-and-the-4-way-handshake)
7. [WPA3 and SAE / Dragonfly](#7-wpa3-and-sae-dragonfly)
8. [From abstract protocol to FSM to C](#8-from-abstract-protocol-to-fsm-to-c)
9. [Lab project checklist](#9-lab-project-checklist)
10. [4G and 5G AKA](#10-mobile-networks-4g-and-5g-aka)
11. [IMSI catchers, Oslo case, 5G SUCI](#11-identity-privacy-imsi-catchers-and-5g-suci)
12. [Essay 1: Signal Double Ratchet](#12-essay-1-the-signal-double-ratchet-oset)
13. [Essay 2: Galileo OSNMA](#13-essay-2-galileo-osnma-and-the-receivers-clock-shouaib)
14. [The universal protocol-analysis checklist](#14-the-universal-protocol-analysis-checklist)

---

## 1. Wireless physical layer
*Sources: L1, L2 s3–9, Lab S1/S6/S10, [CR ch. 2]*

### 1.1 The historical warning (L1)
In June 1903 Marconi's "secure, tuned" wireless telegraph was demonstrated at the Royal Institution. **Nevil Maskelyne**, hired by the Eastern Telegraph Company (the cable business), injected "Rats" and a mocking poem in Morse. He had earlier built a 50 m mast in Cornwall and **eavesdropped** on Marconi's ship-to-shore traffic. This contains the two basic wireless threats:
* **passive interception** by anyone with an antenna, and
* **active injection** the receiver can't distinguish from legitimate traffic.

### 1.2 Waves, spectrum, channels
* **c = λ·f**. At 2.4 GHz, λ ≈ 12.5 cm; at 5 GHz, λ ≈ 6 cm. The antenna size scales with λ: a half-wave dipole at 2.4 GHz is ≈ 6 cm, and the ESP32-C6 has a folded quarter-wave meandered inverted-F antenna (MIFA).
* **Baseband** is the information signal around 0 Hz. It is shifted up to a **carrier** for transmission.
* **Wi-Fi bands:**
  * **2.4 GHz:** 2.400–2.4835 GHz, centres 5 MHz apart, 20 MHz wide. Only 1/6/11 (EU: 1/5/9/13) don't overlap.
  * **5 GHz:** many channels, bondable to 40/80/160 MHz.
  * **6 GHz** (Wi-Fi 6E/7): up to 320 MHz.
* **Other systems:** cellular <1 GHz up to 3.5 GHz (5G). Galileo E1 is ≈ 1575 MHz.

![Wi-Fi 2.4 GHz channels](figures/wifi_channels.png)

**Exam point (2025 Q3):** an AP is configured to **one** channel and beacons only there. A STA must therefore **scan all channels**, either passively listening for beacons or actively sending probe requests. Probe requests are themselves a privacy leak (§5.4).

### 1.3 Modulation, symbols, baud vs bit rate
* A symbol is drawn from a constellation of **M** points and carries **log₂M bits**.
* **Bit rate = baud rate × log₂M × R**, where R is the FEC code rate.
* Baud rate is limited by bandwidth (≈1 symbol/s per Hz). In a fixed channel, more speed therefore means **denser constellations**, which need a **higher SNR**. That is why Wi-Fi falls back to lower rates as you move away.

![Constellations](figures/constellations.png)

| Modulation | bits/symbol |
|---|---|
| BPSK | 1 |
| QPSK | 2 |
| 16-QAM | 4 |
| 64-QAM | 6 |
| 256-QAM | 8 |
| 1024-QAM (802.11ax) | 10 |

**Worked example (802.11a/g, 54 Mbit/s).** 48 data subcarriers × 6 bits (64-QAM) × ¾ code rate per 4 µs symbol = 216 bits / 4 µs = **54 Mbit/s**.

### 1.4 Spread spectrum vs OFDM
* **DSSS** (802.11b): multiply each bit by a fast chip sequence. 802.11b uses an 11-chip Barker code at 1–2 Mbit/s and CCK at 5.5/11 Mbit/s. The receiver correlates, which concentrates the wanted signal and spreads narrowband interference. **Processing gain** = chip rate / bit rate ≈ 10·log₁₀(11) ≈ **10.4 dB**.
* **FHSS** (Bluetooth: 79 channels, 1600 hops/s): a jammer not knowing the hop pattern hits only a fraction of the hops. Spread spectrum originated as military anti-jamming and low-probability-of-intercept technology.
* **OFDM** (802.11a/g/n/ac/ax, 4G, 5G): many narrow, slowly modulated subcarriers with spacing = 1/T_symbol, so they are **orthogonal** and can overlap. The long symbols plus a guard interval give robustness against multipath. In 802.11a/g, a 20 MHz channel has 64 subcarriers 312.5 kHz apart (48 data, 4 pilot).

![OFDM orthogonality](figures/ofdm_subcarriers.png)

**Lab Session 10 (jamming with a USRP B210, ~15 MHz noise inside a 20 MHz channel):**

![Jamming DSSS vs OFDM](figures/jamming_ofdm_dsss.png)

* **OFDM** is far faster on a clean channel but **collapses sharply** once many subcarriers are corrupted. Whole OFDM symbols are lost faster than FEC can repair them.
* **DSSS** is slow, but its spreading redundancy recovers some packets, so it **degrades gracefully**. It cannot fully reject *wideband* noise, though.
* **Lesson:** a speed-versus-robustness trade-off. Jamming is a pure **availability** attack: it needs no keys and no protocol flaw, and **no cryptography can prevent it**.

### 1.5 Path loss and decibels
For an isotropic source, power spreads over a sphere of area 4πd², so **power density ∝ 1/d²** (the inverse-square law).

**Friis:** Pr = Pt·Gt·Gr·(λ / 4πd)²

**FSPL(dB) = 20·log₁₀ d + 20·log₁₀ f − 147.55** (d in m, f in Hz)

![FSPL](figures/fspl.png)

* **Doubling distance:** +20·log₁₀2 ≈ **+6 dB loss** (¼ of the power). *2025 Q1:* "this is the inverse-square law expressed in dB: P ∝ 1/d², and doubling d gives 1/4 power = −6 dB."
* **10× distance:** **+20 dB** (1/100 of the power) [L2 s7].
* **At 1 m:** ≈ 40 dB at 2.4 GHz and ≈ 46 dB at 5 GHz. Higher frequency means more loss with the same antenna gain.
* **Walls:** plasterboard costs a few dB; concrete more than 10 dB. Radio still "shines through" most materials [L1 s13–15].

**Decibels:**
* **dB** = 10·log₁₀(P₁/P₂) is a *ratio*.
* **dBm** = 10·log₁₀(P / 1 mW) is an *absolute* power. 0 dBm = 1 mW, 20 dBm = 100 mW, 30 dBm = 1 W.
* Rules of thumb: **+3 dB ≈ ×2, +10 dB = ×10**.
* **Link budget:** Pr[dBm] = Pt[dBm] + Gt[dBi] + Gr[dBi] − losses[dB].
* **EIRP** = transmit power + antenna gain. This is what regulators limit.

![dBm ladder](figures/dbm_ladder.png)

**Typical powers (syllabus asks for these):**

| Source | Typical power |
|---|---|
| Wi-Fi AP or laptop | ≤ 20 dBm (100 mW) EIRP in EU 2.4 GHz |
| Smartphone | ≤ 23 dBm (200 mW) |
| Macro base station | ≈ 40–46 dBm (10–40 W) per carrier/sector, plus large antenna gain |
| Received Wi-Fi signal | −30 to −90 dBm |
| Thermal noise, 20 MHz | ≈ −101 dBm |

**RSSI** is a vendor-specific received-strength indicator, usually in dBm. The lab uses it to find where a link dies, and mobile networks use measurement reports of it for handover.

**Security consequence (worked example):**

![Eavesdropper range](figures/eavesdropper_range.png)

* An AP at 20 dBm gives ≈ −54 dBm at 50 m.
* An attacker with a **24 dBi** dish gains 24 dB = 10^(24/20) ≈ **16× distance**, so the same signal is available at **800 m**.
* **The perimeter is blurred and depends on the attacker** (Maskelyne's mast again).

### 1.6 Handover (2025 Q2)
* **Mobile networks:** the UE *measures* RSSI and reports it. The **network (serving base station, possibly with the core) decides and initiates** handover. Key material must be made available at the target cell.
* **WLAN:** the **STA decides**. It disassociates, then associates and authenticates afresh, possibly in another network.

---

## 2. Security notions, attacks and adversaries
*Sources: L2 s13–17, L4 s18–19, L8 s3–4, [CR ch. 3]*

### 2.1 Services
| Term | Meaning (in your own words!) |
|---|---|
| **Confidentiality** | Content not disclosed to unauthorised parties |
| **Integrity** | Unauthorised modification is *detected* |
| **Message authenticity** | Receiver can verify who produced the message (comes with integrity via a MAC) |
| **Entity authentication** | Assurance that the peer is *present and participating now*, i.e. **liveness**. A replayed authentic message proves nothing. |
| **Availability** | Usable when needed. Attacked by DoS and jamming. |
| **Access control / authorisation** | Who may use which resource. Authorisation is the *decision* that an authenticated entity may do X. |
| **Credential** | Evidence for an identity claim: something you know (password), have (SIM, private key) or are (biometric) |
| **Anonymity** | An action cannot be linked to who did it |
| **Privacy (mobile)** | Observer can't *identify*, *link* or *locate* a subscriber |
| **Non-repudiation** | Sender can't deny. Needs **asymmetric crypto or a TTP**: with a shared key, either party could have made the tag. |
| **Zero-knowledge** | A proof convinces but reveals nothing beyond the truth of the claim (the transcript is simulatable) |

**Fiat–Shamir's three strengths of identity proof** [L8 s4]:
1. **Authentication:** Peggy can show Vic she is Peggy.
2. **Identification:** additionally, Vic **cannot show Charles** that he is Peggy.
3. **Signature / non-repudiation:** Vic **cannot even convince himself** that he could have produced Peggy's proof.

### 2.2 What is special about wireless? (L2 s15) Learn this list.
In *theory* the threat model is the same as for wired networks. In *practice* wireless differs in these ways:
1. **Geographically blurred perimeter** (broadcast; range depends on the attacker's antenna).
2. **Non-invasive tap:** passive eavesdropping is undetectable, and active attacks are low-risk (transmit and leave).
3. **Anonymous reception.**
4. **Many-to-one** channel (one AP or base station serves many).
5. **Dynamic participation:** mobility, roaming, **handover**.
6. **MitM is easy:** transmit louder than the real AP.
7. **Jamming.**

*Wiretap vs eavesdrop:* in 1979 the US submarine *Parche* tapped a Soviet cable in the Barents Sea, with divers working two weeks at 150 m. Wiretapping needs physical access and leaves traces. Eavesdropping needs only an antenna, as the antenna fields used for signals intelligence show.

### 2.3 Attack vocabulary
| Attack | Definition | Defence / example |
|---|---|---|
| Eavesdropping | Passive listening | Encryption |
| Interception | Capture, possibly also preventing delivery | |
| Tapping | Physical attachment to a line | |
| Information disclosure | Content **or metadata** (addresses, sizes, timing) exposed | |
| Spoofing | Impersonating an entity | MAC spoofing, evil-twin AP, GNSS spoofing |
| Tampering | Unauthorised modification | MAC/AEAD |
| **Replay** | Resend an old valid message | **Freshness:** nonces, counters, timestamps |
| **Preplay** | Engage a party *before* the real run to get a response valid later | Unpredictable challenges |
| **Reflection** | Send a party's own message back to it | Identities and direction or message number inside the protected data |
| MitM | Relay and modify between parties who think they talk directly | Authenticated key exchange |
| **Downgrade** | Force a weaker version, cipher, group or generation | Authenticate the negotiation (RSN IE in M2/M3, ABBA in 5G) |
| DoS | Exhaust or terminate | Forged deauth frames (fixed by PMF); SAE commit floods (anti-clogging token) |
| Jamming | Physical-layer DoS | None by crypto |
| **Meaconing** | Intercept and rebroadcast navigation signals, so the receiver computes a false position or time | The GNSS replay attack |
| Repudiation | Denying participation | Signatures |

### 2.4 Adversary models
* **Dolev–Yao: "Malice is the network"** [L4 s19]. The adversary reads, blocks, modifies and injects everything, but **cannot break the primitives**.
* **Passive vs active.** On radio, passive already includes triangulation and device fingerprinting.
* **Outsider vs insider.** An insider holds legitimate credentials, e.g. another user on the same WPA2-Personal network.
* **Online vs offline dictionary attack.**
  * **Online:** each guess needs a real protocol run. This is slow, visible and rate-limitable.
  * **Offline:** record once, then test guesses on your own hardware as fast as it computes.
* **Opponents' game:** security as a game between a challenger and an adversary with oracle access. The property holds if no efficient adversary wins noticeably better than guessing. **A proof only covers the game that was modelled.** This is the recurring course lesson: KRACK, Dragonblood, the Double Ratchet attacks, OSNMA.

---

## 3. Cryptographic building blocks
*Sources: L5.1, L4 s18, Lab S3/S4/S9, [CR ch. 4]*

### 3.1 The zoo of primitives in WPA3 [L5.1 s2–3]
| Function | WPA3-Personal | WPA3-Enterprise (192-bit) |
|---|---|---|
| PMK establishment | SAE over P-256 | EAP method (e.g. EAP-TLS, ECDHE P-384) |
| KDF / PRF | HMAC-SHA-256 | HMAC-SHA-384 |
| 4WHS MIC | AES-CMAC | AES-CMAC |
| Data AEAD | AES-CCMP-128 | GCMP-256 |
| Group key delivery | AES Key Wrap | AES Key Wrap |
| Mgmt frames (PMF, group) | BIP-CMAC-128 | BIP-CMAC-128 |

The **lab replaces all of this with one family, Ascon**, so the protocol structure stands out.

### 3.2 AEAD and why the nonce matters
* AEAD: (K, N, A, P) → (C, T). It gives confidentiality for P and integrity for both A and P with one key, in one pass.
* Lab notation **⟨a, [x]⟩_K**: everything in ⟨⟩ is authenticated; only what is in [ ] is also encrypted. ⟨…, [ ]⟩ means authenticate only.
* **AES-CCMP** = CTR-mode encryption + CBC-MAC.
  * CCMP nonce (13 B) = priority (1) ‖ transmitter MAC (6) ‖ **packet number PN (6 B, 48 bits)**.
  * Counter block = flags (1) ‖ nonce (13) ‖ counter (2).

**Nonce reuse breaks CTR mode:**

```
keystream = E_K(N‖1) ‖ E_K(N‖2) ‖ …        C = P ⊕ keystream
Same (K,N) twice:  C1 ⊕ C2 = P1 ⊕ P2  → known/guessable P1 (IP/LLC headers) reveals P2
```
With CCMP, forgeries also become possible. **KRACK = a way to force PN reset** (§6.6).

* The ideal behind it is the **one-time pad**: C = P ⊕ K with a random, single-use K gives **perfect secrecy** (every plaintext is equally likely for a given ciphertext). A stream cipher approximates the pad, and every stream-cipher-in-protocol attack hits the **uniqueness or unpredictability of the keystream**. WEP/RC4 is the historical example.

### 3.3 Ascon (NIST SP 800-232, 2025)
* A single **320-bit permutation**: 5 × 64-bit words S0..S4. Each round does a constant addition, a 5-bit S-box (bit-sliced) and linear diffusion (rotations and XOR).
* Everything is a **sponge or duplex** construction: AEAD128, Hash256 (64-bit rate, 256-bit output), XOF128, CXOF128 (customisation string Z for domain separation). The lab also has non-standardised **PRF** and **AUTH** (MAC) modes.
* **Why Ascon for the lab:** lightweight, a single construction for everything, single-pass, **inverse-free** (decryption runs the permutation forward only).

```mermaid
flowchart LR
  subgraph Init
    I["IV ‖ K ‖ N"] --> P12a["p¹²"] --> X1(("⊕ 0‖K"))
  end
  X1 --> AD["absorb AD blocks A₁..  (p⁸ between)"] --> DS(("⊕ domain-sep bit"))
  DS --> PT["P_i ⊕ rate → C_i  (p⁸ between)"]
  PT --> F(("⊕ K‖0")) --> P12b["p¹²"] --> T["tag T = state ⊕ K"]
```

* AEAD128: 128-bit key, **128-bit nonce**, 128-bit tag.
* **Nonce strategy** (lab checkpoints S7 1c and S8 cp 2). The requirement is **uniqueness, not secrecy**, so the nonce can be sent in clear. Options:
  * a never-reset counter (needs persistent state);
  * a random 128-bit value (collisions only after ~2⁶⁴ messages, the birthday bound);
  * a random per-session prefix ‖ counter.
* **Never** encrypt two messages under the same (K, N).

### 3.4 Hash, PRF, KDF
* A **KDF** turns a high-entropy secret plus context (identities, nonces, labels) into keys. This binds keys to the session and roles and gives **functional separation**.
  * 802.11: HMAC-SHA-256 PRF. Lab: Ascon prf. 5G: ANSI X9.63 KDF.
* **A password is not a key.** WPA2's PMK = **PBKDF2-HMAC-SHA1(passphrase, SSID, 4096, 256)**.
  * The 4096 iterations make each guess more expensive, by a *constant factor only*.
  * The SSID salt forces precomputed tables to be per-network.
  * **Only a PAKE fixes offline guessing.**

### 3.5 Random numbers (Lab S4)
* **TRNG:** samples a physical process (thermal noise). The ESP32 has `esp_random()` and `esp_fill_random()`. It is slow and possibly biased, so it is used to **seed** a PRNG.
* **PRNG:** a deterministic expansion of a seed.
* **CSPRNG:** additionally **unpredictable**. No efficient algorithm predicts the next bit with probability noticeably better than ½ (equivalently, the output is indistinguishable from uniform). Good designs recover from state compromise by reseeding. Statistical tests (NIST SP 800-22) find gross defects but **can never prove unpredictability**.
* **Uniform sampling mod q:** "random mod q" is biased toward small values. Use **rejection sampling** instead. Example for {0..99}: take a byte, clear the top bit (0..127), accept if < 100, else retry. The expected number of tries is 128/100.
* **Endianness:** network and standards order is big-endian; the ESP32 is little-endian. A 256-bit integer stored in 8 × 32-bit words must be byte-reversed.

### 3.6 Diffie–Hellman in MODP and EC groups
**Basic DH and its MitM weakness:**

```mermaid
sequenceDiagram
  participant A
  participant M as Malice
  participant B
  A->>M: g^a
  M->>B: g^m
  B->>M: g^b
  M->>A: g^m'
  Note over A,M: A shares g^(a·m') with Malice
  Note over M,B: B shares g^(b·m) with Malice
  Note over A,B: Fix: authenticate the exchange (signatures, PSK, or a password = PAKE)
```

**MODP groups:**
* The group Z*_p has order p−1, which is even, so small subgroups exist. **Pohlig–Hellman** says the DLP is only as hard as in the largest prime-order subgroup. Protocols therefore work in a prime-order-q subgroup.
* A **safe prime p = 2q+1**, with q prime, leaves only subgroups of order 1, 2, q and 2q.
  * The order-q subgroup is the set of quadratic residues. **Any square ≠ 1 generates it.**
  * **Validate a received y:** check 1 < y < p−1 and **y^q ≡ 1 (mod p)**. This prevents **small-subgroup confinement**.
* **Generating a safe prime (2025 Q13):**
  1. Pick a random large odd q.
  2. Miller–Rabin test q. If it fails, go back to 1.
  3. Test p = 2q+1. If prime, accept p; otherwise go back to 1.
  * Sieving both candidates with small primes first speeds this up.
  * The **advantage** is that p−1 = 2q has a large prime factor. This resists Pohlig–Hellman small-subgroup reduction (and Pollard p−1-style weaknesses) and makes subgroup validation trivial.
* Real SAE MODP groups need ≥ 3072 bits. The lab's toy safe prime is p = 15116998319914373459 (64 bits).

**Elliptic curves:**
* y² = x³ + ax + b over F_p, plus the point at infinity O, with chord-and-tangent addition.
* **P-256:** p = 2²⁵⁶ − 2²²⁴ + 2¹⁹² + 2⁹⁶ − 1. The **group order n is prime**, so there are no small subgroups and every point except O is a generator.
* You must still **validate received points**: on the curve and ≠ O. This prevents invalid-curve attacks.
* The best attacks on EC are generic (~√n steps), while MODP has subexponential index calculus. So **256-bit EC ≈ 3072-bit MODP**.

**EC advantages over MODP (2025 Q12):**
1. Much **smaller keys and elements**, so **shorter messages**.
2. **Faster computation.**
3. **Lower energy** use (good for batteries and IoT).

### 3.7 Key periods, forward secrecy, post-compromise security (2025 Q7)
* **Key periods** [L4 s18] (new key per frame, session, hour or MB) restrict the amount of cryptanalytic material and limit damage. A **key hierarchy** gives functional separation.
* **Forward secrecy:** compromise of a **long-term key** does **not** reveal **past** session keys or traffic.
  * Achieved by **ephemeral DH** keys generated per session and **deleted** afterwards.
  * **Rekeying alone is not FS.** WPA2 makes a new PTK each handshake, but each one is recomputable from the recording plus the passphrase.
* **Post-compromise security:** after a party's state is compromised, security is **restored** once fresh secret randomness the attacker didn't see enters the protocol, and the attacker stays passive. The Signal Double Ratchet has this; session protocols (4WHS, TLS) don't attempt it within a session.

```mermaid
flowchart LR
  subgraph FS["Forward secrecy: protect the PAST"]
    p1[past sessions ✔ safe] --- c1((compromise now))
  end
  subgraph PCS["Post-compromise security: heal the FUTURE"]
    c2((compromise)) --> h[attacker passive + fresh DH] --> f1[future ✔ safe again]
  end
```

---

## 4. Entity authentication and zero-knowledge
*Sources: L2 s17–19, L8, Lab S7, [CR ch. 5]*

### 4.1 IFF: identification by probing
```mermaid
sequenceDiagram
  participant R as Radar interrogator (K)
  participant T as Aircraft transponder (K)
  R->>T: random challenge x
  T->>R: y = E_K(x)   (or MAC_K(x), or Sig(x))
  Note over R: accept iff ỹ = E_K(x)
```
* **Diffie–Hellman's observation:** the verifier never decrypts, so any **keyed one-way function** (a MAC) suffices.
* **Implicit challenge:** a synchronised counter or clock gives a **one-message** protocol, e.g. rolling-code car keys and Galileo OSNMA. This moves the security burden onto **keeping the counter or clock honest**.
* **Symmetric:** the key must go to every friendly party, and every verifier is a potential impostor. A **public-key** interrogator (the claimant signs) removes both problems at a computation cost.
* **Weaknesses:**
  * repeating challenges allow **replay**;
  * predictable challenges allow **preplay**;
  * **relay** always works (forward the challenge to a real friendly transponder elsewhere), because the protocol proves *someone with K answered*, not *who is in front of the radar*. Distance bounding is the fix.

### 4.2 The lab's mutual challenge–response protocol (Lab S7, Fig. 1)
```mermaid
sequenceDiagram
  participant A as Initiator A (K)
  participant B as Responder B (K)
  A->>B: m1 = ⟨1, A, B, "Ready?", [ ]⟩K
  B->>A: m2 = ⟨2, B, A, "Go!", [ ]⟩K
  Note over A: r1 ∈R {0,1}^32
  A->>B: m3 = ⟨3, A, B, [r1]⟩K
  Note over B: Check m̃3, s1 = r̃1, r2 ∈R {0,1}^32
  B->>A: m4 = ⟨4, B, A, [s1, r2]⟩K
  Note over A: Check, assert s̃1 = r1 ⇒ B alive and holds K. s2 = r̃2
  A->>B: m5 = ⟨5, A, B, [s2]⟩K
  Note over B: Check, assert s̃2 = r2 ⇒ A alive. sk = h(K, A, B, r1, r2)
  B->>A: m6 = ⟨6, B, A, [sk]⟩K
  Note over A: sk = h(K, A, B, r̃1, r̃2), assert equal
```
**Analysis points (typical exam material):**
* **Check** = parse, message number vs current state, identities **and their order**, then verify the AEAD tag *before* using any content.
* **Reflection is defeated** by the ordered identities and message numbers in the authenticated header. A's own m3 reflected reads (3,A,B), but A expects (4,B,A).
* **Constant r1:** an old m4 replays, so A can no longer conclude B is *present*. Only r2 keeps sk fresh.
* **32-bit challenges** repeat after ~2¹⁶ runs (birthday bound). Use 128 bits.
* **m6 design flaw:** it *transports sk* encrypted under K instead of *proving knowledge* of sk. Better: key confirmation ⟨6, B, A, [ ]⟩_sk, so the key never crosses the channel and the confirmation is bound to the key.
* **No forward secrecy:** anyone who later learns K and has the recording decrypts r1 and r2 and recomputes sk. Only ephemeral DH would fix this.

### 4.3 Interactive proofs and zero-knowledge (L8)
The lecture's three steps:

```mermaid
flowchart LR
  A["Full-knowledge proof: P sends w. Convinces, but TOTAL release, so V can impersonate."] --> B["V computes transcript y=h(P,V,x) alone: zero-knowledge, but convinces NOBODY."] --> C["Interactive proof: COMMIT → CHALLENGE → OPEN. Convinces and reveals nothing."]
```

**Schnorr identification**: the standard commit–challenge–open example. Public x = gʷ in a group of prime order q.
```mermaid
sequenceDiagram
  participant P as Prover (secret w)
  participant V as Verifier (knows x = g^w)
  Note over P: r ∈R Zq
  P->>V: commit c = g^r
  Note over V: b ∈R Zq
  V->>P: challenge b
  P->>V: open a = r + b·w mod q
  Note over V: accept iff g^a = c · x^b
```
* **Completeness:** gᵃ = g^(r+bw) = gʳ·(gʷ)ᵇ = c·xᵇ.
* **Soundness:** two answers a, a′ to two challenges b ≠ b′ for the same c give **w = (a−a′)(b−b′)⁻¹ mod q**. A cheater can therefore answer at most one challenge, with success probability ≤ 1/q.
* **(Honest-verifier) zero-knowledge:** pick a and b at random and set c = gᵃ·x⁻ᵇ. This gives a perfectly distributed transcript **without w**. In a real run the commitment comes **before** the challenge; that ordering is the only difference.
* **Fiat–Shamir transform:** b = H(c, m) gives a non-interactive **Schnorr signature**. That moves from identification to non-repudiation.
* **Link to SAE:** SAE's s = r + m mod q has the same shape as a = r + b·w. Both peers prove knowledge of the secret "access token" (the password element g or P) without revealing it [L8 s2].

### 4.4 Commitments: hiding and binding (2025 Q16)
* **Hiding:** the commitment reveals nothing about the value. **Binding:** you can't open it to a different value.
* Each property is either **perfect/unconditional** (holds against unbounded adversaries) or **computational**. **No scheme is both perfectly hiding and perfectly binding.**

| Commitment of r | Hiding | Binding |
|---|---|---|
| **s = r + m mod q** (m uniform; lab SAE "blinding") | **Perfect.** A one-time pad over Zq: every r is equally likely given s. | Not binding by itself |
| **s = gʳ mod p** (2025 Dragonfly variant) | **Computational.** r is determined by s, hidden only by DLP hardness. | **Perfect** |

*Subtlety:* in full SAE the peer also sends t = g^(−m), which determines m (and hence r) in principle. So r's overall secrecy in SAE is also computational.

---

## 5. IEEE 802.11 architecture and 802.1X access control
*Sources: L4, L5.2 s2–4, L6 s3–11, Lab S5, [CR ch. 6]*

### 5.1 Roles and frames
* **Infrastructure:** STAs associate with an AP and form a **BSS** (identified by the BSSID = the AP's MAC). APs with the same **SSID** plus a distribution system form an **ESS**.
* **Other modes:** ad hoc (IBSS); **802.11s mesh** (mesh STAs peer as *equals* via AMPE, which is where SAE comes from); and the lab's **peer-to-peer bare data frames** (no AP).
* **MAC frame:** frame control (type/subtype, **retry** bit, **protected** bit) ‖ duration ‖ up to 4 addresses (usually addr1 = receiver, addr2 = transmitter, addr3 = BSSID) ‖ sequence control ‖ body ‖ **FCS (CRC-32)**.
* A MAC address = 3-byte **OUI** (manufacturer) + 3 bytes. Changing it is "MAC spoofing" (attack) or "identity masking" (privacy).

| Frame category | Examples | Protection under WPA3 |
|---|---|---|
| **Control** | RTS, CTS, **ACK** | **Never protected** |
| **Management** | Beacon, probe, auth/deauth, assoc/disassoc | Only with **PMF (802.11w)**, mandatory in WPA3. Beacons are unprotected by default (Beacon Protection 2020, mandatory in Wi-Fi 7) |
| **Data** | Data, QoS data, null | Unicast: TK (CCMP/GCMP). Group: GTK |

### 5.2 Authentication/association state machine
```mermaid
stateDiagram-v2
  S1: State 1 unauthenticated, unassociated (class 1 frames)
  S2: State 2 authenticated, unassociated (class 1+2)
  S3: State 3 authenticated, associated (class 1+2+3, data)
  [*] --> S1
  S1 --> S2: successful Authentication
  S2 --> S3: successful (Re)Association
  S3 --> S2: Disassociation
  S2 --> S1: Deauthentication
  S3 --> S1: Deauthentication
```
* WPA2 and Enterprise use **Open System** authentication (empty). **WPA3-Personal puts SAE in the Authentication frames.**
* **Forged deauth/disassoc** without PMF disconnects anyone. This is a DoS, and also a tool to **force a handshake repeat** that the attacker can capture.

### 5.3 802.1X: port-based access control
```mermaid
flowchart LR
  S["Supplicant (STA)"] -- "EAP over EAPOL (802.11)" --> AU["Authenticator (AP)<br/>uncontrolled port: EAP only<br/>controlled port: opens after success"]
  AU -- "EAP over RADIUS" --> AS["Authentication Server (RADIUS)<br/>Authentication, Authorisation, Accounting"]
  AS -. "RADIUS Accept + MSK" .-> AU
```
* On a wired LAN a port is a physical socket. In a WLAN **each association is a virtual port** (many-to-one).
* **EAP** is a framework (Request/Response/Success/Failure); "extensible" means the method is filled in later. The authenticator merely **relays**: EAP is between supplicant and AS, "supervised" by the AP.
* Layers [L4 s5]: auth method (TLS, TTLS, PEAP, SIM, LEAP, OTP…) / **EAP** / **EAPOL** / MAC (802.3, 802.11…).
* **Methods:**
  * **EAP-TLS:** certificates on both sides.
  * **EAP-TTLS / PEAP:** a server-certificate TLS tunnel plus an inner password method (**eduroam**).
  * **EAP-SIM / AKA / AKA′:** SIM credentials.
* **Output:** the **MSK** goes to the AP in RADIUS Accept; its first 256 bits become the **PMK**.

### 5.4 Tracking, probe requests, rogue APs
* Probe requests are sent unprompted while scanning. Old implementations even listed every SSID the device had joined.
* **MAC randomisation** helps only partly: information elements, sequence numbers, burst timing and remaining SSIDs still **fingerprint** the device (Lab S5 tasks 4–7).
* **Evil twin / rogue AP:** same SSID (even BSSID and channel), possibly weaker security, relays traffic. **Broadcast parameters authenticate nothing.** The handshake must authenticate the AP: PMK possession in Personal mode, the server certificate in Enterprise.
* **Captive portal:** blocks IP until web login, then admits by MAC/IP. It gives the operator access control but **no link protection** for the user, and the admitted MAC can be spoofed.
* **VPN:** end-to-end IPsec/TLS to a gateway, independent of the link layer.

### 5.5 Personal vs Enterprise, and the full RSNA
| Step | WPA2-Personal | WPA3-Personal | WPA2/3-Enterprise |
|---|---|---|---|
| 1 | Open System auth | **SAE Commit + Confirm** | Open System auth |
| 2 | Association | Association | Association |
| 3 | – | – | **802.1X/EAP with AS** |
| 4 | 4-way handshake | 4-way handshake | 4-way handshake |
| PMK | PBKDF2(passphrase, SSID): **static** | SAE: **fresh per run** | EAP method via RADIUS: **per user** |

```mermaid
sequenceDiagram
  participant S as STA (Supplicant)
  participant A as AP (Authenticator)
  participant R as Auth Server
  Note over S,A: Stage 1: discovery
  A-->>S: Beacon / Probe Response (RSN IE)
  S->>A: Probe Request
  Note over S,A: Stage 2: authentication + association
  S->>A: Auth Request (WPA3-P: SAE Commit)
  A->>S: Auth Response (WPA3-P: Commit, Confirm)
  S->>A: Association Request (chosen RSN suite)
  A->>S: Association Response
  Note over S,R: Stage 3 (Enterprise only): 802.1X/EAP
  S->>A: EAPOL-Start / EAP Identity
  A->>R: RADIUS Request
  R-->>S: EAP method (e.g. EAP-TLS), relayed by AP
  R->>A: RADIUS Accept (MSK → PMK)
  A->>S: EAP Success
  Note over S,A: Stage 4: 4-way handshake (all modes)
  A->>S: M1: ANonce
  S->>A: M2: SNonce, RSN IE, MIC
  A->>S: M3: ANonce, RSN IE, {GTK}KEK, MIC
  S->>A: M4: MIC
  Note over S,A: Stage 5: group key handshake. Stage 6: protected data (CCMP/GCMP)
```
The 4WHS is designed so **Personal and Enterprise share everything after the PMK**. That is why it uses **EAPOL-Key frames even in Personal mode**, where there is no EAP at all.

---

## 6. WPA2 and the 4-way handshake
*Sources: L5.2, L4 s12–14, Lab S8, 2025 exam Part II, [CR ch. 7]*

### 6.1 Key hierarchy
```mermaid
flowchart TD
  P1["passphrase + SSID → PBKDF2 (WPA2-P)"] --> PMK
  P2["password → SAE (WPA3-P)"] --> PMK
  P3["EAP method → MSK via RADIUS (Enterprise)"] --> PMK
  PMK["PMK (256 bit)"] -->|"4-way handshake: PRF(PMK, 'Pairwise key expansion', min/max(AA,SPA), min/max(ANonce,SNonce))"| PTK["PTK"]
  PTK --> KCK["KCK: MICs of handshake"]
  PTK --> KEK["KEK: wraps GTK"]
  PTK --> TK["TK: unicast data (CCMP/GCMP)"]
  GMK["GMK (AP only)"] --> GTK["GTK = f(GMK, nonce, AA): broadcast/multicast"]
  KEK -. "encrypts GTK in M3" .-> GTK
```
* For CCMP, KCK, KEK and TK are 128 bits each (384 bits). The lecture's 512 bits is the TKIP size, which adds two MIC keys.
* **The PTK input uses min/max** so both sides order AA, SPA, ANonce, SNonce identically.

### 6.2 The real protocol
* M1 is **unprotected** (no MIC).
* **M2 carries the RSN IE under the MIC, and so does M3.** Repeating the RSN IEs under the MIC protects the cipher-suite negotiation (carried in unprotected beacons and association frames) against **downgrade**. *Old exam Q: "how and when is RSN IE tampering detected?" Answer: when M2/M3 MICs verify, the IEs are compared with what was seen in the beacon/association.*
* Every EAPOL-Key frame has an **8-byte replay counter**. The authenticator increments it; the supplicant echoes it; it is covered by the MIC; the receiver accepts only the expected value. This **rejects replay and reordering and synchronises the FSMs**.
* **Integrity ≠ replay protection:** an old frame replayed verbatim still has a valid MIC. Only *state* (counter, nonce, protocol state) detects it.

### 6.3 The lab/exam abstraction (Lab S8, Fig. 2, used in the 2025 exam)
```mermaid
sequenceDiagram
  participant S as Supplicant S (PMK)
  participant A as Authenticator A (PMK)
  Note over A: nA ∈R {0,1}^64
  A->>S: m1 = (1, A, nA, "Ascon")   [no protection]
  Note over S: Check m̃1, nS ∈R {0,1}^64, KS = prf(PMK, S, A, ñA, nS)
  S->>A: m2 = ⟨2, S, nS, [ ]⟩KS
  Note over A: Check m̃2, KA = prf(PMK, S, A, nA, ñS), verify m̃2 under KA
  A->>S: m3 = ⟨3, A, nA, [ ]⟩KA
  Note over S: Verify m̃3 ⇒ assert authentic fresh key KS
  S->>A: m4 = ⟨4, S, [ ]⟩KS   then install keys
  Note over A: Check m̃4 ⇒ assert authentic fresh key KA, install keys
```
**Missing from the abstraction** (the lecture flags it): the replay counter. Also, nonces are 64 bits instead of 256.

### 6.4 The five security properties (IEEE) and the analysis template
1. **Supplicant authentication:** M2's MIC proves STA has the PMK.
2. **Authenticator authentication:** M3's MIC proves AP has the PMK. The PMK never crosses the channel.
3. **Fresh PTK:** both nonces are new each run.
4. **Key confirmation / synchronisation:** valid MICs mean both derived the same PTK.
5. **Secure key installation:** install TK and GTK, open the controlled port.

**Analysis questions [L5.2 s10]:**
* **Correctness:** if nothing is altered, ñA = nA and ñS = nS, so the same PRF inputs give KS = KA and every tag verifies. If a nonce is altered, the keys differ and the next tag fails.
* **Constant nonce:** with one constant, freshness rests on the other party alone. With both constant, every session has the **same PTK**, so recorded traffic and handshake messages replay into new sessions.
* **Forward secrecy: none.** Nonces and MACs are public, so a later-revealed passphrase gives the PMK and every recorded PTK. Periodic rekeying doesn't change this (all PTKs come from the same static PMK).
* **Unprotected M1 (He & Mitchell):** forged M1s can block or exhaust a supplicant that keeps state per M1. Fix: reuse the SNonce and keep only one pending handshake until a valid M3 arrives.
* **Chosen-message attack via M1? (2025 Q11) No.**
  1. Changing nA only changes a **KDF input**. The supplicant then tags m2 under a KS the authenticator doesn't share, so A detects the mismatch.
  2. Tagged messages contain the parties' **own** values, never values the attacker chose under a key the attacker influenced.
  3. Every key also depends on the honest party's own fresh nonce.
  4. m3 copies A's *original* nA, not the forged one.

### 6.5 The offline dictionary attack on WPA2-Personal
```mermaid
flowchart LR
  cap["Capture M1 + M2 (passive, or force with forged deauth)"] --> loop{"for each guess w' in dictionary"}
  loop --> pmk["PMK' = PBKDF2(w', SSID, 4096)"] --> ptk["PTK' = PRF(PMK', AA, SPA, ANonce, SNonce)"] --> mic["MIC' = MIC(KCK', M2)"] --> cmp{"MIC' = captured MIC?"}
  cmp -- no --> loop
  cmp -- yes --> win["password found with certainty"]
```
![WPA2 cracking time](figures/wpa2_cracking.png)

* The lecture's example: 3.59 × 10⁶ eight-character RockYou passwords at 10⁴ guesses/s ≈ **359 s ≈ 6 min**. GPUs are orders of magnitude faster.
* In the lab, PMK = Ascon-hash(password) **without iteration**. Recovering "Norwegian first name + suffix" takes moments (Lab S8 task 6).
* **Fix:** make guesses testable only *online*, i.e. use a PAKE (SAE).

### 6.6 The insider problem
Everyone on a WPA2-Personal network knows the PMK. An insider who captures another station's handshake derives its PTK and **decrypts its unicast traffic**. With the GTK, anyone can forge group traffic. Enterprise mode (per-user PMK) and WPA3 (fresh SAE PMK) avoid this.

### 6.7 KRACK: Key Reinstallation Attack (Vanhoef & Piessens 2017)
```mermaid
sequenceDiagram
  participant S as Supplicant
  participant M as Attacker (MitM channel)
  participant A as Authenticator
  Note over S,A: M1, M2 exchanged normally
  A->>S: M3 (replay ctr r)
  Note over S: install PTK, PN := 0
  S-xM: M4 (blocked)
  S->>A: data PN = 1, 2, 3 …  (encrypted)
  A->>S: retransmitted M3 (r+1)
  Note over S: REINSTALL same PTK, PN := 0 !!
  S->>A: M4
  S->>A: data PN = 1, 2, 3 … REUSED ⇒ same (K, nonce) ⇒ keystream reuse
```
* "Install" means load the key into the crypto engine **and initialise the PN**. One client even installed an all-zero key.
* **Root cause:** a missing state check. Retransmitting M3 is correct behaviour; the bug is **repeating a once-only action**.
* **Fix:** `if MIC_valid and not PTK_installed: install` else just answer with M4.
* **Course lesson ("security is hard to get right"):** the 4WHS was proven secure and CCMP was proven secure, but **their composition broke**. The 4WHS model contained no key installation and no PN; the CCMP proof assumed unique nonces. Formal models capture only part of the real machinery, yet they are still useful for finding attacks.

---

## 7. WPA3 and SAE (Dragonfly)
*Sources: L6, L7, L8 s2, Lab S9, 2025 exam Part III, [CR ch. 8]*

### 7.1 PAKE requirements [L6 s7]
* Password entropy ≪ 128-bit key, so:
  1. **Offline** dictionary attacks must be **infeasible** (for passive and active attackers).
  2. **Online** attacks must be **no better than one guess per run**.
* **Idea (EKE, Bellovin–Merritt 1992):** run an *ephemeral* public-key exchange and use the password to *protect the exchanged public values*. A guess yields only random-looking group elements, which can't be checked without solving a hard problem.
* **SAE** = Harkins' **Dragonfly** (2008 for 802.11s mesh, RFC 7664 2015). It is **balanced** (same password on both sides) and **symmetric** (either can start, same computation): ideal for "equals".
* **Placed at stage 2** (replacing Open System auth). It outputs the **PMK**, which goes into the unchanged 4WHS.

### 7.2 Password element
Both sides map (password, MAC_A, MAC_B) to a **secret group element**: a point **P/G** (the PWE) or a generator **g** of the order-q subgroup.
* **Hunting-and-pecking:** hash(pw, addrs, counter) until a valid element is found. The iteration count **depends on the password**, which leaks via timing and cache side channels (**Dragonblood**).
* **Hash-to-element (H2E):** constant-time hash-to-curve (RFC 9380). This is the fix.
* The lab skips this step (uses the standard base point G for EC; you build your own password→g map for MODP).

### 7.3 MP-SAE in a MODP group (Lab S9, Fig. 5)
```mermaid
sequenceDiagram
  participant A as Party A (secret g from password)
  participant B as Party B (secret g)
  Note over A: ra, ma ∈R Zq*, sa = (ra + ma) mod q, ta = g^(−ma) mod p, ma := 0
  A->>B: c1 = (sa, ta)   COMMIT
  Note over B: Check c̃1 (1 < s < q, t in subgroup, not own)
  Note over B: rb, mb ∈R Zq*, sb = (rb + mb) mod q, tb = g^(−mb) mod p, mb := 0
  B->>A: c2 = (sb, tb)   COMMIT
  Note over A: ka = (g^s̃b · t̃b)^ra mod p
  A->>B: c3 = va = prf(ka, sa, ta, s̃b, t̃b)   CONFIRM
  Note over B: kb = (g^s̃a · t̃a)^rb mod p
  Note over B: vb = prf(kb, s̃a, t̃a, sb, tb), verify vb = ṽa
  B->>A: c4 = vb   CONFIRM
  Note over A: verify va = ṽb
```
**EC-SAE over P-256 (Fig. 4):** the commit is (s, T = −m·G); K = r·(s̃·G + T̃); k = x-coordinate of K.

### 7.4 Correctness (Lab S9 task 2)
**MODP:** g^sb · tb = g^(rb+mb) · g^(−mb) = **g^rb**, so ka = (g^rb)^ra = **g^(ra·rb)** = kb. Exponents can be reduced mod q because ord(g) = q.

**EC:** sb·G + Tb = (rb+mb)·G − mb·G = rb·G, so Ka = ra·rb·G = Kb, and the x-coordinates are equal.

⚠️ **Flaw in the lab abstraction (CR §8.4, worth knowing):** both confirms list A's commit first, so **va = vb** in an honest run. An attacker impersonating B can send any commit, wait for A's c3, and **reflect it back as c4**. A's check passes, wrongly. (The attacker gets no key, so the 4WHS will fail, but SAE's authentication claim is broken.)
* **Fix:** asymmetric confirms. Each side puts **its own commit first** (as in the IEEE standard and the 2025 variant) and/or adds a role identifier or **send-confirm counter**.

**Mask erasure:** m must be erased after the commit, because whoever later learns m gets r = s − m and hence the session key.

### 7.5 Why SAE resists offline dictionary attacks
* A passive attacker has (sa, ta, sb, tb, va, vb). To test guess g′:
  * compute X′ = g′^sa · ta and Y′ = g′^sb · tb (these equal g^ra and g^rb if the guess is right);
  * to check va they need g^(ra·rb) from g^ra and g^rb, which is the **CDH problem**.
* Without ra or rb (never sent), **no test exists**. More recordings don't help (fresh independent randomness each run).
* **Active attacker:** runs the protocol with a guess and learns from the peer's confirm whether g′ = g. That is **one guess per run**, because the commit is sent before anything is learned. Rate-limiting makes this hopeless.

### 7.6 Further properties and attacks
| Property | Why |
|---|---|
| **Forward secrecy** | g^(ra·rb) from ephemeral, erased values. Knowing the password later gives g but still faces CDH. |
| **Mutual auth + key confirmation** | (With asymmetric confirms) a valid confirm needs k, which needs the password element and an ephemeral secret |
| **MitM can't modify commits** | Altered commits mean different keys, so the confirms fail (2025 Q15) |
| **Validation** | 1 < s < q; element valid (on curve, ≠ O / 1 < t < p, t^q = 1); reject a commit equal to your own (reflection). Missing checks enable small-subgroup / invalid-curve leaks. |
| **DoS** | Commits cost scalar multiplications. An AP under load demands an **anti-clogging token** (a MAC-address-bound cookie, like TCP SYN cookies) |

**Dragonblood (Vanhoef & Ronen 2019):**
1. **Transition-mode downgrade:** a rogue WPA2-only AP with the same password captures a WPA2 handshake, then the offline attack applies.
2. **Security-group downgrade:** reject commits until a weaker group is chosen.
3. **Side channels in hunting-and-pecking:** MODP timing, EC cache patterns. Each observation **partitions the dictionary**.

* **Fixes:** H2E, constant-time code, restricted transition mode and group negotiation.
* **Lesson (again):** the abstract protocol was fine. The attacks came from what it doesn't show: encoding, negotiation, timing, load.

### 7.7 WPA2-P vs WPA3-P summary
| | WPA2-Personal | WPA3-Personal |
|---|---|---|
| PMK | PBKDF2(pw, SSID), static | SAE output, fresh per session |
| Offline dictionary attack | **Possible** from one handshake | **Infeasible** (CDH) |
| Online guessing | – | ≤ 1 guess per run |
| Forward secrecy | None | Yes |
| Insider reads others' traffic | Yes | No |
| PMF | Optional | Mandatory |
| Known weaknesses | KRACK, offline cracking | Dragonblood side channels and downgrades |

### 7.8 The 2025 Part III variant (MODP Dragonfly with s = gʳ, t = hʳ)
```mermaid
sequenceDiagram
  participant A
  participant B
  Note over A,B: shared p = 2q+1, public g, password w, h = hash2groupelement(w, A, B)
  Note over A: ra ∈R Zq*, sa = g^ra, ta = h^ra
  A->>B: m1 = (sa, ta)
  Note over B: rb ∈R Zq*, sb = g^rb, tb = h^rb
  B->>A: m2 = (sb, tb)
  Note over A: ka = t̃b^ra
  A->>B: m3 = prf(ka, sa, ta, s̃b, t̃b)
  Note over B: kb = t̃a^rb, verify m̃3 = prf(kb, s̃a, t̃a, sb, tb)
  B->>A: m4 = prf(kb, sb, tb, s̃a, t̃a)
  Note over A: verify m̃4 = prf(ka, s̃b, t̃b, sa, ta)
  Note over A,B: PMK = prf(k, sa·sb mod p, ta·tb mod p)
```
* **Correctness:** ka = (h^rb)^ra = h^(ra·rb) = (h^ra)^rb = kb, so the PMK inputs are equal.
* **Offline attack fails:** to test guess h′ you must decide whether ta = h′^ra, i.e. whether (g, sa, h′, ta) is a **DH tuple**. That needs ra (the DLP of sa) or the DDH problem. Checking m3/m4 needs k = h^(ra·rb), the same problem. Independent runs don't accumulate.
* **Note the confirms are asymmetric** (each side's own values first), so the lab's reflection flaw is absent.
* **Commitment hiding:** gʳ is computational (vs perfect for r + m). See §4.4.

---

## 8. From abstract protocol to FSM to C
*Sources: Lab S6–S9 & App. C, L5.2 s5/s10–11, 2025 exam Q8–Q10, [CR ch. 9]*. **This was 30 of the 40 points in 2025 Part II.**

### 8.1 The gap
An abstract protocol shows **one ideal run**: "Check" summarises the validations and a failed assertion just stops. A real implementation must decide:
* encoding, typing and numbering of messages;
* what happens on **loss, duplication, delay, reordering, corruption**, or an unexpected message in a state;
* **timeouts, retries, give-up**;
* the **AEAD nonce**;
* **when keys are installed and secrets erased**;
* what to send on failure.

Crypto protocols are **stateful**.

**4-stage construction process (iterative, not waterfall):**
1. Understand the abstract protocol and the purpose of each message.
2. Write enhanced pseudocode per role (message types, sequence numbers, sizes, library calls).
3. **Design an FSM per role.** This is the creative engineering step.
4. Structure the C code directly from the FSM.

### 8.2 FSM vocabulary
* **Mealy machine:** the output/action is on the *transition* (state × event → action, next state). Notation `(s) --e/a--> (s′)`. **Used for protocols.**
* **Moore machine:** output on the *state*. Suits synchronous clocked circuits; needs a state per action. Equally expressive.
* **EFSM:** an FSM plus variables (retry counter k, timer, nonces, keys, keys_installed flag). Still finite with finite domains. "FSM" in protocol engineering almost always means EFSM.
* **Events:**
  * **External:** frame arrival.
  * **Internal:** timer expiry, check failed, retry limit reached.
* **Guards:** `e [g] / a` fires only if g holds. Guards compress the graph but push case analysis into code. The alternative style is a transition whose action *classifies* a frame (ok/dup/replay/corrupt/malformed) and raises an internal event.
* **Representations:** a state × event **matrix** (each cell = action + next state) or a labelled **graph**.

### 8.3 Errors vs attacks, deadlock vs livelock
| Random errors (channel) | Intentional attacks (MitM / insider) |
|---|---|
| corrupted fields, delayed/lost/duplicated frames, out-of-sequence, peers in inconsistent states | deleted/delayed frames, unexpected/reordered, **replay** (this or earlier run), failed integrity, out-of-bounds values, systematic probing |

The two are not always distinguishable: an attacker can imitate random errors.

* **Deadlock:** each waits for the other, forever.
* **Livelock:** both stay busy (looping, exchanging messages) without progress.

**Design process:**
1. Build the error-free FSM.
2. Add timeouts, retransmissions, error messages, resynchronisation and restart.
3. For each attack, decide whether to **recover, restart or abort**.

The goal is that **every state responds to every event**.

### 8.4 Why the MAC layer doesn't solve it
* 802.11 has **CRC-32 FCS** (detects all 1-, 2- and odd-bit errors and bursts ≤ 32), **ACK**, retransmission with the retry bit, ACK timeout ~45 µs, and retry limit 6 (short) / 3 (long) frames. That is **ARQ**.
* **But:**
  * the retry limit is eventually hit and the layer above may not be told;
  * **CRC and ACK are not cryptographic.** A MitM can block a frame and still send the sender an **unauthenticated ACK**.
* **The conundrum:** if the AP sent m1 and never got m2, it can't know which happened: m1 lost, m2 lost, the STA moved or died, or an attacker interfered. **Only security-protocol-level timers** resolve this (complete correctly or abort securely, without deadlock).

### 8.5 Worked 2025 Q9: FSMs for the 4-way handshake
**Constraints, Authenticator:**
* Starts Idle, waiting for assoc.
* Drops malformed or unexpected messages.
* Resends on timeout with retry counter k; Fail if k > 3.
* Fail if the m2 or m4 integrity check fails; on a valid m4, install keys and succeed.

**Constraints, Supplicant:**
* Drops malformed or unexpected messages.
* Fail if the m3 integrity check fails.
* On a valid m3 with keys not installed, install keys and succeed.
* No timers.

```mermaid
stateDiagram-v2
  direction LR
  state "AUTHENTICATOR" as AUTH {
    [*] --> IDLE
    IDLE --> WAIT_M2: assoc / nA∈R, send m1, k:=0, start T
    WAIT_M2 --> WAIT_M2: timeout [k≤3] / resend m1, k++, start T
    WAIT_M2 --> WAIT_M2: bad or unexpected / drop
    WAIT_M2 --> WAIT_M4: m2 [tag ok] / derive KA, send m3, k:=0, start T
    WAIT_M2 --> FAIL: m2 [tag fails] or timeout [k>3]
    WAIT_M4 --> WAIT_M4: timeout [k≤3] / resend m3, k++, start T
    WAIT_M4 --> WAIT_M4: bad or unexpected / drop
    WAIT_M4 --> SUCCESS: m4 [tag ok] / install keys
    WAIT_M4 --> FAIL: m4 [tag fails] or timeout [k>3]
  }
```

```mermaid
stateDiagram-v2
  direction LR
  state "SUPPLICANT" as SUP {
    [*] --> S_IDLE
    S_IDLE --> WAIT_M3: m1 / nS∈R, derive KS, send m2
    S_IDLE --> S_IDLE: bad or unexpected / drop
    WAIT_M3 --> WAIT_M3: bad or unexpected / drop
    WAIT_M3 --> WAIT_M3: m1 / new nS, derive KS, send m2   (EXTENSION, Q10)
    WAIT_M3 --> S_SUCCESS: m3 [tag ok ∧ not installed] / send m4, install keys
    WAIT_M3 --> S_FAIL: m3 [tag fails]
    S_SUCCESS --> S_SUCCESS: m3 [tag ok] / resend m4, NEVER reinstall   (EXTENSION, lost m4)
  }
```

**Q10, lost m2:**
1. The supplicant is in WAIT_M3. The authenticator times out and resends m1.
2. The supplicant **drops m1 as unexpected**. This repeats until k > 3.
3. The authenticator fails while the supplicant waits forever: **deadlock**.

**Two official fixes:**
1. Give the supplicant its own timeout and retransmission, with timeout values **carefully matched** between the roles.
2. Let the **supplicant restart on any m1** (as the real standard does). Refinement: recognise a retransmitted m1 by its unchanged nA and resend the cached m2.

**Check the extension against attacks:**
* It must **never cause double key installation** (KRACK).
* m1 is unauthenticated, so an attacker can now restart the supplicant at will (the He–Mitchell DoS).

**Symmetric case, lost m4:**
* The authenticator resends m3, but the supplicant is in a terminal SUCCESS state that drops everything. The authenticator fails while the supplicant thinks it succeeded: **a disagreement about whether a session exists**.
* **Fix:** in SUCCESS, answer a valid m3 with m4 **without reinstalling**.

**Comparison with "the lab FSM" (Q9 second half):** mention the number of states, where checks live (guards vs classify-then-event), whether timers exist on both sides, how retries are counted, terminal states, and behaviour on duplicates. The point: *FSMs may differ internally but must produce equivalent external behaviour.*

### 8.6 From FSM to C: nested switch/case
```c
typedef enum { IDLE, WAIT_M3, SUCCESS, FAIL } state_t;
typedef enum { EV_M1, EV_M3, EV_BAD } event_t;
static state_t state = IDLE;  static bool keys_installed = false;

void handle(event_t ev, const frame_t *f) {
  switch (state) {                       /* outer: current state   */
  case IDLE:
    switch (ev) {                        /* inner: event           */
    case EV_M1: choose_nonce(); derive_ks(f); send_m2(); state = WAIT_M3; break;
    default:    log_drop(f); break;      /* unexpected: drop       */
    } break;
  case WAIT_M3:
    switch (ev) {
    case EV_M3:
      if (!tag_ok(f))            state = FAIL;
      else if (!keys_installed){ send_m4(); install_keys(); keys_installed = true; state = SUCCESS; }
      break;
    case EV_M1: choose_nonce(); derive_ks(f); send_m2(); break;   /* extension */
    default:    log_drop(f); break;
    } break;
  case SUCCESS:                          /* m4 may have been lost  */
    if (ev == EV_M3 && tag_ok(f)) send_m4(); else log_drop(f);   /* never reinstall */
    break;
  default: break;                        /* FAIL is terminal       */
  }
}
```
**Why nested switch:**
* Listing every event under every state shows forgotten events immediately.
* At most s·e cases.
* The compiler builds a **jump table**, so dispatch is O(1). An if/else chain tangles and slows as states are added.

**Around the handler:** a receive callback (parse frame → event), timers (→ timeout events), and verbose logging so a two-device run is observable.

---

## 9. Lab project checklist
*Syllabus §3. The lab description itself is on Canvas, not in this repo. Read it alongside [CR ch. 10].*

| Session | Topic | What you must be able to explain |
|---|---|---|
| S1 | ESP32-C6 platform | 32-bit RISC-V 160 MHz + LP core, Wi-Fi 6 2.4 GHz, BLE, 802.15.4. HW AES/SHA/HMAC/RSA/ECC, **TRNG**, secure boot. MIFA antenna ≈ λ/4. Battery estimate = weighted average of TX/RX/sleep currents at a 1 % duty cycle |
| S2 | ESP-IDF, FreeRTOS | Bootloader → FreeRTOS → `app_main()` task (not `main()`). Executable ≫ source because it links the runtime, OS and Wi-Fi stack |
| S3 | RC4 / stream cipher on lossy channel | One continuous stream desyncs on a lost frame, so each frame must be **independently decryptable** (per-frame key from counter, or send offset). **WEP's failures:** 24-bit IV in clear (repeats via birthday), IV ‖ key related keys (**FMS** recovers the key), **linear CRC-32** (bit-flip and fix checksum). Fix: KDF per frame from a never-repeating counter + a real MAC = CCMP / Ascon AEAD |
| S4 | **TRNG vs PRNG** | See §3.5. Rejection sampling, endianness of the 256-bit P-256 prime |
| S5 | Frames, sniffing, privacy | Promiscuous-mode ESP32 sniffer → serial → Wireshark. Beacons, active/passive scan, WPA2/WPA3 AP, randomised MACs, IE fingerprinting, deauth/disassoc attacks, PMF, rogue AP |
| S6 | **Peer-to-peer ping-pong** | Shared n0, T and MACs. Check sender and expected number, increment, return, T times. Failure analysis → FSMs → nested switch → stress test (large T, distance until RSSI hits the noise floor) → add Ascon AEAD (sniff before/after: **MAC header + AD stay visible**) |
| S7 | Challenge–response (Fig. 1) | §4.2: FSM per role, nonce supply, checks, reflection |
| S8 | **4-way handshake** (Fig. 2) | §6, §8.5. Replay counter missing in the abstraction. **Offline dictionary attack** on a captured handshake |
| S9 | **SAE** (Figs. 3/4/5), EC P-256 and MODP | §7. Correctness proof, password→generator map, why no offline attack |
| S10 | **Jamming** with USRP B210 | §1.4: DSSS (802.11b) vs OFDM (g/n/ax), throughput and loss vs distance, with and without noise |
| S11 | Own experiment | |

**Recall your own group's FSMs for Fig. 2 (4WHS) and Fig. 3 (SAE).** The syllabus explicitly says so, and 2025 Q8 asked for exactly this ("recall and draw the FSM diagrams that your group constructed, list all external and internal events").

**Generic event list to quote:**
* **External:** m_i received (valid / malformed / unexpected / failed tag / duplicate / replayed), assoc received.
* **Internal:** timer expired, retry limit reached, check failed, keys installed, user start/abort.

---

## 10. Mobile networks: 4G and 5G AKA
*Sources: L2 s20–21, L3 (guest lecture R. Borgaonkar), L9 s18–23, [CR ch. 11]*

### 10.1 Requirements and root of trust [L9 s19]
1. **Access control:** identify the subscription (billing).
2. **Confidentiality and integrity** of voice, data and signalling on the radio link.
3. **Privacy:** no identifying, linking or locating.
4. **Usability:** no burden on the user.

**These conflict:** access control needs identification, which threatens privacy.

* **Root of trust:** a 128- or 256-bit long-term **K** shared by the **(U)SIM** (tamper-resistant; K never leaves it; also eSIM/iSIM) and the home **HSS/AuC** (4G) or **UDM/ARPF** (5G).
* All AKAs are **symmetric challenge–response between SIM and home network**, relayed by a possibly foreign serving network.
* **Generations:**
  * **GSM:** **one-way** (subscriber only) + weak A5 ciphers. A 2G IMSI catcher is a **full MitM**.
  * **UMTS:** adds **network authentication (AUTN + SQN)**.
  * **LTE:** a key hierarchy bound to the serving network.
  * **5G:** **home control**, **SUPI concealment**, optional user-plane integrity.

### 10.2 Identities
* **IMSI** = MCC (3) ‖ MNC (2–3) ‖ MSIN (≤ 10), up to 15 digits. It identifies the *subscription*, not the device (that's the IMEI) or the phone number.
* **TMSI/GUTI:** a temporary identity assigned over the encrypted link. The IMSI is ideally sent only on first use, after network data loss, or when roaming.
* **5G:** **SUPI** (contains the IMSI) is never in clear. **SUCI** = an ECIES encryption of the MSIN. **5G-GUTI** must be refreshed.

### 10.3 EPS-AKA (4G)
```mermaid
sequenceDiagram
  participant U as USIM/UE (IMSI, K)
  participant M as MME (serving network)
  participant H as HSS (IMSI, K)
  U->>M: GUTI or IMSI
  M->>H: IMSI, SN id
  Note over H: fresh RAND, next SQN. MAC=f1(K,SQN,RAND,AMF), XRES=f2, CK=f3, IK=f4, AK=f5(K,RAND). AUTN=(SQN⊕AK)‖AMF‖MAC. K_ASME=KDF(CK,IK,SNid,SQN⊕AK)
  H->>M: RAND, AUTN, XRES, K_ASME
  M->>U: RAND, AUTN
  Note over U: AK=f5(K,RAND), unmask SQN, verify MAC (network authentic?), check SQN fresh, RES=f2, derive K_ASME
  U->>M: RES
  Note over M: RES = XRES ? ⇒ subscriber authentic
  M->>U: NAS Security Mode Command (algs), integrity-protected
  U->>M: NAS SMC Complete
  Note over U,M: AS SMC via eNB with K_eNB, then encrypted user data
```
* **AUTN** = "hidden counter + control field + authenticity seal". The **SQN** gives the network's freshness **without a challenge from the UE**.
* **Resynchronisation:** if the SQN is out of window, the USIM returns **AUTS = (SQN_MS ⊕ AK\*) ‖ MAC-S**, with AK\* = f5\*(K, RAND) and MAC-S = f1\*(…). The HSS verifies MAC-S, resets its SQN and sends fresh vectors. **f1\*/f5\* ≠ f1/f5, so AUTS can't be replayed as AUTN.**
* **Key hierarchy:** K → CK, IK → K_ASME → NAS keys (MME) and K_eNB → AS keys (RRC enc/int, UP enc).
* **4G user plane is encrypted but NOT integrity-protected.** The **ALTER** attack bit-flips encrypted DNS packets to redirect traffic.

### 10.4 5G-AKA
```mermaid
sequenceDiagram
  participant U as UE (K)
  participant S as SEAF/AMF (serving)
  participant A as AUSF (home)
  participant D as UDM/ARPF/SIDF (home, K)
  U->>S: SUCI or 5G-GUTI
  S->>A: SUCI, SN name
  A->>D: SUCI, SN name
  Note over D: SIDF: SUCI → SUPI. Generate RAND, AUTN, XRES*, K_AUSF (bound to SN name)
  D->>A: RAND, AUTN, XRES*, K_AUSF, SUPI
  Note over A: store XRES*, HXRES* = SHA-256(RAND‖XRES*), derive K_SEAF
  A->>S: RAND, AUTN, HXRES*
  S->>U: RAND, AUTN
  Note over U: verify AUTN (as 4G), compute RES*, K_SEAF
  U->>S: RES*
  Note over S: HRES* = H(RAND‖RES*) = HXRES* ?  (local check)
  S->>A: RES*
  Note over A: RES* = XRES* ?  (home decides)
  A->>S: result, K_SEAF, SUPI (only now!)
```
**Why the change (increased home control):**
* In 4G the home gave XRES to the visited network and had to trust its report, which allowed billing fraud by a dishonest roaming partner.
* In 5G the **home verifies RES\* itself** and releases the **SUPI and K_SEAF only after success**. HXRES\* still lets the serving network reject wrong answers locally.
* Binding to the **SN name** prevents cross-network reuse.

**Other 5G features:**
* the **ABBA** parameter (anti-bidding-down between feature sets);
* **EAP-AKA′** as an alternative;
* **user-plane integrity**;
* **UE-assisted network-based false-BS detection** from measurement reports;
* paging by **5G-S-TMSI** only, with **GUTI refresh after paging**. In 4G, the paging occasion is derived from the IMSI, so it leaks ~10 bits of it.

### 10.5 Attacks on AKA (privacy, not keys)
* **Linkability via failure messages:**
  1. Capture one (RAND, AUTN) sent to the target and replay it to every phone.
  2. The **target** answers **sync failure** (MAC ok, SQN stale); **others** answer **MAC failure**. That distinguishes the target without any identifier.
* **XOR in AUTS:** the SQN is masked with AK\*, which depends only on K and RAND. Two AUTS values for the same replayed RAND reveal **SQN₁ ⊕ SQN₂**, i.e. the subscriber's activity in between. This applies to 3G, 4G and 5G-AKA, which all share the SQN mechanism.
* **Downgrade:** unprotected rejects ("Registration Reject: 5GS services not allowed", "LTE not allowed") push the phone to an older generation that sends the IMSI in clear. Many phones lack automatic recovery or a "5G-only" setting.
* **Non-standalone 5G (2025 Q4):**
  * The 5G radio is anchored in a **4G core**, so **4G identity handling applies**: IMSI not concealed, GUTI reallocation not mandatory (one operator kept the **same GUTI for 10+ days**, across reboots and flight mode), downgradable.
  * SUPI concealment, GUTI refresh, S-TMSI paging, UP integrity and catcher detection exist **only in SA**.
* **Beyond the radio link** [L3]: the **Greek wiretapping scandal** (abused lawful-interception functions = backdoor), the **Snowden** documents (nation states targeting operators), **SS7** design weaknesses, configuration errors and outages, and the 5G **service-based architecture** (cloud, HTTP/TLS APIs, virtualisation) widening the attack surface.

---

## 11. Identity privacy, IMSI catchers and 5G SUCI
*Sources: L9, L3, [CR ch. 12]*

### 11.1 Mobility management, the root of the problem
* **CONNECTED mode:** the **network** controls handover.
* **IDLE mode:** the **UE** selects and reselects a cell ("camps"), using the beacon (MCC, MNC, **LAC**, CellID, neighbour list) and the criteria **C1** (≈ received level above minimum) and **C2** (= C1 + reselection offset CRO − …). It moves to the best C2.
* **Location update** happens at switch-on, periodically, on a **new LAC**, and when answering paging. It is a **precursor to AKA** and carries an **identity** (TMSI, or the IMSI if an *Identity Request* asks).
* **"Identify privately!"** [L9 s37]: you must say who you are **before** any key exists. A TMSI defeats a **passive** observer, but **not** an active one sending an Identity Request (there is no security context, so the phone can't tell whether the network is genuine).

### 11.2 How a 2G/3G IMSI catcher works
```mermaid
sequenceDiagram
  participant MS as Mobile station
  participant C as IMSI catcher (false BS)
  C-->>MS: beacon: strong signal, NEW LAC, high reselection offset
  Note over MS: reselect cell → new location area (≈1 min)
  MS->>C: Location Updating Request (LAI, TMSI)
  C->>MS: Identity Request (IMSI)
  MS->>C: Identity Response (IMSI)   [+ maybe IMEI]
  Note over C: store IMSI (few seconds)
  C->>MS: Location Updating Reject (cause) → phone returns to real network
  Note over C,MS: …or keep it camped: MitM, forward calls/SMS, read, DoS, OTA reconfigure
```
* **Three stages:** (1) attract, (2) identify, (3) optionally keep it camped as a MitM.
* **2G:** no network authentication, so a full MitM with **no encryption chosen**.
* **3G+:** the catcher can't produce a valid AUTN, so it **captures identities only**. Full interception needs a **downgrade to 2G** (easy: rejects are unprotected).
* **Pure LTE works too** (Mjølsnes & Olimid 2017, "Easy 4G/LTE IMSI catchers for non-programmers"):
  * **eNodeB_Jammer** detaches the UE from the real cell;
  * **eNodeB_Collector** imitates the operator's cell on the **second-highest-priority frequency** with higher power, so the UE reselects, attaches and gives its IMSI on request;
  * hardware: USRP B200mini / HackRF + laptops; software: OpenAirInterface.
* **Uses:**
  * **monitoring:** mass registration in an area, linking person–phone–IMSI, tracing a known IMSI, who enters or leaves a building;
  * **active interception:** eavesdrop, generate calls and SMS, reconfigure via baseband backdoors, DoS.
  * More than 130 vendors (StingRay, etc.).
* **Why police use catchers instead of the HLR/HSS:**
  * **technical:** the HLR knows only the location area for an idle phone;
  * **legal:** a warrant is needed before the fact and leaves a formal record, while a covert operation leaves none.

### 11.3 The Oslo IMSI-catcher case (Dec 2014 – 2015)
* **Timeline:** Aftenposten measured with counter-surveillance equipment and found signs near government buildings. PST first denied, then found indications. The parliamentary intelligence oversight committee investigated. The **2015 revised budget** funded detection equipment (6 MNOK purchase + 6 MNOK/year).
* **Data:** ~42 000 lines; 3 rounds in Dec 2014 + 1 in Apr 2015; three operators. Analysed in Retterstøl's 2015 NTNU master's thesis.

**Detection-by-anomaly evidence:**

| Anomaly | Why suspicious |
|---|---|
| A cell's **LAC changes** while all other parameters stay static, sometimes to *another operator's* LAC, sometimes for one measurement, with constant RxL | Same transmitter faking a new location area to force updates |
| A **single-cell location area** with a LAC used nowhere else | Catchers use a unique LAC |
| **Abnormally high C2** | Makes the cell attractive for reselection |
| **C2 − C1 is ODD** | Impossible for a legitimate cell: CRO is configured in **2 dB steps**, so C2 − C1 must be even. **Strongest evidence: cell 32478, Myntgata.** |
| Telenor cells in a Network Norway neighbour list | **Innocent:** a roaming agreement. Telling an attack from an odd but legitimate configuration was the hard part. |

### 11.4 5G SUCI with ECIES (TS 33.501 Annex C)
```mermaid
sequenceDiagram
  participant U as UE / USIM (holds PK_HN, HNPKI, routing indicator)
  participant S as Serving network (SEAF/AMF)
  participant H as Home network SIDF (SK_HN)
  Note over U: 1 fresh ephemeral (sk_eph, PK_eph)
  Note over U: 2 Z = ECDH(sk_eph, PK_HN)
  Note over U: 3 K = X9.63-KDF(Z, PK_eph), split EK(16B) ‖ ICB(16B) ‖ MK(32B)
  Note over U: 4 C = AES-128-CTR(EK, ICB, MSIN)
  Note over U: 5 T = MSB64(HMAC-SHA-256(MK, C))
  U->>S: Registration Request(SUCI = SUPI type ‖ MCC‖MNC ‖ routing ind ‖ scheme id ‖ HNPKI ‖ PK_eph‖C‖T)
  Note over S: routes on MCC/MNC, CANNOT recover SUPI
  S->>H: authentication request (SUCI)
  Note over H: select SK_HN by HNPKI, Z = ECDH(SK_HN, PK_eph), same KDF, verify T, decrypt → MSIN → SUPI
  H-->>S: 5G-AKA vector (SUPI released only after successful auth)
  S->>U: RAND, AUTN
```
**Why each part of ECIES:**
* **Fresh ephemeral key per SUCI**, so two SUCIs of the same user are **unlinkable**. Deterministic encryption under a fixed key would be linkable.
* **ECDH with the home's static key:** only the SIDF can decrypt.
* **KDF:** separate encryption and MAC keys.
* **Encrypt-then-MAC:** integrity of the ciphertext.
* **Why not symmetric?** To pick the symmetric key the network must first know *who* you are, which is the problem itself. **One public key serves all subscribers** and breaks the circle.

**Profiles:**
* **A:** Curve25519/X25519.
* **B:** secp256r1 (cofactor DH, point compression).
* **Both:** X9.63 KDF with SHA-256, AES-128-CTR, HMAC-SHA-256 with a 64-bit tag.

**What still leaks / open issues:**
* **MCC/MNC, SUPI type, routing indicator and HNPKI are in clear** (needed for routing). This reveals the **home operator**, so foreign SUCIs stand out when roaming.
* The **null scheme** sends the MSIN in clear.
* **Downgrade to LTE** and ask for the IMSI.
* **"Shortcut":** capture a SUCI or GUTI, then ask the operator (legally) for the SUPI.
* The **AKA linkability attacks** still work ("SUCI catchers", Chlosta et al. 2021).
* **Physical transceiver fingerprints** (signal timing, imperfections).

**L9 conclusion:** the privacy requirement of the radio link holds **neither in GSM, UMTS nor LTE**. 5G improves on this without closing every route.

---

## 12. Essay 1: The Signal Double Ratchet (Oset)
*"Why the Double Ratchet Is Trusted, and Where That Trust Ends." Read the full essay (12 pp) once. [CR ch. 13]*

### 12.1 Thesis
Signal (also in WhatsApp, Messenger, Google Messages) is well designed within its threat model, and its most useful property is **recovery from compromise**. The **trust is deserved but conditional**.

### 12.2 Session protocols vs ratchet
* **WPA2, WPA3 and TLS 1.3 are session protocols.** Every key traces back to the **initial handshake**. TLS 1.3's key update derives the next secret from the current one, so no new secret material enters. One exposed traffic key exposes the rest of the session, and it **can't heal**. KRACK: once a key was reinstalled, nothing in the session could detect or reverse it.
* **Messaging** is long-lived, asynchronous and offline-tolerant. The initial secret is a **starting point, not a permanent boundary**.

### 12.3 Handshake: X3DH → PQXDH
Bob publishes a bundle on the server:
* **Identity Key (IK, long-term)**;
* **Signed Prekey (SPK, medium-term)**;
* a stock of **One-Time Prekeys (OPK)**.

Alice combines them with a fresh ephemeral key, so she can start a session **while Bob is offline**. The used OPK must be **erased** by both the server and Bob. **If none is left, FS of the initial secret rests on the SPK's lifetime.**

**PQXDH** adds **one Kyber-1024 (ML-KEM) encapsulation**. This makes the *initial secret* (and everything derived from it) resist **harvest-now-decrypt-later**. It does **not** make *recovery* post-quantum: the only new secrets after the handshake are DH outputs, which a quantum attacker can compute.

### 12.4 The two ratchets
```mermaid
flowchart LR
  RK0["Root key RK"] --> DH1{{"DH ratchet step<br/>DH(A1, B0) on change of direction<br/>(new ratchet pubkey in header)"}}
  DH1 --> RK1["new RK"]
  DH1 --> CKs0["sending chain CKs0"]
  CKs0 -->|KDF| CKs1 -->|KDF| CKs2
  CKs0 -.-> MK0["MK0 → msg 1 (then delete)"]
  CKs1 -.-> MK1["MK1 → msg 2 (then delete)"]
  RK1 --> DH2{{"next DH step on reply"}} --> CKr["receiving chain → MK'0 for reply"]
  classDef fs fill:#e8f1ff,stroke:#2a6fdb
  classDef pcs fill:#fff0e6,stroke:#e0663a
  class CKs0,CKs1,CKs2,MK0,MK1 fs
  class DH1,DH2 pcs
```
* **Symmetric ratchet (blue) gives forward secrecy.** KDF(CK) → (MK, next CK), with HMAC-SHA-256/512. One-way plus deletion means a thief of the current CK goes **forward but not back**.
* **DH ratchet (orange) gives post-compromise security.** On each change of speaking direction, a new ratchet pubkey arrives in the header. Mixing DH output into RK gives fresh chains, injecting randomness the thief hasn't seen, so the conversation is **private again after one round trip**.
* **Conditions:** the attacker stays **passive**; device **randomness and identity keys** are uncompromised. If the device *stays* compromised, it sees each new key.

### 12.5 SPQR and the hybrid Triple Ratchet
* A **KEM can't replace DH directly**:
  * it is **ordered** (one side publishes a key, the other answers with a ciphertext), so the roles can't swap and it spans several messages;
  * it is **large** (>1 kB vs 32 B for X25519), so it can't ride in every header;
  * "send one every N messages" assumes both are online, and the bigger messages are easy to drop.
* **SPQR:** the key and ciphertext are cut into **37 and 34 erasure-coded chunks**, one per message. It advances only after a complete **epoch**. Cost: **slower PQ recovery**.
* **Hybrid Triple Ratchet:** the DR and SPQR run in parallel; a KDF **mixes their message keys**, so the attacker must break **both** ECC and ML-KEM.
  * The *name* "Triple Ratchet" was used earlier by Bienstock et al. for a classical extra DH step.
  * **No formal proof of SPQR exists.**

### 12.6 What the proofs assume
**The proofs:**
* Cohn-Gordon et al. 2017 (X3DH + ratchet): sound in their model.
* Alwen–Coretti–Dodis (modular decomposition): **the whole can be weak even if the parts look secure**.
* Bienstock et al. 2022: PCS needs a real **recovery window**.
* Collins–Riepel–Tran 2024: tighter multi-session bounds; the loss doesn't disappear.

**Three shaping assumptions:**
1. **Simplified message handling:** out-of-order delivery and **skipped-message keys** are abstracted away.
2. **Key erasure** is assumed. Real devices keep keys in memory, storage, backups and logs. **FS and PCS depend on deletion, which the protocol can't enforce: its strongest property is delegated to the part of the system it controls least.**
3. **Restricted compromise patterns.**

### 12.7 Attacks outside the proved model
* **Bienstock et al. 2022: rapid repeated compromise.** The attacker compromises again before Bob's reply completes a DH step. Fix: a cheap extra ratchet step (their "Triple Ratchet").
* **Cheval, Jacomme, Richards 2026** (**ProVerif**; models out-of-order delivery, skipped keys, multiple sessions, PQXDH) found **3 attacks on FS**:
  1. **Unset chain key = None** *(spec only)*. The pseudocode compares the header DH key to a stored None. An attacker sending None skips the ratchet step and derives a message key from None (a public constant), losing the secrecy and authentication of that message. No real implementation did this. **Spec rev. 4 now requires failure.**
  2. **Storing an unconfirmed session** *(libsignal)*. If the new session's confirmation failed but another stored session decrypted the message, libsignal saved the unfinished state, **including the private signed prekey**. A later device compromise then breaks FS of past sessions using that SPK. Needs: no OPK + a broken PQ half. Fixed within a week (WhatsApp in Sept 2025).
  3. **Replaying a modified PQXDH message** *(implementation)*. Adding one of Curve25519's few **low-order (exceptional) points** to the ephemeral key gives a *different* public key with the *same* shared secret. Duplicate detection was by key, so two sessions were built; compromising the copy exposed the original. Needs: no OPK. Fix: reject such keys.
* **None broke the KDF chain.** All exploited **state** the old models omitted. Lesson: **run model checkers on every revision**. Trust is tied to *a version, an implementation and a set of assumptions*.

### 12.8 Out of scope
* **Active attacker with a stolen state:** substitutes ratchet keys and stays in; PCS never happens.
* **Safety Numbers** (a fingerprint of the **two identity keys**, compared in person or by QR) detect a MitM **at setup** (the two sides see different numbers). They contain **no ratchet keys**, so they **can't detect an attacker already inside**. They only work if users compare.
* **Endpoint spyware** (Pegasus) reads before encryption and after decryption, and defeats erasure.
* **Wireless metadata:** 802.11 addresses, frame sizes and timing reveal who talks when (Pang et al. fingerprinting).

**Four conditions for trust:**
1. keys erased;
2. randomness fresh;
3. identity keys authenticated (Safety Numbers compared);
4. stored state bounded.

**The wider point:** E2EE moves trust from the operator to **published specs, open code and public research**.

---

## 13. Essay 2: Galileo OSNMA and the receiver's clock (Shouaib)
*"Only If the Clock Is Right." Read the full essay (10 pp) once. [CR ch. 14]*

### 13.1 Thesis
OSNMA (operational **July 2025**; the **only** operational navigation-message authentication in any GNSS) is narrower than its name, in **three different ways**:
1. it protects **data, not distance** (a property of message authentication in general);
2. it holds **only if the receiver's clock is right** (inherited from TESLA);
3. that clock **may have been wrong since start-up** (a property of the specification).

**Context:** Nkom measured sustained jamming and spoofing in **East Finnmark**.

### 13.2 Why TESLA? Bandwidth.
* The **I/NAV** message is sent in 2 s pages; **15 pages = 30 s sub-frame**.
* Only **40 bits per page** are available for OSNMA: **20 bit/s = 600 bits per sub-frame**.
* An **ECDSA P-256 signature is 512 bits** (≈85 % of a sub-frame) for one satellite and one data set. That is infeasible, and the format can't be widened without breaking deployed receivers.
* **Solution:** sign **rarely** (only the root key) and use symmetric MACs in between.

### 13.3 TESLA mechanics
* **One-way chain:** K_i = H(K_{i+1}) from the secret seed K_N down to the root **K_0**.
  * K_0 is signed with **ECDSA P-256**.
  * The public key is checked against a **Merkle tree root** from the Galileo Service Centre (out of band).
* Each sub-frame carries **truncated 40-bit MAC tags** under a still-secret key. **The key is disclosed in a later sub-frame.**
* A receiver authenticates a disclosed key by **hashing forward** to a trusted key. This **tolerates arbitrary loss** (no return channel).
* **MAC input:** m = **PRN_D ‖ PRN_A ‖ GST_sf ‖ CTR ‖ navdata**.
  * PRN_D is the satellite whose data is covered; PRN_A is the transmitting satellite.
  * **Self-authentication:** PRN_D = PRN_A. **Cross-authentication:** they differ, so OSNMA-capable satellites vouch for those that aren't.
  * The binding means a tag **can't be moved** to another satellite, sub-frame or position.

![TESLA timeline](figures/tesla_timeline.png)

**The step that carries the security:** accept a tag only if it **arrived before its key was disclosed**. After disclosure, anyone can compute valid tags and **every cryptographic check still passes**.
* Spec: GST synchronisation must be better than **T_L = 30 s** (the gap from the end of a tag to the start of its key), or **T_L + 300 s** in **slow mode**.
* The receiver keeps a local reference time with error bound **B**, must claim **B ≤ T_L**, and checks **|t_LRT − t_GST| < B**. **The manufacturer chooses B.**

### 13.4 Four threats (Table 1). Know this table.
| Threat | What the adversary alters | Detected by OSNMA? |
|---|---|---|
| **Message forgery** | Message content | **Yes**: tags fail |
| **Signal replay / meaconing** | *When* genuine data arrives | **Only via the timing check**, if the clock is sound |
| **Ranging manipulation** (delay/relay) | Apparent travel time → pseudoranges | **No** |
| **Jamming** | Nothing: denies the signal | **No**, not by design (availability; the receiver knows) |

**OSNMA authenticates the data a position is computed from, never the position.** GST_sf in the MAC proves **when data was sent, not when it was received**. The planned **Signal Authentication Service** concedes the gap.

**2025 Q5 answer:** an advanced spoofer copies the authenticated data while slowly drifting the signal's delay, amplitude and phase. **The physical signal isn't covered by the authentication.**

### 13.5 The clock requirement is asymmetric (Table 2)
| Clock error | What the receiver wrongly believes | Result |
|---|---|---|
| **Behind** true time | The key is still secret (it's public) | **Accepts forgeries: SECURITY failure** |
| **Ahead** of true time | The key is already public (it's secret) | Rejects valid data: **availability** failure only |

**So the cheapest attack isn't cryptographic: retard the receiver's sense of time.** It needs:
* a nearby **transmitter** with enough power;
* **recordings** of past OSNMA data (public);
* **access to the time source** (the deciding factor): unauthenticated **NTP** (MitM), host time, or unauthenticated vendor commands.

**Wang et al. (2026):**
* A survey-grade receiver (NTP, **B = 30 s**) accepted a replay **150 s late**.
* An industrial module (**B = 15 s**, *stricter*) accepted a replay **> 2 days late**.

**Consistency ≠ correctness:** the check compares the local time with time read *from the signal*. An attacker who moves both moves the window, and no B helps. **The issue is the provenance of the time reference, which lies outside the protocol.**

### 13.6 Initialisation inheritance (specification)
The receiver may propagate GST_sf internally (+30 s per sub-frame), but the **initial value must be read from the signal**. An offset **Δ at initialisation is inherited forever with perfect internal consistency**: no step ever compares against an independent reference. This is a *specification* property, not an implementation bug.

The designers knew this and introduced **slow mode**: a 5 ppm oscillator drifts ~10 s in 23 days without GNSS; with slow mode it takes ~370 days to reach an equivalent error.

### 13.7 Remedies (Table 3)
| Measure | Addresses | What remains |
|---|---|---|
| **Slow mode** (key held back 10 sub-frames, ~330 s) | Clock manipulation (needs a 10× larger offset) | **10× latency** on top of a ~100 s time-to-first-authenticated-fix. Least likely to complete under intermittent reception, which is exactly where it's needed. |
| **Geography-bound keys** | One captured key spoofs anywhere on Earth (the deployed system uses **one shared chain**; the 2016 design proposed per-satellite keys) | Confines the attack to a region; needs a system change |
| **Signal Authentication Service** | Ranging gap | Not deployed |
| **Authenticated network time (NTS, RFC 8915)** | Forged NTP replies | Nothing for free-running or host-set clocks |
| **Refuse backward corrections** | The dangerous backward error | A genuinely offline receiver can't tell a correction from an attack |
| **Authenticated time-setting interfaces** | Host or vendor commands | Moves the trust boundary |
| **Cross-check independent sources** | Single manipulable source | Needs several sources, which may share one adversary |

**Never present an unverifiable position as authenticated.** Reporting it as "unauthenticated" versus outputting nothing is an *application* decision (navigation aid vs tachograph or critical timing).

**Tie-in to the course:** OSNMA is an **authentication scheme with an implicit challenge supplied by the clock** (like IFF with a synchronised counter, §4.1). Whoever can move the clock can replay.

---

## 14. The universal protocol-analysis checklist
Use this on **any** protocol in Part II or III (CR App. C.3):

1. **Draw** the message sequence from memory (roles, computations, messages, tildes for received values).
2. **Goals:** what may each party *assert* at the end (entity auth/liveness, key secrecy, key freshness, key confirmation, FS, privacy)?
3. **Correctness:** show by algebra that honest runs agree (DH exponent laws, PRF on identical inputs).
4. **Freshness:** what if a nonce or challenge is **constant**, **short** (birthday bound) or **predictable** (preplay)?
5. **Passive attacker:** what does a recording reveal? Is there an **offline dictionary test**? What if the long-term key leaks later (**FS**)?
6. **Active attacker:** modify, replay, **reflect**, reorder, **MitM**, **downgrade**, **DoS** on unauthenticated messages.
7. **Insider:** what can a legitimate co-user do?
8. **Validation:** group membership, ranges, identities, message numbers, "not my own commit".
9. **Implementation:** what happens on **loss, duplication, retransmission**? Deadlock or livelock? Any once-only action repeated (**KRACK**)? Nonce management? Erasure of secrets?
10. **FSM:** sketch both roles with event[guard]/action, timers, retry counters, terminal states, and "every state handles every event".
11. **Model vs reality:** what does the abstraction omit (replay counter, password encoding, timing, state storage, clock)?

> Formula and algebra that are hard to rebuild under time pressure go in your **handwritten compendium**. See `03_Handwritten_Compendium_Plan.md`.

# TTM4138 Compendium: everything you need, explained simply

Each topic starts with **💡 the big idea** in plain words, then **the details** you need for the exam. ⚠️ marks exam traps. The section numbers (§) point to `01_Study_Guide` for more depth.

> You can't bring this printout to the exam: the compendium you bring must be in your own handwriting. Use this as the draft you **copy by hand** (on paper, or with a stylus and print it), shortened and in your own words. Copying it out is also good revision.

**Abbreviations:** every abbreviation is written out in full **the first time it appears in each section**, in the form *ABBR (Full Name)*. Some important ones are written out again later as a reminder. **Section 15 at the end is an alphabetical list of all abbreviations.**

⚠️ **"MAC" has two meanings in this course:**
* **MAC address** = Medium Access Control address: the 48-bit hardware address of a network card.
* **MAC tag** = Message Authentication Code: a short cryptographic checksum made with a secret key.

This compendium always says "MAC address" or "MAC (Message Authentication Code)" to make clear which one is meant.

**Notation:**
* x ∈R X means x is chosen at random from X.
* x̃ is a *received* value, which can't be trusted until checked.
* ⟨a, [x]⟩_K means: a is authenticated, x is encrypted *and* authenticated, under key K.
* (a =? b) is a check.

---

## 1. Radio basics

💡 **Radio spreads out like light from a bulb.** The further away you are, the weaker it gets, and *anyone* in range can listen.

**Path loss.**
* Power spreads over a sphere of area 4πd², so **power ∝ 1/d²** (the inverse-square law).
* **FSPL (Free Space Path Loss)**, in dB: **FSPL = 20·log d + 20·log f − 147.55** (d in metres, f in Hz).
  * **Double the distance gives −6 dB** (¼ of the power).
  * **10× the distance gives −20 dB.**
  * The loss at 1 m is ≈ 40 dB at 2.4 GHz and ≈ 46 dB at 5 GHz. Higher frequency means more loss.

**dB vs dBm vs dBi.**
* **dB (decibel)** is a *ratio*: 10·log₁₀(P₁/P₂). +3 dB ≈ ×2, +10 dB = ×10, +20 dB = ×100.
* **dBm (decibel-milliwatt)** is an *absolute* power relative to 1 mW: 0 dBm = 1 mW, 20 dBm = 100 mW, 30 dBm = 1 W.
* **dBi (decibel relative to an isotropic antenna)** is antenna gain compared with an ideal antenna that radiates equally in all directions.
* **Link budget:** received power = sent power + antenna gains − losses (simple addition in dB).
* **EIRP (Equivalent Isotropically Radiated Power)** = transmit power + antenna gain. This is what regulators limit.

| Typical power | |
|---|---|
| Base station (per carrier) | 40–46 dBm (10–40 W), plus big antenna gain |
| Phone | ≤ 23 dBm (200 mW) |
| Wi-Fi AP (Access Point) / laptop | ≤ 20 dBm (100 mW) |
| Received Wi-Fi | −30 (close) to −90 dBm (edge) |
| Noise floor (20 MHz channel) | ≈ −101 dBm |

**Security point.** An attacker with a 24 dBi antenna gains 24 dB, which is **16× the range** (10^(24/20)). So **the network's "perimeter" is decided by the attacker's antenna.**

**RSSI (Received Signal Strength Indicator):** the receiver's measure of how strong the signal is, in dBm. Phones report it so the network can decide on handover; the lab uses it to estimate distance.

**Modulation.**
* A symbol carries **log₂M bits**, where M is the number of points in the constellation:
  * **BPSK (Binary Phase Shift Keying):** 1 bit;
  * **QPSK (Quadrature Phase Shift Keying):** 2 bits;
  * **QAM (Quadrature Amplitude Modulation):** 16-QAM 4 bits, 64-QAM 6, 256-QAM 8, 1024-QAM 10.
* **Bit rate = baud rate (symbols per second) × bits per symbol × code rate.**
* Example: 802.11g has 48 subcarriers × 6 bits × ¾ / 4 µs = **54 Mbit/s**.
* Denser constellations need a better **SNR (Signal-to-Noise Ratio)**, so the rate drops as you move away.

**Spread spectrum vs OFDM.**
* **DSSS (Direct Sequence Spread Spectrum)**, used in 802.11b: each bit is multiplied by an 11-chip Barker code. Processing gain ≈ 10.4 dB. **Robust but slow.**
* **FHSS (Frequency Hopping Spread Spectrum)**, used in Bluetooth: 79 channels, 1600 hops/s. A jammer only hits some of the hops.
* **OFDM (Orthogonal Frequency Division Multiplexing)**, used in 802.11a/g/n/ax, 4G and 5G: many narrow **orthogonal** subcarriers (spacing = 1/symbol time). **Fast and handles echoes (multipath).**
* **Lab session 10 jamming result:**
  * OFDM is fast, but **collapses suddenly** when many subcarriers are hit.
  * DSSS **degrades gracefully**.
  * ⚠️ Jamming attacks *availability*, and **no cryptography can stop it**.

**Channels.**
* 2.4 GHz channels are 5 MHz apart but 20 MHz wide, so only **1, 6, 11** (EU: 1, 5, 9, 13) don't overlap.
* An AP (Access Point) beacons on **one** channel, so a STA (Station, i.e. the client device) must **scan all channels** (2025 exam).

**Handover.**
* **Mobile:** the phone (UE, User Equipment) measures and reports, and the **network (base station) decides**.
* **Wi-Fi:** the **station decides**. It disassociates and associates again.

---

## 2. Security words and attackers

💡 **Wireless has the same threats as cable, but everything is cheaper and invisible for the attacker.**

**Why wireless is special (lecture L2, learn this list):**
1. blurred perimeter;
2. **non-invasive tap**: listening needs no physical access and can't be detected;
3. anonymous reception;
4. many-to-one (one AP (Access Point), many users);
5. mobility and handover;
6. easy MitM (Man-in-the-Middle): just transmit louder;
7. jamming.

*Wiretap* (a cable: physical, leaves traces; the *Parche* submarine, 1979) vs *eavesdrop* (radio: just an antenna; Maskelyne's mast, 1903).

**Services.**
* **Confidentiality:** others can't read it.
* **Integrity:** changes are detected.
* **Message authentication:** you know who made the message.
* **Entity authentication:** the peer is **here now** (liveness). An old replayed message proves nothing.
* **Availability:** the service works when needed.
* **Authorisation:** the decision about what an authenticated entity may do.
* **Credential:** something you know, have or are.
* **Anonymity:** an action can't be linked to a person.
* **Privacy (mobile):** an observer can't identify, link or locate a subscriber.
* **Non-repudiation:** the sender can't deny sending. ⚠️ This needs **signatures**: with a shared key, *either* party could have made the MAC (Message Authentication Code).

**Fiat–Shamir levels:**
1. **Authentication:** Peggy convinces Vic she is Peggy.
2. **Identification:** and Vic can't then pretend to be Peggy to Charles.
3. **Signature:** and Vic can't even convince himself he could have made the proof.

| Attack | Plain meaning | Defence |
|---|---|---|
| Replay | Resend an old valid message | Freshness: nonce (number used once), counter, time |
| Preplay | Get the answer *in advance* to a predictable challenge | Unpredictable challenges |
| Reflection | Send someone's own message back to them | Identities and direction in the protected data |
| MitM (Man-in-the-Middle) | Sit in the middle, relaying and changing | Authenticated key exchange |
| Downgrade | Force an older or weaker version | Authenticate the negotiation |
| Spoofing | Pretend to be someone (MAC address, AP, GNSS satellite) | Authentication |
| Meaconing | Re-broadcast navigation signals (GNSS replay) | Timing, signal authentication |
| DoS (Denial of Service) / jamming | Block service, or radio noise | Rate limits, PMF (Protected Management Frames) / nothing |

GNSS = Global Navigation Satellite System (GPS, Galileo, …).

**Attacker models.**
* **Dolev–Yao, "Malice is the network":** the attacker can read, block, change and inject everything, but can't break the crypto.
* **Passive** (listens) vs **active** (also sends).
* **Outsider** vs **insider** (has their own valid credentials).
* **Online** guessing (one guess per real protocol run: slow, visible) vs **offline** guessing (record once, test millions of passwords at home: fast, invisible).
* **Opponents' game:** security is defined as a game. ⚠️ **A proof only covers what its model includes.** This is the course's big lesson: KRACK (Key Reinstallation Attack), Dragonblood, the Signal attacks, OSNMA (Open Service Navigation Message Authentication).

---

## 3. Crypto toolbox

💡 **Few tools, used carefully.** Most real breaks come from *misusing* them: reused nonces, missing checks, no erasure.

**AEAD (Authenticated Encryption with Associated Data).**
* One key gives encryption and integrity in one pass. Headers can be "associated data" (readable but protected).
* **AES-CCMP** (used in WPA2) = AES (Advanced Encryption Standard) in CCMP (Counter mode with CBC-MAC Protocol):
  * CTR (Counter) mode for encryption;
  * CBC-MAC (Cipher Block Chaining Message Authentication Code) for integrity.
  * Nonce = priority ‖ sender MAC address ‖ **48-bit PN (Packet Number)**.
* ⚠️ **Never reuse (key, nonce).** CTR (Counter) mode then produces the same keystream, so C1 ⊕ C2 = P1 ⊕ P2, and known headers reveal the other plaintext (and allow forgery). The **nonce must be unique, not secret**. Options: a counter, a 128-bit random value, or random ‖ counter.
* The ideal is the **one-time pad** (a random key used once gives perfect secrecy). Stream ciphers imitate it.

**Ascon** (NIST (National Institute of Standards and Technology) lightweight standard 2025, used in the lab).
* One **320-bit permutation** (5 × 64-bit words) in a sponge/duplex construction. It gives:
  * AEAD (128-bit key, nonce and tag);
  * Hash256;
  * XOF (eXtendable-Output Function: a hash with any output length) and CXOF (Customised XOF);
  * PRF (Pseudo-Random Function) and MAC (Message Authentication Code) modes.
* Why the lab uses it: lightweight, one construction for everything, single pass, inverse-free.
* Real WPA3 (Wi-Fi Protected Access 3) instead uses a zoo:
  * CCMP/GCMP (Counter mode CBC-MAC Protocol / Galois Counter Mode Protocol);
  * CMAC (Cipher-based MAC);
  * HMAC-SHA-256 (Hash-based MAC with Secure Hash Algorithm 256);
  * P-256 (a NIST elliptic curve);
  * AES Key Wrap;
  * BIP (Broadcast/multicast Integrity Protocol).

**KDF (Key Derivation Function).** Turns a secret plus context (identities, nonces) into keys bound to *this* session.
* ⚠️ **A password is not a key.** WPA2 (Wi-Fi Protected Access 2) uses PMK (Pairwise Master Key) = PBKDF2 (Password-Based Key Derivation Function 2) of (passphrase, SSID (Service Set Identifier, the network name), 4096 iterations, 256 bits). The iterations only slow guessing by a constant factor, so it is still crackable offline.

**Random numbers.**
* **TRNG (True Random Number Generator):** physical noise (`esp_random()` on the ESP32). Slow, so it seeds a PRNG.
* **PRNG (Pseudo-Random Number Generator):** deterministic expansion of a seed.
* **CSPRNG (Cryptographically Secure PRNG):** also *unpredictable* (the next bit can't be guessed). Statistical tests can't prove this.
* For uniform values mod q, use **rejection sampling** (discard values out of range), not "mod q", which is biased.
* ⚠️ Network byte order is big-endian; the ESP32 (the lab's microcontroller) is little-endian.

**DH (Diffie–Hellman).** A sends gᵃ, B sends gᵇ, and both compute gᵃᵇ.
* ⚠️ Unauthenticated DH falls to a **MitM (Man-in-the-Middle)**: Malice does one DH exchange with each side. Fixes:
  * a **password**, giving PAKE (Password-Authenticated Key Exchange);
  * a PSK (Pre-Shared Key);
  * signatures.
* **MODP (MODular exPonentiation) groups:** numbers mod a prime p. Work in a subgroup of prime order q.
  * A **safe prime p = 2q + 1** has only subgroups of size 1, 2, q and 2q.
  * Check received values with 1 < y < p − 1 and **y^q = 1**. This stops small-subgroup attacks.
  * **Generating a safe prime:** random odd q → Miller–Rabin primality test → test p = 2q + 1 → repeat until both pass.
* **EC (Elliptic Curves):** **P-256** has prime order, so there are no small subgroups. Still check that a received point is on the curve and not the point at infinity.
  * **EC advantages:** smaller keys and shorter messages, faster, less energy. 256-bit EC ≈ 3072-bit MODP.

**Hard problems** (what security rests on):
* **DLP (Discrete Logarithm Problem):** given gˣ, find x.
* **CDH (Computational Diffie–Hellman):** given gᵃ and gᵇ, compute gᵃᵇ.
* **DDH (Decisional Diffie–Hellman):** given gᵃ, gᵇ and some z, decide whether z = gᵃᵇ or random.
* If you can solve DLP, you can solve CDH; if you can solve CDH, you can solve DDH. So DDH is the "easiest" problem to break, and assuming it is hard is the strongest assumption.

**FS (Forward Secrecy) vs PCS (Post-Compromise Security).**

| | Question | How |
|---|---|---|
| **FS (Forward Secrecy)** | If my long-term key leaks *today*, is *yesterday's* traffic safe? | Ephemeral DH keys, deleted after use |
| **PCS (Post-Compromise Security)** | If my state was stolen, does it become safe *again*? | Keep adding fresh DH secrets, with the attacker passive |

⚠️ **New keys ≠ forward secrecy.** WPA2 makes a new PTK (Pairwise Transient Key) each time, but every one can be recomputed from the passphrase plus the recording.

**Key periods.** Change keys per frame, session or hour, to limit cryptanalysis material and damage. A **key hierarchy** separates functions.

---

## 4. Proving who you are

💡 **Don't send the secret. Prove you know it, by answering a fresh question.**

**IFF (Identify Friend or Foe).** The radar sends a random x; the plane answers E_K(x) (encryption under key K) or MAC_K(x) (Message Authentication Code under K).
* The verifier needn't decrypt; any keyed one-way function works.
* **Implicit challenge:** use a clock or counter instead of x, giving one message (car keys, OSNMA). ⚠️ Then security depends on the clock or counter being honest.
* Weaknesses: replay (repeated x), preplay (predictable x), **relay** (always possible: it proves *someone* with K answered, not who is in front of the radar).

**Lab challenge–response (session S7).**

```mermaid
sequenceDiagram
  participant A as A (K)
  participant B as B (K)
  A->>B: m1 = ⟨1,A,B,"Ready?",[ ]⟩K
  B->>A: m2 = ⟨2,B,A,"Go!",[ ]⟩K
  A->>B: m3 = ⟨3,A,B,[r1]⟩K
  B->>A: m4 = ⟨4,B,A,[r1, r2]⟩K
  Note over A: r1 echoed ⇒ B is alive and knows K
  A->>B: m5 = ⟨5,A,B,[r2]⟩K
  Note over A,B: sk = h(K, A, B, r1, r2)
  B->>A: m6 = ⟨6,B,A,[sk]⟩K
```
K = the long-term shared key; r1, r2 = random challenges; sk = session key; h = hash function.

* The message numbers and the **order of the identities** stop reflection.
* ⚠️ **Weaknesses:**
  * a constant r1 lets an old m4 be replayed;
  * 32-bit challenges repeat after ~2¹⁶ runs (birthday bound);
  * m6 *sends* the key; it should *prove* it instead: ⟨6,B,A,[ ]⟩_sk;
  * **no forward secrecy** (K + recording gives sk).

**ZK (Zero-Knowledge) proofs (lecture L8).**
* Sending the secret convinces but gives it away.
* A transcript the verifier makes alone reveals nothing but convinces nobody.
* An interactive proof does both: **commit → challenge → open**.

**Schnorr** (prover P, verifier V; secret w, public x = gʷ):
1. P sends **c = gʳ** (the commitment, r random).
2. V sends a random **b** (the challenge).
3. P sends **a = r + b·w mod q** (the response).
4. V checks **gᵃ = c·xᵇ**.

Properties:
* **Sound:** two answers to two challenges reveal w = (a − a′)/(b − b′), so a cheater survives only one challenge.
* **Zero-knowledge:** a fake transcript can be made without w (c = gᵃx⁻ᵇ). Only the *order* (commit before challenge) convinces.
* Hashing the challenge gives a Schnorr **signature** (the Fiat–Shamir transform).
* SAE's (Simultaneous Authentication of Equals) s = r + m has the same shape.

**Commitments.** **Hiding** (reveals nothing) vs **binding** (can't change it later). You can't have both perfectly.
* s = r + m mod q (random m) is a one-time pad, so **perfectly hiding**.
* s = gʳ is hidden only by the hardness of the DLP (Discrete Logarithm Problem), so **computationally hiding** (but perfectly binding). This was a 2025 question.

---

## 5. Wi-Fi architecture and access control

💡 **First find the network, then prove who you are, then get keys, then the "door" opens.**

**Basics.**
* STA (Station: the client) + AP (Access Point) = BSS (Basic Service Set).
  * BSSID (BSS Identifier) = the AP's MAC address.
  * Several APs with the same SSID (Service Set Identifier: the network name) = ESS (Extended Service Set).
* Other modes: mesh (802.11s, peers as equals: the origin of SAE) and the lab's peer-to-peer frames.
* Frame = frame control (type, retry bit, protected bit) | addresses (receiver, transmitter, BSSID) | sequence | body | **CRC-32 (Cyclic Redundancy Check, 32 bits)**.

| Frame type | Examples | Protected? |
|---|---|---|
| Control | ACK (Acknowledgement), RTS (Request To Send), CTS (Clear To Send) | **Never** |
| Management | Beacon, probe, (de)authentication, (dis)association | Only with **PMF (Protected Management Frames)**, mandatory in WPA3. Beacons by default: no |
| Data | Data | Yes: TK (Temporal Key) for unicast, GTK (Group Temporal Key) for broadcast |

* **States:** 1 (unauthenticated) → authentication → 2 → association → 3 (data allowed).
* ⚠️ **Forged deauthentication** (without PMF) kicks anyone off. That is a DoS (Denial of Service), and also forces a new handshake that the attacker can capture.
* **Probe requests** leak identity. MAC address randomisation helps only partly: capabilities, sequence numbers and timing still fingerprint the device.
* **Evil twin AP:** beacons prove nothing. Only the handshake authenticates the AP.

**802.1X (port-based network access control).**
* Roles: **Supplicant (the STA) → Authenticator (the AP) → Authentication Server**, which is usually a RADIUS (Remote Authentication Dial-In User Service) server.
* The **uncontrolled port** passes EAP only; the **controlled port** opens after success. In Wi-Fi, each association is a virtual port.
* **EAP (Extensible Authentication Protocol)** is a framework: the method is "filled in".
  * It travels in **EAPOL (EAP Over LAN)** between the STA and the AP.
  * It travels in **RADIUS** between the AP and the server. The AP just relays.
* **EAP methods:**
  * **EAP-TLS (Transport Layer Security):** certificates on both sides.
  * **PEAP (Protected EAP) / EAP-TTLS (Tunnelled TLS):** a TLS tunnel plus a password inside (used by **eduroam**).
  * **EAP-SIM / EAP-AKA (Authentication and Key Agreement):** SIM (Subscriber Identity Module) card credentials.
* The result is the **MSK (Master Session Key)**, whose first 256 bits become the **PMK (Pairwise Master Key)**.

| | WPA2-Personal | WPA3-Personal | Enterprise |
|---|---|---|---|
| Step 1 | Open authentication (empty) | **SAE (Simultaneous Authentication of Equals)** | Open authentication |
| Step 3 | – | – | **802.1X/EAP** |
| Step 4 | 4-way handshake | 4-way handshake | 4-way handshake |
| PMK | PBKDF2(password, SSID): **same forever** | **fresh each time** | **per user** |

WPA = Wi-Fi Protected Access. Everything after the PMK is shared by all modes. That's why Personal mode still uses EAPOL-Key frames.

* **Captive portal:** blocks IP (Internet Protocol) traffic until web login. It gives operator access control but **no encryption** for the user.
* **VPN (Virtual Private Network):** end-to-end protection, independent of Wi-Fi.

---

## 6. WPA2: the 4-way handshake

💡 **Both sides already share a master key (PMK, Pairwise Master Key). They swap two random numbers, mix them with the PMK into a fresh session key, and prove to each other that they got the same key, without ever sending it.**

**Key hierarchy.**

```mermaid
flowchart LR
  PMK["PMK (256 bit)"] -->|"PRF(PMK, MACs, ANonce, SNonce)"| PTK
  PTK --> KCK["KCK: MICs"]
  PTK --> KEK["KEK: encrypts GTK"]
  PTK --> TK["TK: unicast data"]
  GMK["GMK (AP)"] --> GTK["GTK: group traffic"]
```

| Abbreviation | Stands for | What it does |
|---|---|---|
| **PMK** | Pairwise Master Key | Long-term shared secret between this STA and the AP |
| **PRF** | Pseudo-Random Function | Mixes the PMK, both MAC addresses and both nonces into the PTK |
| **ANonce / SNonce** | Authenticator Nonce / Supplicant Nonce | The AP's and the STA's fresh random numbers (nA and nS in the lab) |
| **PTK** | Pairwise Transient Key | The session key for this STA–AP pair, 512 bits total, split into three: |
| **KCK** | Key Confirmation Key | Computes the MICs on handshake messages |
| **KEK** | Key Encryption Key | Encrypts the GTK sent in message 3 |
| **TK** | Temporal Key | Encrypts unicast data frames |
| **GMK** | Group Master Key | The AP's own secret, used to make the GTK |
| **GTK** | Group Temporal Key | Shared key for broadcast/multicast traffic to all stations |
| **MIC** | Message Integrity Code | Wi-Fi's name for a MAC (Message Authentication Code) tag |

**Protocol** (lab version, used in the 2025 exam). Supplicant = the STA (Station), Authenticator = the AP (Access Point).

```mermaid
sequenceDiagram
  participant S as Supplicant (PMK)
  participant A as Authenticator (PMK)
  A->>S: m1 = (1, A, nA, "Ascon")  [NOT protected]
  Note over S: nS random, KS = prf(PMK,S,A,ñA,nS)
  S->>A: m2 = ⟨2, S, nS, [ ]⟩KS
  Note over A: KA = prf(PMK,S,A,nA,ñS), check m2 tag
  A->>S: m3 = ⟨3, A, nA, [ ]⟩KA   (real: + GTK under KEK)
  Note over S: check tag ⇒ fresh key OK
  S->>A: m4 = ⟨4, S, [ ]⟩KS, install keys
  Note over A: check, install keys, open port
```
nA, nS = the AP's and the STA's nonces (ANonce, SNonce). KS, KA = the session key as computed by S and by A (they play the role of the PTK).

**The 5 claims:**
1. The AP authenticates the STA (m2).
2. The STA authenticates the AP (m3).
3. A fresh PTK (Pairwise Transient Key) every run.
4. Key confirmation (same PTK on both sides).
5. Keys are installed.

**Real-world details:**
* Messages M2 and M3 carry the **RSN IE (Robust Security Network Information Element: the list of supported ciphers) under the MIC (Message Integrity Code)**, which detects cipher **downgrade**.
* An **8-byte replay counter** is under the MIC. ⚠️ It is *missing* from the lab version.
* ⚠️ **Integrity ≠ replay protection.** An old frame still has a valid MIC; only *state* (counter, nonce) catches it.

**Analysis.**
* **Correctness:** same inputs give the same key. A changed nonce gives different keys, so the next tag fails.
* **Chosen-message attack via the unprotected m1? No.** Changing nA just changes a key input, so A detects the bad m2. Tags only cover each party's *own* values, and m3 uses A's *original* nA.
* **Constant nonces:** with one constant, freshness rests on the other side. With both constant, it is the *same PTK every time*, so replay works.
* **Unprotected m1:** forged m1s can DoS (Denial of Service) a supplicant (He–Mitchell). Fix: keep one pending handshake and reuse the SNonce.
* **Forward secrecy: none.**

**Offline dictionary attack (WPA2-Personal).**
1. Capture m1 + m2 (force a new handshake with a forged deauthentication).
2. For each guess: PMK′ = PBKDF2 (Password-Based Key Derivation Function 2) of (guess, SSID) → PTK′ → MIC′.
3. Compare with the captured MIC. A match is certain.

The lecture's example: 3.59 million RockYou passwords at 10,000/s ≈ **6 minutes**.

**Insider.** Everyone on the network knows the PMK, so anyone who captures your handshake can **decrypt your traffic**.

**KRACK (Key Reinstallation Attack, 2017).**
1. M4 is blocked, so the AP resends M3.
2. The client **reinstalls the same key**, which **resets the PN (Packet Number, used as the nonce) to 0**.
3. Nonces are reused, so the keystream repeats and traffic can be decrypted.

* Fix: *install only if not already installed*.
* ⚠️ **The lesson:** the handshake was proven secure and CCMP (the AES encryption protocol) was proven secure, but **together they broke**. The proofs didn't model key installation.

---

## 7. WPA3: SAE (Dragonfly)

💡 **Use the password to *disguise* a Diffie–Hellman exchange.** If you know the password, the disguise comes off and you get a shared key. A listener who guesses a password can't check the guess without solving a hard math problem. So: no offline cracking, and fresh keys every time.

SAE = **Simultaneous Authentication of Equals**, the WPA3 (Wi-Fi Protected Access 3) name for Harkins' Dragonfly protocol.

**PAKE (Password-Authenticated Key Exchange) requirements.**
* **Offline guessing impossible.**
* Online guessing: **at most 1 guess per run**.
* The idea comes from EKE (Encrypted Key Exchange, 1992). SAE is balanced and symmetric (both sides are equals, as in mesh networks).
* It sits at **step 1** (in the authentication frames), and its **output PMK (Pairwise Master Key)** goes into the normal 4-way handshake.

**Password element.** The password plus both MAC addresses are mapped to a secret group element (g or point P).
* The old method, "hunting and pecking", loops a password-dependent number of times, which leaks via timing (**Dragonblood**).
* The new method, **H2E (Hash-to-Element)**, is constant-time.

**Protocol (MODP (modular exponentiation) version, lab).**

```mermaid
sequenceDiagram
  participant A as A (secret g)
  participant B as B (secret g)
  Note over A: random ra, ma. sa = ra+ma mod q, ta = g^-ma, erase ma
  A->>B: COMMIT (sa, ta)
  Note over B: random rb, mb. sb = rb+mb, tb = g^-mb, erase mb
  B->>A: COMMIT (sb, tb)
  Note over A: ka = (g^sb · tb)^ra
  A->>B: CONFIRM va = prf(ka, transcript)
  Note over B: kb = (g^sa · ta)^rb, check va
  B->>A: CONFIRM vb
```
r = private random value, m = mask, s = scalar, t = element (the masked commit), k = shared key, v = confirm value, prf = Pseudo-Random Function.

**EC (Elliptic Curve) version:** T = −m·G, K = r·(s̃·G + T̃), k = x-coordinate of K.

**Correctness:** g^sb · tb = g^(rb+mb) · g^(−mb) = **g^rb**, so ka = (g^rb)^ra = **g^(ra·rb)** = kb.

**Why no offline attack.**
* With guess g′, the listener can compute g′^sa·ta and g′^sb·tb (= g^ra and g^rb if the guess is right).
* Getting **g^(ra·rb)** from those two values is the **CDH (Computational Diffie–Hellman) problem**, which is hard. So there is **no way to test the guess**.
* An active attacker gets 1 guess per run (the commit is sent first).

**Other properties.**
* **Forward secrecy:** the key comes from ephemeral ra and rb.
* A **MitM (Man-in-the-Middle) changing a commit** makes the keys differ, so the confirm fails.
* **Validate** received values: 1 < s < q, the element is in the group or on the curve, and not equal to my own commit. ⚠️ Without this, small-subgroup / invalid-curve attacks are possible.
* **DoS (Denial of Service):** commits are expensive to compute, so an AP under load demands an **anti-clogging token** (cookie).
* ⚠️ **The mask must be erased:** knowing m gives r = s − m, and from it the key.
* ⚠️ **Lab flaw** (the rundown's own analysis, not stated in the lectures): both confirms use the same transcript order, so **va = vb**. An attacker can **reflect** A's confirm back. Fix: each side puts its own values first, or adds a role id or counter.

**Dragonblood (2019):**
* transition-mode downgrade to WPA2 (then crack offline);
* group downgrade;
* timing and cache side channels in hunting-and-pecking.

Fixes: H2E (Hash-to-Element), constant-time code.

**2025 Part III variant:** s = gʳ, t = hʳ (h derived from the password).
* Correctness: k = h^(ra·rb).
* An offline test needs ra (the DLP, Discrete Logarithm Problem) or a **DDH (Decisional Diffie–Hellman)** decision. Impossible.
* Commitment gʳ is computationally hiding; r + m is perfectly hiding.

| | WPA2-Personal | WPA3-Personal |
|---|---|---|
| Offline cracking | Yes | No |
| Forward secrecy | No | Yes |
| Insider reads others' traffic | Yes | No |
| PMF (Protected Management Frames) | Optional | Mandatory |
| Known attacks | KRACK (Key Reinstallation Attack) | Dragonblood |

---

## 8. Protocol → state machine → C code

💡 **A protocol drawing shows one perfect run. Real radios lose, repeat and delay frames, and attackers fake them. So each side becomes a *state machine* that knows what to do with *every* event in *every* state.** This was 30 of the 40 points in Part II of 2025.

**Vocabulary.**
* **FSM (Finite State Machine):** a set of states, events and transitions.
* **Mealy machine:** the action is on the transition: `event [guard] / action`. Used for protocols in this course.
* **Moore machine:** the output is on the state. Not used in this course.
* **EFSM (Extended Finite State Machine):** a state machine plus variables (retry counter k, timer, nonces, keys, "installed" flag).
* **Events:**
  * **external:** a frame arrives (valid, malformed, unexpected, bad tag, duplicate);
  * **internal:** timeout, retry limit, check failed.
* **Deadlock:** both wait forever. **Livelock:** both busy, no progress.

**Design process.**
1. Error-free run.
2. Add timeouts, retries, restart.
3. For each attack, decide: recover, restart or abort.

**Why the MAC layer isn't enough.** Here MAC = Medium Access Control, the Wi-Fi link layer, which has its own ARQ (Automatic Repeat reQuest: retransmission until acknowledged).
* The ACK (Acknowledgement) and the CRC (Cyclic Redundancy Check) are **not cryptographic**: a MitM can block a frame and fake the ACK.
* The retry limit may silently give up.
* **Only timers inside the security protocol** can finish or abort cleanly.

**4-way handshake FSMs** (2025 exam constraints).

**Authenticator (the AP)** (k = retry counter, T = timer):

| State | Event [guard] | Action → next state |
|---|---|---|
| IDLE | association | send m1, k = 0, start T → WAIT_M2 |
| WAIT_M2 | m2, tag OK | derive PTK (Pairwise Transient Key), send m3, k = 0 → WAIT_M4 |
| WAIT_M2 | timeout [k ≤ 3] | resend m1, k++ → WAIT_M2 |
| WAIT_M2 | bad tag, or timeout [k > 3] | → FAIL |
| WAIT_M4 | m4, tag OK | install keys, open port → SUCCESS |
| WAIT_M4 | timeout [k ≤ 3] | resend m3, k++ → WAIT_M4 |
| WAIT_M4 | bad tag, or timeout [k > 3] | → FAIL |
| any WAIT | malformed / unexpected frame | drop, stay |

**Supplicant (the STA):**

| State | Event [guard] | Action → next state |
|---|---|---|
| IDLE | m1 | new nS, derive PTK, send m2 → WAIT_M3 |
| WAIT_M3 | m3, tag OK | send m4, install keys (once!) → SUCCESS |
| WAIT_M3 | m3, bad tag | → FAIL |
| WAIT_M3 | m1 again (fix for lost m2) | restart: send m2 → WAIT_M3 |
| SUCCESS | m3 again, tag OK (m4 was lost) | resend m4, **NEVER reinstall** → SUCCESS |

**Lost m2:**
1. The supplicant waits for m3. The AP resends m1, but the supplicant drops it as unexpected.
2. The AP fails, and the supplicant waits forever: **deadlock**.
3. **Fix:** restart on m1 (as the real standard does), or a supplicant timer with matched timeouts.
4. ⚠️ The fix must never reinstall keys (KRACK, Key Reinstallation Attack), and m1 is unauthenticated, so it opens a DoS (Denial of Service).

**Lost m4:** the supplicant must answer a resent m3 with m4 **without reinstalling**.

**C code.** Nested `switch(state) { case S: switch(event) {…} }`.
* Every event is visible under every state.
* Guards become if/else.
* The compiler builds a jump table, so dispatch is O(1) (constant time).
* Around it: a receive callback (frame → event), timers and logging.

---

## 9. The lab in one table

| Session | Remember |
|---|---|
| S1–2 | ESP32-C6 microcontroller: RISC-V processor, Wi-Fi 6 at 2.4 GHz, BLE (Bluetooth Low Energy), HW (hardware) crypto, **TRNG (True Random Number Generator)**, printed λ/4 antenna. FreeRTOS (a Real-Time Operating System) runs `app_main()`. The binary is big because the OS (Operating System) and Wi-Fi stack are linked in. |
| S3 | A continuous RC4 (Rivest Cipher 4) stream breaks on a lost frame, so each frame must decrypt on its own. **WEP (Wired Equivalent Privacy):** the 24-bit IV (Initialisation Vector) repeats, related keys (FMS attack: Fluhrer–Mantin–Shamir), linear CRC (Cyclic Redundancy Check) allows bit-flipping. Fix: per-frame key from a counter + a real MAC (Message Authentication Code). |
| S4 | TRNG vs PRNG (Pseudo-Random Number Generator), rejection sampling, endianness |
| S5 | Sniffer + Wireshark, beacons, probes, random MAC addresses, fingerprints, deauthentication, PMF (Protected Management Frames), rogue AP |
| S6 | Ping-pong over raw frames → FSMs (Finite State Machines) → switch/case → stress test → add AEAD (Authenticated Encryption with Associated Data); the MAC header + AD (Associated Data) stay visible |
| S7 / S8 / S9 | Challenge–response / 4-way handshake (+ offline password crack) / SAE (Simultaneous Authentication of Equals), EC (Elliptic Curve) + MODP (modular exponentiation) versions. **Draw your own FSMs for Fig. 2 and 3!** |
| S10 | USRP (Universal Software Radio Peripheral) jamming: DSSS (Direct Sequence Spread Spectrum) vs OFDM (Orthogonal Frequency Division Multiplexing) |

---

## 10. 4G and 5G authentication

💡 **The SIM and the home network share a secret key K. The network sends a random challenge plus a proof that it's genuine. The SIM checks the proof, answers, and both derive keys. In 5G, the *home* network makes the final decision, and your identity is sent encrypted.**

**Root of trust.** K (128 or 256 bits) lives in two places:
* the **SIM (Subscriber Identity Module)**, which is tamper-resistant;
* the home network:
  * **HSS (Home Subscriber Server)** in 4G;
  * **UDM (Unified Data Management) / ARPF (Authentication credential Repository and Processing Function)** in 5G.

**Generations:**
* **2G:** only the phone is authenticated, so a fake base station is a full MitM (Man-in-the-Middle).
* **3G:** adds **network authentication** (AUTN (Authentication Token) + SQN (Sequence Number)).
* **4G:** adds a key hierarchy.
* **5G:** adds home control and SUCI (Subscription Concealed Identifier).

**Identities.**
* **IMSI (International Mobile Subscriber Identity)** = MCC (Mobile Country Code) + MNC (Mobile Network Code) + MSIN (Mobile Subscription Identification Number). It identifies the subscription, not the phone or the phone number.
* **Temporary identities:**
  * **TMSI (Temporary Mobile Subscriber Identity)** in 2G/3G;
  * **GUTI (Globally Unique Temporary Identity)** in 4G/5G.
* **5G:**
  * **SUPI (Subscription Permanent Identifier)**: the 5G name for the IMSI, never sent in clear;
  * **SUCI (Subscription Concealed Identifier)**: the encrypted SUPI.

**EPS-AKA (Evolved Packet System Authentication and Key Agreement, the 4G protocol):**
1. UE (User Equipment, the phone) → MME (Mobility Management Entity, the serving network): GUTI or IMSI.
2. MME → HSS: IMSI. The HSS makes **RAND, AUTN, XRES, K_ASME**:
   * RAND = random challenge;
   * XRES = eXpected RESponse;
   * K_ASME = Key for the Access Security Management Entity (the 4G session root key).
   * They are made with the functions f1–f5:
     * f1 → MAC (Message Authentication Code);
     * f2 → RES (RESponse);
     * f3 → CK (Cipher Key);
     * f4 → IK (Integrity Key);
     * f5 → AK (Anonymity Key: hides the SQN).
   * **AUTN = (SQN ⊕ AK) ‖ AMF (Authentication Management Field) ‖ MAC.**
3. MME → UE: RAND, AUTN. The SIM checks the **MAC (is the network genuine?)** and that **SQN (Sequence Number) is fresh**, then sends RES.
4. The MME checks RES = XRES. Then Security Mode Commands.

* **The SQN** gives freshness without needing a challenge from the phone.
* **Out of sync:** the SIM sends **AUTS (re-synchronisation token)**, made with f1\* and f5\*, which differ from f1 and f5 so an AUTS can't be replayed as an AUTN.
* ⚠️ In 4G, **user data is encrypted but not integrity protected** (the ALTER attack redirects DNS (Domain Name System) lookups).

**5G-AKA, what's new:**
* UE → SEAF (Security Anchor Function, in the serving network): SUCI → AUSF (Authentication Server Function, home) → UDM (Unified Data Management, home), which decrypts the SUCI.
* The serving network gets only **HXRES\*** (a hash of the expected response), so it can reject wrong answers locally but **can't fake success**.
* The **home AUSF checks RES\*** and only then releases the **SUPI and K_SEAF** (the key for the serving network).
* Keys are bound to the serving network's name.
* Why: it stops roaming-partner fraud.
* Also: the **ABBA (Anti-Bidding down Between Architectures)** anti-downgrade parameter, user-plane integrity, and false-base-station detection.

**Attacks (on privacy, not keys).**
* **Failure-message linking:** replay the target's (RAND, AUTN) to everyone. The target replies "sync failure", others reply "MAC failure", so the target is found.
* **AUTS XOR:** two AUTS for the same RAND reveal SQN₁ ⊕ SQN₂ (activity).
* **Downgrade:** an unprotected "Reject: 5G/LTE not allowed" pushes the phone down to an older network that sends the IMSI. LTE = Long-Term Evolution (4G).
* **NSA (Non-Standalone) 5G** uses a **4G core**, so there is no SUCI, the IMSI can be requested and the GUTI isn't refreshed (one operator: the same GUTI for 10+ days). IMSI catchers still work (2025 exam). The 5G privacy features exist **only in SA (Standalone)** mode.
* **4G paging** is computed from the IMSI (leaks ~10 bits). 5G uses the temporary identity and refreshes the GUTI after paging.
* **Outside the radio:** the Greek wiretapping scandal (abused lawful-intercept backdoor), Snowden, SS7 (Signalling System No. 7, the old operator-to-operator signalling network), misconfiguration, and the cloud-based 5G core (bigger attack surface).

---

## 11. IMSI catchers and private identity

💡 **The phone must say who it is *before* any keys exist, so a fake base station can simply ask.** 5G fixes this by encrypting the identity with the home operator's public key.

IMSI = International Mobile Subscriber Identity (the permanent subscriber identity).

**Idle phone.**
* It picks the cell itself: the strongest by C1 (path-loss criterion), the best by C2 (reselection criterion) = C1 + offset.
* A **new LAC (Location Area Code)** triggers a location update with an identity: the TMSI (Temporary Mobile Subscriber Identity), but the **IMSI if asked**.
* A TMSI stops *passive* listeners, **not** active fake base stations.

**IMSI catcher:**
1. **Attract:** strong signal, new LAC, high reselection offset. Phones switch within ~1 min.
2. **Identify:** the phone sends a location update; the catcher sends an **Identity Request**, gets the IMSI (+ IMEI, International Mobile Equipment Identity: the phone's hardware ID), then a **Reject**, and the phone goes back. A few seconds.
3. (Optional) keep the phone: MitM (Man-in-the-Middle), read calls and SMS (Short Message Service), DoS (Denial of Service).

* **2G:** full MitM.
* **3G+:** identity capture only, so downgrade to 2G for interception.
* **LTE (Long-Term Evolution, 4G) also works** (NTNU 2017):
  * a "jammer" eNodeB (the 4G base station) detaches the phone;
  * a "collector" eNodeB on the 2nd-priority frequency asks for the IMSI.
  * Built from a cheap SDR (Software-Defined Radio) + OpenAirInterface.
* **Police use them** because the HLR (Home Location Register) only knows the area, and a catcher needs no warrant record.

**Oslo 2014 case.**
* Aftenposten measurements: signs near government buildings. PST (Politiets sikkerhetstjeneste, the Norwegian Police Security Service) first denied, then got funding for detection.
* **Evidence:**
  * LAC changes while all else stays the same;
  * single-cell location areas;
  * very high C2;
  * **C2 − C1 odd**, which is impossible because the offset comes in **2 dB steps**. Cell 32478, Myntgata, was the strongest case.

**5G SUCI (Subscription Concealed Identifier), made with ECIES (Elliptic Curve Integrated Encryption Scheme):**
1. Fresh ephemeral key pair.
2. **Z = ECDH(ephemeral private key, home public key)** (ECDH = Elliptic Curve Diffie–Hellman).
3. KDF (Key Derivation Function) → encryption key + MAC key.
4. **C = AES-CTR(MSIN)** (AES in counter mode encrypts the MSIN, Mobile Subscription Identification Number).
5. **Tag = HMAC(C)** (Hash-based Message Authentication Code).
6. Send SUCI = MCC, MNC, routing info, key id, ephemeral public key, C, tag. The home **SIDF (Subscription Identifier De-concealing Function)** decrypts it.

**Why each part:**
* **fresh key:** two SUCIs can't be linked;
* **public key:** symmetric is impossible (the network must know *who* you are to pick the key, a circle);
* **encrypt-then-MAC:** integrity.

⚠️ **Still leaks:**
* MCC/MNC (Mobile Country Code / Mobile Network Code: your home operator, so foreigners stand out);
* the null scheme (no encryption);
* downgrade to LTE;
* capture the SUCI, then ask the operator;
* AKA (Authentication and Key Agreement) linking ("SUCI catchers");
* radio fingerprints.

---

## 12. Essay: Signal's Double Ratchet (Oset)

💡 **Wi-Fi and TLS (Transport Layer Security) set keys once per session, so one stolen key exposes the whole session forever. Signal changes the key for *every message* and keeps mixing in fresh randomness, so a theft only hurts briefly. Its weak spot: it assumes old keys are really deleted.**

**Start.**
* **X3DH (Extended Triple Diffie–Hellman):** Bob puts an identity key, a signed prekey and one-time prekeys on the server, so Alice can start while Bob is offline.
* Used one-time prekeys must be erased. With none left, forward secrecy depends on the signed prekey's lifetime.
* **PQXDH (Post-Quantum Extended Diffie–Hellman)** adds Kyber, which protects the *start* against "harvest now, decrypt later". It does **not** make recovery post-quantum (later secrets are still DH, Diffie–Hellman).

**Two ratchets.**
* **Symmetric ratchet:** KDF(chain key) → message key + next chain key (KDF = Key Derivation Function). Delete as you go, so a thief can go forward, not back: **FS (Forward Secrecy)**.
* **DH ratchet:** every reply carries a new DH public key, and the new DH secret is mixed into the root key. A thief is locked out after one round trip: **PCS (Post-Compromise Security)**, if the attacker stays **passive** and the device's randomness and identity keys are OK.

**Post-quantum.**
* **SPQR (Sparse Post-Quantum Ratchet)** sends a big KEM (Key Encapsulation Mechanism) exchange in 37 + 34 erasure-coded chunks, one per message. Recovery is slower.
* **Hybrid Triple Ratchet** mixes both, so you must break ECC (Elliptic Curve Cryptography) *and* ML-KEM (Module-Lattice KEM, the standardised Kyber). There is no proof yet.

**The proofs assume:**
1. simple message handling (no skipped or out-of-order keys);
2. **keys are erased** (the protocol can't enforce this);
3. limited compromise patterns.

**Attacks found outside the models:**
* **Bienstock 2022:** rapid repeated compromise. Fix: an extra ratchet step.
* **Cheval et al. 2026 (using the ProVerif proof tool):** 3 attacks on forward secrecy:
  1. a **None** chain key in the spec (the attacker sends None, the key becomes public; spec fixed);
  2. libsignal **stored an unconfirmed session with the private signed prekey**;
  3. a **low-order point** added to a PQXDH key gives the same secret, so the session is duplicated.
* None broke the core KDF; all were in stored **state**. Fixed quickly.

**Limits.**
* An active attacker with a stolen state stays in.
* **Safety Numbers** (identity-key fingerprint) catch a MitM (Man-in-the-Middle) *at setup*, not an attacker already inside.
* Spyware on the phone.
* Wi-Fi metadata (who, when, size).

**Trust holds only if:** keys are erased, randomness is fresh, Safety Numbers are compared, and stored state is limited.

---

## 13. Essay: Galileo OSNMA (Shouaib)

💡 **OSNMA (Open Service Navigation Message Authentication) proves the satellite *data* is genuine, using keys that are revealed later. That works only if your receiver knows the correct time. It does not prove your *position*, because an attacker can delay real signals without changing a single bit.**

**Why TESLA, not signatures.**
* There are only 40 bits per 2 s page = **600 bits per 30 s sub-frame**, but an ECDSA (Elliptic Curve Digital Signature Algorithm) signature is 512 bits.
* So: sign rarely (only the root key), and use short MACs (Message Authentication Codes) otherwise.

**TESLA (Timed Efficient Stream Loss-tolerant Authentication).**
* Key chain **Kᵢ = H(Kᵢ₊₁)** (H = hash function). The root K₀ is signed (ECDSA P-256, Merkle tree).
* A satellite sends **40-bit tags now** and **reveals the key later**. The receiver checks a key by hashing it to a known key (this tolerates loss).
* MAC input = satellite IDs (self/cross-authentication) ‖ time ‖ position ‖ data.
* ⚠️ The security rests on the tag having **arrived before the key was revealed**. After that, anyone can make valid tags.
* The receiver needs time accurate to **T_L (the time-latency limit) = 30 s** (slow mode: +300 s). It checks |local time − signal time| < **B** (a bound chosen by the manufacturer).

| Threat | OSNMA detects? |
|---|---|
| Fake data | **Yes** |
| Replay / meaconing | Only via the time check |
| Delay / relay (ranging) | **No** |
| Jamming | No (an availability problem) |

**The 2025 answer:** an advanced spoofer copies the real authenticated data and slowly drifts the delay and phase. **The physical signal isn't authenticated.**

**Clock asymmetry:**
* a **late clock accepts forgeries** (security failure);
* an early clock rejects good data (availability failure only).
* The cheapest attack is to **push the receiver's clock back** (fake NTP, Network Time Protocol) and replay.
* Real receivers: B = 30 s accepted a 150 s replay; **B = 15 s accepted a 2-day replay**.
* ⚠️ The check tests **consistency, not correctness**: the attacker moves both times together.

**Start-up flaw.** The receiver reads the time from the signal once, then counts +30 s. An initial error is **kept forever**, and nothing ever detects it.

**Remedies:**
* slow mode (10× more tolerance, but 10× slower);
* geography-bound keys (today one shared chain lets you spoof anywhere);
* the future Signal Authentication Service;
* authenticated time (**NTS, Network Time Security**);
* refuse backward time jumps;
* cross-check clocks.

Never show an unverifiable position as "authenticated".

---

## 14. Exam toolkit

**Analyse any protocol with these 11 questions:**
1. Draw it.
2. What can each side conclude at the end?
3. Prove correctness (algebra).
4. What if a nonce is constant, short or predictable?
5. What does a passive listener learn? Is there an offline password test? What happens if the long-term key leaks later (forward secrecy)?
6. Active attacker: modify, replay, reflect, MitM (Man-in-the-Middle), downgrade, DoS (Denial of Service).
7. Insider.
8. Which received values must be validated?
9. Loss, duplicates, retransmission: deadlock? A once-only action repeated (KRACK, Key Reinstallation Attack)? Nonces? Erasure?
10. Draw the FSMs (Finite State Machines) for both roles.
11. What does the model leave out?

**Writing tips:**
* Part I: 2–5 sentences explaining *why*.
* Diagrams: two columns, tildes on received values, ⟨…⟩_K notation.
* FSMs: Event [guard] / Action on every arrow, timers, retry counter, terminal states, and a list of events.
* For "show X is impossible": what the attacker knows → what they'd need → why that's a hard problem (DLP/CDH/DDH: Discrete Logarithm / Computational Diffie–Hellman / Decisional Diffie–Hellman) or only possible online.
* **Write out each abbreviation the first time you use it in an answer.** It shows the grader that you know what it means.

---

## 15. All abbreviations (alphabetical)

| Abbreviation | Stands for | In plain words |
|---|---|---|
| ABBA | Anti-Bidding down Between Architectures | 5G parameter that detects downgrade |
| ACK | Acknowledgement | "Frame received" reply at the Wi-Fi link layer |
| AD | Associated Data | Data that is authenticated but not encrypted (e.g. headers) |
| AEAD | Authenticated Encryption with Associated Data | Encryption + integrity in one operation |
| AES | Advanced Encryption Standard | The standard block cipher |
| AK | Anonymity Key | Hides the SQN inside AUTN (from f5) |
| AKA | Authentication and Key Agreement | The SIM-based protocol family in 3G/4G/5G |
| AMF | Authentication Management Field | Field inside AUTN (4G) |
| ANonce | Authenticator Nonce | The AP's random number in the 4-way handshake (nA) |
| AP | Access Point | The Wi-Fi base station |
| ARPF | Authentication credential Repository and Processing Function | Where K lives in the 5G home network |
| ARQ | Automatic Repeat reQuest | Resend until acknowledged |
| AUSF | Authentication Server Function | 5G home server that checks RES\* |
| AUTN | Authentication Token | The network's proof to the SIM: (SQN ⊕ AK) ‖ AMF ‖ MAC |
| AUTS | Re-synchronisation token | Sent by the SIM when the SQN is out of sync |
| BIP | Broadcast/multicast Integrity Protocol | Protects group management frames |
| BLE | Bluetooth Low Energy | Low-power Bluetooth |
| BPSK | Binary Phase Shift Keying | Modulation with 1 bit per symbol |
| BSS / BSSID | Basic Service Set / BSS Identifier | One AP and its clients / the AP's MAC address |
| CBC-MAC | Cipher Block Chaining MAC | Block-cipher-based integrity tag (in CCMP) |
| CCMP | Counter mode with CBC-MAC Protocol | WPA2's AES encryption for data frames |
| CDH | Computational Diffie–Hellman | Hard problem: from gᵃ, gᵇ compute gᵃᵇ |
| CK | Cipher Key | 3G/4G encryption key (from f3) |
| CMAC | Cipher-based MAC | Block-cipher-based integrity tag |
| CRC | Cyclic Redundancy Check | Error-detecting checksum, **not** cryptographic |
| CSPRNG | Cryptographically Secure PRNG | Random generator whose output can't be predicted |
| CTR | Counter mode | Turns a block cipher into a stream cipher |
| CTS / RTS | Clear To Send / Request To Send | Wi-Fi control frames that reserve the channel |
| CXOF | Customised XOF | XOF with a customisation string |
| dB / dBm / dBi | decibel / decibel-milliwatt / decibel relative to isotropic | Ratio / absolute power / antenna gain |
| DDH | Decisional Diffie–Hellman | Hard problem: tell gᵃᵇ apart from random |
| DH | Diffie–Hellman | Key exchange: gᵃ, gᵇ → gᵃᵇ |
| DLP | Discrete Logarithm Problem | Hard problem: from gˣ find x |
| DNS | Domain Name System | Turns names into IP addresses |
| DoS | Denial of Service | Making a service unavailable |
| DSSS | Direct Sequence Spread Spectrum | Spread each bit over many chips (802.11b) |
| EAP | Extensible Authentication Protocol | Framework that carries many login methods |
| EAPOL | EAP Over LAN | EAP between the STA and the AP; also carries the 4-way handshake |
| EC / ECC | Elliptic Curve / Elliptic Curve Cryptography | Crypto on curve points: smaller keys |
| ECDH | Elliptic Curve Diffie–Hellman | DH on an elliptic curve |
| ECDSA | Elliptic Curve Digital Signature Algorithm | Signatures on an elliptic curve |
| ECIES | Elliptic Curve Integrated Encryption Scheme | Public-key encryption used for SUCI |
| EFSM | Extended Finite State Machine | FSM + variables (counters, timers) |
| EIRP | Equivalent Isotropically Radiated Power | Transmit power + antenna gain |
| EKE | Encrypted Key Exchange | The first PAKE (1992) |
| eNodeB | evolved Node B | The 4G base station |
| EPS | Evolved Packet System | The 4G system (EPS-AKA = 4G authentication) |
| ESS | Extended Service Set | Many APs with the same SSID |
| FHSS | Frequency Hopping Spread Spectrum | Hop between channels (Bluetooth) |
| FMS | Fluhrer–Mantin–Shamir | The related-key attack on WEP/RC4 |
| FS | Forward Secrecy | Old traffic stays safe if the long-term key leaks later |
| FSM | Finite State Machine | States + events + transitions |
| FSPL | Free Space Path Loss | Signal loss with distance in free space |
| GCMP | Galois Counter Mode Protocol | AES-GCM-based Wi-Fi encryption |
| GMK | Group Master Key | The AP's secret used to make the GTK |
| GNSS | Global Navigation Satellite System | GPS, Galileo, … |
| GTK | Group Temporal Key | Key for broadcast/multicast traffic |
| GUTI | Globally Unique Temporary Identity | Temporary identity in 4G/5G |
| H2E | Hash-to-Element | Constant-time way to get SAE's password element |
| HLR | Home Location Register | 2G/3G home database of subscribers |
| HMAC | Hash-based MAC | Integrity tag built from a hash function |
| HSS | Home Subscriber Server | 4G home database holding K |
| HXRES\* | Hashed eXpected RESponse | What the 5G serving network gets instead of XRES\* |
| IE | Information Element | A tagged field in Wi-Fi management frames |
| IFF | Identify Friend or Foe | Military challenge–response |
| IK | Integrity Key | 3G/4G integrity key (from f4) |
| IMEI | International Mobile Equipment Identity | The phone's hardware ID |
| IMSI | International Mobile Subscriber Identity | Permanent subscriber ID = MCC + MNC + MSIN |
| IP | Internet Protocol | Network layer of the Internet |
| IV | Initialisation Vector | Per-message value fed to a cipher (WEP: 24 bits) |
| KCK | Key Confirmation Key | Part of the PTK; makes the handshake MICs |
| KDF | Key Derivation Function | Turns a secret + context into keys |
| KEK | Key Encryption Key | Part of the PTK; encrypts the GTK |
| KEM | Key Encapsulation Mechanism | Public-key way to send a random key |
| KRACK | Key Reinstallation Attack | 2017 attack: reinstalling a key resets the nonce |
| K_ASME | Key for the Access Security Management Entity | 4G session root key |
| K_SEAF | Key for the Security Anchor Function | 5G key for the serving network |
| LAC | Location Area Code | Which location area a cell belongs to |
| LTE | Long-Term Evolution | 4G |
| MAC (address) | Medium Access Control address | 48-bit hardware address |
| MAC (tag) | Message Authentication Code | Keyed integrity checksum |
| MCC / MNC | Mobile Country Code / Mobile Network Code | Country and operator in the IMSI |
| MIC | Message Integrity Code | Wi-Fi's name for a MAC tag |
| MitM | Man-in-the-Middle | Attacker who relays and changes traffic |
| ML-KEM | Module-Lattice KEM | Standardised post-quantum KEM (Kyber) |
| MME | Mobility Management Entity | 4G serving-network node that runs EPS-AKA |
| MODP | MODular exPonentiation group | DH with numbers mod a prime p |
| MSIN | Mobile Subscription Identification Number | The subscriber part of the IMSI |
| MSK | Master Session Key | Output of EAP; first 256 bits become the PMK |
| NIST | National Institute of Standards and Technology | US standards body |
| NSA / SA | Non-Standalone / Standalone | 5G radio on a 4G core / full 5G core |
| NTP / NTS | Network Time Protocol / Network Time Security | Clock sync / authenticated clock sync |
| OFDM | Orthogonal Frequency Division Multiplexing | Many parallel subcarriers (Wi-Fi, 4G, 5G) |
| OSNMA | Open Service Navigation Message Authentication | Galileo's data authentication |
| PAKE | Password-Authenticated Key Exchange | Key exchange from a password, no offline cracking |
| PBKDF2 | Password-Based Key Derivation Function 2 | Slow hash: passphrase → PMK in WPA2 |
| PCS | Post-Compromise Security | Security comes back after a state theft |
| PEAP | Protected EAP | Password inside a TLS tunnel |
| PMF | Protected Management Frames | Integrity for deauth etc. (802.11w) |
| PMK | Pairwise Master Key | Long-term shared key between STA and AP |
| PN | Packet Number | Per-frame counter used as the CCMP nonce |
| PQXDH | Post-Quantum Extended Diffie–Hellman | Signal's start with Kyber added |
| PRF | Pseudo-Random Function | Keyed function whose output looks random |
| PRNG | Pseudo-Random Number Generator | Deterministic expansion of a seed |
| PSK | Pre-Shared Key | A key both sides got in advance |
| PST | Politiets sikkerhetstjeneste | Norwegian Police Security Service |
| PTK | Pairwise Transient Key | Session key from the 4-way handshake (KCK + KEK + TK) |
| QAM | Quadrature Amplitude Modulation | Phase + amplitude modulation (16-, 64-, 256-QAM) |
| QPSK | Quadrature Phase Shift Keying | Modulation with 2 bits per symbol |
| RADIUS | Remote Authentication Dial-In User Service | Protocol to the authentication server |
| RAND | Random challenge | The network's challenge in AKA |
| RC4 | Rivest Cipher 4 | Old stream cipher used in WEP |
| RES / XRES | RESponse / eXpected RESponse | The SIM's answer / what the network expects |
| RSN | Robust Security Network | The 802.11i (WPA2) security framework |
| RSSI | Received Signal Strength Indicator | Measured signal strength |
| SAE | Simultaneous Authentication of Equals | WPA3's PAKE (Dragonfly) |
| SDR | Software-Defined Radio | Radio implemented in software (e.g. USRP) |
| SEAF | Security Anchor Function | 5G serving-network authentication function |
| SHA | Secure Hash Algorithm | Standard hash functions (SHA-1, SHA-256) |
| SIDF | Subscription Identifier De-concealing Function | Home function that decrypts the SUCI |
| SIM | Subscriber Identity Module | The smart card holding K |
| SMS | Short Message Service | Text messages |
| SNonce | Supplicant Nonce | The STA's random number in the 4-way handshake (nS) |
| SNR | Signal-to-Noise Ratio | Signal power ÷ noise power |
| SPQR | Sparse Post-Quantum Ratchet | Signal's post-quantum ratchet |
| SQN | Sequence Number | Counter giving freshness in AKA |
| SS7 | Signalling System No. 7 | Old operator signalling network |
| SSID | Service Set Identifier | The Wi-Fi network name |
| STA | Station | The Wi-Fi client device |
| SUCI | Subscription Concealed Identifier | Encrypted SUPI (5G) |
| SUPI | Subscription Permanent Identifier | 5G permanent identity (≈ IMSI) |
| TESLA | Timed Efficient Stream Loss-tolerant Authentication | Tag now, reveal key later |
| TK | Temporal Key | Part of the PTK; encrypts unicast data |
| TLS | Transport Layer Security | Secure channel protocol (HTTPS) |
| TMSI | Temporary Mobile Subscriber Identity | Temporary identity in 2G/3G |
| TRNG | True Random Number Generator | Randomness from physical noise |
| TTLS | Tunnelled TLS | EAP method like PEAP |
| UDM | Unified Data Management | 5G home database |
| UE | User Equipment | The phone |
| USRP | Universal Software Radio Peripheral | The SDR used for jamming in lab S10 |
| VPN | Virtual Private Network | Encrypted tunnel end to end |
| WEP | Wired Equivalent Privacy | Broken original Wi-Fi encryption |
| WPA2 / WPA3 | Wi-Fi Protected Access 2 / 3 | Wi-Fi security generations |
| X3DH | Extended Triple Diffie–Hellman | Signal's session start |
| XOF | eXtendable-Output Function | Hash with any output length |
| ZK | Zero-Knowledge | Proof that reveals nothing but the claim |

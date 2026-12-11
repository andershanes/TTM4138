# TTM4138 Compendium: everything you need, explained simply

Each topic starts with **💡 the big idea** in plain words, then **the details** you need for the exam. ⚠️ marks exam traps. The section numbers (§) point to `01_Study_Guide` for more depth.

> You can't bring this printout to the exam: the compendium you bring must be in your own handwriting. Use this as the draft you **copy by hand** (on paper, or with a stylus and print it), shortened and in your own words. Copying it out is also good revision.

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
* In dB: **FSPL = 20·log d + 20·log f − 147.55**.
  * **Double the distance gives −6 dB** (¼ of the power).
  * **10× the distance gives −20 dB.**
  * The loss at 1 m is ≈ 40 dB at 2.4 GHz and ≈ 46 dB at 5 GHz. Higher frequency means more loss.

**dB vs dBm.**
* **dB** is a *ratio*: +3 dB ≈ ×2, +10 dB = ×10, +20 dB = ×100.
* **dBm** is an *absolute* power relative to 1 mW: 0 dBm = 1 mW, 20 dBm = 100 mW, 30 dBm = 1 W.
* **Link budget:** received power = sent power + antenna gains − losses (simple addition in dB).
* **EIRP** = transmit power + antenna gain. This is what regulators limit.

| Typical power | |
|---|---|
| Base station (per carrier) | 40–46 dBm (10–40 W), plus big antenna gain |
| Phone | ≤ 23 dBm (200 mW) |
| Wi-Fi AP / laptop | ≤ 20 dBm (100 mW) |
| Received Wi-Fi | −30 (close) to −90 dBm (edge) |
| Noise floor (20 MHz) | ≈ −101 dBm |

**Security point.** An attacker with a 24 dBi antenna gains 24 dB, which is **16× the range** (10^(24/20)). So **the network's "perimeter" is decided by the attacker's antenna.**

**Modulation.**
* A symbol carries **log₂M bits**: BPSK 1, QPSK 2, 16-QAM 4, 64-QAM 6, 256-QAM 8, 1024-QAM 10.
* **Bit rate = baud (symbols/s) × bits/symbol × code rate.**
* Example: 802.11g has 48 subcarriers × 6 bits × ¾ / 4 µs = **54 Mbit/s**.
* Denser constellations need a better SNR, so the rate drops as you move away.

**Spread spectrum vs OFDM.**
* **DSSS** (802.11b): each bit is multiplied by an 11-chip Barker code. Processing gain ≈ 10.4 dB. **Robust but slow.**
* **FHSS** (Bluetooth): 79 channels, 1600 hops/s. A jammer only hits some of the hops.
* **OFDM** (802.11a/g/n/ax, 4G, 5G): many narrow **orthogonal** subcarriers (spacing = 1/symbol time). **Fast and handles echoes (multipath).**
* **Lab 10 jamming result:**
  * OFDM is fast, but **collapses suddenly** when many subcarriers are hit.
  * DSSS **degrades gracefully**.
  * ⚠️ Jamming attacks *availability*, and **no cryptography can stop it**.

**Channels.**
* 2.4 GHz channels are 5 MHz apart but 20 MHz wide, so only **1, 6, 11** (EU: 1, 5, 9, 13) don't overlap.
* An AP beacons on **one** channel, so a STA must **scan all channels** (2025 exam).

**Handover.**
* **Mobile:** the phone measures and reports, and the **network (base station) decides**.
* **Wi-Fi:** the **station decides**. It disassociates and associates again.

---

## 2. Security words and attackers

💡 **Wireless has the same threats as cable, but everything is cheaper and invisible for the attacker.**

**Why wireless is special (L2, learn this list):**
1. blurred perimeter;
2. **non-invasive tap**: listening needs no physical access and can't be detected;
3. anonymous reception;
4. many-to-one (one AP, many users);
5. mobility and handover;
6. easy MitM (just transmit louder);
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
* **Non-repudiation:** the sender can't deny sending. ⚠️ This needs **signatures**: with a shared key, *either* party could have made the MAC.

**Fiat–Shamir levels:**
1. **Authentication:** Peggy convinces Vic she is Peggy.
2. **Identification:** and Vic can't then pretend to be Peggy to Charles.
3. **Signature:** and Vic can't even convince himself he could have made the proof.

| Attack | Plain meaning | Defence |
|---|---|---|
| Replay | Resend an old valid message | Freshness: nonce, counter, time |
| Preplay | Get the answer *in advance* to a predictable challenge | Unpredictable challenges |
| Reflection | Send someone's own message back to them | Identities and direction in the protected data |
| MitM | Sit in the middle, relaying and changing | Authenticated key exchange |
| Downgrade | Force an older or weaker version | Authenticate the negotiation |
| Spoofing | Pretend to be someone (MAC, AP, GNSS) | Authentication |
| Meaconing | Re-broadcast navigation signals (GNSS replay) | Timing, signal authentication |
| DoS / jamming | Block service, or radio noise | Rate limits, PMF / nothing |

**Attacker models.**
* **Dolev–Yao, "Malice is the network":** the attacker can read, block, change and inject everything, but can't break the crypto.
* **Passive** (listens) vs **active** (also sends).
* **Outsider** vs **insider** (has their own valid credentials).
* **Online** guessing (one guess per real protocol run: slow, visible) vs **offline** guessing (record once, test millions of passwords at home: fast, invisible).
* **Opponents' game:** security is defined as a game. ⚠️ **A proof only covers what its model includes.** This is the course's big lesson (KRACK, Dragonblood, the Signal attacks, OSNMA).

---

## 3. Crypto toolbox

💡 **Few tools, used carefully.** Most real breaks come from *misusing* them: reused nonces, missing checks, no erasure.

**AEAD** (authenticated encryption).
* One key gives encryption and integrity in one pass. Headers can be "associated data" (readable but protected).
* **AES-CCMP** (WPA2) = CTR-mode encryption + CBC-MAC. Nonce = priority ‖ sender MAC ‖ **48-bit packet number (PN)**.
* ⚠️ **Never reuse (key, nonce).** CTR produces the same keystream, so C1 ⊕ C2 = P1 ⊕ P2, and known headers reveal the other plaintext (and allow forgery). The **nonce must be unique, not secret**. Options: a counter, a 128-bit random value, or random ‖ counter.
* The ideal is the **one-time pad** (a random key used once gives perfect secrecy). Stream ciphers imitate it.

**Ascon** (NIST lightweight standard 2025, used in the lab).
* One **320-bit permutation** (5 × 64-bit words) in a sponge/duplex construction. It gives AEAD (128-bit key, nonce and tag), Hash256, XOF and CXOF, plus PRF and MAC modes.
* Why the lab uses it: lightweight, one construction for everything, single pass, inverse-free.
* Real WPA3 instead uses a zoo: CCMP/GCMP, CMAC, HMAC-SHA-256, P-256, AES Key Wrap, BIP.

**KDF.** Turns a secret plus context (identities, nonces) into keys bound to *this* session.
* ⚠️ **A password is not a key.** WPA2 uses PMK = PBKDF2(passphrase, SSID, 4096 iterations, 256 bits). The iterations only slow guessing by a constant factor, so it is still crackable offline.

**Random numbers.**
* **TRNG:** physical noise (esp_random). Slow, so it seeds a PRNG.
* **PRNG:** deterministic expansion of a seed.
* **CSPRNG:** also *unpredictable* (next bit can't be guessed). Statistical tests can't prove this.
* For uniform values mod q, use **rejection sampling** (discard values out of range), not "mod q", which is biased.
* ⚠️ Network order is big-endian; the ESP32 is little-endian.

**Diffie–Hellman.** A sends gᵃ, B sends gᵇ, and both compute gᵃᵇ.
* ⚠️ Unauthenticated DH falls to a **MitM**: Malice does one DH exchange with each side. A **password (PAKE)**, PSK or signatures fix this.
* **MODP groups:** work in a prime-order-q subgroup. A **safe prime p = 2q + 1** has only subgroups of size 1, 2, q and 2q.
  * Check received values with 1 < y < p − 1 and **y^q = 1**. This stops small-subgroup attacks.
  * **Generating a safe prime:** random odd q → Miller–Rabin test → test p = 2q + 1 → repeat until both pass.
* **Elliptic curves:** **P-256** has prime order, so no small subgroups. Still check that a received point is on the curve and not infinity.
  * **EC advantages:** smaller keys and shorter messages, faster, less energy. 256-bit EC ≈ 3072-bit MODP.

**Forward secrecy vs post-compromise security.**

| | Question | How |
|---|---|---|
| **Forward secrecy (FS)** | If my long-term key leaks *today*, is *yesterday's* traffic safe? | Ephemeral DH keys, deleted after use |
| **Post-compromise security (PCS)** | If my state was stolen, does it become safe *again*? | Keep adding fresh DH secrets, with the attacker passive |

⚠️ **New keys ≠ FS.** WPA2 makes a new PTK each time, but every one can be recomputed from the passphrase plus the recording.

**Key periods.** Change keys per frame, session or hour, to limit cryptanalysis material and damage. A **key hierarchy** separates functions.

---

## 4. Proving who you are

💡 **Don't send the secret. Prove you know it, by answering a fresh question.**

**IFF (Identify Friend or Foe).** The radar sends a random x; the plane answers E_K(x) or MAC_K(x).
* The verifier needn't decrypt; any keyed one-way function works.
* **Implicit challenge:** use a clock or counter instead of x, giving one message (car keys, OSNMA). ⚠️ Then security depends on the clock or counter being honest.
* Weaknesses: replay (repeated x), preplay (predictable x), **relay** (always possible: it proves *someone* with K answered, not who is in front of the radar).

**Lab challenge–response (S7).**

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
* The message numbers and the **order of the identities** stop reflection.
* ⚠️ **Weaknesses:**
  * a constant r1 lets an old m4 be replayed;
  * 32-bit challenges repeat after ~2¹⁶ runs;
  * m6 *sends* the key; it should *prove* it instead: ⟨6,B,A,[ ]⟩_sk;
  * **no FS** (K + recording gives sk).

**Zero-knowledge (L8).**
* Sending the secret convinces but gives it away.
* A transcript the verifier makes alone reveals nothing but convinces nobody.
* An interactive proof does both: **commit → challenge → open**.

**Schnorr** (secret w, public x = gʷ):
1. P sends **c = gʳ**.
2. V sends a random **b**.
3. P sends **a = r + b·w mod q**.
4. V checks **gᵃ = c·xᵇ**.

Properties:
* **Sound:** two answers to two challenges reveal w = (a − a′)/(b − b′), so a cheater survives only one challenge.
* **Zero-knowledge:** a fake transcript can be made without w (c = gᵃx⁻ᵇ). Only the *order* (commit before challenge) convinces.
* Hashing the challenge gives a Schnorr **signature** (Fiat–Shamir).
* SAE's s = r + m has the same shape.

**Commitments.** **Hiding** (reveals nothing) vs **binding** (can't change it later). You can't have both perfectly.
* s = r + m mod q (random m) is a one-time pad, so **perfectly hiding**.
* s = gʳ is hidden only by DLP hardness, so **computationally hiding** (but perfectly binding). This was a 2025 question.

---

## 5. Wi-Fi architecture and access control

💡 **First find the network, then prove who you are, then get keys, then the "door" opens.**

**Basics.**
* STA + AP = BSS (BSSID = the AP's MAC). Several APs with the same SSID = ESS.
* Other modes: mesh (802.11s, peers as equals: the origin of SAE) and the lab's peer-to-peer frames.
* Frame = frame control (type, retry bit, protected bit) | addresses (receiver, transmitter, BSSID) | sequence | body | **CRC-32**.

| Frame type | Examples | Protected? |
|---|---|---|
| Control | ACK, RTS, CTS | **Never** |
| Management | Beacon, probe, (de)auth, (dis)assoc | Only with **PMF** (mandatory in WPA3). Beacons by default: no |
| Data | Data | Yes (TK unicast, GTK group) |

* **States:** 1 (unauthenticated) → authentication → 2 → association → 3 (data allowed).
* ⚠️ **Forged deauth** (without PMF) kicks anyone off. That is a DoS, and also forces a new handshake that the attacker can capture.
* **Probe requests** leak identity. MAC randomisation helps only partly: capabilities, sequence numbers and timing still fingerprint the device.
* **Evil twin AP:** beacons prove nothing. Only the handshake authenticates the AP.

**802.1X.**
* Roles: **Supplicant (STA) → Authenticator (AP) → Authentication Server (RADIUS)**.
* The **uncontrolled port** passes EAP only; the controlled port opens after success. In Wi-Fi, each association is a virtual port.
* **EAP** is a framework (the method is "filled in"). It travels in **EAPOL** to the AP and in **RADIUS** to the server. The AP just relays.
* **Methods:**
  * **EAP-TLS:** certificates on both sides.
  * **PEAP/TTLS:** a TLS tunnel plus a password inside (**eduroam**).
  * **EAP-SIM/AKA:** SIM credentials.
* The result is the **MSK**, whose first 256 bits become the **PMK**.

| | WPA2-Personal | WPA3-Personal | Enterprise |
|---|---|---|---|
| Step 1 | Open auth (empty) | **SAE** | Open auth |
| Step 3 | – | – | **802.1X/EAP** |
| Step 4 | 4-way handshake | 4-way handshake | 4-way handshake |
| PMK | PBKDF2(pw, SSID): **same forever** | **fresh each time** | **per user** |

Everything after the PMK is shared by all modes. That's why Personal mode still uses EAPOL-Key frames.

* **Captive portal:** blocks IP until web login. It gives operator access control but **no encryption** for the user.
* **VPN:** end-to-end protection, independent of Wi-Fi.

---

## 6. WPA2: the 4-way handshake

💡 **Both sides already share a master key (PMK). They swap two random numbers, mix them with the PMK into a fresh session key, and prove to each other that they got the same key, without ever sending it.**

**Key hierarchy.**

```mermaid
flowchart LR
  PMK["PMK (256 bit)"] -->|"PRF(PMK, MACs, ANonce, SNonce)"| PTK
  PTK --> KCK["KCK: MICs"]
  PTK --> KEK["KEK: encrypts GTK"]
  PTK --> TK["TK: unicast data"]
  GMK["GMK (AP)"] --> GTK["GTK: group traffic"]
```

**Protocol** (lab version, used in the 2025 exam).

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

**The 5 claims:**
1. The AP authenticates the STA (m2).
2. The STA authenticates the AP (m3).
3. A fresh PTK every run.
4. Key confirmation (same PTK on both sides).
5. Keys are installed.

**Real-world details:**
* M2 and M3 carry the **RSN IE under the MIC**, which detects cipher **downgrade**.
* An **8-byte replay counter** is under the MIC. ⚠️ It is *missing* from the lab version.
* ⚠️ **Integrity ≠ replay protection.** An old frame still has a valid MIC; only *state* (counter, nonce) catches it.

**Analysis.**
* **Correctness:** same inputs give the same key. A changed nonce gives different keys, so the next tag fails.
* **Chosen-message attack via the unprotected m1? No.** Changing nA just changes a key input, so A detects the bad m2. Tags only cover each party's *own* values, and m3 uses A's *original* nA.
* **Constant nonces:** with one constant, freshness rests on the other side. With both constant, it is the *same PTK every time*, so replay works.
* **Unprotected m1:** forged m1s can DoS a supplicant (He–Mitchell). Fix: keep one pending handshake and reuse the SNonce.
* **FS: none.**

**Offline dictionary attack (WPA2-Personal).**
1. Capture m1 + m2 (force it with a deauth).
2. For each guess: PMK′ = PBKDF2(guess, SSID) → PTK′ → MIC′.
3. Compare with the captured MIC. A match is certain.

The lecture's example: 3.59 M RockYou passwords at 10,000/s ≈ **6 minutes**.

**Insider.** Everyone knows the PMK, so anyone who captures your handshake can **decrypt your traffic**.

**KRACK (2017).**
1. M4 is blocked, so the AP resends M3.
2. The client **reinstalls the same key**, which **resets the packet number to 0**.
3. Nonces are reused, so the keystream repeats and traffic can be decrypted.

* Fix: *install only if not already installed*.
* ⚠️ **The lesson:** the handshake was proven secure and CCMP was proven secure, but **together they broke**. The proofs didn't model key installation.

---

## 7. WPA3: SAE (Dragonfly)

💡 **Use the password to *disguise* a Diffie–Hellman exchange.** If you know the password, the disguise comes off and you get a shared key. A listener who guesses a password can't check the guess without solving a hard math problem. So: no offline cracking, and fresh keys every time.

**PAKE requirements.**
* **Offline guessing impossible.**
* Online guessing: **at most 1 guess per run**.
* The idea comes from EKE (1992). SAE = Harkins' Dragonfly. It is balanced and symmetric (equals: mesh).
* It sits at **step 1** (in the auth frames), and its **output PMK** goes into the normal 4-way handshake.

**Password element.** The password plus both MACs are mapped to a secret group element (g or point P).
* The old method, "hunting and pecking", loops a password-dependent number of times, which leaks via timing (**Dragonblood**).
* The new method, **hash-to-element**, is constant-time.

**Protocol (MODP, lab).**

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
**EC version:** T = −m·G, K = r·(s̃·G + T̃), k = x-coordinate.

**Correctness:** g^sb · tb = g^(rb+mb) · g^(−mb) = **g^rb**, so ka = (g^rb)^ra = **g^(ra·rb)** = kb.

**Why no offline attack.**
* With guess g′, the listener can compute g′^sa·ta and g′^sb·tb (= g^ra and g^rb if the guess is right).
* Getting **g^(ra·rb)** from those two values is the **CDH problem**, which is hard. So there is **no way to test the guess**.
* An active attacker gets 1 guess per run (the commit is sent first).

**Other properties.**
* **FS:** the key comes from ephemeral ra and rb.
* A **MitM changing a commit** makes the keys differ, so the confirm fails.
* **Validate** received values: 1 < s < q, the element is in the group or on the curve, and not equal to my own commit. ⚠️ Without this, small-subgroup / invalid-curve attacks are possible.
* **DoS:** commits are expensive, so an AP under load demands an **anti-clogging token** (cookie).
* ⚠️ **The mask must be erased:** knowing m gives r = s − m, and from it the key.
* ⚠️ **Lab flaw:** both confirms use the same transcript order, so **va = vb**. An attacker can **reflect** A's confirm back. Fix: each side puts its own values first, or adds a role id or counter.

**Dragonblood (2019):**
* transition-mode downgrade to WPA2 (then crack offline);
* group downgrade;
* timing and cache side channels in hunting-and-pecking.

Fixes: H2E, constant-time code.

**2025 Part III variant:** s = gʳ, t = hʳ (h from the password).
* Correctness: k = h^(ra·rb).
* Offline test needs ra (DLP) or a **DDH** decision. Impossible.
* Commitment gʳ is computational hiding; r + m is perfect hiding.

| | WPA2-P | WPA3-P |
|---|---|---|
| Offline cracking | Yes | No |
| FS | No | Yes |
| Insider reads others | Yes | No |
| PMF | Optional | Mandatory |
| Known attacks | KRACK | Dragonblood |

---

## 8. Protocol → state machine → C code

💡 **A protocol drawing shows one perfect run. Real radios lose, repeat and delay frames, and attackers fake them. So each side becomes a *state machine* that knows what to do with *every* event in *every* state.** This was 30 of the 40 points in Part II of 2025.

**Vocabulary.**
* **Mealy machine:** the action is on the transition: `event [guard] / action`. Used for protocols.
* **Moore machine:** the output is on the state.
* **EFSM:** a state machine plus variables (retry counter k, timer, nonces, keys, "installed" flag).
* **Events:**
  * **external:** a frame arrives (valid, malformed, unexpected, bad tag, duplicate);
  * **internal:** timeout, retry limit, check failed.
* **Deadlock:** both wait forever. **Livelock:** both busy, no progress.

**Design process.**
1. Error-free run.
2. Add timeouts, retries, restart.
3. For each attack, decide: recover, restart or abort.

**Why the MAC layer isn't enough.** The ACK and CRC are **not cryptographic**: a MitM can block a frame and fake the ACK. The retry limit may silently give up. **Only timers inside the security protocol** can finish or abort cleanly.

**4-way handshake FSMs** (2025 exam constraints).

**Authenticator** (k = retry counter, T = timer):

| State | Event [guard] | Action → next state |
|---|---|---|
| IDLE | association | send m1, k = 0, start T → WAIT_M2 |
| WAIT_M2 | m2, tag OK | derive PTK, send m3, k = 0 → WAIT_M4 |
| WAIT_M2 | timeout [k ≤ 3] | resend m1, k++ → WAIT_M2 |
| WAIT_M2 | bad tag, or timeout [k > 3] | → FAIL |
| WAIT_M4 | m4, tag OK | install keys, open port → SUCCESS |
| WAIT_M4 | timeout [k ≤ 3] | resend m3, k++ → WAIT_M4 |
| WAIT_M4 | bad tag, or timeout [k > 3] | → FAIL |
| any WAIT | malformed / unexpected frame | drop, stay |

**Supplicant:**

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
4. ⚠️ The fix must never reinstall keys (KRACK), and m1 is unauthenticated, so it opens a DoS.

**Lost m4:** the supplicant must answer a resent m3 with m4 **without reinstalling**.

**C code.** Nested `switch(state) { case S: switch(event) {…} }`.
* Every event is visible under every state.
* Guards become if/else.
* The compiler builds a jump table, so dispatch is O(1).
* Around it: a receive callback (frame → event), timers and logging.

---

## 9. The lab in one table

| Session | Remember |
|---|---|
| S1–2 | ESP32-C6: RISC-V, Wi-Fi 6 at 2.4 GHz, BLE, HW crypto, **TRNG**, printed λ/4 antenna. FreeRTOS runs `app_main()`. The binary is big because the OS and Wi-Fi stack are linked in. |
| S3 | A continuous RC4 stream breaks on a lost frame, so each frame must decrypt on its own. **WEP:** 24-bit IV repeats, related keys (FMS attack), linear CRC (bit-flipping). Fix: per-frame key from a counter + a real MAC. |
| S4 | TRNG vs PRNG, rejection sampling, endianness |
| S5 | Sniffer + Wireshark, beacons, probes, random MACs, fingerprints, deauth, PMF, rogue AP |
| S6 | Ping-pong over raw frames → FSMs → switch/case → stress test → add AEAD (MAC header + AD stay visible) |
| S7 / S8 / S9 | Challenge–response / 4-way handshake (+ offline password crack) / SAE (EC + MODP). **Draw your own FSMs for Fig. 2 and 3!** |
| S10 | USRP jamming: DSSS vs OFDM |

---

## 10. 4G and 5G authentication

💡 **The SIM and the home network share a secret key K. The network sends a random challenge plus a proof that it's genuine. The SIM checks the proof, answers, and both derive keys. In 5G, the *home* network makes the final decision, and your identity is sent encrypted.**

**Root of trust.** K (128/256 bit) lives in the **SIM** (tamper-resistant) and in the home **HSS** (4G) or **UDM/ARPF** (5G).

**Generations:**
* **2G:** only the phone is authenticated, so a fake base station is a full MitM.
* **3G:** adds **network authentication** (AUTN + SQN).
* **4G:** adds a key hierarchy.
* **5G:** adds home control and SUCI.

**Identities.**
* **IMSI** = MCC + MNC + MSIN (identifies the subscription, not the phone or number).
* **TMSI/GUTI** = temporary.
* **5G:** SUPI (permanent, never in clear) and **SUCI** (encrypted).

**EPS-AKA (4G):**
1. UE → MME: GUTI or IMSI.
2. MME → HSS: IMSI. The HSS makes **RAND, AUTN, XRES, K_ASME**.
   * f1 → MAC, f2 → RES, f3 → CK, f4 → IK, f5 → AK.
   * **AUTN = (SQN ⊕ AK) ‖ AMF ‖ MAC.**
3. MME → UE: RAND, AUTN. The SIM checks the **MAC (is the network genuine?)** and that **SQN is fresh**, then sends RES.
4. MME checks RES = XRES. Then Security Mode Commands.

* **The SQN** gives freshness without needing a challenge from the phone.
* **Out of sync:** the SIM sends **AUTS** (f1\*, f5\*, which differ so an AUTS can't be replayed as an AUTN).
* ⚠️ In 4G, **user data is encrypted but not integrity protected** (the ALTER attack redirects DNS).

**5G-AKA, what's new:**
* UE → SEAF: SUCI → AUSF → UDM (decrypts the SUCI).
* The serving network gets only **HXRES\*** (a hash), so it can reject wrong answers locally but **can't fake success**.
* The **home AUSF checks RES\*** and only then releases the **SUPI and K_SEAF**.
* Keys are bound to the serving network's name.
* Why: it stops roaming-partner fraud.
* Also: the **ABBA** anti-downgrade parameter, user-plane integrity, and false-base-station detection.

**Attacks (on privacy, not keys).**
* **Failure-message linking:** replay the target's (RAND, AUTN) to everyone. The target replies "sync failure", others reply "MAC failure", so the target is found.
* **AUTS XOR:** two AUTS for the same RAND reveal SQN₁ ⊕ SQN₂ (activity).
* **Downgrade:** unprotected "Reject: 5G/LTE not allowed" pushes the phone down to an older network that sends the IMSI.
* **Non-standalone 5G** uses a **4G core**, so there is no SUCI, the IMSI can be requested and the GUTI isn't refreshed (one operator: the same GUTI for 10+ days). IMSI catchers still work (2025 exam). The 5G privacy features exist **only in standalone** mode.
* **4G paging** is computed from the IMSI (leaks ~10 bits). 5G uses the temporary ID and refreshes the GUTI after paging.
* **Outside the radio:** the Greek wiretapping scandal (abused lawful-intercept backdoor), Snowden, SS7, misconfiguration, and the cloud-based 5G core (bigger attack surface).

---

## 11. IMSI catchers and private identity

💡 **The phone must say who it is *before* any keys exist, so a fake base station can simply ask.** 5G fixes this by encrypting the identity with the home operator's public key.

**Idle phone.**
* It picks the cell itself (strongest by C1, best by C2 = C1 + offset).
* A **new location area (LAC)** triggers a location update with an identity (TMSI, but the **IMSI if asked**).
* A TMSI stops *passive* listeners, **not** active fake base stations.

**IMSI catcher:**
1. **Attract:** strong signal, new LAC, high reselection offset. Phones switch within ~1 min.
2. **Identify:** the phone sends a location update; the catcher sends an **Identity Request**, gets the IMSI (+ IMEI), then a **Reject**, and the phone goes back. A few seconds.
3. (Optional) keep the phone: MitM, read calls and SMS, DoS.

* **2G:** full MitM.
* **3G+:** identity capture only, so downgrade to 2G for interception.
* **LTE also works** (NTNU 2017): a "jammer" eNodeB detaches the phone, a "collector" eNodeB on the 2nd-priority frequency asks for the IMSI. Cheap SDR + OpenAirInterface.
* **Police use them** because the HLR only knows the area, and a catcher needs no warrant record.

**Oslo 2014 case.**
* Aftenposten measurements: signs near government buildings. PST first denied, then funding for detection.
* **Evidence:**
  * LAC changes while all else stays the same;
  * single-cell location areas;
  * very high C2;
  * **C2 − C1 odd**, which is impossible because the offset comes in **2 dB steps**. Cell 32478, Myntgata, was the strongest case.

**5G SUCI (ECIES):**
1. Fresh ephemeral key pair.
2. **Z = ECDH(ephemeral, home public key)**.
3. KDF → encryption key + MAC key.
4. **C = AES-CTR(MSIN)**.
5. **Tag = HMAC(C)**.
6. Send SUCI = MCC, MNC, routing info, key id, ephemeral public key, C, tag. The home **SIDF** decrypts it.

**Why each part:**
* **fresh key:** two SUCIs can't be linked;
* **public key:** symmetric is impossible (the network must know *who* you are to pick the key, a circle);
* **encrypt-then-MAC:** integrity.

⚠️ **Still leaks:**
* MCC/MNC (your home operator, so foreigners stand out);
* the null scheme (no encryption);
* downgrade to LTE;
* capture the SUCI, then ask the operator;
* AKA linking ("SUCI catchers");
* radio fingerprints.

---

## 12. Essay: Signal's Double Ratchet (Oset)

💡 **Wi-Fi and TLS set keys once per session, so one stolen key exposes the whole session forever. Signal changes the key for *every message* and keeps mixing in fresh randomness, so a theft only hurts briefly. Its weak spot: it assumes old keys are really deleted.**

**Start.**
* **X3DH:** Bob puts an identity key, a signed prekey and one-time prekeys on the server, so Alice can start while Bob is offline.
* Used one-time prekeys must be erased. With none left, FS depends on the signed prekey's lifetime.
* **PQXDH** adds Kyber, which protects the *start* against "harvest now, decrypt later". It does **not** make recovery post-quantum (later secrets are still DH).

**Two ratchets.**
* **Symmetric ratchet:** KDF(chain key) → message key + next chain key. Delete as you go, so a thief can go forward, not back: **forward secrecy**.
* **DH ratchet:** every reply carries a new DH public key, and the new DH secret is mixed into the root key. A thief is locked out after one round trip: **post-compromise security**, if the attacker stays **passive** and the device's randomness and identity keys are OK.

**Post-quantum.**
* **SPQR** sends a big KEM exchange in 37 + 34 erasure-coded chunks, one per message. Recovery is slower.
* **Hybrid Triple Ratchet** mixes both, so you must break ECC *and* ML-KEM. There is no proof yet.

**The proofs assume:**
1. simple message handling (no skipped or out-of-order keys);
2. **keys are erased** (the protocol can't enforce this);
3. limited compromise patterns.

**Attacks found outside the models:**
* **Bienstock 2022:** rapid repeated compromise. Fix: an extra ratchet step.
* **Cheval et al. 2026 (ProVerif):** 3 attacks on FS:
  1. a **None** chain key in the spec (attacker sends None, the key becomes public; spec fixed);
  2. libsignal **stored an unconfirmed session with the private signed prekey**;
  3. a **low-order point** added to a PQXDH key gives the same secret, so the session is duplicated.
* None broke the core KDF; all were in stored **state**. Fixed quickly.

**Limits.**
* An active attacker with a stolen state stays in.
* **Safety Numbers** (identity-key fingerprint) catch a MitM *at setup*, not an attacker already inside.
* Spyware on the phone.
* Wi-Fi metadata (who, when, size).

**Trust holds only if:** keys are erased, randomness is fresh, Safety Numbers are compared, and stored state is limited.

---

## 13. Essay: Galileo OSNMA (Shouaib)

💡 **OSNMA proves the satellite *data* is genuine, using keys that are revealed later. That works only if your receiver knows the correct time. It does not prove your *position*, because an attacker can delay real signals without changing a single bit.**

**Why TESLA, not signatures.**
* There are only 40 bits per 2 s page = **600 bits per 30 s sub-frame**, but an ECDSA signature is 512 bits.
* So: sign rarely (only the root key), and use short MACs otherwise.

**TESLA.**
* Key chain **Kᵢ = H(Kᵢ₊₁)**. The root K₀ is signed (ECDSA P-256, Merkle tree).
* A satellite sends **40-bit tags now** and **reveals the key later**. The receiver checks a key by hashing it to a known key (this tolerates loss).
* MAC input = satellite IDs (self/cross-authentication) ‖ time ‖ position ‖ data.
* ⚠️ The security rests on the tag having **arrived before the key was revealed**. After that, anyone can make valid tags.
* The receiver needs time accurate to **T_L = 30 s** (slow mode: +300 s). It checks |local time − signal time| < **B** (chosen by the manufacturer).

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
* The cheapest attack is to **push the receiver's clock back** (fake NTP) and replay.
* Real receivers: B = 30 s accepted a 150 s replay; **B = 15 s accepted a 2-day replay**.
* ⚠️ The check tests **consistency, not correctness**: the attacker moves both times together.

**Start-up flaw.** The receiver reads the time from the signal once, then counts +30 s. An initial error is **kept forever**, and nothing ever detects it.

**Remedies:**
* slow mode (10× more tolerance, but 10× slower);
* geography-bound keys (today one shared chain lets you spoof anywhere);
* the future Signal Authentication Service;
* authenticated time (**NTS**);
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
5. What does a passive listener learn? Is there an offline password test? What happens if the long-term key leaks later (FS)?
6. Active attacker: modify, replay, reflect, MitM, downgrade, DoS.
7. Insider.
8. Which received values must be validated?
9. Loss, duplicates, retransmission: deadlock? A once-only action repeated (KRACK)? Nonces? Erasure?
10. Draw the FSMs for both roles.
11. What does the model leave out?

**Writing tips:**
* Part I: 2–5 sentences explaining *why*.
* Diagrams: two columns, tildes on received values, ⟨…⟩_K notation.
* FSMs: Event [guard] / Action on every arrow, timers, retry counter, terminal states, and a list of events.
* For "show X is impossible": what the attacker knows → what they'd need → why that's a hard problem (DLP/CDH/DDH) or only possible online.

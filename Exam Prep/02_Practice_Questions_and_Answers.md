# TTM4138: Practice Questions with Model Answers

**How to use this:** cover the answer, write your own on paper (as in the exam), then compare. Answers are written the way the professor rewards: **explanation and analysis**, not definitions. References like §6.4 point to `01_Study_Guide.md`.

Contents:
* **A.** The 2025 exam, fully worked (the official solution sheet expanded)
* **B.** Part I practice: 30 likely short-answer questions
* **C.** Part II practice: known protocols (SAE FSMs, challenge–response, AKA, SUCI)
* **D.** Part III practice: "new variation" problems
* **E.** Selected older TTM4137 exam problems that still fit the 2026 syllabus

---

## A. The 2025 exam, fully worked

### Part I (35 %, 5 % each)

**1. Explain "the free space path loss is −6 dB for every doubling of the distance."**
> 1. An isotropic antenna spreads its power over a sphere of area 4πd², so the power density, and the power a receiving antenna captures, falls as **1/d²** (the inverse-square law).
> 2. Doubling d gives ¼ of the power: 10·log₁₀(¼) = −6.02 dB.
> 3. Equivalently, FSPL(dB) = 20·log₁₀d + 20·log₁₀f − 147.55, and 20·log₁₀2 ≈ 6. Ten times the distance gives −20 dB.
> 4. On a log-distance axis the loss is a straight line.

**2. Who initiates handover in mobile networks?**
> * The **UE measures** received signal strength and **reports** it (measurement reports).
> * The **network, i.e. the serving base station** (possibly involving the core network), **decides and initiates** handover to a target cell. Key material must then be made available at the target.
> * Contrast WLAN: there the **STA** decides, by disassociating and re-associating/re-authenticating.

**3. Which channel(s) must a STA listen to for beacons?**
> An AP is configured to **one preset channel** and beacons only there. A STA therefore has to **scan all channels** in the band(s), either passively waiting for beacons or actively sending probe requests on each channel.

**4. Why are IMSI catchers still a privacy problem for non-standalone 5G?**
> 1. NSA 5G uses a **4G (EPC) core**, so the 4G identity procedures apply: no SUPI concealment, the IMSI can be requested and sent in clear, and GUTI refresh is not mandatory (the same GUTI was seen for 10+ days).
> 2. Unprotected reject messages also let a catcher **downgrade** the UE to 4G/3G/2G, where it answers an Identity Request with its **IMSI in clear**.
> 3. The 5G privacy features only work in **standalone** mode: SUCI, mandatory GUTI refresh, paging by S-TMSI, and catcher detection.

**5. Why is Galileo OSNMA not sufficient against spoofing?**
> * OSNMA authenticates the **navigation data**, not the **physical signal** or its **time of arrival**. An advanced spoofer **records or relays genuine, correctly tagged data** and slowly drifts the delay, amplitude and phase. Every tag verifies, but the pseudoranges, and hence the position, are wrong.
> * Its TESLA scheme also depends on the receiver's clock: a receiver whose time is pushed back accepts tags forged with already-disclosed keys. *(Essay: data not distance; only if the clock is right.)*

**6. BlueBorne: which stack data is overwritten?**
> The **return address** on the stack, which hijacks program execution. *(This was a 2025 essay topic and is not in the 2026 syllabus.)*

**7. Define forward secrecy and post-compromise security.**
> * **Forward secrecy:** compromise of long-term keys at time t does **not** reveal session keys from before t, so past (recorded) traffic stays protected. It is achieved with ephemeral DH keys that are erased after use.
> * **Post-compromise security:** after a party's state has been compromised, security is **restored** for future messages once fresh secret randomness that the attacker hasn't seen enters the protocol (e.g. a new DH ratchet step), provided the attacker is passive in the meantime.

### Part II: 4-way handshake FSMs (40 %)

**8. (5 %) Draw your lab FSMs and list all events.** *Individual answer.* Use your own lab design. A good answer:
* has labelled states;
* uses Event/Response notation on the transitions;
* lists the events.

Example event list:
* **External:** assoc request; m1, m2, m3, m4 received; malformed frame; unexpected message type; frame failing the AEAD tag; duplicate/replayed frame (detected by message number or nonce).
* **Internal:** timer T expired; retry limit reached; check failed; keys installed; abort.

**9. (15 %) FSMs under the given constraints, and a comparison.** See the full diagrams in Study Guide §8.5. Summary of transitions:

| Authenticator state | Event [guard] / action → next |
|---|---|
| IDLE | assoc / nA ∈R, send m1, k := 0, start T → WAIT_M2 |
| WAIT_M2 | bad or unexpected / drop → WAIT_M2 |
| | timeout [k ≤ 3] / resend m1, k++, start T → WAIT_M2 |
| | timeout [k > 3] → FAIL |
| | m2 [tag fails] → FAIL |
| | m2 [tag ok] / derive KA, send m3, k := 0, start T → WAIT_M4 |
| WAIT_M4 | bad or unexpected / drop |
| | timeout [k ≤ 3] / resend m3, k++ |
| | timeout [k > 3] → FAIL |
| | m4 [tag fails] → FAIL |
| | m4 [tag ok] / install keys → SUCCESS |

| Supplicant state | Event [guard] / action → next |
|---|---|
| IDLE | m1 / nS ∈R, derive KS, send m2 → WAIT_M3 |
| | bad or unexpected / drop |
| WAIT_M3 | bad or unexpected / drop |
| | m3 [tag fails] → FAIL |
| | m3 [tag ok ∧ ¬installed] / send m4, install keys → SUCCESS |

**Comparison points to write about:**
1. Number of states.
2. Guards versus "classify the frame, then raise an internal event".
3. Where the retry counter lives.
4. Whether the lab supplicant had timers.
5. Whether terminal states still respond.
6. How duplicates are detected.

Key message: **FSMs can differ internally yet show equivalent external behaviour.**

**10. (10 %) m2 is lost. What happens, and how do you extend the model?**
> **What happens (deadlock):**
> 1. The supplicant is in WAIT_M3.
> 2. The authenticator times out and resends m1.
> 3. The supplicant drops m1 as unexpected.
> 4. After k > 3 the authenticator goes to FAIL, while the supplicant waits forever.
>
> **Fix A:** give the supplicant its own timer and retransmission of m2, with timeouts **matched** so the roles don't livelock.
>
> **Fix B (as in the standard):** in WAIT_M3, **accept a new m1 and restart**: new nS, derive KS, send m2. Refinement: if nA is unchanged it is a retransmission, so resend the cached m2.
>
> **Security check of the extension:**
> * It must never lead to installing keys twice (KRACK).
> * m1 is unauthenticated, so an attacker can now reset the supplicant at will. That is DoS only, as long as it creates no extra state (He–Mitchell: keep one pending handshake).

**11. (10 %) Does the unprotected m1 allow a chosen-message attack on the integrity key?**
> **No.**
> 1. If the attacker changes nA, the supplicant derives KS = prf(PMK, S, A, ñA, nS) ≠ KA. A then fails to verify m2's tag and detects it.
> 2. The tagged messages (m2, m3, m4) contain only each party's **own** values. m2 does not echo the forged nA, and A builds m3 from its **original** nA.
> 3. Each key depends on the honest party's own fresh nonce, so the attacker never gets a key it influenced to tag a message of its choosing.
> 4. Changing m1 just changes the key, and the run fails.

### Part III: Dragonfly variant in MODP (25 %)

**12. (2 %) Three advantages of ECC over MODP:**
> At the same security level (256-bit EC ≈ 3072-bit MODP):
> 1. **smaller keys and elements**, so **shorter messages**;
> 2. **faster computation**;
> 3. **lower energy and memory use**.
>
> Also: the prime-order P-256 group has no small subgroups.

**13. (3 %) Safe-prime generation and advantage:**
> **Procedure:**
> 1. Choose a random large odd r and sieve it with small primes.
> 2. If r passes a probabilistic primality test (Miller–Rabin), set q = r; otherwise go back to 1.
> 3. If p = 2q + 1 also passes, accept p; otherwise go back to 1.
>
> **Advantage:** p − 1 = 2q, so Z*ₚ has only subgroups of order 1, 2, q and 2q.
> * The DLP in the order-q subgroup is not weakened by Pohlig–Hellman/small-factor methods (and Pollard p−1-type attacks).
> * Received elements are easy to validate (y^q ≡ 1, 1 < y < p−1), which **prevents small-subgroup confinement attacks**.
> * Any square ≠ 1 is a generator of the order-q subgroup.

**14. (4 %) Correctness:**
> In an honest run sa = s̃a, sb = s̃b, ta = t̃a and tb = t̃b. Then:
> * ka = t̃b^ra = (h^rb)^ra = h^(ra·rb)
> * kb = t̃a^rb = (h^ra)^rb = h^(ra·rb)
>
> So ka = kb = k.
> * m3 is verified by B as prf(kb, s̃a, t̃a, sb, tb) = prf(ka, sa, ta, s̃b, t̃b): same key, same inputs in the same order. ✔ The same holds for m4.
> * Both compute PMK = prf(k, sa·sb mod p, ta·tb mod p) on identical inputs, so the PMKs are equal.

**15. (4 %) Why can't Malice modify m1/m2 undetected?**
> 1. A modified sb/tb (or sa/ta) changes the key one side computes, or the transcript fed to the prf.
> 2. Malice can't compute the right prf value without k, which needs h (the password) and a secret exponent.
> 3. So **m3 or m4 fails to verify** and the run is rejected.

**16. (5 %) s = r + m mod q vs commitment by a one-way function (g^r):**
> * **r + m with uniform m is a one-time pad over Zq.** s is uniformly distributed regardless of r, so the hiding is **perfect (unconditional)**, even against unbounded adversaries.
> * **g^r determines r uniquely.** It is hidden only because the DLP is hard, so the hiding is **computational** (while binding is perfect).
> * Note: in full SAE the companion value t = g^(−m) makes the overall secrecy computational again.

**17. (7 %) No offline dictionary attack from one transcript:**
> 1. Malice holds (sa, ta, sb, tb, m3, m4). She guesses w′, hence h′.
> 2. To test it she must check ta =? h′^ra or tb =? h′^rb. That needs ra or rb, the discrete logs of sa and sb, which is hard. Equivalently, she must decide whether (g, sa, h′, ta) is a DH tuple (**DDH**).
> 3. Using m3/m4 instead needs k = h^(ra·rb), which needs an exponent or solving **CDH**.
> 4. Guessing the random exponent instead is infeasible (|Zq| is huge).
> 5. More transcripts don't help: each run uses independent fresh randomness.
>
> So no offline test exists. **Only online guessing** is possible: one guess per run with a victim, which can be rate-limited.

---

## B. Part I practice: likely short-answer questions

**B1. Convert: a phone transmits 23 dBm. How many mW? The AP at 20 dBm: what's the ratio?**
> * 23 dBm = 10^2.3 ≈ **200 mW**.
> * 20 dBm = 100 mW.
> * The difference is 3 dB, i.e. **×2**.

**B2. An AP at 20 dBm, free space, 2.4 GHz. Received power at 100 m? At 200 m?**
> * FSPL(1 m) ≈ 40 dB, and +40 dB for 100× the distance gives 80 dB. So Pr ≈ 20 − 80 = **−60 dBm**.
> * At 200 m it is 6 dB less: **−66 dBm**.

**B3. Why is the bit rate not equal to the baud rate? Give 802.11g's 54 Mbit/s calculation.**
> * Each symbol carries log₂M bits, and FEC removes a fraction (1 − R).
> * 48 data subcarriers × 6 bits (64-QAM) × ¾ / 4 µs = **54 Mbit/s**.

**B4. Why does Wi-Fi throughput fall with distance?**
> * SNR falls (inverse-square law, walls).
> * Dense constellations (64/256-QAM) need high SNR, so the link adapts to lower-order modulation and stronger coding, which means fewer bits per symbol.

**B5. Compare DSSS and OFDM under wideband jamming (lab S10).**
> * **OFDM:** much higher throughput on a clean channel, but it collapses once many subcarriers are hit (FEC is overwhelmed).
> * **DSSS:** spreading redundancy lets it degrade gracefully. It can't fully reject wideband noise, though.
> * Jamming is an availability attack that no cryptography can fix.

**B6. What is OFDM's "orthogonality" and why is it useful?**
> * The subcarrier spacing is 1/T_symbol, so each subcarrier's spectral peak falls on the others' nulls. They overlap without interfering, which gives high spectral efficiency.
> * Long symbols plus a guard interval give robustness to multipath echoes.

**B7. Why does an attacker's directional antenna matter for security?**
> * 24 dBi of gain = 16× the distance in free space (10^(24/20)).
> * The "perimeter" is set by the attacker's equipment, not the designer's assumptions. Eavesdropping is passive, so it is undetectable.

**B8. Name four ways wireless differs from wired in practice.**
> Choose from: blurred perimeter, non-invasive (undetectable) tapping, anonymous reception, many-to-one AP, dynamic participation and handover, easy MitM by transmitting more power, jamming.

**B9. Integrity vs replay protection: give a wireless example.**
> * A MIC/tag proves origin and non-modification, but an old frame replayed verbatim still verifies.
> * Replay protection needs **state**: the EAPOL-Key replay counter, CCMP packet numbers, nonces.

**B10. Reflection attack: define it and show how the lab challenge–response defeats it.**
> * **Definition:** sending a party's own message back to it so that it answers its own challenge.
> * **Defence:** the lab puts the message number and the **ordered identities** (3, A, B) inside the AEAD-authenticated header. A reflected m3 does not match the expected (4, B, A), and the header can't be changed without K.

**B11. What's the difference between preplay and replay?**
> * **Replay:** resend a *recorded* past message.
> * **Preplay:** query a party *in advance* with a predicted challenge to obtain a response valid later.
> * Defence for both: fresh, **unpredictable** challenges.

**B12. Why can't a symmetric MAC give non-repudiation?**
> Both parties hold the key, so either could have produced the tag, and a judge can't tell who did. Non-repudiation needs signatures (or a TTP).

**B13. Explain zero-knowledge using a transcript argument.**
> * A protocol is ZK if the verifier could **simulate** transcripts with the same distribution without the secret.
> * For Schnorr: pick a and b, and set c = g^a·x^(−b).
> * A real transcript therefore teaches nothing. The only difference is that in a real run the commitment comes **before** the challenge, and that ordering is what convinces.

**B14. TRNG vs PRNG vs CSPRNG. How does the ESP32 lab use them?**
> * **TRNG:** a physical noise source (esp_random). Unpredictable but slow and possibly biased.
> * **PRNG:** a deterministic expansion of a seed.
> * **CSPRNG:** additionally next-bit unpredictable.
> * Typical use: the TRNG seeds a CSPRNG.
> * The lab also uses rejection sampling to get uniform values mod q without bias.

**B15. Why must the AEAD nonce be unique, and how would you generate it on the ESP32?**
> * **Why:** a repeated (K, N) repeats the keystream, so C1 ⊕ C2 = P1 ⊕ P2, and integrity breaks too.
> * **How (three options):**
>   * a never-reset counter (persist it across reboots);
>   * a 128-bit random value (collision ~2⁶⁴);
>   * a random session prefix ‖ counter.
> * Secrecy isn't needed, so the nonce can be sent in clear.

**B16. Why does WPA2-Personal's periodic rekeying not give forward secrecy?**
> * Every PTK = PRF(PMK, public nonces and MACs), and PMK = PBKDF2(passphrase, SSID) is static.
> * Whoever later learns the passphrase recomputes all recorded PTKs.
> * Rekeying limits the material per key but adds no ephemeral secret.

**B17. Describe the 802.1X roles and what "port" means in a WLAN.**
> * **Roles:** supplicant (STA), authenticator (AP), authentication server (RADIUS).
> * The **uncontrolled port** passes only EAP. The **controlled port** opens after success and key installation.
> * In a WLAN each **association** is a virtual port.

**B18. Why does the 4-way handshake use EAPOL-Key frames even in WPA2-Personal?**
> It was designed so Personal and Enterprise share **everything after the PMK**: same frames, same state machines, same code.

**B19. Captive portal vs WPA2-Enterprise: what does each protect?**
> * **Captive portal:** operator access control only. No link encryption, and the admitted MAC/IP can be spoofed.
> * **Enterprise:** per-user authentication, per-user PMK and link encryption.

**B20. Why are probe requests a privacy problem even with MAC randomisation?**
> Information elements (capabilities), sequence numbers, burst timing and leftover SSIDs **fingerprint** the device and link frames across random MACs.

**B21. What did KRACK exploit, and what is the one-line fix?**
> * **Exploit:** a retransmitted M3 caused **reinstallation** of the same PTK, resetting the PN, which means nonce reuse.
> * **Fix:** install only if not already installed. Otherwise just reply with M4.

**B22. Why do proofs of the 4WHS and CCMP not prevent KRACK?**
> * The 4WHS model contained no key installation or PN state.
> * The CCMP proof *assumed* unique nonces.
> * The composition violated an assumption of one component. **A proof covers only its model.**

**B23. What is SAE's anti-clogging token for?**
> * **The threat:** commits cost expensive scalar multiplications, so spoofed-MAC commit floods can exhaust an AP.
> * **The mechanism:** under load the AP requires a MAC-address-bound cookie to be echoed before it computes (like TCP SYN cookies).

**B24. Name two Dragonblood attacks.**
> 1. **Transition-mode downgrade:** a rogue WPA2 AP gets a WPA2 handshake, then the offline attack applies.
> 2. **Side channels in hunting-and-pecking:** timing (MODP) or cache (EC) leaks the iteration count. That partitions the dictionary, giving offline recovery.
>
> Others: security-group downgrade. Fixes: H2E, constant-time code.

**B25. How does the USIM authenticate the network in 4G, and why is SQN needed?**
> * The USIM recomputes MAC = f1(K, SQN, RAND, AMF) and compares it with AUTN. Only the home network (with K) can produce it.
> * The **SQN** gives **freshness without a UE challenge**, so an old (RAND, AUTN) can't be replayed. Out-of-window values trigger resynchronisation with AUTS.

**B26. What changed from EPS-AKA to 5G-AKA, and why?**
> * **SUCI** instead of the IMSI.
> * RES\*/XRES\* are bound to the serving-network name.
> * The serving network gets only **HXRES\***, and the **home AUSF verifies RES\* itself**.
> * The SUPI and K_SEAF are released **only after success**.
> * **Why:** home control. Previously a dishonest visited network could claim authentication (billing fraud), and keys could be reused across networks.

**B27. Explain the AUTS linkability attack.**
> 1. Replay a captured (RAND, AUTN) of the target to all phones.
> 2. The target answers **sync failure** (MAC valid, SQN stale); others answer **MAC failure**. That identifies the target.
> 3. Additionally, AUTS masks the SQN with AK\* = f5\*(K, RAND). Two AUTS values for the same RAND XOR to SQN₁ ⊕ SQN₂, which leaks the user's activity.

**B28. Why can't 5G SUCI use symmetric encryption, and why a fresh ephemeral key?**
> * **Not symmetric:** to choose the symmetric key the network must know who you are, which is circular. One home public key serves all subscribers.
> * **Fresh ephemeral ECDH key:** makes every SUCI different, so they are **unlinkable**.
> * Also: KDF into separate encryption and MAC keys, and encrypt-then-MAC.

**B29. What still leaks in a SUCI?**
> * MCC/MNC (home operator), SUPI type, routing indicator and HNPKI.
> * Foreign SUCIs stand out when roaming. The null scheme sends the MSIN in clear.
> * The attacker can also downgrade to LTE, or capture the SUCI/GUTI and ask the operator.

**B30. Why was "C2 − C1 odd" strong evidence of an IMSI catcher in Oslo?**
> * The reselection offset is configured in **2 dB steps**, so for a legitimate cell C2 − C1 is always even.
> * An odd difference means the parameters weren't set by a standard network configuration. Cell 32478 at Myntgata also showed a unique single-cell LAC and abnormally high C2.

**B31. (Essay) Why does Signal's PCS need the attacker to be passive?**
> An active attacker holding a stolen state can substitute its own ratchet public keys, so the "fresh" DH secrets are shared with the attacker and the conversation never heals.

**B32. (Essay) What do Safety Numbers protect against, and what not?**
> * **Protect:** a MitM at session setup. They are a fingerprint of the two identity keys, so an interceptor presenting different keys makes the numbers differ.
> * **Don't protect:** an attacker already inside a session after compromise (no ratchet keys in the number), or users who never compare.

**B33. (Essay) Why is key erasure the Achilles heel of FS/PCS?**
> * FS and PCS assume old keys are deleted, but deletion depends on the OS, storage, backups and logs, which the protocol can't control.
> * The libsignal bug *stored* an unconfirmed state containing the private signed prekey, which broke FS after a later compromise.

**B34. (Essay) Why does PQXDH not make recovery post-quantum?**
> * PQXDH adds Kyber only to the **handshake**.
> * After it, the only new secrets are X25519 DH outputs, which a quantum attacker computes from the public ratchet keys. The ratchet keeps moving but not away from the attacker.
> * SPQR / the hybrid Triple Ratchet address this.

**B35. (Essay) Why does OSNMA use TESLA instead of signatures?**
> * The budget is only 40 bits per 2 s page = 600 bits per 30 s sub-frame. One ECDSA P-256 signature is 512 bits.
> * TESLA uses cheap truncated MACs with **delayed key disclosure**. Only the chain root is signed.
> * A one-way key chain tolerates loss on a broadcast channel without a return channel.

**B36. (Essay) Why is a lagging clock dangerous but a leading clock only an availability problem?**
> * **Lagging:** the receiver thinks a key is still secret after it has been published, so it accepts tags forged with the disclosed key. **Security failure.**
> * **Leading:** it thinks a secret key is already public, so it rejects genuine data. **Availability failure.**

**B37. (Essay) Why didn't the stricter B = 15 s receiver resist a 2-day replay?**
> * The check |t_LRT − t_GST| < B tests **consistency** between the local time and the time read from the signal, not **correctness**.
> * The attacker moved both (NTP manipulation plus signal replay), so the window moved with the attack.
> * Provenance of the time reference matters, not tolerance.

---

## C. Part II practice: known protocols

### C1. SAE (MP-SAE in MODP, Lab S9 Fig. 5)

**(a) Draw the protocol and prove correctness.** See §7.3–7.4.
> g^sb·tb = g^(rb+mb)·g^(−mb) = g^rb, so ka = (g^rb)^ra = g^(ra·rb) = kb.

**(b) Design FSMs for both roles (they are symmetric, so one FSM per role with initiator and responder entry points), including retransmission.**

```mermaid
stateDiagram-v2
  direction TB
  [*] --> NOTHING
  NOTHING --> COMMITTED: start / choose r,m, s=r+m, t=g^-m, erase m, send commit, k=0, start T
  NOTHING --> CONFIRMED: commit [valid] / choose r,m, send commit, compute k, send confirm, start T
  COMMITTED --> CONFIRMED: commit [valid ∧ not own] / compute k, send confirm, k=0, start T
  COMMITTED --> COMMITTED: timeout [k≤3] / resend commit, k++
  COMMITTED --> COMMITTED: bad / unexpected / drop
  COMMITTED --> FAIL: commit [invalid or equal to own] or timeout [k>3]
  CONFIRMED --> ACCEPTED: confirm [v = expected] / output PMK
  CONFIRMED --> CONFIRMED: timeout [k≤3] / resend confirm, k++
  CONFIRMED --> CONFIRMED: commit [duplicate of peer's] / resend confirm
  CONFIRMED --> FAIL: confirm [wrong] or timeout [k>3]
  ACCEPTED --> ACCEPTED: confirm [duplicate] / resend own confirm (no new key)
```

**(c) What "Check" must verify for a commit, and why.**
> * **The checks:**
>   * 1 < s < q;
>   * 1 < t < p − 1 and t^q ≡ 1 (MODP), or for EC: the point is on the curve and ≠ O;
>   * the commit is not identical to your own (reflection);
>   * the peer's MAC/ID is expected.
> * **Why:** missing checks allow small-subgroup / invalid-curve confinement (leaking r mod small orders, then the password) and reflection.

**(d) Is the lab's confirm computation sound?**
> * **The flaw:** both confirms use the order (sa, ta, sb, tb), so **va = vb**. An attacker impersonating B can send any commit, receive c3 and **reflect it as c4**, and A wrongly accepts.
> * **The fix:** asymmetric confirms (each side's own commit first) or a role identifier or send-confirm counter in the prf.

**(e) What happens if mask m is not erased and later leaks?**
> r = s − m (s is public). Then k = (g^s̃b·t̃b)^r, so the session key and PMK are revealed. FS for that session is lost.

**(f) Where does SAE sit in WPA3 association, and what follows it?**
> * Stage 2, in the 802.11 Authentication frames (replacing Open System).
> * Its output PMK goes into the unchanged 4-way handshake (stage 4).

### C2. Lab challenge–response (Lab S7 Fig. 1)

**(a) After m4, what may A assert? After m5, what may B assert? Why?** See §4.2.
> * **After m4, A may assert:** B is alive and holds K. The tag shows a holder of K made it; the echo of the fresh r1 shows it was made after m3, in this run.
> * **After m5, B may assert:** the symmetric statement about A, via r2.

**(b) Propose a better m6.**
> ⟨6, B, A, [ ]⟩_sk (key confirmation under sk). The key never crosses the channel, and the confirmation is bound to the key.

**(c) Draw initiator and responder FSMs with timeouts and retries.**
> Same pattern as the 4WHS authenticator. Each "send and wait" state has a timer, a retry counter and a FAIL on k > N. Drop unexpected or invalid frames; a duplicate of the previous message triggers a resend of the cached reply.

**(d) The lab uses 32-bit r1 and r2. Analyse.**
> * Birthday repetition after ~2¹⁶ runs, which allows replay of old m4/m5 matched to a repeated challenge.
> * Use ≥ 128 bits.

**(e) Forward secrecy?**
> **None.** K plus the transcript reveal r1 and r2, hence sk. Add an ephemeral DH exchange inside the AEAD messages.

### C3. 4G/5G AKA

**(a) Draw 5G-AKA and explain why HXRES\* is given to the SEAF instead of XRES\*.**
> The SEAF can **reject a wrong RES\* locally** but can't **fake success**, because it doesn't know XRES\*. The **home AUSF makes the final decision**.

**(b) Why are AUTS's f1\*/f5\* different from f1/f5?**
> So that an AUTS can **never be replayed as an AUTN** (domain separation).

**(c) 4G: what is integrity-protected and what isn't? What attack follows?**
> * NAS and RRC signalling: encrypted and integrity-protected.
> * User plane: **encrypted only**. That enables **ALTER**: bit-flipping encrypted DNS to redirect traffic.
> * 5G adds optional UP integrity.

### C4. SUCI ECIES

**(a) List the UE steps and the SIDF steps.** See §11.4.

**(b) What does the serving network learn?**
> MCC/MNC, routing information, and only after successful authentication the SUPI.

**(c) Which attacks remain?**
> * downgrade to LTE (IMSI on request);
> * null scheme;
> * AKA linkability ("SUCI catchers");
> * asking the operator for the SUPI behind a captured SUCI/GUTI;
> * RF fingerprinting.

---

## D. Part III practice: "new variation" problems

### D1. Unauthenticated DH pairing (based on TTM4137 2020, Bluetooth-like)
Protocol Π:
1. A → B: A, B, Pk1
2. B → A: B, A, Pk2
3. Both compute K = d(Sk, Pk_peer).
4. A → B: a = h(A, B, K_A)
5. B → A: b = h(B, A, K_B)

**Q: Which values change per run? What is "Verify a"? Which goals are sought? Find a MitM and fix it manually.**
> * **Changing values:** Pk1 and Pk2 (fresh DH pairs), hence K, a and b. The identities A and B are constant.
> * **Verify a:** B checks ã =? h(A, B, d(Sk2, P̃k1)).
> * **Goals:** a shared fresh key (with forward secrecy from ephemeral DH) and key confirmation. Mutual authentication is *intended* but not achieved.
> * **MitM:**
>   1. Malice replaces Pk1 with Pk_M toward B, and Pk2 with Pk_M′ toward A.
>   2. She shares K_AM with A and K_MB with B.
>   3. She computes a and b correctly for each side, because the confirms only prove knowledge of a key Malice also knows.
> * **Fix (manual, the user has physical control):**
>   * **numeric comparison:** both devices display a short hash, e.g. 6 digits of h(Pk1, Pk2, nonces), and the user confirms they match; or
>   * **passkey entry:** type the same random code into both, then bind it into the confirm values (commit to nonces before revealing).
>   * Mark the check after message 2.

### D2. WPA3-like protocol with broken randomness (TTM4137 2019)
Commit: sA = rA + mA, EA = −mA·P, where P = f(PWD).

**(a) Show both compute the same K.**
> rA·(sB·P + EB) = rA·rB·P = rB·(sA·P + EA).

**(b) If ECDLP is easy and the password is common, can the adversary get K?**
> **Yes, by an offline dictionary attack.** For each candidate password:
> 1. Compute P′ = f(pw′).
> 2. Solve the DLP EA = −m′·P′ to get m′. Then r′ = sA − m′.
> 3. Compute K′ = r′·(sB·P′ + EB) and test it against the confirm cA.
> 4. A match reveals the password and K.
>
> **Lesson:** SAE's resistance relies on DLP/CDH hardness.

**(c) mA = mB = VAL (constant, known) due to a broken PRNG.**
> 1. From the public sA and sB: rA = sA − VAL and rB = sB − VAL.
> 2. From EA = −VAL·P: **P = −VAL⁻¹·EA mod q**. The password element is revealed.
> 3. Then K = rA·rB·P. **The session key is fully broken.**
> 4. With P known, an offline dictionary attack on PWD is trivial (hash candidates to P).
>
> The masks/ephemerals are **the** security. Randomness failure equals total failure (and kills FS).

### D3. 4-way handshake with a constant ANonce (and/or SNonce)
> * **Constant ANonce:** freshness and key uniqueness rest on SNonce alone. If the supplicant chooses fresh SNonces, the PTKs still differ. But the AP can no longer distinguish a **replayed old M2** from a fresh one *in terms of nonce*; only the replay counter or state protects it.
> * **Both constant:** the **same PTK every session**. Recorded handshake messages and data frames from earlier sessions replay into new ones, and CCMP PN restarting at 0 under the same TK means **keystream reuse** (as with KRACK) across sessions.
> * The offline dictionary attack is unchanged.

### D4. "Fix WPA2 offline cracking by encrypting M2's MIC under the PMK"
> **Doesn't help.** A guess gives PMK′, which lets the attacker decrypt and then test the MIC. Any value deterministically derived from the password plus public data is a test oracle. Only an **ephemeral DH/PAKE** removes the oracle.

### D5. SUCI with deterministic encryption (no ephemeral key): SUCI = AES_K_HN(MSIN)
> * The same MSIN always gives the same SUCI, so it is a **permanent pseudonym**. That allows tracking and linking, and an IMSI catcher learns a stable identifier (privacy is lost even without decrypting).
> * A shared symmetric K_HN in every SIM means one extracted SIM key decrypts everyone.
> * **Fix:** randomised public-key encryption (ECIES with a fresh ephemeral key per SUCI).

### D6. EPS-AKA implementation errors (TTM4137 2021)
**(a) f2 = f3 = f4 = f5.**
> RES = CK = IK = AK. **RES is sent in clear**, so the encryption and integrity keys are revealed and confidentiality and integrity are broken. AK is revealed, so SQN is unmasked (privacy and tracking).

**(b) RAND constant = r.**
> * **Subscriber impersonation is possible.** XRES = f2(K, r) is always the same, so an attacker who once observed RES (sent in clear) replays it and is accepted. The network's challenge is no longer fresh.
> * The UE still checks SQN, so the network side stays authentic.

**(c) Keys with RAND constant.**
> * CK and IK are **always the same**.
> * K_ASME = KDF(CK, IK, SNid, SQN ⊕ AK) still changes **as long as SQN changes**.

**(d) SQN also constant.**
> * The USIM sees a non-fresh SQN and rejects AUTN (sync failure), so authentication fails. That is DoS.
> * If a broken UE accepted anyway, K_ASME would be constant: no key freshness, and replay of the whole session is possible.

### D7. Challenge–response where both directions use the same message format: ⟨[r]⟩_K and response ⟨[r]⟩_K
> * **Reflection:** Malice starts a parallel session with A, sending A's own challenge back. A answers it, giving Malice the response to A's original challenge. Malice "authenticates" without K.
> * **Fix:** include sender and receiver identities and a message number or direction bit inside the authenticated data, as the lab's (3, A, B) / (4, B, A) does.

### D8. OSNMA variant: a receiver propagates GST internally after a single unauthenticated NTP sync
> * The initial offset Δ is inherited forever (no independent comparison).
> * An attacker who delays NTP once by > T_L makes all later disclosed keys appear secret, so forged or replayed data is accepted. The attacker can only place the victim **in the past** and needs proximity and power.
> * **Fixes:** NTS (authenticated time), refuse backward corrections, cross-check independent sources, slow mode, and never present an unverifiable fix as authenticated.

### D9. Double Ratchet variant: no DH ratchet, only the symmetric chain
> * **Forward secrecy is kept** (one-way KDF plus deletion).
> * **Post-compromise security is lost.** A thief of the current chain key follows all future messages forever, because no fresh secret ever enters. This is like a session protocol (TLS key update).

### D10. Dragonfly with a public h (not derived from the password)
> * h is the only password-dependent value. If it is public, the protocol is **unauthenticated DH** with confirms: any MitM runs separate exchanges with each side and computes valid confirms.
> * Authentication must bind the password into the group element or the key.

---

## E. Selected older TTM4137 problems (still relevant)

### E1. (2015) Pen-test: WPA2-Enterprise with PEAP, personal passwords. How to get a password?
> 1. Set up an **evil-twin AP with a rogue RADIUS server** (same SSID, stronger signal), and deauthenticate clients to push them over.
> 2. Clients that **don't validate the server certificate** complete PEAP's TLS tunnel to you and run the inner MSCHAPv2 challenge–response.
> 3. Capture the challenge/response and **crack it offline** (dictionary).
>
> **Then eavesdrop on others (as an insider)?** Group-key abuse: with the **GTK**, inject forged broadcast/ARP frames ("Hole196") to redirect other clients' traffic through you (ARP spoofing). Or run a rogue AP.
>
> **Recommendations:**
> * Enforce **server certificate validation** (pinned CA and server name).
> * Prefer **EAP-TLS** (client certificates, no password to crack).
> * Strong passwords; PMF.
> * Client isolation and dynamic ARP inspection on the AP.
> * Monitoring for rogue APs.

### E2. (2018) EAP-MD5 in a student network: four attacks.
> 1. **Dictionary/brute force:** the challenge and MD5(id ‖ pw ‖ challenge) travel in clear, so an eavesdropper tests passwords **offline**. Insecure.
> 2. **Replay:** a fresh random challenge per run makes a replayed response fail, **if** the server's challenges are unpredictable. Secure under that assumption.
> 3. **Modification:** EAP-MD5 has no integrity of the surrounding messages, and the success/failure message is unauthenticated, so a forged "Success" is possible. Insecure.
> 4. **MitM:** **no server authentication**, so a rogue AP/RADIUS can relay or accept anything. Also no key derivation, hence no link encryption. Insecure.
>
> **Other issue:** the identity is sent in clear (privacy).
>
> **Improvement:** EAP-TLS or PEAP/TTLS with server certificate validation, which derives keys (MSK → PMK) for WPA2/3 encryption.

### E3. (2016) RSN IE tampering: how and when is it detected?
> * The RSN IE in beacons and association frames is unprotected, so an attacker could strip strong ciphers (downgrade).
> * In the 4-way handshake **M2 carries the STA's RSN IE** and **M3 carries the AP's RSN IE**, both **under the MIC**.
> * Each side compares them with what it saw earlier (beacon/probe response, association request). On a mismatch it aborts. Detection therefore happens at M2 (by the AP) and M3 (by the STA).

### E4. (2016) Unicast vs broadcast security properties in RSN with 802.1X
> * **Unicast:** the TK is pairwise (only the STA and AP know it), so origin authentication between the two holds.
> * **Group traffic:** the GTK is shared by all associated STAs, so any **insider** can forge group frames that appear to come from the AP. There is no source authentication among group members.

### E5. (2014) Nonce: definition and four generation mechanisms
> * **Definition:** a "number used once" in a given context or key.
> * **Mechanisms:**
>   1. a random value (TRNG/CSPRNG, large enough to make collisions negligible);
>   2. a counter or sequence number (persistent);
>   3. a timestamp (needs synchronised clocks);
>   4. a combination (random prefix ‖ counter), or a hash of state.

### E6. (2017/2022) 4WHS vs SAE security properties
> Compare these in a table (§7.7): offline dictionary resistance, forward secrecy, insider protection, mutual authentication (both have it, given the password), DoS (unprotected M1 vs commit flooding with anti-clogging), and implementation attacks (KRACK vs Dragonblood).

### E7. (2022/2021) Consequences if an attacker gets the PMK; the MIC
> * **PMK:** derive every PTK from captured handshakes, so decrypt and forge all unicast traffic (past and future, since there is no FS). Also impersonate the AP or the STA (pass both MIC checks). With a WPA2-Personal PSK this applies to all users.
> * **"Gets the MIC":** a MIC is public anyway (it's in M2). Its value is as a **password-guess test oracle** for an offline dictionary attack. It doesn't reveal the key directly.

### E8. (2017) "Never send the IMSI in clear" scheme with signatures
> * Signatures (UF-CMA) **do not provide confidentiality**. A signature may reveal or allow verification of a guessed message (IMSI ‖ RAND1 ‖ RAND2 if the randoms leak or are low-entropy).
> * The UE's signature under its **long-term pkUE** is a **static identifier**: anyone holding the list of public keys can test which key verifies, so sessions are linkable and identifiable.
> * **Lesson:** privacy needs randomised encryption of everything that identifies you, like SUCI.

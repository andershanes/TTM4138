# Attack content per v7 page: (topic, CAN list, CANNOT list)
# each item: (name, short why/how)
P = {}
P[1] = ("Radio & MAC layer", [
 ("Eavesdrop / record", "radio crosses walls; directional antenna extends range; passive ⇒ undetectable"),
 ("Jamming", "raise noise ⇒ SINR too low. Crypto can't help (availability). Fix: locate source, FHSS/DSSS only vs narrow noise"),
 ("Spoof MAC address", "48-bit addresses + CRC-32 FCS are unkeyed ⇒ anyone can send as anyone"),
 ("Forge ACK / RTS / CTS", "control frames unauthenticated ⇒ an ACK proves nothing about acceptance"),
 ("Deauth / disassoc flood", "management frames unprotected without PMF ⇒ forced disconnect (DoS, recapture handshake)"),
 ("Track / link users", "random MAC still linked by probe IEs, SSID list, seq. numbers, timing, RSSI"),
 ("Locate transmitter", "RSSI / direction finding on any emission"),
], [
 ("Read CCMP/GCMP data", "no TK ⇒ AES keeps payload secret"),
 ("Modify protected frame", "MIC/tag fails ⇒ dropped"),
 ("Forge deauth with PMF", "needs pairwise key / IGTK"),
 ("Get secrecy from DSSS/FHSS (defender)", "spreading codes / hop patterns public ⇒ no secrecy"),
])
P[2] = ("IFF, challenge–response, Schnorr", [
 ("Relay (mafia fraud)", "forward fresh x to a real P and return y in real time ⇒ passes. Crypto can't measure distance. Fix: distance bounding / timing"),
 ("Preplay", "challenge predictable ⇒ ask P in advance, answer V later. Fix: unpredictable x"),
 ("Replay", "x repeats (short / constant) ⇒ stored y valid. Fix: long fresh x, birthday 2^(n/2)"),
 ("Reflection", "same K both ways, no roles ⇒ send V's own challenge back to V. Fix: MAC over roles/direction"),
 ("Copy static codes", "no challenge ⇒ record & resend"),
 ("Schnorr: reused r", "two answers z, z' for one C ⇒ w = (z−z')/(b−b') mod q"),
 ("Schnorr: predictable b", "pick z first, set C = g^z / X^b ⇒ cheat without w"),
], [
 ("Answer fresh x without K", "PRF/MAC unforgeable"),
 ("Reuse old y for new x", "y bound to x"),
 ("Learn w from Schnorr runs", "zero knowledge: V can simulate transcripts"),
 ("Cheat with random b", "success only 1/q"),
 ("Offline-test a 128-bit random K", "2^128 guesses"),
])
P[3] = ("Randomness, AEAD, Ascon, WEP", [
 ("WEP IV reuse", "24-bit IV repeats (~5000 frames) ⇒ same RC4 keystream ⇒ C1⊕C2 = P1⊕P2"),
 ("WEP bit-flip", "CRC-32 linear + unkeyed ⇒ flip bits, fix CRC, still accepted"),
 ("WEP key recovery (FMS)", "IV ‖ K related keys ⇒ recover K"),
 ("AEAD nonce reuse", "same (K, N) ⇒ keystream reuse ⇒ P1⊕P2 leaks; guarantees lost. Fix: counter / unique N per key"),
 ("Replay intact AEAD frame", "tag still valid — AEAD has no freshness. Fix: counter in AD + receiver window"),
 ("Guess weak randomness", "PRNG state / timestamp predictable ⇒ guess keys, preplay challenges"),
 ("Traffic analysis", "lengths, timing, AD visible"),
], [
 ("Change C or AD undetected", "128-bit tag ⇒ 2^-128 per try"),
 ("Read P without K", "AEAD confidentiality"),
 ("Recover K from ciphertexts", "Ascon assumed secure"),
 ("Learn M from one-time-pad C", "perfect secrecy (but bits can be flipped!)"),
])
P[4] = ("WLAN access, 802.1X, WPA2/3", [
 ("Offline dictionary (WPA2-PSK)", "record M1+M2 (or PMKID) ⇒ guess pw ⇒ PMK ⇒ PTK ⇒ check MIC. Fix: SAE / long random PSK"),
 ("Insider decrypts (WPA2-PSK)", "knows PSK, sees public nonces + MACs ⇒ every PTK"),
 ("Evil twin", "Personal: anyone with the PSK can be the AP. Enterprise: client not checking server cert ⇒ credentials stolen (PEAP)"),
 ("Deauth ⇒ DoS / capture", "no PMF (WPA2 optional)"),
 ("Downgrade WPA3 transition mode", "fake WPA2-only AP, same password ⇒ offline attack"),
 ("Jamming", "always possible"),
], [
 ("Offline guess vs SAE", "testing a guess needs CDH"),
 ("Decrypt past WPA3 after pw leak", "FS: ephemeral SAE secrets erased"),
 ("WPA3 insider reads others", "each peer has own SAE PMK"),
 ("Enterprise: get other user's PMK", "MSK per EAP run, per user"),
 ("Forged deauth with PMF", "management MIC"),
 ("Read MSK on AP–server link", "RADIUS shared secret / TLS"),
])
P[5] = ("4G EPS-AKA & 5G-AKA", [
 ("IMSI catcher (4G)", "Identity Request before AKA ⇒ IMSI in clear"),
 ("Downgrade to 2G", "GSM one-way auth ⇒ false BS = full MitM"),
 ("aLTEr (4G)", "user plane encrypted but no integrity ⇒ flip DNS bits ⇒ redirect"),
 ("Link user by AKA errors", "MAC failure ≠ sync failure ⇒ replay old (R, AUTN) to test 'is it you?' (5G too)"),
 ("Roaming fraud (4G)", "visited net gets XRES + K_ASME ⇒ can claim auth. 5G fix: AUSF decides"),
 ("DoS", "unprotected pre-auth messages (attach/TAU reject)"),
], [
 ("Replay old (R, AUTN)", "SQN not fresh ⇒ USIM rejects (AUTS)"),
 ("Fake network auth", "MAC = f1(K,…) needs K"),
 ("Forge RES / RES*", "f2 needs K"),
 ("5G: SEAF fakes success", "AUSF checks RES*, releases K_SEAF + SUPI after"),
 ("Learn K, CK, IK", "never sent"),
 ("Use 5G vector in other net", "RES*, keys bound to SN name"),
])
P[6] = ("SUCI, privacy, false cells", [
 ("Identity request (LTE / NSA)", "IMSI still exposed in 4G paths"),
 ("Downgrade to 4G/2G", "refusing fallback costs coverage"),
 ("Null scheme", "SUCI = SUPI in clear"),
 ("Track via GUTI / paging", "GUTI not refreshed, paging occasions"),
 ("Replay recorded SUCI", "+ AKA error responses ⇒ linkability"),
 ("Fake SUCIs", "anyone can encrypt to PK_HN ⇒ SIDF load (DoS)"),
 ("Operator visible", "MCC/MNC, routing ID in clear"),
], [
 ("SUCI → SUPI", "needs SK_HN (ECIES)"),
 ("Link two SUCIs", "fresh ephemeral d each time"),
 ("Modify SUCI undetected", "64-bit MAC checked before decrypt"),
 ("Act as subscriber", "needs K, not just SUPI"),
 ("5G SA false cell MitM", "can't complete AKA (no K)"),
])
P[7] = ("Raw MAC ping-pong (S6)", [
 ("Spoof aI / aR", "MAC addresses unauthenticated"),
 ("Inject next number", "counter n0+2k predictable ⇒ forge reply"),
 ("Replay old frames", "plaintext version: same bytes accepted"),
 ("Eavesdrop", "no encryption"),
 ("Drop / delay / jam", "retries until N ⇒ abort (DoS)"),
], [
 ("Forge frame (with Ascon AEAD)", "no K ⇒ no valid tag"),
 ("Change number/IDs in AD", "tag fails"),
 ("Replay old AEAD frame", "expected-number check ⇒ DUP/drop"),
 ("Read payload (AEAD)", "encrypted"),
])
P[8] = ("Challenge–response, six messages (S7)", [
 ("Replay m1, m2", "optional steps carry no fresh challenge"),
 ("Real-time relay", "auth passes; no distance proof"),
 ("Repeated r1", "short 32-bit r1 repeats after ~2^16 runs ⇒ old m4 (+ old r2) and old m6 replay ⇒ A accepts without live B"),
 ("Later K leak", "recompute every recorded sk = h(K, A, B, r1, s2): no FS"),
 ("Drop m6 / m5", "retries, B lingers ⇒ DoS"),
], [
 ("Answer fresh r1 without K", "m4 tag under K"),
 ("Reflection", "type + ID order (A, B) in AD"),
 ("Learn sk", "sent encrypted [sk]K"),
 ("Make B accept old m5", "r2 fresh per run"),
])
P[9] = ("Lab four-way handshake (S8, Fig. 2)", [
 ("Offline dictionary", "PMK from weak pw: m1+m2 give nA, nS, IDs, tag ⇒ test each guess"),
 ("Alter m1", "no tag ⇒ change nA ⇒ run fails (DoS); 'Ascon' never re-sent under tag ⇒ suite change undetected"),
 ("Insider with PMK", "nonces public ⇒ computes any KS ⇒ can impersonate S or A"),
 ("Drop m2 / m4", "stall, retries exhausted, inconsistent end"),
 ("Replay old m2", "only if A reuses nA"),
], [
 ("Forge m2–m4", "tag needs KS = prf(PMK, …)"),
 ("Replay old m3", "nA mismatch / different KS"),
 ("Change nS in m2", "KA ≠ KS ⇒ tag fails"),
 ("Chosen-message attack", "tagged bytes are sender's own values"),
 ("PMK from transcript", "prf one-way, 128-bit random PMK"),
])
P[10] = ("WPA2 EAPOL-Key & KRACK", [
 ("KRACK", "block M4 ⇒ AP resends M3 ⇒ client reinstalls PTK, resets PN ⇒ keystream reuse ⇒ decrypt / replay. Fix: install once"),
 ("Offline dictionary", "M1+M2 MIC (or PMKID) test PSK guesses"),
 ("Insider decrypts", "PSK + public nonces ⇒ PTK"),
 ("Forge M1", "no MIC ⇒ DoS, wasted state"),
 ("Insider forges group frames", "everyone holds GTK"),
 ("Deauth ⇒ new handshake", "no PMF"),
], [
 ("Forge M2–M4", "MIC needs KCK"),
 ("Replay old M3", "replay counter j"),
 ("Downgrade suite", "RSN IE repeated under MIC (M2, M3)"),
 ("PMK from strong random PSK", "2^128"),
 ("KRACK on patched client", "installs once"),
])
P[11] = ("SAE commit / confirm (S9)", [
 ("Online guessing", "1 guess per run ⇒ rate-limit"),
 ("Dragonblood side channel", "timing / cache in old hunting-and-pecking ⇒ partition pw offline. Fix: H2E, constant time"),
 ("Transition-mode downgrade", "WPA2-PSK fallback, same pw"),
 ("Group downgrade", "force weaker group"),
 ("Commit flooding", "CPU-heavy ⇒ DoS. Fix: anti-clogging token"),
 ("Invalid point (no checks)", "leaks r mod small order"),
], [
 ("Offline dictionary", "test needs CDH"),
 ("Past PMKs after pw leak", "FS: r erased"),
 ("r from s = r + m", "m random ⇒ perfect hiding"),
 ("MitM without pw", "confirm fails"),
 ("Replay old commit/confirm", "fresh r, m each run"),
])
P[12] = ("SAE state machines & validation", [
 ("Drop c4 / c3", "retries ⇒ abort (DoS)"),
 ("Garbage frames", "livelock only if bad input extends timer"),
 ("Reflect own c1", "if no self-check"),
 ("Invalid / low-order point", "if curve + subgroup not checked"),
 ("Identity O or s = 0", "trivial key if not rejected"),
], [
 ("Accept wrong c4", "mismatch ⇒ Fail"),
 ("Fresh randomness by repeated c2", "cached c3 resent"),
 ("Small subgroup (checked)", "prime order q, [q]P = O"),
 ("Double acceptance in linger", "cached c4, accept once"),
])
P[13] = ("Diffie–Hellman (Part I / III)", [
 ("MitM (unauthenticated DH)", "two separate keys with Malice. Fix: authenticate shares / confirm"),
 ("Small subgroup / identity", "key in tiny set. Fix: 1 < y < p−1, y^q = 1"),
 ("Pohlig–Hellman", "smooth group order ⇒ split DLP. Fix: safe prime"),
 ("Static DH leak", "recorded share + later secret ⇒ key"),
 ("Reused exponent", "links runs, no FS"),
], [
 ("Passive computes g^xy", "CDH"),
 ("x from g^x", "DLP, large prime q"),
 ("Tell g^xy from random", "DDH"),
 ("Past keys after erasure", "FS"),
])
P[14] = ("2025 Fig. 1: M1–M4 failures", [
 ("Drop m2", "Q9 rules ⇒ S stuck, A Fail (deadlock)"),
 ("Drop m4", "A Fail, S Success (inconsistent)"),
 ("Duplicate m3", "reinstall if unguarded ⇒ KRACK"),
 ("Change nA in m1", "keys differ ⇒ fail (DoS)"),
 ("Flood bad frames", "exhaust retries if bad input resets W"),
], [
 ("Accept modified m2–m4", "tag"),
 ("Install twice", "installed flag"),
 ("Stale m3 from old run", "nA check"),
])
P[15] = ("2025 Q9–Q11: retries & integrity", [
 ("One forged frame ⇒ Fail", "Q9 rule 'bad MIC ⇒ Fail' gives trivial DoS"),
 ("Lose m2 ⇒ S waits forever", "no S timer (Q10)"),
 ("Forged m1 with chosen nA", "S derives other key ⇒ run fails (DoS)"),
 ("Weak password", "offline test on m2 tag remains"),
], [
 ("Chosen-message attack (Q11)", "tagged bytes = sender's own values under fresh key"),
 ("Tag on chosen data under fixed key", "key changes per run"),
 ("Forge m3 after changing m1", "needs K"),
])
P[16] = ("2025 Fig. 2: Dragonfly in MODP", [
 ("Impersonate without w (own)", "send t̃a = g^y, any s̃a ⇒ B: kb = (g^y)^rb = sb^y ⇒ Malice computes kb ⇒ valid m3 ⇒ B accepts, PMK known. B can't check t̃a = h^ra. Same vs A with t̃b = g^y. Fix: bind t to w (SAE-style masking)"),
 ("Reflection", "echo A's own pair if self-pair not rejected"),
 ("Small-subgroup element", "if u^q = 1 not checked"),
 ("Online guessing", "1 guess per run"),
], [
 ("Offline test from recording (Q17)", "testing h' needs DDH / DLP"),
 ("Modify m1 / m2 undetected (Q15)", "m3 / m4 fail"),
 ("Passive learns k = h^(ra rb)", "CDH"),
])
P[17] = ("Fig. 2 in EC (own version)", [
 ("Impersonate without w (own, toy-verified)", "send T̃a = [y]G ⇒ Kb = [rb y]G = [y]Sb ⇒ Malice computes Kb ⇒ valid m3, knows PMK (same vs A). Toy y² = x³+2x+2 mod 17, y = 4: both get (5,1)"),
 ("Invalid-curve point", "if on-curve check missing ⇒ leak r"),
 ("Reflection", "own pair echoed"),
 ("Online guessing", "1 per run"),
], [
 ("Offline guess test", "DDH on the curve"),
 ("Change S_a alone undetected", "m3 fails"),
 ("Passive computes K", "ECDH (CDH)"),
 ("K = O trick", "reject neutral point"),
])
P[18] = ("WPA3 end to end (SAE + four-way)", [
 ("Dragonblood", "old H&P side channels, transition + group downgrade"),
 ("Online guessing", "rate-limited"),
 ("Insider evil twin", "anyone with the pw can run SAE as AP"),
 ("Spoof beacons", "unauthenticated (unless BIGTK)"),
 ("Commit flood, jamming", "DoS"),
], [
 ("Offline dictionary", "SAE"),
 ("Decrypt past sessions", "FS"),
 ("Insider passive decrypt", "per-peer PMK"),
 ("Forged deauth", "PMF required"),
 ("Replay old M3 / KRACK", "counter j, install once"),
])
P[19] = ("Double Ratchet (Oset)", [
 ("Read future after state theft", "CK goes forward until the next DH ratchet"),
 ("Active attacker with stolen state", "substitutes ratchet keys ⇒ no PCS"),
 ("Spyware on endpoint", "reads plaintext, defeats erasure"),
 ("MitM at setup", "if Safety Numbers not compared"),
 ("Metadata", "addresses, timing, sizes"),
 ("2026 FS attacks", "unset CK (spec), unconfirmed session, modified PQXDH replay — need no OPK"),
], [
 ("Read past after theft", "FS: KDF one-way, keys erased"),
 ("Keep reading after passive round trip", "PCS"),
 ("Quantum harvest vs PQXDH", "Kyber in initial secret"),
 ("Undetected MitM", "compared Safety Numbers differ"),
])
P[20] = ("Galileo OSNMA (Shouaib)", [
 ("Replay / meaconing", "tags still verify; only the clock check catches it"),
 ("Slow down receiver clock", "NTP / host / vendor command + disclosed keys ⇒ forged data accepted"),
 ("Ranging manipulation", "delay pseudoranges, data untouched"),
 ("Jamming", "availability"),
 ("Bad initialisation", "offset Δ persists forever"),
 ("One captured key ⇒ all sats", "shared chain ⇒ any position"),
], [
 ("Tag while key secret", "MAC unforgeable"),
 ("Predict future keys", "K_i = H(K_i+1) one-way"),
 ("Fake root key", "ECDSA + Merkle root"),
 ("Move tag to other sat / subframe", "PRN_D, PRN_A, GST_sf in MAC"),
 ("Place victim in the future", "keys not yet disclosed"),
])

# ---------- additions: more attacks, assumptions, exam line ----------
XC = {  # extra CAN
 1: [("Rogue AP / evil twin", "copy SSID + BSSID, stronger signal ⇒ clients roam to it")],
 2: [("Guess short responses", "n-bit y guessed with prob 2^-n per try")],
 3: [("RC4 desync on loss", "continuous stream breaks on lost frames ⇒ needs per-frame key (lab S3)"),
     ("Nonce counter rollback", "reboot resets counter under same key ⇒ nonce reuse")],
 4: [("Online guessing (WPA2)", "try passwords live, unlimited unless AP rate-limits"),
     ("Captive portal / open net", "no link encryption ⇒ sniff, inject")],
 5: [("Track via paging / TMSI", "TMSI rarely changed ⇒ link location updates"),
     ("Compromised serving network", "4G: sees CK/IK-derived keys of its users")],
 6: [("Old 2G/3G reselection", "false cell with high C2 ⇒ phone camps on it")],
 7: [("Fake ACK / suppress", "receiver ACK unkeyed ⇒ sender believes delivery")],
 8: [("Offline K test if K weak", "m3/m4 tags verify a guess; lab K is random 128 bit ⇒ no")],
 9: [("Forge ACK", "FCS unkeyed ⇒ sender thinks m2 arrived"),
      ("Reorder / delay", "no replay counter in Fig. 2 ⇒ only nonce checks protect")],
 10: [("PMKID capture", "AP sends PMKID in M1 ⇒ offline test without a client")],
 11: [("Reflection of commit", "own (s, T) echoed if not rejected ⇒ talk to yourself"),
       ("Small-subgroup (MODP)", "t with t^q ≠ 1 if unchecked")],
 12: [("Exhaust retries", "drop c2/c4 repeatedly ⇒ Fail")],
 13: [("Logjam-style downgrade", "force small export group ⇒ precomputed DLP")],
 14: [("Delay m3 past timeout", "A resends ⇒ duplicate handling must be right"),
       ("Spoof ACK", "MAC ACK proves nothing about protocol acceptance")],
 15: [("Replay m1", "S restarts / drops depending on rules ⇒ disruption"),
       ("Stall to inconsistency", "lose m4 ⇒ A Fail, S Success")],
 16: [("DoS by bad elements", "send invalid (s, t) ⇒ abort, B wastes exponentiations"),
       ("Exploit missing ID binding", "if IDs not in F, swap roles / reuse transcript")],
 17: [("Point at infinity / J = O", "if O accepted, keys predictable or encoding undefined"),
       ("DoS", "garbage points ⇒ validation work, abort")],
 18: [("Rogue AP before SAE", "probe/beacon spoof ⇒ steer to transition mode")],
 19: [("Retained keys", "backups / logs keep 'deleted' keys ⇒ FS lost"),
       ("Skipped-key cache abuse", "out-of-order storage ⇒ memory exhaustion, retained MKs")],
 20: [("Signal spoofing (no OSNMA check)", "receiver ignoring auth accepts any data"),
       ("Cross-auth gaps", "sats without OSNMA rely on others' tags")],
}
XN = {  # extra CANNOT
 1: [("Prove identity by RSSI", "vendor-specific, spoofable, no identity"), ("Stop passive listening", "radio is shared")],
 2: [("Prover forge w later", "soundness: two answers ⇒ extract w")],
 3: [("Forge tag by guessing", "2^-128"), ("Decrypt with known plaintext alone (AEAD)", "keystream per nonce")],
 4: [("Guess faster than 1 per run (SAE)", "each run fresh")],
 5: [("Read encrypted NAS after SMC", "K_NASenc")],
 6: [("Precompute SUCI table", "random d each time")],
 7: [("Forge with counter alone", "counter isn't authentication")],
 8: [("Decrypt [sk]K", "Ascon AEAD")],
 9: [("Make S accept own m2 as m3", "type field + different content")],
 10: [("Read data after correct install", "fresh PN per frame")],
 11: [("Precompute guesses", "fresh scalars per run")],
 12: [("Infinite loop by bad input", "bad input never extends W")],
 13: [("Brute force 256-bit q", "√q ≈ 2^128 steps")],
 14: [("Make S answer twice with new key", "cached m2/m4")],
 15: [("Make A accept after k > 3", "Fail is final")],
 16: [("Learn w from m3/m4", "F one-way, w only via h")],
 17: [("x(P+Q) = x(P)+x(Q) trick", "no such relation; use proper KDF")],
 18: [("Sniff PTK from M1–M4", "needs PMK from SAE")],
 19: [("Read messages via server", "end-to-end")],
 20: [("Undetected forgery with exact time", "clock right ⇒ forged tag rejected")],
}
ASSUME = {
 1: "attacker in radio range; no link keys yet",
 2: "K secret and random; fresh unpredictable x; roles in MAC",
 3: "unique nonce per key; good RNG; Ascon secure",
 4: "PMF on; WPA3-only; server cert checked",
 5: "USIM tamper-resistant; f1–f5 secure; SQN window",
 6: "PK_HN authentic on USIM; SUCI fresh each time",
 7: "Ascon K pre-shared; counters checked",
 8: "K exclusive to A, B; r1, r2 32-bit fresh",
 9: "PMK 128-bit random (else offline attack)",
 10: "patched install-once; PMF; strong PSK",
 11: "H2E, prime-order checks, r, m erased",
 12: "validate before multiply; cached replies",
 13: "prime-order group, validated shares",
 14: "Q9 constraints (a)–(f)",
 15: "secure PRF/tags, exact parsing",
 16: "no known log_g h; F one-way; checks on u",
 17: "prime order q, canonical encoding",
 18: "WPA3-only, PMF required, patched",
 19: "real erasure, fresh RNG, compared Safety Numbers",
 20: "receiver clock trustworthy within B ≤ TL",
}
EXAM = {
 1: "Radio = shared medium: anyone can listen, send or jam; crypto only protects content.",
 2: "Freshness comes from the challenge; it never proves distance.",
 3: "AEAD gives integrity + secrecy, not freshness: add a counter.",
 4: "WPA2-PSK: transcript verifies a guess; SAE: it doesn't.",
 5: "AKA = mutual auth via K + SQN; IMSI before AKA is the weak spot.",
 6: "SUCI hides SUPI; it doesn't authenticate or stop downgrade.",
 7: "A counter orders messages; only a tag proves origin.",
 8: "Fresh r1, r2 stop replay; relay still works.",
 9: "Tag proves PMK possession; m1 is unprotected.",
 10: "KRACK breaks the implementation state, not the crypto.",
 11: "One online guess per run; offline needs CDH.",
 12: "Validate first, then multiply; resend cached bytes.",
 13: "Bare DH = secrecy vs passive only; authenticate for MitM.",
 14: "Integrity ≠ delivery: loss needs timers.",
 15: "Attacker can change key input, not tagged content.",
 16: "Only t feeds k and B can't check t ⇒ impersonation (own).",
 17: "Same flaw in EC: T̃ = [y]G gives Malice Kb (own).",
 18: "SAE makes PMK; four-way confirms it and installs keys.",
 19: "FS protects the past, PCS heals the future, if passive.",
 20: "TESLA safety = arrival before disclosure ⇒ trust the clock.",
}
for n in P:
    t, c, no = P[n]
    P[n] = (t, c + XC.get(n, []), no + XN.get(n, []))

FIX = {
 1: ["PMF (802.11w)", "AEAD on all data", "MAC randomisation + IE hygiene", "detect / locate jammers"],
 2: ["long unpredictable x", "MAC over roles + direction", "timing / distance bounding vs relay", "Schnorr: fresh r, random b"],
 3: ["unique nonce (counter) per key", "counter in AD + replay window", "CSPRNG / TRNG seed", "never WEP / RC4"],
 4: ["WPA3-SAE only (no transition)", "PMF required", "check server cert + name (Enterprise)", "long random PSK if WPA2"],
 5: ["5G SA + SUCI", "UP integrity (5G)", "home control (AUSF)", "disable 2G"],
 6: ["no null scheme", "refresh GUTI often", "SA-only, no fallback", "uniform AKA error handling"],
 7: ["Ascon AEAD with IDs + number in AD", "expected-number check", "bounded retries"],
 8: ["longer challenges (≥ 64 bit)", "both IDs + type in AD", "fresh DH for FS"],
 9: ["random 128-bit PMK", "repeat suite under tag", "replay counter", "timers + duplicate replies"],
 10: ["install PTK once", "replay counter j", "PMF", "SAE instead of PSK"],
 11: ["H2E constant time", "prime-order + on-curve checks", "anti-clogging token", "WPA3-only"],
 12: ["validate before multiply", "cache replies, accept once", "bad input never extends W"],
 13: ["authenticate shares", "safe prime / prime-order curve", "ephemeral + erase"],
 14: ["timers on both sides", "duplicate ⇒ cached reply", "installed flag"],
 15: ["drop (not Fail) on bad tag", "S timer or duplicate-m1 reply"],
 16: ["bind t to the password (masking)", "reject self-pair", "check 1 < u < p, u^q = 1"],
 17: ["bind T to w", "on-curve + subgroup checks", "reject O, reject self-pair"],
 18: ["WPA3-only, PMF, BIGTK", "H2E, patched supplicant"],
 19: ["compare Safety Numbers", "bounded skipped keys", "real deletion", "fresh RNG"],
 20: ["NTS (authenticated time)", "refuse backward steps", "slow mode", "geo-bound keys / signal auth"],
}
XC2 = {
 7: [("Desync counters", "drop one reply ⇒ peers' k differ unless retries are idempotent")],
 8: [("Exhaust B's state", "spam m3 ⇒ B draws r2, keeps timers (DoS)")],
 11: [("Fingerprint group/suite", "commit fields reveal group and capability")],
 12: [("Replay old commit", "new run rejects it at confirm, but costs B work"), ("Timer confusion", "old expiry acts on a new run if not bound to run/state")],
 13: [("Insider static key", "long-term DH key leak ⇒ all recorded static-static keys")],
 14: [("Inject m2 with wrong tag", "Q9 (e): A goes to Fail ⇒ DoS")],
 15: [("Spoof assoc", "A starts handshakes for nobody ⇒ wasted state")],
 17: [("Swap roles", "if IDs/order not in F, a transcript can be re-used the other way")],
 18: [("Deauth before SAE", "PMF only after keys ⇒ initial frames still open")],
}
for n in XC2:
    t, c, no = P[n]; P[n] = (t, c + XC2[n], no)

XN2 = {
 7: [("Spoof R's reply (AEAD)", "needs K; aR in AD"), ("Make I count twice", "duplicate ⇒ cached, no k++")],
 8: [("Replay old m6 to A (fresh r1)", "sk includes r1 ⇒ mismatch"), ("Swap m4 and m5 roles", "type 4 ≠ 5 in AD"), ("Change r2 in m4", "under tag")],
 9: [("Forge m4 to finish A", "tag under KS"), ("Make A accept KA twice", "accept once, stop timer"), ("Learn KS from m2–m4", "empty plaintext, tag only")],
 10: [("Read TK from M3", "GTK wrapped by KEK; TK never sent"), ("Reuse old PTK in new handshake", "fresh ANonce/SNonce")],
 11: [("Learn pw from confirm", "v = F(k, …) one-way"), ("Get k from s, T", "needs r (CDH)")],
 12: [("Make B send c4 without match", "c3 verified first"), ("Reuse peer's r", "fresh per run, erased")],
 13: [("Use g^x to get g^y", "independent exponents"), ("Recover x via small subgroup", "if y^q = 1 checked")],
 14: [("Forge m3 after reorder", "nA check + tag"), ("Exceed k > 3 for success", "Fail final"), ("Read K from frames", "never sent")],
 15: [("Make S accept forged m3", "needs K"), ("Convert dropped m2 into success", "needs retry/restart rule"), ("Learn K from forged m1 run", "PRF with PMK")],
 16: [("Recover ra from sa = g^ra", "DLP"), ("Get PMK passively", "needs k")],
 17: [("Recover ra from Sa", "ECDLP"), ("Forge m4 to A passively", "needs Ka"), ("Get PMK passively", "needs k = enc(K)")],
 18: [("Read group traffic outside", "GTK wrapped by KEK"), ("Downgrade with WPA3-only", "no PSK fallback")],
 19: [("Forge messages", "AEAD per message key"), ("Read stored history on server", "server never has keys")],
}
for n in XN2:
    t, c, no = P[n]; P[n] = (t, c, no + XN2[n])

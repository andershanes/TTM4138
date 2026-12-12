# Mulige eksamensspørsmål TTM4138, 2026

**Grunnlag:** 2025-eksamen (struktur, stil og vekting), pensumdokumentet fra 12. nov. 2026, labbeskrivelsen fra 15. okt. 2026 (alle sjekkpunkter), forelesningene L0–L9 og de to essayene (Shouaib om OSNMA og Oset om Double Ratchet).

Spørsmålene står **på engelsk, slik de vil stå på eksamen**. Du kan svare på norsk eller engelsk.

**Slik bruker du dokumentet:** svar selv, og sjekk deretter mot `04_Compendium` (§-henvisningene) eller `01_Study_Guide`.

**Sannsynlighet:**

| Merke | Betydning |
|---|---|
| ★★★ | Svært sannsynlig: står eksplisitt i pensum, var på 2025-eksamen, eller er et sjekkpunkt i labben |
| ★★ | Sannsynlig: et sentralt tema |
| ★ | Mulig: et detaljspørsmål eller en variasjon |

---

## 0. Hva vi vet om eksamen 2026

**Struktur** (pensumdokumentet: *"similar to last year's exam, in three parts"*):

| Del | Vekt | Innhold | I 2025 |
|---|---|---|---|
| **Part I. Miscellaneous** | 35 % | ~7 korte spørsmål, likt vektet (5 % hver) | FSPL, handover, beacons/kanaler, IMSI-catcher/NSA, OSNMA, BlueBorne, FS/PCS |
| **Part II. A known protocol** | 40 % | Én protokoll fra kurset, analyse + FSM | 4-way handshake: FSM fra labben, FSM med krav, tapt m2, chosen-message attack |
| **Part III. A problem variation** | 25 % | En **ny variant** som ikke er vist i kurset | Dragonfly i MODP med s = gʳ, t = hʳ |

**Professorens egne ord:**
> *"I try to avoid posing questions that simply engage short-term recall of acronyms, definitions, and formulas … I value questions on **explanations, analyses, and evaluations**."*

Spørreordene blir derfor **Explain / Why / Analyse / Show that / Sketch / Propose / Compare / Evaluate**.

**Sterke hint i pensumdokumentet:**
- *"Recall your FSM specifications for the protocols in **Figure 2 and Figure 3** of the lab description."* Begge figurene gjelder **4-way handshake**: Fig. 2 er protokollen, Fig. 3 er kodesnutter fra en implementasjon av den. Et FSM-spørsmål om 4WHS er derfor nesten garantert, enten i Part II eller som "recall"-spørsmål.
- *"Do protocol security inspection and analysis, **see the 2025 exam exercises**."* Forvent samme type analysespørsmål.
- *"Offline dictionary attacks and **how to perform these**."*
- *"Deadlock and livelock of a protocol."*
- *"The differences between abstract cryptographic protocols and real-world security protocols."*
- *"Key aspects of radio-wave noise and deliberate radio interference from the experience using a USRP."*

**De to essayene er nye i 2026** (OSNMA og Double Ratchet). I 2025 kom **2 av 7** Part I-spørsmål fra essayene, så forvent **1–3 spørsmål** fra dem.

---

## Part I. Miscellaneous (35 %): spørsmålsbank

### A. Radio og fysisk lag (§1)

1. ★★ Explain why free-space path loss increases by 20 dB when the distance increases by a factor of 10.
2. ★★ An access point transmits 20 dBm. Estimate the received power at 50 m in free space at 2.4 GHz. *(Kalkulator. Bruk FSPL ≈ 40 dB ved 1 m.)*
3. ★★★ An eavesdropper uses a 24 dBi directional antenna. By what factor can the eavesdropping distance increase compared to an isotropic antenna? What does this mean for the "perimeter" of a wireless network?
4. ★★ Give typical transmit powers (in dBm and W) for a Wi-Fi device, a smartphone and a 5G base station. Why are they so different?
5. ★★ Explain the difference between dB and dBm. Convert 100 mW and 1 W to dBm.
6. ★★ What is RSSI, and how is it used (a) in mobile networks and (b) in the lab?
7. ★★★ Explain the terms carrier modulation, symbol rate and baud rate. What is the relation between baud rate and bit rate for 64-QAM? *(Lab S1, sjekkpunkt 7.)*
8. ★★ Show how the 54 Mbit/s data rate of 802.11g OFDM is obtained (48 data subcarriers, 64-QAM, code rate ¾, 4 µs symbol).
9. ★★★ In the lab (Session 10), you jammed 802.11b (DSSS) and 802.11g/n/ax (OFDM) with a USRP. Explain why the two PHY layers react differently to wide-band noise.
10. ★★ Explain the principle of spread spectrum (DSSS, FHSS) and why it gives some robustness against narrow-band jamming.
11. ★★ What is the concept of OFDM, and why are the subcarriers called "orthogonal"?
12. ★★ Why can no cryptographic mechanism protect against jamming? Which security property is attacked?
13. ★★ Why do only channels 1, 6 and 11 not overlap in the 2.4 GHz band?
14. ★ What is the relation between the 2.4 GHz wavelength and the size of the printed (MIFA) antenna on the ESP32-C6? *(Lab S1, sjekkpunkt 4; λ/4 ≈ 3 cm.)*
15. ★ What is antenna directional gain (dBi), and why does it not create energy?
16. ★★ In WLAN, who decides on handover? Compare with mobile networks, and explain a security consequence. *(Variant av 2025.)*
17. ★ Interpret the data sheet statement "compliant with IEEE 802.11b/g/n/ax". *(Lab S1, sjekkpunkt 9.)*

### B. Sikkerhetsbegreper og angrepsmodeller (§2)

18. ★★★ What is special with wireless communication compared to wired communication, from an information security perspective? Give at least four properties.
19. ★★ Explain the difference between eavesdropping and wiretapping. Which is easier for an attacker, and why?
20. ★★★ Explain the difference between message authentication and entity authentication. Why is "liveness" essential?
21. ★★ Why does a MAC (shared-key tag) not give non-repudiation? What is needed instead?
22. ★★ Explain the difference between a replay attack and a preplay attack. Give a countermeasure for each.
23. ★★★ What is a reflection attack? Show how it can be prevented in a symmetric protocol.
24. ★★★ Explain the difference between an online and an offline dictionary attack. Why is the offline attack far more dangerous?
25. ★★ What is a downgrade attack? Give one example from Wi-Fi and one from mobile networks.
26. ★★ What is meaconing? Which system is vulnerable to it?
27. ★★ Describe the Dolev–Yao attacker model. What can the attacker do, and what can it not do?
28. ★★ What is an insider attack? Give an example from WPA2-Personal.
29. ★ What is meant by "the opponents' game" as a way to define security?
30. ★★ Define anonymity and (location) privacy in the context of mobile networks.
31. ★ Explain Fiat–Shamir's three levels: authentication, identification and signature.
32. ★★ What is a credential? Give examples of the three types.
33. ★ Distinguish between authentication, authorisation and access control.

### C. Kryptografi (§3)

34. ★★★ Explain how encryption with ⊕ (one-time pad) can achieve perfect secrecy. Show the meaning by a probability argument. *(Lab S3, sjekkpunkt 1.)*
35. ★★★ Explain why using RC4 in one continuous stream across frames fails when a frame is lost. How did WEP solve this, and why was WEP insecure? *(Lab S3, sjekkpunkt 2.)*
36. ★★★ What happens if the same (key, nonce) pair is used twice in CTR mode? Show it algebraically.
37. ★★★ Ascon-AEAD128 needs a 128-bit nonce in addition to the key. Propose a secure solution for choosing nonces. *(Lab S7/S8, sjekkpunkt.)*
38. ★★ What is authenticated encryption with associated data (AEAD)? Why are headers put in the associated data?
39. ★★ Why does integrity protection not give replay protection? *(Lab S8, oppgave 2.)*
40. ★★ Describe the Ascon construction (permutation, sponge/duplex) and why one primitive can provide AEAD, hash and XOF.
41. ★★★ Explain the core theoretical security property that a CSPRNG must have. Why can statistical tests (e.g. NIST) not prove it? *(Lab S4, sjekkpunkt 1.)*
42. ★★ Explain the difference between a TRNG and a PRNG, and how they are combined in practice.
43. ★★ Why is "random mod q" biased? Describe rejection sampling.
44. ★★★ Explain why an unauthenticated Diffie–Hellman exchange is vulnerable to a man-in-the-middle attack. Give three ways to fix it.
45. ★★★ Sketch a procedure for generating a safe prime p = 2q + 1. What is the cryptographic advantage? *(2025 Q13.)*
46. ★★ Why must a received DH value y in a MODP group be checked with y^q ≡ 1 (mod p)? What attack is prevented?
47. ★★ List three advantages of elliptic-curve groups over MODP groups. *(2025 Q12.)*
48. ★★ What is a key derivation function (KDF)? Why is a password not a key?
49. ★★ Explain WPA2's PMK = PBKDF2(passphrase, SSID, 4096, 256). What do the iterations and the SSID achieve, and what do they not achieve?
50. ★★ Explain the purpose of crypto-key periods and key hierarchies.
51. ★★★ Define forward secrecy and post-compromise security. *(2025 Q7, may come in a new form.)*
52. ★★★ A protocol derives a new session key in every run. Does it then have forward secrecy? Use WPA2-Personal as an example.

### D. Entity-autentisering og zero-knowledge (§4)

53. ★★ Describe the IFF protocol. Why can it not prevent relay attacks?
54. ★★ What is an implicit challenge? Give two examples, and explain what security then depends on.
55. ★★★ Describe Schnorr's identification protocol. Show completeness, soundness and zero-knowledge.
56. ★★ What is meant by a zero-knowledge proof? Why is a transcript that the verifier can compute alone zero-knowledge but not convincing?
57. ★★ What are the hiding and binding properties of a commitment scheme? Why can a scheme not be both perfectly hiding and perfectly binding?
58. ★★★ Compare the commitments s = r + m mod q and s = gʳ mod p with respect to hiding. *(2025 Q16.)*
59. ★ How is a Schnorr identification protocol turned into a signature scheme (Fiat–Shamir transform)?

### E. Wi-Fi-arkitektur og tilgangskontroll (§5)

60. ★★★ Draw and explain the essential structure of an 802.11 MAC frame. *(Lab S5, sjekkpunkt 1.)*
61. ★★★ List the three main categories of 802.11 frames and the most important frame types in each. *(Lab S5, sjekkpunkt 2.)*
62. ★★★ Describe how deauthentication and disassociation attacks work, and what Protected Management Frames (PMF) are. *(Lab S5, sjekkpunkt 4.)*
63. ★★★ Which data in probe request frames, in addition to a permanent MAC address, can serve as fingerprints that compromise location privacy? *(Lab S5, sjekkpunkt 12.)*
64. ★★ How would you exploit a MAC address to track Alice's whereabouts? Why does MAC randomisation only partly help? *(Lab S5, sjekkpunkt 6.)*
65. ★★ What is a rogue AP / evil twin? Why do beacons not authenticate the AP?
66. ★★★ Explain the 802.1X access control model: the roles, the controlled and uncontrolled port, and EAP / EAPOL / RADIUS.
67. ★★★ Explain the difference between Personal and Enterprise mode. Show where each stage of authentication takes place.
68. ★★ Why does WPA3-Personal still run the 4-way handshake after SAE?
69. ★★ Describe the original 802.11 authentication/association state machine (3 states). *(Labbeskrivelsen, Fig. 8.)*
70. ★★ Why does the MAC-level ARQ (ACK + retransmission) not give reliable delivery for a security protocol? *(Pensum: "The MAC-level ARQ and security".)*
71. ★ What does a captive portal provide, and what does it not provide?
72. ★ Name EAP methods used in Enterprise Wi-Fi (EAP-TLS, PEAP/TTLS, EAP-AKA) and what credentials they use.

### F. WPA2, WPA3 (korte spørsmål; de lange kommer i Part II/III) (§6–7)

73. ★★★ Explain how a passive attacker can perform an offline password dictionary attack on the 4-way handshake. *(Lab S8, sjekkpunkt 1.)*
74. ★★★ Explain why the offline dictionary attack from Session 8 does not work on SAE. *(Lab S9, sjekkpunkt 1.)*
75. ★★★ Explain the KRACK attack. Why did it succeed even though both the handshake and CCMP had security proofs?
76. ★★ What is Dragonblood? Name two of the attacks.
77. ★★ Estimate the time to test 3.59 million passwords at 10,000 guesses per second. What changes if the passphrase is 12 random characters? *(Kalkulator.)*
78. ★★ Why is the RSN information element repeated under the MIC in M2 and M3?
79. ★ What is the anti-clogging token in SAE, and which attack does it mitigate?

### G. Mobilnett (§10–11)

80. ★★★ Describe the EPS-AKA (4G) protocol. What does AUTN contain, and how does the UE authenticate the network?
81. ★★★ What is new in 5G-AKA compared to EPS-AKA? Why does the home network get the final decision?
82. ★★★ Describe the 5G SUCI/ECIES private identifier protocol step by step. Why must a fresh ephemeral key be used each time?
83. ★★★ Which information does a SUCI still leak?
84. ★★★ Describe the basic operation of an IMSI catcher (the three stages).
85. ★★ Why does a TMSI/GUTI protect against a passive, but not an active, attacker?
86. ★★ Why can a 2G IMSI catcher act as a full man-in-the-middle, while a 3G/4G catcher normally cannot?
87. ★★ Explain the linkability attack based on AKA failure messages (sync failure vs MAC failure).
88. ★★ Why can the identity request not be protected by symmetric cryptography? *(This is why SUCI uses a public key.)*
89. ★★ In 4G user-plane traffic is encrypted but not integrity protected. What attack does this enable?
90. ★ What evidence of IMSI catchers was found in Oslo in 2014 (C1/C2 parameters)?
91. ★ What is the purpose of SQN in AKA, and what happens when it is out of sync (AUTS)?

### H. Essay: Galileo OSNMA (Shouaib) (§13): 1–2 spørsmål forventet

92. ★★★ Why does OSNMA use TESLA with delayed key disclosure instead of a digital signature on each navigation message?
93. ★★★ Explain how the TESLA key chain works. How does a receiver verify a disclosed key?
94. ★★★ Why does OSNMA require the receiver to have loose time synchronisation? What happens if the receiver's clock is behind?
95. ★★★ Which threats does OSNMA detect, and which does it not detect? (Data forgery, replay, ranging manipulation, jamming.)
96. ★★ Explain why the time check |local time − GST| < B tests consistency and not correctness. Use the experiments of Wang et al.
97. ★★ Explain the clock asymmetry: why is a late clock a security failure but an early clock only an availability failure?
98. ★★ What is the initialisation (start-up) inheritance problem in OSNMA receivers?
99. ★ Propose remedies against replay attacks on OSNMA receivers.

### I. Essay: Signal Double Ratchet (Oset) (§12): 1–2 spørsmål forventet

100. ★★★ Explain how the symmetric-key ratchet provides forward secrecy and the DH ratchet provides post-compromise security.
101. ★★★ Under which assumptions does post-compromise security hold? Why does it fail against an active attacker?
102. ★★ What is the difference between a session (key agreement, X3DH/PQXDH) and the ratchet?
103. ★★ Why does forward secrecy depend on keys actually being erased? Why can the protocol not enforce this?
104. ★★ Describe one of the attacks found by Cheval et al. (2026). Why were they outside the earlier security proofs?
105. ★★ What does PQXDH protect against ("harvest now, decrypt later"), and what does it not protect?
106. ★ What are Safety Numbers, and which attack do they detect?
107. ★ Compare the key-update strategy of Wi-Fi/TLS (once per session) with Signal (per message).

### J. Labben generelt (§8–9)

108. ★★★ Explain the difference between an error and an attack on a wireless channel. Give examples of both.
109. ★★★ Explain deadlock and livelock in a protocol. Give an example of each.
110. ★★ Why is the ESP32 entry function named `app_main()` and not `main()`? *(Lab S2, sjekkpunkt 6.)*
111. ★★ Why is the compiled ESP32 binary so large compared to a laptop binary? *(Lab S3, sjekkpunkt 4.)*
112. ★★ Which cryptographic computations have hardware support on the ESP32-C6? *(Lab S1, sjekkpunkt 5.)*
113. ★★ Explain why an FSM implemented as a nested `switch(state) { switch(event) }` is a good structure.
114. ★ Estimate the battery capacity needed for a month of ESP32-C6 operation with 1 % Wi-Fi activity. *(Lab S1, sjekkpunkt 11. Kalkulator.)*
115. ★★ Show the ideal path of the Session 6 P2P protocol, and which deviations your FSM handled automatically.

---

## Part II. A known protocol (40 %)

2025 brukte 4-way handshake med fire spørsmål: recall FSM (5 %), FSM med krav + sammenligning (15 %), tapt melding (10 %) og angrepsanalyse (10 %). **Forvent samme mønster** på én av protokollene nedenfor.

### II-A. 4-way handshake (lab Fig. 2 / Fig. 3) ★★★ (mest sannsynlig)

Pensum nevner Fig. 2 og 3 eksplisitt. Spørsmålene kan gjentas i ny form, eller gå dypere.

1. ★★★ Recall and draw the FSM diagrams that your group constructed for the two roles. List all external and internal events. *(Gjentakelse fra 2025: lær gruppens Fig. 33 og 34!)*
2. ★★★ Draw FSMs for both roles satisfying a given set of constraints (e.g. retry counter k ≤ 3, drop malformed/unexpected, fail on bad tag, install keys only once). Compare with your lab design.
3. ★★★ Message m2 is lost. Explain what happens, and propose an extension. *(2025 Q10.)*
4. ★★★ **Message m4 is lost.** Explain what happens in each role. Propose an extension that does not open for a key reinstallation attack. *(Den naturlige "neste" varianten.)*
5. ★★★ **Message m3 is lost**, or m3 is delayed and arrives after the authenticator's timeout. Analyse.
6. ★★ A duplicate m1 arrives while the supplicant is in WAIT_M3. What should happen? What are the security risks of restarting?
7. ★★★ Message m1 is unprotected. Does the protocol open for a chosen message attack? *(2025 Q11.)*
8. ★★★ **Message m1 is unprotected. Show how an attacker can use forged m1 messages for a denial-of-service attack. Propose a mitigation.** (He–Mitchell.)
9. ★★★ Explain how a passive attacker performs an offline dictionary attack on this protocol. Which messages must be captured? How can an active attacker force a new handshake?
10. ★★★ Explain why frame integrity protection must be distinct from replay protection at the protocol level. *(Lab S8, oppgave 2.)*
11. ★★★ Formulate the security claims each role can make at the end of an ideal run, and substantiate each with an informal proof.
12. ★★★ Show the correctness of the protocol: why do KS and KA become equal, and what happens if an attacker changes nA or nS in transit?
13. ★★ What happens if nA (or nS, or both) is kept constant?
14. ★★★ Does the protocol provide forward secrecy? Explain. Propose a modification that would give it.
15. ★★★ Explain the KRACK attack in terms of the FSM. Which transition is wrong, and how do you correct it?
16. ★★ An insider knows the network password. Show how this insider can decrypt another station's traffic.
17. ★★ The real IEEE protocol has an 8-byte replay counter and an RSN IE under the MIC, which the lab version lacks. Explain what each protects against.
18. ★★ Why are the identities S and A included in the key derivation?
19. ★★ The nonces are 64 bits in the lab version but 256 bits in the standard. Discuss.
20. ★★ How should the 128-bit Ascon nonce be chosen for each message? *(Lab S8, sjekkpunkt 2.)*
21. ★★ Translate (part of) your FSM into C with nested switch/case.
22. ★ The lab allows `auth()` / `auth_verify()` instead of AEAD because no encryption is needed. Discuss.

### II-B. Challenge–response (lab Fig. 1) ★★

1. ★★★ State the purpose of each message m1–m6.
2. ★★★ List the properties that must be checked at each message-received event.
3. ★★★ Analyse what happens if r1 is kept constant.
4. ★★★ Formulate the security claims each role can make at the end of an ideal run, with informal proofs.
5. ★★★ Amend the protocol so it establishes mutual knowledge of the session key without adding messages. *(Lab S7, sjekkpunkt 1f.)*
6. ★★ Why are message numbers and the order of identities included in the authenticated header? Show a reflection attack that would work without them.
7. ★★ The challenges are 32 bits. Estimate when a repetition becomes likely (birthday bound), and explain the consequence.
8. ★★ Criticise m6 = ⟨6, B, A, [sk]⟩K. Propose a better key confirmation.
9. ★★ Does the protocol have forward secrecy? What would be needed?
10. ★★★ Draw FSMs for both roles under given constraints; analyse loss of m4, m5 or m6.
11. ★ Are m1 and m2 necessary? What can an attacker do with replayed m1s?

### II-C. SAE / Dragonfly (lab Fig. 4 / Fig. 5) ★★ (var Part III i 2025; kan bli Part II i 2026)

1. ★★★ Show the correctness of the protocol (both MODP and EC versions).
2. ★★★ Show that a passive attacker cannot make an offline dictionary attack from a recorded run.
3. ★★★ Show that an active attacker can test at most one password per run.
4. ★★★ Why cannot Malice modify the commit messages without detection?
5. ★★★ The confirm values in the lab specification are computed over the transcript in the same order by both parties. **Show that va = vb, and that this enables a reflection attack.** Propose a fix.
6. ★★★ Why must the mask m be erased immediately after computing the commit?
7. ★★★ Which checks must be performed on a received commit (s, t) or (s, T)? Which attacks follow if they are omitted?
8. ★★ Does SAE provide forward secrecy? Explain.
9. ★★ Explain hunting-and-pecking vs hash-to-element, and the side-channel problem.
10. ★★ Explain the anti-clogging mechanism.
11. ★★★ Draw FSMs for both roles. Show and explain your lab designs. *(Lab S9, sjekkpunkt 2.)*
12. ★★ Show the parameters of the cyclic group you used. *(Lab S9, sjekkpunkt 3.)*
13. ★★ Compare WPA2-Personal and WPA3-Personal with respect to offline attacks, FS, insiders and PMF.
14. ★ Relate s = r + m to Schnorr's a = r + bw.

### II-D. Mobil: 5G-AKA / SUCI ★

Mindre sannsynlig som Part II (labben dekker det ikke), men den er i pensum.

1. ★★ Draw the 5G-AKA message flow (UE, SEAF, AUSF, UDM) and explain each value.
2. ★★ Why does the serving network only receive HXRES*?
3. ★★ Explain the linkability attack, and evaluate whether SUCI prevents it.
4. ★★ Describe SUCI generation step by step; explain each cryptographic component.
5. ★ Model the UE side of AKA as an FSM, including sync failure and MAC failure.

---

## Part III. A problem variation (25 %)

Professoren lager en **ny variant** av noe kjent. I 2025 var det **SAE med en annen commitment**. Under er sannsynlige varianter og spørsmålene som typisk følger. **Typisk spørsmålsmønster** (fra 2025):
- small background questions (2–3 %);
- show correctness (4 %);
- why can Malice not modify… (4 %);
- compare with the lab version (5 %);
- show that offline dictionary attacks are impossible / possible (7 %).

### III-1. PAKE-varianter ★★★
Mest sannsynlig: samme tema som 2025, med en ny vri.

- **SPEKE-lignende:** g = H(w)² mod p; A sends g^ra, B sends g^rb; k = g^(ra·rb).
  - Show correctness. Show why a passive attacker cannot test guesses.
  - What happens if H(w) is not squared (not in the order-q subgroup)?
- **EKE-lignende:** A sends E_w(g^ra), B sends E_w(g^rb).
  - Show offline resistance. Why must g^r be indistinguishable from random to be safe to encrypt with w?
- **Unbalanced / augmented PAKE:** the server stores only v = g^H(w).
  - What does the server-compromise scenario give the attacker?
- **SAE without the mask** (s = r, t = g^r), or **with the mask not erased**:
  - Show the attack.
- **SAE with one confirm removed**, or confirms in a different order:
  - What authentication is lost?
- **SAE with h derived without the MAC addresses:**
  - What is the consequence?
- **Questions that apply to all of them:** correctness; offline attack on a transcript; online guesses per run; MitM; forward secrecy; which hardness assumption (DLP / CDH / DDH); validation of received elements; commitment type (perfectly vs computationally hiding).

### III-2. 4-way handshake-varianter ★★
- **4WHS with ephemeral DH added** (m1 carries g^a, m2 carries g^b, PTK = prf(PMK, g^ab, …)):
  - Does it get forward secrecy? Does it resist offline dictionary attacks? (FS: yes. Offline: **no**, because a password guess still gives the MIC test.)
- **4WHS with m1 protected** (a MAC under a key derived from the PMK):
  - Does it prevent the DoS? Does it help against offline attacks? (No: it gives an extra test.)
- **3-message version** (m4 removed):
  - What is lost? Who knows what at the end?
- **Timestamps instead of nonces:**
  - Analyse freshness and the clock dependency.
- **The GTK delivered in m3, encrypted under the KEK:**
  - Analyse the insider problem for group traffic.
- **A replay counter added:**
  - Update the FSMs. Which attacks does it stop?

### III-3. Challenge–response / IFF-varianter ★★
- **Counter- or clock-based (implicit challenge)** version with one message:
  - Analyse replay, preplay and synchronisation; compare with OSNMA.
- **Public-key version** (B signs r1):
  - What is gained (non-repudiation, no shared-key impersonation) and lost?
- **sk derived with DH:**
  - Show FS.
- **Distance bounding:**
  - Why can only timing stop relay?

### III-4. Identitetsvern-varianter (mobil) ★★
- **SUCI with symmetric encryption** under a key shared with the home network:
  - Why does it not work (circularity), or what leaks?
- **SUCI with a reused ephemeral key:**
  - Show linkability.
- **SUCI without a MAC:**
  - Which attack becomes possible (malleability)?
- **AKA without SQN** (only RAND):
  - Show the replay attack against the UE.
- **A new pseudonym scheme** (e.g. the home network sends next pseudonyms encrypted):
  - Evaluate against IMSI catchers, linking and desynchronisation.

### III-5. Broadcast-autentisering / TESLA-varianter ★★
Kobling til essayet.

- **TESLA for a different system** (e.g. sensor broadcast, drone remote ID, train signalling):
  - What time synchronisation is required? Show an attack if the receiver clock is behind by more than one interval.
- **Per-satellite key chains vs one shared chain:**
  - Discuss replay across locations.
- **Truncated MACs (40 bits):**
  - Compute the forgery probability; how many tags must agree?

### III-6. Ratchet-varianter ★
- **A simplified ratchet** (only a symmetric hash chain, no DH):
  - Show FS but no PCS.
- **A DH ratchet where only one side contributes new keys:**
  - Analyse PCS.
- **Keys not erased** / skipped message keys stored:
  - What breaks?

### III-7. Kryptografiske misbruk-varianter ★★
- **AEAD with a counter nonce that is reset at reboot:**
  - Show the attack (KRACK-like).
- **AEAD with a 64-bit random nonce:**
  - Birthday bound; when does reuse become likely?
- **RC4 / stream cipher with an IV in the frame** (WEP-like):
  - Analyse IV reuse and CRC linearity.
- **Commitment variants:**
  - Which are perfectly hiding / binding?

---

## Regneoppgaver (kalkulator er tillatt) ★★

1. FSPL at d metres and f GHz: FSPL = 20·log d + 20·log f − 147.55 (d in m, f in Hz).
2. Received power = Pt + Gt + Gr − FSPL (dBm).
3. Range gain from antenna gain G dB: factor 10^(G/20).
4. Bit rate = subcarriers × bits/symbol × code rate / symbol time.
5. Dictionary attack time = dictionary size / guesses per second.
6. Birthday bound: repetition likely after ≈ 2^(n/2) random n-bit values.
7. MAC forgery probability for an n-bit tag: 2^(−n) per attempt.
8. Battery capacity: average current × time (mAh).
9. OSNMA: bits per sub-frame (40 bits × 15 pages = 600 bits) vs signature size.

---

## Topp 15: øv på disse først

1. **4WHS: FSM for begge roller** (gruppens lab-design + en versjon med gitte krav) og **liste over hendelser**.
2. **4WHS: tapt m2 / m3 / m4**, deadlock og fiks uten KRACK.
3. **4WHS: offline dictionary attack**, steg for steg.
4. **4WHS: chosen message / DoS via m1 / konstante nonces / korrekthet / påstander ved slutten av en kjøring.**
5. **SAE: korrekthet, ingen offline-angrep (CDH), én gjetning per kjøring, MitM, sletting av masken.**
6. **SAE: refleksjonsfeilen (va = vb)** og validering av mottatte verdier.
7. **En ny PAKE-variant:** øv på å bruke de samme fire argumentene på en protokoll du ikke har sett.
8. **Challenge–response:** formål med meldingene, sjekker, konstant r1, påstander, gjensidig kunnskap.
9. **FS vs PCS** og Double Ratchet (symmetric ratchet vs DH ratchet, forutsetninger).
10. **OSNMA:** TESLA, tidssynkronisering, hva som ikke autentiseres, klokkeangrep.
11. **IMSI-catcher + SUCI/ECIES + NSA vs SA.**
12. **5G-AKA vs EPS-AKA** (home control, HXRES*).
13. **Hva som er spesielt med trådløst** + avlytting med retningsantenne (regneeksempel).
14. **802.1X og Personal vs Enterprise**; deauth/PMF; fingeravtrykk fra probe requests.
15. **Jamming DSSS vs OFDM (lab S10)**, FSPL og dB-regning.

---

## Eksamensteknikk for Part II og III

- **Korrekthet:** skriv algebraen linje for linje (g^sb · tb = g^(rb+mb) · g^(−mb) = g^rb …).
- **"Show that offline attacks are impossible":**
  1. Hva angriperen har (transkriptet).
  2. Hva hen trenger for å teste en gjetning.
  3. Hvorfor det krever et vanskelig problem (DLP / CDH / DDH).
  4. Konklusjon: bare online-gjetning er mulig, én gjetning per kjøring.
- **"Why can Malice not modify…":** endring → ulike nøkler → confirm/tag feiler → oppdaget. Malice kan ikke lage en gyldig tag uten nøkkelen.
- **FSM-oppgaver:**
  - Event [guard] / Action på hver pil, med start- og sluttilstander;
  - timer og teller k, og drop-løkker for malformed/unexpected;
  - **list hendelsene separat** (eksterne vs interne).
- **"Compare"-oppgaver:** lag en tabell med likheter og forskjeller, og for hver forskjell: hvilken er mest robust eller sikker, og hvorfor.
- **"Lost message"-oppgaver:**
  1. Si hva hver rolle gjør (hvilken tilstand den er i, hva den dropper).
  2. Navngi resultatet: deadlock, livelock eller uenighet.
  3. Foreslå en fiks.
  4. **Sjekk fiksen mot angrep**: reinstallasjon (KRACK) og DoS via uautentiserte meldinger.

# TTM4138 Exam Prep: Start Here

**Exam:** Monday **21 December 2026, 09:00–13:00**, written on paper, 4 hours.
**Allowed:** a calculator, plus your **own handwritten compendium**: max **10 A4 sheets, double-sided** (20 pages). It must be in your own handwriting (pen, pencil or stylus); reproducing your handwritten notes onto paper is allowed.

**Syllabus** (`Exam Reading/TTM4138ExamSyllabus12nov2026.pdf`):
* lectures **L0–L9**, including blackboard notes;
* the **lab project** (description of 15 Oct 2026 on Canvas, plus your own lab results);
* the **two technical essays**.

## What's in this folder

| File | What it is | When to use it |
|---|---|---|
| `00_START_HERE.md` | This file: reading order, priorities, 3-week plan | First |
| `01_Study_Guide.md` / `.pdf` | **Illustrated** guide to the whole syllabus: 23 protocol, FSM and architecture diagrams, 9 charts, every exam-relevant analysis point | Main reading companion |
| `02_Practice_Questions_and_Answers.md` / `.pdf` | 2025 exam fully worked; ~37 Part I questions; Part II and III problems; old TTM4137 problems with model answers | Active recall, from week 1 |
| `03_Handwritten_Compendium_Plan.md` / `.pdf` | Page-by-page plan for your 10 allowed handwritten sheets | Week 3 (start collecting in week 1) |
| `figures/` | The charts (PNG) | Copy the key ones by hand into the compendium |

> The PDFs have the Mermaid diagrams rendered. On GitHub, the `.md` files render the diagrams too.

## What's in the repository and how much it matters

| Source | Pages | Priority | Notes |
|---|---|---|---|
| `Exam Reading/TTM4138ExamSyllabus12nov2026.pdf` | 4 | ★★★ | Read it twice. It is the official list of what can be asked. |
| `Earlier_Exams/TTM4138exam2025.pdf` + `TTM4138_2025_Solutions.pdf` | 12 + 3 | ★★★ | **The template for your exam** ("structure and weights will be similar"). Fully worked in `02_…` part A. |
| `Compendium/TTM4138_course_rundown.pdf` | 78 | ★★★ | Long-form text of the whole course; the study guide summarises and illustrates it. Read chapters **7, 8, 9** (4WHS, SAE, FSMs) **in full**. |
| `Essays/TTM4138_BestTechEssay2026_Shouaib.pdf` (OSNMA) | 10 | ★★★ | In the syllabus. **Read in full once**, then use §13 of the guide. |
| `Essays/TTM4138_BestTechEsssay2026_Oset.pdf` (Double Ratchet) | 12 | ★★★ | In the syllabus. **Read in full once**, then use §12 of the guide. |
| `Lectures/L5.2_WiFiAKA.pdf`, `L6_WiFiAKA2rev.pdf`, `L7_SAE.pdf` | 19+14+6 | ★★★ | 4WHS, KRACK, offline cracking, SAE. Core of Part II/III. |
| `Lectures/L9 MobilePrivacy (1).pdf` | 56 | ★★☆ | IMSI catchers, the Oslo case, mobility management |
| `Lectures/L3_Updated-MobileSecurity_Ravi160926.pdf` | 48 | ★★☆ | 5G security (guest lecture). The *Updated* version supersedes `L3_MobileSecurity_…` (same content, two comparison slides removed). |
| `Lectures/L2_Authent090926.pdf` | 22 | ★★☆ | FSPL, what's special about wireless, handover, IFF, EPS-AKA, resync |
| `Lectures/L4_WLAN230926 (1).pdf` | 20 | ★★☆ | 802.1X, EAP, RADIUS, frames, GTK, captive portal, VPN, key periods, threat model |
| `Lectures/L5.1_Cryptography.pdf` | 16 | ★★☆ | WPA3 primitives, CTR nonce reuse, Ascon |
| `Lectures/L8_ZKP.pdf` | 9 | ★★☆ | Proofs of knowledge, Fiat–Shamir notions, IFF, commit–challenge–open |
| `Lectures/L1_Fundamentals020926.pptx` | 16 | ★☆☆ | Marconi/Maskelyne story, FSPL, dB. Mostly images; covered in guide §1. |
| `Lectures/L0_Introduction2026.pdf` | 25 | ★☆☆ | Course organisation, the compendium rule |
| `Earlier_Exams/TTM4137oldexamproblemsCollection2008-2020.pdf`, `ttm4137-exam22.pdf` | 38 + 11 | ★☆☆ | **Predecessor course (TTM4137).** Partly off-syllabus (WEP details, SDN, hypervisors, TETRA, LTE handover keys). Relevant problems are extracted in `02_…` part E. |

**Missing from the repo:** the **Lab Description (15 Oct 2026)** is on Canvas. The syllabus lists it as core, so download it and go through Figures 1–5 (challenge–response, 4WHS, SAE EC and MODP) and your group's FSM drawings. Guide §9 and rundown ch. 10 summarise it.

**Note:** the lectures say much was done "on the blackboard" (SAE in L6/L7, ZKP in L8). If you have your own lecture notes, put them next to guide §4 and §7.

## Priorities by exam weight

```mermaid
pie showData title Where the 2025 marks came from
  "Part II: 4WHS + FSMs (lab)" : 40
  "Part III: Dragonfly/SAE variant" : 25
  "Part I: radio basics (3 q)" : 15
  "Part I: mobile/IMSI (1 q)" : 5
  "Part I: essays (2 q)" : 10
  "Part I: FS/PCS (1 q)" : 5
```

**65 % of 2025 was the Wi-Fi AKA protocols and their engineering.** The 2026 syllabus repeats "recall your FSM specifications for Figure 2 and Figure 3", so **Figure 3 (SAE) FSMs are a very likely Part II**, alongside the 4WHS and challenge–response.

**Top 10 things to master (in order):**
1. The 4-way handshake: message flow, key hierarchy, 5 properties, no FS, offline attack, KRACK. *(guide §6)*
2. **FSMs** for the 4WHS and SAE: event[guard]/action, timers, retries, deadlock and lost-message analysis, C nested switch. *(§8, practice C1)*
3. SAE (MODP and EC): correctness algebra, why there's no offline attack, FS, validation checks, Dragonblood, the reflection flaw in the lab's confirms. *(§7)*
4. DH groups: safe primes, subgroup validation, EC vs MODP, commitments (perfect vs computational hiding). *(§3.6, §4.4)*
5. FS vs PCS, key periods. *(§3.7)*
6. Radio basics: FSPL/inverse square, dB/dBm, typical powers, modulation/baud, OFDM vs DSSS, channels and beacons, handover. *(§1)*
7. 4G/5G AKA, the SQN/AUTS mechanism, home control in 5G, linkability, downgrade, NSA vs SA. *(§10)*
8. IMSI catchers, the Oslo case evidence, SUCI/ECIES and what still leaks. *(§11)*
9. OSNMA essay: TESLA, the 4-threat table, asymmetric clock requirement, consistency vs correctness. *(§13)*
10. Double Ratchet essay: two ratchets, PQXDH vs SPQR, proof assumptions, the 3 attacks of 2026, Safety Numbers. *(§12)*

## 3-week plan (30 Nov → 21 Dec)

| Days | Focus | Do |
|---|---|---|
| **Mon 30 Nov – Wed 2 Dec** | Orientation and the 2025 exam | Read the syllabus, then the 2025 exam *cold*: try it for 4 h without solutions. Compare with `02_…` part A. Read guide §1–3. |
| **Thu 3 – Sun 6 Dec** | WLAN core | Rundown ch. 6–7 in full, guide §5–6, lectures L4, L5.1, L5.2. Redraw the 4WHS and key hierarchy from memory. Do practice B9–B22. |
| **Mon 7 – Wed 9 Dec** | SAE and ZK | Rundown ch. 5, 8; guide §4, §7; L6, L7, L8. Prove SAE correctness on paper (MODP and EC). Do practice C1, D2, D10. |
| **Thu 10 – Sat 12 Dec** | Protocol engineering and lab | Rundown ch. 9–10; guide §8–9; **lab description (Canvas)**. Draw the FSMs for **all three** lab protocols from memory, then write the C skeleton. Do 2025 Part II again *without* notes. |
| **Sun 13 – Mon 14 Dec** | Mobile | Rundown ch. 11–12; guide §10–11; L2 s20–21, L3, L9. Draw EPS-AKA, 5G-AKA, SUCI, the IMSI catcher sequence. Do practice C3, C4, D5, D6. |
| **Tue 15 – Wed 16 Dec** | Essays | Read **both essays in full**, then rundown ch. 13–14 and guide §12–13. Do practice B31–B37, D8, D9. |
| **Thu 17 – Sat 19 Dec** | **Write the handwritten compendium** | Follow `03_Handwritten_Compendium_Plan.md`. Writing it *is* revision (the Feynman technique the professor recommends in L0). |
| **Sun 20 Dec** | Mock exam | Do the remaining practice D-problems timed, using only your compendium. Fix gaps. Sleep. |

**Daily habit (15 min):** pick one protocol, draw it from memory, then run the **11-point analysis checklist** (guide §14).

## Exam-day technique
* **4 h for 100 %, about 2.4 min per %.** Part I: 7 × ~12 min. Part II: ~95 min. Part III: ~60 min. Keep 10 min spare.
* Part I answers: **2–5 sentences that explain *why***. No bare definitions.
* Draw protocols with **two columns, tildes on received values, and ⟨…, [ ]⟩_K notation**, as in the lab.
* FSMs: label **every transition Event [guard] / Action**, mark start and terminal states, list the events separately, and mention timers and retry counters.
* For "show that X is (not) possible" questions: state the attacker's knowledge, what they would need, and why that reduces to a hard problem (DLP/CDH/DDH) or to an online-only test.
* Write legibly. The professor explicitly asks for it.

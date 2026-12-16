/* Extra questions from older exams (TTM4137 collection) and supplementary drills.
   Add your own questions here in the same format; they appear in Practice automatically. */
TTM.questions.push(
{id:'x1',topic:'sae',diff:3,part:'III',type:'text',src:'old exam',ref:'sae#offline',pts:5,q:'(2019, EC Dragonfly with E = −m·P, P = f(PWD)) Suppose the elliptic-curve discrete logarithm problem were easy. How could an attacker who recorded one run recover the password?',
 model:'For each guessed password the attacker computes P′ = f(PWD′). With an easy EC-DLP, she solves E = −m′·P′ for m′, then gets r′ = s − m′ and computes the key / confirm value and compares it with the recorded one. A match reveals the password (and the key). So the offline resistance rests on the hardness of the DLP.',
 rubric:['Guess ⇒ candidate P′','Easy DLP ⇒ m′ from E','r′ = s − m′ ⇒ compute K / confirm','Compare with recording ⇒ password']},
{id:'x2',topic:'sae',diff:3,part:'III',type:'text',src:'old exam',ref:'sae#offline',pts:5,q:'(2019) A broken PRNG makes both masks constant: mA = mB = VAL. What are the consequences?',
 model:'r = s − VAL becomes public for anyone who knows VAL. With a guessed password the attacker computes the element and then the key directly from the public commits, so offline dictionary attacks return and there is no forward secrecy. If r also repeats, sessions become linkable and keys repeat.',
 rubric:['r computable from s','Offline dictionary attack possible','No forward secrecy']},
{id:'x3',topic:'mobile',diff:3,part:'III',type:'text',src:'old exam',ref:'mobile#eps',pts:5,q:'(2021) What if f2 = f3 = f4 = f5 in EPS-AKA?',
 model:'Then RES = CK = IK = AK. RES is sent in clear over the radio, so the cipher and integrity keys and the anonymity key become public: a total break of confidentiality and integrity, and SQN is no longer hidden.',
 rubric:['RES = CK = IK = AK','RES sent in clear','Keys public ⇒ total break']},
{id:'x4',topic:'mobile',diff:3,part:'III',type:'text',src:'old exam',ref:'mobile#eps',pts:5,q:'(2021) What if RAND is a constant in EPS-AKA? Can an attacker impersonate the UE?',
 model:'RES = f2(K, RAND) is then constant, so a recorded RES passes the RES = XRES check. But the attacker does not know K, so she cannot compute CK, IK or K<sub>ASME</sub> and fails at the integrity-protected Security Mode Command. CK and IK are identical every time; K<sub>ASME</sub> still varies with SQN⊕AK. If SQN were also constant, a correct USIM would reject the stale SQN.',
 rubric:['RES constant ⇒ replay passes RES check','No K ⇒ no keys ⇒ fails at SMC','CK/IK repeat; K_ASME varies with SQN']},
{id:'x5',topic:'crypto',diff:2,part:'I',type:'num',src:'new',ref:'crypto#rng',q:'Birthday bound: after roughly how many random 32-bit challenges do you expect a repeat? (Give 2^16 as a number.)',ans:65536,tol:0.01,unit:'challenges',sol:'2^(32/2) = 2^16 = 65 536 – why the lab\'s 32-bit challenges are too short.'},
{id:'x6',topic:'hs',diff:3,part:'III',type:'text',src:'new',ref:'hs#offline',pts:8,q:'Variant: the 4WHS is extended with ephemeral DH: m1 carries g^a, m2 carries g^b, and K = prf(PMK, g^ab, S, A, nA, nS). Does it give forward secrecy? Does it stop offline dictionary attacks?',
 model:'<b>FS: yes</b>, if a and b are erased: a later PMK leak doesn\'t give g<sup>ab</sup>. <b>Passive</b> offline attack: blocked, since the key depends on g<sup>ab</sup>. <b>Active</b>: an attacker posing as the AP chooses a herself, receives one m2, knows g<sup>ab</sup>, and can then test every password guess offline against m2\'s tag. So PSK + DH is <b>not a PAKE</b>; only binding the password into the exchange itself (SAE) prevents that.',
 rubric:['FS yes (ephemerals erased)','Passive offline blocked','Active fake AP gets one tagged m2 ⇒ offline test','Conclusion: not a PAKE']}
);

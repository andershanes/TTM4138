/* TTM4138 exam studio – application logic. Content lives in chapters.js, questions.js and extra.js. */
{
const T = window.TTM;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const app = $('#app');
const QBY = Object.fromEntries(T.questions.map(q => [q.id, q]));
const CH = Object.fromEntries(T.chapters.map(c => [c.id, c]));
const TOP = Object.fromEntries(T.topics.map(t => [t.id, t]));
const pad = n => String(n).padStart(2, '0');
const dstr = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const today = () => dstr(new Date());
const pd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = pd(s); d.setDate(d.getDate() + n); return dstr(d); };
const dayDiff = (a, b) => Math.round((pd(b) - pd(a)) / 864e5);
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const seeded = seed => () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const strip = h => String(h).replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim();
const EXAM_AT = new Date(T.exam.date);

/* ---------------- state & persistence ---------------- */
const KEY = 'ttm4138-studio-v1';
const blank = () => ({v:1, upd:0, xp:0, days:{}, att:{}, flags:{}, favs:{}, fq:{}, notes:{}, cards:{}, custom:[], exams:[], read:{}, ach:{}, pomos:0, set:{mode:'expert'}, rq:{}, txt:{}, daily:{}, labs:{}, rev:0});
let S = blank();
try { const j = JSON.parse(localStorage.getItem(KEY) || 'null'); if (j && j.v) S = Object.assign(blank(), j); } catch (e) {}
let dbDoc = null, dbReady = false, dbBusy = false, dbAgain = false, saveT = null;
function save() {
  S.upd = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
  clearTimeout(saveT); saveT = setTimeout(pushDb, 2500);
}
async function pushDb() {
  if (!dbDoc || !dbReady) return;
  if (dbBusy) { dbAgain = true; return; }
  dbBusy = true;
  try { await dbDoc.set({json: JSON.stringify(S), upd: S.upd}); } catch (e) {}
  dbBusy = false; if (dbAgain) { dbAgain = false; pushDb(); }
}
(async () => {
  try {
    if (!window.claude || !window.claude.use) return;
    const [u, db] = await Promise.all([window.claude.use('user'), window.claude.use('db')]);
    if (!u || !db) return;
    const id = await u.id(); if (!id) return;
    dbDoc = db.doc('data/users/' + id + '/state');
    const snap = await dbDoc.get();
    if (snap.exists) {
      const r = snap.data();
      if ((r.upd || 0) > (S.upd || 0)) { S = Object.assign(blank(), JSON.parse(r.json)); try { localStorage.setItem(KEY, r.json); } catch (e) {} route(); toast('Progress synced from your account'); }
      dbReady = true; if (S.upd > (r.upd || 0)) pushDb();
    } else if (!(snap.metadata && snap.metadata.fromCache)) { dbReady = true; if (S.upd) pushDb(); }
  } catch (e) {}
})();

/* ---------------- gamification ---------------- */
const level = xp => Math.floor(Math.sqrt(xp / 60)) + 1;
const lvlXp = l => (l - 1) ** 2 * 60;
function active() { const d = today(); S.days[d] = (S.days[d] || 0) + 1; }
function streak() { let n = 0, d = today(); if (!S.days[d]) d = addDays(d, -1); while (S.days[d]) { n++; d = addDays(d, -1); } return n; }
function gain(x, why) { const before = level(S.xp); S.xp += Math.round(x); active(); if (level(S.xp) > before) toast('Level ' + level(S.xp) + ' reached'); else if (why) toast('+' + Math.round(x) + ' XP · ' + why); checkAch(); save(); }
const ACH = [
 ['first','First answer','Answer any question',()=>Object.keys(S.att).length>0],
 ['ten','Ten right','10 questions answered with ≥ 80 %',()=>Object.values(S.att).filter(a=>a[a.length-1].s>=.8).length>=10],
 ['fifty','Half-century','50 different questions attempted',()=>Object.keys(S.att).length>=50],
 ['s3','Three-day streak','Study three days in a row',()=>streak()>=3],
 ['s7','Week of focus','Seven-day streak',()=>streak()>=7],
 ['read','Cover to cover','Mark every chapter as understood',()=>T.chapters.every(c=>S.read[c.id])],
 ['exam','Exam rehearsal','Finish a mock exam',()=>S.exams.length>0],
 ['exam80','Distinction','Score ≥ 80 % on a mock exam',()=>S.exams.some(e=>e.pct>=80)],
 ['hard','Malice-proof','Finish a hard-mode exam',()=>S.exams.some(e=>e.mode==='hard')],
 ['cards','Card shark','100 flashcard reviews',()=>S.rev>=100],
 ['labs','Lab rat','Run every interactive lab',()=>LABS.every(l=>S.labs[l[0]])],
 ['pomo','Deep work','Complete four focus sessions',()=>S.pomos>=4],
 ['night','Night owl','Study after 23:00',()=>S.ach.night||new Date().getHours()>=23],
 ['malice','Malice is the network','Find the hidden attacker mode',()=>!!S.ach.malice],
 ['cracked','Offline attacker','Type the password your group cracked',()=>!!S.ach.cracked]
];
function checkAch() { for (const [id, name, , f] of ACH) { if (!S.ach[id] || S.ach[id] === true) { let ok = false; try { ok = f(); } catch (e) {} if (ok && typeof S.ach[id] !== 'string') { S.ach[id] = today(); toast('Achievement: ' + name); } } } }

/* ---------------- learning model ---------------- */
function lastScore(id) { const a = S.att[id]; if (!a || !a.length) return null; const l = a.slice(-2); return l.reduce((s, x) => s + x.s, 0) / l.length; }
const qsOf = t => T.questions.filter(q => q.topic === t);
const cardsAll = () => T.cards.map((c, i) => ({id:'c' + i, f:c[0], b:c[1], t:c[2]})).concat(S.custom.map(c => ({id:c.id, f:c.f, b:c.b, t:c.t, own:1})));
function mastery(t) {
  const qs = qsOf(t); if (!qs.length) return 0;
  const qm = qs.reduce((s, q) => s + (lastScore(q.id) || 0), 0) / qs.length;
  const cs = cardsAll().filter(c => c.t === t);
  const cm = cs.length ? cs.reduce((s, c) => { const st = S.cards[c.id]; return s + (st ? Math.min(1, st.reps / 3) : 0); }, 0) / cs.length : qm;
  return Math.min(1, .72 * qm + .2 * cm + (S.read[t] ? .08 : 0));
}
function overall() { const w = T.topics.reduce((s, t) => s + t.w, 0); return T.topics.reduce((s, t) => s + t.w * mastery(t.id), 0) / w; }
function record(id, score, quiet) {
  const q = QBY[id]; S.att[id] = (S.att[id] || []).slice(-7).concat([{t: Date.now(), s: Math.round(score * 100) / 100}]);
  const r = S.rq[id];
  if (score < .7) S.rq[id] = {due: addDays(today(), 1), int: 1};
  else if (r) { const int = Math.round(r.int * 2.6); if (int > 21) delete S.rq[id]; else S.rq[id] = {due: addDays(today(), int), int}; }
  if (new Date().getHours() >= 23) S.ach.night = S.ach.night || true;
  gain(4 + 8 * (q ? q.diff : 1) * score, quiet ? null : score >= .8 ? 'well done' : 'logged');
}
const dueQs = () => Object.entries(S.rq).filter(([id, r]) => QBY[id] && r.due <= today()).map(([id]) => id);
function dueCards() { const t = today(); return cardsAll().filter(c => { const s = S.cards[c.id]; return !s || s.due <= t; }); }
function smartSet(n = 10, topic) {
  const out = shuffle(dueQs().filter(id => !topic || QBY[id].topic === topic)).slice(0, 3);
  const pr = T.topics.map(t => ({t: t.id, p: t.w * (1.15 - mastery(t.id)) + Math.random() * 2}));
  let guard = 0;
  while (out.length < n && guard++ < 200) {
    const tp = topic || pr.sort((a, b) => b.p - a.p)[out.length % 4].t;
    const m = mastery(tp), target = m < .35 ? 1 : m < .7 ? 2 : 3;
    const cand = qsOf(tp).filter(q => !out.includes(q.id) && (lastScore(q.id) === null || lastScore(q.id) < .85));
    const pool = cand.length ? cand : qsOf(tp).filter(q => !out.includes(q.id));
    if (!pool.length) { pr.forEach(x => { if (x.t === tp) x.p = -1; }); if (topic) break; continue; }
    pool.sort((a, b) => Math.abs(a.diff - target) - Math.abs(b.diff - target) + (Math.random() - .5));
    out.push(pool[0].id); pr.forEach(x => { if (x.t === tp) x.p *= .55; });
  }
  return out;
}
function recommend() {
  const r = [], dq = dueQs().length, dc = dueCards().length;
  const weak = T.topics.map(t => ({t, m: mastery(t.id)})).sort((a, b) => (a.m - b.m) * 10 + (b.t.w - a.t.w) * .1);
  if (dq) r.push(['Review ' + dq + ' question' + (dq > 1 ? 's' : '') + ' you missed', '#review']);
  if (dc) r.push(['Flashcards due: ' + dc, '#cards']);
  const w0 = weak[0];
  r.push(['Weakest topic: ' + w0.t.name + ' (' + Math.round(w0.m * 100) + ' %) – read, then practise', '#ch-' + T.chapters.find(c => c.topic === w0.t.id).id]);
  if (!S.exams.length && overall() > .25) r.push(['Try your first mock exam', '#exam']);
  if (S.exams.length && S.exams[S.exams.length - 1].pct < 65) r.push(['Last mock exam ' + S.exams[S.exams.length - 1].pct + ' % – drill Part II FSMs', '#ch-fsm']);
  return r.slice(0, 4);
}

/* ---------------- ui helpers ---------------- */
function toast(m) { const d = document.createElement('div'); d.textContent = m; $('#toast').append(d); setTimeout(() => d.remove(), 2600); }
function dlg(html) { $('#dlg').innerHTML = html; $('#ovDlg').classList.add('on'); const f = $('#dlg button, #dlg input, #dlg textarea'); if (f) f.focus(); }
function closeDlg() { $('#ovDlg').classList.remove('on'); }
$('#ovDlg').addEventListener('click', e => { if (e.target.id === 'ovDlg' || e.target.closest('[data-close]')) closeDlg(); });
const bar = (v, c) => `<div class=bar><i style="width:${Math.round(v * 100)}%;${c ? 'background:' + c : ''}"></i></div>`;
const tname = t => TOP[t] ? TOP[t].name : t;
const srcPill = s => s === '2025 exam' ? '<span class="pill ok">2025 exam</span>' : s === 'old exam' ? '<span class=pill>Older exam</span>' : '<span class=pill>New question</span>';
const diffPill = d => '<span class=pill>' + ['', 'Basic', 'Exam level', 'Advanced'][d] + '</span>';

/* ---------------- navigation ---------------- */
const NAV = [['home','Home'],['learn','Learn'],['practice','Practice'],['exam','Exam'],['cards','Cards'],['labs','Labs'],['review','Review'],['plan','Plan'],['map','Map'],['glossary','Glossary'],['formulas','Formulas'],['progress','Progress']];
$('#nav').innerHTML = NAV.map(([h, n]) => `<a href="#${h}" data-v="${h}">${n}</a>`).join('');
{ const nv = $('#nav'), fit = () => nv.classList.toggle('more', nv.scrollWidth - nv.clientWidth - nv.scrollLeft > 4); nv.addEventListener('scroll', fit, {passive: true}); addEventListener('resize', fit); setTimeout(fit, 300); }
let cur = '', session = null, timerI = null;
function route() {
  const h = (location.hash || '#home').slice(1);
  const v = h.startsWith('ch-') ? 'chapter' : h;
  $$('#nav a').forEach(a => a.classList.toggle('on', a.dataset.v === v || (v === 'chapter' && a.dataset.v === 'learn')));
  clearInterval(timerI); if (heroStop) heroStop();
  const f = VIEWS[v] || VIEWS.home;
  app.innerHTML = '<div class=view>' + f(h) + '</div>';
  cur = v; if (AFTER[v]) AFTER[v](h);
  window.scrollTo(0, 0);
}
addEventListener('hashchange', route);
const go = h => { if (location.hash === '#' + h) route(); else location.hash = h; };
$('#logo').addEventListener('click', () => { go('home'); egg.logo = (egg.logo || 0) + 1; if (egg.logo === 7) { toast('IFF: friend recognised. Challenge answered.'); egg.logo = 0; } });

/* ---------------- views ---------------- */
const VIEWS = {}, AFTER = {};
let heroStop = null;

VIEWS.home = () => {
  const ms = EXAM_AT - Date.now(), days = Math.max(0, Math.floor(ms / 864e5)), hrs = Math.max(0, Math.floor(ms / 36e5) % 24);
  const lv = level(S.xp), pct = (S.xp - lvlXp(lv)) / (lvlXp(lv + 1) - lvlXp(lv));
  const rec = recommend(), dq = dueCards().length;
  const daily = dailyIds(), dd = S.daily[today()] || [];
  return `<section class=hero>
   <div><span class="pill acc">${esc(T.exam.length)} · ${esc(T.exam.aids)}</span>
    <h1 style="margin-top:14px">TTM4138 exam studio</h1>
    <p class=muted style="font-size:18px;max-width:52ch">Wireless network security: learn every syllabus topic, drill the 2025-style questions, rehearse the full four-hour exam, and let the studio steer you to your weakest topics.</p>
    <div class=count><div class=k><b>${days}</b><small>days ${hrs} h to the exam</small></div>
     <div class=m><b>${Math.round(overall() * 100)} %</b><small>overall mastery</small></div>
     <div class=m><b>${streak()}</b><small>day streak</small></div></div>
    <div class=row><a class="btn p" href="#practice" data-smart=1>Smart practice</a><a class=btn href="#exam">Mock exam</a><a class=btn href="#cards">Flashcards${dq ? ' · ' + dq + ' due' : ''}</a></div>
    <div style="margin-top:18px;max-width:420px"><div class="row small"><span>Level ${lv}</span><span class=sp></span><span class=muted>${S.xp} XP</span></div>${bar(pct)}</div>
   </div>
   <div><div class=stage id=stage><canvas id=cv aria-label="Interactive radio range scene: drag the attacker antenna"></canvas><div class=readout id=ro></div></div>
    <p class="small muted" style="margin-top:8px">Drag Malice's 24 dBi antenna. Received power follows the free-space path loss formula from chapter 1 (AP 20 dBm, 2.4 GHz).</p></div>
  </section>
  <section class=band style="padding-top:8px"><div class=grid>
   <div class=card><h3>Next best steps</h3>${rec.map(r => `<p><a href="${r[1]}">${esc(r[0])}</a></p>`).join('')}</div>
   <div class=card><h3>Daily challenge</h3><p class="muted small">Three auto-graded questions, new every day. ${dd.length >= 3 ? '<span class="pill ok">Completed</span>' : dd.length + ' / 3 done'}</p>${daily.map(id => `<p class=small>${dd.includes(id) ? '✓ ' : ''}${esc(QBY[id].q.slice(0, 80))}…</p>`).join('')}<button class="btn s a" data-act=daily>Start challenge</button></div>
   <div class=card><h3>The exam</h3>${T.exam.parts.map(p => `<div class="row small" style="margin-top:8px"><b>Part ${p.p}</b><span class=muted>${esc(p.name)}</span><span class=sp></span><span>${p.w} %</span></div>${bar(p.w / 40)}`).join('')}<p class="small muted" style="margin-top:12px">Structure as in 2025; the professor expects 2026 to be "quite similar".</p></div>
  </div></section>
  <section class=band style="padding-top:0"><div class=row><h2 style="margin:0">Mastery by topic</h2><span class=sp></span><a class="btn s" href="#map">Concept map</a></div>
   <div style="margin-top:12px">${T.topics.map(t => { const m = mastery(t.id); return `<button class=trow data-go="ch-${T.chapters.find(c => c.topic === t.id).id}"><span class=n>${esc(t.name)}</span>${bar(m, m < .4 ? 'var(--bad)' : m < .75 ? 'var(--acc)' : 'var(--ok)')}<span class=v>${Math.round(m * 100)}%</span></button>`; }).join('')}</div></section>`;
};
AFTER.home = () => { heroStop = hero($('#cv'), $('#ro')); };

function dailyIds() { const r = seeded(dayDiff('2026-01-01', today()) + 7); const pool = T.questions.filter(q => q.type !== 'text'); const out = []; while (out.length < 3) { const q = pool[Math.floor(r() * pool.length)]; if (!out.includes(q.id)) out.push(q.id); } return out; }

/* ---- hero scene ---- */
function hero(cv, ro) {
  if (!cv) return null;
  const ctx = cv.getContext('2d');
  const probe = document.createElement('i'); probe.style.display = 'none'; document.body.append(probe);
  const col = v => { probe.style.color = 'var(' + v + ')'; return getComputedStyle(probe).color; };
  let W = 0, H = 0, run = true, raf = 0;
  const ap = {x: .3, y: .66}, atk = {x: .8, y: .4};
  const devs = [{x: .16, y: .6, k: 'laptop'}, {x: .78, y: .66, k: 'phone'}, {x: .5, y: .54, k: 'phone'}];
  const SCALE = 900;
  const sz = () => { const r = cv.getBoundingClientRect(), d = devicePixelRatio || 1; W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
  const rs = new ResizeObserver(() => { sz(); if (reduced) draw(0); }); rs.observe(cv); sz();
  const dist = () => { const dx = (atk.x - ap.x) * W, dy = (atk.y - ap.y) * H / .42; return Math.max(1, Math.hypot(dx, dy) / W * SCALE); };
  function info() {
    const d = dist(), fspl = 40 + 20 * Math.log10(d), iso = 20 - fspl, yagi = iso + 24, ok = yagi > -85;
    ro.innerHTML = `<span>Distance <b>${d.toFixed(0)} m</b></span><span>Path loss <b>${fspl.toFixed(1)} dB</b></span><span>Plain antenna <b>${iso.toFixed(1)} dBm</b></span><span style="${ok ? 'border-color:var(--bad)' : ''}">24 dBi yagi <b>${yagi.toFixed(1)} dBm</b> · ${ok ? 'Malice decodes every frame' : 'below sensitivity'}</span>`;
    return ok;
  }
  function draw(t) {
    const ink = col('--ink'), acc = col('--acc'), bad = col('--bad'), line = col('--line'), bg = col('--bg');
    ctx.clearRect(0, 0, W, H);
    const hz = H * .22;
    ctx.strokeStyle = line; ctx.lineWidth = 1;
    for (let i = -12; i <= 12; i++) { ctx.beginPath(); ctx.moveTo(W / 2 + i * W * .02, hz); ctx.lineTo(W / 2 + i * W * .16, H); ctx.stroke(); }
    for (let j = 0; j < 9; j++) { const y = hz + (H - hz) * ((j / 8) ** 1.8); ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    const px = ap.x * W, py = ap.y * H;
    for (let k = 0; k < 5; k++) {
      const ph = ((t / 2600) + k / 5) % 1, r = ph * W * .95;
      ctx.strokeStyle = acc; ctx.globalAlpha = (1 - ph) * .55; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(px, py, r, r * .42, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    const ax = atk.x * W, ay = atk.y * H, ok = info();
    ctx.setLineDash([6, 6]); ctx.strokeStyle = ok ? bad : line; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(px, py - 30); ctx.lineTo(ax, ay - 34); ctx.stroke(); ctx.setLineDash([]);
    for (const d of devs) {
      const x = d.x * W, y = d.y * H;
      ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.beginPath(); ctx.ellipse(x + 4, y + 4, 22, 6, 0, 0, 7); ctx.fill();
      ctx.fillStyle = ink;
      if (d.k === 'laptop') { ctx.fillRect(x - 20, y - 26, 40, 26); ctx.fillStyle = acc; ctx.fillRect(x - 16, y - 22, 32, 18); ctx.fillStyle = ink; ctx.fillRect(x - 25, y, 50, 4); }
      else { ctx.beginPath(); ctx.roundRect(x - 9, y - 30, 18, 32, 4); ctx.fill(); ctx.fillStyle = acc; ctx.fillRect(x - 6, y - 26, 12, 22); }
    }
    ctx.fillStyle = 'rgba(0,0,0,.16)'; ctx.beginPath(); ctx.ellipse(px + 6, py + 6, 44, 11, 0, 0, 7); ctx.fill();
    ctx.fillStyle = ink; ctx.beginPath(); ctx.roundRect(px - 36, py - 18, 72, 20, 7); ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(px - 24, py - 16); ctx.lineTo(px - 30, py - 52); ctx.moveTo(px + 24, py - 16); ctx.lineTo(px + 30, py - 52); ctx.stroke();
    ctx.fillStyle = '#ffd84a'; ctx.beginPath(); ctx.arc(px + 22, py - 8, 3, 0, 7); ctx.fill();
    ctx.fillStyle = ok ? bad : ink; ctx.strokeStyle = ok ? bad : ink; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(ax, ay - 30); ctx.lineTo(ax - 16, ay + 8); ctx.moveTo(ax, ay - 30); ctx.lineTo(ax + 16, ay + 8); ctx.moveTo(ax, ay - 30); ctx.lineTo(ax, ay + 8); ctx.stroke();
    const dx = px - ax, dy = py - ay, a = Math.atan2(dy, dx);
    ctx.save(); ctx.translate(ax, ay - 34); ctx.rotate(a); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(34, 0); ctx.stroke();
    ctx.lineWidth = 2; for (let i = 0; i < 6; i++) { const x = -14 + i * 9, l = 12 - i; ctx.beginPath(); ctx.moveTo(x, -l); ctx.lineTo(x, l); ctx.stroke(); } ctx.restore();
    ctx.font = '600 13px Inter, sans-serif'; ctx.textAlign = 'center';
    const lab = (s, x, y, c) => { const w = ctx.measureText(s).width + 14; ctx.fillStyle = bg; ctx.globalAlpha = .9; ctx.beginPath(); ctx.roundRect(x - w / 2, y - 15, w, 22, 8); ctx.fill(); ctx.globalAlpha = 1; ctx.fillStyle = c; ctx.fillText(s, x, y); };
    lab('Access point · 20 dBm', px, py + 30, ink); lab('Malice · 24 dBi yagi', ax, ay + 30, ok ? bad : ink); lab('Station', devs[0].x * W, devs[0].y * H + 24, ink);
  }
  const loop = t => { if (!run) return; draw(t); raf = requestAnimationFrame(loop); };
  if (reduced) draw(0); else raf = requestAnimationFrame(loop);
  let drag = false;
  const pos = e => { const r = cv.getBoundingClientRect(); atk.x = Math.min(.96, Math.max(.04, (e.clientX - r.left) / r.width)); atk.y = Math.min(.92, Math.max(.3, (e.clientY - r.top) / r.height)); if (reduced) draw(0); };
  cv.addEventListener('pointerdown', e => { drag = true; cv.setPointerCapture(e.pointerId); pos(e); });
  cv.addEventListener('pointermove', e => { if (drag) pos(e); });
  cv.addEventListener('pointerup', () => drag = false);
  return () => { run = false; cancelAnimationFrame(raf); rs.disconnect(); probe.remove(); heroStop = null; };
}

/* ---- learn ---- */
VIEWS.learn = () => `<section class=band><div class=row><div><h1>Compendium</h1><p class=muted style="max-width:62ch">${T.chapters.length} chapters built from the lectures, the lab description, your group's report, the course rundown, the two best essays and the 2025 exam with solutions.</p></div><span class=sp></span>
 <div class=row role=group aria-label="Explanation depth"><button class="btn s" data-act=mode data-m=simple aria-pressed=${S.set.mode === 'simple'}>Explain simply</button><button class="btn s" data-act=mode data-m=expert aria-pressed=${S.set.mode !== 'simple'}>Expert mode</button></div></div>
 <p class=small>Sources: <i class=sc>course material</i> <i class=so>official 2025 solution</i> <i class=sm>own analysis / supplementary – argue it, don't quote it as course fact</i></p>
 <div class=grid style="margin-top:18px">${T.chapters.map((c, i) => { const m = mastery(c.topic); return `<a class=card href="#ch-${c.id}"><div class=row><span class=pill>Chapter ${i + 1}</span>${S.read[c.id] ? '<span class="pill ok">Understood</span>' : ''}${S.favs[c.id] ? '<span class="pill hi">Starred</span>' : ''}</div><h3 style="margin-top:12px">${esc(c.title)}</h3><p class="muted small">${esc(c.lead)}</p>${bar(m)}<p class="small muted" style="margin:6px 0 0">Mastery ${Math.round(m * 100)} % · ${qsOf(c.topic).length} questions</p></a>`; }).join('')}</div></section>`;

VIEWS.chapter = h => {
  const c = CH[h.slice(3)]; if (!c) return VIEWS.learn();
  const i = T.chapters.indexOf(c), simple = S.set.mode === 'simple';
  const prev = T.chapters[i - 1], next = T.chapters[i + 1];
  const secs = c.sections.map(s => simple ? `<details id="s-${s.id}"><summary>${esc(s.t)}</summary>${s.h}</details>` : `<section id="s-${s.id}"><h2>${esc(s.t)}</h2>${wrapTables(s.h)}</section>`).join('');
  return `<div class=layout><aside class=toc><a href="#learn">← All chapters</a><hr style="border:0;border-top:1px solid var(--line)">${c.sections.map(s => `<button data-jump="s-${s.id}">${esc(s.t)}</button>`).join('')}<button data-jump=s-sum>Summary &amp; pitfalls</button><button data-jump=s-notes>My notes</button></aside>
  <article class=band><span class=pill>Chapter ${i + 1} · ${esc(tname(c.topic))}</span>
   <h1 style="margin-top:12px">${esc(c.title)}</h1><p class=muted style="font-size:18px">${esc(c.lead)}</p>
   <div class=row><button class="btn s" data-act=fav data-id="${c.id}" aria-pressed=${!!S.favs[c.id]}>${S.favs[c.id] ? 'Starred' : 'Star chapter'}</button><button class="btn s" data-act=mode data-m=${simple ? 'expert' : 'simple'}>${simple ? 'Switch to expert mode' : 'Explain simply'}</button><a class="btn s a" href="#practice" data-topic="${c.topic}">Practise this topic</a></div>
   <div class=plain><b>In plain words.</b> ${esc(c.simple)}</div>
   ${secs}
   <section id=s-sum><h2>Summary</h2><ul>${c.summary.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
    <h3>Common misunderstandings</h3><ul>${c.pitfalls.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
    <div class=card><b>Memory hook:</b> ${esc(c.mnemonic)}</div>
    <h3>Connected topics</h3><div class=row>${c.links.map(l => CH[l] ? `<a class="btn s" href="#ch-${l}">${esc(CH[l].title)}</a>` : '').join('')}</div></section>
   <section id=s-notes class=notes><h2>My notes</h2><textarea id=note data-id="${c.id}" placeholder="Write it in your own words – the professor's best advice for the handwritten compendium.">${esc(S.notes[c.id] || '')}</textarea><p class="small muted">Saved automatically.</p></section>
   <section><div class=row><button class="btn ${S.read[c.id] ? '' : 'p'}" data-act=read data-id="${c.id}">${S.read[c.id] ? 'Marked as understood' : 'Mark as understood (+25 XP)'}</button><span class=sp></span>${prev ? `<a class=btn href="#ch-${prev.id}">← ${esc(prev.title.split(':')[0])}</a>` : ''}${next ? `<a class=btn href="#ch-${next.id}">${esc(next.title.split(':')[0])} →</a>` : ''}</div></section>
  </article></div>`;
};
const wrapTables = h => h.replace(/<table>/g, '<div class=tw><table>').replace(/<\/table>/g, '</table></div>');

/* ---- questions ---- */
function qHTML(q, o = {}) {
  const ord = o.ord || q.opts && q.opts.map((_, i) => i);
  const st = o.state || {};
  const exam = o.mode === 'exam' && !o.done;
  let body = '';
  if (q.type === 'mcq') {
    body = ord.map((oi, k) => { const op = q.opts[oi]; let cl = ''; if (st.pick === oi) cl = 'sel'; if (st.checked) { if (op.ok) cl = 'ok'; else if (st.pick === oi) cl = 'bad'; }
      return `<button class="opt ${cl}" data-act=pick data-q="${q.id}" data-i="${oi}" ${st.checked ? 'disabled' : ''}><span class=key>${k + 1}</span><span>${esc(op.t)}${st.checked ? `<span class=why>${esc(op.why)}</span>` : ''}</span></button>`; }).join('');
    if (st.checked) body += `<div class="fb ${q.opts[st.pick] && q.opts[st.pick].ok ? 'ok' : 'bad'}"><b>${q.opts[st.pick] && q.opts[st.pick].ok ? 'Correct.' : 'Not quite.'}</b> The reasoning for every option is shown above.</div>`;
  } else if (q.type === 'num') {
    body = `<div class=row><input type=text inputmode=decimal id="n-${q.id}" data-q="${q.id}" class=numin value="${esc(st.val || '')}" placeholder="Your answer" style="max-width:200px" ${st.checked ? 'disabled' : ''}><span class=muted>${esc(q.unit || '')}</span>${exam || st.checked ? '' : `<button class="btn s p" data-act=checknum data-q="${q.id}">Check</button>`}</div>`;
    if (st.checked) { const ok = numOk(q, st.val); body += `<div class="fb ${ok ? 'ok' : 'bad'}"><b>${ok ? 'Correct.' : 'Answer: ' + q.ans + ' ' + esc(q.unit || '')}</b> ${esc(q.sol)}</div>`; }
  } else {
    body = `<textarea data-q="${q.id}" class=txtin placeholder="Write your answer as you would on the exam: definition → mechanism → example → consequence." ${st.checked && o.mode !== 'exam' ? '' : ''}>${esc(st.val || '')}</textarea>`;
    if (!exam) {
      if (!st.checked) body += `<div class=qact><button class="btn s p" data-act=reveal data-q="${q.id}">Reveal model answer</button></div>`;
      else body += `<div class="fb n"><b>Model answer</b><p style="margin:.4em 0 0">${q.model}</p></div><div class=rub style="margin-top:10px"><b>Self-assess against the marking points</b>${q.rubric.map((r, i) => `<label><input type=checkbox data-rub="${q.id}" data-i="${i}" ${st.rub && st.rub[i] ? 'checked' : ''}> ${esc(r)}</label>`).join('')}${st.scored ? `<div class="fb ${st.score >= .7 ? 'ok' : 'bad'}">Scored ${Math.round(st.score * 100)} %</div>` : `<button class="btn s a" data-act=score data-q="${q.id}">Save my score</button>`}</div>`;
    }
  }
  const flag = !!S.flags[q.id], fav = !!S.fq[q.id];
  return `<div class=q id="q-${q.id}"><div class=meta>${o.num ? `<span class="pill acc">${esc(o.num)}</span>` : ''}<span class=pill>${esc(tname(q.topic))}</span>${diffPill(q.diff)}<span class=pill>Part ${q.part}</span>${srcPill(q.src)}${o.pts ? `<span class=pill>${o.pts} %</span>` : ''}</div>
   <div class=stem>${esc(q.q)}</div>${body}
   <div class=qact><button class="btn s" data-act=syl data-q="${q.id}" aria-expanded=false>Show syllabus</button><button class="btn s flag" data-act=flag data-q="${q.id}" aria-pressed=${flag}>${flag ? 'Marked uncertain' : 'Mark uncertain'}</button><button class="btn s g" data-act=favq data-q="${q.id}" aria-pressed=${fav}>${fav ? 'Saved' : 'Save'}</button>${o.extra || ''}</div><div class=sylbox></div></div>`;
}
const numOk = (q, v) => { const x = parseFloat(String(v || '').replace(',', '.').replace(/\s/g, '')); if (isNaN(x)) return false; return q.tol ? Math.abs(x - q.ans) <= Math.abs(q.ans) * q.tol + 1e-9 : Math.abs(x - q.ans) < 1e-9; };
function sylHTML(q) {
  const [cid, sid] = q.ref.split('#'), c = CH[cid]; if (!c) return '';
  const s = c.sections.find(x => x.id === sid) || c.sections[0];
  const fm = T.formulas.flatMap(g => g.f).filter(f => strip(s.h).includes(f[0].split(' ')[0]));
  return `<div class=syl><div class=row><span class="pill acc">Syllabus · ${esc(c.title)}</span><span class=sp></span><a class="btn s" href="#ch-${c.id}">Open full chapter</a></div><h3 style="margin-top:12px">${esc(s.t)}</h3><div class=plain><b>In plain words.</b> ${esc(c.simple)}</div>${wrapTables(s.h)}${fm.length ? `<h4>Related formulas</h4>${fm.map(f => `<div class=formula>${esc(f[0])}: ${esc(f[1])}</div>`).join('')}` : ''}<h4>Key points</h4><ul>${c.summary.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`;
}

/* ---- practice ---- */
let filt = {topic: '', diff: '', type: '', part: '', src: '', only: ''};
VIEWS.practice = () => {
  if (session && session.kind !== 'exam') return sessionHTML();
  const n = filtered().length;
  return `<section class=band><h1>Practice</h1><p class=muted style="max-width:64ch">${T.questions.length} questions: every 2025 exam question, older exam what-ifs and new questions written for each syllabus topic. Multiple-choice and numeric answers are graded automatically; written answers are graded by you against marking points, exactly like the exam.</p>
  <div class=grid style="margin:18px 0"><button class=card data-act=smart><h3>Smart practice</h3><p class="muted small">Adaptive: missed questions first, then your weakest high-weight topics at the right difficulty.</p><span class="pill acc">10 questions</span></button>
   <button class=card data-act=quick><h3>Quick quiz</h3><p class="muted small">Ten random auto-graded questions in a few minutes. Good for warm-ups.</p><span class=pill>Auto-graded</span></button>
   <button class=card data-act=daily><h3>Daily challenge</h3><p class="muted small">Three questions, same for everyone today, +30 XP bonus.</p><span class=pill>${(S.daily[today()] || []).length}/3 done</span></button></div>
  <h2>Build your own set</h2><div class="row ctl">
   ${sel('topic', 'All topics', T.topics.map(t => [t.id, t.name]))}${sel('diff', 'Any difficulty', [['1','Basic'],['2','Exam level'],['3','Advanced']])}
   ${sel('type', 'Any type', [['mcq','Multiple choice'],['num','Numeric'],['text','Written']])}${sel('part', 'Any part', [['I','Part I'],['II','Part II'],['III','Part III']])}
   ${sel('src', 'Any source', [['2025 exam','2025 exam'],['old exam','Older exams'],['new','New']])}${sel('only', 'All questions', [['unseen','Not attempted'],['wrong','Below 70 %'],['flag','Marked uncertain'],['fav','Saved']])}
   <button class="btn a" data-act=startf>Start ${n} question${n === 1 ? '' : 's'}</button></div>
  <h2 style="margin-top:32px">All questions</h2><div>${filtered().map(q => { const l = lastScore(q.id); return `<button class=trow data-act=one data-q="${q.id}"><span class=n>${esc(q.q.slice(0, 90))}${q.q.length > 90 ? '…' : ''}</span><span class="row small">${srcPill(q.src)}<span class=pill>${esc(tname(q.topic))}</span></span><span class=v>${l === null ? '–' : Math.round(l * 100) + '%'}</span></button>`; }).join('')}</div></section>`;
};
const sel = (k, all, opts) => `<select data-f="${k}" aria-label="${all}"><option value="">${all}</option>${opts.map(([v, n]) => `<option value="${esc(v)}" ${filt[k] === v ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>`;
function filtered() {
  return T.questions.filter(q => (!filt.topic || q.topic === filt.topic) && (!filt.diff || q.diff == filt.diff) && (!filt.type || q.type === filt.type) && (!filt.part || q.part === filt.part) && (!filt.src || q.src === filt.src)
    && (!filt.only || (filt.only === 'unseen' ? !S.att[q.id] : filt.only === 'wrong' ? (lastScore(q.id) !== null && lastScore(q.id) < .7) : filt.only === 'flag' ? S.flags[q.id] : S.fq[q.id])));
}
function startSession(ids, kind, title) {
  if (!ids.length) { toast('No questions match'); return; }
  session = {kind, title, ids, i: 0, st: {}, ord: {}};
  ids.forEach(id => { const q = QBY[id]; if (q.opts) session.ord[id] = shuffle(q.opts.map((_, i) => i)); });
  go('practice');
}
function sessionHTML() {
  const s = session, id = s.ids[s.i], q = QBY[id];
  const done = s.ids.filter(x => s.st[x] && (s.st[x].checked && (QBY[x].type !== 'text' || s.st[x].scored))).length;
  if (!s.st[id] && S.txt[id] && q.type === 'text') s.st[id] = {val: S.txt[id]};
  return `<section class=band style="max-width:860px;margin:0 auto"><div class=row><button class="btn s g" data-act=endsess>← End session</button><span class=sp></span><span class=muted>${esc(s.title)} · ${s.i + 1} / ${s.ids.length}</span></div>
  <div style="margin:12px 0">${bar(done / s.ids.length)}</div>
  ${qHTML(q, {state: s.st[id], ord: s.ord[id], num: 'Question ' + (s.i + 1)})}
  <div class=row><button class=btn data-act=prev ${s.i ? '' : 'disabled'}>← Previous</button><span class=sp></span>${s.i < s.ids.length - 1 ? '<button class="btn p" data-act=next>Next →</button>' : '<button class="btn p" data-act=finish>Finish</button>'}</div>
  <p class="small muted" style="margin-top:16px">Keys: <kbd>1</kbd>–<kbd>4</kbd> choose · <kbd>s</kbd> syllabus · <kbd>u</kbd> uncertain · <kbd>←</kbd> <kbd>→</kbd> move</p></section>`;
}
function finishSession() {
  const s = session, sc = s.ids.map(id => s.st[id] && s.st[id].score).filter(x => x !== undefined);
  const avg = sc.length ? sc.reduce((a, b) => a + b, 0) / sc.length : 0;
  if (s.kind === 'daily' && s.ids.every(id => (S.daily[today()] || []).includes(id)) && !S.daily[today() + '-b']) { S.daily[today() + '-b'] = 1; gain(30, 'daily challenge'); }
  session = null;
  dlg(`<h2>Session complete</h2><p class=big>${Math.round(avg * 100)} %</p><p class=muted>${sc.length} of ${s.ids.length} questions graded. Missed questions are scheduled for review tomorrow and come back at growing intervals.</p><div class=row><button class="btn p" data-close data-act=smart>Another smart set</button><button class=btn data-close>Close</button></div>`);
  go('practice');
}

/* ---- exam ---- */
VIEWS.exam = () => {
  if (S.exam && !S.exam.done) return examRun();
  if (S.exam && S.exam.done && !S.exam.final) return examGrade();
  const hist = S.exams.slice(-8);
  return `<section class=band><h1>Mock exam</h1><p class=muted style="max-width:66ch">A fresh exam every attempt, built like the 2025 exam: Part I seven short questions (35 %), Part II the lab protocol (40 %), Part III a protocol variation (25 %). No answers are shown until you hand in. Then you grade the written answers against the marking points, and the studio analyses the result.</p>
  <div class=grid style="margin:20px 0"><button class=card data-act=exstart data-m=real><span class="pill acc">Realistic</span><h3 style="margin-top:10px">Full exam · 4 hours</h3><p class="muted small">Same weights and question types as 2025. Timer runs; hand in early when you are done.</p></button>
   <button class=card data-act=exstart data-m=hard><span class="pill bad">Hard mode</span><h3 style="margin-top:10px">Harder exam · 3 hours</h3><p class="muted small">Advanced what-ifs, variants and FSM edge cases, with a tighter time limit.</p></button>
   <button class=card data-act=exstart data-m=mini><span class=pill>Mini</span><h3 style="margin-top:10px">60-minute sprint</h3><p class="muted small">Four Part I questions plus one Part III set. For short evenings.</p></button></div>
  <div class=card style="background:var(--bg2);border:0"><b>On the real exam:</b> ${esc(T.exam.aids)}. Written answers. Plan roughly ${T.exam.parts.map(p => p.min + ' min for Part ' + p.p).join(', ')}.</div>
  ${hist.length ? `<h2 style="margin-top:32px">Your attempts</h2>${hist.map(e => `<div class=trow style="cursor:default"><span class=n>${esc(e.date)} · ${e.mode === 'hard' ? 'Hard' : e.mode === 'mini' ? 'Mini' : 'Realistic'}</span>${bar(e.pct / 100, e.pct >= 65 ? 'var(--ok)' : 'var(--bad)')}<span class=v>${e.pct}%</span></div>`).join('')}` : ''}</section>`;
};
function buildExam(mode) {
  const pick = (a, n) => shuffle(a).slice(0, n);
  const items = [];
  const p2 = pick(T.examSets.II, 1)[0], p3 = pick(T.examSets.III, 1)[0];
  const used = new Set([...p2.items, ...p3.items].map(x => x[0]));
  const pool = (mode === 'hard' ? T.hardPartI : T.examPartI).filter(id => !used.has(id));
  const nI = mode === 'mini' ? 4 : 7, topics = new Set();
  for (const id of shuffle(pool)) { if (items.length >= nI) break; const t = QBY[id].topic; if (topics.has(t) && pool.length > 10) continue; topics.add(t); items.push({id, part: 'I', pts: 5}); }
  if (mode !== 'mini') p2.items.forEach(([id, p]) => items.push({id, part: 'II', pts: p, set: p2.id}));
  p3.items.forEach(([id, p]) => items.push({id, part: 'III', pts: p, set: p3.id}));
  const dur = mode === 'hard' ? 180 : mode === 'mini' ? 60 : 240;
  S.exam = {mode, start: Date.now(), dur: dur * 6e4, items, ans: {}, sets: {II: mode === 'mini' ? null : p2.id, III: p3.id}, ord: Object.fromEntries(items.filter(x => QBY[x.id].opts).map(x => [x.id, shuffle(QBY[x.id].opts.map((_, i) => i))]))};
  save(); go('exam');
}
function setOf(id) { for (const p of ['II', 'III']) { const s = T.examSets[p].find(x => x.id === id); if (s) return s; } return null; }
function examRun() {
  const E = S.exam; let lastSet = '';
  const body = E.items.map((it, i) => {
    const q = QBY[it.id]; let head = '';
    if (it.part === 'I' && i === 0) head = '<h2 style="margin-top:28px">Part I · Miscellaneous</h2>';
    if (it.set && it.set !== lastSet) { const s = setOf(it.set); head = `<h2 style="margin-top:36px">Part ${it.part} · ${esc(s.title)}</h2><div class=card style="background:var(--bg2);border:0"><pre style="white-space:pre-wrap;margin:0;border:0;background:none;padding:0">${esc(s.intro)}</pre></div>`; lastSet = it.set; }
    return head + qHTML(q, {mode: 'exam', state: E.ans[it.id], ord: E.ord[it.id], num: 'Question ' + (i + 1), pts: it.pts});
  }).join('');
  return `<div class=exbar><div class=row><b>Mock exam · ${E.mode === 'hard' ? 'hard mode' : E.mode === 'mini' ? 'mini' : 'realistic'}</b><span class=sp></span><span class=timer id=timer>--:--</span><button class="btn s p" data-act=exsubmit>Hand in</button><button class="btn s g" data-act=exabort>Abandon</button></div></div>
  <section style="max-width:880px;margin:0 auto"><p class="muted small" style="margin-top:16px">Answers save automatically, so you can close the tab and resume. "Show syllabus" is available for learning, but on the real exam you only have your handwritten compendium – use it sparingly.</p>${body}<div class=row style="margin:30px 0"><span class=sp></span><button class="btn p" data-act=exsubmit>Hand in exam</button></div></section>`;
}
AFTER.exam = () => {
  if (!S.exam || S.exam.done) return;
  const tick = () => { const left = S.exam.start + S.exam.dur - Date.now(), el = $('#timer'); if (!el) return; if (left <= 0) { clearInterval(timerI); submitExam(true); return; } const m = Math.floor(left / 6e4); el.textContent = Math.floor(m / 60) + ':' + pad(m % 60) + ':' + pad(Math.floor(left / 1e3) % 60); el.classList.toggle('low', left < 10 * 6e4); };
  tick(); timerI = setInterval(tick, 1000);
};
function submitExam(auto) {
  const E = S.exam; E.done = true; E.end = Date.now();
  E.items.forEach(it => { const q = QBY[it.id], a = E.ans[it.id] || {}; if (q.type === 'mcq') a.score = a.pick !== undefined && q.opts[a.pick].ok ? 1 : 0; if (q.type === 'num') a.score = numOk(q, a.val) ? 1 : 0; a.checked = true; E.ans[it.id] = a; });
  save(); if (auto) toast('Time is up – exam handed in'); go('exam');
}
function examGrade() {
  const E = S.exam, pend = E.items.filter(it => QBY[it.id].type === 'text' && !(E.ans[it.id] || {}).scored).length;
  return `<section class=band style="max-width:880px;margin:0 auto"><h1>Grade your exam</h1><p class=muted>Auto-graded questions are scored. For each written answer, compare it with the model answer and tick the marking points you actually covered – be strict, as an examiner would. <span id=pendN>${pend} written answer${pend === 1 ? '' : 's'} left.</span></p>
  ${E.items.map((it, i) => qHTML(QBY[it.id], {mode: 'grade', done: true, state: Object.assign({checked: true}, E.ans[it.id]), ord: E.ord[it.id], num: 'Question ' + (i + 1), pts: it.pts})).join('')}
  <div class=row style="margin:24px 0"><span class=sp></span><button class="btn p" data-act=exfinal ${pend ? 'disabled' : ''}>${pend ? 'Grade all written answers first' : 'See my result'}</button></div></section>`;
}
function updPend() {
  const E = S.exam, pend = E.items.filter(it => QBY[it.id].type === 'text' && !(E.ans[it.id] || {}).scored).length, b = $('[data-act=exfinal]'), c = $('#pendN');
  if (b) { b.disabled = !!pend; b.textContent = pend ? 'Grade all written answers first' : 'See my result'; }
  if (c) c.textContent = pend + ' written answer' + (pend === 1 ? '' : 's') + ' left.';
}
function finalizeExam() {
  const E = S.exam; let got = 0, max = 0; const byT = {}, byP = {};
  E.items.forEach(it => { const a = E.ans[it.id] || {}, s = a.score || 0; got += s * it.pts; max += it.pts; const t = QBY[it.id].topic; byT[t] = byT[t] || [0, 0]; byT[t][0] += s * it.pts; byT[t][1] += it.pts; byP[it.part] = byP[it.part] || [0, 0]; byP[it.part][0] += s * it.pts; byP[it.part][1] += it.pts; record(it.id, s, 1); });
  const pct = Math.round(got / max * 100);
  S.exams.push({date: today(), mode: E.mode, pct, mins: Math.round((E.end - E.start) / 6e4), byT: Object.fromEntries(Object.entries(byT).map(([k, v]) => [k, Math.round(v[0] / v[1] * 100)])), byP: Object.fromEntries(Object.entries(byP).map(([k, v]) => [k, Math.round(v[0] / v[1] * 100)]))});
  E.final = true; const res = S.exams[S.exams.length - 1]; S.exam = null; gain(100, 'mock exam'); save();
  const grade = pct >= 89 ? 'A' : pct >= 77 ? 'B' : pct >= 65 ? 'C' : pct >= 53 ? 'D' : pct >= 41 ? 'E' : 'F';
  const weak = Object.entries(res.byT).sort((a, b) => a[1] - b[1]).slice(0, 3);
  app.innerHTML = `<div class=view><section class=band style="max-width:880px;margin:0 auto"><h1>Result</h1><div class=count><div class=k><b>${pct} %</b><small>${res.mins} minutes used</small></div><div class=m><b>${grade}</b><small>on the common NTNU percentage scale – not confirmed for this course</small></div></div>
  <h2>By part</h2>${Object.entries(res.byP).map(([p, v]) => `<div class=trow style="cursor:default"><span class=n>Part ${p}</span>${bar(v / 100, v >= 65 ? 'var(--ok)' : 'var(--bad)')}<span class=v>${v}%</span></div>`).join('')}
  <h2 style="margin-top:28px">By topic</h2>${Object.entries(res.byT).map(([t, v]) => `<div class=trow style="cursor:default"><span class=n>${esc(tname(t))}</span>${bar(v / 100, v >= 65 ? 'var(--ok)' : 'var(--bad)')}<span class=v>${v}%</span></div>`).join('')}
  <div class=card style="margin-top:24px"><h3>What to do next</h3>${weak.map(([t, v]) => `<p>${esc(tname(t))} (${v} %): <a href="#ch-${T.chapters.find(c => c.topic === t).id}">re-read</a> · <a href="#practice" data-topic="${t}">practise</a></p>`).join('')}<p class="small muted">Every question you missed is now in your review queue.</p></div>
  <div class=row style="margin-top:20px"><button class="btn p" data-go=exam>Back to exams</button><a class=btn href="#review">Review mistakes</a></div></section></div>`;
}

/* ---- flashcards ---- */
let fcDeck = 'due', fcCur = null, fcFlip = false;
VIEWS.cards = () => {
  const all = cardsAll(), due = dueCards();
  const deck = fcDeck === 'due' ? due : fcDeck === 'all' ? all : all.filter(c => c.t === fcDeck);
  if (!fcCur || !deck.find(c => c.id === fcCur.id)) { fcCur = shuffle(deck)[0] || null; fcFlip = false; }
  const c = fcCur;
  return `<section class=band><div class=row><div><h1>Flashcards</h1><p class=muted>Active recall with spaced repetition (SM-2): rate honestly and each card returns just before you would forget it.</p></div><span class=sp></span><div class=ctl><select id=fcDeck aria-label="Deck"><option value=due ${fcDeck === 'due' ? 'selected' : ''}>Due today (${due.length})</option><option value=all ${fcDeck === 'all' ? 'selected' : ''}>All cards (${all.length})</option>${T.topics.map(t => `<option value="${t.id}" ${fcDeck === t.id ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}</select></div></div>
  ${c ? `<div class="fc ${fcFlip ? 'flip' : ''}" id=fc><div class=in data-act=flip role=button tabindex=0 aria-label="Flip card"><div class=face><span class=pill>${esc(tname(c.t))}${c.own ? ' · your card' : ''}</span><p style="margin-top:16px">${esc(c.f)}</p><small class=muted style="margin-top:auto">Recall the answer, then tap or press space</small></div><div class="face back"><span class="pill acc">Answer</span><p style="margin-top:16px">${esc(c.b)}</p></div></div></div>
  <div class=row style="justify-content:center">${fcFlip ? [['0','Again'],['3','Hard'],['4','Good'],['5','Easy']].map(([g, n], i) => `<button class="btn ${g === '4' ? 'p' : ''}" data-act=rate data-g="${g}">${n} <kbd>${i + 1}</kbd></button>`).join('') : '<button class="btn p" data-act=flip>Show answer <kbd>space</kbd></button>'}</div>`
  : `<div class=card style="text-align:center;margin:24px 0"><h3>Nothing due right now</h3><p class=muted>Come back tomorrow, or choose "All cards" to keep going.</p></div>`}
  <h2 style="margin-top:40px">Make your own card</h2><div class="row ctl"><input id=cf placeholder="Question / prompt" style="flex:2;min-width:220px"><input id=cb placeholder="Answer" style="flex:2;min-width:220px"><select id=ct aria-label="Topic">${T.topics.map(t => `<option value="${t.id}">${esc(t.name)}</option>`).join('')}</select><button class="btn a" data-act=addcard>Add card</button></div>
  ${S.custom.length ? `<div style="margin-top:14px">${S.custom.map(c => `<div class=trow style="cursor:default;grid-template-columns:1fr 1fr 44px"><span class=n>${esc(c.f)}</span><span class=muted>${esc(c.b)}</span><button class="btn s g ic" data-act=delcard data-id="${c.id}" aria-label="Delete card">✕</button></div>`).join('')}</div>` : ''}</section>`;
};
function rateCard(g) {
  if (!fcCur) return; g = +g;
  const s = S.cards[fcCur.id] || {ef: 2.5, int: 0, reps: 0, due: today()};
  if (g < 3) { s.reps = 0; s.int = 1; } else { s.reps++; s.int = s.reps === 1 ? 1 : s.reps === 2 ? 3 : Math.round(s.int * s.ef); }
  s.ef = Math.max(1.3, s.ef + .1 - (5 - g) * (.08 + (5 - g) * .02)); s.due = addDays(today(), g < 3 ? 0 : s.int);
  S.cards[fcCur.id] = s; S.rev++; fcCur = null; fcFlip = false; gain(2); route();
}

/* ---- labs ---- */
const LABS = [['radio','Radio range'],['dh','Diffie–Hellman'],['hs','Handshake simulator'],['crack','Offline attack'],['zk','Zero-knowledge game'],['tesla','TESLA clock']];
let labTab = 'radio';
VIEWS.labs = () => `<section class=band><h1>Interactive labs</h1><p class=muted style="max-width:64ch">Change the inputs and watch the mechanism respond. Every lab mirrors a syllabus topic and an exam question type.</p>
 <div class=tabs role=tablist>${LABS.map(([id, n]) => `<button class="btn s" role=tab data-act=lab data-id="${id}" aria-pressed=${labTab === id}>${n}</button>`).join('')}</div><div id=labbox>${LABV[labTab]()}</div></section>`;
AFTER.labs = () => { if (LABA[labTab]) LABA[labTab](); if (!S.labs[labTab]) { S.labs[labTab] = today(); gain(15, 'new lab'); } };
const LABV = {}, LABA = {};
const rng = (id, lbl, min, max, step, val, unit) => `<label for="${id}">${lbl} <b id="${id}v">${val}</b> ${unit}</label><input type=range id="${id}" min="${min}" max="${max}" step="${step}" value="${val}">`;
LABV.radio = () => `<div class=lab><div class="card ctl"><h3>Link budget</h3>${rng('pt', 'Transmit power', 0, 30, 1, 20, 'dBm')}${rng('gt', 'Transmit antenna gain', 0, 24, 1, 0, 'dBi')}${rng('gr', 'Receive antenna gain', 0, 30, 1, 0, 'dBi')}${rng('dd', 'Distance (log scale)', 0, 4, .01, 1.7, 'm')}
 <label for=ff>Frequency</label><select id=ff><option value=2.4e9>2.4 GHz</option><option value=5e9>5 GHz</option><option value=6e9>6 GHz</option></select>${rng('sens', 'Receiver sensitivity', -100, -60, 1, -85, 'dBm')}
 <div class=row style="margin-top:14px"><button class="btn s" data-act=preset data-p=atk>Attacker with 24 dBi</button><button class="btn s" data-act=preset data-p=bs>Macro base station</button></div></div>
 <div><div class=card><div class=row><div><small class=muted>Received power</small><div class=big id=prx>–</div></div><span class=sp></span><div><small class=muted>Maximum range</small><div class=big id=rmax>–</div></div></div><div id=budget style="margin-top:18px"></div><p class="small muted" id=rnote></p></div>
 <div class=formula>FSPL = 20·log10(d) + 20·log10(f) − 147.55 · Pr = Pt + Gt + Gr − FSPL · range × 10^(G/20)</div></div></div>`;
LABA.radio = () => {
  const upd = () => {
    const v = k => +$('#' + k).value; ['pt','gt','gr','sens'].forEach(k => $('#' + k + 'v').textContent = v(k));
    const d = 10 ** v('dd'), f = +$('#ff').value; $('#ddv').textContent = d < 10 ? d.toFixed(1) : Math.round(d);
    const fspl = 20 * Math.log10(d) + 20 * Math.log10(f) - 147.55, pr = v('pt') + v('gt') + v('gr') - fspl;
    const rmax = 10 ** ((v('pt') + v('gt') + v('gr') - v('sens') + 147.55 - 20 * Math.log10(f)) / 20);
    $('#prx').textContent = pr.toFixed(1) + ' dBm'; $('#prx').style.color = pr >= v('sens') ? 'var(--ok)' : 'var(--bad)';
    $('#rmax').textContent = rmax >= 1000 ? (rmax / 1000).toFixed(2) + ' km' : Math.round(rmax) + ' m';
    const rows = [['Transmit power', v('pt')], ['Antenna gains', v('gt') + v('gr')], ['Path loss', -fspl], ['Margin over sensitivity', pr - v('sens')]];
    $('#budget').innerHTML = rows.map(([n, x]) => `<div class="row small" style="margin-top:8px"><span>${n}</span><span class=sp></span><b style="font-family:JetBrains Mono">${x >= 0 ? '+' : ''}${x.toFixed(1)} dB</b></div><div class=bar><i style="width:${Math.min(100, Math.abs(x))}%;background:${x < 0 ? 'var(--bad)' : 'var(--acc)'}"></i></div>`).join('');
    $('#rnote').textContent = pr >= v('sens') ? 'The receiver can decode at this distance. Doubling the distance costs 6 dB; every 6 dB of extra antenna gain doubles the range.' : 'Below sensitivity: frames are lost. Add gain (a directional antenna) and watch the range jump by 10^(G/20).';
  };
  $$('#labbox input,#labbox select').forEach(e => e.addEventListener('input', upd)); upd();
  window.__preset = p => { const set = (k, x) => $('#' + k).value = x; if (p === 'atk') { set('pt', 20); set('gt', 0); set('gr', 24); set('dd', Math.log10(800)); } else { set('pt', 30); set('gt', 16); set('gr', 0); set('dd', Math.log10(3000)); } upd(); };
};
LABV.dh = () => `<div class=lab><div class="card ctl"><h3>Parameters</h3><label for=dp>Prime p</label><input type=text id=dp value=23 inputmode=numeric><label for=dg>Generator g</label><input type=text id=dg value=2 inputmode=numeric>
 <div class=row style="margin-top:8px"><button class="btn s" data-act=dhp data-p=23>p = 23</button><button class="btn s" data-act=dhp data-p=47>p = 47</button><button class="btn s" data-act=dhp data-p=15116998319914373459>Lab toy prime</button></div>
 <label for=da>Alice's secret a</label><input type=text id=da value=6 inputmode=numeric><label for=db>Bob's secret b</label><input type=text id=db value=7 inputmode=numeric><label for=dy>Validate a received value y</label><input type=text id=dy value=22 inputmode=numeric></div>
 <div><div class=card id=dhout></div><div class=card style="margin-top:16px"><h3>Square-and-multiply for A = g^a mod p</h3><div class=log id=dhsteps></div></div></div></div>`;
const modpow = (b, e, m) => { let r = 1n; b %= m; while (e > 0n) { if (e & 1n) r = r * b % m; b = b * b % m; e >>= 1n; } return r; };
function isPrime(n) { if (n < 2n) return false; for (const p of [2n,3n,5n,7n,11n,13n,17n,19n,23n,29n,31n,37n]) { if (n === p) return true; if (n % p === 0n) return false; } let d = n - 1n, s = 0; while (!(d & 1n)) { d >>= 1n; s++; } for (const a of [2n,3n,5n,7n,11n,13n,17n,19n,23n,29n,31n,37n]) { let x = modpow(a, d, n); if (x === 1n || x === n - 1n) continue; let c = false; for (let i = 1; i < s; i++) { x = x * x % n; if (x === n - 1n) { c = true; break; } } if (!c) return false; } return true; }
LABA.dh = () => {
  const upd = () => {
    let p, g, a, b, y; try { [p, g, a, b, y] = ['dp','dg','da','db','dy'].map(k => BigInt($('#' + k).value.trim() || '0')); } catch (e) { $('#dhout').innerHTML = '<p class=muted>Enter whole numbers.</p>'; return; }
    if (p < 5n) { $('#dhout').innerHTML = '<p class=muted>Choose p ≥ 5.</p>'; return; }
    const pr = isPrime(p), q = (p - 1n) / 2n, safe = pr && isPrime(q), ord = modpow(g, q, p) === 1n;
    const A = modpow(g, a, p), B = modpow(g, b, p), K1 = modpow(B, a, p), K2 = modpow(A, b, p);
    const yok = y > 1n && y < p - 1n && modpow(y, q, p) === 1n;
    const chk = (ok, s) => `<p>${ok ? '<span class="pill ok">✓</span>' : '<span class="pill bad">✕</span>'} ${s}</p>`;
    $('#dhout').innerHTML = `<h3>Exchange</h3><div class=lane><div><small class=muted>Alice sends</small><b>A = ${A}</b></div><div><small class=muted>Bob sends</small><b>B = ${B}</b></div></div><div class=lane><div><small class=muted>Alice: B^a mod p</small><b>${K1}</b></div><div><small class=muted>Bob: A^b mod p</small><b>${K2}</b></div></div>
    ${chk(pr, 'p is prime (Miller–Rabin)')}${chk(safe, 'p is a safe prime: q = (p−1)/2 = ' + q + ' is prime')}${chk(ord, 'g lies in the order-q subgroup (g^q mod p = 1)')}${chk(yok, 'Received y = ' + y + (yok ? ' passes 1 < y < p−1 and y^q = 1' : ' must be rejected: ' + (y <= 1n || y >= p - 1n ? 'out of range (1, p−1 or 0 confine the key)' : 'y^q = ' + modpow(y, q, p) + ' ≠ 1, wrong subgroup')))}
    <p class="small muted">Exponents live mod q, because g^q = 1. Try y = p − 1: it has order 2, so a key computed with it can only be 1 or p − 1.</p>`;
    const bits = a.toString(2); let r = 1n, lines = []; const show = bits.length <= 64;
    if (show) { for (let i = 0; i < bits.length; i++) { r = r * r % p; let l = `bit ${bits[i]}: square → ${r}`; if (bits[i] === '1') { r = r * g % p; l += `, × g → ${r}`; } lines.push(l); } }
    $('#dhsteps').textContent = show ? 'a = ' + a + ' = ' + bits + '₂, start with 1\n' + lines.join('\n') + '\nA = ' + r : 'Exponent too long to list.';
  };
  $$('#labbox input').forEach(e => e.addEventListener('input', upd)); upd();
  window.__dhp = v => { $('#dp').value = v; $('#dg').value = v === '15116998319914373459' ? '4' : v === '47' ? '4' : '2'; upd(); };
};
LABV.hs = () => `<div class=lab><div class="card ctl"><h3>Scenario</h3><label for=hsm>Supplicant/authenticator design</label><select id=hsm><option value=q9>2025 Q9 constraints (as given)</option><option value=fix>Improved: restart on m1, resend m4 on duplicate m3, drop bad tags</option></select>
 ${[['lm1','Lose m1 once'],['lm2','Lose m2 once'],['lm3','Lose m3 once'],['lm4','Lose m4 once'],['mod','Malice modifies nA in m1'],['rep','Malice injects an old m3']].map(([id, n]) => `<label style="display:flex;gap:10px;align-items:center;color:var(--ink)"><input type=checkbox id="${id}" style="width:20px;height:20px"> ${n}</label>`).join('')}
 <div class=row style="margin-top:14px"><button class="btn p" data-act=hsrun>Run handshake</button></div><p class="small muted">Authenticator gives up after k &gt; 3 timeouts, as in constraint (d).</p></div>
 <div><div class=lane><div><small class=muted>Authenticator (AP)</small><b id=hsA>Idle</b></div><div><small class=muted>Supplicant (STA)</small><b id=hsS>Idle</b></div></div><div class=log id=hslog>Choose a scenario and run it.</div><div id=hsv style="margin-top:12px"></div></div></div>`;
function simHS(o) {
  const L = [], st = {A: 'Idle', S: 'Idle', k: 0, inst: 0, installs: 0};
  const lost = {m1: o.lm1, m2: o.lm2, m3: o.lm3, m4: o.lm4};
  const log = (c, s) => L.push({c, s, A: st.A, S: st.S});
  let modded = false, replayed = false, steps = 0;
  const q = [['m1']]; st.A = 'Wait_m2'; log('', 'A: recv(assoc) / nA ∈R, send m1, k := 0, start timer');
  while (q.length && steps++ < 40) {
    const [m] = q.shift();
    if (m === 'timeout') {
      if (st.A === 'Success' || st.A === 'Fail') continue;
      st.k++; if (st.k > 3) { st.A = 'Fail'; log('e', 'A: timeout [k > 3] → Fail'); continue; }
      const r = st.A === 'Wait_m2' ? 'm1' : 'm3'; log('', `A: timeout [k = ${st.k} ≤ 3] / resend ${r}`); q.push([r]); continue;
    }
    if (lost[m]) { lost[m] = false; log('m', `Channel: ${m} lost`); q.push(['timeout']); continue; }
    if (m === 'm1') {
      let bad = false; if (o.mod && !modded) { modded = true; bad = true; log('m', 'Malice: replaces nA in m1 with nA′'); }
      if (st.S === 'Idle') { st.S = 'Wait_m3'; st.badKey = bad; log('', `S: recv(m1) / nS ∈R, KS := prf(PMK, S, A, ${bad ? 'nA′' : 'nA'}, nS), send m2`); q.push(['m2']); }
      else if (st.S === 'Wait_m3' && o.m === 'fix') { st.badKey = bad; log('o', 'S: recv(m1) in Wait_m3 / restart: new nS, new KS, send m2 (no keys installed)'); q.push(['m2']); }
      else { log('', `S: recv(m1) in ${st.S} / drop (unexpected)`); q.push(['timeout']); }
    } else if (m === 'm2') {
      if (st.A !== 'Wait_m2') { log('', 'A: recv(m2) / drop (unexpected)'); continue; }
      if (st.badKey) { if (o.m === 'q9') { st.A = 'Fail'; log('e', 'A: recv(m2) [tag fails: KS ≠ KA] → Fail (constraint e)'); } else { log('o', 'A: recv(m2) [tag fails] / drop, keep waiting'); q.push(['timeout']); } continue; }
      st.A = 'Wait_m4'; st.k = 0; log('', 'A: recv(m2) [tag ok] / KA := prf(…, ñS), send m3, k := 0');
      if (o.rep && !replayed) { replayed = true; q.push(['old']); } q.push(['m3']);
    } else if (m === 'old') {
      log('m', 'Malice: injects an old m3 from a previous session');
      if (st.S === 'Wait_m3') { if (o.m === 'q9') { st.S = 'Fail'; log('e', 'S: recv(old m3) [tag fails: old key] → Fail (constraint b) – a DoS'); } else log('o', 'S: recv(old m3) [tag fails] / drop'); }
    } else if (m === 'm3') {
      if (st.S === 'Wait_m3') { st.S = 'Success'; st.installs++; log('o', 'S: recv(m3) [tag ok ∧ ¬installed] / send m4, install keys → Success'); q.push(['m4']); }
      else if (st.S === 'Success') { if (o.m === 'fix') { log('o', 'S: recv(m3) duplicate in Success / resend m4, NO reinstall (KRACK guard)'); q.push(['m4']); } else { log('', 'S: recv(m3) in Success / drop'); q.push(['timeout']); } }
      else { log('', `S: recv(m3) in ${st.S} / drop`); q.push(['timeout']); }
    } else if (m === 'm4') {
      if (st.A === 'Wait_m4') { st.A = 'Success'; log('o', 'A: recv(m4) [tag ok] / install keys → Success'); }
    }
  }
  let v;
  if (st.A === 'Success' && st.S === 'Success') v = ['ok', 'Both sides succeeded with the same keys (installed once).'];
  else if (st.A === 'Fail' && st.S === 'Success') v = ['bad', 'Inconsistent ending: the station believes it is connected, the AP has given up. This is the lost-m4 problem.'];
  else if (st.S === 'Wait_m3' || st.S === 'Idle') v = ['bad', 'Stuck: the station waits forever in ' + st.S + ' (no timeout) while the AP is in ' + st.A + '. This is 2025 Q10.'];
  else v = ['bad', `Ended with AP = ${st.A}, STA = ${st.S}.`];
  return {L, v};
}
LABA.hs = () => {};
function runHS() {
  const o = {m: $('#hsm').value}; ['lm1','lm2','lm3','lm4','mod','rep'].forEach(k => o[k] = $('#' + k).checked);
  const {L, v} = simHS(o), box = $('#hslog'); box.innerHTML = ''; $('#hsv').innerHTML = '';
  let i = 0; const step = () => { if (!$('#hslog')) return; if (i >= L.length) { $('#hsv').innerHTML = `<div class="fb ${v[0]}">${esc(v[1])}</div>`; return; } const e = L[i++]; const d = document.createElement('div'); d.className = e.c; d.textContent = e.s; box.append(d); box.scrollTop = 1e6; $('#hsA').textContent = e.A; $('#hsS').textContent = e.S; setTimeout(step, reduced ? 0 : 380); };
  step();
}
LABV.crack = () => `<div class=lab><div class="card ctl"><h3>Victim network</h3><label for=cpw>Victim's Wi-Fi password</label><select id=cpw><option>Solveig123</option><option>trondheim</option><option>Password1</option><option>Kx9#vQ2m!pL7</option></select>
 <label for=cit>PBKDF2 iterations</label><select id=cit><option value=4096>4096 (real WPA2)</option><option value=512>512 (faster demo)</option></select>
 <div class=row style="margin-top:14px"><button class="btn p" data-act=crack>Capture handshake and attack</button></div><p class="small muted">Runs real PBKDF2-HMAC-SHA1 and HMAC-SHA-256 in your browser against a dictionary of common words with simple variations.</p></div>
 <div><div class=card><div class=row><div><small class=muted>Guesses</small><div class=big id=cg>0</div></div><span class=sp></span><div><small class=muted>Rate</small><div class=big id=cr>–</div></div></div><div style="margin-top:12px">${bar(0)}</div><div class=log id=clog style="margin-top:12px">Waiting.</div></div>
 <div class=card style="margin-top:16px"><h3>Same attack against SAE?</h3><p class=small>A recording of SAE contains s, t and the confirms. A guess g′ gives g′^s·t, a random-looking element – to test it Malice needs g^(ra·rb), which is the CDH problem. There is no equation the loop above could check, so the attack has nothing to run. Online she gets one guess per run.</p></div></div></div>`;
const WORDS = 'password qwerty letmein welcome admin dragon monkey sunshine princess football iloveyou trondheim oslo bergen norge ntnu wifi internet hjemme sommer vinter hytte solveig ingrid kari ole lars anders erik nora emma sofie jakob filip olav fotball rosenborg brann viking hemmelig passord kode nettverk ruter telenor telia student eksamen sikkerhet kaffe pizza blomst katt hund solskinn fjell'.split(' ');
async function crackRun() {
  const log = $('#clog'), sub = crypto && crypto.subtle; if (!sub) { log.textContent = 'Web Crypto is not available in this browser.'; return; }
  const enc = new TextEncoder(), it = +$('#cit').value, pw = $('#cpw').value, ssid = 'Lab-ESP32';
  const nA = crypto.getRandomValues(new Uint8Array(8)), nS = crypto.getRandomValues(new Uint8Array(8)), m2 = enc.encode('m2|S|nS');
  const ctx = new Uint8Array([...enc.encode('AS'), ...nA, ...nS]);
  const mic = async w => { const k = await sub.importKey('raw', enc.encode(w), 'PBKDF2', false, ['deriveBits']); const pmk = await sub.deriveBits({name: 'PBKDF2', hash: 'SHA-1', salt: enc.encode(ssid), iterations: it}, k, 256);
    const hk = await sub.importKey('raw', pmk, {name: 'HMAC', hash: 'SHA-256'}, false, ['sign']); const kck = (await sub.sign('HMAC', hk, ctx)).slice(0, 16);
    const mk = await sub.importKey('raw', kck, {name: 'HMAC', hash: 'SHA-256'}, false, ['sign']); return new Uint8Array(await sub.sign('HMAC', mk, m2)).slice(0, 16).join(','); };
  const target = await mic(pw);
  log.textContent = `Captured m1 + m2: SSID ${ssid}, nA, nS, MIC ${target.split(',').slice(0, 4).map(x => (+x).toString(16).padStart(2, '0')).join('')}…\nEvery input except the password is public. Starting dictionary attack.`;
  const dict = []; for (const w of WORDS) { const C = w[0].toUpperCase() + w.slice(1); dict.push(w, C, w + '123', C + '123', w + '1', C + '1', w + '2026', C + '!'); }
  const t0 = performance.now(); let n = 0, found = null;
  for (const w of dict) { n++; if (await mic(w) === target) { found = w; break; } if (n % 20 === 0) { const r = n / ((performance.now() - t0) / 1e3); $('#cg').textContent = n; $('#cr').textContent = Math.round(r) + '/s'; $('#labbox .bar i').style.width = (n / dict.length * 100) + '%'; await new Promise(r => setTimeout(r)); if (!$('#clog')) return; } }
  const sec = (performance.now() - t0) / 1e3, rate = n / sec; $('#cg').textContent = n; $('#cr').textContent = Math.round(rate) + '/s'; $('#labbox .bar i').style.width = '100%';
  log.textContent += found ? `\n\nFOUND "${found}" after ${n} guesses in ${sec.toFixed(1)} s.` : `\n\nNot in the ${dict.length}-word dictionary after ${sec.toFixed(1)} s. A long random passphrase survives – but only because of its entropy, not the protocol.`;
  log.textContent += `\nAt this rate the 3.59 M-word RockYou list would take ${(3.59e6 / rate / 60).toFixed(0)} minutes on this one browser tab (${it} iterations).`;
}
LABV.zk = () => `<div class=lab><div class="card ctl"><h3>Schnorr identification</h3><p class=small>Toy group p = 23, q = 11, g = 2. Peggy's public key x = 8. Only the honest prover knows w = 3.</p><label for=zkr>Prover</label><select id=zkr><option value=h>Honest Peggy (knows w)</option><option value=c>Cheater (doesn't know w, guesses the challenge)</option></select>
 ${rng('zkn', 'Rounds', 1, 12, 1, 5, '')}<div class=row style="margin-top:14px"><button class="btn p" data-act=zk>Run protocol</button></div></div>
 <div><div class=card><div class=row><div><small class=muted>Verifier accepts</small><div class=big id=zkacc>–</div></div><span class=sp></span><div><small class=muted>Cheater's chance</small><div class=big id=zkp>–</div></div></div></div><div class=log id=zklog style="margin-top:12px">commit → challenge → open. The cheater can prepare c = g^a·x^(−b′) for a guessed b′ – it only works if the verifier picks exactly b′.</div></div></div>`;
LABA.zk = () => { const u = () => { $('#zknv').textContent = $('#zkn').value; $('#zkp').textContent = (100 / 11 ** +$('#zkn').value).toPrecision(2) + ' %'; }; $('#zkn').addEventListener('input', u); u(); };
function zkRun() {
  const p = 23, q = 11, g = 2, x = 8, w = 3, n = +$('#zkn').value, honest = $('#zkr').value === 'h';
  const mp = (b, e) => Number(modpow(BigInt(b), BigInt(((e % q) + q) % q), BigInt(p)));
  const lines = []; let ok = true;
  for (let i = 1; i <= n && ok; i++) {
    const b = Math.floor(Math.random() * q);
    if (honest) { const r = Math.floor(Math.random() * q), c = mp(g, r), a = (r + b * w) % q; const v = mp(g, a) === (c * mp(x, b)) % p; lines.push(`round ${i}: c = 2^${r} = ${c} · b = ${b} · a = ${a} · g^a = ${mp(g, a)} = c·x^b ✓`); ok = v; }
    else { const bg = Math.floor(Math.random() * q), a = Math.floor(Math.random() * q), c = (mp(g, a) * mp(x, -bg)) % p; const v = b === bg; lines.push(`round ${i}: guessed b′ = ${bg}, c = ${c}, verifier picks b = ${b} → ${v ? 'lucky ✓' : 'cannot answer ✕'}`); ok = v; }
  }
  $('#zklog').textContent = lines.join('\n'); $('#zkacc').textContent = ok ? 'Yes' : 'No'; $('#zkacc').style.color = ok ? 'var(--ok)' : 'var(--bad)';
}
LABV.tesla = () => `<div class=lab><div class="card ctl"><h3>Receiver clock</h3>${rng('to', 'Clock offset (negative = behind)', -120, 120, 1, 0, 's')}${rng('tb', 'Assumed bound B', 5, 60, 1, 30, 's')}${rng('td', 'Malice\'s delay after disclosure', 1, 30, 1, 5, 's')}
 <p class="small muted">Tag for sub-frame i arrives at t = 0, its key is disclosed at t = 30 s (next sub-frame). Malice forges a tag with the disclosed key and delivers it shortly after.</p></div>
 <div><div class=card id=tout></div></div></div>`;
LABA.tesla = () => {
  const upd = () => {
    const off = +$('#to').value, B = +$('#tb').value, dl = +$('#td').value; ['to','tb','td'].forEach(k => $('#' + k + 'v').textContent = $('#' + k).value);
    const disc = 30, accept = t => t + off + B < disc;
    const val = accept(0), forg = accept(disc + dl);
    const sc = t => Math.max(0, Math.min(100, (t + 60) / 180 * 100));
    const mark = (t, l, c) => `<div style="position:absolute;left:${sc(t)}%;top:0;bottom:0;border-left:2px solid ${c}"></div><div class=small style="position:absolute;left:${sc(t)}%;top:${l}px;transform:translateX(-50%);white-space:nowrap;color:${c}">`;
    $('#tout').innerHTML = `<h3>Timeline (true time, seconds)</h3><div style="position:relative;height:120px;margin:12px 0 20px;background:var(--bg2);border-radius:10px">
      ${mark(0, 8, 'var(--acc)')}genuine tag</div>${mark(disc, 36, 'var(--ink)')}key disclosed</div>${mark(disc + dl, 64, 'var(--bad)')}forged tag</div>
      <div style="position:absolute;left:${sc(disc + dl + off)}%;bottom:6px;transform:translateX(-50%);font-size:13px;white-space:nowrap">receiver thinks forged tag came at ${(disc + dl + off)} s</div></div>
      <div class="fb ${val ? 'ok' : 'bad'}">Genuine data: ${val ? 'accepted' : 'rejected – an availability failure (clock ahead or bound too large)'}</div>
      <div class="fb ${forg ? 'bad' : 'ok'}" style="margin-top:8px">Forged data: ${forg ? '<b>accepted – security failure.</b> The clock is behind, so the disclosed key still looks secret.' : 'rejected – the receiver knows the key was already public.'}</div>
      <p class="small muted" style="margin-top:10px">Rule: accept a tag only if (arrival + offset + B) &lt; disclosure time. Behind is bad; ahead only costs availability.</p>`;
  };
  $$('#labbox input').forEach(e => e.addEventListener('input', upd)); upd();
};

/* ---- review, plan, cram ---- */
VIEWS.review = () => {
  const due = dueQs(), wrong = Object.keys(S.att).filter(id => QBY[id] && lastScore(id) < .7), fl = Object.keys(S.flags).filter(id => QBY[id] && S.flags[id]), fv = Object.keys(S.fq).filter(id => QBY[id] && S.fq[id]);
  const block = (t, ids, act, empty) => `<div class=card><div class=row><h3 style="margin:0">${t}</h3><span class=sp></span><span class=pill>${ids.length}</span></div>${ids.length ? `<ul class=small>${ids.slice(0, 6).map(id => `<li>${esc(QBY[id].q.slice(0, 80))}…</li>`).join('')}</ul><button class="btn s a" data-act=revstart data-k="${act}">Practise these</button>` : `<p class="muted small">${empty}</p>`}</div>`;
  const favCh = T.chapters.filter(c => S.favs[c.id]);
  return `<section class=band><h1>Review</h1><p class=muted>Everything you got wrong, marked as uncertain or saved – collected automatically and spaced out so it comes back before you forget it.</p>
  <div class=grid style="margin-top:18px">${block('Due today', due, 'due', 'No reviews due. Missed questions appear here the next day.')}${block('Below 70 %', wrong, 'wrong', 'Nothing yet – answer some questions first.')}${block('Marked uncertain', fl, 'flag', 'Use "Mark uncertain" on any question.')}${block('Saved questions', fv, 'fav', 'Use "Save" on any question.')}</div>
  <h2 style="margin-top:32px">Starred chapters</h2>${favCh.length ? `<div class=row>${favCh.map(c => `<a class=btn href="#ch-${c.id}">${esc(c.title)}</a>`).join('')}</div>` : '<p class=muted>Star a chapter to keep it here.</p>'}</section>`;
};
VIEWS.plan = () => {
  const t = today(), exam = dstr(EXAM_AT), n = Math.max(0, dayDiff(t, exam));
  const pr = T.topics.map(x => ({x, p: x.w * (1.1 - mastery(x.id))})).sort((a, b) => b.p - a.p);
  const days = []; for (let i = 0; i < n; i++) days.push(addDays(t, i));
  const rows = days.map((d, i) => { const left = n - i; let what;
    if (left === 1) what = [['24-hour mode: summaries, official answers, due cards', '#cram']];
    else if (left === 2) what = [['Full realistic mock exam (4 h)', '#exam'], ['Grade it and review the mistakes', '#review']];
    else { const a = pr[(i * 2) % pr.length].x, b = pr[(i * 2 + 1) % pr.length].x; what = [[a.name + ': read + smart practice', '#ch-' + T.chapters.find(c => c.topic === a.id).id], [b.name + ': practise', '#ch-' + T.chapters.find(c => c.topic === b.id).id], ['Flashcards due + 1 FSM drawing from memory', '#cards']]; }
    return `<div class=trow style="cursor:default;grid-template-columns:120px 1fr"><span class=n>${d === t ? 'Today' : pd(d).toLocaleDateString('en-GB', {weekday: 'short', day: 'numeric', month: 'short'})}</span><span>${what.map(w => `<a href="${w[1]}" style="margin-right:14px">${esc(w[0])}</a>`).join('')}</span></div>`; }).join('');
  return `<section class=band><h1>Revision plan</h1><p class=muted>${n} day${n === 1 ? '' : 's'} left. The plan puts high-weight topics where your mastery is low first, and is recalculated every time you open it.</p>
  <div class=row style="margin:12px 0 20px"><a class="btn p" href="#cram">Exam in 24 hours mode</a><a class=btn href="#exam">Mock exam</a></div>${rows || '<p>The exam day has arrived. Good luck.</p>'}
  <h2 style="margin-top:32px">Priority right now</h2>${pr.slice(0, 6).map(({x}) => `<div class=trow style="cursor:default"><span class=n>${esc(x.name)}</span>${bar(mastery(x.id))}<span class=v>${Math.round(mastery(x.id) * 100)}%</span></div>`).join('')}</section>`;
};
VIEWS.cram = () => {
  const weak = T.topics.map(t => ({t, m: mastery(t.id)})).sort((a, b) => a.m - b.m).slice(0, 4);
  const off = T.chapters.flatMap(c => c.sections.map(s => [c, s])).flatMap(([c, s]) => (s.h.match(/<div class=official>[\s\S]*?<\/div>/g) || []));
  return `<section class=band style="max-width:900px"><span class="pill hi">Exam in 24 hours</span><h1 style="margin-top:12px">Intensive repetition</h1><p class=muted>No new material. Your weakest topics, every official 2025 answer, all chapter summaries and a rapid-fire quiz. Then sleep.</p>
  <div class=row style="margin:16px 0"><button class="btn p" data-act=rapid>Rapid-fire quiz on weak topics</button><a class=btn href="#cards">Due flashcards (${dueCards().length})</a></div>
  <h2>Your four weakest topics</h2>${weak.map(({t, m}) => { const c = T.chapters.find(x => x.topic === t.id); return `<div class=card style="margin:10px 0"><div class=row><h3 style="margin:0">${esc(t.name)}</h3><span class=sp></span><span class=pill>${Math.round(m * 100)} %</span></div><ul>${c.summary.map(x => `<li>${esc(x)}</li>`).join('')}</ul><p class=small><b>Watch out:</b> ${c.pitfalls.map(esc).join(' · ')}</p></div>`; }).join('')}
  <h2 style="margin-top:28px">Official 2025 answers</h2>${off.join('')}
  <h2 style="margin-top:28px">All chapters on one page</h2>${T.chapters.map(c => `<details><summary>${esc(c.title)}</summary><ul>${c.summary.map(x => `<li>${esc(x)}</li>`).join('')}</ul><p class=small><b>Memory hook:</b> ${esc(c.mnemonic)}</p></details>`).join('')}</section>`;
};

/* ---- reference views ---- */
let gq = '';
VIEWS.glossary = () => `<section class=band><h1>Glossary</h1><div class=ctl style="max-width:420px"><input id=gq placeholder="Filter ${T.glossary.length} terms" value="${esc(gq)}" aria-label="Filter terms"></div><div id=glist style="margin-top:16px">${glist()}</div></section>`;
const glist = () => T.glossary.filter(g => !gq || (g[0] + g[1]).toLowerCase().includes(gq.toLowerCase())).sort((a, b) => a[0].localeCompare(b[0])).map(g => `<div class=trow style="cursor:default;grid-template-columns:minmax(0,180px) 1fr minmax(0,160px)"><b>${esc(g[0])}</b><span>${esc(g[1])}</span><a class=small href="#ch-${T.chapters.find(c => c.topic === g[2]).id}">${esc(tname(g[2]))}</a></div>`).join('') || '<p class=muted>No match.</p>';
AFTER.glossary = () => $('#gq').addEventListener('input', e => { gq = e.target.value; $('#glist').innerHTML = glist(); });
VIEWS.formulas = () => `<section class=band><h1>Formula sheet</h1><p class=muted>Every formula and algebraic rule you may need with a calculator. Tap Copy to put one on your clipboard.</p>${T.formulas.map(g => `<h2 style="margin-top:28px">${esc(g.g)}</h2>${g.f.map(f => `<div class=row style="margin:6px 0"><span style="min-width:150px" class=muted>${esc(f[0])}</span><div class=formula style="flex:1;margin:0">${esc(f[1])}</div><button class="btn s g" data-act=copy data-t="${esc(f[1])}">Copy</button></div>`).join('')}`).join('')}</section>`;
VIEWS.map = () => `<section class=band><h1>Concept map</h1><p class=muted>Each circle is a topic, sized by exam weight and coloured by your mastery. Lines show how topics depend on each other. Tap a topic to open it.</p><div style="border:1px solid var(--line);border-radius:22px;overflow:hidden;margin-top:16px"><svg id=map style="width:100%;height:min(70vh,640px);display:block"></svg></div></section>`;
AFTER.map = () => {
  const svg = $('#map'); const draw = () => { const W = svg.clientWidth, H = svg.clientHeight, cx = W / 2, cy = H / 2, R = Math.min(W, H) * .38;
    const pos = {}; T.chapters.forEach((c, i) => { const a = i / T.chapters.length * Math.PI * 2 - Math.PI / 2; pos[c.id] = [cx + Math.cos(a) * R * (W > H ? 1.25 : 1), cy + Math.sin(a) * R]; });
    let s = ''; const seen = new Set();
    T.chapters.forEach(c => c.links.forEach(l => { const k = [c.id, l].sort().join(); if (!pos[l] || seen.has(k)) return; seen.add(k); s += `<line x1="${pos[c.id][0]}" y1="${pos[c.id][1]}" x2="${pos[l][0]}" y2="${pos[l][1]}" stroke="var(--line)" stroke-width="2"/>`; }));
    T.chapters.forEach(c => { const [x, y] = pos[c.id], m = mastery(c.topic), r = 10 + TOP[c.topic].w * 2.2; const lbl = TOP[c.topic].name;
      s += `<g data-go="ch-${c.id}" style="cursor:pointer" tabindex=0 role=link aria-label="${esc(lbl)}"><circle cx="${x}" cy="${y}" r="${r}" fill="${m < .4 ? 'var(--badbg)' : m < .75 ? 'var(--acc2)' : 'var(--okbg)'}" stroke="${m < .4 ? 'var(--bad)' : m < .75 ? 'var(--acc)' : 'var(--ok)'}" stroke-width="2"/><text x="${x}" y="${y + 4}" text-anchor="middle" font-size="12" font-weight="600" fill="var(--ink)">${Math.round(m * 100)}%</text><text x="${x}" y="${y + r + 16}" text-anchor="middle" font-size="13" fill="var(--ink)">${esc(lbl)}</text></g>`; });
    svg.innerHTML = s; };
  const mo = new ResizeObserver(draw); mo.observe(svg);
};
VIEWS.progress = () => {
  const lv = level(S.xp), cells = []; for (let i = 83; i >= 0; i--) { const d = addDays(today(), -i), v = S.days[d] || 0; cells.push(`<i class="${v > 20 ? 'l3' : v > 8 ? 'l2' : v ? 'l1' : ''}" title="${d}: ${v} actions"></i>`); }
  const att = Object.keys(S.att).length;
  return `<section class=band><h1>Progress</h1><div class=count><div class=k><b>${lv}</b><small>level · ${S.xp} XP</small></div><div class=m><b>${streak()}</b><small>day streak</small></div><div class=m><b>${att}</b><small>of ${T.questions.length} questions tried</small></div><div class=m><b>${S.rev}</b><small>card reviews</small></div><div class=m><b>${S.exams.length}</b><small>mock exams</small></div></div>
  <h2>Activity, last 12 weeks</h2><div class=heat>${cells.join('')}</div>
  <h2 style="margin-top:32px">Strengths and weaknesses</h2>${T.topics.map(t => { const m = mastery(t.id); return `<div class=trow style="cursor:default"><span class=n>${esc(t.name)}</span>${bar(m, m < .4 ? 'var(--bad)' : m < .75 ? 'var(--acc)' : 'var(--ok)')}<span class=v>${Math.round(m * 100)}%</span></div>`; }).join('')}
  ${S.exams.length ? `<h2 style="margin-top:32px">Mock exam history</h2><div style="display:flex;align-items:flex-end;gap:8px;height:160px;border-bottom:1px solid var(--line)">${S.exams.slice(-12).map(e => `<div style="flex:1;max-width:48px;height:${e.pct}%;background:${e.pct >= 65 ? 'var(--ok)' : 'var(--bad)'};border-radius:8px 8px 0 0" title="${e.date}: ${e.pct} %"></div>`).join('')}</div>` : ''}
  <h2 style="margin-top:32px">Achievements</h2><div class=grid>${ACH.map(([id, n, d]) => `<div class="ach ${typeof S.ach[id] === 'string' ? 'on' : ''}"><div class=medal><svg width=20 height=20 viewBox="0 0 24 24" fill=none stroke=currentColor stroke-width=2><circle cx=12 cy=9 r=6 /><path d="M8.5 14 7 22l5-3 5 3-1.5-8"/></svg></div><div><b>${esc(n)}</b><br><small class=muted>${esc(d)}</small></div></div>`).join('')}</div>
  <h2 style="margin-top:32px">Your data</h2><p class="muted small">Progress is saved to your Claude account when available, and always in this browser. Copy a backup or restore one here.</p><div class=row><button class=btn data-act=export>Copy backup</button><button class=btn data-act=import>Restore backup</button><button class="btn g" data-act=reset>Reset all progress</button></div></section>`;
};

/* ---------------- events ---------------- */
const egg = {};
app.addEventListener('click', e => {
  const g = e.target.closest('[data-go]'); if (g) { go(g.dataset.go); return; }
  const j = e.target.closest('[data-jump]'); if (j) { const el = document.getElementById(j.dataset.jump); if (el) { el.scrollIntoView({behavior: reduced ? 'auto' : 'smooth'}); if (el.tagName === 'DETAILS') el.open = true; } return; }
  const sm = e.target.closest('[data-smart]'); if (sm) { e.preventDefault(); startSession(smartSet(10), 'smart', 'Smart practice'); return; }
  const tp = e.target.closest('a[data-topic]'); if (tp) { e.preventDefault(); startSession(smartSet(8, tp.dataset.topic), 'topic', tname(tp.dataset.topic)); return; }
  const b = e.target.closest('[data-act]'); if (b) act(b.dataset.act, b, e);
});
$('#dlg').addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b) act(b.dataset.act, b, e); });
function qState(id) { if (cur === 'exam' && S.exam && S.exam.ans) return S.exam.ans[id] = S.exam.ans[id] || {}; if (session && session.ids.includes(id)) return session.st[id] = session.st[id] || {}; return null; }
function rerenderQ(id) {
  const el = $('#q-' + id); if (!el) return; const q = QBY[id];
  if (cur === 'exam' && S.exam && !S.exam.final && S.exam.items.some(x => x.id === id)) { const it = S.exam.items.find(x => x.id === id), i = S.exam.items.indexOf(it); el.outerHTML = qHTML(q, {mode: S.exam.done ? 'grade' : 'exam', done: S.exam.done, state: S.exam.done ? Object.assign({checked: true}, S.exam.ans[id]) : S.exam.ans[id], ord: S.exam.ord[id], num: 'Question ' + (i + 1), pts: it.pts}); return; }
  if (session) { el.outerHTML = qHTML(q, {state: session.st[id], ord: session.ord[id], num: 'Question ' + (session.i + 1)}); return; }
}
function act(a, b, e) {
  const id = b.dataset.q;
  switch (a) {
    case 'mode': S.set.mode = b.dataset.m; save(); route(); break;
    case 'fav': S.favs[b.dataset.id] = !S.favs[b.dataset.id]; save(); route(); break;
    case 'read': if (!S.read[b.dataset.id]) { S.read[CH[b.dataset.id].topic] = 1; S.read[b.dataset.id] = 1; gain(25, 'chapter understood'); } route(); break;
    case 'smart': session = null; startSession(smartSet(10), 'smart', 'Smart practice'); break;
    case 'quick': startSession(shuffle(T.questions.filter(q => q.type !== 'text').map(q => q.id)).slice(0, 10), 'quick', 'Quick quiz'); break;
    case 'daily': startSession(dailyIds(), 'daily', 'Daily challenge'); break;
    case 'startf': startSession(shuffle(filtered().map(q => q.id)), 'filter', 'Custom set'); break;
    case 'one': startSession([id], 'one', 'Single question'); break;
    case 'rapid': { const weak = T.topics.map(t => ({t: t.id, m: mastery(t.id)})).sort((x, y) => x.m - y.m).slice(0, 5).map(x => x.t); startSession(shuffle(T.questions.filter(q => weak.includes(q.topic) && q.type !== 'text').map(q => q.id)).slice(0, 15), 'rapid', 'Rapid fire'); break; }
    case 'revstart': { const k = b.dataset.k; const ids = k === 'due' ? dueQs() : k === 'wrong' ? Object.keys(S.att).filter(x => QBY[x] && lastScore(x) < .7) : k === 'flag' ? Object.keys(S.flags).filter(x => QBY[x] && S.flags[x]) : Object.keys(S.fq).filter(x => QBY[x] && S.fq[x]); startSession(shuffle(ids), 'review', 'Review'); break; }
    case 'endsess': session = null; route(); break;
    case 'prev': session.i--; route(); break;
    case 'next': session.i++; route(); break;
    case 'finish': finishSession(); break;
    case 'pick': { const st = qState(id); if (!st || st.checked) break; st.pick = +b.dataset.i;
      if (cur === 'exam' && S.exam && !S.exam.done) { save(); rerenderQ(id); break; }
      st.checked = true; st.score = QBY[id].opts[st.pick].ok ? 1 : 0; record(id, st.score); markDaily(id); rerenderQ(id); break; }
    case 'checknum': { const st = qState(id); st.val = $('#n-' + id).value; if (!st.val) { toast('Enter a number first'); break; } st.checked = true; st.score = numOk(QBY[id], st.val) ? 1 : 0; record(id, st.score); markDaily(id); rerenderQ(id); break; }
    case 'reveal': { const st = qState(id); const ta = $(`#q-${id} textarea`); st.val = ta ? ta.value : ''; if (st.val.trim().length < 15 && !confirmOnce(id)) break; st.checked = true; rerenderQ(id); break; }
    case 'score': { const st = qState(id); const q = QBY[id]; st.rub = q.rubric.map((_, i) => !!$(`#q-${id} input[data-rub][data-i="${i}"]`).checked); st.score = st.rub.filter(Boolean).length / q.rubric.length; st.scored = true; if (cur !== 'exam') record(id, st.score); else save(); rerenderQ(id); if (cur === 'exam' && S.exam && S.exam.done) updPend(); break; }
    case 'syl': { const box = $(`#q-${id} .sylbox`); const open = b.getAttribute('aria-expanded') === 'true'; box.innerHTML = open ? '' : sylHTML(QBY[id]); b.setAttribute('aria-expanded', !open); b.textContent = open ? 'Show syllabus' : 'Hide syllabus'; break; }
    case 'flag': S.flags[id] = !S.flags[id]; save(); b.setAttribute('aria-pressed', !!S.flags[id]); b.textContent = S.flags[id] ? 'Marked uncertain' : 'Mark uncertain'; break;
    case 'favq': S.fq[id] = !S.fq[id]; save(); b.setAttribute('aria-pressed', !!S.fq[id]); b.textContent = S.fq[id] ? 'Saved' : 'Save'; break;
    case 'exstart': if (S.exam && !S.exam.final) { toast('Finish or abandon the current exam first'); break; } buildExam(b.dataset.m); break;
    case 'exsubmit': dlg(`<h2>Hand in the exam?</h2><p class=muted>${S.exam.items.filter(it => { const a = S.exam.ans[it.id]; return !a || (a.pick === undefined && !(a.val || '').trim()); }).length} question(s) are unanswered. You cannot change answers afterwards.</p><div class=row><button class="btn p" data-close data-act=exsubmit2>Hand in</button><button class=btn data-close>Keep working</button></div>`); break;
    case 'exsubmit2': submitExam(false); break;
    case 'exabort': dlg(`<h2>Abandon this exam?</h2><p class=muted>Your answers will be discarded.</p><div class=row><button class="btn p" data-close data-act=exabort2>Abandon</button><button class=btn data-close>Cancel</button></div>`); break;
    case 'exabort2': S.exam = null; save(); route(); break;
    case 'exfinal': finalizeExam(); break;
    case 'flip': fcFlip = !fcFlip; $('#fc') ? route() : 0; break;
    case 'rate': rateCard(b.dataset.g); break;
    case 'addcard': { const f = $('#cf').value.trim(), bk = $('#cb').value.trim(); if (!f || !bk) { toast('Write both sides'); break; } S.custom.push({id: 'u' + Date.now(), f, b: bk, t: $('#ct').value}); save(); toast('Card added'); route(); break; }
    case 'delcard': S.custom = S.custom.filter(c => c.id !== b.dataset.id); delete S.cards[b.dataset.id]; save(); route(); break;
    case 'lab': labTab = b.dataset.id; route(); break;
    case 'preset': window.__preset(b.dataset.p); break;
    case 'dhp': window.__dhp(b.dataset.p); break;
    case 'hsrun': runHS(); break;
    case 'crack': b.disabled = true; crackRun().finally(() => { if (b.isConnected) b.disabled = false; }); break;
    case 'zk': zkRun(); break;
    case 'copy': copy(b.dataset.t); break;
    case 'export': copy(JSON.stringify(S)); break;
    case 'import': dlg(`<h2>Restore backup</h2><p class=muted>Paste a backup copied from this page.</p><textarea id=imp></textarea><div class=row style="margin-top:12px"><button class="btn p" data-act=import2>Restore</button><button class=btn data-close>Cancel</button></div>`); break;
    case 'import2': try { const j = JSON.parse($('#imp').value); if (!j.v) throw 0; S = Object.assign(blank(), j); save(); closeDlg(); toast('Backup restored'); route(); } catch (x) { toast('That is not a valid backup'); } break;
    case 'reset': dlg(`<h2>Reset all progress?</h2><p class=muted>XP, answers, cards, notes and exams will be deleted.</p><div class=row><button class="btn p" data-close data-act=reset2>Reset</button><button class=btn data-close>Cancel</button></div>`); break;
    case 'reset2': S = blank(); save(); route(); toast('Progress reset'); break;
  }
}
const warned = {};
function confirmOnce(id) { if (warned[id]) return true; warned[id] = 1; toast('Try writing an answer first – recall beats rereading. Press again to reveal anyway.'); return false; }
function markDaily(id) { if (session && session.kind === 'daily') { const d = S.daily[today()] = S.daily[today()] || []; if (!d.includes(id)) d.push(id); save(); } }
function copy(t) { if (navigator.clipboard) navigator.clipboard.writeText(t).then(() => toast('Copied'), () => toast('Copy was blocked by the browser')); else toast('Clipboard not available'); }
app.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'note') { S.notes[t.dataset.id] = t.value; clearTimeout(t._t); t._t = setTimeout(save, 600); }
  if (t.classList.contains('txtin') || t.classList.contains('numin')) { const id = t.dataset.q; const st = qState(id); if (st) st.val = t.value; if (cur === 'exam' && S.exam) { clearTimeout(t._t); t._t = setTimeout(save, 800); } else if (session && QBY[id].type === 'text') { S.txt[id] = t.value; clearTimeout(t._t); t._t = setTimeout(save, 1000); } }
});
app.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.f) { filt[t.dataset.f] = t.value; route(); }
  if (t.id === 'fcDeck') { fcDeck = t.value; fcCur = null; route(); }
  if (t.dataset.rub && S.exam && S.exam.done) { /* saved on Save my score */ }
});

/* ---------------- search ---------------- */
let IDX = null;
function buildIdx() {
  IDX = [];
  T.chapters.forEach(c => { IDX.push({k: 'Chapter', t: c.title, s: c.lead, go: 'ch-' + c.id, x: (c.title + ' ' + c.lead + ' ' + c.simple).toLowerCase()}); c.sections.forEach(s => IDX.push({k: 'Section', t: s.t, s: c.title, go: 'ch-' + c.id, jump: 's-' + s.id, x: (s.t + ' ' + strip(s.h)).toLowerCase()})); });
  T.questions.forEach(q => IDX.push({k: 'Question', t: q.q.slice(0, 90), s: tname(q.topic) + ' · ' + q.src, q: q.id, x: (q.q + ' ' + strip(q.model || '') + ' ' + (q.opts || []).map(o => o.t).join(' ')).toLowerCase()}));
  T.glossary.forEach(g => IDX.push({k: 'Term', t: g[0], s: g[1], go: 'glossary', x: (g[0] + ' ' + g[1]).toLowerCase()}));
  cardsAll().forEach(c => IDX.push({k: 'Flashcard', t: c.f, s: c.b, go: 'cards', x: (c.f + ' ' + c.b).toLowerCase()}));
  T.formulas.forEach(g => g.f.forEach(f => IDX.push({k: 'Formula', t: f[0], s: f[1], go: 'formulas', x: (f[0] + ' ' + f[1]).toLowerCase()})));
  NAV.forEach(([h, n]) => IDX.push({k: 'Page', t: n, s: 'Go to ' + n, go: h, x: n.toLowerCase()}));
}
let sres = [], son = 0;
function openSearch() { if (!IDX) buildIdx(); $('#ovSearch').classList.add('on'); $('#qSearch').value = ''; doSearch(); $('#qSearch').focus(); }
function closeSearch() { $('#ovSearch').classList.remove('on'); }
function doSearch() {
  const v = $('#qSearch').value.toLowerCase().trim(), w = v.split(/\s+/).filter(Boolean);
  sres = w.length ? IDX.filter(i => w.every(x => i.x.includes(x))).sort((a, b) => (b.t.toLowerCase().includes(v) - a.t.toLowerCase().includes(v))).slice(0, 30) : IDX.filter(i => i.k === 'Page' || i.k === 'Chapter').slice(0, 30);
  son = 0; renderRes();
}
function renderRes() { $('#rSearch').innerHTML = sres.map((r, i) => `<button class="${i === son ? 'on' : ''}" data-i=${i}><span class=pill>${r.k}</span> ${esc(r.t)}<small>${esc(r.s.slice(0, 120))}</small></button>`).join('') || '<p class="muted" style="padding:12px">No results.</p>'; }
function pickRes(i) { const r = sres[i]; if (!r) return; closeSearch(); if (r.q) startSession([r.q], 'one', 'Search result'); else { go(r.go); if (r.jump) setTimeout(() => { const el = document.getElementById(r.jump); if (el) { el.scrollIntoView(); if (el.tagName === 'DETAILS') el.open = true; } }, 60); } }
$('#qSearch').addEventListener('input', doSearch);
$('#rSearch').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) pickRes(+b.dataset.i); });
$('#ovSearch').addEventListener('click', e => { if (e.target.id === 'ovSearch') closeSearch(); });
$('#bSearch').addEventListener('click', openSearch);

/* ---------------- theme, fullscreen, pomodoro ---------------- */
function applyTheme() { if (S.set.theme) document.documentElement.dataset.theme = S.set.theme; }
applyTheme();
function toggleTheme() { const now = document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); S.set.theme = now === 'dark' ? 'light' : 'dark'; applyTheme(); save(); if (cur === 'home') route(); }
$('#bTheme').addEventListener('click', toggleTheme);
function full() { try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => toast('Fullscreen was blocked here – open the page in its own tab')); } catch (e) { toast('Fullscreen not available'); } }
$('#bFull').addEventListener('click', full);
let pomo = {left: 1500, run: false, br: false, i: null};
const pomoShow = () => { $('#pomoT').textContent = pad(Math.floor(pomo.left / 60)) + ':' + pad(pomo.left % 60); $('#pomoLbl').textContent = pomo.br ? 'Break' : 'Focus'; $('#pomoGo').textContent = pomo.run ? 'Pause' : 'Start'; };
$('#bPomo').addEventListener('click', () => { $('#pomo').classList.toggle('on'); pomoShow(); });
$('#pomoX').addEventListener('click', () => { $('#pomo').classList.remove('on'); document.body.classList.remove('focus'); });
$('#pomoFocus').addEventListener('click', () => document.body.classList.toggle('focus'));
$('#pomoGo').addEventListener('click', () => {
  pomo.run = !pomo.run; clearInterval(pomo.i);
  if (pomo.run) pomo.i = setInterval(() => { pomo.left--; if (pomo.left <= 0) { if (!pomo.br) { S.pomos++; gain(20, 'focus session'); toast('Focus session done – take five'); } else toast('Break over – back to it'); pomo.br = !pomo.br; pomo.left = pomo.br ? 300 : 1500; } pomoShow(); }, 1000);
  pomoShow();
});

/* ---------------- keyboard ---------------- */
let gk = false, typed = '';
const KONAMI = 'ArrowUp,ArrowUp,ArrowDown,ArrowDown,ArrowLeft,ArrowRight,ArrowLeft,ArrowRight,b,a'; let kseq = [];
document.addEventListener('keydown', e => {
  kseq = kseq.concat(e.key).slice(-10); if (kseq.join() === KONAMI) { document.body.classList.toggle('malice'); S.ach.malice = S.ach.malice || true; checkAch(); save(); toast(document.body.classList.contains('malice') ? 'Malice is the network.' : 'Malice has left the network.'); }
  if ($('#ovSearch').classList.contains('on')) {
    if (e.key === 'Escape') closeSearch(); else if (e.key === 'ArrowDown') { son = Math.min(sres.length - 1, son + 1); renderRes(); e.preventDefault(); } else if (e.key === 'ArrowUp') { son = Math.max(0, son - 1); renderRes(); e.preventDefault(); } else if (e.key === 'Enter') pickRes(son);
    return;
  }
  if (e.key === 'Escape') { closeDlg(); return; }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); return; }
  const tag = (e.target.tagName || '').toLowerCase(); if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key.length === 1) { typed = (typed + e.key.toLowerCase()).slice(-10); if (typed === 'solveig123') { S.ach.cracked = S.ach.cracked || true; checkAch(); save(); toast('Cracked in about six minutes. This is why WPA3 uses SAE.'); } }
  if (gk) { gk = false; const m = {h: 'home', l: 'learn', p: 'practice', e: 'exam', c: 'cards', b: 'labs', r: 'review', m: 'map', g: 'glossary', f: 'formulas'}[e.key]; if (m) go(m); return; }
  if (e.key === '/') { e.preventDefault(); openSearch(); return; }
  if (e.key === 'g') { gk = true; setTimeout(() => gk = false, 1200); return; }
  if (e.key === '?') { dlg(`<h2>Keyboard shortcuts</h2><table>${[['/ or Ctrl K','Search everything'],['g then h l p e c b r m','Go to Home, Learn, Practice, Exam, Cards, Labs, Review, Map'],['t','Toggle dark mode'],['f','Fullscreen'],['1 – 4','Choose an option / rate a card'],['space','Flip flashcard'],['s','Show syllabus for the question'],['u','Mark question uncertain'],['← →','Previous / next question'],['Esc','Close dialogs']].map(r => `<tr><td><kbd>${r[0]}</kbd></td><td>${r[1]}</td></tr>`).join('')}</table><p class="small muted">There are also two hidden features. One involves a famous code, the other the password your group cracked.</p><button class=btn data-close>Close</button>`); return; }
  if (e.key === 't') { toggleTheme(); return; }
  if (e.key === 'f') { full(); return; }
  if (cur === 'cards') { if (e.key === ' ') { e.preventDefault(); fcFlip = !fcFlip; route(); return; } if (fcFlip && '1234'.includes(e.key)) { rateCard(['0','3','4','5'][+e.key - 1]); return; } }
  if (cur === 'practice' && session) {
    const id = session.ids[session.i], q = QBY[id];
    if (q.type === 'mcq' && '1234'.includes(e.key)) { const b = $$(`#q-${id} .opt`)[+e.key - 1]; if (b && !b.disabled) b.click(); }
    if (e.key === 's') $(`#q-${id} [data-act=syl]`).click();
    if (e.key === 'u') $(`#q-${id} [data-act=flag]`).click();
    if (e.key === 'ArrowRight' && session.i < session.ids.length - 1) { session.i++; route(); }
    if (e.key === 'ArrowLeft' && session.i > 0) { session.i--; route(); }
  }
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.classList && e.target.classList.contains('numin')) { const b = $(`#q-${e.target.dataset.q} [data-act=checknum]`); if (b) b.click(); } });

checkAch(); route();
}

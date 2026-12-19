const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto('file:///tmp/claude-0/s/920188058585/scratchpad/v7/overlay.html');
  await p.evaluate(() => document.fonts.ready);
  await p.evaluate(() => {
    const ovB = el => { const c = el.querySelector('.cols'); return c.scrollWidth > c.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1; };
    const ovR = el => el.scrollHeight > el.clientHeight + 1;
    for (const pg of document.querySelectorAll('.pg')) {
      const b = pg.querySelector('.bot'), r = pg.querySelector('.right');
      let fs = 12.8; b.style.fontSize = fs + 'pt';
      while (ovB(b) && fs > 11.0) { fs -= 0.2; b.style.fontSize = fs + 'pt'; }
      if (ovB(b)) {
        const more = document.createElement('div'); more.innerHTML = '<div class="hd2">✓ Also works</div>';
        r.insertBefore(more, r.querySelector('.hd2'));
        const cols = b.querySelector('.cols');
        while (ovB(b)) { const it = cols.lastElementChild; const d = document.createElement('div'); d.className = 'it';
          d.innerHTML = it.innerHTML.replace(' · ', '<br>'); more.insertBefore(d, more.children[1] || null); it.remove(); }
      }
      let fr = 13.0; r.style.fontSize = fr + 'pt';
      while (ovR(r) && fr > 10.4) { fr -= 0.2; r.style.fontSize = fr + 'pt'; }
    }
  });
  const over = await p.evaluate(() => [...document.querySelectorAll('.right,.bot')].map(el => {
    const c = el.querySelector('.cols');
    let used;
    if (c) { const its=[...c.children]; const r=c.getBoundingClientRect(); const mid=r.left+r.width/2;
      const left=its.filter(i=>i.getBoundingClientRect().left<mid), right=its.filter(i=>i.getBoundingClientRect().left>=mid);
      const bot=a=>a.length?Math.max(...a.map(i=>i.getBoundingClientRect().bottom)):r.top;
      const over = c.scrollWidth - c.clientWidth;
      used = over>2 ? 999 : Math.round(100*(Math.max(bot(left),bot(right))-el.getBoundingClientRect().top)/el.clientHeight);
    } else { const its=[...el.children]; used=Math.round(100*(Math.max(...its.map(i=>i.getBoundingClientRect().bottom))-el.getBoundingClientRect().top)/el.clientHeight); if(el.scrollHeight>el.clientHeight+1) used=999; }
    return el.id+':'+used;
  }));
  console.log('overflow', JSON.stringify(over));
  await p.pdf({ path: '/tmp/claude-0/s/920188058585/scratchpad/v7/overlay.pdf', preferCSSPageSize: true, printBackground: false });
  await b.close();
})();

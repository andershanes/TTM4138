import html, sys
sys.path.insert(0, '/tmp/claude-0/s/920188058585/scratchpad/v7')
from attacks import P, ASSUME, EXAM, FIX

S = 0.86          # scale of v7 page
X0, Y0 = 6, 6     # where scaled content (clip 19,16,576,827) is placed, pt
CW, CH = (576-19)*S, (827-16)*S
RX = X0 + CW + 6  # right column left edge
RW = 595.28 - RX - 6
BY = Y0 + CH + 5  # bottom strip top
BH = 841.89 - BY - 6

def e(s):
    import re
    s = html.escape(s)
    s = re.sub(r'\^\(([^)]*)\)', r'<sup>\1</sup>', s)
    s = re.sub(r'\^([-\w]+)', r'<sup>\1</sup>', s)
    s = re.sub(r'_([A-Za-z0-9+]+)', r'<sub>\1</sub>', s)
    return s

def page(n):
    topic, can, cannot = P[n]
    li_can = ''.join(f'<div class="it"><b>{e(a)}</b> · {e(b)}</div>' for a, b in can)
    li_no = ''.join(f'<div class="it"><b>{e(a)}</b><br>{e(b)}</div>' for a, b in cannot)
    return f'''<div class="pg">
<div class="right" id="r{n}"><div class="hd">✗ Can't · why</div>{li_no}<div class="hd2">Defences</div>{"".join(f'<div class="it fx">• {e(x)}</div>' for x in FIX[n])}<div class="hd2">Assumes</div><div class="it">{e(ASSUME[n])}</div><div class="hd2">Exam line</div><div class="it ex">{e(EXAM[n])}</div></div>
<div class="bot" id="b{n}"><div class="hd">✓ Attacks that work · {e(topic)} <span class="sub">(how · fix)</span></div><div class="cols">{li_can}</div></div>
</div>'''

css = f'''
@font-face{{font-family:'Hand';src:url('file:///tmp/claude-0/s/920188058585/scratchpad/work/out/Caveat.ttf')}}
@page{{size:595.28pt 841.89pt;margin:0}}
html,body{{margin:0;padding:0}}
body{{font-family:'Hand','DejaVu Sans',sans-serif;color:#1c3c9d;font-variant-ligatures:none;font-weight:500}}
.pg{{position:relative;width:595.28pt;height:841.89pt;page-break-after:always;overflow:hidden}}
.right,.bot{{position:absolute;box-sizing:border-box;border:1.3px solid #1c3c9d;border-radius:7px;padding:3pt 4pt;overflow:hidden}}
.right{{left:{RX}pt;top:{Y0+2}pt;width:{RW}pt;height:{CH-2}pt;font-size:FSRpt;line-height:1.04}}
.bot{{left:{X0}pt;top:{BY}pt;width:{595.28-2*X0}pt;height:{BH}pt;font-size:FSBpt;line-height:1.04}}
.hd{{font-weight:700;font-size:1.2em;text-decoration:underline;text-underline-offset:2px;margin-bottom:2pt}}
.hd2{{font-weight:700;text-decoration:underline;margin-top:4pt}}
.fx{{margin-bottom:1pt!important}}
sub{{font-size:.7em;line-height:0}}
.ex{{font-style:italic}}
.sub{{font-weight:500;font-size:.8em;text-decoration:none}}
.cols{{column-count:2;column-gap:10pt;column-rule:1px dashed #9fb0dd}}
.it{{break-inside:avoid;margin:0 0 2.2pt}}
.right .it{{margin-bottom:5pt}}
sup{{font-size:.7em;line-height:0}}
'''

def build(fsr=12.2, fsb=12.2, pages=range(1, 21)):
    c = css.replace('FSR', str(fsr)).replace('FSB', str(fsb))
    body = ''.join(page(n) for n in pages)
    return f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>{c}</style></head><body>{body}</body></html>'

if __name__ == '__main__':
    open('/tmp/claude-0/s/920188058585/scratchpad/v7/overlay.html', 'w').write(build())
    print(dict(S=S, RX=round(RX,1), RW=round(RW,1), BY=round(BY,1), BH=round(BH,1), CW=round(CW,1), CH=round(CH,1)))

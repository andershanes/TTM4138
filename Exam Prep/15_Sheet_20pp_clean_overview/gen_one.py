import sys, re, html
sys.path.insert(0,'/tmp/claude-0/s/920188058585/scratchpad/v7')
from attacks import P

def e(s):
    s=html.escape(s)
    s=re.sub(r'\^\(([^)]*)\)',r'<sup>\1</sup>',s)
    s=re.sub(r'\^([-\w]+)',r'<sup>\1</sup>',s)
    s=re.sub(r'_([A-Za-z0-9+]+)',r'<sub>\1</sub>',s)
    return s

ORDER=[(1,'Radio & MAC'),(2,'IFF / chal–resp / Schnorr'),(3,'Random · AEAD · Ascon · WEP'),
(4,'WLAN · 802.1X · WPA2/3'),(5,'4G EPS-AKA & 5G-AKA'),(6,'SUCI / privacy / false cell'),
(7,'Ping-pong MAC (S6)'),(8,'Six-msg chal–resp (S7)'),(9,'Lab 4-way HS (S8, Fig2)'),
(10,'WPA2 EAPOL-Key & KRACK'),(11,'SAE commit/confirm (S9)'),(12,'SAE states & validation'),
(13,'Diffie–Hellman (MODP/EC)'),(14,'2025 Fig1 · M1–M4 fail'),(15,'2025 Q9–11 · retry/integrity'),
(16,'2025 Fig2 · Dragonfly MODP'),(17,'Fig2 in EC (own)'),(18,'WPA3 end-to-end'),
(19,'Double Ratchet (Oset)'),(20,'Galileo OSNMA (Shouaib)')]

def nm(lst): return ' · '.join(e(n) for n,_ in lst)

blocks=[]
for k,title in ORDER:
    _,can,cannot=P[k]
    blocks.append(f'<div class="blk"><div class="bt">{e(title)}</div>'
        f'<div class="cw"><b>✓</b> {nm(can)}</div>'
        f'<div class="cn"><b>✗</b> {nm(cannot)}</div></div>')

css='''@page{size:A4;margin:6mm 6mm 5mm 6mm;}
@font-face{font-family:Caveat;src:url(Caveat.ttf);}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Caveat,cursive;color:#1d3c9e;font-variant-ligatures:none}
h1{font-size:19px;border-bottom:2px solid #1d3c9e;padding-bottom:1px;margin-bottom:3px}
h1 .s{font-size:11px;font-weight:normal;color:#3a55b0}
.wrap{column-count:3;column-gap:6mm;column-fill:balance}
.blk{break-inside:avoid;margin-bottom:6px;padding-bottom:4px;border-bottom:1px dotted #a7b6e2}
.bt{font-size:14px;font-weight:700;text-decoration:underline;line-height:1.08}
.cw,.cn{font-size:11.2px;line-height:1.16;margin-top:1px}
.cw b{color:#1746c8}.cn b{color:#8a2b6b}
sup{font-size:.7em}sub{font-size:.7em}'''

out=f'''<!doctype html><html><head><meta charset="utf-8"><style>{css}</style></head>
<body><h1>Attack overview · every protocol <span class="s">✓ = attacks that work · ✗ = attacks that don't (why: see the protocol's own page)</span></h1>
<div class="wrap">{''.join(blocks)}</div></body></html>'''
open('atlas/one.html','w').write(out)
print('wrote one.html',len(blocks),'blocks')

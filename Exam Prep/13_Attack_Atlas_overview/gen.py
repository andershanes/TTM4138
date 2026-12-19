import sys, re, html
sys.path.insert(0, '/tmp/claude-0/s/920188058585/scratchpad/v7')
from attacks import P


css = """
@font-face{font-family:'Hand';src:url('out/Caveat.ttf') format('truetype');font-weight:400 700}
@page{size:A4;margin:0}
*{box-sizing:border-box}
body{margin:0;font-family:'Hand','DejaVu Sans',sans-serif;color:#1c3c9d;font-weight:500;font-variant-ligatures:none}
.page{width:210mm;height:297mm;padding:7mm 8mm 6mm;display:flex;flex-direction:column;overflow:hidden;page-break-after:always;position:relative}
.ph{display:flex;align-items:flex-end;border-bottom:1.6px solid #1c3c9d;padding-bottom:2mm;margin-bottom:2.5mm}
.ph>div:first-child{flex:1}
.ph .t{font-size:24px;font-weight:700}
.ph .s{font-size:13px;margin-left:10px;opacity:.85}
.ph .n{font-size:22px;font-weight:700}
.cols{flex:1;column-count:2;column-gap:7mm;column-fill:balance;overflow:hidden}
.blk{break-inside:avoid;margin:0 0 3.4mm;padding-bottom:2mm;border-bottom:1px dashed #9fb0dd}
.bt{font-size:17px;font-weight:700;text-decoration:underline;text-underline-offset:2px;margin-bottom:1mm}
.cw,.cn{font-size:14px;line-height:1.12;margin:0.6mm 0}
.tag{font-weight:700;font-size:12px;border-radius:5px;padding:0 4px;margin-right:3px;color:#fff}
.tag.ok{background:#1c3c9d}
.tag.no{background:#fff;color:#1c3c9d;border:1.2px solid #1c3c9d}
sup{font-size:.7em}sub{font-size:.7em}
"""

def e(s):
    s = html.escape(s)
    s = re.sub(r'\^\(([^)]*)\)', r'<sup>\1</sup>', s)
    s = re.sub(r'\^([-\w]+)', r'<sup>\1</sup>', s)
    s = re.sub(r'_([A-Za-z0-9+]+)', r'<sub>\1</sub>', s)
    return s

# order of blocks per page (by P key), with a short display title
PAGE1 = [
 (1,'Radio & MAC layer'),(2,'IFF / challenge–response / Schnorr'),
 (3,'Randomness · AEAD · Ascon · WEP'),(4,'WLAN access · 802.1X · WPA2/3'),
 (7,'Raw MAC ping-pong (S6)'),(8,'Six-message challenge–response (S7)'),
 (9,'Lab 4-way handshake (S8, Fig. 2)'),(10,'WPA2 EAPOL-Key & KRACK'),
 (14,'2025 Fig. 1 · M1–M4 failures'),(15,'2025 Q9–Q11 · retries & integrity'),
]
PAGE2 = [
 (11,'SAE commit / confirm (S9)'),(12,'SAE states & validation'),
 (13,'Diffie–Hellman (MODP / EC)'),(16,'2025 Fig. 2 · Dragonfly MODP'),
 (17,'Fig. 2 in EC (own)'),(18,'WPA3 end to end'),
 (5,'4G EPS-AKA & 5G-AKA'),(6,'SUCI / privacy / false cells'),
 (19,'Double Ratchet (Oset)'),(20,'Galileo OSNMA (Shouaib)'),
]

def names(items):
    return [n for n, _ in items]

def block(key, title):
    _, can, cannot = P[key]
    cans = ' · '.join(e(n) for n in names(can))
    nos = ' · '.join(e(n) for n in names(cannot))
    return (f'<div class="blk"><div class="bt">{e(title)}</div>'
            f'<div class="cw"><span class="tag ok">WORKS</span> {cans}</div>'
            f'<div class="cn"><span class="tag no">CAN\'T</span> {nos}</div></div>')

def page(blocks, n, sub):
    body = ''.join(block(k, t) for k, t in blocks)
    return (f'<div class="page"><div class="ph"><div><span class="t">Attack atlas · every protocol at a glance</span>'
            f'<span class="s">{sub} · detail (how + fix) on each protocol\'s own page</span></div>'
            f'<div class="n">{n}</div></div><div class="cols">{body}</div></div>')

doc = (page(PAGE1, 'A', 'radio → Wi-Fi') + page(PAGE2, 'B', 'SAE · DH · exam · mobile · essays'))
full = "<!DOCTYPE html><html><head><meta charset='utf-8'><style>"+css+"</style></head><body>"+doc+"</body></html>"
open('/tmp/claude-0/s/920188058585/scratchpad/atlas/atlas.html', 'w').write(full)
print('ok')

import sys, pymupdf as f
sys.path.insert(0, '/tmp/claude-0/s/920188058585/scratchpad/v7')
from build_overlay import S, X0, Y0, CW, CH
D = '/tmp/claude-0/s/920188058585/scratchpad/v7/'
src = f.open(D + 'v7.pdf'); ov = f.open(D + 'overlay.pdf')
out = f.open()
clip = f.Rect(19, 16, 576, 827)
for i in range(len(src)):
    pg = out.new_page(width=595.28, height=841.89)
    pg.show_pdf_page(f.Rect(X0, Y0, X0 + CW, Y0 + CH), src, i, clip=clip)
    pg.show_pdf_page(pg.rect, ov, i)
out.save(D + 'v8.pdf', garbage=3, deflate=True)
print('pages', len(out))

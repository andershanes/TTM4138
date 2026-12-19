import pymupdf as fz
SRC='Exam Prep working/final.pdf'
OUT='Exam Prep working/final_tabs.pdf'
FONT='atlas/out/Caveat.ttf'
BLUE=(0.113,0.235,0.62); FAINT=(0.80,0.85,0.96); WHITE=(1,1,1)

SEC=[('LECTURES',0)]*6+[('LABS',1)]*6+[('EXAM 2025',2)]*4+[('EC · PART III',3)]+[('ATTACK MAP',4)]+[('ESSAYS',5)]*2
NAMES=['LECTURES','LABS','EXAM 2025','EC·PART III','ATTACK MAP','ESSAYS']
NSEC=6
src=fz.open(SRC)
out=fz.open()
PW,PH=src[0].rect.width, src[0].rect.height
SC=0.922
cw,ch=PW*SC,PH*SC
ox=6; oy=(PH-ch)/2
# right strip for tabs
sx0=ox+cw+3; sx1=PW-3
centers=[70+i*(770-70)/(NSEC-1) for i in range(NSEC)]
HALF=58
for i in range(src.page_count):
    p=out.new_page(width=PW,height=PH)
    p.show_pdf_page(fz.Rect(ox,oy,ox+cw,oy+ch), src, i)
    name,si=SEC[i]
    cy=centers[si]; y0=cy-HALF; y1=cy+HALF
    sh=p.new_shape(); sh.draw_rect(fz.Rect(sx0,y0,sx1,y1),radius=0.3)
    sh.finish(fill=BLUE, color=None, width=0); sh.commit()
    fs=11.5
    px=(sx0+sx1)/2 + fs*0.36; py=y1-6
    p.insert_text(fz.Point(px,py), NAMES[si], fontname='Cv', fontfile=FONT,
                  fontsize=fs, color=WHITE, rotate=90)
out.save(OUT, garbage=4, deflate=True)
print('wrote',OUT,out.page_count,'pages  strip',round(sx0),'-',round(sx1))

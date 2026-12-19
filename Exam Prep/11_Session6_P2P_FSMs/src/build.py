import re,glob,os
t=open('template.html').read()
pages=[];scripts=[]
for f in sorted(glob.glob('pages/p*.html')):
    s=open(f).read()
    for m in re.findall(r'<script>(.*?)</script>',s,flags=re.S): scripts.append(m)
    s=re.sub(r'<script>.*?</script>','',s,flags=re.S)
    pages.append(s)
out=t.replace('<!--PAGES-->','\n'.join(pages)).replace('<!--SCRIPTS-->','<script>\n'+'\n'.join(scripts)+'\n</script>')
open('out/compendium.html','w').write(out)
print(len(pages),'pages')

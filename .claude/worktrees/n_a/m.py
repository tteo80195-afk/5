import sys
from PIL import Image
f=sys.argv[2:]; im=[Image.open(x).convert('RGB') for x in f]; H=1700
im=[i.crop((0,0,i.width,min(i.height,H))) for i in im]
o=Image.new('RGB',(sum(i.width+20 for i in im),H),'#888'); x=0
for i in im: o.paste(i,(x,0)); x+=i.width+20
o.save(sys.argv[1])

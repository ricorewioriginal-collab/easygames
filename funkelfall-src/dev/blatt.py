import sys
from PIL import Image
a,b,c=map(int,sys.argv[1:4]);ix=list(range(a,b));im=[Image.open(f'/tmp/w/a{i}.png') for i in ix];w,h=im[0].size;W=1920//c;H=W*h//w;o=Image.new('RGB',(1920,H*((len(im)+c-1)//c)));[o.paste(m.resize((W,H)),(k%c*W,k//c*H)) for k,m in enumerate(im)];o.save(f'/tmp/w/blatt{a}.png')

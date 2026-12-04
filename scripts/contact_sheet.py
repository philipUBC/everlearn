#!/usr/bin/env python3
"""Generate six-stage contact sheet for all processed photographs."""
from pathlib import Path
import json
from PIL import Image,ImageOps,ImageDraw,ImageFont
ROOT=Path(__file__).resolve().parents[1]
W,H=240,250
files=sorted((ROOT/'assets/graded').glob('*.png'))
qa=json.loads((ROOT/'assets/metadata/quality-review.json').read_text())
canvas=Image.new('RGB',(6*W,max(1,len(files))*H+45),'white');d=ImageDraw.Draw(canvas)
for i,title in enumerate(['Original','Foreground','Warm grade','Cream #F7F2EA','Sage #E5EADD','Forest #344E41']):d.text((i*W+10,12),title,fill='black')
for row,p in enumerate(files):
 orig=next((ROOT/'assets/originals').glob(p.stem+'.*')); cut=ROOT/'assets/cutouts'/p.name
 images=[Image.open(orig),Image.open(cut),Image.open(p),Image.open(p),Image.open(p),Image.open(p)]
 for col,(im,bg) in enumerate(zip(images,['#eee','#fff','#fff','#F7F2EA','#E5EADD','#344E41'])):
  tile=Image.new('RGBA',(W,H-30),bg);im=ImageOps.exif_transpose(im).convert('RGBA');im.thumbnail((W-24,H-48),Image.Resampling.LANCZOS);tile.alpha_composite(im,((W-im.width)//2,(H-30-im.height)//2));canvas.paste(tile.convert('RGB'),(col*W,row*H+45));d.text((col*W+10,row*H+H+20),p.stem+(' [REJECTED]' if qa.get(p.stem,{}).get('status')=='rejected' else ''),fill='black')
canvas.save(ROOT/'assets/reports/contact-sheet.jpg',quality=92)
# QA sheets include rejected images and stay local; only accepted photos enter public/.
print(canvas.size)

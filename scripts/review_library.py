"""Render a visual index of every imported PDF page, keeping it local."""
import json, math
from pathlib import Path
import pymupdf as fitz
from PIL import Image,ImageOps,ImageDraw
ROOT=Path(__file__).resolve().parents[1]
manifest=json.loads((ROOT/'storage/library/catalogue.json').read_text())
out=ROOT/'output/library/page-review';out.mkdir(parents=True,exist_ok=True)
tiles=[];records=[]
for file in manifest['files']:
 if file.get('isImage'):continue
 with fitz.open(ROOT/file['pdfPath']) as pdf:
  for index,page in enumerate(pdf):
   scale=min(190/page.rect.width,140/page.rect.height)
   pix=page.get_pixmap(matrix=fitz.Matrix(scale,scale),alpha=False)
   tile=Image.new('RGB',(220,172),'#f7f5ef');im=Image.frombytes('RGB',[pix.width,pix.height],pix.samples)
   tile.paste(im,((220-im.width)//2,5));ImageDraw.Draw(tile).text((8,148),f"{file['id'][-6:]} / {index+1}",fill='#28352d');tiles.append(tile)
  records.append({'file':file['filename'],'pages':len(pdf),'rendered':True})
for start in range(0,len(tiles),80):
 batch=tiles[start:start+80];sheet=Image.new('RGB',(2200,172*math.ceil(len(batch)/10)),'#f7f5ef')
 for i,tile in enumerate(batch):sheet.paste(tile,(i%10*220,i//10*172))
 sheet.save(out/f'sheet-{start//80+1:02}.jpg',quality=90)
(out/'report.json').write_text(json.dumps({'renderedPages':len(tiles),'documents':records},ensure_ascii=False,indent=2))
print(f'Rendered {len(tiles)} pages from {len(records)} original or converted PDFs.')

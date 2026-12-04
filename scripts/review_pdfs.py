"""Render every demo PDF for visual review, without changing originals."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import subprocess, shutil, os, json
from PIL import Image, ImageOps, ImageDraw
ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'output/pdf-review'
binary = os.environ.get('PDFTOPPM') or shutil.which('pdftoppm')
if not binary:
    raise SystemExit('Set PDFTOPPM to a local Poppler pdftoppm executable.')
OUT.mkdir(parents=True, exist_ok=True)
pdfs = sorted((ROOT/'public/materials').glob('*/*.pdf'))
def render(pdf):
    dest = OUT/pdf.parent.name
    dest.mkdir(exist_ok=True)
    subprocess.run([binary,'-scale-to','800','-png',str(pdf),str(dest/pdf.stem)],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.PIPE)
with ThreadPoolExecutor(max_workers=4) as pool:
    list(pool.map(render,pdfs))
counts={}
for lang in ['zh-hant','zh-hans','en','fr']:
    pages = sorted((OUT/lang).glob('*.png'))
    counts[lang]=len(pages)
    sheet=Image.new('RGB',(840, len(pages)//2*640),'#EADFCC')
    draw=ImageDraw.Draw(sheet)
    for index,file in enumerate(pages):
        thumb=ImageOps.contain(Image.open(file).convert('RGB'),(390,590))
        x=(index%2)*420+15;y=(index//2)*640+30
        sheet.paste(thumb,(x,y));draw.text((x,y-20),file.stem,fill='#344E41')
    sheet.save(OUT/f'{lang}-all-pages.jpg',quality=90)
(OUT/'render-report.json').write_text(json.dumps({'pdfs':len(pdfs),'rendered_pages':counts},indent=2))
print(json.dumps({'pdfs':len(pdfs),'rendered_pages':counts}))

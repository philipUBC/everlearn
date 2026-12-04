#!/usr/bin/env python3
"""Repeatable, local-only foreground extraction; originals never overwritten.
Model weights and failures stay inside this checkout. See MODEL_LICENSES.md.
"""
import argparse, hashlib, json, os, sys, time
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
os.environ.setdefault('U2NET_HOME',str(ROOT/'.cache/models'))
os.environ.setdefault('NUMBA_CACHE_DIR',str(ROOT/'.cache/numba'))
os.environ.setdefault('OMP_NUM_THREADS','8')
from PIL import Image,ImageOps,ImageFilter
from rembg import new_session,remove
MODELS=('u2net','isnet-general-use','birefnet-general','birefnet-portrait')
def run(a):
 a.output.mkdir(parents=True,exist_ok=True); records=[]
 session=None
 for source in sorted(a.input.glob('*')):
  if source.suffix.lower() not in ('.png','.jpg','.jpeg','.webp'):continue
  if a.only and source.stem not in a.only.split(','):continue
  target=a.output/(source.stem+'.png')
  if target.exists() and not a.force: print('skip',target.name,flush=True);continue
  try:
   if session is None: session=new_session(a.model,providers=['CPUExecutionProvider'])
   image=ImageOps.exif_transpose(Image.open(source)).convert('RGB'); image.thumbnail((a.max_size,a.max_size),Image.Resampling.LANCZOS)
   result=remove(image,session=session,alpha_matting=a.alpha_matting,alpha_matting_foreground_threshold=240,alpha_matting_background_threshold=10,alpha_matting_erode_size=5,post_process_mask=False).convert('RGBA')
   alpha=result.getchannel('A');alpha=alpha.filter(ImageFilter.GaussianBlur(a.edge_radius)) if a.edge_radius else alpha
   result.putalpha(alpha)
   bbox=alpha.point(lambda x:255 if x>8 else 0).getbbox()
   if not bbox:raise ValueError('Empty foreground')
   result=result.crop(bbox); result=ImageOps.expand(result,border=24,fill=(0,0,0,0));result.save(target,optimize=True)
   record={'asset':source.stem,'model':a.model,'input_sha256':hashlib.sha256(source.read_bytes()).hexdigest(),'output':str(target.relative_to(ROOT)),'dimensions':result.size,'alpha_extrema':result.getchannel('A').getextrema(),'alpha_matting':a.alpha_matting,'edge_radius':a.edge_radius,'status':'processed; requires contact-sheet visual review'}
   records.append(record);print(json.dumps(record),flush=True)
  except Exception as e:
   records.append({'asset':source.stem,'status':'failed','error':str(e)});print('failed',source.name,str(e),file=sys.stderr,flush=True)
 report=ROOT/'assets/reports/background-removal.json'
 previous=json.loads(report.read_text()) if report.exists() else []
 replaced={x['asset'] for x in records};report.write_text(json.dumps([x for x in previous if x['asset'] not in replaced]+records,indent=2))
 return any(x['status']=='failed' for x in records)
if __name__=='__main__':
 p=argparse.ArgumentParser(description=__doc__);p.add_argument('--input',type=Path,default=ROOT/'assets/originals');p.add_argument('--output',type=Path,default=ROOT/'assets/cutouts');p.add_argument('--model',choices=MODELS,default='u2net');p.add_argument('--max-size',type=int,default=1600);p.add_argument('--edge-radius',type=float,default=.25);p.add_argument('--alpha-matting',action='store_true');p.add_argument('--only',help='Comma-separated asset IDs');p.add_argument('--force',action='store_true');sys.exit(bool(run(p.parse_args())))

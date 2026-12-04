#!/usr/bin/env python3
"""Non-destructive, alpha-preserving, restrained warmth with per-asset overrides."""
import argparse,json
from pathlib import Path
from PIL import Image,ImageEnhance
ROOT=Path(__file__).resolve().parents[1]
def main():
 p=argparse.ArgumentParser(description=__doc__);p.add_argument('--input',type=Path,default=ROOT/'assets/cutouts');p.add_argument('--output',type=Path,default=ROOT/'assets/graded');p.add_argument('--saturation',type=float,default=.94);p.add_argument('--warmth',type=float,default=.012);p.add_argument('--config',type=Path,default=ROOT/'assets/metadata/grading.json');p.add_argument('--force',action='store_true');a=p.parse_args();a.output.mkdir(parents=True,exist_ok=True)
 overrides=json.loads(a.config.read_text()) if a.config.exists() else {}
 for path in sorted(a.input.glob('*.png')):
  out=a.output/path.name
  if out.exists() and not a.force: continue
  im=Image.open(path).convert('RGBA');alpha=im.getchannel('A');rgb=im.convert('RGB');opts=overrides.get(path.stem,{})
  sat=opts.get('saturation',a.saturation);warm=opts.get('warmth',a.warmth)
  rgb=ImageEnhance.Color(rgb).enhance(sat);r,g,b=rgb.split();r=r.point(lambda v:min(255,round(v*(1+warm))));b=b.point(lambda v:round(v*(1-warm)));rgb=Image.merge('RGB',(r,g,b)).convert('RGBA');rgb.putalpha(alpha);rgb.save(out,optimize=True);print('graded',path.name,sat,warm)
if __name__=='__main__':main()

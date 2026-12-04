#!/usr/bin/env python3
"""Produce transparent PNG/WebP, preserving aspect ratio and avoiding upscaling."""
import argparse,csv,json
from pathlib import Path
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]
def main():
 p=argparse.ArgumentParser();p.add_argument('--input',type=Path,default=ROOT/'assets/graded');p.add_argument('--output',type=Path,default=ROOT/'public/images');p.add_argument('--max-size',type=int,default=1600);p.add_argument('--quality',type=int,default=88);p.add_argument('--force',action='store_true');a=p.parse_args();a.output.mkdir(parents=True,exist_ok=True);report=[]
 qa=json.loads((ROOT/'assets/metadata/quality-review.json').read_text()) if (ROOT/'assets/metadata/quality-review.json').exists() else {}
 for path in sorted(a.input.glob('*.png')):
  if qa.get(path.stem,{}).get('status')=='rejected':continue
  im=Image.open(path).convert('RGBA');limit=a.max_size if path.stem in ('smartphone','phone-hands') else 800;im.thumbnail((limit,limit),Image.Resampling.LANCZOS)
  for ext in ['png','webp']:
   out=a.output/f'{path.stem}.{ext}'
   if a.force or not out.exists():im.save(out,quality=a.quality,method=6,optimize=True)
  report.append({'id':path.stem,'dimensions':im.size,'bytes':(a.output/f'{path.stem}.webp').stat().st_size,'alpha_extrema':im.getchannel('A').getextrema()})
 (ROOT/'assets/reports/optimization.json').write_text(json.dumps(report,indent=2));rows=list(csv.DictReader((ROOT/'assets/metadata/images.csv').open()));present={x['id'] for x in report}
 credits=[{'id':r['asset_id'],'title':r['title'],'creator':r['creator'],'sourceUrl':r['original_source_url'],'license':r['license'],'licenseUrl':r['license_url'],'image':'/images/'+r['asset_id']+'.webp'} for r in rows if r['asset_id'] in present]
 (a.output/'credits.json').write_text(json.dumps(credits,ensure_ascii=False,indent=2));print(json.dumps(report,indent=2))
if __name__=='__main__':main()

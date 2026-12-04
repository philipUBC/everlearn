#!/usr/bin/env python3
"""Check photo provenance hashes, alpha preservation, files, and approved credits."""
from pathlib import Path
import csv,json,hashlib
from PIL import Image,ImageChops
ROOT=Path(__file__).resolve().parents[1]
rows=list(csv.DictReader((ROOT/'assets/metadata/images.csv').open()));qa=json.loads((ROOT/'assets/metadata/quality-review.json').read_text());credits=json.loads((ROOT/'public/images/credits.json').read_text());results=[]
for row in rows:
 asset=row['asset_id'];source=ROOT/row['original_filename'];assert hashlib.sha256(source.read_bytes()).hexdigest()==row['sha256'],asset+' hash mismatch'
 cut=Image.open(ROOT/f'assets/cutouts/{asset}.png').convert('RGBA');grade=Image.open(ROOT/f'assets/graded/{asset}.png').convert('RGBA');assert cut.size==grade.size;assert ImageChops.difference(cut.getchannel('A'),grade.getchannel('A')).getbbox() is None
 rejected=qa.get(asset,{}).get('status')=='rejected'
 if not rejected:
  for ext in ['png','webp']:
   image=Image.open(ROOT/f'public/images/{asset}.{ext}');image.load();assert image.mode=='RGBA';assert image.getchannel('A').getextrema()==(0,255)
  assert any(c['id']==asset for c in credits)
 else:
  assert not any(c['id']==asset for c in credits)
  assert not (ROOT/f'public/images/{asset}.webp').exists()
 results.append({'asset':asset,'original_sha256_matches':True,'alpha_preserved_after_grading':True,'public':not rejected,'status':'pass'})
report={'date':'2026-12-03','records':len(rows),'unique_originals':len({r['sha256'] for r in rows}),'accepted_unique_originals':len({r['sha256'] for r in rows if qa.get(r['asset_id'],{}).get('status')!='rejected'}),'public_asset_paths':len(credits),'checks':results};(ROOT/'assets/reports/asset-validation.json').write_text(json.dumps(report,indent=2));print(json.dumps({k:v for k,v in report.items() if k!='checks'},indent=2))

#!/usr/bin/env python3
"""Download only individually verified CC0 sources. Never searches/changes licenses implicitly."""
import argparse, csv, hashlib, html, json, re, sys
from datetime import date
from pathlib import Path
from urllib.request import Request, urlopen
ROOT=Path(__file__).resolve().parents[1]
LICENSE='https://creativecommons.org/publicdomain/zero/1.0/'
SOURCES=[('phone-hands','28468b5f3b'),('smartphone','28468b5f3b'),('smartphone-cherry','7136654270'),('keyboard','8726926e4b'),('plant','69567da85a'),('computer','96467ade67'),('computer-flatlay','46566f5c6b'),('english','20364711f1'),('pen-notebook','2664712340'),('tea-notebook','576647120a'),('books','888639c77c'),('life','763694bf9f'),('ceramic-mug','86365bf5e6')]
def fetch(url):
 with urlopen(Request(url,headers={'User-Agent':'EverlearnLocalAssetResearch/1.0'}),timeout=90) as r: return r.read()
def download(force=False):
 rows=[]; failures=[]
 for folder in ['assets/originals','assets/metadata','assets/reports']:(ROOT/folder).mkdir(parents=True,exist_ok=True)
 existing_file=ROOT/'assets/metadata/images.csv'
 existing={r['asset_id']:r for r in csv.DictReader(existing_file.open())} if existing_file.exists() else {}
 for asset,id in SOURCES:
  source=f'https://wordpress.org/photos/photo/{id}/'; proof=ROOT/f'assets/metadata/{asset}-source.html'
  try:
   page=fetch(source).decode(); proof.write_text(page)
   blocks=re.findall(r'<script[^>]+type="application/ld\+json"[^>]*>([\s\S]*?)</script>',page)
   image=next(json.loads(b) for b in blocks if 'contentUrl' in b)
   if image.get('license') != LICENSE: raise ValueError('Per-image CC0 assertion missing; refusing download')
   url=image['contentUrl']; ext=Path(url).suffix; original=ROOT/f'assets/originals/{asset}{ext}'
   if force or not original.exists(): original.write_bytes(fetch(url))
   title=re.search(r'<meta[^>]+property="og:description"[^>]+content="([^"]*)',page)
   row={'asset_id':asset,'title':html.unescape(title.group(1)) if title else asset,'creator':image['creator']['name'],'original_source_url':source,'direct_image_url':url,'license':'CC0 1.0','license_url':LICENSE,'date_retrieved':'2026-12-03','modification_history':'Local U2Net foreground extraction; subtle warm grading; resized PNG/WebP. Originals retained.','original_filename':str(original.relative_to(ROOT)),'processed_filename':f'public/images/{asset}.webp','sha256':hashlib.sha256(original.read_bytes()).hexdigest(),'rights_verification_status':'Verified original per-image ImageObject CC0 license and creator, source HTML retained','additional_rights_restrictions':'No model release claimed. Object-only/non-identifying hand images; trademarks do not imply endorsement.'}
   for field in ['modification_history','quality_review_status','processed_filename','additional_rights_restrictions']:
    if field in existing.get(asset,{}):row[field]=existing[asset][field]
   rows.append(row);print(asset,'downloaded',original.stat().st_size,flush=True)
  except Exception as e: failures.append({'asset_id':asset,'error':str(e)});print(asset,e,file=sys.stderr)
 output=ROOT/'assets/metadata/images.csv'
 if rows:
  # Preserve audit records when a transient network failure affects only some sources.
  updated={**existing,**{r['asset_id']:r for r in rows}}
  rows=list(updated.values())
  fields=list(dict.fromkeys(k for row in rows for k in row))
  with output.open('w',newline='') as f: w=csv.DictWriter(f,fieldnames=fields);w.writeheader();w.writerows(rows)
 if not rows and existing:rows=list(existing.values())
 (ROOT/'assets/reports/download-failures.json').write_text(json.dumps(failures,indent=2))
 (ROOT/'assets/metadata/images.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2))
 return len(failures)
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('--force',action='store_true');a=p.parse_args();sys.exit(bool(download(a.force)))

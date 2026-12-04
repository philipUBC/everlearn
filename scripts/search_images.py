"""Discover CC0 photo candidates on original WordPress Photo Directory tag pages.
Candidates are not rights-cleared: inspect each original page before adding it to download_images.py.
Prefer Openverse and Wikimedia Commons when suitable; this source supplied usable original CC0 objects.
"""
import requests,re,json,html
import argparse

from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
p=ROOT/'assets/metadata';p.mkdir(parents=True,exist_ok=True)
def get(tag):
 t=requests.get('https://wordpress.org/photos/t/'+tag+'/',timeout=30).text
 (p/(tag+'.html')).write_text(t)
 out=[]
 for a in re.findall(r'<a[^>]+href="https://wordpress.org/photos/photo/[\s\S]*?</a>',t):
  im=re.search(r'<img[^>]+>',a)
  if not im: continue
  im=im.group(); alt=re.search(r'alt="([^"]*)',im); src=re.search(r'src="([^"]*)',im)
  link=re.search(r'href="(https://wordpress.org/photos/photo/[^"]+)',a)
  if link: out.append(dict(tag=tag,alt=html.unescape(alt.group(1)) if alt else '',thumb=src.group(1),source=link.group(1)))
 return out
out=sum(ThreadPoolExecutor(5).map(get,__import__('sys').argv[1:] or ['phone','laptop','notebook','teacup','reading','senior','elderly','plant','books']),[])
(p/'candidates.json').write_text(json.dumps(out,indent=2))
for i,x in enumerate(out): print(i,x['tag'],x['alt'],x['source'])

"""Read-only intake of the owner's teaching folders. No network or cloud writes.

Originals, generated previews and extracted text stay in ignored local storage.
Only explicitly opted-in local builds display this collection.
"""
from pathlib import Path
from collections import Counter
from concurrent.futures import ThreadPoolExecutor, as_completed
import argparse, csv, hashlib, json, os, re, shutil, subprocess, tempfile, time, zipfile
from xml.etree import ElementTree as ET
from xml.sax.saxutils import escape
from PIL import Image, ImageOps
import pymupdf as fitz

ROOT=Path(__file__).resolve().parents[1]
STORE=ROOT/'storage/library'
REPORT=ROOT/'output/library'
LANGS=['zh-hant','zh-hans','en','fr']

GROUPS=[
 ('restaurant-english','港式茶餐廳點餐英文',['港式茶餐廳點餐英文']),
 ('winter-english','冬天實用英語',['冬天實用英語與防寒求助資源','冬天實用英語']),
 ('flight-search','用 Skyscanner 搜尋與比較機票',['用Skyscanner搜尋與比較機票']),
 ('qwen-slides','用 Qwen 把舊講義變成投影片',['用Qwen把舊講義變成投影片']),
 ('qwen-blackjack','用 Qwen 製作 21 點小遊戲',['用Qwen製作21點小遊戲']),
 ('qwen-introduction','認識及使用 Qwen 人工智能',['認識及使用Qwen人工智能']),
 ('qwen-creative-intro','Qwen 入門與生活創作',['Qwen入門與生活創作']),
 ('ai-creative-tools','人工智能生活應用與圖片影片創作',['人工智能生活應用與圖片影片創作']),
 ('winter-support','溫哥華冬季免費衣物與避寒求助',['溫哥華冬季免費衣物與避寒求助']),
 ('scam-prevention','溫哥華長者防騙與 AI 騙局',['溫哥華長者防騙與AI騙局','温哥华长者防骗与AI骗局','温哥华长者防骗五步法与求助电话']),
 ('paper-longevity','壽字及人物剪紙',['壽字人物','壽字_']),
 ('paper-prosperity','祿字人物剪紙',['祿字人物']),
 ('paper-fortune','福字人物剪紙',['福字人物']),
 ('paper-maple','楓葉剪紙',['楓葉_']),
 ('paper-lion','瑞獅剪紙與面具圖樣',['瑞獅面具','瑞獅_']),
 ('ai-restaurant-examples','AI 創作練習：餐牌、菜式與人物圖片',['509私房菜']),
]

def sha(path):
 h=hashlib.sha256()
 with path.open('rb') as f:
  for block in iter(lambda:f.read(1024*1024),b''):h.update(block)
 return h.hexdigest()

def classify(source):
 folder=source.parts[0];name=source.name
 if folder=='剪紙班':return 'papercut'
 if folder=='英文班':return 'esl'
 if folder=='電腦班':return 'computer'
 if folder=='智能手機班':
  return 'ai' if any(x in name for x in ['Qwen','Duck.ai','人工智能生活','509私房菜','半日遊']) else 'smartphone'
 return 'health' if any(x in name for x in ['藥房','醫院','醫療']) else 'daily'

def group_for(relative):
 for ident,title,patterns in GROUPS:
  if any(p in relative.name for p in patterns):return ident,title
 title=relative.stem.split('_')[0]
 return 'lesson-'+hashlib.sha256((str(relative.parent)+'/'+title).encode()).hexdigest()[:12],title

def language(relative):
 name=relative.name
 if '简体' in name or '簡體' in name:return ['zh-hans']
 if relative.parts[0]=='英文班' or any(x in name for x in ['英文活動海報','中英雙語','學英文','Windows與Chromebook']):return ['zh-hant','en'] if '英文活動海報' not in name else ['en']
 return ['zh-hant']

def xml_sections(path):
 if path.suffix.lower() not in ['.pptx','.docx']:return []
 result=[]
 with zipfile.ZipFile(path) as archive:
  if path.suffix.lower()=='.pptx':
   names=sorted([n for n in archive.namelist() if re.fullmatch(r'ppt/slides/slide\d+\.xml',n)],key=lambda n:int(re.search(r'slide(\d+)',n)[1]))
   for i,name in enumerate(names):
    tree=ET.fromstring(archive.read(name));paragraphs=[]
    for p in tree.iter('{http://schemas.openxmlformats.org/drawingml/2006/main}p'):
     text=''.join(t.text or '' for t in p.iter('{http://schemas.openxmlformats.org/drawingml/2006/main}t')).strip()
     if text:paragraphs.append(text)
    result.append({'page':i+1,'text':'\n'.join(paragraphs)})
  else:
   tree=ET.fromstring(archive.read('word/document.xml'));paragraphs=[]
   for p in tree.iter('{http://schemas.openxmlformats.org/wordprocessingml/2006/main}p'):
    text=''.join(t.text or '' for t in p.iter('{http://schemas.openxmlformats.org/wordprocessingml/2006/main}t')).strip()
    if text:paragraphs.append(text)
   result=[{'page':1,'text':'\n'.join(paragraphs)}]
 return result

def prepare(item,soffice):
 source=Path(item['source']);ext=source.suffix.lower();original=ROOT/item['originalPath'];original.parent.mkdir(parents=True,exist_ok=True)
 if not original.exists():shutil.copy2(source,original)
 if sha(original)!=item['sha256']:raise ValueError('Copy checksum mismatch')
 pdf=STORE/'previews'/f"{item['id']}.pdf";thumb=STORE/'thumbnails'/f"{item['id']}.webp";thumb.parent.mkdir(parents=True,exist_ok=True);pdf.parent.mkdir(parents=True,exist_ok=True)
 sections=[];pages=None
 if ext in ['.pptx','.docx']:
  sections=xml_sections(original)
  if not pdf.exists():
   if not soffice:raise RuntimeError('LibreOffice unavailable; original preserved')
   with tempfile.TemporaryDirectory(prefix='everlearn-library-') as temp:
    profile=Path(temp);config=profile/'fonts.conf';cache=profile/'fontcache';cache.mkdir()
    config.write_text('<?xml version="1.0"?><!DOCTYPE fontconfig SYSTEM "fonts.dtd"><fontconfig><dir>'+escape(str(ROOT/'assets/fonts'))+'</dir><cachedir>'+escape(str(cache))+'</cachedir><alias><family>Arial Unicode MS</family><prefer><family>Noto Sans TC</family></prefer></alias><alias><family>sans-serif</family><prefer><family>Inter</family><family>Noto Sans TC</family><family>Noto Sans SC</family></prefer></alias></fontconfig>')
    target=profile/'converted';target.mkdir()
    command=[soffice,'-env:UserInstallation='+profile.as_uri(),'--headless','--convert-to','pdf','--outdir',str(target),str(original)]
    run=subprocess.run(command,env={**os.environ,'FONTCONFIG_FILE':str(config),'XDG_CACHE_HOME':str(profile/'cache')},capture_output=True,text=True,timeout=360)
    converted=target/(original.stem+'.pdf')
    if run.returncode or not converted.exists():raise RuntimeError('LibreOffice conversion failed: '+run.stderr[-250:])
    shutil.copyfile(converted,pdf)
 elif ext=='.pdf':pdf=original
 else:
  image=ImageOps.exif_transpose(Image.open(original));image.thumbnail((720,720),Image.Resampling.LANCZOS)
  if image.mode not in ['RGB','RGBA']:image=image.convert('RGB')
  image.save(thumb,'WEBP',quality=88)
  item.update({'thumbnailPath':str(thumb.relative_to(ROOT)),'isImage':True,'previewStatus':'ready','sections':[],'pages':1})
  return item
 document=fitz.open(pdf);pages=len(document)
 if not sections:sections=[{'page':i+1,'text':page.get_text().strip()} for i,page in enumerate(document)]
 # Keep the actual cover. A short title is still more relevant than an
 # instructor's phone-number slide or QR code on the following page.
 cover=0
 page=document[cover];pix=page.get_pixmap(matrix=fitz.Matrix(min(720/page.rect.width,720/page.rect.height),min(720/page.rect.width,720/page.rect.height)),alpha=False)
 image=Image.frombytes('RGB',[pix.width,pix.height],pix.samples);image.save(thumb,'WEBP',quality=86)
 item.update({'pdfPath':str(pdf.relative_to(ROOT)),'pdfSize':pdf.stat().st_size,'thumbnailPath':str(thumb.relative_to(ROOT)),'previewStatus':'ready','pages':pages,'sections':sections,'coverPage':cover+1,'isImage':False})
 document.close();return item

def main():
 parser=argparse.ArgumentParser();parser.add_argument('--source',type=Path,default=Path('/Volumes/NO NAME/VSMS'));parser.add_argument('--workers',type=int,default=2);args=parser.parse_args()
 STORE.mkdir(parents=True,exist_ok=True);REPORT.mkdir(parents=True,exist_ok=True)
 source=args.source.resolve();soffice=shutil.which('soffice');files=[];excluded=[];groups={};failures=[]
 for path in sorted(source.rglob('*')):
  if not path.is_file() or path.name.startswith('.') or path.suffix.lower() not in ['.pdf','.docx','.pptx','.jpg','.jpeg','.png']:continue
  relative=path.relative_to(source)
  if any(x in path.name for x in ['住宅租約','舊婚照']):
   excluded.append({'file':str(relative),'reason':'個人合約或私人相片，並非一般學習教材；原檔保留。'});continue
  ident='file-'+hashlib.sha256(str(relative).encode()).hexdigest()[:16];group,title=group_for(relative);subject=classify(relative)
  item={'id':ident,'source':str(path),'relativeSource':str(relative),'filename':path.name,'format':path.suffix[1:].upper(),'size':path.stat().st_size,'sha256':sha(path),'originalPath':f'storage/library/originals/{ident}{path.suffix.lower()}','languages':language(relative),'groupId':group}
  files.append(item)
  if group not in groups:groups[group]={'id':group,'title':title,'subject':subject,'fileIds':[],'sourceFolder':str(relative.parts[0])}
  groups[group]['fileIds'].append(ident)
 print(f'Indexed {len(files)} source files in {len(groups)} lessons; excluded {len(excluded)} private/non-teaching files.',flush=True)
 ready=[]
 with ThreadPoolExecutor(max_workers=args.workers) as pool:
  futures={pool.submit(prepare,item,soffice):item for item in files}
  for future in as_completed(futures):
   item=futures[future]
   try:result=future.result();ready.append(result);print(f"READY {len(ready)}/{len(files)} {item['filename']}",flush=True)
   except Exception as error:
    item.update({'previewStatus':'failed','previewError':str(error),'sections':[]});ready.append(item);failures.append({'file':item['relativeSource'],'error':str(error)});print('FAILED '+item['filename']+': '+str(error),flush=True)
 ready.sort(key=lambda f:f['relativeSource']);lookup={f['id']:f for f in ready}
 def rank(item):
  name=item['filename'];score=0
  if item['format']=='PPTX':score+=20
  if item['format']=='PDF':score+=10
  if any(x in name for x in ['20頁圖解版','入門加強版','每個生字獨立圖片版','24個詞語']):score+=8
  if '简体' in name or '簡體' in name:score-=5
  if item['previewStatus']!='ready':score-=100
  return score
 lessons=[]
 for group in groups.values():
  members=sorted([lookup[i] for i in group['fileIds']],key=rank,reverse=True);primary=members[0]
  dates=[date for f in members for date in re.findall(r'20\d{2}-\d{2}-\d{2}',f['filename'])]
  kind={'PPTX':['教學投影片','教学投影片','Teaching slides','Diaporama'], 'DOCX':['溫習講義','温习讲义','Lesson handout','Fiche de cours'],'PDF':['課堂教材','课堂教材','Course material','Support de cours'],'PNG':['剪紙圖樣' if group['subject']=='papercut' else '課堂示範圖片','剪纸图样' if group['subject']=='papercut' else '课堂示范图片','Paper-cut pattern' if group['subject']=='papercut' else 'Class example image','Motif de papier découpé' if group['subject']=='papercut' else 'Image de cours'],'JPG':['剪紙圖樣' if group['subject']=='papercut' else '課堂圖片','剪纸图样' if group['subject']=='papercut' else '课堂图片','Paper-cut pattern' if group['subject']=='papercut' else 'Class image','Motif de papier découpé' if group['subject']=='papercut' else 'Image de cours']}[primary['format']]
  formats=list(dict.fromkeys(f['format'] for f in members));courseDate=max(dates) if dates else None
  lessons.append({**group,'demo':False,'localOnly':True,'published':False,'format':primary['format'],'formats':formats,'fileCount':len(members),'primaryFileId':primary['id'],'files':members,'date':courseDate,'languages':list(dict.fromkeys(l for f in members for l in f['languages'])),'popular':False,'content':{lang:{'title':group['title'],'intro':kind[i],'steps':[],'practice':''} for i,lang in enumerate(LANGS)}})
 lessons.sort(key=lambda l: (['smartphone','computer','ai','esl','papercut','health','daily'].index(l['subject']),l['title']))
 manifest={'version':1,'sourceRoot':str(source),'fileCount':len(ready),'lessonCount':len(lessons),'excluded':excluded,'failures':failures,'lessons':lessons,'files':ready}
 (STORE/'catalogue.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2))
 report={'sourceFiles':len(ready)+len(excluded),'importedFiles':len(ready),'groupedLessons':len(lessons),'categories':dict(Counter(l['subject'] for l in lessons)),'formats':dict(Counter(f['format'] for f in ready)),'readyPreviews':sum(f['previewStatus']=='ready' for f in ready),'excluded':excluded,'failures':failures,'sourceFilesModified':0,'remoteUploads':0}
 (REPORT/'intake-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
 with (REPORT/'resource-index.csv').open('w',newline='') as stream:
  writer=csv.DictWriter(stream,fieldnames=['id','groupId','relativeSource','format','size','sha256','previewStatus']);writer.writeheader();writer.writerows({k:item[k] for k in writer.fieldnames} for item in ready)
 print(json.dumps(report,ensure_ascii=False),flush=True)

if __name__=='__main__':main()

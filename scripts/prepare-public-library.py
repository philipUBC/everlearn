"""Prepare only the owner's explicitly approved teaching files for free GitHub hosting."""
import json, hashlib, shutil
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
source=json.loads((ROOT/'storage/library/catalogue.json').read_text())
approval=json.loads((ROOT/'storage/publication/approved-files.json').read_text())
assert {f['id'] for f in source['files']}=={f['id'] for f in approval['files']}
release='materials-2026-12-04'
release_root=ROOT/'storage/publication/release-assets';release_root.mkdir(parents=True,exist_ok=True)
public_files={};uploads=[]
for file in source['files']:
    original=ROOT/file['originalPath']
    assert hashlib.sha256(original.read_bytes()).hexdigest()==file['sha256'],file['id']
    name=file['id']+original.suffix.lower()
    target=release_root/name
    if not target.exists():shutil.copy2(original,target)
    uploads.append({'name':name,'sha256':file['sha256'],'size':file['size']})
    clean={k:v for k,v in file.items() if k not in ('source','relativeSource','originalPath','pdfPath','thumbnailPath')}
    clean['urls']={'original':f'https://github.com/philipUBC/everlearn/releases/download/{release}/{name}'}
    for kind,relative in [('preview',file['originalPath'] if file.get('isImage') else file.get('pdfPath')),('thumbnail',file.get('thumbnailPath'))]:
        if not relative:continue
        src=ROOT/relative;dest=Path('library')/file['id']/(kind+src.suffix.lower())
        dst=ROOT/'public'/dest;dst.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(src,dst)
        clean['urls'][kind]=dest.as_posix()
    clean['pdfPath']=bool(file.get('pdfPath'));clean['thumbnailPath']=bool(file.get('thumbnailPath'))
    public_files[file['id']]=clean
lessons=[]
for lesson in source['lessons']:
    clean={k:v for k,v in lesson.items() if k not in ('sourceFolder','files')}
    clean.update(localOnly=False,published=True,sourceMaterial=True,files=[public_files[x] for x in lesson['fileIds']])
    lessons.append(clean)
result={'version':1,'fileCount':len(public_files),'lessonCount':len(lessons),'lessons':lessons,'files':list(public_files.values())}
(ROOT/'src/data/published-library.json').write_text(json.dumps(result,ensure_ascii=False,separators=(',',':')))
(release_root/'checksums.json').write_text(json.dumps(uploads,ensure_ascii=False,indent=2))
print(f'Prepared {len(lessons)} lessons, {len(public_files)} files; original sources unchanged.')

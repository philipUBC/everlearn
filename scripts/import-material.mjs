// Local owner workflow. Dry run by default; never publishes or contacts the cloud.
import fs from 'node:fs/promises';import path from 'node:path';import crypto from 'node:crypto';
const root=path.resolve(import.meta.dirname,'..');const args=process.argv.slice(2);const manifestPath=args.find(a=>a.startsWith('--manifest='))?.slice(11);
if(!manifestPath)throw Error('Usage: node scripts/import-material.mjs --manifest=/absolute/path/lesson.json [--apply --owner-approved]');
const manifest=JSON.parse(await fs.readFile(path.resolve(manifestPath),'utf8'));
const {lesson,files}=manifest;const langs=['zh-hant','zh-hans','en','fr'];const subjects=['smartphone','computer','ai','esl','papercut','health','daily'];
if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(lesson?.id)||lesson.id.length>64)throw Error('Invalid lesson id');
if(!subjects.includes(lesson.subject)||!['PDF','PPTX','DOCX','PNG'].includes(lesson.format)||!/^\d{4}-\d{2}-\d{2}$/.test(lesson.date))throw Error('Invalid subject, format or date');
if(!Number.isFinite(lesson.minutes)||lesson.minutes<1)throw Error('minutes must be positive');
if(!['smartphone','computer','english','life','plant'].includes(lesson.image))throw Error('Choose a vetted local image');
const catalogue=JSON.parse(await fs.readFile(path.join(root,'server/catalogue.json'),'utf8'));const custom=JSON.parse(await fs.readFile(path.join(root,'src/data/custom-lessons.json'),'utf8'));
if(catalogue[`${lesson.id}/en`]||custom.some(l=>l.id===lesson.id))throw Error('ID already exists. Use a new version ID to preserve originals.');
const mime={PDF:'application/pdf',PPTX:'application/vnd.openxmlformats-officedocument.presentationml.presentation',DOCX:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',PNG:'image/png'};
const staged=[];
for(const lang of langs){const content=lesson.content?.[lang];if(!content||!['title','intro','practice'].every(k=>typeof content[k]==='string'&&content[k].trim())||!Array.isArray(content.steps)||!content.steps.length||!content.steps.every(s=>typeof s==='string'&&s.trim()))throw Error(`Complete translated lesson content required: ${lang}`);
 const entry={id:lesson.id,lang,published:true,demo:false,title:content.title,subject:lesson.subject,date:lesson.date};
 for(const kind of ['original','preview']){const originalPath=path.resolve(files?.[lang]?.[kind]||'');const bytes=await fs.readFile(originalPath);if(bytes.length>25*1024*1024)throw Error('File exceeds 25 MB API limit');const type=kind==='preview'?'application/pdf':mime[lesson.format];if(type==='application/pdf'&&bytes.subarray(0,4).toString()!=='%PDF')throw Error('Preview is not a genuine PDF');if(type.includes('openxml')&&bytes.subarray(0,2).toString()!=='PK')throw Error('Office file is not an OOXML archive');if(type==='image/png'&&bytes.subarray(1,4).toString()!=='PNG')throw Error('Image must be a genuine PNG');const key=`${lang}/${lesson.id}.${kind==='preview'?'pdf':lesson.format.toLowerCase()}`;entry[kind]={key,size:bytes.length,type,sha256:crypto.createHash('sha256').update(bytes).digest('hex')};staged.push({key,originalPath});}
 if(lesson.format==='PDF'&&entry.original.sha256!==entry.preview.sha256)throw Error('PDF original and preview must be the same file; both use the same storage key. No files copied.');
 catalogue[`${lesson.id}/${lang}`]=entry;
}
if(!args.includes('--apply')){console.log(JSON.stringify({dryRun:true,id:lesson.id,validatedVariants:4,cloudActions:0,files:staged.map(f=>f.key)},null,2));process.exit(0);}
if(!args.includes('--owner-approved'))throw Error('Owner approval is required before staging material for public access. No files copied.');
for(const item of staged){const destination=path.join(root,'storage/staged',item.key);await fs.mkdir(path.dirname(destination),{recursive:true});await fs.copyFile(item.originalPath,destination);}
custom.push({...lesson,demo:false,popular:!!lesson.popular});
await fs.writeFile(path.join(root,'src/data/custom-lessons.json'),JSON.stringify(custom,null,2)+'\n');
for(const name of ['server/catalogue.json','src/data/file-metadata.json'])await fs.writeFile(path.join(root,name),JSON.stringify(catalogue,null,2)+'\n');
console.log(`Staged ${lesson.id} privately. No cloud upload or deployment occurred. Configure PUBLIC_API_URL, upload approved files to private R2, then build and review.`);

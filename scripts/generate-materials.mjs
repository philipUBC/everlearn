import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import PDFDocument from 'pdfkit';
import {Document,Packer,Paragraph,TextRun,HeadingLevel} from 'docx';
import pptxgen from 'pptxgenjs';
import {demoLessons as lessons} from '../src/data/lessons.mjs';
const root=path.resolve(import.meta.dirname,'..');
const langs=['zh-hant','zh-hans','en','fr'];
let existing={};try{existing=JSON.parse(await fs.readFile(path.join(root,'src/data/file-metadata.json'),'utf8'));}catch{}
const metadata=Object.fromEntries(Object.entries(existing).filter(([,entry])=>!entry.demo));
const fontCandidates=[process.env.MATERIAL_FONT,path.join(root,'assets/fonts/NotoSansTC-Regular.ttf'),path.join(root,'assets/fonts/NotoSansTC.ttf')].filter(Boolean);
let font;for(const candidate of fontCandidates){try{await fs.access(candidate);font=candidate;break;}catch{}}
if(!font)throw Error('Set MATERIAL_FONT to a local CJK-capable TrueType font. The distributed PDFs are already generated; no font is needed to build the website.');
const labels={
 'zh-hant':{demo:'原創示範教材 · 並非 VSMS 文件',practice:'試一試',steps:'一起練習',footer:'知學 Everlearn · 免費學習 · 按自己的步伐'},
 'zh-hans':{demo:'原创示范教材 · 并非 VSMS 文件',practice:'试一试',steps:'一起练习',footer:'知学 Everlearn · 免费学习 · 按自己的步伐'},
 en:{demo:'ORIGINAL DEMO LESSON · NOT A VSMS DOCUMENT',practice:'Try it yourself',steps:'Let’s practise',footer:'Everlearn · Free learning · At your own pace'},
 fr:{demo:'LEÇON ORIGINALE DE DÉMONSTRATION · PAS UN DOCUMENT VSMS',practice:'À vous d’essayer',steps:'Entraînons-nous',footer:'Everlearn · Apprendre gratuitement · À votre rythme'},
};
async function pdfFile(file,lesson,lang){
  const text=lesson.content[lang];const l=labels[lang];
  const doc=new PDFDocument({size:'A4',margin:48,info:{Title:text.title,Author:'Cheuk Kit (Philip) Chung — Everlearn',Subject:l.demo}});
  const chunks=[];doc.on('data',chunk=>chunks.push(chunk));const ready=new Promise((resolve,reject)=>{doc.on('end',()=>resolve(Buffer.concat(chunks)));doc.on('error',reject);});
  const languageFont=lang==='zh-hans'?path.join(root,'assets/fonts/NotoSansSC-Regular.ttf'):['en','fr'].includes(lang)?path.join(root,'assets/fonts/Inter-Regular.ttf'):font;
  doc.registerFont('CJK',languageFont);doc.font('CJK');
  function header(){doc.rect(0,0,595.28,16).fill('#344E41');doc.fillColor('#5F6F5A').fontSize(10).text('EVERLEARN / COMMUNITY LEARNING',48,42);doc.fontSize(10).fillColor('#4A4036').text(l.demo,48,63,{width:500});}
  header();doc.fillColor('#344E41').fontSize(26).text(text.title,48,104,{width:495,lineGap:8});doc.moveDown(.6);doc.fontSize(13).fillColor('#4A4036').text(text.intro,{width:495,lineGap:6});doc.moveDown(.8);
  text.steps.forEach((step,index)=>{doc.fillColor('#344E41').fontSize(14).text(`${index+1}. ${step}`,{width:495,lineGap:7,paragraphGap:15});});
  doc.addPage();header();doc.fillColor('#344E41').fontSize(25).text(l.practice,48,112);doc.moveDown();doc.fillColor('#4A4036').fontSize(16).text(text.practice,{width:495,lineGap:8});
  for(let y=300;y<660;y+=48)doc.moveTo(48,y).lineTo(545,y).strokeColor('#DDD5C8').stroke();
  doc.fontSize(10).fillColor('#5F6F5A').text(l.footer,48,735,{width:495});doc.fontSize(9).text('ookkchung8@gmail.com  |  2026-12-03',48,756);doc.end();await fs.writeFile(file,await ready);
}
for(const lang of langs){
 const dir=path.join(root,'public/materials',lang);await fs.mkdir(dir,{recursive:true});
 for(const lesson of lessons){
  const text=lesson.content[lang];const l=labels[lang];const officeFont=lang==='zh-hans'?'Noto Sans SC':lang==='zh-hant'?'Noto Sans TC':'Inter';const pdf=path.join(dir,`${lesson.id}.pdf`);await pdfFile(pdf,lesson,lang);
  const original=path.join(dir,`${lesson.id}.${lesson.format.toLowerCase()}`);
  if(lesson.format==='DOCX'){
   const document=new Document({creator:'Cheuk Kit (Philip) Chung',title:text.title,styles:{default:{document:{run:{font:officeFont,size:28},paragraph:{spacing:{line:380,after:220}}}}},sections:[{children:[new Paragraph({text:l.demo}),new Paragraph({text:text.title,heading:HeadingLevel.TITLE}),new Paragraph(text.intro),...text.steps.map((s,i)=>new Paragraph({children:[new TextRun({text:`${i+1}. ${s}`,size:28})],spacing:{after:300}})),new Paragraph({text:l.practice,heading:HeadingLevel.HEADING_1}),new Paragraph(text.practice),new Paragraph(l.footer)]}]});await fs.writeFile(original,await Packer.toBuffer(document));
  }
  if(lesson.format==='PPTX'){
   const deck=new pptxgen();deck.layout='LAYOUT_WIDE';deck.author='Cheuk Kit (Philip) Chung';deck.subject=l.demo;deck.title=text.title;deck.lang=lang;
   const slides=[{title:text.title,body:text.intro},...text.steps.map((s,i)=>({title:`${i+1}. ${l.steps}`,body:s})),{title:l.practice,body:text.practice}];
   slides.forEach(({title,body})=>{const slide=deck.addSlide();slide.background={color:'F7F2EA'};slide.addText('EVERLEARN',{x:.7,y:.4,w:11,h:.4,fontSize:14,color:'5F6F5A'});slide.addText(title,{x:.7,y:1.3,w:11.8,h:1.2,fontFace:officeFont,fontSize:30,color:'344E41',breakLine:false,fit:'shrink'});slide.addText(body,{x:.7,y:2.9,w:11.8,h:2.7,fontFace:officeFont,fontSize:24,color:'4A4036',fit:'shrink'});slide.addText(l.demo,{x:.7,y:6.7,w:11.8,h:.4,fontFace:officeFont,fontSize:11,color:'5F6F5A'});});await deck.writeFile({fileName:original});
  }
  if(lesson.format==='PNG'){
   // Original illustrated worksheet: no stock imagery or AI. Localise text below.
   const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1400"><rect width="1000" height="1400" fill="#F7F2EA"/><path d="M500 820C90 570 180 260 380 390Q450 420 500 510Q550 420 620 390C820 260 910 570 500 820Z" fill="#B86E50"/><path d="M500 330V880" stroke="#344E41" stroke-width="4" stroke-dasharray="14 12"/></svg>`;
   await fs.writeFile(path.join(dir,`${lesson.id}.svg`),svg);
  }
 }
}
// Sharp is an Astro dependency; use its SVG renderer for the original paper-cut worksheet.
const fontCache=path.join(root,'.cache/fontconfig');await fs.mkdir(fontCache,{recursive:true});
const fontConfig=path.join(root,'.cache/material-fonts.conf');
const xmlPath=value=>value.replaceAll('&','&amp;').replaceAll('<','&lt;');
await fs.writeFile(fontConfig,`<?xml version="1.0"?><!DOCTYPE fontconfig SYSTEM "fonts.dtd"><fontconfig><dir>${xmlPath(path.join(root,'assets/fonts'))}</dir><cachedir>${xmlPath(fontCache)}</cachedir></fontconfig>`);
process.env.FONTCONFIG_FILE=fontConfig;
const {default:sharp}=await import('sharp');
const diagramCopy={
 'zh-hant':['1. 對摺   2. 畫圖   3. 剪紙   4. 打開','請使用合適的安全剪刀。操作有困難時請人協助。'],
 'zh-hans':['1. 对折   2. 画图   3. 剪纸   4. 打开','请使用合适的安全剪刀。操作有困难时请人协助。'],
 en:['1. FOLD   2. DRAW   3. CUT   4. OPEN','Use suitable safety scissors. Ask for help if needed.'],
 fr:['1. PLIER   2. DESSINER   3. DÉCOUPER   4. DÉPLIER','Utilisez des ciseaux de sécurité adaptés. Demandez de l’aide si nécessaire.'],
};
for(const lang of langs){
 const dir=path.join(root,'public/materials',lang);const family=lang==='zh-hans'?'Noto Sans SC':lang==='zh-hant'?'Noto Sans TC':'Inter';
 const file=path.join(root,`assets/fonts/${lang==='zh-hans'?'NotoSansSC':lang==='zh-hant'?'NotoSansTC':'Inter'}-Regular.ttf`);
 const rows=[['EVERLEARN',60,24],[lessons[4].content[lang].title,120,40],[labels[lang].demo,250,22],[diagramCopy[lang][0],1010,32],[diagramCopy[lang][1],1150,26],[labels[lang].footer,1280,22]];
 const overlays=[];
 for(const [text,top,size] of rows){const escaped=text.replaceAll('&','&amp;').replaceAll('<','&lt;');const input=await sharp({text:{text:`<span foreground="#344E41">${escaped}</span>`,font:`${family} ${size}`,fontfile:file,width:840,rgba:true}}).png().toBuffer();overlays.push({input,top,left:80});}
 await sharp(path.join(dir,'paper-heart.svg')).composite(overlays).png().toFile(path.join(dir,'paper-heart.png'));
} 
const mime={PDF:'application/pdf',PPTX:'application/vnd.openxmlformats-officedocument.presentationml.presentation',DOCX:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',PNG:'image/png'};
for(const lesson of lessons)for(const lang of langs){
 const entry={id:lesson.id,lang,published:true,demo:true,title:lesson.content[lang].title,subject:lesson.subject,date:lesson.date};
 for(const kind of ['original','preview']){
   const ext=kind==='preview'?'pdf':lesson.format.toLowerCase();const key=`${lang}/${lesson.id}.${ext}`;const bytes=await fs.readFile(path.join(root,'public/materials',key));entry[kind]={key,size:bytes.length,type:kind==='preview'?'application/pdf':mime[lesson.format],sha256:crypto.createHash('sha256').update(bytes).digest('hex')};
 }metadata[`${lesson.id}/${lang}`]=entry;
}
await fs.writeFile(path.join(root,'src/data/file-metadata.json'),JSON.stringify(metadata,null,2)+'\n');
await fs.mkdir(path.join(root,'server'),{recursive:true});await fs.writeFile(path.join(root,'server/catalogue.json'),JSON.stringify(metadata,null,2)+'\n');
console.log(`Generated ${Object.keys(metadata).length} original demo lesson variants, PDFs, DOCX, PPTX, PNG and storage catalogue. No VSMS files were read.`);

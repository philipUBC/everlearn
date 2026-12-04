import { defineConfig } from 'astro/config';
import {serveLocalMaterial} from './server/local-materials.mjs';
function materialMime(server) {
  server.middlewares.use(async(req,res,next)=>{
    const pathname=decodeURIComponent(new URL(req.url||'/','http://localhost').pathname);
    if(!await serveLocalMaterial(req,res,pathname))next();
  });
  server.middlewares.use((req,res,next)=>{
    const ext=(req.url||'').split('?')[0].split('.').pop();
    const types={pptx:'application/vnd.openxmlformats-officedocument.presentationml.presentation',docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'};
    if(types[ext])res.setHeader('Content-Type',types[ext]);
    next();
  });
}
export default defineConfig({
  site: process.env.SITE_URL || 'http://localhost:4321',
  base: process.env.BASE_PATH || '/',
  output: 'static',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  vite: { plugins: [{name:'material-download-mime',configureServer:materialMime,configurePreviewServer:materialMime}] },
});

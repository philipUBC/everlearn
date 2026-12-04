"""Create PDF previews using free local LibreOffice, preserving originals."""
import argparse, shutil, subprocess, tempfile, os
from xml.sax.saxutils import escape
from pathlib import Path
p=argparse.ArgumentParser();p.add_argument('files',nargs='+');p.add_argument('--out',required=True);p.add_argument('--soffice');args=p.parse_args()
binary=args.soffice or shutil.which('soffice')
mac=Path('/Applications/LibreOffice.app/Contents/MacOS/soffice')
if not binary and mac.exists(): binary=str(mac)
if not binary: raise SystemExit('Install free LibreOffice locally, or provide --soffice. No files changed.')
out=Path(args.out).resolve();out.mkdir(parents=True,exist_ok=True)
root=Path(__file__).resolve().parents[1]
for name in args.files:
    source=Path(name).resolve()
    if source.suffix.lower() not in {'.pptx','.docx','.ppt','.doc','.odt','.odp'}: raise SystemExit(f'Unsupported format: {source.suffix}')
    destination=out/(source.stem+'.pdf')
    if destination.exists(): raise SystemExit(f'Refusing to overwrite: {destination}')
    with tempfile.TemporaryDirectory(prefix='everlearn-libreoffice-') as profile:
        # Bundled headless LibreOffice uses fontconfig. Point it at the project's
        # OFL fonts, rather than relying on fonts installed in the user's OS.
        config=Path(profile)/'fonts.conf';cache=Path(profile)/'fontcache';cache.mkdir()
        config.write_text('<?xml version="1.0"?><!DOCTYPE fontconfig SYSTEM "fonts.dtd"><fontconfig><dir>'+escape(str(root/'assets/fonts'))+'</dir><cachedir>'+escape(str(cache))+'</cachedir><alias><family>Arial Unicode MS</family><prefer><family>Noto Sans TC</family></prefer></alias><alias><family>sans-serif</family><prefer><family>Inter</family><family>Noto Sans TC</family><family>Noto Sans SC</family></prefer></alias></fontconfig>')
        env={**os.environ,'FONTCONFIG_FILE':str(config),'XDG_CACHE_HOME':str(Path(profile)/'cache')}
        subprocess.run([binary,'-env:UserInstallation='+Path(profile).as_uri(),'--headless','--convert-to','pdf','--outdir',str(out),str(source)],check=True,env=env)
    if not destination.exists() or not destination.read_bytes().startswith(b'%PDF'): raise SystemExit(f'PDF conversion failed: {source.name}')
    print(destination)

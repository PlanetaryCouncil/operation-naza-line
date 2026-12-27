"""Draws the yellow blocks of the loader again: tools/blocks.html -> src/blocks.webp (eight blocks in a row, 224 pixels each).
  python3 tools/blocks.py          only needed when the blocks shall look different"""
import base64, pathlib, re, subprocess, sys, tempfile
R=pathlib.Path(__file__).resolve().parent.parent; sys.path[:0]=[str(R/'tests')]; import run
d=pathlib.Path(tempfile.mkdtemp(prefix='naza-blocks-')); out=subprocess.run([run.chrome(),'--headless=new','--use-angle='+('metal' if sys.platform=='darwin' else 'swiftshader'),'--enable-gpu','--ignore-gpu-blocklist',f'--user-data-dir={d}/c','--no-first-run','--timeout=90000','--dump-dom',(R/'tools/blocks.html').as_uri()],capture_output=True,text=True,timeout=110).stdout
m=re.search(r'data:image/png;base64,([\w+/=]+) END',out)
if not m: sys.exit('No picture: '+str(re.findall(r'ERROR[^<]*',out)[:1]))
(d/'b.png').write_bytes(base64.b64decode(m[1])); subprocess.run(['cwebp','-quiet','-q','80','-alpha_q','100','-resize','1792','224',str(d/'b.png'),'-o',str(R/'src/blocks.webp')],check=True)
print('src/blocks.webp',(R/'src/blocks.webp').stat().st_size//1000,'KB')

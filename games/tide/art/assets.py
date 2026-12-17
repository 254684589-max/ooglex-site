from pathlib import Path
import os, subprocess, urllib.request, hashlib
root=Path(__file__).resolve().parent.parent/'godot'
os.chdir(root)
# Poly Haven texture maps are CC0. Verify downloaded files before import.
maps={'rock_wall_02': '4f1d2f80c07e502f5a5ecb4e58388cbf7f4cb33f507e39d024a17ea6d24539b5', 'stone_tiles_03': 'e2fbb407d57182cdc50704659a0bc07e4d83677fed54b1c202018898d37a3509', 'rough_wood': 'abc46d8e3163d911220f4ec3a4043b68d2b0c6d750513f80871211acfefb2a98'}
for key,digest in maps.items():
 path=Path(key+'.jpg')
 if not path.exists():
  with urllib.request.urlopen(f'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/{key}/{key}_diff_1k.jpg',timeout=60) as r:data=r.read()
  if hashlib.sha256(data).hexdigest()!=digest: raise ValueError(key)
  path.write_bytes(data)
 if hashlib.sha256(path.read_bytes()).hexdigest()!=digest: raise ValueError(key)
chars=''.join(f.read_text() for f in Path('.').glob('*.gd'))+'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789·—「」　 ，。！？ …：/↑↓←→｜×'
font=os.environ.get('TIDE_FONT','/usr/share/fonts/opentype/noto/NotoSerifCJK-Regular.ttc')
subprocess.run(['pyftsubset',font,'--font-number=2','--text='+''.join(sorted(set(chars))),'--output-file=type.otf'],check=True)
import numpy as np,wave
rng=np.random.default_rng(21)
def sound(n,sec):
 t=np.arange(int(22050*sec))/22050
 noise=rng.normal(size=len(t))
 def note(f): return np.sin(2*np.pi*f*t)
 if n=='rain':
  a=.024*noise+.075*np.convolve(noise,np.ones(21)/7,'same')+.045*note(55)+.022*note(82.5)
  for i,f in enumerate([220,329.63,293.66,164.81,146.83,220,110,98]):
   v=t-i*1.45
   a+=(note(f)+.34*note(f*2.004)+.2*note(f*3.01))*.105*np.exp(-abs(v)*1.35)*(v>0)
 elif n=='bell':
  a=sum(note(f)*.17*np.exp(-t*k) for f,k in [(122,1.6),(241,1),(319,2),(470,3),(728,4)])
 elif n=='clang':
  a=.24*noise*np.exp(-t*25)+sum(.12*note(f)*np.exp(-t*4) for f in [850,1733,2504,4130])
 else:a=.32*np.convolve(noise,np.ones(19)/5,'same')*np.exp(-((t-.12)/.07)**2)+.38*note(92)*np.exp(-t*12)
 a*=np.clip(t*120,0,1)*np.clip((sec-t)*5,0,1)
 with wave.open(n+'.wav','wb') as f:
  f.setparams((1,2,22050,0,'NONE','NONE'));f.writeframes((np.clip(a,-1,1)*30000).astype('<i2').tobytes())
for n,s in [('rain',12),('clang',.8),('bell',3),('cut',.4)]:sound(n,s)

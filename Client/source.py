from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
import subprocess
subprocess.run(['node','gallery.cjs'],check=True)
out=Path('..')
images=[p for p in Path('portraits/units').glob('*.png') if p.stem.split('-')[0] not in ('601','602','603')]
assert len(images)==98
album=out/'暮钟余烬-职业立绘.zip'
with ZipFile(album,'w',ZIP_DEFLATED,compresslevel=2) as z:
 for p in [Path('portraits/职业图鉴.html'),*images]:z.write(p,p.relative_to('portraits'))
with ZipFile(album) as z:
 assert z.testzip() is None and len(z.namelist())==99
print('Portrait collection verified',album.stat().st_size)
with ZipFile(out/'地下城堡-斜视战斗源码.zip') as original:
 files=original.namelist()
files+=['Client/career-ash.png','Client/wares-goods.png','Client/wares-armory.png','Client/wares-treasures.png','Client/tundra.png','Client/crags.png','Client/outposts.png','Frost/frontDragon.png','Frost/pass.png','Client/vesper.png','Client/vesper-title.png','Client/vesper-seal.png','Client/citadel.png','Client/wilds.png','Client/tavern.png','Client/manor.png','Client/forge.png','Client/atlas.png','Client/bestiary.png','Client/stockpile.png','Client/relic-icons.png','Client/economy.json','Client/bells.mp3','Client/seed.mp3','Client/muster.mp3','提案试听/score.py']
files += [(Path('Client')/p).as_posix() for p in Path('portraits').rglob('*') if p.is_file() and (p.parent.name!='units' or p in images) and p.suffix in ('.png','.json')]
for d in [Path('.'),Path('tools'),Path('app')]:
 for p in d.iterdir():
  if not p.is_file() or p.name=='pathways.js':continue
  if d==Path('.') and p.suffix not in ('.css','.txt','.md','.js','.mjs','.cjs','.ps1','.py'):continue
  if d==Path('tools') and not (p.name in ('package-lock.json','package.json') or p.name.startswith('vesper-')):continue
  files.append((Path('Client')/p).as_posix())
dest=out/'暮钟余烬-客户端源码.zip'
with ZipFile(dest,'w',ZIP_DEFLATED,compresslevel=5) as z:
 for n in files:z.write(out/n,n)
with ZipFile(dest) as z:
 assert z.testzip() is None
 assert all(z.read(n)==(out/n).read_bytes() for n in files)
print('Source verified',len(files),dest.stat().st_size)

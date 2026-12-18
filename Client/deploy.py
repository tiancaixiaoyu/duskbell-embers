"""Assemble a Windows x64 release from verified Electron binaries and local files."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from hashlib import sha256
from shutil import copyfile
import subprocess,sys
folder=Path(__file__).resolve().parent
root=folder.parent
out=root/'暮钟余烬客户端'
tools=folder/'tools'
runtime=(tools/'runtime.txt').read_text('ascii').strip()
version=runtime.split('-')[1][1:]
expected=next(row.split()[0] for row in (tools/('SHA-'+version+'.txt')).read_text().splitlines() if row.endswith('*'+runtime) or row.endswith(' '+runtime))
assert sha256((tools/runtime).read_bytes()).hexdigest()==expected
out.mkdir(exist_ok=True)
if '--assets-only' not in sys.argv:
 with ZipFile(tools/runtime) as z:
  for info in z.infolist():
   n=info.filename
   if info.is_dir() or n=='resources/default_app.asar' or n.startswith('locales/') and n not in ('locales/en-US.pak','locales/zh-CN.pak','locales/zh-TW.pak'):continue
   dst=out/('暮钟余烬.exe' if n=='electron.exe' else n)
   assert dst.resolve().is_relative_to(out.resolve())
   dst.parent.mkdir(exist_ok=True,parents=True)
   dst.write_bytes(z.read(info))
 subprocess.run(['node','brand.mjs'],cwd=folder,check=True)
print('Electron',version, (out/'暮钟余烬.exe').stat().st_size)
if '--runtime-only' in sys.argv:sys.exit()
subprocess.run(['node','build.cjs'],cwd=folder,check=True)
legacy_files={'paths-ash.png','paths-crown.png','unit-601.png','unit-602.png','unit-603.png','stockpile.png','e16f3d1d4a6cf826be29875b.png','d23d1dc44f024f11a1e0631c.mp3','b2c0c4c48a3b21dfb4b1bcd9.mp3','19123bf26b8ecb0671f6fd46.mp3'}
for f in (folder/'app').rglob('*'):
 if f.name in legacy_files:continue
 if f.is_file():
  dst=out/'resources/app'/f.relative_to(folder/'app')
  dst.parent.mkdir(exist_ok=True,parents=True)
  copyfile(f,dst)
subprocess.run(['node','reference.cjs'],cwd=folder,check=True)
copyfile(folder/'经营数值核对.md',out/'经营数值核对.md')
copyfile(folder/'客户端说明.txt',out/'客户端说明.txt')
guide=(root/'Visual/三维版说明.txt').read_text(encoding='utf8')
intro=guide[guide.index('从第一枚金币到第一次出征'):guide.index('\n保存\n')]
scope=guide[guide.index('\n还原范围\n'):].replace('游戏程序由本地网页重新实现','游戏程序基于本地重写版，在离线客户端中运行').replace('战斗离开页面后暂停','战斗最小化后暂停')
scope=scope.replace('标题、音效、音乐、教程、剧情文本和简体中文配置表','音效、部分剧情文本和简体中文配置表').replace('采集和炼金计时、掉落数量的计算、','战斗掉落数量的计算、').replace('工匠每 10 秒结算，离线最多补算 24 小时。','工匠每 20 秒结算，已有流水线时每 10 秒结算，基础离线最多补算 1 小时。')
intro=intro.replace('点击画面可以推进序章，也可以点“跳过序章”。','两句序章约 5 秒，点击画面可推进，也可以点“跳过序章”。')
intro=intro.replace('点击底部“荒野”进入村落，采集石头和木头。回到地下世界，建民宅、农场和商店。','点击底部“采集”，再点木石堆或采集按钮获取石头和木头。').replace('回到村落，把工匠分给农夫','在“采集”页分配农夫').replace('用马建磨坊。','用马建磨坊，解锁酒馆。')
intro=intro.replace('第一间民宅提供 5 名工匠。','在本页点“招募工人”，首次消耗 5 枚金币和 5 份石头，获得 5 名工匠。回主城建农场和商店。')
intro=intro.replace('点击相邻格子或使用方向键、WASD 移动。走一步通常消耗 1 个面包，','点击地面或按住方向键、WASD 自由移动，沿途视野会保留。按实际路程累计，每步通常消耗 1 个面包，')
scope+='\n职业图鉴按初代六阶职业表展示 98 个职业和 85 条转职关系。详细材料见经营数值核对。\n'
(out/'玩法与还原范围.txt').write_text((intro+scope).replace('地下城堡','主城').replace('回到地下世界','回到主城'),encoding='utf8')
copyfile(root/'Visual/LICENSE',out/'Three.js-LICENSE.txt')
if '--zip' in sys.argv:
 dst=root/'暮钟余烬-Windows-x64.zip'
 with ZipFile(dst,'w',ZIP_DEFLATED,compresslevel=5) as z:
  for f in out.rglob('*'):
   if f.is_file() and f.name not in legacy_files:z.write(f,f.relative_to(root))
 with ZipFile(dst) as z:
  assert z.testzip() is None
  print('Windows zip verified',len(z.namelist()),dst.stat().st_size)

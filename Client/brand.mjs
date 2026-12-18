// Apply the cracked bell launcher icon and product name to this game's release.
import {NtExecutable,NtExecutableResource,Data,Resource} from './tools/node_modules/resedit/dist/index.js';
import fs from 'node:fs';
const file='../暮钟余烬客户端/暮钟余烬.exe';
const exe=NtExecutable.from(fs.readFileSync(file));
const res=NtExecutableResource.from(exe);
const icons=[16,24,32,48,64,128,256].map(den=>{
 const b=fs.readFileSync('tools/vesper-'+den+'.png');return Data.RawIconItem.from(b,b.readUInt32BE(16),b.readUInt32BE(20),32)
});
const groups=Resource.IconGroupEntry.fromEntries(res.entries);
for(const group of groups.slice(0,1))Resource.IconGroupEntry.replaceIconsForResource(res.entries,group.id,group.lang,icons);
const vi=Resource.VersionInfo.fromEntries(res.entries)[0];
for(const loc of vi.getAvailableLanguages()){
 vi.setFileVersion('1.0.0.0',loc.lang);vi.setProductVersion('1.0.0.0',loc.lang);
 vi.setStringValues(loc,{ProductName:'暮钟余烬',FileDescription:'暮钟余烬',OriginalFilename:'暮钟余烬.exe',InternalName:'VesperEmbers',CompanyName:'本地离线版'})
}
vi.outputToResourceEntries(res.entries);res.outputResource(exe);fs.writeFileSync(file,Buffer.from(exe.generate()));
console.log('Desktop branding',groups[0]?.id,icons.map(i=>i.width));

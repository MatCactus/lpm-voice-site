import {createHash,verify} from 'node:crypto';
import {readFile,writeFile,mkdir,rename,symlink,unlink} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {setTimeout as delay} from 'node:timers/promises';

const key=Buffer.concat([Buffer.from('302a300506032b6570032100','hex'),await readFile(new URL('./update.pub',import.meta.url))]);
function manifest(json,sig){
 if(!verify(null,json,{key,format:'der',type:'spki'},sig))throw Error('Invalid release signature');
 const m=JSON.parse(json);
 if(!/^(0|[1-9]\d{0,8})\.(0|[1-9]\d{0,8})\.(0|[1-9]\d{0,8})$/.test(m.version)||
    m.file!=='LPM-Voice-'+m.version+'.exe'||m.setup!=='LPM-Voice-'+m.version+'-setup.exe')throw Error('Invalid release names');
 return m;
}
function compare(a,b){
 const parts=b.split('.');
 for(const [i,n] of a.split('.').entries())if(+n!==+parts[i])return +n-Number(parts[i]);
 return 0;
}
const api='https://api.github.com/repos/MatCactus/lpm-voice/releases/';
async function github(path,limit,asset=false){
 const signal=AbortSignal.timeout(60000);
 let response=await fetch(api+path,{
  headers:{Authorization:'Bearer '+process.env.RELEASES_TOKEN,Accept:asset?'application/octet-stream':'application/vnd.github+json','User-Agent':'lpm-voice-sync'},
  redirect:'manual',signal
 });
 if(asset&&response.status===302){
  const url=new URL(response.headers.get('location'));
  if(url.protocol!=='https:'||!url.hostname.endsWith('.githubusercontent.com'))throw Error('Unexpected GitHub redirect');
  response=await fetch(url,{redirect:'error',signal});
 }
 if(!response.ok)throw Error('GitHub HTTP '+response.status);
 const chunks=[];let size=0;
 for await(const chunk of response.body){
  size+=chunk.length;
  if(size>limit)throw Error('Release file too large');
  chunks.push(chunk);
 }
 return Buffer.concat(chunks);
}
async function local(path){
 return manifest(await readFile(path+'/latest.json'),await readFile(path+'/latest.sig'));
}
async function link(target,path){
 const tmp=path+'.'+process.pid+'.tmp';
 await unlink(tmp).catch(e=>{if(e.code!=='ENOENT')throw e;});
 await symlink(target,tmp);
 await rename(tmp,path);
}
export async function sync(root,seed,get){
 const dir=root+'/releases';
 const bundled=await local(seed);
 let active;
 try{active=await local(dir+'/current');}catch(e){if(e.code!=='ENOENT')throw e;}
 if(active&&compare(active.version,bundled.version)<=0){
  await unlink(dir+'/current');
  active=null;
 }
 const current=active||bundled;
 if(!get){
  const release=JSON.parse(await github('latest',1024*1024));
  if(release.draft||release.prerelease||!/^v\d+\.\d+\.\d+$/.test(release.tag_name))return false;
  const version=release.tag_name.slice(1);
  if(compare(version,current.version)<=0)return false;
  get=async name=>{
   const asset=release.assets.find(a=>a.name===name&&a.state==='uploaded');
   if(!Number.isSafeInteger(asset?.id))throw Error('Missing asset '+name);
   const data=await github('assets/'+asset.id,name.endsWith('.exe')?64*1024*1024:name==='web.json'?4*1024*1024:4096,true);
   if(name==='latest.json'&&JSON.parse(data).version!==version)throw Error('Tag mismatch');
   return data;
  };
 }
 const json=await get('latest.json');
 const sig=await get('latest.sig');
 const next=manifest(json,sig);
 if(compare(next.version,current.version)<=0)return false;
 await mkdir(dir,{recursive:true});
 for(const [file,hash] of [[next.file,next.sha256],[next.setup,next.setupSha256]]){
  const bytes=await get(file);
  if(bytes.subarray(0,2).toString()!=='MZ'||createHash('sha256').update(bytes).digest('hex')!==hash)throw Error('Invalid binary '+file);
  const tmp=root+'/'+file+'.tmp';
  await writeFile(tmp,bytes);
  await rename(tmp,dir+'/'+file);
 }
 if(next.webSha256){
  const bytes=await get('web.json');
  if(createHash('sha256').update(bytes).digest('hex')!==next.webSha256)throw Error('Invalid web bundle');
  const files=JSON.parse(bytes);
  if(JSON.parse(files['version.json']).version!==next.version||!files['index.html']||!files['manifest.webmanifest'])throw Error('Invalid web version');
  for(const name of Object.keys(files)){
   if(!/^(index\.html|version\.json|manifest\.webmanifest|assets\/[\w-]+\.(js|css))$/.test(name)||typeof files[name]!=='string')throw Error('Invalid asset');
  }
  for(const ext of ['js','css']){
   if(!Object.keys(files).some(name=>name.endsWith('.'+ext)&&files['index.html'].includes('/app/'+name)))throw Error('Missing asset');
  }
  const web=root+'/app';
  await mkdir(web+'/assets',{recursive:true});
  // Hashed assets remain available to tabs that loaded the previous HTML.
  for(const name of [...Object.keys(files).filter(n=>n.startsWith('assets/')),'manifest.webmanifest','index.html','version.json']){
   const dest=web+'/'+name;
   await writeFile(dest+'.tmp',files[name]);
   await rename(dest+'.tmp',dest);
  }
 }
 const version='v'+next.version;
 await mkdir(dir+'/'+version,{recursive:true});
 for(const [name,data] of [['latest.json',json],['latest.sig',sig]]){
  await writeFile(dir+'/'+version+'/'+name,data);
  await link('current/'+name,dir+'/'+name);
 }
 await link(version,dir+'/current');
 console.log('Published',next.version);
 return true;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 if(!process.env.RELEASES_TOKEN)console.log('RELEASES_TOKEN missing, automatic downloads disabled');
 for(;;){
  if(process.env.RELEASES_TOKEN){
   try{await sync('/cache','/seed');}
   catch(error){console.error('Sync failed:',error.message);}
  }
  await delay(60000);
 }
}

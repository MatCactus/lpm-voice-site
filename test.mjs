import assert from 'node:assert/strict';
import {createHash,verify} from 'node:crypto';
import {readFileSync} from 'node:fs';
const base=process.env.SITE_URL||'http://127.0.0.1:8090';
async function get(path){
 const r=await fetch(base+path,{signal:AbortSignal.timeout(10000)});
 assert.equal(r.status,200,path);
 return Buffer.from(await r.arrayBuffer());
}
assert.match((await get('/')).toString(),/Télécharger pour Windows/);
assert.match((await get('/mentions-legales.html')).toString(),/OVHcloud/);
for(const asset of ['logo.png','release.js','style.css'])await get('/'+asset);
const json=await get('/releases/latest.json'),sig=await get('/releases/latest.sig');
const key=Buffer.concat([Buffer.from('302a300506032b6570032100','hex'),readFileSync(new URL('./update.pub',import.meta.url))]);
assert.ok(verify(null,json,{key,format:'der',type:'spki'},sig));
const release=JSON.parse(json);
for(const [file,hash]of [[release.file,release.sha256],[release.setup,release.setupSha256]]){
 const bytes=await get('/releases/'+file);
 assert.equal(bytes.subarray(0,2).toString(),'MZ');
 assert.equal(createHash('sha256').update(bytes).digest('hex'),hash);
 console.log('Verified',file,bytes.length);
}
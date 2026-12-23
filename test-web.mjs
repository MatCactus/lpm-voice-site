import assert from 'node:assert/strict';
const url=process.env.SITE_URL||'http://127.0.0.1:8090';
async function get(path){
 const r=await fetch(url+path);
 assert.equal(r.status,200,path);
 return r;
}
const response=await get('/app');
assert.equal(new URL(response.url).pathname,'/app/');
assert.match(response.headers.get('content-security-policy'),/frame-ancestors/);
const html=await response.text();
const js=html.match(/src="(\/app\/assets\/[^"]+\.js)"/)[1];
const css=html.match(/href="(\/app\/assets\/[^"]+\.css)"/)[1];
const script=await (await get(js)).text();
assert.doesNotMatch(script,/__TAURI_INTERNALS__|RELEASES_TOKEN/);
assert.match(script,/LPM Voice/);
assert.match(await (await get(css)).text(),/safe-area-inset-bottom/);
await get('/app/logo.png');
assert.equal((await (await get('/app/manifest.webmanifest')).json()).scope,'/app/');
console.log('Verified /app/',await (await get('/app/version.json')).text());
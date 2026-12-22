const wave=document.querySelector('.wave');
for(const h of [6,12,8,17,28,12,22,40,50,24,16,30,44,18,10,26,34,20,12,6,14,9,5]){
 const bar=document.createElement('span');bar.style.height=h+'px';wave.append(bar);
}
const statusLine=document.getElementById('version');
fetch('/releases/latest.json',{cache:'no-store'}).then(r=>r.json()).then(data=>{
 if(!/^\d+\.\d+\.\d+$/.test(data.version)||data.file!=='LPM-Voice-'+data.version+'.exe'||data.setup!=='LPM-Voice-'+data.version+'-setup.exe')throw Error();
 document.querySelector('#setup').href='/releases/'+data.setup;
 document.querySelector('#portable').href='/releases/'+data.file;
 statusLine.textContent='Version '+data.version+'  ·  Gratuit  ·  Français';
}).catch(()=>statusLine.textContent='Téléchargements momentanément indisponibles.');
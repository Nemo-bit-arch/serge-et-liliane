'use strict';
let key='',current='',stream=null,serial=0;
const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true});
function stop(){if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;el('video').srcObject=null;el('video').hidden=true;el('stop').hidden=true;}
function reset(){serial++;current='';el('result').hidden=true;el('admit').disabled=true;el('status').textContent='';}
function render(r){
  el('family').textContent=names(r);el('composition').textContent=r.legacy?'Ancien billet collectif · '+seats(r):r.main.child?'Enfant':'Adulte';el('seat').textContent=r.table?'Table : '+r.table:'Table à préciser auprès des mariés.';
  const when=r.entered?new Date(r.entered).toLocaleTimeString('fr-FR',{timeZone:'Africa/Libreville',hour:'2-digit',minute:'2-digit'}):'';
  el('state').textContent=r.entered?'Billet déjà utilisé · Entrée enregistrée à '+when+'.':'Billet valable. Vérifiez l’identité de la personne avant de valider.';
  el('admit').hidden=!!r.entered;el('admit').disabled=!!r.entered;el('result').hidden=false;
}
async function inspect(value){
  stop();reset();const turn=serial;
  if(!/^SL[12]:[0-9a-f]{64}$/.test(value)){el('status').textContent='Ce QR code ne correspond pas au mariage.';return;}
  try{const code={code:value.slice(4),legacy:value.startsWith('SL1:')};const out=await api('verifier',code,key);if(turn!==serial)return;current=code;render(out.record);}catch(e){if(turn===serial)el('status').textContent=say(e);}
}
function decode(source,w,h){
  const factor=Math.min(1,1100/Math.max(w,h));canvas.width=Math.max(1,Math.round(w*factor));canvas.height=Math.max(1,Math.round(h*factor));
  ctx.drawImage(source,0,0,canvas.width,canvas.height);const img=ctx.getImageData(0,0,canvas.width,canvas.height);return jsQR(img.data,img.width,img.height,{inversionAttempts:'dontInvert'})?.data;
}
el('login').onsubmit=async e=>{e.preventDefault();key=new FormData(e.target).get('key').trim();
  try{await api('ouvrir-accueil',{},key);e.target.reset();e.target.hidden=true;el('desk').hidden=false;el('status').textContent='';}catch(err){key='';el('status').textContent=say(err);}};
el('camera').onclick=async()=>{
  stop();reset();const turn=serial;const video=el('video');
  try{
    const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});if(turn!==serial){s.getTracks().forEach(t=>t.stop());return;}
    stream=s;video.srcObject=s;video.hidden=false;el('stop').hidden=false;await video.play();
    function scan(){if(!stream || turn!==serial)return;if(video.readyState>=2){const value=decode(video,video.videoWidth,video.videoHeight);if(value){void inspect(value);return;}}setTimeout(scan,180);}
    scan();
  }catch{if(turn===serial){stop();el('status').textContent='Caméra indisponible. Autorisez son utilisation ou choisissez une photo du billet.';}}
};
el('stop').onclick=()=>{stop();reset();};
el('photo').onchange=async e=>{
  stop();reset();const turn=serial,file=e.target.files[0];if(!file)return;
  const src=URL.createObjectURL(file);
  try{const img=new Image();img.src=src;await img.decode();if(turn!==serial)return;const value=decode(img,img.naturalWidth,img.naturalHeight);if(value)await inspect(value);else el('status').textContent='QR illisible. Cadrez le carré entier et réessayez.';}catch{el('status').textContent='Image illisible.';}finally{URL.revokeObjectURL(src);e.target.value='';}
};
el('admit').onclick=async()=>{
  const turn=serial;if(!current)return;el('admit').disabled=true;
  try{const out=await api('admettre',current,key);if(turn===serial){render(out.record);el('state').textContent='Entrée validée.';}}
  catch(e){if(turn===serial){if(e.record)render(e.record);else el('admit').disabled=false;el('status').textContent=say(e);}}
};
el('logout').onclick=()=>{stop();location.reload();};window.addEventListener('pagehide',stop);

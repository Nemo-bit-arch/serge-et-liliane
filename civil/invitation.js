'use strict';
const form=el('rsvp'), stored='sl-civil-reservation-v1';
let secret;try{secret=localStorage.getItem(stored);}catch{}
if(!/^[a-f0-9]{48}$/.test(secret||'')) secret=Array.from(crypto.getRandomValues(new Uint8Array(24)),b=>b.toString(16).padStart(2,'0')).join('');
function fields(){
  const coupled=form.elements.adults.value==='2',kids=form.elements.kids.value==='oui';
  el('partner').hidden=el('partner').disabled=!coupled;
  el('kid-count').hidden=form.elements.children.disabled=!kids;
}
form.addEventListener('change',fields);fields();
function render({record,code}){
  const qr=qrcode(0,'M');qr.addData('SL1:'+code);qr.make();
  const canvas=el('qr'),ctx=canvas.getContext('2d'),scale=8,n=qr.getModuleCount();
  canvas.width=canvas.height=(n+8)*scale;
  ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.fillStyle='#17151c';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(qr.isDark(y,x))ctx.fillRect((x+4)*scale,(y+4)*scale,scale,scale);
  el('holders').textContent=names(record);
  el('places').textContent=seats(record);
  el('placement').textContent=record.table?'Votre table : '+record.table:'Votre table vous sera indiquée à l’accueil.';
  const card=document.createElement('canvas');card.width=840;card.height=880;
  const c=card.getContext('2d');c.fillStyle='#fff8ed';c.fillRect(0,0,840,880);c.fillStyle='#241a25';c.textAlign='center';c.font='44px Georgia';c.fillText('Serge & Liliane',420,92);
  c.font='24px sans-serif';c.fillText('Mariage civil · Billet du foyer',420,146);c.imageSmoothingEnabled=false;c.drawImage(canvas,178,192,484,484);c.fillText(names(record),420,740,760);c.fillText(seats(record),420,790);
  el('download').href=card.toDataURL();form.hidden=true;el('ticket').hidden=false;el('status').textContent='';
}
form.addEventListener('submit',async e=>{
  e.preventDefault();const d=new FormData(form);el('confirm').disabled=true;el('status').textContent='Confirmation en cours…';
  try{
    try{localStorage.setItem(stored,secret);}catch{}
    render(await api('confirmer',{secret,main:{first:d.get('first'),last:d.get('last')},partner:d.get('adults')==='2'?{first:d.get('partnerFirst'),last:d.get('partnerLast')}:null,children:d.get('kids')==='oui'?Number(d.get('children')):0}));
  }catch(err){el('status').textContent=say(err);}finally{el('confirm').disabled=false;}
});
(async()=>{try{if(localStorage.getItem(stored)===secret) render(await api('billet',{secret}));}catch(e){if(e.status!==404)el('status').textContent='Votre billet pourra être retrouvé en réessayant avec ce navigateur.';}})();

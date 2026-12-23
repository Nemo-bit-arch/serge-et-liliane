'use strict';
const menu=el('menu'), nav=el('links'), sound=el('sound');
function toggleMenu(open){
  menu.setAttribute('aria-expanded',String(open));
  nav.classList.toggle('open',open);
}
menu.onclick=()=>toggleMenu(!nav.classList.contains('open'));
document.addEventListener('click',event=>{if(!menu.contains(event.target))toggleMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggleMenu(false)});
el('music').onclick=async()=>{
  try{
    if(sound.paused)await sound.play();else sound.pause();
    el('music').setAttribute('aria-pressed',String(!sound.paused));
    el('music').setAttribute('aria-label',sound.paused?'Lancer la musique':'Mettre la musique en pause');
  }catch{el('music').lastElementChild.textContent='Audio indisponible'}
};
function tick(){
  const left=Math.ceil((Date.parse('2027-02-13T17:00:00+01:00')-Date.now())/1000);
  if(left<=0){el('timer').textContent='Serge & Liliane · 13 février 2027';return;}
  const nums=[Math.floor(left/86400),Math.floor(left/3600)%24,Math.floor(left/60)%60,left%60];
  el('timer').querySelectorAll('b').forEach((b,i)=>b.textContent=String(nums[i]).padStart(2,'0'));
  setTimeout(tick,1000);
}
tick();
const photos=['jardin','baiser','fete','main'];
const strip=el('strip'), album=el('album');
let active=0;
function showPhoto(i){
  active=(i+photos.length)%photos.length;
  el('photo-large').src='images/'+photos[active]+'.webp';
  el('photo-large').alt=strip.children[active].firstChild.alt;
  if(!album.open)album.showModal();
}
photos.forEach((name,i)=>{
  const button=document.createElement('button'),img=new Image();
  img.loading='lazy';img.src='images/'+name+'.webp';
  img.alt='Serge et Liliane';
  button.setAttribute('aria-label','Agrandir la photo '+(i+1));button.append(img);button.onclick=()=>showPhoto(i);strip.append(button);
});
const step=()=>strip.children[1].offsetLeft-strip.children[0].offsetLeft;
function move(direction){
  const max=strip.scrollWidth-strip.clientWidth;
  strip.scrollLeft=direction>0&&strip.scrollLeft>=max-2?0:direction<0&&strip.scrollLeft<2?max:strip.scrollLeft+step()*direction;
}
function count(){
  if(strip.classList.contains('deck'))return;
  el('counter').parentElement.hidden=strip.scrollWidth<=strip.clientWidth+1;
  const start=Math.round(strip.scrollLeft/step())+1;
  const end=Math.min(start+Math.floor(strip.clientWidth/step())-1,photos.length);
  el('counter').textContent=start+(end>start?' – '+end:'')+' / '+photos.length;
}
strip.onscroll=count;window.addEventListener('resize',count);count();
el('prev').onclick=()=>move(-1);el('next').onclick=()=>move(1);
el('close').onclick=()=>album.close();el('forward').onclick=()=>showPhoto(active+1);el('back').onclick=()=>showPhoto(active-1);
album.onkeydown=e=>{if(e.key==='ArrowRight')showPhoto(active+1);if(e.key==='ArrowLeft')showPhoto(active-1)};
let touch;
album.ontouchstart=e=>touch=e.touches[0].clientX;
album.ontouchend=e=>{const diff=touch-e.changedTouches[0].clientX;if(Math.abs(diff)>60)showPhoto(active+Math.sign(diff))};

const form=el('rsvp'),stored='sl-civil-reponse-v2';
const shared=location.hash.match(/^#suivi=([a-f0-9]{48})$/)?.[1];
let secret=shared;
if(shared)history.replaceState(null,'','#presence');
if(!secret)try{secret=localStorage.getItem(stored)}catch{}
const known=/^[0-9a-f]{48}$/.test(secret||'');
if(!known)secret=Array.from(crypto.getRandomValues(new Uint8Array(24)),b=>b.toString(16).padStart(2,'0')).join('');
const followLink=location.href.split('#')[0]+'#suivi='+secret;
function fields(){
  const f=form.elements, couple=f.adults.value==='2',kids=f.kids.value==='oui';
  el('partner').hidden=el('partner').disabled=!couple;
  el('kid-count').hidden=f.children.disabled=!kids;
  const box=el('minors'),n=kids?Math.min(20,Math.max(0,Math.floor(Number(f.children.value)))):0;
  while(box.childElementCount>n)box.lastChild.remove();
  while(box.childElementCount<n){
    const row=document.createElement('div'),i=box.childElementCount+1;
    row.className='pair';
    for(const [text,field] of [['Prénom','First'],['Nom','Last']]){
      const label=document.createElement('label'),input=document.createElement('input');
      label.textContent=text+' · enfant '+i;input.required=true;input.maxLength=60;input.name='child'+i+field;
      label.append(input);row.append(label);
    }
    box.append(row);
  }
}
form.oninput=fields;fields();
let billetArt;
function prepareArtwork(){
  if(!billetArt){
    const motif=new Image();
    motif.src='images/rideau-mobile.webp';
    billetArt=Promise.allSettled([motif.decode(),document.fonts.load('500 62px "Cormorant Garamond"'),document.fonts.load('italic 400 84px "Cormorant Garamond"')]).then(()=>motif);
  }
  return billetArt;
}
function drawPass(canvas,qr,person,motif){
  const n=qr.getModuleCount(),side=(n+8)*12,ctx=canvas.getContext('2d');
  ctx.fillStyle='#182310';ctx.fillRect(0,0,840,1320);
  if(motif?.naturalWidth){
    ctx.drawImage(motif,0,0,840,1320);
    ctx.fillStyle='#08100345';ctx.fillRect(0,0,840,1320);
  }
  const cream='#fff9ed',gold='#eace91',ink='#192e1b';
  function line(text,y,size,color=cream,font='400',max=690){
    ctx.textAlign='center';ctx.fillStyle=color;
    ctx.font=font+' '+size+'px '+(size>=38?'"Cormorant Garamond", Georgia, serif':'"DM Sans", sans-serif');
    ctx.fillText(text,420,y,max);
  }
  ctx.strokeStyle=gold;ctx.lineWidth=2;ctx.strokeRect(25,25,790,1270);
  line('M A R I A G E   C I V I L',120,23,gold,'500',438);
  line('Serge & Liliane',217,84,cream,'italic 400',625);
  ctx.fillStyle=cream;ctx.beginPath();ctx.roundRect(68,283,704,856,[22]);ctx.fill();
  ctx.strokeStyle='#c09a57';ctx.strokeRect(83,298,674,826);
  line(person.first+' '+person.last,381,60,ink,'500',620);
  const x=(840-side)/2,top=677-side/2;
  ctx.fillStyle='#fff';ctx.fillRect(x,top,side,side);
  ctx.fillStyle='#142117';
  for(let y=0;y<n;y++)for(let j=0;j<n;j++)if(qr.isDark(y,j))ctx.fillRect(x+(j+4)*12,top+(y+4)*12,12,12);
  line('Samedi 13 février 2027',985,45,ink,'500');
  line('Accueil à 17 h   ·   Cérémonie à 17 h 30',1031,27,ink);
  line('Le Parvis des Hôtes, Ambowe, Libreville',1080,26,ink);
  line('Billet nominatif   ✦   Une seule entrée',1220,27,cream,'500',625);
}
function pass(person,index){
  const qr=qrcode(0,'M');qr.addData('SL2:'+person.code);qr.make();
  const canvas=document.createElement('canvas');
  canvas.width=840;canvas.height=1320;
  const div=document.createElement('div'),image=new Image(),label=document.createElement('p'),a=document.createElement('a');
  div.className='pass';image.alt='Billet de '+person.first+' '+person.last;
  label.textContent=person.entered?'Entrée déjà enregistrée':person.table?'Table '+person.table:'Table indiquée à l’accueil';
  a.className='plain';a.textContent='Enregistrer le billet de '+person.first;a.download='billet-'+(index+1)+'.png';
  function paint(motif){
    drawPass(canvas,qr,person,motif);
    a.href=image.src=canvas.toDataURL('image/png');
  }
  div.append(image,label,a);
  const fallback=setTimeout(()=>paint(null),2500);
  prepareArtwork().then(motif=>{clearTimeout(fallback);paint(motif)});
  return div;
}
function render(record){
  form.hidden=true;el('ticket').hidden=false;
  const box=el('passes'),message=document.createElement('p');
  box.replaceChildren(message);el('status').textContent='';
  el('decision').textContent={pending:'Votre réponse est reçue',approved:'Votre venue est confirmée',declined:'Demande non retenue'}[record.state];
  message.textContent=record.people.map(p=>p.first+' '+p.last).join(' · ');
  const info=document.createElement('p');
  info.textContent=record.state==='approved'?'Chaque billet est nominatif et valable pour une entrée. Enregistrez-le et présentez-le à l’accueil.':record.state==='pending'?'Votre demande attend la validation des mariés. Revenez ici avec votre lien privé pour consulter la réponse.':'Pour toute précision, vous pouvez vous rapprocher des mariés.';
  box.append(info);
  if(record.state==='approved')record.people.forEach((p,i)=>box.append(pass(p,i)));
  try{localStorage.setItem(stored,secret)}catch{}
}
async function refresh(){
  el('refresh').disabled=true;el('status').textContent='Vérification en cours…';
  try{render((await api('suivi',{secret})).record)}
  catch(e){
    el('status').textContent=say(e);
    if(e.status===404){form.hidden=false;el('ticket').hidden=true}
    else{el('ticket').hidden=false;form.hidden=true}
  }finally{el('refresh').disabled=false}
}
el('refresh').onclick=refresh;
el('copy').onclick=async()=>{
  try{await navigator.clipboard.writeText(followLink);el('copy').textContent='Lien privé copié'}
  catch{const input=el('private');input.value=followLink;input.hidden=false;input.select()}
};
form.onsubmit=async e=>{
  e.preventDefault();const d=new FormData(form);
  const people=[{first:d.get('first'),last:d.get('last'),child:false}];
  if(d.get('adults')==='2')people.push({first:d.get('partnerFirst'),last:d.get('partnerLast'),child:false});
  for(let i=1;i<=Number(d.get('children'));i++)people.push({first:d.get('child'+i+'First'),last:d.get('child'+i+'Last'),child:true});
  el('confirm').disabled=true;el('status').textContent='Envoi en cours…';
  try{
    render((await api('demander',{secret,people})).record);
    el('ticket').scrollIntoView({block:'center'});
  }catch(err){el('status').textContent=say(err)}finally{el('confirm').disabled=false}
};
if(known){form.hidden=true;refresh();if(shared)el('presence').scrollIntoView()}

'use strict';
(()=>{
 const scene=el('invitation'), portraits=[...scene.querySelectorAll('.portraits img')];
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const motes=scene.querySelector('.motes');
 if(!reduce.matches){
   const fragment=document.createDocumentFragment();
   for(let i=0;i<36;i++){
     const star=document.createElement('i');
     star.style.cssText='--size:'+(1+Math.random()*2.5)+'px;--x:'+Math.random()*100+'%;--time:'+(9+Math.random()*16)+'s;--delay:-'+Math.random()*24+'s';
     fragment.append(star);
   }
   motes.append(fragment);
 }
 let slide=0;
 function change(delta){
    slide=(slide+delta+portraits.length)%portraits.length;
    portraits.forEach((image,i)=>{
      image.classList.toggle('shown',slide===i);
      image.setAttribute('aria-hidden',slide!==i);
    });
    el('frame').textContent='0'+(slide+1);
    scene.style.setProperty('--progress',((slide+1)*100/portraits.length)+'%');
 }
 el('before').onclick=()=>change(-1);el('after').onclick=()=>change(1);
 let start;
 scene.addEventListener('touchstart',e=>{start=e.touches[0]},{passive:true});
 scene.addEventListener('touchend',e=>{
   if(!start)return;
   const t=e.changedTouches[0], dx=start.clientX-t.clientX;
   if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(start.clientY-t.clientY)*1.5)change(Math.sign(dx));
   start=null;
 },{passive:true});
 const letter=el('lettre'),open=el('openLetter'),wax=letter.querySelector('.wax');
 function glints(){
   const paper=letter.querySelector('.envelope');
   const width=paper.clientWidth;
   for(let i=0;i<20;i++){
     const star=document.createElement('i'),angle=Math.PI*2*i/20;
     star.className='glint';star.setAttribute('aria-hidden','true');paper.append(star);
     const x=width*(.23+Math.random()*.37)*Math.cos(angle),y=width*(.27*Math.sin(angle)-.11);
     const trail=star.animate([
       {opacity:0,transform:'scale(0)'},
       {opacity:1,transform:'translate('+x*.6+'px,'+y*.6+'px) rotate(34deg) scale(1)',offset:.3},
       {opacity:0,transform:'translate('+x+'px,'+(y-28)+'px) rotate(110deg) scale(.1)'}
     ],{duration:860+430*Math.random(),easing:'ease-out',fill:'both'});
     trail.onfinish=()=>star.remove();
   }
 }
 function read(){
   const opened=letter.classList.toggle('opened');
   open.textContent=opened?'Refermer la lettre':'Ouvrir notre lettre';
   open.setAttribute('aria-expanded',opened);
   el('inside').setAttribute('aria-hidden',!opened);
   wax.disabled=opened;
   if(opened&&!reduce.matches)glints();
   if(opened&&innerWidth<=760)setTimeout(()=>{
      if(letter.classList.contains('opened'))letter.querySelector('.stage').scrollIntoView({block:'center'});
   },reduce.matches?0:730);
 }
 open.onclick=read;wax.onclick=read;
 const lastPhoto=photos.push('union')-1;
 const lastButton=document.createElement('button'),image=new Image();
 image.loading='lazy';image.alt='Serge et Liliane';image.src='images/union.webp';
 lastButton.setAttribute('aria-label','Agrandir la photo '+(lastPhoto+1));
 lastButton.append(image);lastButton.onclick=()=>showPhoto(lastPhoto);
 strip.append(lastButton);count();
 const tones=['La douceur d’un jardin à la tombée du jour.','La lumière de deux alliances qui se répondent.','La chaleur de la terre qui nous rassemble.'];
 const buttons=Array.from(document.querySelectorAll('.silks button'));
 buttons.forEach((btn,i)=>btn.onclick=()=>{
   buttons.forEach(button=>button.setAttribute('aria-pressed',btn===button));
   el('tone').textContent=tones[i];
   if(!reduce.matches)el('tone').animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:540});
 });
 if('IntersectionObserver' in window&&!reduce.matches){
   const reveal=new IntersectionObserver(entries=>{
     for(const e of entries)if(e.isIntersecting){
       e.target.classList.replace('wait','live');reveal.unobserve(e.target);
     }
   },{rootMargin:'0px 0px -3% 0px'});
   document.querySelectorAll('.reveal').forEach(section=>{
     section.classList.add('wait');reveal.observe(section);
   });
   const pause=new IntersectionObserver(([e])=>scene.classList.toggle('paused',!e.isIntersecting));
   pause.observe(scene);
 }
})();

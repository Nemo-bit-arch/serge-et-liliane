'use strict';
let key='',records=[];
function draw(){
  const query=el('search').value.trim().toLocaleLowerCase('fr');
  const body=el('families');body.replaceChildren();
  const tables=[...new Set(records.map(r=>r.table).filter(Boolean))].sort();
  el('tables').replaceChildren(...tables.map(t=>new Option(t,t)));
  const count=r=>1+(r.partner?1:0)+r.children;
  el('totals').textContent=records.length?records.length+' foyer(s) · '+records.reduce((n,r)=>n+count(r),0)+' place(s) · '+records.filter(r=>!r.table).length+' foyer(s) à placer.':'Les confirmations apparaîtront ici.';
  const groups=new Map();
  for(const r of records){
    if(!(names(r)+' '+r.table).toLocaleLowerCase('fr').includes(query))continue;
    if(!groups.has(r.table))groups.set(r.table,[]);
    groups.get(r.table).push(r);
  }
  for(const [table,rows] of [...groups].sort(([a],[b])=>a.localeCompare(b,'fr'))){
    const heading=document.createElement('h2');heading.textContent=(table?'Table '+table:'À placer')+' · '+rows.reduce((n,r)=>n+count(r),0)+' place(s)';body.append(heading);
    for(const r of rows){
      const row=document.createElement('form');row.className='row';
      const name=document.createElement('strong');name.textContent=names(r);
      const info=document.createElement('p');info.textContent=seats(r)+(r.entered?' · Entrée validée':'');
      const actions=document.createElement('div');actions.className='actions';
      const label=document.createElement('label');label.textContent='Table du foyer';
      const input=document.createElement('input');input.maxLength=70;input.setAttribute('list','tables');input.value=r.table;label.append(input);
      const save=document.createElement('button');save.textContent='Enregistrer';
      actions.append(label,save);row.append(name,info,actions);body.append(row);
      row.onsubmit=async e=>{e.preventDefault();save.disabled=true;try{const out=await api('placer',{id:r.id,table:input.value.trim()},key);Object.assign(r,out.record);draw();el('status').textContent='Placement enregistré pour '+names(r)+'.';}catch(e){el('status').textContent=say(e);}finally{save.disabled=false;}};
    }
  }
}
async function load(){
  let cursor=null,fresh=[];
  do{const page=await api('foyers',{cursor},key);fresh.push(...page.records);cursor=page.cursor;}while(cursor);
  records=fresh;draw();
}
el('login').onsubmit=async e=>{
  e.preventDefault();key=new FormData(e.target).get('key').trim();e.target.querySelector('button').disabled=true;
  try{await load();el('desk').hidden=false;e.target.hidden=true;e.target.reset();el('status').textContent='';}catch(err){key='';el('status').textContent=say(err);}finally{e.target.querySelector('button').disabled=false;}
};
el('refresh').onclick=async()=>{try{await load();el('status').textContent='Confirmations actualisées.';}catch(e){el('status').textContent=say(e);}};
el('search').oninput=draw;el('logout').onclick=()=>location.reload();

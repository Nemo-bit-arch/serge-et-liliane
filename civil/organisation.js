'use strict';
let key='',records=[];
const who=p=>p.first+' '+p.last+(p.child?' (enfant)':'');
function node(parent,tag,text='',style=''){
  const element=document.createElement(tag);element.textContent=text;
  if(style)element.className=style;
  parent.append(element);return element;
}
async function update(button,action,data,record){
  button.disabled=true;
  try{
    const out=await api(action,data,key);
    Object.assign(record,out.record);draw();
    el('status').textContent='Modification enregistrée pour '+who(record.people[data.index||0])+'.';
  }catch(e){el('status').textContent=say(e)}finally{button.disabled=false}
}
function draw(){
  const query=el('search').value.trim().toLocaleLowerCase('fr');
  const body=el('families');body.replaceChildren();
  const confirmed=records.filter(r=>r.state==='approved').flatMap(r=>r.people);
  const tables=[...new Set(confirmed.map(p=>p.table).filter(Boolean))].sort();
  el('tables').replaceChildren(...tables.map(t=>new Option(t,t)));
  el('totals').textContent=records.filter(r=>r.state==='pending').length+' demande(s) en attente · '+confirmed.length+' personne(s) confirmée(s) · '+confirmed.filter(p=>p.child).length+'/20 enfants · '+confirmed.filter(p=>!p.table).length+' à placer';
  const matches=r=>r.people.some(p=>(who(p)+' '+p.table).toLocaleLowerCase('fr').includes(query));
  function decisions(state,heading){
    const rows=records.filter(r=>r.state===state&&matches(r));
    if(!rows.length)return;
    node(body,'h2',heading);
    for(const r of rows){
      const row=node(body,'article','','row');
      node(row,'strong',r.people.map(who).join(' · '));
      if(r.legacy)node(row,'p','Ancien billet collectif. Le groupe doit entrer ensemble.');
      const actions=node(row,'div','','actions');
      node(actions,'button','Approuver').onclick=e=>update(e.target,'decider',{id:r.id,state:'approved'},r);
      if(state==='pending')node(actions,'button','Refuser','secondary').onclick=e=>update(e.target,'decider',{id:r.id,state:'declined'},r);
    }
  }
  decisions('pending','Demandes à examiner');
  for(const name of ['',...tables]){
    const rows=[];
    for(const record of records.filter(r=>r.state==='approved'&&matches(r))){
      record.people.forEach((p,index)=>{if(p.table===name)rows.push({record,p,index})});
    }
    if(!rows.length)continue;
    node(body,'h2',(name?'Table '+name:'À placer')+' · '+rows.length);
    for(const {record,p,index} of rows){
      const row=node(body,'form','','row');
      node(row,'strong',who(p));
      if(record.people.length>1)node(row,'p','Avec '+record.people.filter(other=>other!==p).map(who).join(', '),'fine');
      const actions=node(row,'div','','actions'),label=node(actions,'label','Table');
      const input=node(label,'input');input.maxLength=70;input.setAttribute('list','tables');input.value=p.table;
      const save=node(actions,'button','Enregistrer');
      row.onsubmit=e=>{e.preventDefault();update(save,'placement',{id:record.id,index,table:input.value.trim()},record)};
    }
  }
  decisions('declined','Demandes refusées');
}
async function load(){
  const fresh=[];
  for(const legacy of [false,true]){
    let cursor=null;
    do{
      const page=await api('demandes',{cursor,legacy},key);
      fresh.push(...page.records);cursor=page.cursor;
    }while(cursor);
  }
  records=fresh.sort((a,b)=>(a.created||'').localeCompare(b.created||''));draw();
}
el('login').onsubmit=async e=>{
  e.preventDefault();key=new FormData(e.target).get('key').trim();e.target.querySelector('button').disabled=true;
  try{await load();el('desk').hidden=false;e.target.hidden=true;e.target.reset();el('status').textContent=''}catch(err){key='';el('status').textContent=say(err)}finally{e.target.querySelector('button').disabled=false}
};
el('refresh').onclick=async()=>{try{await load();el('status').textContent='Demandes actualisées.'}catch(e){el('status').textContent=say(e)}};
el('search').oninput=draw;el('logout').onclick=()=>location.reload();

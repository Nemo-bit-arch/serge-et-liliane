'use strict';
const endpoint='https://serge-et-liliane-2027.statelycrest9.chatgpt.site/api/civil/';
async function api(action,data,key) {
  const headers={'Content-Type':'application/json'};
  if(key) headers.Authorization='Bearer '+key;
  const res=await fetch(endpoint+action,{method:'POST',headers,credentials:'omit',body:JSON.stringify(data)});
  const body=await res.json();
  if(!res.ok){const e=new Error(body.error||'Service indisponible.');e.record=body.record;e.status=res.status;throw e;}
  return body;
}
const el=id=>document.getElementById(id);
function names(r){return [r.main,r.partner].filter(Boolean).map(p=>p.first+' '+p.last).join(' et ');}
function seats(r){return (r.partner?'2 adultes':'1 adulte')+' · '+r.children+' enfant'+(r.children>1?'s':'');}
function say(error){return error instanceof TypeError?'Connexion interrompue. Vérifiez le réseau et réessayez.':error.message;}

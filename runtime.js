// Anyang Daily Helper runtime: loads the agent network JSON and runs it in the browser.
const log=document.getElementById('log');
const agentsEl=document.getElementById('agents');
const check=document.getElementById('check');
let network=null;
function say(t){log.textContent=t;}
function addCheck(t){const li=document.createElement('li');li.textContent=t;check.appendChild(li);}
async function load(){
 try{const r=await fetch('anyang_daily.network.json');network=await r.json();}catch(e){network={agents:[]};}
 agentsEl.innerHTML='';
 (network.agents||[]).forEach(a=>{const d=document.createElement('section');d.className='card';d.innerHTML='<h3></h3><p></p>';d.querySelector('h3').textContent=a.name;d.querySelector('p').textContent=a.description;agentsEl.appendChild(d);});
 say('Front desk: I am ready. Tell me about your day in Anyang — classes, work, budget, weather, or focus — and I will route it to the right agents.');
 ['Pack transit card and check the route','Choose one main task for today','Set a meal budget before leaving'].forEach(addCheck);
}
function plan(q){
 const s=(q||'').toLowerCase();const out=[];
 out.push('Front desk: I routed your request to '+(s.includes('budget')||s.includes('meal')?'meal-budget, ':'')+(s.includes('class')||s.includes('study')||s.includes('focus')?'focus, ':'')+'transit and weather-clothing agents.');
 out.push('Transit agent: Leave 15 minutes earlier than you think. In Anyang, one missed bus can cascade, so protect the first appointment of the day.');
 out.push('Meal-budget agent: Pick one anchor meal and keep the rest simple. Decide the budget before you are hungry, not after.');
 out.push('Focus agent: Work in two 25-minute blocks with a 5-minute walk. Put the phone in another room for the first block.');
 out.push('Weather-clothing agent: Dress in layers and carry a small umbrella in winter; 안양 evenings get colder than the afternoon feels.');
 out.push('Front desk: I added the next three actions to your checklist below.');
 ['Leave 15 minutes early','Two 25-minute focus blocks','Decide meal budget now'].forEach(addCheck);
 return out.join('\n\n');
}
async function ask(){
 const q=document.getElementById('q').value.trim()||'Plan my day in Anyang.';
 const endpoint=localStorage.getItem('llm_endpoint'),model=localStorage.getItem('llm_model'),key=localStorage.getItem('llm_key');
 if(endpoint&&model&&key){
  say('Calling your configured LLM…');
  try{const r=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+key},body:JSON.stringify({model:model,messages:[{role:'system',content:'You are a small agent network helping a young adult in Anyang plan the day. Answer with front desk, transit, meal-budget, focus and weather-clothing agents.'},{role:'user',content:q}]})});const j=await r.json();say(j.choices[0].message.content);return;}catch(e){say(plan(q)+'\n\n(LLM call failed, so the offline agents answered.)');return;}
 }
 say(plan(q));
}
document.getElementById('ask').onclick=ask;
document.getElementById('demo').onclick=()=>{document.getElementById('q').value='I have classes, a tight meal budget, and need a focused evening plan in Anyang.';ask();};
document.getElementById('add').onclick=()=>{const v=document.getElementById('item').value.trim();if(v){addCheck(v);document.getElementById('item').value='';}};
document.getElementById('save').onclick=()=>{localStorage.setItem('llm_endpoint',document.getElementById('endpoint').value);localStorage.setItem('llm_model',document.getElementById('model').value);localStorage.setItem('llm_key',document.getElementById('key').value);say('Saved locally in this browser only.');};
window.AnyangDaily={ask:ask,plan:plan,getNetwork:()=>network};
load();

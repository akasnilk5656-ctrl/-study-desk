
const $=id=>document.getElementById(id), all=q=>document.querySelectorAll(q);
let S={goals:[],events:{},mins:{},target:120,subjects:[],friends:[],notes:[],cats:[{n:'Study',m:25},{n:'Deep study',m:50},{n:'Revision',m:30},{n:'Exam practice',m:60},{n:'Break',m:5,b:1}],cur:''}, ref=null;
const key=d=>d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
let view=new Date(), sel=key(view);
function isOff(){try{return localStorage.getItem('deskoff')==='1'}catch(e){return false}}
function save(){
  try{localStorage.setItem('desk',JSON.stringify(S))}catch(e){}
  if(ref&&!isOff()){clearTimeout(save.t);save.t=setTimeout(()=>ref.set(S).catch(()=>{}),600)}
}
function item(text,del,done,toggle){
  const li=document.createElement('li');
  if(toggle){const c=document.createElement('input');c.type='checkbox';c.checked=done;c.onchange=toggle;li.append(c);if(done)li.className='done'}
  const s=document.createElement('span');s.textContent=text;
  const b=document.createElement('button');b.textContent='✕';b.setAttribute('aria-label','Delete');b.onclick=()=>{del();save();render()};
  li.append(s,b);return li;
}
function streak(){let d=new Date(),n=0;if(!S.mins[key(d)])d.setDate(d.getDate()-1);while(S.mins[key(d)]>0){n++;d.setDate(d.getDate()-1)}return n}
function render(){
  syncFL();if(S.fo){delete S.fo.n;delete S.fo.r;delete S.fo.bg}const ec=((S.fo&&S.fo.c)||(FL[+S.fl||0]||FL[0])[1]).toLowerCase();Array.prototype.forEach.call($('fsw').children,b=>{b.style.outline=b.dataset.c===ec?'3px solid var(--ink)':'0';b.style.outlineOffset='2px'});$('cd').hidden=(+S.fl||0)<BASE;
  $('today').textContent='Aj porechen '+(S.mins[key(new Date())]||0)+' / '+S.target+' minute';
  $('ol').replaceChildren(...S.notes.map((t,i)=>{const li=item(t,()=>S.notes.splice(i,1));li.querySelector('span').style.whiteSpace='pre-wrap';return li}));
  $('cats').replaceChildren(...S.cats.map(c=>{const b=document.createElement('button');b.textContent=c.n+' • '+c.m;b.dataset.m=c.m;if(c.n===cat)b.className='on';b.onclick=()=>{set(c.m);cat=c.n;brk=!!c.b;render()};return b}));
  $('kl').replaceChildren(...S.cats.map((c,i)=>item(c.n+' ('+c.m+' min) • mot '+Math.round(c.s||0)+' min',()=>S.cats.splice(i,1))));
  $('fl').replaceChildren(...FL.map((f,i)=>new Option(f[0],i)));$('fl').value=S.fl||0;
  $('garden').innerHTML=(S.garden||[]).slice(-40).map(e=>{const o=typeof e==='object'?e:{i:e},h=flower(+o.i,1,48,o).html,nm=o.nm||(FL[+o.i]||FL[0])[0];return '<span title="'+esc(nm)+'" style="text-align:center;font-size:10px;line-height:1.1;max-width:56px;overflow:hidden">'+h+'<br>'+esc(nm)+'</span>'}).join('');
  const O=S.fo||{};$('fc').value=O.c||(FL[+S.fl||0]||FL[0])[1];
  $('plant').parentElement.style.background={night:'linear-gradient(#aab4ff,#e9e4ff)',sunset:'linear-gradient(#ffb88c,#ffe9d6)',pink:'linear-gradient(#ffc4de,#fff0f7)',mint:'linear-gradient(#b8f2dd,#f3fff9)'}[O.bg]||'linear-gradient(#c9ecff,#fff4fb)';
  grow();
  const h=new Date().getHours(),td=key(new Date());
  $('hi').textContent=h<5?'Raat jege porcho? 🌙':h<12?'Shuvo sokal! ☀️':h<17?'Shuvo dupur! 🌼':h<20?'Shuvo shondha! 🌇':'Shuvo ratri! ✨';
  $('date').textContent=new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'});
  $('stats').replaceChildren(...[['📚 '+Math.round(S.mins[td]||0),'ajker minute'],['🎯 '+Math.min(100,Math.round((S.mins[td]||0)/S.target*100))+'%','target'],['🌸 '+(S.garden||[]).length,'bagan er flower'],['🔥 '+streak(),'din streak']].map(([v,l])=>{const d=document.createElement('div'),b=document.createElement('b');b.textContent=v;d.append(b,l);return d}));
  $('tg').value=S.target;
  const L=S.look||{};$('tbox').dataset.th=$('th').value=L.th||'';$('tbox').dataset.st=$('st').value=L.st||'';$('quote').textContent=$('qt').value=L.q||'';document.documentElement.dataset.app=$('at').value=L.at||'';
  $('sl').replaceChildren(...S.subjects.map((x,i)=>{
    const li=item('',()=>{S.subjects.splice(i,1);if(S.cur===x.n)S.cur=''});
    const c=document.createElement('input');c.type='color';c.value=x.c||'#ffd54a';c.setAttribute('aria-label','Subject color');c.style.cssText='width:40px;height:40px;padding:2px;flex:none';
    c.onchange=()=>{x.c=c.value;save();render()};
    const n=document.createElement('input');n.value=x.n;n.maxLength=40;n.setAttribute('aria-label','Subject naam');n.style.cssText='flex:1;min-width:0';
    n.onchange=()=>{const v=n.value.trim();if(v&&!S.subjects.some(o=>o!==x&&o.n===v)){if(S.cur===x.n)S.cur=v;x.n=v;save()}render()};
    const m=document.createElement('small');m.textContent=Math.round(x.m)+' min';
    li.querySelector('span').remove();li.prepend(c,n,m);
    li.style.flexWrap='wrap';
    const row=document.createElement('div');row.style.cssText='display:flex;gap:8px;width:100%;align-items:end';
    const field=(label,key,def,max)=>{const l=document.createElement('label'),v=document.createElement('input');l.textContent=label;l.style.cssText='flex:1;min-width:0;font-size:12px';v.type='number';v.min=1;v.max=max;v.value=x[key]||def;v.style.width='100%';v.onchange=()=>{x[key]=Math.min(max,Math.max(1,Math.round(+v.value)||def));save();render()};l.append(v);return l};
    const go=document.createElement('button');go.textContent='Start';go.className='pri';
    go.onclick=()=>{S.cur=x.n;save();render();useSubject(x);$('power').checked=true;$('tbox').hidden=false;$('go').click();scrollTo(0,0)};
    row.append(field('Timer (min)','t',25,600),field('Target (min/din)','g',60,1000),go);
    const done=x.dk===key(new Date())?Math.round(x.dm):0,pr=document.createElement('progress');pr.max=x.g||60;pr.value=done;pr.style.width='100%';
    const st=document.createElement('small');st.textContent='Aj '+done+' / '+(x.g||60)+' min'+(done>=(x.g||60)?' ✅ Target puron':'');
    li.append(row,pr,st);return li;
  }));
  const col=S.subjects.find(x=>x.n===S.cur)?.c;
  col?$('ring').style.setProperty('--hi',col):$('ring').style.removeProperty('--hi');
  $('sub').replaceChildren(new Option('Subject select korun',''),...S.subjects.map(x=>new Option(x.n,x.n)));
  $('sub').value=S.cur;
  const gli=(g,i)=>{
    const li=item(g.t+(g.a?' ('+g.a+' → '+g.b+')':''),()=>S.goals.splice(i,1),g.d,()=>{g.d=!g.d;save();render()});
    const p=document.createElement('button');p.textContent=g.p?'📌 Unpin':'Pin';if(g.p)p.className='on';
    p.onclick=()=>{g.p=!g.p;save();render()};li.insertBefore(p,li.lastChild);return li;
  };
  $('gl').replaceChildren(...S.goals.map((g,i)=>[g,i]).sort((a,b)=>!!b[0].p-!!a[0].p).map(([g,i])=>gli(g,i)));
  $('pins').replaceChildren(...S.goals.filter(g=>g.p&&!g.d).map(g=>{const li=document.createElement('li');li.textContent='📌 '+g.t;return li}));
  const y=view.getFullYear(),m=view.getMonth();
  $('month').textContent=view.toLocaleDateString('en-GB',{month:'long',year:'numeric'});
  const cells=['Su','Mo','Tu','We','Th','Fr','Sa'].map(d=>{const e=document.createElement('small');e.textContent=d;return e});
  for(let i=0;i<new Date(y,m,1).getDay();i++)cells.push(document.createElement('span'));
  for(let d=1;d<=new Date(y,m+1,0).getDate();d++){
    const k=key(new Date(y,m,d)),iso=y+'-'+String(m+1).padStart(2,'0')+'-'+String(d).padStart(2,'0'),gs=S.goals.filter(g=>(g.a||g.b)&&(g.a||g.b)<=iso&&iso<=(g.b||g.a)),b=document.createElement('button');b.textContent=d;
    if((S.events[k]||[]).length||gs.length)b.className='has';
    if(k===sel)b.classList.add('on');
    b.onclick=()=>{sel=k;const a=$('g1'),z=$('g2');if(!a.value||z.value){a.value=iso;z.value=''}else if(iso<a.value){z.value=a.value;a.value=iso}else z.value=iso;render()};cells.push(b);
  }
  $('grid').replaceChildren(...cells);
  const [sy,sm,sd]=sel.split('-').map(Number),si=sy+'-'+String(sm).padStart(2,'0')+'-'+String(sd).padStart(2,'0');
  $('el').replaceChildren(...S.goals.filter(g=>(g.a||g.b)&&(g.a||g.b)<=si&&si<=(g.b||g.a)).map(g=>{const li=document.createElement('li');li.textContent='🎯 '+g.t+' ('+g.a+' → '+g.b+')';return li}),...(S.events[sel]||[]).map((t,i)=>item(t,()=>S.events[sel].splice(i,1))));
}
all('nav button').forEach(b=>b.onclick=()=>{all('nav button').forEach(x=>x.classList.toggle('on',x===b));all('section').forEach(s=>s.classList.toggle('show',s.id===b.dataset.t))});
$('prev').onclick=()=>{view=new Date(view.getFullYear(),view.getMonth()-1,1);render()};
$('next').onclick=()=>{view=new Date(view.getFullYear(),view.getMonth()+1,1);render()};
$('ef').onsubmit=e=>{e.preventDefault();const t=$('ei').value.trim();if(!t)return;(S.events[sel]||=[]).push(t);$('ei').value='';save();render()};
$('rf').onsubmit=e=>{e.preventDefault();const t=$('gr').value.trim(),a=$('g1').value,b=$('g2').value||a;if(!t||!a)return;S.goals.push({t,d:false,a:a<=b?a:b,b:a<=b?b:a});$('gr').value=$('g1').value=$('g2').value='';save();render()};
$('gf').onsubmit=e=>{e.preventDefault();const t=$('gi').value.trim();if(!t)return;S.goals.push({t,d:false});$('gi').value='';save();render()};
$('tg').onchange=()=>{S.target=Math.max(5,+$('tg').value||120);save();render()};

let len=1500,left=1500,end=0,tick=null,brk=false,cat='Study';
const FL=[['Golap','#e5383b','#ffd166',8,0,'rose'],['Surjomukhi','#ffc300','#6b4423',12,0,'sun'],['Tulip','#ff7a1a','#ffe066',3,0,'tulip'],['Sakura','#ffb3d1','#d6336c',5,0,'sakura'],['Daisy','#ffffff','#ffd43b',10,0,'daisy'],['Nil ful','#3b82f6','#ffffff',6,0,'star']];
const sh=(c,f)=>{const v=parseInt(c.slice(1),16);return 'rgb('+[v>>16,v>>8&255,v&255].map(x=>Math.min(255,Math.round(x*f))).join(',')+')'};
const leaf=(x,y,d)=>{const r=' transform="rotate('+(d*-20)+' '+x+' '+y+')"';return '<ellipse cx="'+x+'" cy="'+y+'" rx="11" ry="6" fill="#4fae4f"'+r+'/><path d="M'+(x-11)+' '+y+'Q'+x+' '+(y-6)+' '+(x+11)+' '+y+'Z" fill="#9be07c" opacity=".5"'+r+'/><path d="M'+(x-9)+' '+y+'L'+(x+9)+' '+y+'" stroke="#2f7d3f" stroke-width=".8"'+r+'/>'};
function kindOf(n){n=String(n||'').toLowerCase();return /golap|rose/.test(n)?'rose':/surjo|sunflower/.test(n)?'sun':/tulip/.test(n)?'tulip':/sakura|cherry/.test(n)?'sakura':/daisy/.test(n)?'daisy':/nil|aparajita/.test(n)?'star':/shapla|lily|padma/.test(n)?'lily':/shiuli/.test(n)?'shiuli':/kodom|kadam/.test(n)?'ball':/beli|jasmine|rojoni|rajoni|juhi/.test(n)?'jasmine':null}
function pet(k,rx,ry,off,f,st,r0){let s='';for(let j=0;j<k;j++){const tr=' transform="rotate('+((r0||0)+j*360/k)+' 50 40)"';s+='<ellipse cx="50" cy="'+(40-off)+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'" stroke="'+(st||'#0002')+'" stroke-width=".8"'+tr+'/><ellipse cx="50" cy="'+(40-off-ry*.15)+'" rx="'+rx*.42+'" ry="'+ry*.62+'" fill="#fff" opacity=".22"'+tr+'/><line x1="50" y1="'+(40-off+ry*.7)+'" x2="50" y2="'+(40-off-ry*.7)+'" stroke="#000" stroke-opacity=".14" stroke-width=".8"'+tr+'/>'}return s}
function bloom(t,c,m){
  const d=sh(c,.82),L=sh(c,1.12);let s='';
  if(t==='rose')return pet(6,12,12,15,c)+pet(5,9,9,9,d,'#0002',20)+'<circle cx="50" cy="40" r="8" fill="'+sh(c,.7)+'"/><path d="M46 40a4 4 0 1 1 4 4" stroke="'+sh(c,.5)+'" stroke-width="2" fill="none"/>';
  if(t==='sun')return pet(14,3.6,13,19,c)+pet(14,3.6,13,19,L,'#0002',12.86)+'<circle cx="50" cy="40" r="13" fill="'+m+'"/><circle cx="50" cy="40" r="7" fill="'+sh(m,1.6)+'" opacity=".6"/>';
  if(t==='tulip')return '<path d="M50 48Q27 44 30 18Q43 22 50 38Z" fill="'+d+'"/><path d="M50 48Q73 44 70 18Q57 22 50 38Z" fill="'+d+'"/><path d="M50 50Q33 46 36 20Q50 8 64 20Q67 46 50 50Z" fill="'+c+'" stroke="#0002"/><path d="M50 14Q47 30 50 48" stroke="'+d+'" stroke-width="1.5" fill="none"/>';
  if(t==='sakura'){for(let j=0;j<5;j++)s+='<path d="M50 40C37 30 37 12 46 10L50 16L54 10C63 12 63 30 50 40Z" fill="'+c+'" stroke="#0002" transform="rotate('+j*72+' 50 40)"/>';return s+'<circle cx="50" cy="40" r="4.5" fill="'+m+'"/>'}
  if(t==='daisy')return pet(16,3.2,14,17,c,'#0003')+'<circle cx="50" cy="40" r="9" fill="'+m+'" stroke="#0002"/>';
  if(t==='star')return pet(5,9.5,17,13,c)+'<circle cx="50" cy="40" r="7" fill="'+sh(c,.7)+'"/><circle cx="50" cy="40" r="3" fill="'+m+'"/>';
  if(t==='lily'){s='<ellipse cx="50" cy="52" rx="32" ry="7" fill="#3f9b4f" opacity=".6"/>';for(let j=0;j<8;j++)s+='<path d="M50 40Q38 24 50 6Q62 24 50 40Z" fill="'+c+'" stroke="#0002" transform="rotate('+j*45+' 50 40)"/>';for(let j=0;j<6;j++)s+='<path d="M50 40Q43 30 50 18Q57 30 50 40Z" fill="'+d+'" transform="rotate('+(j*60+30)+' 50 40)"/>';return s+'<circle cx="50" cy="40" r="4" fill="#ffd43b"/>'}
  if(t==='shiuli')return pet(6,5.5,15,14,c,'#0003')+'<circle cx="50" cy="40" r="5.5" fill="#ff9f1c"/>';
  if(t==='ball'){for(let j=0;j<24;j++)s+='<line x1="50" y1="24" x2="50" y2="17" stroke="'+d+'" stroke-width="2" stroke-linecap="round" transform="rotate('+j*15+' 50 40)"/>';return s+'<circle cx="50" cy="40" r="17" fill="'+c+'" stroke="#0002"/>'}
  if(t==='jasmine')return pet(6,6,11,11,c,'#0003')+'<circle cx="50" cy="40" r="4" fill="'+m+'"/>';
  return '';
}
const BASE=FL.length;
function syncFL(){FL.length=BASE;(S.cf||[]).forEach(f=>FL.push([f.n,f.c,f.m||'#ffd166',f.p||8,f.r,f.t]))}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function flower(i,p,w,o={}){
  const d=FL[i]||FL[0],m=d[2],c=/^#[0-9a-f]{6}$/i.test(o.c)?o.c:d[1],n=+o.n||d[3],rx=+o.r||+d[4]||(n<6?13:8),s=p<.05?0:p<.3?1:p<.6?2:p<.9?3:4,top=[92,78,62,50,42][s],t=kindOf(o.nm||d[0])||o.t||d[5]||'gen';
  let g='';
  if(s){g+='<path d="M50 96V'+top+'" stroke="#2f7d3f" stroke-width="6" stroke-linecap="round"/><path d="M48.5 96V'+top+'" stroke="#8ad06f" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>'+leaf(39,s>1?78:top,-1)+leaf(61,s>1?70:top,1)+'<ellipse cx="50" cy="97" rx="15" ry="4" fill="#7a4e30"/><ellipse cx="50" cy="96" rx="9" ry="2.5" fill="#a06a42"/>'}
  else g+='<ellipse cx="50" cy="94" rx="14" ry="6" fill="#7a4e30"/><ellipse cx="50" cy="92" rx="9" ry="4" fill="#a06a42"/><circle cx="46" cy="93" r="1" fill="#5c3a22"/><circle cx="54" cy="94" r="1" fill="#5c3a22"/>';
  if(s===3)g+='<circle cx="50" cy="46" r="11" fill="'+c+'" stroke="#3f9b4f" stroke-width="3"/>';
  if(s===4&&t!=='gen')g+='<circle cx="50" cy="38" r="34" fill="'+c+'" opacity=".14"/>'+bloom(t,c,m)+'<ellipse cx="44" cy="30" rx="11" ry="7" fill="#fff" opacity=".18" transform="rotate(-25 44 30)"/>';
  if(s===4&&t==='gen'){for(let j=0;j<n;j++)g+='<ellipse cx="50" cy="25" rx="'+rx+'" ry="17" fill="'+c+'" stroke="#0002" transform="rotate('+j*360/n+' 50 40)"/>';
    g+='<circle cx="50" cy="40" r="15" fill="'+m+'"/><circle cx="45" cy="38" r="2.3"/><circle cx="55" cy="38" r="2.3"/><path d="M45 44q5 5 10 0" stroke="#000" stroke-width="2" fill="none"/><circle cx="40" cy="43" r="2.5" fill="#ff8fab"/><circle cx="60" cy="43" r="2.5" fill="#ff8fab"/>'}
  return {s,html:'<svg viewBox="0 0 100 100" width="'+w+'" height="'+w+'" role="img" aria-label="'+esc(o.nm||FL[i in FL?i:0][0])+'">'+g+'</svg>'};
}
function tree(){
  const min=(S.mins[key(new Date())]||0)+(brk?0:(len-left)%len/60),p=Math.min(1,min/S.target),sc=.25+.75*p;
  let g='<ellipse cx="100" cy="178" rx="90" ry="14" fill="#6bbf59"/><g transform="translate(100 176) scale('+sc+') translate(-100 -176)"><path d="M90 176Q97 130 93 95h14Q103 130 112 176z" fill="#8a5a3b"/>';
  for(const [x,y,r,at] of [[100,75,38,0],[68,95,28,.2],[132,95,28,.35],[78,55,26,.5],[122,55,26,.65]])if(p>=at)g+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="#3fa65a"/>';
  if(p>=.8)for(const [x,y] of [[70,90],[130,90],[100,45],[85,70],[120,68]])g+='<circle cx="'+x+'" cy="'+y+'" r="7" fill="#ff5d73"/>';
  if(p>=1)g+='<path d="M87 82q4-5 8 0M105 82q4-5 8 0M90 92q10 10 20 0" stroke="#143d22" stroke-width="3" fill="none"/>';
  const html='<svg viewBox="0 0 200 195" width="100%" height="220" role="img" aria-label="Porar gach">'+g+'</g></svg>';
  if(tree.last!==html)$('tree').innerHTML=tree.last=html;
  $('tinfo').textContent='Ajker gach: '+Math.floor(min)+' / '+S.target+' minute ('+Math.round(p*100)+'%)';
}
function grow(){
  tree();
  const f=flower(+S.fl||0,brk?0:(len-left)/len,150,S.fo);
  $('plant').innerHTML=f.html;
  $('stage').textContent=brk?'Break cholche, gach bishram nicche':(FL[+S.fl||0]||FL[0])[0]+' • '+['Bij ropon holo','Chara gojalo','Pata melche','Koli esheche','Ful futlo!'][f.s];
}
function show(){grow();$('time').textContent=String(Math.floor(left/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0');$('ring').style.setProperty('--p',(100-left/len*100)+'%')}
function stop(){clearInterval(tick);tick=null;$('go').textContent='Start';$('tbox').classList.remove('run')}
function set(min){stop();len=left=min*60;brk=false;cat='';show()}
$('tf').onsubmit=e=>{e.preventDefault();const n=Math.round(+$('cm').value);if(n>=1&&n<=600){all('[data-m]').forEach(x=>x.classList.remove('on'));set(n)}};
$('sub').onchange=()=>{S.cur=$('sub').value;save();render();const x=S.subjects.find(o=>o.n===S.cur);if(x&&!tick)useSubject(x)};
function useSubject(x){all('[data-m]').forEach(b=>b.classList.remove('on'));set(x.t||25)}
$('sf').onsubmit=e=>{e.preventDefault();const n=$('si').value.trim();if(!n||S.subjects.some(x=>x.n===n))return;S.subjects.push({n,m:0});S.cur=n;$('si').value='';save();render()};
$('of').onsubmit=e=>{e.preventDefault();const t=$('oi').value.trim();if(!t)return;S.notes.unshift(t);$('oi').value='';save();render()};
$('kf').onsubmit=e=>{e.preventDefault();const n=$('kn').value.trim(),m=Math.round(+$('km').value);if(!n||!(m>=1&&m<=600)||S.cats.some(c=>c.n===n))return;S.cats.push({n,m,b:$('kb').checked?1:0});$('kn').value=$('km').value='';$('kb').checked=false;save();render()};
for(const [id,k] of [['th','th'],['st','st'],['qt','q'],['at','at']])$(id).onchange=()=>{S.look={...S.look,[k]:$(id).value};save();render()};
for(const [id,k] of [['fc','c']])$(id).onchange=()=>{S.fo={...S.fo,[k]:$(id).value};save();render()};
['#e5383b','#ff7a1a','#ffc300','#2f9e44','#3b82f6','#7048e8','#ff5fa2','#ffffff'].forEach(c=>{const b=document.createElement('button');b.type='button';b.dataset.c=c;b.setAttribute('aria-label','Rong '+c);b.style.cssText='width:38px;height:38px;padding:0;border-radius:50%;background:'+c;b.onclick=()=>{S.fo={...S.fo,c};save();render()};$('fsw').append(b)});
$('fl').onchange=()=>{S.fl=+$('fl').value;if(S.fo){delete S.fo.c;delete S.fo.n;delete S.fo.r}$('cn').value=(FL[S.fl]||FL[0])[0];save();render()};
$('cs').onclick=()=>{
  const n=$('cn').value.trim();
  if(!n){$('cmsg').textContent='Age ful er naam likhun.';return}
  const O=S.fo||{},d=FL[+S.fl||0]||FL[0],f={n,c:O.c||d[1],m:d[2],p:+O.n||d[3],t:kindOf(n)||d[5]};
  if(+O.r||d[4])f.r=+O.r||d[4];
  S.cf=S.cf||[];
  let k=S.cf.findIndex(x=>x.n.toLowerCase()===n.toLowerCase());
  if(k<0){if(FL.slice(0,BASE).some(b=>b[0].toLowerCase()===n.toLowerCase())){$('cmsg').textContent='Ei naam ager ful e ache. Onno naam din.';return}S.cf.push(f);k=S.cf.length-1}else S.cf[k]=f;
  S.fl=BASE+k;S.fo={bg:(S.fo||{}).bg};
  $('cmsg').textContent='"'+n+'" save hoyeche.';save();render()};
$('cd').onclick=()=>{const i=(+S.fl||0)-BASE;if(i<0){$('cmsg').textContent='Ager default ful muchha jay na, shudhu nijer banano ful.';return}const n=S.cf[i].n;S.cf.splice(i,1);S.fl=0;$('cmsg').textContent='"'+n+'" muche fela hoyeche.';save();render()};
$('reset').onclick=()=>{const b=brk,c=cat;set(len/60);brk=b;cat=c};
$('power').onchange=()=>{const on=$('power').checked;if(!on)stop();$('tbox').hidden=!on};
$('go').onclick=()=>{
  if(tick){stop();return}
  end=Date.now()+left*1000;$('go').textContent='Pause';$('tbox').classList.add('run');
  tick=setInterval(()=>{
    left=Math.max(0,Math.round((end-Date.now())/1000));show();
    if(!left){stop();if(!brk){const fi=+S.fl||0,fd=FL[fi]||FL[0];S.garden=[...(S.garden||[]),{...S.fo,i:fi,c:(S.fo&&S.fo.c)||fd[1],n:(S.fo&&S.fo.n)||fd[3],r:(S.fo&&S.fo.r)||fd[4],nm:fd[0],t:fd[5]||kindOf(fd[0])}].slice(-100);const k=key(new Date());S.mins[k]=(S.mins[k]||0)+len/60;const ct=S.cats.find(c=>c.n===cat);if(ct)ct.s=(ct.s||0)+len/60;setTimeout(sync);const su=S.subjects.find(x=>x.n===S.cur);if(su){su.m+=len/60;if(su.dk!==k){su.dk=k;su.dm=0}su.dm+=len/60}save();render()}left=len;$('time').textContent='Done!';navigator.vibrate?.(400)}
  },250);
};

const hist=[];let ai=null;
function bubble(t,me){const d=document.createElement('div');d.className='m'+(me?' me':'');d.textContent=t;$('log').append(d);$('log').scrollTop=1e9;return d}
$('cf').onsubmit=async e=>{
  e.preventDefault();const f=$('img').files[0];const t=$('ci').value.trim()||(f?'Ei chobir proshno ta solve koro.':'');if(!t||$('send').disabled)return;
  bubble(f?t+' 📷':t,1);$('ci').value='';
  if(!ai){bubble('Study Buddy AI ekhono connect kora hoyni. AI service-er secure backend setup hole ekhane kaj korbe. Personal AI-er offline tools ekhono use korte parbe.');return}
  $('send').disabled=true;const out=bubble('Vabchi…');
  hist.push({role:'user',content:t});
  const msgs=hist.slice(-9).map(x=>({...x}));
  msgs[0].content='You are a study helper for every school and college subject. Subject: '+$('as').value+'. Class: '+($('al').value||'not given')+'. Task: '+$('ak').value+' Check calculations before answering, and say so if a photo is unclear. Be concise, in the language the student uses, in plain text without markdown or LaTeX.\n\n'+msgs[0].content;
  try{const r=await ai(msgs,{cache:false,...(f?{images:[f]}:{}),onText:({text})=>{out.textContent=text}});$('img').value='';out.textContent=r.text;hist.push({role:'assistant',content:r.text})}
  catch(err){hist.pop();out.textContent='Uttor ana gelo na. Ektu pore abar Send korun.'}
  $('send').disabled=false;
};

let me=null,mine=null,people={},loaded=false,online=new Set();
async function presence(){
  if(!window.claude){online=new Set();return;}
  const room=await window.claude.use('room');if(!room)return;
  room.onPeers(({peers})=>{online=new Set(peers.map(p=>p.presence.uid).filter(Boolean));friends()},()=>{online=new Set();friends()});
  room.presence({uid:me}).catch(()=>{});
}
const MOODS=['👍','❤️','😂','😮','😢','🔥'];
function pic(id,mood,size){
  const v=people[id]?.av,img=document.createElement(v?'img':'span');
  if(!v){img.textContent=(mood||'')+'👤';return img}
  const girl=v.startsWith('👩')||v==='🧕';
  const k='stroke="#3a2430" stroke-width="3" stroke-linecap="round" fill="none"';
  const dot=x=>'<circle cx="'+x+'" cy="34" r="3.5" fill="#3a2430"/>';
  const heart=x=>'<path transform="translate('+x+' 34)" d="M0 5C-10-2-4-9 0-3C4-9 10-2 0 5z" fill="#e8344e"/>';
  let eyes=dot(23)+dot(41),mouth='<path d="M25 43q7 7 14 0" '+k+'/>';
  if(mood==='👍')eyes=dot(23)+'<path d="M37 34q4-4 8 0" '+k+'/>';
  if(mood==='❤️')eyes=heart(23)+heart(41);
  if(mood==='😂'){eyes='<path d="M19 35q4-6 8 0M37 35q4-6 8 0" '+k+'/>';mouth='<path d="M23 41h18q-2 12-9 12t-9-12z" fill="#8a2440"/>'}
  if(mood==='😮')mouth='<ellipse cx="32" cy="46" rx="4.5" ry="6" fill="#8a2440"/>';
  if(mood==='😢')mouth='<path d="M25 48q7-7 14 0" '+k+'/><path d="M22 39q-5 8 0 9t0-9z" fill="#3fa9f5"/>';
  if(mood==='🔥')eyes='<path d="M16 30h14v5q-7 6-14 0zM34 30h14v5q-7 6-14 0zM28 32h8" fill="#222" stroke="#222" stroke-width="2"/>';
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="32" fill="'+(girl?'#ffd1e3':'#cfe4ff')+'"/>'+(girl?'<path d="M10 56Q4 6 32 7t22 49z" fill="#5a3426"/>':'')+'<circle cx="32" cy="36" r="20" fill="#ffd9b8"/><path d="'+(girl?'M12 33Q12 12 32 13t20 20Q38 32 30 20Q24 31 12 33z':'M12 32Q8 10 30 11Q52 6 52 32Q46 22 36 22Q24 27 12 32z')+'" fill="'+(girl?'#5a3426':'#2d2a3a')+'"/>'+(girl?'<path d="M46 13l9-5v12zM46 13l-9-5v12z" fill="#e8447a"/>':'')+'<circle cx="18" cy="42" r="3.5" fill="#ff9a9a"/><circle cx="46" cy="42" r="3.5" fill="#ff9a9a"/>'+eyes+mouth+'</svg>';
  img.src='data:image/svg+xml,'+encodeURIComponent(svg);img.alt=(girl?'Female':'Male')+' '+(mood||'');img.width=img.height=size;img.style.flex='none';return img;
}
function friends(){
  const name=id=>people[id]?.name||'Friend';
  const av=id=>people[id]?.av||'👤';
  const opt=id=>new Option((online.has(id)?'🟢 ':'⚪ ')+av(id)+' '+name(id)+' #'+id.slice(-4),id);
  const was=$('pick').value;
  $('ppl').replaceChildren(...Object.keys(people).filter(id=>id!==me&&!S.friends.includes(id)).map(opt));
  $('pick').replaceChildren(...S.friends.map(opt));
  if(S.friends.includes(was))$('pick').value=was;
  const f=$('pick').value;
  const list=[...(people[me]?.msgs||[]).filter(x=>x.to===f).map(x=>({...x,me:1})),...(people[f]?.msgs||[]).filter(x=>x.to===me)].sort((a,b)=>a.at-b.at);
  const el=(tag,text,css)=>{const e=document.createElement(tag);e.textContent=text;if(css)e.style.cssText=css;return e};
  $('chips').replaceChildren(...S.friends.map(id=>{const b=el('button','','flex:none;text-align:center');b.append(pic(id,'',52),el('div',''),el('small',(online.has(id)?'🟢 ':'')+name(id)));if(id===f)b.style.borderColor='var(--acc)';b.onclick=()=>{$('pick').value=id;openMsg=null;friends()};return b}));
  $('head').replaceChildren(...(f?[pic(f,'',72),el('div',name(f)+(online.has(f)?' • online':' • offline'))]:[]));
  $('mepic').replaceChildren(...(people[me]?.av?['',...MOODS].map(x=>pic(me,x,40)):[]));
  $('flog').replaceChildren(...list.map(x=>{
    const k='t'+x.at,wrap=el('div','','display:flex;gap:6px;align-items:flex-end;flex-direction:'+(x.me?'row-reverse':'row'));
    const col=el('div','','display:flex;flex-direction:column;max-width:80%;align-items:'+(x.me?'flex-end':'flex-start'));
    const d=el('button',x.text,'text-align:left;max-width:100%;white-space:pre-wrap;overflow-wrap:anywhere;border-radius:18px');if(x.me)d.className='on';
    d.onclick=()=>{openMsg=openMsg===k?null:k;friends()};col.append(d,el('small',new Date(x.at).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}),'color:var(--mute);font-size:11px'));
    if(x.me){const del=el('button','Muchho','font-size:11px;padding:1px 8px;box-shadow:none');del.onclick=async()=>{await put(o=>({msgs:o.msgs.filter(m=>m.at!==x.at)}));friends()};col.append(del)}
    const got=[me,f].filter(id=>people[id]?.r?.[k]);if(got.length){const g=el('div','','display:flex;gap:3px');g.append(...got.map(id=>pic(id,people[id].r[k],30)));col.append(g)}
    if(openMsg===k){const bar=el('div','','display:flex;flex-wrap:wrap;gap:2px');for(const em of MOODS){const b=el('button','','padding:2px');b.append(pic(me,em,34));b.setAttribute('aria-label',em);b.onclick=async()=>{openMsg=null;await put(o=>{const r={...o.r};if(r[k]===em)delete r[k];else r[k]=em;return{r:Object.fromEntries(Object.entries(r).slice(-200))}});friends()};bar.append(b)}col.append(bar)}
    wrap.append(pic(x.me?me:f,'',34),col);return wrap;
  }));
  $('flog').scrollTop=1e9;
  const rank=Object.keys(people).filter(id=>people[id].name).sort((a,b)=>(people[b].total||0)-(people[a].total||0)).slice(0,50);
  $('board').replaceChildren(...rank.map((id,i)=>{const li=document.createElement('li'),s=document.createElement('span'),n=document.createElement('b');s.textContent=(i+1)+'. '+name(id)+(id===me?' (apni)':'');n.textContent=Math.round(people[id].total||0)+' min';li.append(pic(id,i===0?'🔥':'',36),s,n);return li}));
  sync();groupUI();
}
const MAXG=20;
function gmembers(){return Object.keys(people).filter(id=>people[id].g&&people[id].name)}
function groupUI(){
  const ms=gmembers(),joined=!!people[me]?.g;
  $('gst').textContent=!loaded?'Group load hocche…':ms.length+' / '+MAXG+' jon member • '+ms.filter(id=>online.has(id)).length+' jon online';
  $('gjn').hidden=joined;$('glv').hidden=!joined;$('gfm').hidden=!joined;
  $('gmem').replaceChildren(...ms.map(id=>{const b=document.createElement('div');b.style.cssText='flex:none;text-align:center;font-size:12px;min-width:64px';const n=document.createElement('div'),t=document.createElement('small');n.textContent=(online.has(id)?'🟢 ':'⚪ ')+people[id].name;t.textContent=Math.round(people[id].total||0)+' min';b.append(pic(id,'',44),n,t);return b}));
  const feed=ms.flatMap(id=>(people[id].gm||[]).map(m=>({...m,id}))).sort((a,b)=>a.at-b.at).slice(-60),fd=$('gfd'),near=fd.scrollHeight-fd.scrollTop-fd.clientHeight<80;
  fd.replaceChildren(...feed.map(m=>{
    const w=document.createElement('div'),c=document.createElement('div'),h=document.createElement('small');
    w.style.cssText='display:flex;gap:8px;align-items:flex-start';c.style.cssText='min-width:0;flex:1';h.style.color='var(--mute)';
    h.textContent=people[m.id].name+(m.id===me?' (apni)':'')+' • '+new Date(m.at).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});c.append(h);
    if(m.text){const t=document.createElement('div');t.textContent=m.text;t.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere';c.append(t)}
    if(m.img&&/^(\/_blob\/|https:\/\/)/.test(m.img)){const i=document.createElement('img');i.src=m.img;i.alt='Porar chobi';i.loading='lazy';i.style.cssText='max-width:100%;max-height:260px;border-radius:12px;margin-top:4px;display:block';c.append(i)}
    if(m.id===me){const x=document.createElement('button');x.textContent='Muchho';x.style.cssText='font-size:11px;padding:1px 8px;box-shadow:none;margin-top:4px';x.onclick=()=>put(o=>({gm:(o.gm||[]).filter(g=>g.at!==m.at)}));c.append(x)}
    w.append(pic(m.id,'',34),c);return w}));
  if(!feed.length)fd.textContent='Ekhono kono message nei. Prothom message ta pathan.';
  if(near)fd.scrollTop=1e9;
}
function gpost(text,img){return put(o=>({gm:[...(o.gm||[]),{text,img:img||'',at:Date.now()}].slice(-50)}))}
$('gjn').onclick=async()=>{
  if(!people[me]?.name){$('gst').textContent='Age Friends tab e username save korun.';return}
  if(gmembers().length>=MAXG){$('gst').textContent='Group full ('+MAXG+' jon). Pore abar chesta korun.';return}
  await put(()=>({g:true}));groupUI();
};
$('glv').onclick=async()=>{await put(()=>({g:false}));groupUI()};
$('gfm').onsubmit=async e=>{e.preventDefault();const t=$('gtx').value.trim();if(!t)return;if(await gpost(t))$('gtx').value=''};
$('gpb').onclick=()=>$('gpx').click();
$('gpx').onchange=async()=>{
  const f=$('gpx').files[0];$('gpx').value='';if(!f||!f.type.startsWith('image/'))return;
  $('gst').textContent='Chobi pathachhi…';
  try{
    const as=await claude.use('assets');if(!as){$('gst').textContent='Chobi upload ei account e available na.';return}
    const bm=await createImageBitmap(f),sc=Math.min(1,1000/Math.max(bm.width,bm.height)),cv=document.createElement('canvas');
    cv.width=Math.round(bm.width*sc);cv.height=Math.round(bm.height*sc);cv.getContext('2d').drawImage(bm,0,0,cv.width,cv.height);
    const blob=await new Promise(r=>cv.toBlob(r,'image/jpeg',.82)),u=await as.upload(blob);
    if(await gpost($('gtx').value.trim(),u.url))$('gtx').value='';groupUI();
  }catch(err){$('gst').textContent='Chobi pathano gelo na. Abar chesta korun.'}
};
let cg='main';
const GEM=['📚','🧠','🎯','🔬','🧮','🌍','✏️','🚀'],GCOL=['#0f766e','#6d4fd8','#e0602a','#1d6fd1','#c2186b','#2f6b2f'];
GEM.forEach(e=>$('gce').append(new Option(e,e)));['Sobuj','Beguni','Komola','Nil','Golapi','Gaorho sobuj'].forEach((n,i)=>$('gcc').append(new Option(n,GCOL[i])));
function allGroups(){const a=[{id:'main',name:'Study Community',e:'👥',c:'#0f766e',d:'Shobar jonno ekta group',max:20,by:''}];Object.keys(people).forEach(id=>(people[id].cg||[]).forEach(g=>{if(g&&g.id)a.push({id:String(g.id),name:String(g.name||'Group').slice(0,30),d:String(g.d||'').slice(0,80),e:GEM.includes(g.e)?g.e:'👥',c:/^#[0-9a-f]{6}$/i.test(g.c)?g.c:'#0f766e',max:Math.min(20,Math.max(10,+g.max||20)),by:id})}));return a}
function inG(id,gid){const p=people[id]||{};return gid==='main'?!!p.g:(p.gj||[]).includes(gid)}
function gmembers(gid){gid=gid||cg;return Object.keys(people).filter(id=>people[id].name&&inG(id,gid))}
function groupUI(){
  const gs=allGroups(),g=gs.find(x=>x.id===cg)||gs[0];cg=g.id;
  const ms=gmembers(g.id),joined=inG(me,g.id),on=ms.filter(id=>online.has(id)).length,own=g.by===me&&g.by!=='';
  $('glist').replaceChildren(...gs.map(x=>{const b=document.createElement('button'),t=document.createElement('div'),n=document.createElement('b'),s=document.createElement('small');b.type='button';b.style.cssText='flex:none;min-width:108px;max-width:150px;text-align:left;padding:10px 12px;border-radius:18px;color:#fff;border-color:transparent;background:'+x.c+(x.id===g.id?';outline:3px solid var(--ink);outline-offset:2px':'');t.textContent=x.e;t.style.fontSize='24px';n.textContent=x.name;n.style.cssText='display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';s.textContent=gmembers(x.id).length+' / '+x.max+' jon';b.append(t,n,s);b.onclick=()=>{cg=x.id;groupUI()};return b}));
  const H=$('ghero'),d1=document.createElement('div'),d2=document.createElement('b'),d3=document.createElement('div'),d4=document.createElement('small');
  H.style.cssText='color:#fff;border-radius:24px;padding:16px;margin:6px 0 10px;box-shadow:4px 5px 0 var(--line);background:linear-gradient(135deg,'+g.c+',color-mix(in srgb,'+g.c+' 55%,#000))';
  d1.textContent=g.e;d1.style.fontSize='34px';d2.textContent=g.name;d2.style.fontSize='22px';d3.textContent=g.d;d3.style.cssText='font-size:14px;margin:2px 0 8px';d4.textContent=ms.length+' / '+g.max+' jon member • 🟢 '+on+' jon online';
  H.replaceChildren(d1,d2,d3,d4);
  $('gst').textContent=loaded?'':'Group load hocche…';
  $('gjn').hidden=joined;$('glv').hidden=!joined||own;$('gfm').hidden=!joined;$('gdl').hidden=!own;
  $('gmem').replaceChildren(...ms.map(id=>{const b=document.createElement('div'),n=document.createElement('div'),t=document.createElement('small'),p=pic(id,'',46);p.style.borderRadius='50%';p.style.outline='3px solid '+(online.has(id)?'#22c55e':'var(--line)');b.style.cssText='flex:none;text-align:center;font-size:12px;min-width:66px';n.textContent=people[id].name;t.textContent=Math.round(people[id].total||0)+' min';b.append(p,n,t);return b}));
  const feed=ms.flatMap(id=>(people[id].gm||[]).filter(m=>(m.gid||'main')===g.id).map(m=>({...m,id}))).sort((a,b)=>a.at-b.at).slice(-60),fd=$('gfd'),near=fd.scrollHeight-fd.scrollTop-fd.clientHeight<80;
  fd.replaceChildren(...feed.map(m=>{
    const mi=m.id===me,w=document.createElement('div'),c=document.createElement('div'),h=document.createElement('small');
    w.style.cssText='display:flex;gap:8px;align-items:flex-end;flex-direction:'+(mi?'row-reverse':'row');
    c.style.cssText='min-width:0;max-width:78%;padding:8px 12px;border:2px solid var(--line);border-radius:'+(mi?'18px 18px 4px 18px':'18px 18px 18px 4px')+';background:'+(mi?'var(--acc)':'var(--card)')+';color:'+(mi?'var(--on)':'var(--ink)');
    h.style.cssText='display:block;font-size:11px;font-weight:600';h.textContent=(mi?'Apni':people[m.id].name)+' • '+new Date(m.at).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});c.append(h);
    if(m.text){const t=document.createElement('div');t.textContent=m.text;t.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere';c.append(t)}
    if(m.img&&(m.img.startsWith('/_blob/')||m.img.startsWith('https://'))){const i=document.createElement('img');i.src=m.img;i.alt='Porar chobi';i.loading='lazy';i.style.cssText='max-width:100%;max-height:260px;border-radius:12px;margin-top:6px;display:block';c.append(i)}
    if(mi){const x=document.createElement('button');x.textContent='Muchho';x.style.cssText='font-size:11px;padding:1px 8px;box-shadow:none;margin-top:6px;color:inherit';x.onclick=()=>put(o=>({gm:(o.gm||[]).filter(q=>q.at!==m.at)}));c.append(x)}
    w.append(pic(m.id,'',32),c);return w}));
  if(!feed.length)fd.textContent=joined?'Ekhono kono message nei. Prothom message ta pathan.':'Join korle group er chat dekhte ar message pathate parben.';
  if(near)fd.scrollTop=1e9;
}
function gpost(text,img){const gid=cg;return put(o=>({gm:[...(o.gm||[]),{text,img:img||'',at:Date.now(),gid}].slice(-80)}))}
$('gjn').onclick=async()=>{const g=allGroups().find(x=>x.id===cg);if(!people[me]?.name){$('gst').textContent='Age Friends tab e username save korun.';return}if(gmembers(cg).length>=g.max){$('gst').textContent='Group full ('+g.max+' jon).';return}await put(o=>cg==='main'?{g:true}:{gj:[...new Set([...(o.gj||[]),cg])]});groupUI()};
$('glv').onclick=async()=>{await put(o=>cg==='main'?{g:false}:{gj:(o.gj||[]).filter(x=>x!==cg)});groupUI()};
$('gdl').onclick=async()=>{const id=cg;cg='main';await put(o=>({cg:(o.cg||[]).filter(x=>x.id!==id),gj:(o.gj||[]).filter(x=>x!==id)}));groupUI()};
$('gcf').onsubmit=async e=>{e.preventDefault();if(!people[me]?.name){$('gst').textContent='Age Friends tab e username save korun.';return}const n=$('gcn').value.trim();if(!n)return;if((people[me].cg||[]).length>=5){$('gst').textContent='Ekjon maximum 5 ta group banate pare.';return}const id='g'+Date.now().toString(36),g={id,name:n,d:$('gcd').value.trim(),e:$('gce').value,c:$('gcc').value,max:+$('gcm').value};if(await put(o=>({cg:[...(o.cg||[]),g],gj:[...(o.gj||[]),id]}))){cg=id;$('gcf').reset();$('gnew').open=false;groupUI()}};
function iso(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function dayMin(d){return Math.round(S.mins[key(d)]||0)}
function lastDays(n){const a=[];for(let i=n-1;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);a.push([d,dayMin(d)])}return a}
function goalsToday(){const t=iso(new Date());return S.goals.filter(g=>!g.d&&(!g.a||(g.a<=t&&t<=(g.b||g.a))))}
const pick=a=>a[Math.floor(Math.random()*a.length)];
const TIPS=['Phone ta onno ghore rekhe 25 minute timer chalao. Shuru kora-i shobcheye kothin, tai shudhu 5 minute porbo bole bosho.','Ekbare shob na, ekta topic ekta session e. Shesh hole nijeke ekta chhoto reward dao.','Porar age ajker ekta mul lokkho likhe nao, jemon Math er 10 ta onko. Spasto lokkho e mon thake.','Ghum kom hole mone thake na. Rate 7 ghonta ghum, ar porar majhe pani khao.','Pore ki porechho nijer bhasha e 3 line e likho. Eta shobcheye bhalo revision.','Kothin topic age, shohoj topic pore. Mathar shokti shokale beshi thake.'];
const MOT=['Ektu ektu kore e boro kaj hoy. Ajker ek session e tumi kalke theke egiye gele. 🌱','Perfect howar dorkar nei, shudhu shuru korar dorkar. Ekhon 10 minute try koro.','Tumi ja korcho tar fol ekdin ashbei. Aj ekta session sheshe e streak bachbe. 🔥'];
let pq=null;
function padd(t,me){const d=document.createElement('div');d.className='m'+(me?' me':'');d.textContent=t;$('plog').append(d);$('plog').scrollTop=1e9}
function pai(raw){
  const q=raw.toLowerCase().trim(),td=dayMin(new Date()),tg=S.target||120,left=Math.max(0,tg-td),st=streak(),has=(...w)=>w.some(x=>q.includes(x));
  if(has('morte ichh','mere fel','suicide','atmohotya','nijeke shesh','nijeke kosto'))return 'Eta shune amar khub kharap laglo, ar eta bolechho bhalo korecho. Ekhoni tomar bishwasher kono manusher kache giye kotha bolo (poribar, bondhu, shikkhok), ba apatkalin shahajjo/hotline e jogajog koro. Tumi ekla na.';
  if(pq){const n=parseFloat(q);if(!isNaN(n)){const a=pq.a;pq=null;return n===a?'Thik uttor! 🎉 Aro ekta chaile quiz likho.':'Ektu bhul, uttor chhilo '+a+'. Abar chesta korte quiz likho.'}}
  const g=raw.match(/^\s*goal\s*(?:add|jog koro|jog|:|-)\s*(.+)$/i);
  if(g){S.goals.push({t:g[1].trim().slice(0,120),d:false});save();render();return '🎯 Goal jog holo: '+g[1].trim()+'. Goals tab e dekhte paro.'}
  if(has('timer')&&/\d+/.test(q)){const n=Math.round(+q.match(/\d+/)[0]);if(n>=1&&n<=600){all('[data-m]').forEach(x=>x.classList.remove('on'));set(n);return '⏱️ Timer '+n+' minute set korlam. Timer tab e giye Start chapo.'}}
  if(/^(hi|hello|hey|salam|assalam|kemon)/.test(q)){const h=new Date().getHours();return (h<12?'Shuvo sokal':h<17?'Shuvo dupur':h<20?'Shuvo bikel':'Shuvo shondhya')+'! Aj '+td+' minute porechho, target '+tg+'. Ki korbe? ajker plan likhe dekho.'}
  if(has('plan','routine','schedule')){
    if(!left)return 'Aj ar target purno! 🎉 Chaile ekta halka revision session koro, na hole bishram nao.';
    const gs=goalsToday().map(x=>x.t),ev=S.events[key(new Date())]||[],n=Math.min(6,Math.ceil(left/25)),L=[];
    for(let i=0;i<n;i++)L.push((i+1)+') 25 min: '+(gs[i]||['Notun topic porha','Revision','Practice proshno'][i%3])+(i<n-1?'  → 5 min break':''));
    return '🗓️ Ajker plan (baki '+left+' min):\n'+L.join('\n')+(ev.length?'\n📌 Ajker event: '+ev.join(', '):'')+'\n4 ta session por 15 min lomba break nao.'}
  if(has('soptaho','week','saptaho')){const w=lastDays(7),tot=w.reduce((a,x)=>a+x[1],0),b=w.reduce((a,x)=>x[1]>a[1]?x:a,w[0]),mx=Math.max(1,...w.map(x=>x[1]));
    return '📊 Ei 7 din: mot '+tot+' min, gor '+Math.round(tot/7)+' min/din.\n'+w.map(x=>x[0].toLocaleDateString('en-GB',{weekday:'short'})+' '+'▇'.repeat(Math.round(x[1]/mx*8))+' '+x[1]).join('\n')+(b[1]?'\nShera din: '+b[0].toLocaleDateString('en-GB',{weekday:'long'})+' ('+b[1]+' min)':'')}
  if(has('streak'))return st?'🔥 Tumi '+st+' din dhore porcho. '+(td?'Aj ar streak surokkhito.':'Streak bachate aj kom-e kom ekta session koro.'):'Ekhono streak shuru hoyni. Aj ekta session sheshe korlei shuru!';
  if(has('progress','koto por','porlam','hishab','report','target'))return '📚 Aj porechho '+td+' min (target '+tg+'). '+(left?'Aro '+left+' min baki, mane '+Math.ceil(left/25)+' ta 25-minute session.':'Target purno! 🎉')+'\n🔥 Streak: '+st+' din • 🌸 Flower: '+(S.garden||[]).length;
  if(has('goal','lokkho')){const p=S.goals;return p.length?'🎯 Goals:\n'+p.map(x=>(x.d?'✅ ':'⬜ ')+x.t+(x.a?' ('+x.a+' → '+x.b+')':'')).join('\n'):'Kono goal nei. goal add Math revision likhe jog koro.'}
  if(has('calendar','event','ajker ki'))return (S.events[key(new Date())]||[]).length?'📅 Aj: '+S.events[key(new Date())].join(', '):'Ajker jonno kono event nei.';
  if(has('quiz'))return (()=>{const a=6+Math.floor(Math.random()*14),b=3+Math.floor(Math.random()*10);pq={a:a*b};return '🧩 Quiz: '+a+' × '+b+' = ?'})();
  if(has('focus','mon boshe na','ghum','tip','poramorsho','porte iccha'))return '💡 '+pick(TIPS);
  if(has('motivat','hotash','kharap','pari na','klanto'))return '💪 '+pick(MOT);
  if(has('break','bishram'))return '☕ 5 min break e uthe daran, pani khao, chokh door e rakho. Phone e na.';
  if(has('help','ki korte paro','tumi ke'))return 'Ami tomar Personal AI, offline, kono AI er shathe connected na. Ami tomar app er data diye ei gulo korte pari:\n• ajker progress / plan / soptaho / streak\n• goal list, goal add <naam>\n• timer 25 (timer set)\n• quiz, focus tip, motivation\n• hishab, jemon 12*8';
  const m=q.replace(/[x×]/g,'*').replace(/÷/g,'/').replace(/\^/g,'**');
  if(/\d\s*(\*\*|[+\-*\/%])\s*[\d(]/.test(m)){const e=m.replace(/[^\d+\-*\/%().\s]/g,'');try{const r=Function('"use strict";return ('+e+')')();if(isFinite(r))return e.trim()+' = '+Math.round(r*1e6)/1e6}catch(_){}}
  if(has('solve','bujhao','proshno','onko','physics','chemistry'))return 'Ami offline helper, kono AI er shathe connected na, tai poray proshno solve korte pari na. Se jonno AI tab er Study Buddy te jao.';
  return 'Ami eta bujhte parlam na. Eta likhe dekho: ajker progress, ajker plan, soptaho, streak, goal list, timer 25, quiz, focus tip, ba 12*8.';
}
['Ajker progress','Ajker plan','Soptaho','Streak','Goal list','Quiz','Focus tip','Help'].forEach(t=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=()=>{padd(t,true);padd(pai(t))};$('pchips').append(b)});
$('pf').onsubmit=e=>{e.preventDefault();const t=$('pi').value.trim();if(!t)return;$('pi').value='';padd(t,true);let r;try{r=pai(t)}catch(err){r='Kichu ekta bhul holo, abar likho.'}padd(r)};
function offNote(){$('offn').textContent=isOff()?'☁️ Cloud bondho. Notun data shudhu ei device e thakbe. Friends, Group ar Study Buddy cholbe na.':'☁️ Cloud chalu (Friends, Group er jonno). Personal AI nijei kono cloud ba AI request pathay na. Offline korte upore tick dao.'}
$('off').checked=isOff();
$('off').onchange=()=>{try{localStorage.setItem('deskoff',$('off').checked?'1':'0')}catch(e){}if($('off').checked){ref=null;clearTimeout(save.t)}save();offNote();if(!$('off').checked)$('offn').textContent='☁️ Cloud abar chalu hobe app ta abar khulle.'};
offNote();
padd('Ami tomar Personal AI. Offline, kono AI er shathe connected na, shudhu tomar app er data diye kaj kori. Niche theke ekta chapo ba likho.');
let syncing=false;
async function sync(){
  const total=Math.round(Object.values(S.mins).reduce((a,b)=>a+b,0));
  if(syncing||!ref||!loaded||!people[me]?.name||total<=(people[me].total||0))return;
  syncing=true;await put(()=>({total}));syncing=false;
}
async function put(change){
  if(!loaded){$('fs').textContent='Friends ekhono ready na.';return false}
  const old=people[me]||{name:'',msgs:[]};
  try{await mine.set({...old,...change(old)});return true}
  catch(e){$('fs').textContent='Save holo na. Apnar ei app e likhar permission ache kina dekhun.';return false}
}
let openMsg=null;
$('av').onchange=async()=>{if(await put(()=>({av:$('av').value})))$('fs').textContent='Profile logo save hoyeche.'};
$('add').onclick=()=>{const id=$('ppl').value;if(!id)return;S.friends.push(id);save();friends();$('pick').value=id;friends()};
const find=u=>Object.keys(people).find(id=>id!==me&&(people[id].name||'').toLowerCase()===u);
$('nf').onsubmit=async e=>{
  e.preventDefault();const n=$('nm').value.trim().toLowerCase();
  if(!/^[a-z0-9_]{3,20}$/.test(n)){$('fs').textContent='3-20 ta a-z, 0-9 ba _ din.';return}
  if(find(n)){$('fs').textContent='Ei username onno keu niyeche.';return}
  if(await put(()=>({name:n}))){$('fs').textContent='Username save hoyeche.';sync()}
};
$('uf').onsubmit=e=>{
  e.preventDefault();const id=find($('un').value.trim().toLowerCase().replace(/^@/,''));
  if(!id){$('fs').textContent='Ei username pawa jayni.';return}
  if(!S.friends.includes(id)){S.friends.push(id);save()}
  $('un').value='';friends();$('pick').value=id;friends();$('fs').textContent='Friend add hoyeche.';
};
['👍','🔥','Chol porte boshi! 📚',0].forEach(q=>{const b=document.createElement('button');b.type='button';b.textContent=q||'🎯 Aj koto porlam';b.onclick=async()=>{const to=$('pick').value;if(!to){$('fs').textContent='Age ekjon friend bachun.';return}const text=q||'Aj '+Math.round(S.mins[key(new Date())]||0)+' minute porechi 🎯';await put(o=>({msgs:[...o.msgs,{to,text,at:Date.now()}].slice(-100)}))};$('qk').append(b)});
$('mf').onsubmit=async e=>{
  e.preventDefault();const t=$('mi').value.trim(),to=$('pick').value;
  if(!t||!to||$('ms').disabled)return;
  $('ms').disabled=true;
  if(await put(o=>({msgs:[...o.msgs,{to,text:t,at:Date.now()}].slice(-100)})))$('mi').value='';
  $('ms').disabled=false;
};
function social(db){
  mine=db.collection('people').doc(me);
  presence().catch(()=>{});
  db.collection('people').onSnapshot(s=>{
    people=Object.fromEntries(s.docs.map(d=>[d.id,d.data()]));
    if(!s.metadata.fromCache){if(!loaded){$('nm').value=people[me]?.name||'';$('av').value=people[me]?.av||'';$('fs').textContent='Age username save korun, tarpor friend add korun.'}loaded=true}
    friends();
  },()=>{$('fs').textContent='Friends load holo na.'});
}

function local(){try{Object.assign(S,JSON.parse(localStorage.getItem('desk')))}catch(e){}}
local();render();
// Android-ready offline mode. Cloud friends and hosted AI are intentionally
// not initialized until secure Firebase/backend configuration is supplied.
$('fs').textContent='Offline mode: local study tools ready. Online friends need Firebase setup.';


import { D } from "./neetcode-150-data.js";

const progressStorageKey = 'theprodsde-neetcode150-progress-v1';
const defaultProgressMessage = 'Progress is stored in this browser only.';
const unavailableProgressMessage = 'Browser storage is unavailable. Progress is kept only in this session.';
const invalidProgressMessage = 'Saved progress could not be loaded. It is preserved until you reset it.';
let progressMessage = defaultProgressMessage;
let canPersistProgress = true;
let solved = loadSolvedProgress();
let cur = {kind:'page', id:'home'}, step = 0, frame = 0, playing = null, codeTab = 'opt', menuOpen = false, siteMenuOpen = false;
const collapsedCategories = new Set();
const STEPS = ['Story','Animation','Brute force','Optimised','Pseudo-code','Python code','Quiz'];
const PAGES = [['home','Start here'],['prereq','Concepts & prerequisites'],['bigo','Big-O in one picture'],['tech','All 18 techniques'],['plan','Study plan & cheat sheet']];
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}
function loadSolvedProgress(){
  let saved;
  try{saved=window.localStorage.getItem(progressStorageKey);}catch{canPersistProgress=false;progressMessage=unavailableProgressMessage;return {};}
  if(saved===null)return {};
  let ids;
  try{ids=JSON.parse(saved);}catch{canPersistProgress=false;progressMessage=invalidProgressMessage;return {};}
  if(!Array.isArray(ids)||!ids.every(id=>Number.isInteger(id)&&id>=1&&id<=150)){
    canPersistProgress=false;progressMessage=invalidProgressMessage;return {};
  }
  return ids.reduce((progress,id)=>{progress[id]=1;return progress;},{});
}
function persistSolvedProgress(){
  if(!canPersistProgress)return;
  const ids=Object.keys(solved).map(Number).sort((a,b)=>a-b);
  try{window.localStorage.setItem(progressStorageKey,JSON.stringify(ids));}
  catch{canPersistProgress=false;progressMessage=unavailableProgressMessage;}
}
function resetSolvedProgress(){
  if(!window.confirm('Reset all saved quiz progress?'))return;
  solved={};
  try{window.localStorage.removeItem(progressStorageKey);canPersistProgress=true;progressMessage=defaultProgressMessage;}
  catch{canPersistProgress=false;progressMessage=unavailableProgressMessage;}
  buildNav();
}
function hlPy(src){
  const re=/(#[^\n]*)|("""[\s\S]*?"""|\x27\x27\x27[\s\S]*?\x27\x27\x27|"(?:\\.|[^"\\\n])*"|\x27(?:\\.|[^\x27\\\n])*\x27)|\b(def|class|return|if|elif|else|for|while|in|not|and|or|is|None|True|False|import|from|as|with|try|except|finally|raise|lambda|yield|pass|break|continue|global|nonlocal|del|assert)\b|\b(\d+\.?\d*)\b|\b([A-Za-z_]\w*)(?=\()/g;
  let out='',last=0,m;
  while((m=re.exec(src))){out+=esc(src.slice(last,m.index));
    if(m[1])out+='<span class="cm">'+esc(m[1])+'</span>';else if(m[2])out+='<span class="st">'+esc(m[2])+'</span>';
    else if(m[3])out+='<span class="kw">'+m[3]+'</span>';else if(m[4])out+='<span class="nu">'+m[4]+'</span>';else out+='<span class="fn">'+esc(m[5])+'</span>';
    last=re.lastIndex;}
  return out+esc(src.slice(last));
}
function probsOf(cat){return D.problems.filter(p=>p.category===cat);}
function lessonOf(id){return D.lessons[id]||D.lessons[String(id)];}
function stopPlay(){if(playing){clearInterval(playing);playing=null;}}
function menuButton(){return '<button class="btn menu" type="button" data-menu aria-label="Menu, '+(menuOpen?'close':'open')+' study navigation" aria-expanded="'+menuOpen+'" aria-controls="side">☰ Menu</button>';}
function setMenuOpen(open,returnFocus){
  menuOpen=!!open;
  const sidebar=document.getElementById('side');
  sidebar.classList.toggle('open',menuOpen);
  sidebar.setAttribute('role',menuOpen?'dialog':'complementary');
  const backdrop=document.querySelector('.sidebar-backdrop');
  backdrop.classList.toggle('open',menuOpen);
  if(menuOpen){sidebar.setAttribute('aria-modal','true');document.querySelector('.sidebar-close').focus();}
  else{sidebar.removeAttribute('aria-modal');if(returnFocus){const trigger=document.querySelector('[data-menu]');if(trigger)trigger.focus();}}
  document.querySelectorAll('[data-menu]').forEach(b=>{b.setAttribute('aria-expanded',String(menuOpen));b.setAttribute('aria-label','Menu, '+(menuOpen?'close':'open')+' study navigation');});
}
function setSiteMenuOpen(open,returnFocus){siteMenuOpen=!!open;document.getElementById('site-mobile-menu').classList.toggle('open',siteMenuOpen);const trigger=document.getElementById('site-menu-toggle');trigger.setAttribute('aria-expanded',String(siteMenuOpen));if(!siteMenuOpen&&returnFocus)trigger.focus();}
function go(kind,id,st){const wasMenuOpen=menuOpen;stopPlay();cur={kind:kind,id:id};step=st||0;frame=0;codeTab='opt';render();document.getElementById('main').scrollTop=0;setMenuOpen(false);if(wasMenuOpen){const heading=document.querySelector('#view h2');if(heading){heading.tabIndex=-1;heading.focus();}}}
function buildNav(){
  const qel=document.getElementById('q'); const qv=String((qel&&typeof qel.value==='string')?qel.value:'').toLowerCase();
  let h='';
  if(!qv){h+='<div class="navsec">Course</div>';
    PAGES.forEach(p=>{h+='<button class="navbtn'+(cur.kind==='page'&&cur.id===p[0]?' on':'')+'" data-page="'+p[0]+'"><span class="t">'+esc(p[1])+'</span></button>';});}
  D.categories.forEach((c,ci)=>{
    const ps=probsOf(c).filter(p=>!qv||p.title.toLowerCase().includes(qv)||c.toLowerCase().includes(qv)||String(p.leetcode_number)===qv);
    if(!ps.length)return;
    const groupId='nav-group-'+ci, expanded=!!qv||!collapsedCategories.has(ci);
    const heading='<span class="nav-title">'+String(ci+1).padStart(2,'0')+' · '+esc(c)+'</span><span class="nav-count">'+ps.length+'</span>';
    if(qv)h+='<div class="navsec">'+heading+'</div>';
    else h+='<button type="button" class="navsec nav-toggle" data-cat-toggle="'+ci+'" aria-expanded="'+expanded+'" aria-controls="'+groupId+'">'+heading+'<span class="nav-chevron" aria-hidden="true">'+(expanded?'▾':'▸')+'</span></button>';
    h+='<div class="nav-group" id="'+groupId+'"'+(expanded?'':' hidden')+'>';
    ps.forEach(p=>{h+='<button class="navbtn'+(cur.kind==='prob'&&cur.id===p.id?' on':'')+'" data-prob="'+p.id+'"><span class="num">'+p.id+'</span><span class="dot d-'+p.difficulty+'"></span><span class="t">'+esc(p.title)+'</span>'+(solved[p.id]?'<span class="done">✓</span>':'')+'</button>';});
    h+='</div>';
  });
  const nav=document.getElementById('nav');nav.innerHTML=h;
  nav.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>go('page',b.dataset.page));
  nav.querySelectorAll('[data-prob]').forEach(b=>b.onclick=()=>go('prob',+b.dataset.prob));
  nav.querySelectorAll('[data-cat-toggle]').forEach(b=>b.onclick=()=>{
    const ci=+b.dataset.catToggle, expanded=b.getAttribute('aria-expanded')==='true';
    const group=document.getElementById(b.getAttribute('aria-controls'));
    b.setAttribute('aria-expanded',String(!expanded));
    group.hidden=expanded;
    b.querySelector('.nav-chevron').textContent=expanded?'▸':'▾';
    if(expanded)collapsedCategories.add(ci);else collapsedCategories.delete(ci);
  });
  const n=Object.keys(solved).length;document.getElementById('progbar').style.width=(n/1.5)+'%';document.getElementById('progress').setAttribute('aria-valuenow',String(n));document.getElementById('progress').setAttribute('aria-valuetext',n+' of 150 quizzes solved');document.getElementById('progtxt').textContent=n+' / 150 quizzes solved';document.getElementById('progress-note').textContent=progressMessage;
}
function techChips(list){return (list||[]).map(t=>'<span class="chip tech">'+esc(t)+'</span>').join('');}
function probLinks(cat){return '<div class="tlist">'+probsOf(cat).map(p=>'<button data-prob="'+p.id+'">'+p.id+'. '+esc(p.title)+'</button>').join('')+'</div>';}
function pageHome(){
  return '<div class="hero"><h2>NeetCode 150,<br>explained like you\'re 10</h2><p class="lead">Every problem gets a story and an animation, then the brute-force idea, then the optimised idea and how to think your way there, then pseudo-code, tested Python code for both, and a quiz.</p>'+
  '<div class="stats"><div><div class="v">150</div><div class="k">problems</div></div><div><div class="v">18</div><div class="k">techniques</div></div><div><div class="v">300</div><div class="k">tested Python solutions</div></div></div></div>'+
  '<div class="card"><h3>How each problem works</h3><div class="flow">'+D.howto.map(x=>'<div><b>'+esc(x[0])+'</b><span>'+esc(x[1])+'</span></div>').join('')+'</div></div>'+
  '<div class="card"><h3>How to study</h3><ul class="clean"><li>Read the story and watch the animation, then pause: try to solve it yourself for 15 minutes.</li><li>Open Brute force first. Ask: what work am I repeating?</li><li>Open Optimised and compare its thinking steps with yours.</li><li>Type the code yourself, then take the quiz. Use ← → keys to move between steps.</li></ul></div>'+
  '<div class="pager"><span></span><button class="btn pri" data-page="prereq">Start: concepts & prerequisites →</button></div>';
}
function pagePrereq(){
  return '<div class="crumb">Course</div><h2 class="title">Concepts & prerequisites</h2><p class="lead">Learn these first, roughly in this order. Each tier builds on the one before.</p>'+
  D.prereqs.map(t=>'<div class="card"><h3>'+esc(t.tier)+'</h3><table class="t"><tbody>'+t.items.map(i=>'<tr><td style="width:34%"><b>'+esc(i[0])+'</b></td><td>'+esc(i[1])+'</td></tr>').join('')+'</tbody></table></div>').join('')+
  '<div class="card"><h3>Python toolkit you will use everywhere</h3><table class="t"><tbody>'+D.toolkit.map(i=>'<tr><td style="width:34%"><b>'+esc(i[0])+'</b></td><td><code class="kv" style="display:inline-block;padding:3px 8px">'+esc(i[1])+'</code></td></tr>').join('')+'</tbody></table></div>'+
  '<div class="pager"><button class="btn" data-page="home">← Start</button><button class="btn pri" data-page="bigo">Big-O →</button></div>';
}
function pageBigo(){
  const n=1e5, ops={'O(1)':1,'O(log n)':Math.log2(n),'O(n)':n,'O(n log n)':n*Math.log2(n),'O(n^2)':n*n,'O(2^n)':1e30,'O(n!)':1e40};
  const mx=40;
  return '<div class="crumb">Course</div><h2 class="title">Big-O in one picture</h2><p class="lead">Big-O tells you how the work grows when the input grows. A computer does roughly <b>100 million simple steps per second</b>, so with n = 100,000 anything at O(n²) or worse is too slow. That is why we optimise.</p>'+
  '<div class="card"><h3>Steps needed when n = 100,000 (log scale)</h3><table class="t"><thead><tr><th>Big-O</th><th>Name</th><th>Example</th><th style="width:40%">Steps</th><th>OK up to</th></tr></thead><tbody>'+
  D.bigo.map(b=>{const v=ops[b[0]]||1,lg=Math.max(0,Math.log10(v));return '<tr><td><b style="font-family:var(--mono)">'+esc(b[0])+'</b></td><td>'+esc(b[1])+'</td><td>'+esc(b[2])+'</td><td><div class="bar'+(lg>8.5?' bad':'')+'" style="width:'+Math.max(2,lg/mx*100)+'%"></div><span class="idx">'+(v>=1e20?'way too many':'≈ 10^'+lg.toFixed(1))+'</span></td><td>'+esc(b[3])+'</td></tr>';}).join('')+
  '</tbody></table></div><div class="card"><h3>Space complexity</h3><p>Space is the extra memory you use. A hash map that stores every item is O(n) space. Two pointers use O(1) space. Recursion uses stack space equal to its depth.</p></div>'+
  '<div class="pager"><button class="btn" data-page="prereq">← Prerequisites</button><button class="btn pri" data-page="tech">Techniques →</button></div>';
}
function pageTech(){
  return '<div class="crumb">Course</div><h2 class="title">All 18 techniques</h2><p class="lead">These are the patterns used in the 150 problems. Learn to spot the <b>signals</b>: they tell you which pattern to try.</p>'+
  D.techniques.map((t,i)=>'<div class="card tcard"><h3><span>'+String(i+1).padStart(2,'0')+' · '+esc(t.name)+'</span><span class="chip">'+probsOf(t.name).length+' problems · '+esc(t.complexity)+'</span></h3>'+
  '<p class="story" style="font-size:16px;margin-bottom:10px">'+esc(t.analogy)+'</p><p>'+esc(t.idea)+'</p>'+
  '<div class="grid2"><div><div class="label">When to use it</div><ul class="clean">'+t.signals.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ul></div>'+
  '<div><div class="label">Python template</div><pre class="kv">'+hlPy(t.template)+'</pre></div></div>'+
  '<div class="label">Problems in this deck</div>'+probLinks(t.name)+'</div>').join('')+
  '<div class="pager"><button class="btn" data-page="bigo">← Big-O</button><button class="btn pri" data-prob="1">First problem →</button></div>';
}
function pagePlan(){
  return '<div class="crumb">Course</div><h2 class="title">Study plan & cheat sheet</h2>'+
  '<div class="card"><h3>6-week plan</h3><table class="t"><tbody>'+D.plan.map(p=>'<tr><td style="width:120px"><b>'+esc(p[0])+'</b></td><td>'+esc(p[1])+'</td></tr>').join('')+'</tbody></table></div>'+
  '<div class="card"><h3>Pattern → signal → cost</h3><table class="t"><thead><tr><th>Pattern</th><th>Signal</th><th>Typical cost</th></tr></thead><tbody>'+D.techniques.map(t=>'<tr><td><b>'+esc(t.name)+'</b></td><td>'+esc(t.signals.join(' · '))+'</td><td style="font-family:var(--mono)">'+esc(t.complexity)+'</td></tr>').join('')+'</tbody></table></div>';
}
function animHtml(L){
  const F=L.animation||[]; if(!F.length)return '<p>No animation.</p>';
  const f=F[Math.min(frame,F.length-1)], ptrAt={};
  Object.entries(f.pointers||{}).forEach(([k,v])=>{if(v>=0&&v<f.cells.length)(ptrAt[v]=ptrAt[v]||[]).push(k);});
  const hl=new Set(f.highlight||[]);
  return '<div class="anim"><div class="label">Step '+(frame+1)+' of '+F.length+'</div><div class="cap">'+esc(f.caption)+'</div>'+
  '<div class="cells">'+f.cells.map((c,i)=>'<div class="cellw"><div class="cell'+(hl.has(i)?' hl':'')+'">'+esc(c)+'</div><div class="idx">'+i+'</div><div class="ptr" '+(ptrAt[i]?'':'style="visibility:hidden"')+'>'+esc((ptrAt[i]||['']).join(','))+'</div></div>').join('')+'</div>'+
  (Object.keys(f.aux||{}).length?'<div class="aux">'+Object.entries(f.aux).map(([k,v])=>'<div class="auxb"><div class="label">'+esc(k)+'</div><div class="val">'+esc(v)+'</div></div>').join('')+'</div>':'')+
  '<div class="ctrl"><button class="btn" data-f="-1" '+(frame===0?'disabled':'')+'>◀ Back</button><button class="btn pri" data-play>'+(playing?'❚❚ Pause':'▶ Play')+'</button><button class="btn" data-f="1" '+(frame>=F.length-1?'disabled':'')+'>Next step ▶</button>'+
  '<div class="fdots" aria-label="Animation steps">'+F.map((_,i)=>'<button type="button" class="'+(i===frame?'on':'')+'" data-fi="'+i+'" aria-label="Go to animation step '+(i+1)+' of '+F.length+'"'+(i===frame?' aria-current="step"':'')+'></button>').join('')+'</div></div></div>';
}
function solCard(S,cls){
  return '<div class="card"><h3>'+esc(S.name)+'</h3><p>'+esc(S.explanation)+'</p><div class="label">How to think about it</div><ol class="think">'+(S.thinking_steps||[]).map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol></div>'+
  '<div class="card '+cls+'"><div class="bigo"><div><div class="v">'+esc(S.time)+'</div><div class="k">time</div></div><div><div class="v">'+esc(S.space)+'</div><div class="k">space</div></div></div><p style="margin:10px 0 0">'+esc(S.why)+'</p></div>';
}
function probView(p){
  const L=lessonOf(p.id);
  let h='<div class="crumb">'+String(p.category_index).padStart(2,'0')+' · '+esc(p.category)+' · Problem '+p.id+' of 150</div><h2 class="title">'+esc(p.title)+'</h2>'+
  '<div class="meta"><span class="diff '+p.difficulty+'">'+p.difficulty+'</span><span class="chip">LeetCode #'+p.leetcode_number+'</span>'+(L?techChips(L.techniques):'')+'</div>';
  if(!L) return h+'<div class="card pending">This lesson is still being written. It will appear the next time the deck is generated.</div>'+pager(p);
  h+='<div class="steps">'+STEPS.map((s,i)=>'<button class="step'+(i===step?' on':'')+'" data-step="'+i+'"><b>'+(i+1)+'</b>'+s+'</button>').join('')+'</div>';
  const B=L.brute_force,O=L.optimised;
  if(step===0){h+='<p class="story">'+esc(L.kid_story)+'</p><div class="card"><h3>The real problem</h3><p>'+esc(L.problem_statement)+'</p>'+
    '<div class="grid2"><div><div class="label">Example input</div><div class="kv">'+esc(L.example_input)+'</div></div><div><div class="label">Expected output</div><div class="kv">'+esc(L.example_output)+'</div></div></div><p style="margin-top:12px">'+esc(L.example_explanation)+'</p></div>'+
    '<div class="card"><h3>Know these first</h3><div class="meta" style="margin:0">'+(L.prerequisites||[]).map(x=>'<span class="chip">'+esc(x)+'</span>').join('')+'</div></div>';}
  else if(step===1){h+='<p class="lead">Watch the optimised solution work on the example. Press <b>Next step</b> or <b>Play</b>.</p>'+animHtml(L);}
  else if(step===2){h+='<p class="lead">First idea: the simplest thing that works.</p>'+solCard(B,'slow');}
  else if(step===3){h+='<div class="insight"><b>Aha!</b> '+esc(L.key_insight)+'</div>'+solCard(O,'fast')+
    '<div class="card"><h3>Brute force vs optimised</h3><div class="vs"><div class="bigo slow"><div><div class="v">'+esc(B.time)+'</div><div class="k">brute time · '+esc(B.space)+' space</div></div></div><div class="arrow">→</div><div class="bigo fast"><div><div class="v">'+esc(O.time)+'</div><div class="k">optimised time · '+esc(O.space)+' space</div></div></div></div></div>';}
  else if(step===4){h+='<div class="card"><h3>Pseudo-code (optimised)</h3><ol class="pseudo">'+(L.pseudocode||[]).map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol></div>';}
  else if(step===5){const S=codeTab==='opt'?O:B;h+='<div class="tabs2"><button class="btn'+(codeTab==='opt'?' pri':'')+'" data-tab="opt">Optimised · '+esc(O.time)+'</button><button class="btn'+(codeTab==='brute'?' pri':'')+'" data-tab="brute">Brute force · '+esc(B.time)+'</button></div>'+
    '<div class="codebox"><div class="codehead"><span>'+esc(S.name)+' · Python 3</span><button class="btn" data-copy>Copy</button></div><pre id="codepre">'+hlPy(S.code)+'</pre></div>'+
    '<div class="card"><h3>Tested with</h3><table class="t"><thead><tr><th>Input</th><th>Expected</th></tr></thead><tbody>'+(L.test_cases||[]).map(t=>'<tr><td style="font-family:var(--mono)">'+esc(t.input)+'</td><td style="font-family:var(--mono)">'+esc(t.expected)+'</td></tr>').join('')+'</tbody></table></div>';}
  else {const Q=L.quiz;h+='<div class="card"><h3>'+esc(Q.question)+'</h3>'+Q.options.map((o,i)=>'<button class="opt" data-opt="'+i+'">'+String.fromCharCode(65+i)+'. '+esc(o)+'</button>').join('')+'<div class="fb" id="fb"></div></div>'+
    '<div class="card"><h3>Edge cases to remember</h3><ul class="clean">'+(L.edge_cases||[]).map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></div>';}
  return h+pager(p);
}
function pager(p){
  const prevP=D.problems[p.id-2], nextP=D.problems[p.id];
  const back=step>0&&lessonOf(p.id)?'<button class="btn" data-nav="-1">← '+STEPS[step-1]+'</button>':(prevP?'<button class="btn" data-prob="'+prevP.id+'">← '+esc(prevP.title)+'</button>':'<span></span>');
  const fwd=step<6&&lessonOf(p.id)?'<button class="btn pri" data-nav="1">'+STEPS[step+1]+' →</button>':(nextP?'<button class="btn pri" data-prob="'+nextP.id+'">Next problem: '+esc(nextP.title)+' →</button>':'<button class="btn pri" data-page="plan">Study plan →</button>');
  return '<div class="pager">'+back+fwd+'</div>';
}
function render(){
  const v=document.getElementById('view');
  if(cur.kind==='page'){v.innerHTML=({home:pageHome,prereq:pagePrereq,bigo:pageBigo,tech:pageTech,plan:pagePlan}[cur.id]||pageHome)();}
  else v.innerHTML=probView(D.problems[cur.id-1]);
  v.insertAdjacentHTML('afterbegin',menuButton());
  wire(v);buildNav();
}
function wire(v){
  v.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>go('page',b.dataset.page));
  v.querySelectorAll('[data-prob]').forEach(b=>b.onclick=()=>go('prob',+b.dataset.prob));
  v.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{stopPlay();step=+b.dataset.step;frame=0;render();});
  v.querySelectorAll('[data-nav]').forEach(b=>b.onclick=()=>{stopPlay();step+= +b.dataset.nav;frame=0;render();document.getElementById('main').scrollTop=0;});
  v.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{stopPlay();frame+= +b.dataset.f;render();});
  v.querySelectorAll('[data-fi]').forEach(b=>b.onclick=()=>{stopPlay();frame=+b.dataset.fi;render();});
  v.querySelectorAll('[data-menu]').forEach(b=>b.onclick=()=>setMenuOpen(!menuOpen));
  document.querySelectorAll('[data-close-menu]').forEach(b=>b.onclick=()=>setMenuOpen(false,true));
  const pl=v.querySelector('[data-play]');
  if(pl)pl.onclick=()=>{if(playing){stopPlay();render();return;}const L=lessonOf(cur.id);if(frame>=L.animation.length-1)frame=0;
    playing=setInterval(()=>{if(frame>=L.animation.length-1){stopPlay();}else frame++;render();},1800);render();};
  v.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{codeTab=b.dataset.tab;render();});
  const cp=v.querySelector('[data-copy]');
  if(cp)cp.onclick=()=>{const L=lessonOf(cur.id);const txt=(codeTab==='opt'?L.optimised:L.brute_force).code;
    const done=()=>{cp.textContent='Copied ✓';setTimeout(()=>cp.textContent='Copy',1500);};
    const failed=()=>{cp.textContent='Copy failed';setTimeout(()=>cp.textContent='Copy',1500);};
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).then(done,()=>fallbackCopy(txt,done,failed));else fallbackCopy(txt,done,failed);};
  v.querySelectorAll('[data-opt]').forEach(b=>b.onclick=()=>{const L=lessonOf(cur.id),Q=L.quiz,i=+b.dataset.opt,ok=i===Q.answer_index;
    v.querySelectorAll('[data-opt]').forEach(x=>x.classList.remove('right','wrong'));
    b.classList.add(ok?'right':'wrong');if(ok){v.querySelector('[data-opt="'+Q.answer_index+'"]').classList.add('right');solved[cur.id]=1;persistSolvedProgress();buildNav();}
    document.getElementById('fb').innerHTML=(ok?'<b style="color:var(--easy)">Correct!</b> ':'<b style="color:var(--hard)">Not quite. Try again.</b> ')+(ok?esc(Q.explanation):'');});
}
function fallbackCopy(txt,done,failed){const ta=document.createElement('textarea');ta.value=txt;document.body.appendChild(ta);ta.select();let copied=false;try{copied=document.execCommand('copy');}catch{copied=false;}finally{ta.remove();}if(copied)done();else failed();}
document.getElementById('q').addEventListener('input',buildNav);
document.getElementById('reset-progress').addEventListener('click',resetSolvedProgress);
document.getElementById('footer-year').textContent=new Date().getFullYear();
document.getElementById('site-menu-toggle').addEventListener('click',()=>setSiteMenuOpen(!siteMenuOpen));
document.querySelectorAll('#site-mobile-menu a').forEach(a=>a.addEventListener('click',()=>setSiteMenuOpen(false)));
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&siteMenuOpen){setSiteMenuOpen(false,true);return;}
  if(e.key==='Escape'&&menuOpen){setMenuOpen(false,true);return;}
  if(menuOpen&&e.key==='Tab'){
    const sidebar=document.getElementById('side');
    const controls=Array.from(sidebar.querySelectorAll('button:not([disabled]),input:not([disabled]),a[href]')).filter(el=>el.offsetParent!==null);
    const first=controls[0],last=controls[controls.length-1];
    if(!first){e.preventDefault();return;}
    if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
    else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
    else if(!sidebar.contains(document.activeElement)){e.preventDefault();first.focus();}
    return;
  }
  if(e.target.tagName==='INPUT')return;
  if(cur.kind!=='prob'||!lessonOf(cur.id))return;
  const L=lessonOf(cur.id);
  if(e.key==='ArrowRight'){if(step===1&&frame<L.animation.length-1){frame++;}else if(step<6){step++;frame=0;}else if(cur.id<150){go('prob',cur.id+1);return;}render();}
  if(e.key==='ArrowLeft'){if(step===1&&frame>0){frame--;}else if(step>0){step--;frame=0;}render();}
});
window.matchMedia('(min-width: 821px)').addEventListener('change',e=>{if(e.matches&&menuOpen)setMenuOpen(false);});
render();


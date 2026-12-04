(async()=>{
const $=s=>document.querySelector(s),M=window.MESSAGES,pick=a=>a[Math.floor(Math.random()*a.length)];
const KEY='wordle-offline-v1';
let S={stats:{played:0,wins:0,streak:0,max:0,dist:[0,0,0,0,0,0]},next:1,hard:false,games:{}};
try{Object.assign(S,JSON.parse(localStorage.getItem(KEY))||{})}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const get=async f=>{try{const r=await fetch(f);return r.ok?await r.text():''}catch(e){return''}};
const clean=t=>t.split(/\s+/).map(w=>w.toLowerCase()).filter(w=>/^[a-z]{5}$/.test(w));
const words=[...new Set(clean(await get('words.txt')))].sort();
const valid=new Set([...words,...clean(await get('guesses.txt'))]);
const rng=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const order=words.slice();{const r=rng(20240601);for(let i=order.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[order[i],order[j]]=[order[j],order[i]]}}
let N,target,G,cur='',busy=false;let wcMsg='';
const toast=m=>{const t=$('#toast');t.textContent=m;t.style.display='block';clearTimeout(t.h);t.h=setTimeout(()=>t.style.display='none',1600)};
const score=(g,t)=>{const r=Array(5).fill('x'),c={};for(let i=0;i<5;i++)g[i]===t[i]?r[i]='g':c[t[i]]=(c[t[i]]||0)+1;
for(let i=0;i<5;i++)if(r[i]==='x'&&c[g[i]]>0){r[i]='y';c[g[i]]--}return r};
function hardErr(g){const p=G.rows.at(-1);if(!p)return;const[w,s]=[p[0],p[1]];
for(let i=0;i<5;i++)if(s[i]==='g'&&g[i]!==w[i])return`Letter ${i+1} must be ${w[i].toUpperCase()}`;
for(let i=0;i<5;i++)if(s[i]==='y'&&!g.includes(w[i]))return`Guess must contain ${w[i].toUpperCase()}`}
function load(n){N=Math.max(1,n|0||1);S.next=N;target=order[(N-1)%order.length];
G=S.games[N]||(S.games[N]={rows:[],done:false});cur='';save();render()}
function render(){$('#pn').textContent='#'+N;const b=$('#board');b.innerHTML='';
for(let r=0;r<6;r++){const d=document.createElement('div');d.className='row';
for(let c=0;c<5;c++){const t=document.createElement('div'),R=G.rows[r];t.className='t';
if(R){t.textContent=R[0][c];t.classList.add(R[1][c])}else if(r===G.rows.length&&cur[c]){t.textContent=cur[c];t.classList.add('f')}
d.appendChild(t)}b.appendChild(d)}
const best={};G.rows.forEach(([w,s])=>[...w].forEach((ch,i)=>{const p=best[ch];if(!p||(s[i]==='g')||(s[i]==='y'&&p==='x'))best[ch]=s[i]}));
document.querySelectorAll('.k').forEach(k=>{const v=best[k.dataset.k];k.classList.remove('g','y','x');if(v)k.classList.add(v)});
const hb=$('#hintbar'),hs=(G.hints||[]).slice().sort((x,y)=>x-y);
if(hs.length&&!G.done){hb.classList.add('on');hb.querySelector('span').textContent='Pookie hint: '+hs.map(i=>`letter ${i+1} is ${target[i].toUpperCase()}`).join(' · ')}else hb.classList.remove('on');
$('#hm').textContent='Hard mode: '+(S.hard?'on':'off');
$('#wc').textContent='Word Completer: '+(S.completer?'on':'off');
let nxt=null;if(S.completer&&!G.done&&cur.length>=(M.completerMin||3)&&cur.length<5){nxt=new Set();for(const w of valid)if(w.startsWith(cur))nxt.add(w[cur.length])}
document.querySelectorAll('.k').forEach(k=>{const L=/^[a-z]$/.test(k.dataset.k);k.classList.toggle('dim',!!nxt&&L&&!nxt.has(k.dataset.k));k.classList.toggle('ok',!!nxt&&L&&nxt.has(k.dataset.k))});
if(nxt&&!nxt.size){if(wcMsg!==cur){wcMsg=cur;toast('No guesses start with '+cur.toUpperCase())}}else if(!nxt)wcMsg=''}
function key(k){if(G.done||busy)return;
if(k==='⌫')cur=cur.slice(0,-1);else if(k==='enter'){if(cur.length<5)return shake('Not enough letters');
if(!valid.has(cur))return shake('Not in word list');
const e=S.hard&&hardErr(cur);if(e)return shake(e);
G.rows.push([cur,score(cur,target)]);const win=cur===target;const dly=defs.has(cur)?(M.definitionSeconds||5)*1000:0;if(dly)showDef(cur,defs.get(cur));cur='';
if(win||G.rows.length===6)finish(win,dly);save()}
else if(cur.length<5&&/^[a-z]$/.test(k))cur+=k;render()}
function shake(m){toast(m);const r=$('#board').children[G.rows.length];r.classList.add('sh');setTimeout(()=>r.classList.remove('sh'),300)}
function finish(win,dly){G.done=true;G.win=win;const s=S.stats;s.played++;
if(win){s.wins++;s.streak++;s.max=Math.max(s.max,s.streak);s.dist[G.rows.length-1]++}else s.streak=0;
if(win&&!(G.hints||[]).length){s.cleanWins=(s.cleanWins||0)+1;s.cleanStreak=(s.cleanStreak||0)+1;s.cleanMax=Math.max(s.cleanMax||0,s.cleanStreak)}else s.cleanStreak=0;
G.msg=pick(win?M.win:M.lose);if(win&&s.streak>1&&Math.random()<.5)G.msg=pick(M.streak).replace('{n}',s.streak);
const pn=N;setTimeout(async()=>{if(N!==pn)return;const shown=await gamePrompt(win);setTimeout(()=>{if(N===pn)stats()},shown?(M.bubbleSeconds||4)*1000+300:0)},Math.max(700,dly||0))}
function stats(){const s=S.stats,mx=Math.max(1,...s.dist);
$('#rt').textContent=G.done?G.msg:'Statistics';
$('#ss').innerHTML=[['Played',s.played],['Win %',s.played?Math.round(100*s.wins/s.played):0],['Streak',s.streak],['Best',s.max]].map(([a,b])=>`<div><b>${b}</b>${a}</div>`).join('');
$('#ds').innerHTML=s.dist.map((n,i)=>`<div class="bar">${i+1}<i style="width:${Math.max(8,100*n/mx)}%">${n}</i></div>`).join('');
$('#ss2').innerHTML=[['Hints used',s.hints||0],['No-hint wins',s.cleanWins||0],['No-hint streak',s.cleanStreak||0],['Best no-hint',s.cleanMax||0]].map(([a,b])=>`<div><b>${b}</b>${a}</div>`).join('');
const hu=(G.hints||[]).length;$('#hn').textContent=G.done?(hu?`Hints used on this puzzle: ${hu}`:'No hints used on this puzzle!'):'';
$('#ans').textContent=G.done&&!G.win?'The word was '+target.toUpperCase():'';$('#nx2').style.display=G.done?'':'none';$('#st').classList.add('on')}
// keyboard
['qwertyuiop','asdfghjkl','⏎zxcvbnm⌫'].forEach(row=>{const d=document.createElement('div');d.className='kr';
[...row].forEach(ch=>{const b=document.createElement('button');const k=ch==='⏎'?'enter':ch;b.className='k'+(k.length>1||ch==='⌫'?' w':'');b.dataset.k=k;b.textContent=ch;b.onclick=()=>key(k);d.appendChild(b)});$('#kb').appendChild(d)});
addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey)return;const k=e.key==='Backspace'?'⌫':e.key==='Enter'?'enter':e.key.toLowerCase();if(k==='⌫'||k==='enter'||/^[a-z]$/.test(k))key(k)});
// menus
document.querySelectorAll('.cl').forEach(b=>b.onclick=()=>b.closest('.ov').classList.remove('on'));
$('#bm').onclick=()=>{$('#gn').value=N;$('#menu').classList.add('on')};$('#bs').onclick=stats;
const goto=n=>{document.querySelectorAll('.ov').forEach(o=>o.classList.remove('on'));load(n)};
$('#gb').onclick=()=>goto(+$('#gn').value);$('#nx').onclick=$('#nx2').onclick=()=>goto(N+1);
$('#wc').onclick=()=>{S.completer=!S.completer;save();render()};
$('#hm').onclick=()=>{if(G.rows.length&&!G.done)return toast('Change hard mode before your first guess');S.hard=!S.hard;save();render()};
$('#ex').onclick=async()=>{try{await navigator.clipboard.writeText(JSON.stringify(S));toast('Backup copied. Paste it into Notes.')}catch(e){prompt('Copy this backup:',JSON.stringify(S))}};
$('#im').onclick=()=>{const t=prompt('Paste backup:');if(!t)return;try{S=JSON.parse(t);save();goto(S.next||1);toast('Restored')}catch(e){toast('That backup is not valid')}};
// hint button
{const hi=M.hintCat||'img/win/10.jpg',hb=$('#hint img');hb.src=hi;hb.onerror=()=>{hb.style.display='none'};const hbi=$('#hintbar img');hbi.src=hi;hbi.onerror=()=>{hbi.style.display='none'};
$('#hint').onclick=()=>{$('#menu').classList.remove('on');
if(G.done){showBubble('This puzzle is already finished!',hi);return}
const max=M.maxHints!=null?M.maxHints:2;G.hints=G.hints||[];
if(G.hints.length>=max){showBubble('No more pookie hints. You’ve got this!',hi);return}
const greens=new Set();G.rows.forEach(r=>r[1].forEach((c,i)=>{if(c==='g')greens.add(i)}));
const open=[0,1,2,3,4].filter(i=>!greens.has(i)&&!G.hints.includes(i));
if(!open.length){showBubble('You already have every letter I could reveal!',hi);return}
const i=pick(open);G.hints.push(i);S.stats.hints=(S.stats.hints||0)+1;save();const left=max-G.hints.length;render();
showBubble(`Pookie hint: letter ${i+1} is ${target[i].toUpperCase()} (${left} left)`,hi)}}
// splash
function splash(){const h=new Date().getHours(),part=h<5?'night':h<12?'morning':h<17?'afternoon':h<22?'evening':'night';
let g=pick(M.greetings[part]);if(S.stats.streak>1)g+=' '+pick(M.streak).replace('{n}',S.stats.streak);
$('#gr').textContent=g;$('#jk').textContent=pick(M.jokes);
const p=M.prompts&&M.prompts.length?pick(M.prompts):null;$('#pq').style.display=p?'':'none';
if(p){$('#pqt').textContent=p.q;const o=$('#pqo');o.innerHTML='';
p.options.forEach(op=>{const b=document.createElement('button');b.className='opt';b.innerHTML=`<img src="${op.img}" alt=""><span>${op.label}</span>`;
b.onclick=()=>{$('#pr').textContent=op.reply;o.style.display='none'};o.appendChild(b)})}
$('#pr').textContent='';$('#pqo').style.display='';$('#splash').classList.add('on')}
$('#go').onclick=()=>$('#splash').classList.remove('on');
const lines=async f=>{try{return(await(await fetch(f)).text()).split('\n').map(x=>x.trim()).filter(x=>x&&x[0]!=='#')}catch(e){return[]}};
function showBubble(t,img){$('#dbub').classList.remove('on');const el=$('#bub');clearTimeout(el.h);el.classList.remove('on');void el.offsetWidth;el.textContent='';
if(img){const i=new Image();i.src=img;i.alt='';i.onerror=()=>i.remove();el.appendChild(i)}
const sp=document.createElement('span');sp.textContent=t;el.appendChild(sp);el.classList.add('on');el.h=setTimeout(()=>el.classList.remove('on'),(M.bubbleSeconds||4)*1000)}
function showDef(w,d){const el=$('#dbub'),im=el.querySelector('img');$('#bub').classList.remove('on');clearTimeout(el.h);el.classList.remove('on');void el.offsetWidth;
im.style.display='';im.onerror=()=>{im.style.display='none'};im.src=M.definitionCat||'img/win/8.jpg';
el.querySelector('b').textContent=w.toUpperCase();el.querySelector('span').textContent=d;el.classList.add('on');
el.h=setTimeout(()=>el.classList.remove('on'),(M.definitionSeconds||5)*1000)}
const nicks=()=>Promise.all(['nicknames1.txt','nicknames2.txt'].map(lines));
async function bubble(){const[a,[b,c]]=await Promise.all([lines('greetings.txt'),nicks()]);
const t=[a,b,c].map(l=>l.length?pick(l):'').filter(Boolean).join(' ');if(t)showBubble(t)}
async function gamePrompt(win){const max=M.quickWinMax||3,n=G.rows.length;
const f=!win?'wrong.txt':n<=max?'quick.txt':'win.txt';
const l=await lines(f);if(!l.length)return false;
const[n1,n2]=await nicks();
const t=[pick(l).replace(/\{word\}/g,target.toUpperCase()).replace(/\{n\}/g,n),n1.length?pick(n1):'',n2.length?pick(n2):''].filter(Boolean).join(' ');
const cnt=(win?M.winImages:M.lossImages)||0;
showBubble(t,cnt?`img/${win?'win':'loss'}/${1+Math.floor(Math.random()*cnt)}.jpg`:null);return true}
const defs=new Map();(await lines('definitions.txt')).forEach(l=>{const i=l.indexOf(':');if(i>0)defs.set(l.slice(0,i).trim().toLowerCase(),l.slice(i+1).trim())});
$('#info').textContent=`Build 18 · ${words.length} answers · ${valid.size} valid guesses · ${defs.size} definitions`;
load(S.next||1);
if(M.startupGreeting==='splash')splash();else bubble();
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
})();

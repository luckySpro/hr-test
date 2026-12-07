{
const DATA=window.BIGFIVE_DATA;
const NAMES={E:'外向性',A:'宜人性',C:'尽责性',N:'神经质',S:'情绪稳定性',O:'开放性'};
const DESC={E:['偏好独处或小圈子，安静时更能恢复精力','社交与独处都能适应','喜欢与人相处，精力外放，在人群里更有劲'],
A:['直率，重视自身立场，不轻易让步','合作与坚持立场之间比较平衡','信任他人、乐于合作，容易共情'],
C:['随性灵活，不太拘泥计划','计划性和灵活性兼而有之','有计划、自律、做事可靠'],
N:['情绪平稳，遇事较能沉得住气','情绪起伏处在一般水平','情绪起伏较大，对压力和负面信息更敏感'],
S:['情绪起伏较大，对压力更敏感','情绪起伏处在一般水平','情绪平稳，遇事较能沉得住气'],
O:['务实，偏好熟悉和传统的做法','对新事物有选择地接纳','好奇心强、想象丰富，乐于尝试新东西']};
const FACET={N1:'焦虑',N2:'愤怒',N3:'抑郁',N4:'自我意识',N5:'冲动',N6:'脆弱',E1:'友善',E2:'合群',E3:'果断',E4:'活跃',E5:'寻求刺激',E6:'愉悦',O1:'想象力',O2:'艺术兴趣',O3:'情绪感受',O4:'尝新',O5:'求知',O6:'价值开放',A1:'信任',A2:'道德',A3:'利他',A4:'合作',A5:'谦逊',A6:'同情',C1:'自我效能',C2:'条理',C3:'尽职',C4:'追求成就',C5:'自律',C6:'审慎'};
const SCALE={
 tipi:{min:1,max:7,stem:'我认为自己是……',labels:['强烈不同意','不同意','有点不同意','中立','有点同意','同意','强烈同意'],ends:['不同意','同意'],agg:'mean'},
 cbf:{min:1,max:6,stem:'这句话与我的符合程度',labels:['完全不符合','大部分不符合','有点不符合','有点符合','大部分符合','完全符合'],ends:['不符合','符合'],agg:'sum'},
 ipip:{min:1,max:5,stem:'这句话描述我的贴切程度',labels:['很不贴切','有些不贴切','中立','有些贴切','很贴切'],ends:['不贴切','贴切'],agg:'sum'}};
const UNITS=['N','E','O','A','C'],AX=['E','A','C','N','O'];
const TESTS={tipi:{scale:'tipi',title:'快测',sub:'TIPI · 10 题',items:DATA.tipi},cbf:{scale:'cbf',title:'标准版',sub:'CBF-PI-B · 40 题',items:DATA.cbf}};
for(const u of UNITS)TESTS['ipip-'+u]={scale:'ipip',title:'深度版 · '+NAMES[u],sub:'IPIP-NEO-120 · 24 题',items:DATA.ipip.filter(x=>x[1]===u),unit:u};
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mem={};
const load=id=>{try{const v=localStorage.getItem('b5:'+id);if(v)return JSON.parse(v)}catch(e){}return mem[id]||{a:[],i:0}};
const save=(id,st)=>{mem[id]=st;try{localStorage.setItem('b5:'+id,JSON.stringify(st))}catch(e){}};
const count=id=>load(id).a.filter(v=>v!=null).length;
const done=id=>count(id)===TESTS[id].items.length;
const deepDone=()=>UNITS.filter(u=>done('ipip-'+u));
let view='home',cur=null,timer=null;

/* theme */
const root=document.documentElement;
try{const t=localStorage.getItem('b5:theme');if(t)root.dataset.theme=t;else if(matchMedia('(prefers-color-scheme: dark)').matches)root.dataset.theme='dark'}catch(e){}
$('#tg').onclick=()=>{root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';try{localStorage.setItem('b5:theme',root.dataset.theme)}catch(e){};if(view==='home')renderHome();if(view==='res')renderRes(cur)};

function nav(){const st=id=>done(id)?'✓':count(id)?`${count(id)}/${TESTS[id].items.length}`:'';
 const it=(k,label,dot,em)=>`<button class="nl${view===k||(k==='deep'&&cur?.startsWith?.('ipip')&&view!=='home'&&view!=='about')?' on':''}" data-nav="${k}">${dot?`<i style="background:var(--${dot})"></i>`:''}${label}${em?`<em>${em}</em>`:''}</button>`;
 $('#nav').innerHTML=it('home','总览')+'<h4>测试</h4>'+it('tipi','快测 · 1 分钟','',st('tipi'))+it('cbf','标准版 · 5 分钟','',st('cbf'))+it('deep','深度版 · 5 个单元','',deepDone().length+'/5')+'<h4>其他</h4>'+it('about','关于与说明');}
function show(v){view=v;for(const s of ['home','deep','quiz','res','about'])$('#v-'+s).hidden=s!==v;nav();window.scrollTo(0,0)}

/* profile: best available source, all as 0–1 with N = neuroticism */
function profile(){
 const dd=deepDone();
 if(dd.length===5){const p={};for(const u of UNITS)p[u]=score('ipip-'+u).dims[u].pct;return{p,src:'深度版'}}
 if(done('cbf')){const d=score('cbf').dims,p={};for(const k of AX)p[k]=d[k].pct;return{p,src:'标准版'}}
 if(done('tipi')){const d=score('tipi').dims,p={};for(const k of AX)p[k]=k==='N'?1-d.S.pct:d[k].pct;return{p,src:'快测'}}
 return null}
function radar(p){
 const cx=160,cy=158,R=112,ang=i=>-Math.PI/2+i*2*Math.PI/5,pt=(i,r)=>[cx+r*Math.cos(ang(i)),cy+r*Math.sin(ang(i))];
 const ring=f=>AX.map((_,i)=>pt(i,R*f).map(n=>n.toFixed(1)).join(',')).join(' ');
 let s=`<svg viewBox="0 0 320 316" role="img" aria-label="五维轮廓图">`;
 for(const f of [1,.6,.4,.2])s+=`<polygon points="${ring(f)}" fill="${f===1?'var(--inset)':'none'}" stroke="var(--line)" stroke-width="1"/>`;
 AX.forEach((_,i)=>{const[x,y]=pt(i,R);s+=`<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="var(--line)"/>`});
 if(p){const pts=AX.map((k,i)=>pt(i,R*Math.max(.06,p[k])));
  s+=`<polygon points="${pts.map(q=>q.join(',')).join(' ')}" fill="var(--accent)" fill-opacity=".16" stroke="var(--accent)" stroke-width="2.2" stroke-linejoin="round"/>`;
  pts.forEach((q,i)=>s+=`<circle cx="${q[0]}" cy="${q[1]}" r="5" fill="var(--${AX[i]})" stroke="var(--surface)" stroke-width="2"/>`)}
 else s+=`<polygon points="${ring(.55)}" fill="none" stroke="var(--line-strong)" stroke-dasharray="5 5" stroke-width="1.5"/>`;
 AX.forEach((k,i)=>{const[x,y]=pt(i,R+26);const a=Math.abs(x-cx)<5?'middle':x>cx?'start':'end';
  s+=`<text x="${x}" y="${y+5}" text-anchor="${a}" font-size="14" font-weight="700" fill="var(--${k})" style="font-family:var(--serif)">${NAMES[k]}</text>`;
  if(p)s+=`<text x="${x}" y="${y+22}" text-anchor="${a}" font-size="12" fill="var(--text-3)">${Math.round(p[k]*100)}%</text>`});
 return s+'</svg>'}

function card(id,lv,title,desc,n,min,ids){
 const tot=ids.reduce((a,x)=>a+TESTS[x].items.length,0),got=ids.reduce((a,x)=>a+count(x),0);
 const stx=got===0?'未开始':got===tot?'已完成 · 查看结果':`已答 ${got}/${tot} · 点击继续`;
 return `<button class="tc" data-nav="${id}"><span class="lv">${lv}</span><h3>${title}</h3><p>${desc}</p>
 <div class="stats"><span><b>${n}</b>题</span><span><b>${min}</b>分钟</span></div><div class="pg"><i style="width:${got/tot*100}%"></i></div><span class="st">${stx}</span></button>`}
function renderHome(){
 const pr=profile();
 $('#v-home').innerHTML=`<div class="hero"><div><h1>${pr?'你的五维轮廓':'先花 1 分钟，看看你的五维轮廓'}</h1>
 <p>${pr?`当前图形来自<b>${pr.src}</b>的结果。做更长的版本后，这里会自动换成更精确的那一份。`:'三套量表按长度分开。先做 10 题快测看个大概，有兴趣再做标准版或深度版；深度版拆成 5 个 3 分钟的小单元，可以分几次做完，进度自动保存。'}</p>
 <div class="cta">${pr?`<button class="btn pri" data-res="${pr.src==='快测'?'tipi':pr.src==='标准版'?'cbf':'ipip-all'}">查看详细解读</button><button class="btn" data-nav="${pr.src==='快测'?'cbf':'deep'}">做更精确的版本</button>`:`<button class="btn pri" data-nav="tipi">开始快测</button><button class="btn" data-nav="cbf">直接做标准版</button>`}</div>
 <div class="src">答案只保存在本机，不会上传。</div></div>
 <div class="fig">${radar(pr&&pr.p)}</div></div>
 <div class="tests">${card('tipi','第一步','快测','两个形容词一题，先看大致方向。',10,1,['tipi'])}
 ${card('cbf','第二步','标准版','为中国人编制的简版，五个维度各 8 题，题目交错出现。',40,5,['cbf'])}
 ${card('deep','第三步','深度版','按维度分 5 个单元，每单元 24 题，还能看到 30 个细分侧面。',120,15,UNITS.map(u=>'ipip-'+u))}</div>
 <p class="note">结果以量表分数区间的 40% / 60% 为界粗分“偏低 / 中等 / 偏高”，不是常模百分位，仅供自我了解，不作诊断或招聘依据。</p>`;
 show('home')}
function renderDeep(){const dd=deepDone();
 $('#v-deep').innerHTML=`<div class="head"><div><h2>深度版 · IPIP-NEO-120</h2><p>5 个单元，每个 24 题、约 3 分钟。挑感兴趣的先做，不必一次完成。</p></div>${dd.length?`<button class="btn" data-res="ipip-all">查看汇总（${dd.length}/5）</button>`:''}</div>
 <div class="units">${UNITS.map(u=>{const id='ipip-'+u,n=count(id);return `<button class="un" style="border-top-color:var(--${u})" data-${done(id)?'res':'go'}="${id}"><b>${NAMES[u]}</b><span>${done(id)?'已完成 · 查看结果':n?`已答 ${n}/24 · 继续`:'24 题 · 约 3 分钟'}</span><div class="pg"><i style="width:${n/24*100}%;background:var(--${u})"></i></div></button>`}).join('')}</div>`;
 cur=null;show('deep')}

function start(id){cur=id;const st=load(id),t=TESTS[id].items.length;if(st.i>=t||st.a[st.i]!=null){const g=st.a.findIndex(v=>v==null);st.i=g<0?(st.a.length<t?st.a.length:0):g}save(id,st);renderQ()}
function renderQ(){
 const T=TESTS[cur],S=SCALE[T.scale],st=load(cur),n=T.items.length,i=st.i,it=T.items[i];
 const got=st.a.filter(v=>v!=null).length,pct=got/n,left=Math.max(1,Math.round((n-got)*5/60));
 const cheer=pct>=.75?'最后一小段了，马上出结果':pct>=.5?'已经过半，按第一感觉答就好':pct>=.25?'节奏不错，不用想太久':'凭直觉选，没有对错';
 const k=S.max-S.min+1,mid=(k-1)/2,sz=j=>Math.round(30+Math.abs(j-mid)/mid*18);
 const segs=n<=40?Array.from({length:n},(_,j)=>`<i class="${j===i?'c':st.a[j]!=null?'d':''}"></i>`).join(''):`<i class="d" style="flex:${got}"></i><i style="flex:${n-got}"></i>`;
 $('#v-quiz').innerHTML=`<div class="qtop"><span><b>${esc(T.title)}</b> · ${T.sub}</span><span>${i+1} / ${n} · 约剩 ${left} 分钟</span></div>
 <div class="seg">${segs}</div><div class="cheer">${cheer}</div>
 <div class="qc fade"><small>${S.stem}</small><h2>${esc(it[0])}</h2>
 <div class="scale">${S.labels.map((l,j)=>`<button class="dot${st.a[i]===S.min+j?' on':''}" style="width:${sz(j)}px;height:${sz(j)}px" data-v="${S.min+j}" aria-label="${l}" title="${l}">${j+1}</button>`).join('')}</div>
 <div class="ends"><span>← ${S.ends[0]}</span><span>${S.ends[1]} →</span></div><div class="pick">${st.a[i]!=null?S.labels[st.a[i]-S.min]:''}</div></div>
 <div class="qf"><button class="btn" data-back ${i?'':'disabled'}>上一题</button><button class="btn" data-pause>先存着，稍后继续</button></div>
 <div class="kb">数字键 1–${k} 作答 · ← 上一题</div>`;
 show('quiz')}
function answer(v){
 const T=TESTS[cur],S=SCALE[T.scale],st=load(cur);st.a[st.i]=v;save(cur,st);
 for(const b of document.querySelectorAll('.dot'))b.classList.toggle('on',+b.dataset.v===v);$('.pick').textContent=S.labels[v-S.min];
 const next=T.items.findIndex((_,j)=>j>st.i&&st.a[j]==null),gap=T.items.findIndex((_,j)=>st.a[j]==null);
 clearTimeout(timer);timer=setTimeout(()=>{if(gap<0){st.i=T.items.length;save(cur,st);renderRes(cur)}else{st.i=next>=0?next:gap;save(cur,st);renderQ()}},260)}
function back(){const st=load(cur);if(st.i>0){st.i=Math.min(st.i,TESTS[cur].items.length)-1;save(cur,st);renderQ()}}

function score(id){
 const T=TESTS[id],S=SCALE[T.scale],a=load(id).a,dims={},fac={};
 T.items.forEach((it,j)=>{let v=a[j];if(v==null)return;if(it[2])v=S.max+S.min-v;(dims[it[1]]??=[]).push(v);if(it[3])(fac[it[3]]??=[]).push(v)});
 const agg=arr=>{const s=arr.reduce((x,y)=>x+y,0),m=s/arr.length;return{val:S.agg==='mean'?m:s,pct:(m-S.min)/(S.max-S.min),n:arr.length}};
 const o={},f={};for(const d in dims)o[d]=agg(dims[d]);for(const x in fac)f[x]=agg(fac[x]);return{dims:o,fac:f,S}}
const lvl=p=>p<.4?0:p>.6?2:1,LV=['偏低','中等','偏高'];
function trait(d,r,S,fac){const L=lvl(r.pct);
 const raw=S.agg==='mean'?`均分 ${r.val.toFixed(1)}（1–${S.max}）`:`总分 ${r.val}（${r.n*S.min}–${r.n*S.max}）`;
 const fs=fac?Object.keys(fac).filter(x=>x[0]===d).sort():[];
 return `<div class="tr"><div class="th"><b style="color:var(--${d})">${NAMES[d]}</b><span class="lvb">${LV[L]}</span></div>
 <div class="mt"><i style="width:${Math.max(3,r.pct*100)}%;background:var(--${d})"></i></div><p>${DESC[d][L]}</p><span class="raw">${raw}</span>
 ${fs.length?`<div class="fs">${fs.map(x=>`<div class="f"><span>${FACET[x]}</span><div class="mt"><i style="width:${Math.max(4,fac[x].pct*100)}%;background:var(--${d})"></i></div><em>${fac[x].val}</em></div>`).join('')}</div>`:''}</div>`}
const ORD=['E','A','C','N','S','O'];
function renderRes(id){cur=id;
 const ids=id==='ipip-all'?deepDone().map(u=>'ipip-'+u):[id];let body='',txt=[],p={},has=0;
 for(const x of ids){const r=score(x);for(const d of ORD)if(r.dims[d]){body+=trait(d,r.dims[d],r.S,r.fac);txt.push(`${NAMES[d]}：${LV[lvl(r.dims[d].pct)]}`);
  if(d==='S')p.N=1-r.dims[d].pct;else p[d]=r.dims[d].pct;has++}}
 const full=AX.every(k=>p[k]!=null);
 const title=id==='ipip-all'?'深度版汇总':TESTS[id].title+'结果';
 const tip=id==='tipi'?'想看得更准，可以接着做 40 题的标准版。':id==='cbf'?'想看 30 个细分侧面，可以挑一个深度版单元。':`深度版已完成 ${deepDone().length}/5 个单元${id==='ipip-all'?'':'，可以继续下一个'}。`;
 $('#v-res').innerHTML=`<div class="head"><div><h2>${title}</h2><p>${tip}</p></div></div>
 <div class="rgrid">${full?`<div class="panel"><div class="fig">${radar(p)}</div><p class="note" style="margin-top:8px">图中神经质越高，情绪越容易起伏。竖线标出 40% 与 60% 的分界。</p></div>`:''}
 <div class="panel" style="${full?'':'grid-column:1/-1'}">${body}</div></div>
 <div class="ract"><button class="btn pri" data-nav="${id==='tipi'?'cbf':id==='cbf'?'deep':id.startsWith('ipip')?'deep':'home'}">${id==='tipi'?'继续做标准版':id==='cbf'?'去深度版':'回到深度版'}</button>
 <button class="btn" data-copy>复制结果文字</button>${id!=='ipip-all'?`<button class="btn" data-reset="${id}">重做</button>`:''}<span class="st" id="cp"></span></div>`;
 $('#v-res').dataset.t=title+'\n'+txt.join('\n');show('res')}

document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.id==='tg')return;const d=b.dataset;
 if(d.nav){const k=d.nav;if(k==='home')renderHome();else if(k==='deep')renderDeep();else if(k==='about'){cur=null;show('about')}else{done(k)?renderRes(k):start(k)}}
 else if(d.go)start(d.go);else if(d.res)renderRes(d.res);else if(d.reset){save(d.reset,{a:[],i:0});start(d.reset)}
 else if(d.v)answer(+d.v);else if('back' in d)back();else if('pause' in d)cur?.startsWith('ipip')?renderDeep():renderHome();
 else if('copy' in d){const ok=()=>$('#cp').textContent='已复制';try{navigator.clipboard.writeText($('#v-res').dataset.t).then(ok,()=>$('#cp').textContent='复制失败')}catch(x){$('#cp').textContent='复制失败'}}});
document.addEventListener('keydown',e=>{if(view!=='quiz')return;const S=SCALE[TESTS[cur].scale],n=+e.key;
 if(n>=1&&n<=S.max-S.min+1)answer(S.min+n-1);else if(e.key==='ArrowLeft')back()});
renderHome();
}

/* ---- 桌面客户端：版本检查与强制升级（浏览器里打开时这一段不生效） ---- */
{
const T=window.__TAURI__;
const $=s=>document.querySelector(s);
const RELEASES_URL='https://github.com/luckySpro/hr-test/releases/latest';
let status=null,installing=false;
const dlg=$('#upd');
const required=()=>status&&status.state==='required';
function seen(v){try{return localStorage.getItem('b5:upd-seen')===v}catch(e){return false}}
function markSeen(v){try{localStorage.setItem('b5:upd-seen',v)}catch(e){}}
function open(){
 const s=status;
 $('#upd-title').textContent=required()?`需要升级到 ${s.version}`:`有新版本 ${s.version}`;
 $('#upd-lead').textContent=required()?`当前版本 ${s.current} 已停止支持，升级后才能继续使用。你的答题记录会保留。`:`当前版本 ${s.current}。升级很快，答题记录会保留。`;
 const n=(s.notes||'').trim();$('#upd-notes').hidden=!n;$('#upd-notes').textContent=n;
 $('#upd-later').hidden=required();$('#upd-err').hidden=true;$('#upd-prog').hidden=true;
 $('#upd-go').hidden=!T;dlg.hidden=false;$('#upd-go').focus();
}
function close(){if(required()||installing)return;dlg.hidden=true;if(status?.version)markSeen(status.version)}
function describe(s){
 if(!s)return'';
 if(s.state==='up_to_date')return`已是最新版本（${s.current}）。`;
 if(s.state==='optional')return`有新版本 ${s.version} 可以升级。`;
 if(s.state==='required')return`需要升级到 ${s.version}。`;
 return'暂时无法检查更新，请稍后再试。';
}
async function check(manual){
 if(!T)return;
 try{status=await T.core.invoke('check_update')}catch(e){status={state:'unknown',reason:String(e)}}
 $('#upd-msg').textContent=describe(status);
 if(status.state==='required'||(status.state==='optional'&&(manual||!seen(status.version))))open();
}
async function install(){
 if(installing)return;installing=true;$('#upd-go').disabled=true;$('#upd-later').disabled=true;
 $('#upd-err').hidden=true;$('#upd-prog').hidden=false;$('#upd-ptext').textContent='正在连接下载服务器…';$('#upd-bar').style.width='0%';
 const ch=new T.core.Channel();
 ch.onmessage=p=>{if(p.installing){$('#upd-bar').style.width='100%';$('#upd-ptext').textContent='正在安装，完成后会自动重启…';return}
  const r=p.total?Math.min(1,p.received/p.total):0;$('#upd-bar').style.width=(r*100)+'%';
  $('#upd-ptext').textContent=p.total?`正在下载 ${Math.round(r*100)}%`:`已下载 ${(p.received/1048576).toFixed(1)} MB`};
 try{await T.core.invoke('install_update',{onProgress:ch})}
 catch(e){installing=false;$('#upd-go').disabled=false;$('#upd-later').disabled=false;$('#upd-prog').hidden=true;
  $('#upd-err').hidden=false;$('#upd-err').textContent='升级没有完成：'+(e&&e.message?e.message:String(e))+'。可以重试，或前往下载页面手动安装。'}
}
$('#upd-go').onclick=install;$('#upd-later').onclick=close;
$('#upd-page').onclick=()=>{if(T)T.core.invoke('open_releases').catch(()=>{});else window.open(RELEASES_URL)};
$('#upd-check').onclick=()=>{$('#upd-msg').textContent='正在检查…';check(true)};
dlg.addEventListener('click',e=>{if(e.target===dlg)close()});
// 弹窗打开时，键盘只作用于弹窗：答题快捷键和 Esc 都不会绕过强制升级
window.addEventListener('keydown',e=>{if(dlg.hidden)return;if(e.key==='Escape')close();if(!dlg.contains(e.target)||e.key==='Escape'){e.stopImmediatePropagation();if(e.key!=='Tab')e.preventDefault()}},true);
if(T){
 T.core.invoke('app_info').then(i=>{$('#cur-ver').textContent=i.version;$('#ver').textContent=`v${i.version} · M&J Group`}).catch(()=>{});
 setTimeout(()=>check(false),3000);setInterval(()=>check(false),6*3600*1000);
}else{$('#upd-panel').hidden=true}
}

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
let view='home',cur=null,timer=null,cd=null;
const JOURNEY=['tipi','cbf',...UNITS.map(u=>'ipip-'+u)];
const SEG_NAME=id=>id==='tipi'?'快测':id==='cbf'?'标准版':'深度版 · '+NAMES[TESTS[id].unit];
const nextSeg=()=>JOURNEY.find(id=>!done(id));
const minsLeft=()=>Math.max(1,Math.round(JOURNEY.reduce((a,id)=>a+(TESTS[id].items.length-count(id)),0)*7/60));
const segMin=id=>Math.max(1,Math.round((TESTS[id].items.length-count(id))*7/60));
/* 全程路线：快测 · 标准版 · 深度版 5 个单元 */
function path(active){
 const dot=id=>{const c=id===active?'c':done(id)?'d':count(id)?'p':'';const u=TESTS[id].unit;
  return `<button class="pdot ${c}" ${u&&done(id)?`style="background:var(--${u});border-color:var(--${u})"`:''} data-${done(id)?'res':'go'}="${id}" title="${SEG_NAME(id)}" aria-label="${SEG_NAME(id)}${done(id)?'（已完成）':''}"></button>`};
 const grp=(label,ids)=>`<div class="pgp"><span>${label}</span><div class="pds">${ids.map(dot).join('')}</div></div>`;
 return `<div class="path">${grp('快测',['tipi'])}<i class="pline"></i>${grp('标准版',['cbf'])}<i class="pline"></i>${grp('深度版',UNITS.map(u=>'ipip-'+u))}</div>`}
function stopCountdown(){if(cd){clearInterval(cd);cd=null}const c=$('#cdt');if(c)c.textContent=''}

/* theme */
const root=document.documentElement;
try{const t=localStorage.getItem('b5:theme');if(t)root.dataset.theme=t;else if(matchMedia('(prefers-color-scheme: dark)').matches)root.dataset.theme='dark'}catch(e){}
$('#tg').onclick=()=>{root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';try{localStorage.setItem('b5:theme',root.dataset.theme)}catch(e){};if(view==='home')renderHome();if(view==='res')renderRes(cur)};

function nav(){const st=id=>done(id)?'✓':count(id)?`${count(id)}/${TESTS[id].items.length}`:'';
 const it=(k,label,dot,em)=>`<button class="nl${view===k||(k==='deep'&&cur?.startsWith?.('ipip')&&view!=='home'&&view!=='about')?' on':''}" data-nav="${k}">${dot?`<i style="background:var(--${dot})"></i>`:''}${label}${em?`<em>${em}</em>`:''}</button>`;
 $('#nav').innerHTML=it('home','总览')+'<h4>测试</h4>'+it('tipi','快测 · 1 分钟','',st('tipi'))+it('cbf','标准版 · 5 分钟','',st('cbf'))+it('deep','深度版 · 5 个单元','',deepDone().length+'/5')+'<h4>其他</h4>'+it('about','关于与说明');}
function show(v){stopCountdown();view=v;Sound.view(v);for(const s of ['home','deep','quiz','res','about'])$('#v-'+s).hidden=s!==v;nav();window.scrollTo(0,0)}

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
 <p>${pr?`当前图形来自<b>${pr.src}</b>的结果。继续往下做，这里会自动换成更精确的那一份。`:'全程分 7 小段，从 1 分钟快测开始，一段接一段往下做；每段结束马上看到这一段的结果，想停随时停，进度自动保存。'}</p>
 ${path(null)}
 <div class="cta">${(()=>{const n=nextSeg(),started=JOURNEY.some(id=>count(id));
  if(!n)return `<button class="btn pri" data-res="ipip-all">查看完整结果</button>`;
  return `<button class="btn pri big" data-go="${n}">${started?'继续测试':'开始测试'}<small>${started?'下一段：'+SEG_NAME(n)+' · ':''}全程还剩约 ${minsLeft()} 分钟</small></button>${pr?`<button class="btn" data-res="${pr.src==='快测'?'tipi':pr.src==='标准版'?'cbf':'ipip-all'}">查看当前结果</button>`:''}`})()}</div>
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
 const got=st.a.filter(v=>v!=null).length,pct=got/n,left=Math.max(1,Math.round((n-got)*7/60));
 const cheer=pct>=.75?'最后一小段了，马上出结果':pct>=.5?'已经过半，按第一感觉答就好':pct>=.25?'节奏不错，不用想太久':'凭直觉选，没有对错';
 const k=S.max-S.min+1,mid=(k-1)/2,sz=j=>Math.round(30+Math.abs(j-mid)/mid*18);
 const segs=n<=40?Array.from({length:n},(_,j)=>`<i class="${j===i?'c':st.a[j]!=null?'d':''}"></i>`).join(''):`<i class="d" style="flex:${got}"></i><i style="flex:${n-got}"></i>`;
 $('#v-quiz').innerHTML=`${path(cur)}<div class="qtop"><span><b>${esc(T.title)}</b> · ${T.sub}</span><span>${i+1} / ${n} · 约剩 ${left} 分钟</span></div>
 <div class="seg">${segs}</div><div class="cheer">${cheer}</div>
 <div class="qc fade"><small>${S.stem}</small><h2>${esc(it[0])}</h2>
 <div class="scale">${S.labels.map((l,j)=>`<button class="dot${st.a[i]===S.min+j?' on':''}" style="width:${sz(j)}px;height:${sz(j)}px" data-v="${S.min+j}" aria-label="${l}" title="${l}">${j+1}</button>`).join('')}</div>
 <div class="ends"><span>← ${S.ends[0]}</span><span>${S.ends[1]} →</span></div><div class="pick">${st.a[i]!=null?S.labels[st.a[i]-S.min]:''}</div></div>
 <div class="qf"><button class="btn" data-back ${i?'':'disabled'}>上一题</button><button class="btn" data-pause>先存着，休息一下</button></div>
 <div class="kb">数字键 1–${k} 作答 · ← 上一题</div>`;
 show('quiz')}
function answer(v){
 const T=TESTS[cur],S=SCALE[T.scale],st=load(cur);st.a[st.i]=v;save(cur,st);Sound.tick((v-S.min)/(S.max-S.min));
 for(const b of document.querySelectorAll('.dot'))b.classList.toggle('on',+b.dataset.v===v);$('.pick').textContent=S.labels[v-S.min];
 const next=T.items.findIndex((_,j)=>j>st.i&&st.a[j]==null),gap=T.items.findIndex((_,j)=>st.a[j]==null);
 clearTimeout(timer);timer=setTimeout(()=>{if(gap<0){st.i=T.items.length;save(cur,st);const all=!nextSeg();Sound.done(all);renderRes(all?'ipip-all':cur,{justDone:cur,final:all})}else{st.i=next>=0?next:gap;save(cur,st);renderQ()}},260)}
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

/* ---- 综合解读：元特质（Digman 1997；DeYoung 2006）、类型轮廓（RUO：适应型/过度控制型/控制不足型）、
   维度两两组合的风格（Costa & McCrae 的“风格”思路，文字为本应用自撰）、特质与生活结果的稳定关联（Soto 2019, 2021） ---- */
const LVL=x=>x>.6?'H':x<.4?'L':'M';
const PAIRS=[
 ['N','E','情绪基调',{HH:'情绪起伏较大，开心和烦恼都来得快，容易被周围气氛带动。',HL:'情绪偏沉、容易担忧，独处时容易反复思量，值得主动安排让自己愉快的事。',LH:'心情通常明朗乐观，压力下也能保持兴致，容易感染身边的人。',LL:'情绪平稳而安静，不大起大落，满足感多来自平静规律的生活。'}],
 ['N','O','面对变化',{HH:'感受细腻、想象丰富，容易把担心放大，也善于从经历中领悟。',HL:'遇到不确定时倾向回到熟悉做法求稳，突如其来的变化会带来较大压力。',LH:'对新情况好奇而从容，常能把变化当成机会。',LL:'遇事冷静务实，不爱多想，按惯例把问题解决。'}],
 ['N','A','冲突处理',{HH:'不愿与人起冲突，容易把不满压在心里，事后反复琢磨。',HL:'被冒犯时反应较快较强，话可能说得直接，事后容易后悔。',LH:'冲突中也能心平气和，常是缓和气氛的那个人。',LL:'不容易被激怒，该坚持时会冷静地守住立场。'}],
 ['N','C','自我管理',{HH:'对自己要求高、做事认真，但容易紧张、追求完美，需要给自己留余地。',HL:'情绪和一时冲动容易打断计划，借助外部提醒和小步目标会更顺。',LH:'自律且沉得住气，压力下仍能按计划推进。',LL:'心态放松、随遇而安，不太为截止日期焦虑，但要留意拖延。'}],
 ['E','O','兴趣取向',{HH:'喜欢新鲜体验，也喜欢拉上别人一起尝试，兴趣广泛。',HL:'偏爱热闹、实在的活动，如聚会、运动、团队项目。',LH:'兴趣偏向独自探索：阅读、思考、艺术或研究。',LL:'偏爱熟悉、安静的爱好，在固定的小圈子里最自在。'}],
 ['E','A','人际风格',{HH:'热情友善，乐于结交和帮助他人，容易受欢迎。',HL:'主动、有主见，喜欢主导局面，善于竞争和争取。',LH:'温和低调，体贴而不张扬，更喜欢一对一的深交。',LL:'独立、慎于交往，不轻易表态，重视个人空间。'}],
 ['E','C','做事节奏',{HH:'精力充沛又有条理，善于带动大家把事情推进到底。',HL:'热情高、点子多，开头很快，需要留意坚持到最后。',LH:'安静踏实，按部就班地把事情做好。',LL:'节奏舒缓，偏好低强度、灵活的安排。'}],
 ['O','A','观念态度',{HH:'开放包容，愿意理解不同观点，也照顾他人感受。',HL:'独立思考、敢于质疑，乐于辩论，不轻易随大流。',LH:'尊重传统与规则，重视和谐与人情。',LL:'立场坚定、讲求实际，对不同观点较少让步。'}],
 ['O','C','学习方式',{HH:'既好奇又有方法，适合系统、深入的学习与研究。',HL:'灵感多、兴趣跳跃，适合探索式、项目式的学习。',LH:'偏好明确实用的知识，按步骤练习效果最好。',LL:'在实践中边做边学最有效，目标宜短而具体。'}],
 ['A','C','品格风格',{HH:'可靠又体贴，是别人信得过、靠得住的伙伴。',HL:'好相处、乐于帮忙，但答应的事可能需要提醒才能落实。',LH:'认真讲原则，对人对事要求都高，有时显得严格。',LL:'随性独立，不太受规则和他人期待的约束。'}]];
const GOOD={E:{H:'社交主动、积极情绪多；研究中外向性与幸福感、社会地位的关联较稳定。',L:'专注、善于倾听，适合需要独立深入的工作。'},
 A:{H:'信任与合作意识强，是团队里的润滑剂；研究中宜人性与志愿服务等亲社会行为相关。',L:'直率、敢于坚持，在谈判和争取资源时不易吃亏。'},
 C:{H:'自律可靠；在大量研究中，尽责性与工作表现、健康行为的关联最为稳定。',L:'灵活，能适应临时变化，不被条条框框束缚。'},
 N:{H:'对风险和细节敏感，体察他人情绪的能力往往更强。',L:'抗压、情绪稳定，在紧张局面中容易成为“定海神针”。'},
 O:{H:'好奇、有创造力，乐于接受新观点；开放性与兴趣和职业取向的关联较明显。',L:'务实专注，执行稳定，不容易被新奇事物分散精力。'}};
const WATCH={E:{H:'精力容易被社交分散，安静专注的时间需要刻意留出来。',L:'主动拓展人脉、在人前表达自己的需要，可能需要多一点练习。'},
 A:{H:'不太会拒绝别人，记得把自己的需要也放进考虑。',L:'表达方式可能让人感到强硬，重要场合可以多一句缓冲。'},
 C:{H:'容易追求完美、难以放松，适当降低标准反而更持久。',L:'计划落实和拖延是主要挑战，清单、截止提醒和同伴监督会有帮助。'},
 N:{H:'压力下情绪负担较重；研究中神经质与较多负面情绪相关，值得关注睡眠、运动和可倾诉的对象。',L:'可能低估风险，或察觉不到别人正在紧张。'},
 O:{H:'兴趣多易分散，重复性的工作可能较难坚持。',L:'面对新方法时，给自己一次“先试试”的机会。'}};
const MS={H:'沉稳可靠',M:'稳中有变',L:'感受敏锐、随性'},MP={H:'乐于探索',M:'张弛有度',L:'专注熟悉领域'};
function synthesis(p,fac){
 const S=(p.A+p.C+(1-p.N))/3,P=(p.E+p.O)/2,ls=LVL(S),lp=LVL(P);
 const head=`${MS[ls]} · ${MP[lp]}`;
 const sTxt={H:'情绪稳定、待人友善、做事有条理这三方面整体偏高，属于研究中所说的“稳定性”较强：目标感清楚，较少被冲动和情绪打乱。',M:'“稳定性”（情绪稳定、友善、条理三者合起来）处在中间，大多数时候能保持节奏，偶尔会被情绪或琐事打乱。',L:'“稳定性”（情绪稳定、友善、条理三者合起来）偏低，感受更直接，行事更随性，也更容易被压力和冲动牵动。'}[ls];
 const pTxt={H:'外向和开放两方面偏高，即“可塑性”较强：主动接触新的人和事，愿意探索与改变。',M:'“可塑性”（外向与开放合起来）处在中间，对新的人和事既不排斥，也不刻意追求。',L:'“可塑性”（外向与开放合起来）偏低，更喜欢熟悉的环境和方式，探索欲较克制。'}[lp];
 let type='';
 if(p.N<.4&&p.E>=.5&&p.A>=.5&&p.C>=.5&&p.O>=.45)type='整体轮廓接近研究中反复出现的“适应型”（resilient）：情绪稳定，其他四个维度均不低，通常意味着较好的社会适应和抗压能力。';
 else if(p.N>.6&&p.E<.4)type='整体轮廓接近“过度控制型”（overcontrolled）：内敛、情绪敏感、倾向克制自己。这类人往往认真体贴，但也更容易独自消化压力。';
 else if(p.N>.5&&p.A<.4&&p.C<.4)type='整体轮廓接近“控制不足型”（undercontrolled）：随性直接、不爱受约束，行动快，冲动时也需要更多自我提醒。';
 const ext=k=>Math.abs(p[k]-.5);
 const pairs=PAIRS.filter(([a,b])=>LVL(p[a])!=='M'&&LVL(p[b])!=='M').sort((x,y)=>ext(y[0])+ext(y[1])-ext(x[0])-ext(x[1])).slice(0,4);
 const tr=AX.filter(k=>LVL(p[k])!=='M').sort((a,b)=>ext(b)-ext(a));
 const goods=tr.slice(0,3).map(k=>[k,GOOD[k][LVL(p[k])]]),watch=tr.slice(0,3).map(k=>[k,WATCH[k][LVL(p[k])]]);
 const lvTag=k=>`${NAMES[k]}${LVL(p[k])==='H'?'偏高':'偏低'}`;
 let facTxt='';
 if(fac){const fs=Object.keys(fac).map(k=>[k,fac[k].pct]).sort((a,b)=>b[1]-a[1]);
  const top=fs.slice(0,3),low=fs.slice(-3).reverse();
  facTxt=`30 个细分侧面里，得分最高的是${top.map(([k])=>`${FACET[k]}（${NAMES[k[0]]}）`).join('、')}；得分最低的是${low.map(([k])=>`${FACET[k]}（${NAMES[k[0]]}）`).join('、')}。同一个维度内部也可能有高有低，侧面比总分更能说明具体表现。`}
 const html=`<div class="syn panel"><span class="nk">综合解读</span><h3>${head}</h3>
 <p>${sTxt}${pTxt}</p>${type?`<p>${type}</p>`:''}
 ${pairs.length?`<h4>组合特点</h4><div class="pairs">${pairs.map(([a,b,t,d])=>`<div class="pair"><b>${t}</b><span>${lvTag(a)} × ${lvTag(b)}</span><p>${d[LVL(p[a])+LVL(p[b])]}</p></div>`).join('')}</div>`:`<p>五个维度都处在中间区域，没有特别突出的组合；这意味着在不同场合里都比较能灵活切换。</p>`}
 ${goods.length?`<div class="gw"><div><h4>可以发挥的</h4><ul>${goods.map(([k,t])=>`<li><b>${lvTag(k)}</b>：${t}</li>`).join('')}</ul></div><div><h4>可以留意的</h4><ul>${watch.map(([k,t])=>`<li><b>${lvTag(k)}</b>：${t}</li>`).join('')}</ul></div></div>`:''}
 ${facTxt?`<p>${facTxt}</p>`:''}
 <p class="fine">解读依据：大五人格的两个高阶因子“稳定性 / 可塑性”（Digman 1997；DeYoung 2006）、跨文化重复出现的适应型 / 过度控制型 / 控制不足型轮廓、按维度两两组合解读的“风格”思路（Costa &amp; McCrae），以及经大样本重复验证的特质与生活结果关联（Soto 2019, 2021）。描述的是倾向而非定论，人格在不同情境和人生阶段也会变化。</p></div>`;
 const text=[`综合解读：${head}`,sTxt+pTxt,type,...pairs.map(([a,b,t,d])=>`${t}（${lvTag(a)}×${lvTag(b)}）：${d[LVL(p[a])+LVL(p[b])]}`),...goods.map(([k,t])=>`可以发挥：${t}`),...watch.map(([k,t])=>`可以留意：${t}`),facTxt].filter(Boolean);
 return{html,text}}

const ORD=['E','A','C','N','S','O'];
function renderRes(id,opt={}){cur=id;
 const ids=id==='ipip-all'?deepDone().map(u=>'ipip-'+u):[id];let body='',txt=[],p={},has=0,allFac={};
 for(const x of ids){const r=score(x);Object.assign(allFac,r.fac);for(const d of ORD)if(r.dims[d]){body+=trait(d,r.dims[d],r.S,r.fac);txt.push(`${NAMES[d]}：${LV[lvl(r.dims[d].pct)]}`);
  if(d==='S')p.N=1-r.dims[d].pct;else p[d]=r.dims[d].pct;has++}}
 const full=AX.every(k=>p[k]!=null);
 const syn=full?synthesis(p,id==='ipip-all'&&Object.keys(allFac).length===30?allFac:null):null;
 const title=id==='ipip-all'?'深度版汇总':TESTS[id].title+'结果';
 const n=nextSeg(),k=JOURNEY.filter(done).length;
 const tip=opt.final?'7 段全部完成。下面是深度版五个维度的完整结果和 30 个细分侧面。':n?`全程已完成 ${k}/7 段。`:'全部 7 段已完成。';
 const intro=n=>n==='cbf'?'40 题，每个维度 8 题，比快测更稳定':n==='ipip-N'?'深度版共 5 个单元，每个 24 题，还能看到细分侧面':'24 题，约 3 分钟';
 const banner=opt.justDone&&n?`<div class="next"><div><span class="nk">第 ${k} 段完成</span><h3>下一段：${SEG_NAME(n)}</h3><p>${intro(n)} · 约 ${segMin(n)} 分钟</p></div>
  <div class="nact"><button class="btn pri big" data-go="${n}" id="go-next">继续<small id="cdt"></small></button><button class="btn" data-pause>先休息一下</button></div></div>`:'';
 $('#v-res').innerHTML=`${path(null)}${banner}<div class="head"><div><h2>${opt.final?'全部完成 · 你的五维结果':title}</h2><p>${tip}</p></div></div>
 ${syn?syn.html:''}<div class="rgrid">${full?`<div class="panel"><div class="fig">${radar(p)}</div><p class="note" style="margin-top:8px">图中神经质越高，情绪越容易起伏。竖线标出 40% 与 60% 的分界。</p></div>`:''}
 <div class="panel" style="${full?'':'grid-column:1/-1'}">${body}</div></div>
 <div class="ract">${n?`<button class="btn pri" data-go="${n}">继续下一段：${SEG_NAME(n)}</button>`:`<button class="btn pri" data-nav="home">回到总览</button>`}
 <button class="btn" data-copy>复制结果文字</button>${id!=='ipip-all'?`<button class="btn" data-reset="${id}">重做</button>`:''}<span class="st" id="cp"></span></div>`;
 $('#v-res').dataset.t=title+'\n'+txt.join('\n')+(syn?'\n\n'+syn.text.join('\n'):'');show('res');
 if(banner){let s=8;const c=$('#cdt');c.textContent=` · ${s} 秒后自动开始`;
  cd=setInterval(()=>{s--;if(s<=0){stopCountdown();start(n)}else c.textContent=` · ${s} 秒后自动开始`},1000)}}

document.addEventListener('pointerdown',e=>{if(cd&&!e.target.closest('#go-next'))stopCountdown()},true);
document.addEventListener('wheel',()=>{if(cd)stopCountdown()},{passive:true});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.id==='tg'||b.id==='snd')return;const d=b.dataset;
 if(d.nav){const k=d.nav;if(k==='home')renderHome();else if(k==='deep')renderDeep();else if(k==='about'){cur=null;show('about')}else{done(k)?renderRes(k):start(k)}}
 else if(d.go)start(d.go);else if(d.res)renderRes(d.res);else if(d.reset){save(d.reset,{a:[],i:0});start(d.reset)}
 else if(d.v)answer(+d.v);else if('back' in d)back();else if('pause' in d)renderHome();
 else if('copy' in d){const ok=()=>$('#cp').textContent='已复制';try{navigator.clipboard.writeText($('#v-res').dataset.t).then(ok,()=>$('#cp').textContent='复制失败')}catch(x){$('#cp').textContent='复制失败'}}});
document.addEventListener('keydown',e=>{if(cd&&e.key!=='Enter')stopCountdown();if(view!=='quiz')return;const S=SCALE[TESTS[cur].scale],n=+e.key;
 if(n>=1&&n<=S.max-S.min+1)answer(S.min+n-1);else if(e.key==='ArrowLeft')back()});
/* ---- 声音：Web Audio 现场合成，不带音频文件。五声音阶（宫商角徵羽）的轻快小旋律 + 答题与完成提示音 ---- */
const Sound=(()=>{
 let ctx=null,master=null,music=null,fx=null,on=true,sched=null,next=0,step=0,motif=[],bar=0,vis='home';
 try{on=localStorage.getItem('b5:sound')!=='off'}catch(e){}
 const PENTA=[0,2,4,7,9],BPM=104,EIGHTH=60/BPM/2,PROG=[0,4,3,2];
 const hz=(deg,oct=0)=>{const o=Math.floor(deg/5),d=deg-o*5;return 261.63*2**((PENTA[d]+12*(o+oct))/12)};
 function init(){
  if(ctx)return true;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;
  try{ctx=new AC()}catch(e){return false}
  master=ctx.createGain();master.gain.value=on?1:0;master.connect(ctx.destination);
  const delay=ctx.createDelay(1),fb=ctx.createGain(),wet=ctx.createGain(),lp=ctx.createBiquadFilter();
  delay.delayTime.value=EIGHTH*3;fb.gain.value=.3;wet.gain.value=.22;lp.type='lowpass';lp.frequency.value=2600;
  delay.connect(lp);lp.connect(fb);fb.connect(delay);lp.connect(wet);wet.connect(master);
  music=ctx.createGain();music.gain.value=0;music.connect(master);music.connect(delay);
  fx=ctx.createGain();fx.gain.value=.9;fx.connect(master);fx.connect(delay);
  return true}
 function note(freq,t,dur,vol,dest,type){
  const o=ctx.createOscillator(),g=ctx.createGain();o.type=type||'triangle';o.frequency.value=freq;
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g);g.connect(dest);o.start(t);o.stop(t+dur+.05)}
 function mallet(freq,t,vol,dest){note(freq,t,.55,vol,dest,'triangle');note(freq*4,t,.12,vol*.25,dest,'sine')}
 function newMotif(){let d=7;motif=Array.from({length:16},(_,i)=>{if(i%2&&Math.random()<.45)return null;d=Math.min(12,Math.max(4,d+[-2,-1,-1,0,1,1,2][Math.floor(Math.random()*7)]));return d})}
 function tick(){
  while(next<ctx.currentTime+.25){
   const s=step%32,b=Math.floor(step/8)%4;
   if(s===0){bar++;if(!motif.length||bar%2===0)newMotif()}
   if(step%8===0){const r=PROG[b];note(hz(r,-1),next,1.9,.07,music,'sine');note(hz(r+2,-1),next+EIGHTH*4,1.2,.035,music,'sine')}
   const m=motif[s%16];if(m!=null)mallet(hz(m+(s>=16&&s%4===0?1:0)),next,s%4===0?.05:.032,music);
   next+=EIGHTH;step++}}
 function startMusic(){if(sched||!ctx)return;next=ctx.currentTime+.1;sched=setInterval(tick,90);level()}
 function level(){if(!music)return;const g=vis==='quiz'?.55:.38;music.gain.cancelScheduledValues(ctx.currentTime);music.gain.setTargetAtTime(on?g:0,ctx.currentTime,.6)}
 function wake(){if(!init())return;if(ctx.state==='suspended')ctx.resume();startMusic()}
 ['pointerdown','keydown'].forEach(ev=>window.addEventListener(ev,wake,{capture:true}));
 document.addEventListener('visibilitychange',()=>{if(!ctx)return;document.hidden?ctx.suspend():ctx.resume()});
 function paint(){const b=document.getElementById('snd');if(!b)return;b.setAttribute('aria-label',on?'关闭声音':'打开声音');b.title=on?'声音：开':'声音：关';b.classList.toggle('off',!on)}
 paint();
 return{
  view(v){vis=v;level()},
  tick(x){if(!ctx||!on)return;const t=ctx.currentTime+.01;mallet(hz(5+Math.round(x*4),1),t,.09,fx)},
  done(all){if(!ctx||!on)return;const t=ctx.currentTime+.32,seq=all?[0,2,3,5,7,8,10]:[0,2,3,5];
   seq.forEach((d,i)=>mallet(hz(d,1),t+i*.11,.1,fx));if(all)note(hz(0,0),t,2.4,.08,fx,'sine')},
  toggle(){on=!on;try{localStorage.setItem('b5:sound',on?'on':'off')}catch(e){}wake();if(master)master.gain.setTargetAtTime(on?1:0,ctx.currentTime,.15);level();paint()}
 }})();
document.getElementById('snd').onclick=()=>Sound.toggle();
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

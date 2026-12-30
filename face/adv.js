/* 看表情进阶：十节课，逐帧标时间，一致性，读软件输出 */
{
const p=(...a)=>a.map(x=>`<p>${x}</p>`).join(''),{W}=Kit,L=LES,sm=u=>u*u*(3-2*u),G5=['A','B','C','D','E'];
/* ---------- 一段动作：轨道是 [毫秒, 强度] 的折线，中间平滑 ---------- */
const val=(k,t)=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<=k[i][0]){const[a,v]=k[i-1],[b,w]=k[i];return v+(w-v)*sm((t-a)/(b-a||1))}return k[k.length-1][1]};
const mix=(a,b,u)=>{const o={...a};for(const k in b){if(o[k]==null&&!/[LR]$/.test(k)&&false)continue;o[k]=Math.max(o[k]||0,b[k]*u)}return o};
// 说话的口型：几种嘴形轮流来
const talk=t=>{const s=Math.sin(t/83)*.5+.5,q=Math.sin(t/211+1)*.5+.5,z=Math.sin(t/137+2)*.5+.5;return{25:.35+.4*s,26:.12+.45*s*q,18:.45*z*(1-s),20:.18*q*s}};
const bump=(a,b,c,d,v)=>[[0,0],[a,0],[b,v],[c,v],[d,0]];
const FPS=30,fr=ms=>Math.round(ms/1000*FPS),ms=f=>f/FPS*1000;
const at=(c,t)=>{const o=c.talk&&t>c.talk[0]&&t<c.talk[1]?talk(t):{};for(const k in c.tr)o[k]=Math.max(o[k]||0,val(c.tr[k],t));return{au:o,head:c.head?c.head.map(h=>val(h,t)):[0,0,0]}};
self.TL={talk,mix,at};
let C=null,F=0,M={},playing=false,Z=null; // 当前片段、帧、标记、结果
const N=()=>fr(C.dur);
function show(){const q=at(C,ms(F));Face.frame(q.au,q.head)}
function play(){playing=true;Face.play(t=>{F=Math.min(N(),fr(t));const r=document.getElementById('frm');if(r){r.value=F;r.nextElementSibling.textContent=F}const c=document.getElementById('cur');if(c){const X=8+F/N()*344;c.setAttribute('x1',X);c.setAttribute('x2',X)}return at(C,t)},C.dur,()=>{playing=false;show()})}
const NM={on:['起始','#0b7449'],ap:['顶点','#b06a00'],off:['消退完','#bd2417']};
function strip(done){const n=N(),X=f=>8+f/n*344,k=C.tr[C.au];return`<svg class="tl" viewBox="0 0 360 86" role="img" aria-label="时间轴，共 ${n} 帧">${done?`<path d="${Array.from({length:91},(_,i)=>`${i?'L':'M'}${(8+i/90*344).toFixed(1)} ${(66-val(k,ms(i/90*n))*46).toFixed(1)}`).join('')}" fill="none" stroke="var(--btn)" stroke-width="3"/>`:''}<path d="M8 66H352" stroke="var(--line)" stroke-width="2"/>${Array.from({length:Math.floor(n/30)+1},(_,i)=>`<text x="${Math.min(340,X(i*30))}" y="82" text-anchor="middle">${i*30}</text>`).join('')}${Object.keys(M).map(q=>`<path d="M${X(M[q])} 14V66" stroke="${NM[q][1]}" stroke-width="3"/><text x="${Math.max(18,Math.min(334,X(M[q])))}" y="11" text-anchor="middle">${NM[q][0]}</text>`).join('')}<line id="cur" x1="${X(F)}" x2="${X(F)}" y1="16" y2="70" stroke="var(--ac)" stroke-width="2.500"/></svg>`}
const player=done=>`${strip(done)}<div class="sl" style="grid-template-columns:3em minmax(0,1fr) 2.6em"><label for="frm">第几帧</label><input type="range" id="frm" min="0" max="${N()}" value="${F}"><output>${F}</output></div><div class="row"><button data-a="tpl">播放</button><button data-a="tst" data-d="-1">退一帧</button><button data-a="tst" data-d="1">进一帧</button></div>`;
const marks=()=>`<div class="row">${Object.keys(NM).map(k=>`<button data-a="tmk" data-k="${k}">把这帧标为${NM[k][0]}${M[k]!=null?`（${M[k]}）`:''}</button>`).join('')}</div>`;
// 真值：强度过 6% 算看得见；顶点是最强的那一段
function truth(c){const k=c.tr[c.au],n=fr(c.dur),mx=Math.max(...k.map(v=>v[1]));let on=null,off=null,a=null,b=null;for(let f=0;f<=n;f++){const v=val(k,ms(f));if(v>.06){on??=f;off=f}if(v>=mx*.97){a??=f;b=f}}return{on,off,a,b}}
const judge=()=>{const t=truth(C),e={on:Math.abs(M.on-t.on),ap:M.ap<t.a?t.a-M.ap:M.ap>t.b?M.ap-t.b:0,off:Math.abs(M.off-t.off)};return{t,e}};
const say=z=>`起始差 ${z.e.on} 帧，顶点${z.e.ap?`差 ${z.e.ap} 帧`:'落在最强的那一段里'}，消退差 ${z.e.off} 帧。正确答案是 ${z.t.on}、${z.t.a} 到 ${z.t.b}、${z.t.off}。`;
const redraw=()=>Kit.draw();
TL.on={tpl(){if(!playing){TL.tint?.(false);play()}},tst(d){Face.stop();playing=false;F=Math.max(0,Math.min(N(),F+ +d.d));show();redraw()},tmk(d){M[d.k]=F;redraw()},
 tnew(){TL.fresh();redraw()},tlv(d){Kit.S.x.tl=+d.i;TL.fresh();redraw()},tck(){Z=judge();const x=Kit.S.x,e=(Z.e.on+Z.e.off)/2;x.tn=(x.tn||0)+1;x.ts=(x.ts||0)+e;redraw()}};
document.addEventListener('input',e=>{if(e.target.id!='frm')return;Face.stop();playing=false;F=+e.target.value;e.target.nextElementSibling.textContent=F;show();const c=document.getElementById('cur'),X=8+F/N()*344;c.setAttribute('x1',X);c.setAttribute('x2',X)});
document.addEventListener('change',e=>{if(e.target.id=='frm')redraw()});
const load=c=>{C=c;F=0;M={};Z=null;playing=false;TL.tint?.(false);show()};
W.clip={enter(s){load(s.w.c)},html(s,R){const w=s.w;return player(R.ok)+(w.q?`<h3>${w.q}</h3><div class="opt">${w.o.map((o,i)=>`<button data-a="w" data-f="pick" data-i="${i}" ${R.ok||R.pick.includes(i)?'disabled':''} class="${R.pick.includes(i)?(i==w.a?'y':'x'):''}">${o}</button>`).join('')}</div>`:R.ok?'':marks()+`<button class="go" data-a="w" data-f="ck" ${['on','ap','off'].every(k=>M[k]!=null)?'':'disabled'}>交</button>`)},
 on:{pick(d,s,R){R.pick.push(+d.i);if(+d.i==s.w.a)Kit.ok(s.w.w);else Kit.no('再慢慢拖一遍看看。')},ck(d,s){const z=judge(),t=s.w.tol||3;if(z.e.on<=t&&z.e.ap<=t&&z.e.off<=t+1)Kit.ok(say(z)+'曲线已经画出来了，对照看看。');else Kit.no(z.e.on>t?`起始差得有点多，你标${M.on>truth(C).on?'晚':'早'}了。一帧一帧退回去，找第一个“和前一帧不一样”的地方。`:z.e.ap>t?'顶点不在最强的那一段里。':`消退完的时刻标${M.off>truth(C).off?'晚':'早'}了。要等脸完全回到开头的样子。`)}}};
/* ---------- 标时间：随机片段 ---------- */
const R=(a,b)=>a+Math.random()*(b-a),R1=a=>a[Math.random()*a.length|0];
TL.fresh=()=>{const lv=Kit.S.x.tl||1,au=R1(lv>1?[1,2,4,9,12,6]:[1,2,4,9,12,15,20,17]),v=lv==1?R(.7,1):lv==2?R(.45,.8):R(.3,.6),a=R(500,1100),b=a+R(120,450),c=b+R(200,900),d=c+R(200,700),dur=Math.max(3400,d+R(400,900)),tr={[au]:bump(a,b,c,d,v)};
 if(lv>1){const q=R(200,dur-400);tr[43]=bump(q,q+60,q+90,q+190,1);tr[43][0]=[0,0]}
 load({au,dur,tr,talk:lv>1?[0,dur]:null,head:lv>2?[[[0,0],[dur*.4,R(-.35,.35)],[dur,R(-.3,.3)]],[[0,0],[dur*.3,R(-.1,.25)],[dur*.6,0],[dur,R(-.1,.2)]],[[0,0],[dur,R(-.15,.15)]]]:null})};
TL.view=()=>{if(!C||!C.au)TL.fresh();const x=Kit.S.x,lv=x.tl||1;return`<h2>标时间</h2><p>这段里有一次 <b>AU${C.au} ${AU[C.au][0]}</b>。逐帧找出它的起始、顶点和消退完。每秒 30 帧。</p><div class="row">${['只有这一个动作','在说话，还会眨眼','再加上转头，更弱'].map((n,i)=>`<button data-a="tlv" data-i="${i+1}" aria-pressed="${lv==i+1}">${n}</button>`).join('')}</div>${player(!!Z)}${Z?`<p class="say ${Z.e.on<=3&&Z.e.off<=4&&!Z.e.ap?'y':'x'}">${say(Z)}</p><button class="go" data-a="tnew">下一段</button>`:marks()+`<button class="go" data-a="tck" ${['on','ap','off'].every(k=>M[k]!=null)?'':'disabled'}>交</button>`}${x.tn?`<p class="mut">标了 ${x.tn} 段，起止平均差 ${(x.ts/x.tn).toFixed(1)} 帧（${Math.round(x.ts/x.tn*33)} 毫秒）。</p>`:''}<p class="mut sm">这里把强度超过约 6% 算作“看得见”。真人视频还有噪点和光线，误差会更大。</p>`};
/* ---------- 定级 ---------- */
const GR=v=>v<.16?0:v<.36?1:v<.61?2:v<.86?3:4;let g=null;
W.grade={enter(){const v=[.1,.26,.48,.73,.96].sort(()=>Math.random()-.5);g={i:0,ok:0,v,au:[12,4,1,9,15].sort(()=>Math.random()-.5),a:null,base:false};this.show()},show(){TL.tint(false);Face.set(g.base?{}:{[g.au[g.i]]:g.v[g.i]})},
 html(s,R){if(R.ok)return'';return`<p>第 ${g.i+1} 个，共 5 个：<b>AU${g.au[g.i]} ${AU[g.au[g.i]][0]}</b></p><button data-a="w" data-f="base">${g.base?'看这个表情':'看放松时的脸'}</button><div class="row">${G5.map((q,i)=>`<button data-a="w" data-f="pick" data-i="${i}" ${g.a!=null?'disabled':''} aria-pressed="${g.a===i}">${q}</button>`).join('')}</div>${g.a!=null?`<p class="say ${Math.abs(g.a-GR(g.v[g.i]))<1?'y':'x'}">${g.a==GR(g.v[g.i])?'对':'差了 '+Math.abs(g.a-GR(g.v[g.i]))+' 级'}，是 ${G5[GR(g.v[g.i])]}（滑块 ${Math.round(g.v[g.i]*100)}）。</p><button class="go" data-a="w" data-f="nx">${g.i<4?'下一个':'看结果'}</button>`:''}`},
 on:{base(){g.base=!g.base;W.grade.show();redraw()},pick(d){g.base=false;W.grade.show();g.a=+d.i;g.ok+=Math.abs(g.a-GR(g.v[g.i]))<=1;g.ex=(g.ex||0)+(g.a==GR(g.v[g.i]));redraw()},nx(){if(g.i<4){g.i++;g.a=null;W.grade.show();redraw()}else if(g.ok>=4)Kit.ok(`5 个里，完全对 ${g.ex} 个，差一级以内 ${g.ok} 个。编码员之间差一级很常见，所以很多研究只看“差一级以内算一致”。`);else{const n=g.ok;W.grade.enter();Kit.no(`差一级以内的有 ${n} 个，要 4 个。先看放松时的脸，再看表情，来回比。`)}}}};
/* ---------- Kappa ---------- */
let K=[10,5,5,80];const kap=()=>{const[a,b,c,d]=K,n=a+b+c+d,po=(a+d)/n,pe=((a+b)*(a+c)+(c+d)*(b+d))/n/n;return{n,po,k:pe>=1?0:(po-pe)/(1-pe)}},kt=()=>{const q=kap();return`一致率 ${(q.po*100).toFixed(0)}%　Kappa ${q.k.toFixed(2)}`};
W.kappa={enter(){K=[10,5,5,80]},html(){return`<p class="calc" id="kt">${kt()}</p>${['两人都标了有','只有甲标了有','只有乙标了有','两人都标了没有'].map((n,i)=>`<div class="sl"><label for="k${i}">${n}</label><input type="range" id="k${i}" min="0" max="100" value="${K[i]}"><output>${K[i]}</output></div>`).join('')}`},
 input(t){if(!/^k\d$/.test(t.id))return;K[+t.id[1]]=+t.value;t.nextElementSibling.textContent=t.value;document.getElementById('kt').textContent=K.some(Boolean)?kt():'至少要有一段'},change(t){if(!/^k\d$/.test(t.id))return;const q=kap();if(q.po>=.9&&q.k<.2&&K[0]+K[1]+K[2]>0)Kit.ok(`找到了：一致率 ${(q.po*100).toFixed(0)}%，Kappa 只有 ${q.k.toFixed(2)}。因为动作很少出现，两个人都闭着眼标“没有”，也能一致九成以上。`)}};
/* ---------- 挑坏帧 ---------- */
const CSV=[[101,.98,1,1.2,0],[102,.98,1,1.3,0],[103,.97,1,1.3,0],[104,.41,1,3.9,1],[105,.12,0,0,0],[106,.35,0,4.6,1],[107,.95,1,1.4,0],[108,.96,1,1.5,0]];
W.rows={enter(s,R){R.w.d=[]},html(s,R){const d=R.w.d,k=CSV.filter(r=>!d.includes(r[0])),m=k.reduce((a,r)=>a+r[3],0)/(k.length||1);return`<table class="csv"><thead><tr><th>帧</th><th>可信度</th><th>成功</th><th>AU12_r</th><th></th></tr></thead><tbody>${CSV.map(r=>`<tr class="${d.includes(r[0])?'off':''}"><td>${r[0]}</td><td>${r[1].toFixed(2)}</td><td>${r[2]}</td><td>${r[3].toFixed(1)}</td><td><button data-a="w" data-f="t" data-i="${r[0]}">${d.includes(r[0])?'留下':'去掉'}</button></td></tr>`).join('')}</tbody></table><p class="calc">AU12 平均 ${m.toFixed(2)}</p><button class="go" data-a="w" data-f="ck">检查</button>`},
 on:{t(d,s,R){const i=+d.i;R.w.d=R.w.d.includes(i)?R.w.d.filter(v=>v!=i):[...R.w.d,i];R.bad='';redraw()},ck(d,s,R){const a=R.w.d,w=CSV.filter(r=>r[1]<.8||!r[2]).map(r=>r[0]);if(w.some(v=>!a.includes(v)))Kit.no('还有可信度很低、或者跟踪失败的帧没去掉。');else if(a.length>w.length)Kit.no('有的帧是好的，别因为数值不合心意就删。');else Kit.ok('去掉三帧，平均从 1.90 降到 1.34。那几帧多半是手挡住了脸，软件在乱猜。去掉的标准要在看结果之前定好，并写进论文。')}}};
/* ---------- 多重比较 ---------- */
let nT=1;const pF=n=>1-.95**n;W.multi={enter(){nT=1},html(){return`<div class="sl"><label for="nt">比较几个</label><input type="range" id="nt" min="1" max="60" value="${nT}"><output>${nT}</output></div><p class="calc" id="mt">至少误报一个的机会 ${Math.round(pF(nT)*100)}%</p>`},input(t){if(t.id!='nt')return;nT=+t.value;t.nextElementSibling.textContent=nT;document.getElementById('mt').textContent=`至少误报一个的机会 ${Math.round(pF(nT)*100)}%`},change(t){if(t.id=='nt'&&nT==17)Kit.ok('17 个动作一个个比，就算两组其实毫无差别，也有大约 58% 的机会冒出至少一个“显著”。')}};
/* ---------- 课程 ---------- */
const DO=(aus,h,t)=>({t,h,w:{k:'do',aus},hint:'拖的时候看脸，橙色越深，那里动得越多。',auto:()=>Face.set(Object.fromEntries(aus.map(a=>[a,.9])))}),A=(t,set,h,q,o,a,w,x={})=>({t,set,h,ask:{q,o,a,w},...x});
L.push(
{adv:1,n:'嘴部的细分动作',s:[
 DO([16],p('<b>AU16 下唇下拉</b>：下唇被往下扯，露出下牙。厌恶和用力说话时会有。'),'下唇往下'),
 DO([22],p('<b>AU22 嘴唇外翻</b>：嘴唇往前凸成喇叭口，像说“噢”。'),'喇叭口'),
 DO([28],p('<b>AU28 抿进去</b>：上下唇卷进嘴里，唇红几乎看不见。'),'抿进去'),
 DO([27],p('<b>AU27 张到最大</b>：下巴被肌肉主动拉开，比 AU26 大得多，像打哈欠。'),'张到最大'),
 A('压紧还是卷进去',{28:1},p('AU24 和 AU28 都让嘴唇变薄。看唇红：压紧时还剩一条，卷进去就没了。'),'这是哪个？',['AU24 抿紧嘴唇','AU28 嘴唇抿进去'],1,'对，唇红整个不见了。'),
 A('收小还是翻开',{18:1},p('AU18 和 AU22 都让嘴往前。一个是往中间收小，一个是翻开成筒。'),'这是哪个？',['AU18 嘟嘴','AU22 嘴唇外翻成筒'],0,'对，嘴唇往中间收紧了。'),
 A('AU25、26、27 怎么分',{25:.5,27:.8},p('只看上下牙：<br><b>25</b> 唇分开，牙没分开<br><b>26</b> 下巴放松掉下来<br><b>27</b> 下巴被用力拉开'),'一段视频里，对方打了个哈欠。最强的那几帧该记什么？',['只有 AU25','AU25 + AU26','AU25 + AU27'],2,'对，哈欠是主动拉开的。')],
 end:p('嘴部动作最多，也最容易混。先看唇红，再看牙，最后看嘴角。')},
{adv:1,n:'强度定级',s:[
 {t:'定级看的是什么',set:{12:.5},h:p('A 到 E 不是把一把尺子平均切成五段。官方手册给每个动作分别描述了各级要看到哪些变化，比如皱纹多深、露出多少牙。','A 到 B、D 到 E 这两头很窄，C 和 D 占了大半。'),more:p('这个页面为了练习，把滑块粗略分成：A 到 15，B 到 35，C 到 60，D 到 85，E 以上。<b>这是本页自己的换算，不是手册的规定。</b>','软件给的 0 到 5，常被当成 0、A、B、C、D、E，但它是模型估计出来的连续值，两者只是大致对应。')},
 {t:'连续定五个',h:p('着色关掉了。先看放松时的脸，再看表情，差一级以内算过，五个里要过四个。'),w:{k:'grade'},hint:'来回切换“放松”和“表情”，看变化有多大，而不是看脸长什么样。'},
 A('弱动作要不要算',{4:.12},p('有个规则叫“最低要求”：太弱的先不记。但现在的手册允许记 A 级。'),'两个编码员，一个记了 AU4A，一个没记。最合适的处理？',['投硬币','事先约定 A 级算不算“有”，两人按同一条执行','谁职位高听谁的'],1,'对。规则定在前面，比事后争论有用。')],
 end:p('定级比“有没有”难得多。先约定规则，再练到差一级以内。')},
{adv:1,n:'动作会互相遮挡',s:[
 {t:'一起出现时，样子会变',set:{1:.9,4:.9},h:p('单独的 AU1 让眉头抬起，单独的 AU4 让眉头压低。两个一起，眉头既抬又挤，成了拧着的“八”字，和哪一个单独出现都不像。','所以认组合时，不能只在脑子里把两张图叠起来。')},
 A('强的会盖住弱的',{9:1,10:.5},p('AU9 皱鼻子很强时，上唇也会跟着上去。'),'这张脸上除了 AU9，还能肯定有 AU10 吗？',['能，上唇明显抬高了','很难肯定，强的 AU9 自己就会带动上唇'],1,'对。这种看不出来的情况，应该记下“无法判断”，而不是硬猜。'),
 A('笑会推高脸颊',{12:1},p('现在只有 AU12，而且很强。看眼睛下面。'),'大笑时脸颊鼓起来，就一定有 AU6 吗？',['一定有','不一定，很强的 AU12 也会把脸颊推上去'],1,'对。要看眼角外侧和下眼皮有没有单独收紧。这也是“看 AU6 辨真假笑”不可靠的原因之一。'),
 A('嘴角的拔河',{12:.6,15:.7},p('嘴角同时被往上和往下拉。'),'这种又上又下的嘴角，最常见的解释方向是？',['软件坏了','有人在压住笑，或者边笑边忍着什么，要结合前后看','这个人在撒谎'],1,'对。记下 AU12 + AU15，解释留到看完前后文再说。')],
 end:p('组合不是简单相加。看不清就写“无法判断”，这也是数据。')},
{adv:1,n:'头和视线也要记',s:[
 {t:'头的动作也有编号',set:{},h:p('<b>51 / 52</b> 向左、向右转<br><b>53 / 54</b> 抬头、低头<br><b>55 / 56</b> 向左、向右歪<br><b>57 / 58</b> 往前伸、往后缩','左右都按<b>本人</b>的方向算。眼睛另有 61 到 64：看左、右、上、下。')},
 A('这是哪个',{},p('先想清楚左右。'),'这个头部动作该记？',['AU51 向左转','AU52 向右转','AU55 向左歪'],0,'对，他往自己的左边转，也就是你看过去的右边。',{pose:[.6,0,0]}),
 A('这是哪个',{},p('转、低、歪，三个轴分开看。'),'这个头部动作该记？',['AU53 抬头','AU54 低头','AU56 向右歪'],1,'对，低头。',{pose:[0,.42,0]}),
 A('冒牌的皱眉',{},p('这张脸<b>没有任何肌肉在动</b>，只是低了头。可是看眉毛，像不像压低了、成了 V 形？','2019 年有一组研究（1,517 人）发现，低头会让平静的脸显得更强势，就是因为眉毛看起来变了。作者把它叫作“动作单元的冒牌货”。'),'分析监控角度从上往下拍的视频时，要特别小心什么？',['软件和人都容易把它误认成 AU4 皱眉','视频会变模糊','没有影响'],0,'对。摄像头的高度也会造成同样的效果。',{pose:[0,.36,0]}),
 A('点头是表情吗',{},p('点头由低头、抬头反复组成。在对话里，它常常表示“我在听”。'),'听的人每隔几秒轻轻点头，同时有很弱的 AU12。这最像？',['在附和，让对方继续说','同意对方的每个观点','很想离开'],0,'对，这类动作叫附和。它和“同意”不是一回事。',{pose:[0,.12,0]})],
 end:p('没有头部姿势，脸部数据是不完整的。做分析时把低头、转头的角度一起存下来。')},
{adv:1,n:'逐帧标时间',s:[
 {t:'三个时刻',set:{},h:p('<b>起始</b>：第一帧看得出变化。<br><b>顶点</b>：到达最强，并保持住的那一段。<br><b>消退完</b>：回到原样的那一帧。','标的时候总是先来回播放，再一帧一帧地退。')},
 {t:'标一次抬眉',h:p('这段里有一次 AU1。标出三个时刻，误差在 3 帧以内。'),w:{k:'clip',c:{au:1,dur:3000,tr:{1:bump(800,1050,1700,2200,.95)}}},hint:'起始在 25 帧附近。拖到那里，再一帧一帧看。'},
 {t:'慢慢出现的更难',h:p('这次的笑起来得很慢，前几帧几乎看不出来。误差放宽到 4 帧。'),w:{k:'clip',tol:4,c:{au:12,dur:4200,tr:{12:bump(700,1900,2700,3700,.85)}}},hint:'慢的动作，最好从中间往前退，直到和第一帧一样为止。'},
 {t:'快和慢说明什么',set:{},h:p('有研究认为，自发的笑出现得更平滑，持续时间比较固定；摆出来的笑往往起得更快、停得更久。但个体差别很大。'),ask:{q:'只凭“起得快”，能断定一个笑是装的吗？',o:['能','不能，只能说这两类平均起来有差别'],a:1,w:'对。一群人的平均差别，不能直接用到某一个人的某一次。'}}],
 end:p('去“标时间”那一栏接着练。起止平均差在 3 帧以内，就很不错了。')},
{adv:1,n:'说话时的表情',s:[
 {t:'找一直在的那个',h:p('这个人从头说到尾，嘴一直在动。中间有一个动作<b>不跟着口型变</b>。先播放，再拖着看。'),w:{k:'clip',c:{au:4,dur:3600,talk:[0,3600],tr:{4:bump(1000,1300,2500,2900,.8)}},q:'哪个动作不是说话造成的？',o:['AU26 下巴下落','AU4 皱眉','AU18 嘟嘴'],a:1,w:'对。口型每秒变好几次，眉毛却稳稳停了一秒多。'},hint:'别看嘴，看眉毛。'},
 {t:'边说边笑',h:p('这次是说话时的一次笑，嘴角受两股力影响。标出它的起止，误差 4 帧以内。'),w:{k:'clip',tol:4,c:{au:12,dur:3800,talk:[0,3800],tr:{12:bump(1100,1450,2400,2850,.85),6:bump(1150,1500,2350,2800,.5)}}},hint:'看脸颊。AU6 几乎同时出现，它不受口型干扰。'},
 {t:'怎么处理说话的时段',set:{25:.5,26:.4},h:p('常见的三种办法：<br><b>1</b> 只分析没在说话的时候<br><b>2</b> 说话时只看上半张脸<br><b>3</b> 把“在不在说话”也放进统计模型'),ask:{q:'要比较“听的人”和“说的人”谁笑得更多，直接比 AU12 平均值，问题在哪？',o:['没有问题','说的人嘴一直在动，AU12 会被口型带高或压低，两边不可比','听的人不会笑'],a:1,w:'对。先对上说话时段，再决定用哪种办法。'}}],
 end:p('说话是下半张脸最大的干扰。先有准确的说话时段，才有可信的嘴部数据。')},
{adv:1,n:'谁先谁后',s:[
 {t:'先动哪里',h:p('这段里有三件事：抬眉、笑、点头。找出最先开始的。'),w:{k:'clip',c:{au:2,dur:3400,tr:{2:bump(700,850,1300,1600,.9),1:bump(700,850,1300,1600,.7),12:bump(1150,1500,2600,3100,.85)},head:[[[0,0],[3400,0]],[[0,0],[1700,0],[1900,.24],[2100,0],[2300,.2],[2500,0]],[[0,0],[1,0]]]},q:'最先开始的是？',o:['笑','抬眉','点头'],a:1,w:'对，抬眉大约在第 21 帧，笑在第 35 帧左右，点头在第 51 帧。这很像见到熟人时的样子。'},hint:'一帧一帧往前退，每样都找它的第一帧。'},
 {t:'同步还是跟随',set:{},h:p('两个人对话时，甲笑了，乙在半秒后也笑，这叫<b>跟随</b>。把乙的曲线往前挪，看挪多少时最像，就知道慢了多少。'),ask:{q:'远程会议里，乙的笑平均晚了 0.8 秒，面对面只晚 0.4 秒。能说“远程让人反应变慢”吗？',o:['能，慢了一倍','先扣掉画面和声音的传输延迟，再看还剩多少','不能，因为笑没法测'],a:1,w:'对。要分清是网络慢，还是人慢。而且画面和声音的延迟常常不一样。'},hint:'乙看到甲的笑，中间隔着什么？'},
 {t:'随便挪也会像',set:{},h:p('两条曲线只要挪来挪去，总能找到某个位置看着挺像。要证明是真的同步，得和“假的一对”比：把甲和另一场对话里的乙配在一起，算同样的数。'),ask:{q:'为什么要做这种“假配对”？',o:['凑够数据量','知道纯靠碰巧能有多像，真配对要明显高过它','让图更好看'],a:1,w:'对，这叫替代数据检验，是研究同步时很常用的对照。'}}],
 end:p('顺序和间隔往往比“有没有”更有信息。说同步之前，先扣延迟，再和假配对比。')},
{adv:1,n:'两个人标得一样吗',s:[
 {t:'一致率会骗人',set:{},h:p('两个编码员各标 100 段，看某个动作有没有出现。最直接的是<b>一致率</b>：相同的占多少。','但如果这个动作很少出现，两个人都标“没有”，一致率也会很高。<b>Kappa</b> 会扣掉“碰巧一致”的部分：1 是完全一致，0 等于瞎蒙。')},
 {t:'自己造一个例子',h:p('拖四个数，造出<b>一致率 90% 以上，但 Kappa 低于 0.2</b> 的情况。'),w:{k:'kappa'},hint:'让“都标了有”只有 1，两种不一致各 4，“都标了没有”拉到 90 以上。',more:p('Kappa =（实际一致 − 碰巧一致）÷（1 − 碰巧一致）','没有公认的合格线，常见的说法是 0.6 以上还可以，0.8 以上很好。FACS 研究里也常报另一种：两人一致的动作数 × 2 ÷ 两人标的动作总数。强度这种连续的数，多用组内相关系数 ICC。')},
 {t:'低了怎么办',set:{},h:p('你和同学标 AU15，Kappa 只有 0.35。'),ask:{q:'第一步该做什么？',o:['换个动作来研究','把不一致的片段一起看，找出分歧在哪条规则，写清楚后重新练','只用你自己标的'],a:1,w:'对。大多数低一致性，是规则没写清楚，不是人不认真。'}}],
 end:p('写论文时，每个动作单独报一致性，并说明多少比例由两个人标。')},
{adv:1,n:'读懂软件输出',s:[
 {t:'先看能不能信',set:{},h:p('自动识别软件每一帧给一行。除了动作的强度，还有<b>可信度</b>（0 到 1）和<b>成功</b>（跟踪到脸没有）。','下面是连续 8 帧。去掉不该用的，标准是：可信度低于 0.8，或者没成功。'),w:{k:'rows'},hint:'看第二、第三列，先别管 AU12 是多少。'},
 {t:'每个人的零点不一样',set:{4:.25},h:p('甲放松时 AU4 就有 1.8（天生眉骨低），听到问题后是 2.0。<br>乙放松时是 0.2，听到问题后是 1.1。'),ask:{q:'谁的变化更大？',o:['甲，2.0 比 1.1 高','乙，他上升了 0.9，甲只上升 0.2'],a:1,w:'对。先减去每个人自己放松时的水平（或做个人内的标准化），再比较。'}},
 {t:'软件也有偏差',set:{12:.5},h:p('自动识别在它没怎么见过的情况下会变差：侧脸、戴眼镜或口罩、光线暗，以及训练数据里少见的年龄和肤色。不同动作的准确度也差很多，常见的笑比较准，弱的、少见的不太准。'),ask:{q:'用软件之前，最该先做的是？',o:['相信论文里的准确率','从自己的数据里抽一小部分人工标，看软件在这里准不准','多跑几遍取平均'],a:1,w:'对。别人的数据上准，不代表在你的摄像头和你的人身上也准。'},hint:'论文的准确率是在谁的数据上测的？'}],
 end:p('流程：筛掉坏帧，减去个人基线，抽样人工核对，最后才做统计。')},
{adv:1,n:'从动作到结论',s:[
 {t:'比得越多，越容易碰巧',set:{},h:p('每次检验用 5% 的线，意思是：就算没差别，也有 5% 的机会误报。把滑块拖到 <b>17</b>，看看比 17 个动作时会怎样。'),w:{k:'multi'},hint:'软件通常给 17 个动作的强度。拖到 17。',more:p('办法：事先说好主要看哪一两个动作；其余的算探索，并用 Holm 或 FDR 一类的方法校正。')},
 {t:'同一组的人不独立',set:{12:.6},h:p('四个人一组聊天，一个人笑，其他人也会笑。10 组共 40 人，<b>不能当成 40 个互不相关的人</b>。'),ask:{q:'该怎么分析？',o:['当 40 个人做普通 t 检验','以“组”为单位，或用包含组别的混合模型','只挑笑得最多的人'],a:1,w:'对。当成 40 个独立的人，会让你高估把握，明明碰巧也显得很确定。'}},
 {t:'写成一句话',set:{},h:p('两种情境下，AU12 平均强度相差 0.3（0 到 5 分），p = 0.03，10 组。'),ask:{q:'哪种写法最好？',o:['远程让人不快乐（p < 0.05）','远程时 AU12 平均低 0.3，给出区间；样本只有 10 组，还可能来自说话量不同','结果非常显著，证明了我们的理论'],a:1,w:'对：说清差多少、有多不确定、还有哪些别的可能。'}},
 {t:'别忘了伦理',set:{},h:p('人脸视频能认出是谁，没法真正匿名。'),ask:{q:'下面哪件事需要先得到同意？',o:['只有公开视频时','录之前、用于分析、给别人看或公开，都要说清楚并分别取得同意','研究用途不需要同意'],a:1,w:'对。而且当事人要能中途退出，并要求删除。'}}],
 end:p('动作是测量，情绪是解释，结论要带着不确定一起写。到这里，你已经能读懂大部分用动作单元的论文了。')});
}

{
const{$,esc}=Kit,P=Object.keys(AU).map(Number),PB=P.filter(a=>!AUX.includes(a)),PQ=PB.filter(a=>a!=18&&a!=43),R1=a=>a[Math.random()*a.length|0],shuf=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
let tint=true,free={},link=true,Q=null,C=null,F=null,peek=false;
const setTint=v=>{tint=v;Face.tint(v);$('tint').setAttribute('aria-pressed',v)},cap=t=>{$('cap').textContent=t||''};
const sl=(k,v,n)=>`<div class="sl"><label for="s${k}">${n||`AU${parseInt(k)} ${AU[parseInt(k)][0]}`}</label><input type="range" id="s${k}" data-k="${k}" min="0" max="100" value="${Math.round(v*100)}"><output>${Math.round(v*100)}</output></div>`;
/* ---------- 课程里的动手题 ---------- */
let cur={};
function widget(s,R){const w=s.w;
  if(w.k=='do'){const extra=w.aus.length>1?[]:near(w.aus[0]);return[...w.aus,...extra].sort((a,b)=>a-b).map(a=>sl(a,cur[a]||0)).join('')}
  if(w.k=='range')return sl(w.au,cur[w.au]||0);
  if(w.k=='play')return`<button data-a="play">${w.b}</button>`;
  if(w.k=='flash')return`<div class="row"><button data-a="play">播放</button><button data-a="slow">慢放</button></div>${R.w.seen?`<h3>刚才是哪一个？</h3><div class="opt">${w.o.map(o=>`<button data-a="fl" data-e="${o}" ${R.ok||R.pick.includes(o)?'disabled':''} class="${R.pick.includes(o)?(o==w.e?'y':'x'):''}">${EX[o][0]}</button>`).join('')}</div>`:''}`}
const near=a=>({1:[2],2:[1],4:[1],5:[7],7:[6],6:[7],9:[10],10:[9],12:[20],15:[12],20:[15],14:[12],17:[15],24:[17],25:[26],26:[25]})[a]||[];
function check(){const s=Kit.step(),w=s.w;if(!w||Kit.R.ok)return;
  if(w.k=='do'){const all=w.aus.every(a=>(cur[a]||0)>=.6),oth=Object.keys(cur).some(k=>!w.aus.includes(+k)&&cur[k]>.15);if(all&&!oth)Kit.ok(w.aus.length>1?'对，看眼睛旁边的变化。':`对，这就是 AU${w.aus[0]}。${AU[w.aus[0]][2]}。`);else if(all)Kit.no('动作对了，但还有别的也动了，把它推回 0。')}
  if(w.k=='range'){const v=cur[w.au]||0;if(v>=w.lo&&v<=w.hi)Kit.ok('对，这大概就是 C 级：谁都能看出来，但没到头。')}}
/* ---------- 认动作 ---------- */
function newQ(){const S=Kit.S.x,lv=S.lv||1,n=[0,1,2,3,3][lv];let set={},ok=false;while(!ok){set={};shuf(lv>3?[...PQ,...AUX.filter(a=>a!=27)]:PQ).slice(0,n).forEach(a=>set[a]=lv==4?.3+Math.random()*.35:lv==3?.45+Math.random()*.4:.8+Math.random()*.2);const h=k=>k in set;ok=!(h(5)&&h(7))&&!(h(6)&&h(7))&&!(h(9)&&h(10))&&!(h(25)&&(h(26)||h(24)||h(17)))&&!(h(24)&&(h(26)||h(17)||h(10)||h(16)))&&!(h(12)&&(h(15)||h(20)||h(14)))&&!(h(14)&&(h(15)||h(20)))&&!(h(15)&&h(20))&&!(h(17)&&h(26))&&!((h(16)+h(22)+h(28)+h(24)+h(17)+h(25)+h(26)+h(20)+h(10))>1&&(h(16)||h(22)||h(28)))}
  const near2=shuf((lv>3?[...PQ,...AUX]:PQ).filter(a=>!(a in set))).slice(0,[0,3,5,5,7][lv]);Q={set,o:[...Object.keys(set).map(Number),...near2].sort((a,b)=>a-b),pick:[],done:false};setTint(lv<3&&!!S.help);Face.set(set);if(lv>3)Face.pose((Math.random()-.5)*.9,(Math.random()-.4)*.45,(Math.random()-.5)*.3);else Face.front();cap('')}
function vau(){if(!Q)newQ();const S=Kit.S.x,lv=S.lv||1,n=Object.keys(Q.set).length,st=S.au||[0,0];
  return`<h2>认动作</h2><p>看脸，选出动了哪${n>1?` ${n} 个`:'个'}动作。${n>1?'选好再交。':''}</p><div class="row">${[1,2,3,4].map(i=>`<button data-a="lv" data-i="${i}" aria-pressed="${lv==i}">${['一个动作','两个一起','三个，较弱','三个，更弱还歪头'][i-1]}</button>`).join('')}</div>
  <div class="opt">${Q.o.map(a=>{const c=Q.done?(a in Q.set?'y':Q.pick.includes(a)?'x':''):'';return`<button data-a="pk" data-i="${a}" aria-pressed="${Q.pick.includes(a)}" class="${c}" ${Q.done?'disabled':''}>AU${a} ${AU[a][0]}</button>`}).join('')}</div>
  ${Q.done?`<p class="say ${Q.good?'y':'x'}">${Q.good?'全对。':'正确答案是 '+codeOf(Q.set)+'。'}${Object.keys(Q.set).map(a=>`AU${a}：${AU[a][2]}`).join('。')}。</p><button class="go" data-a="nq">下一题</button>`:`<div class="row"><button class="go" data-a="sub" ${Q.pick.length==n?'':'disabled'}>交答案</button><button data-a="tintq">${tint?'关掉着色':'要提示：着色'}</button></div>`}
  <p class="mut">做了 ${st[1]} 题，全对 ${st[0]} 题${st[1]>4?`，${Math.round(st[0]/st[1]*100)}%`:''}</p>`}
/* ---------- 微表情 ---------- */
const SP=[500,350,250,180,130,90,60],EK=Object.keys(EX);
function newF(){Face.front();F={e:R1(x().mm==1?EK.filter(k=>k!='hap'):EK),st:'wait',pick:null};Face.set({});setTint(false);cap('看鼻子附近')}
function vmic(){if(!F)newF();const S=Kit.S.x,i=S.sp||0,t=S.mic||{};
  return`<h2>微表情</h2><p>脸会闪一下再恢复平静。看完选最接近的典型组合。连对两题变快，错一题变慢。</p>
  <div class="row">${['平静的脸','夹在微笑里','一边说话一边闪'].map((n,j)=>`<button data-a="mm" data-i="${j}" aria-pressed="${(S.mm||0)==j}">${n}</button>`).join('')}</div>
  <div class="row sp"><div><span class="mut">停留时间</span><br><span class="big">${SP[i]} 毫秒</span></div><div><span class="mut">最快认对过</span><br><span class="big">${S.best!=null?SP[S.best]+' 毫秒':'还没有'}</span></div></div>
  <div class="row"><button class="go" data-a="${F.st=='done'?'fnext':'fgo'}">${F.st=='done'?'下一题':F.st=='wait'?'闪一下':'再闪一次（算提示）'}</button>${F.st=='done'?'<button data-a="fslow">慢放</button><button data-a="fhold">定格</button>':''}</div>
  ${F.st=='wait'?'':`<div class="opt two">${EK.map(k=>`<button data-a="fpk" data-e="${k}" ${F.st=='done'?'disabled':''} class="${F.st=='done'?(k==F.e?'y':k==F.pick?'x':''):''}">${EX[k][0]}</button>`).join('')}</div>`}
  ${F.st=='done'?`<p class="say ${F.pick==F.e?'y':'x'}">${F.pick==F.e?'对。':`这次是“${EX[F.e][0]}”。`}${EX[F.e][2]}。</p>`:''}
  ${Object.keys(t).length?`<h3>每种认对多少</h3><div class="res">${EK.filter(k=>t[k]).map(k=>`<div><span>${EX[k][0]}</span><span><i style="width:${t[k][0]/t[k][1]*100}%"></i></span><span>${t[k][0]}/${t[k][1]}</span></div>`).join('')}</div>`:''}
  <p class="mut sm">屏幕每秒一般刷新 60 次，所以最短的几档会有十几毫秒误差。这里练的是认典型模样，不能用来判断真人有没有说谎。</p>`}
/* ---------- 照着做 ---------- */
function newC(){const ks=EK;let e;if(Math.random()<.6)e={...EX[R1(ks)][1]};else{e={};shuf([1,2,4,5,6,9,12,15,17,20,26]).slice(0,3).forEach(a=>e[a]=.5+Math.random()*.5)}C={t:e,u:{},peek:true,score:null};setTint(false);Face.set(e);cap('目标')}
const side=o=>{const r={};for(const k in o){if(/[LR]$/.test(k)||!Face.pair(parseInt(k)))r[k]=o[k];else{r[k+'L']=o[k];r[k+'R']=o[k]}}return r};
function score(){const a=side(C.t),b=side(C.u),ks=new Set([...Object.keys(a),...Object.keys(b)]);let d=0,m=0;for(const k of ks){d+=Math.abs((a[k]||0)-(b[k]||0));m+=Math.max(a[k]||0,b[k]||0)}return Math.round(100*(1-d/Math.max(.01,m)))}
function vcopy(){if(!C)newC();const one=C.one;
  return`<h2>照着做</h2><p>先看目标，再用滑块捏出一样的脸。像到 80 分就过关。</p><div class="row"><button data-a="cs" data-v="1" aria-pressed="${C.peek}">看目标</button><button data-a="cs" data-v="0" aria-pressed="${!C.peek}">看我捏的</button><button data-a="cnew">换一张</button></div>
  ${C.score!=null?`<p class="say ${C.score>=80?'y':'x'}"><b>${C.score} 分。</b>${C.score>=80?`目标是 ${codeOf(C.t)}。`:tip()}</p>`:''}
  <button data-a="cone" aria-pressed="${!!one}">${one?'只动他的左边（你看过去的右边）':'两边一起动'}</button>
  <div>${PQ.map(a=>{const k=one&&Face.pair(a)?a+'L':a;return sl(k,C.u[k]??0)}).join('')}</div><button class="go" data-a="cck">打分</button>`}
function tip(){const a=side(C.t),b=side(C.u);let w=null;for(const k of new Set([...Object.keys(a),...Object.keys(b)])){const d=(a[k]||0)-(b[k]||0);if(!w||Math.abs(d)>Math.abs(w[1]))w=[k,d]}const n=parseInt(w[0]);const z=n<=4?'眉毛':n<=7||n==43?'眼睛周围':n<=10?'鼻子和上唇':'嘴和下巴';return`差得最多的地方在${z}，你的动作${w[1]>0?'还不够':'太多了'}。`}
/* ---------- 自由捏、速查 ---------- */
function vfree(){return`<h2>自由捏</h2><p class="code" id="code">${codeOf(free)}</p><div class="chips">${EK.map(k=>`<button data-a="ex" data-e="${k}">${EX[k][0]}</button>`).join('')}<button data-a="clr">全部归零</button></div>
  <div class="row"><button data-a="link" aria-pressed="${link}">${link?'左右一起动':'左右分开动'}</button><button data-a="fr">像微表情那样闪一下</button></div>
  <div>${P.map(a=>link||!Face.pair(a)?sl(a,free[a]??Math.max(free[a+'L']||0,free[a+'R']||0)):sl(a+'L',free[a+'L']??free[a]??0,`L${a} ${AU[a][0]}`)+sl(a+'R',free[a+'R']??free[a]??0,`R${a} ${AU[a][0]}`)).join('')}</div>
  <p class="mut sm">L 是他自己的左边，也就是你看过去的右边。</p>`}
const vtips=()=>`<h2>动作单元速查</h2><p>点一个，看它单独动是什么样。</p><div class="opt">${P.map(a=>`<button data-a="tp" data-i="${a}" aria-pressed="${Kit.S.x.tp==a}"><b>AU${a} ${AU[a][0]}</b><br><span class="sm">${AU[a][1]}。${AU[a][2]}。${AU[a][3]?`<span class="mut">${AU[a][3]}。</span>`:''}</span></button>`).join('')}</div>
  <h2>典型组合</h2><div class="opt">${EK.map(k=>`<button data-a="te" data-e="${k}"><b>${EX[k][0]}</b>　${codeOf(EX[k][1])}<br><span class="sm">${EX[k][2]}。</span></button>`).join('')}</div>
  <h2>用 OpenFace 时怎么对上</h2><p><b>AU12_r</b> 是强度，0 到 5；<b>AU12_c</b> 是有没有，0 或 1。编号和这里一样，小于 10 的前面补 0，比如 AU04_r。眨眼给的是 AU45，AU28（抿进嘴唇）只有“有没有”。</p><p>它没有这里的 AU18 和 AU24，抿嘴这一类给的是 AU23。</p>
  <h2>三个容易犯的错</h2><ul><li>把一直不变的长相当成表情。先看放松时的脸。</li><li>把说话时的口型当成表情。先对一下说话的时间段。</li><li>把动作直接写成心情。先写动作，再写可能的原因。</li></ul>
  <h2>资料</h2><ul class="sm"><li><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC6640856">Barrett 等 2019：表情能不能看出情绪</a></li><li><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC3296074/">Shen 等 2012：微表情持续多久</a></li><li><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC6158306">Burgoon 2018：为什么微表情不适合抓说谎</a></li><li><a href="https://web.williams.edu/Psychology/Faculty/Kassin/files/Jordan%20et%20al%20(2019)%20-%20METT.pdf">Jordan 等 2019：微表情训练与识谎</a></li></ul>
  <p class="mut sm">三维脸用的是 <a href="https://github.com/ICT-VGL/ICT-FaceKit">ICT-FaceKit</a>（MIT 许可，USC Institute for Creative Technologies），是平均出来的脸，不是真人。动作是近似的，正式做 FACS 编码要看官方手册并通过考试。</p>`;
/* ---------- 接上 ---------- */
const x=()=>Kit.S.x;TL.tint=setTint;const on={...TL.on,front(){Face.front()},side(){Face.turn(.75,0)},tint(){setTint(!tint)},
 play(){const w=Kit.step().w;setTint(false);Face.flash(EX[w.e][1],w.on,w.hold,()=>{if(w.k=='flash'){if(!Kit.R.w.seen){Kit.R.w.seen=1;Kit.draw()}}else Kit.ok(w.hold<200?'很快吧。多点几次，看能不能认出是惊讶。':'起、停、落，大约一秒半。')})},
 slow(){const w=Kit.step().w;Face.flash(EX[w.e][1],400,900,()=>{Kit.R.w.seen=1;Kit.draw()})},
 fl(d){const w=Kit.step().w;Kit.R.pick.push(d.e);if(d.e==w.e)Kit.ok(`对，${EX[d.e][2]}。`);else Kit.no('不是，再放一次看看。')},
 lv(d){x().lv=+d.i;newQ();Kit.draw()},pk(d){const a=+d.i,n=Object.keys(Q.set).length;if(Q.pick.includes(a))Q.pick=Q.pick.filter(v=>v!=a);else{if(Q.pick.length>=n)Q.pick.shift();Q.pick.push(a)}Kit.draw()},
 sub(){Q.done=true;Q.good=Q.pick.every(a=>a in Q.set);const s=x().au||[0,0];x().au=[s[0]+Q.good,s[1]+1];setTint(true);Kit.draw()},nq(){newQ();Kit.draw()},tintq(){setTint(!tint);Kit.draw()},
 fgo(){if(Face.busy)return;F.n=(F.n||0)+1;const on=Math.min(80,SP[x().sp||0]*.4),hold=SP[x().sp||0],fin=()=>{if(F.st=='wait')F.st='ask';if(Kit.S.tab=='mic')Kit.draw()},m=x().mm||0;if(!m)return Face.flash(EX[F.e][1],on,hold,fin);const at=700+Math.random()*1300;Face.play(t=>{const b=m==1?{12:.42,6:.2}:TL.talk(t),e=t-at,u=e<0?0:e<on?e/on:e<on+hold?1:e<on*2+hold?1-(e-on-hold)/on:0;return{au:TL.mix(b,EX[F.e][1],u),head:[Math.sin(t/900)*.12,Math.sin(t/700)*.05,0]}},3200,fin)},
 mm(d){x().mm=+d.i;newF();Kit.draw()},
 fpk(d){const s=x();F.pick=d.e;F.st='done';const g=d.e==F.e,t=s.mic=s.mic||{},r=t[F.e]=t[F.e]||[0,0];r[0]+=g;r[1]++;const i=s.sp||0;if(g){if(F.n==1){s.best=Math.max(s.best??0,i);s.run=(s.run||0)+1;if(s.run>=2){s.sp=Math.min(SP.length-1,i+1);s.run=0}}}else{s.run=0;s.sp=Math.max(0,i-1)}cap('');Kit.draw()},
 fnext(){newF();Kit.draw()},fslow(){Face.flash(EX[F.e][1],400,900)},fhold(){setTint(true);Face.set(EX[F.e][1])},
 cs(d){C.peek=d.v=='1';Face.set(C.peek?C.t:C.u);cap(C.peek?'目标':'你捏的');Kit.draw()},cnew(){newC();Kit.draw(1)},cone(){C.one=!C.one;Kit.draw()},cck(){C.score=score();C.peek=false;Face.set(C.u);cap('你捏的');if(C.score>=80)x().copy=(x().copy||0)+1;Kit.draw(1)},
 ex(d){free={...EX[d.e][1]};if(Object.keys(free).some(k=>/[LR]$/.test(k)))link=false;Face.set(free);Kit.draw()},clr(){free={};Face.set({});Kit.draw()},link(){link=!link;if(link){const o={};for(const k in free)o[parseInt(k)]=Math.max(o[parseInt(k)]||0,free[k]);free=o;Face.set(free)}Kit.draw()},
 fr(){const f={...free};setTint(false);Face.flash(f,60,150,()=>Face.set(f))},tp(d){x().tp=+d.i;setTint(true);Face.set({[d.i]:1});Kit.draw()},te(d){setTint(true);Face.set(EX[d.e][1])}};
document.addEventListener('input',e=>{const k=e.target.dataset?.k;if(!k)return;const v=e.target.value/100;e.target.nextElementSibling.textContent=e.target.value;const t=Kit.S.tab;
  if(t=='les'){cur[k]=v;Face.set(cur)}else if(t=='copy'){if(/L$/.test(k)){const n=parseInt(k);if(C.u[n]!=null){C.u[n+'R']=C.u[n];delete C.u[n]}}else{delete C.u[k+'L'];delete C.u[k+'R']}C.u[k]=v;C.peek=false;C.score=null;cap('你捏的');for(const b of document.querySelectorAll('[data-a=cs]'))b.setAttribute('aria-pressed',b.dataset.v=='0');Face.set(C.u)}
  else{if(/[LR]$/.test(k)){const n=parseInt(k);if(free[n]!=null){free[n+'L']=free[n+'R']=free[n];delete free[n]}}else{delete free[k+'L'];delete free[k+'R']}free[k]=v;Face.set(free);$('code').textContent=codeOf(free)}});
document.addEventListener('change',e=>{if(e.target.dataset?.k&&Kit.S.tab=='les')check()});
const begin=()=>{Face.init($('cv'));$('wait').remove();
Kit.boot({key:'face-coach-1',les:LES,tabs:[['les','课程'],['au','认动作'],['mic','微表情'],['mark','标时间'],['copy','照着做'],['free','自由捏'],['tips','速查']],state:{x:{}},widget,on,view:{mark:()=>TL.view(),au:vau,mic:vmic,copy:vcopy,free:vfree,tips:vtips},last:'<button data-a="tab" data-v="au">去练认动作</button>',
 enter(s){cur={};for(const k in s.set||{})cur[k]=s.set[k];setTint(!s.notint);Face.set(cur);if(s.pose)Face.pose(...s.pose);else Face.front();cap('')},leave(){Face.set({12:.7,6:.5})},
 tab(t){cap('');Face.stop();Face.front();if(t=='au')newQ();if(t=='mic')newF();if(t=='mark')TL.fresh();if(t=='copy')newC();if(t=='free'){setTint(true);Face.set(free)}if(t=='tips'){setTint(true);Face.set(x().tp?{[x().tp]:1}:{})}}})};
requestAnimationFrame(()=>setTimeout(()=>{try{begin()}catch(e){$('wait').textContent='这台设备打不开三维画面：'+e.message;console.error(e)}},30));
}

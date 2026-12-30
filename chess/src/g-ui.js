{
/* ===== 五子棋 ===== */
const $=i=>document.getElementById('g-'+i),E=GEngine(),{nm,sq,cls}=E,M=E.M,CN=['','黑','白'],sp=s=>s?s.split(' '):[];
const LAB=[...'ABCDEFGHIJKLMNO'];
const LINES=(()=>{let d='';for(let i=0;i<15;i++)d+=`M.5 ${i+.5}H14.500M${i+.5} .5V14.500`;return`<svg class="ln" viewBox="0 0 15 15" aria-hidden="true"><path d="${d}" fill="none" stroke="#14172b" stroke-width=".04"/>${[[3,3],[11,3],[7,7],[3,11],[11,11]].map(([x,y])=>`<circle cx="${x+.5}" cy="${y+.5}" r=".12" fill="#14172b"/>`).join('')}</svg>`})();
function Board(el,tap){
  el.innerHTML=`<div class="frame gf"><div class="gr" aria-hidden="true">${LAB.map((_,i)=>`<span>${15-i}</span>`).join('')}</div><div class="bd gb">${LINES}${LAB.map((_,r)=>LAB.map((c,x)=>`<button data-s="${sq(c+(15-r))}" tabindex="-1"></button>`).join('')).join('')}</div><div class="gl" aria-hidden="true">${LAB.map(c=>`<span>${c}</span>`).join('')}</div></div>`;
  const bd=el.querySelector('.bd'),bs=[...bd.querySelectorAll('button')];bs[112].tabIndex=0;
  bd.onclick=e=>{const c=e.target.closest('button');if(c){for(const x of bs)x.tabIndex=-1;c.tabIndex=0;tap(+c.dataset.s)}};
  bd.onkeydown=e=>{const d={ArrowUp:-15,ArrowDown:15,ArrowLeft:-1,ArrowRight:1}[e.key],i=bs.indexOf(document.activeElement);if(d&&i>=0){e.preventDefault();const t=bs[i+d];if(t){bs[i].tabIndex=-1;t.tabIndex=0;t.focus()}}};
  return(o={})=>{const marks=new Map((o.marks||[]).map((s,i)=>[s,i+1]));for(const c of bs){const s=+c.dataset.s,p=E.b[s];let cl='',h=p?`<b class="st s${p}${o.last===s?' lt':''}"></b>`:'';
    if(o.win?.includes(s))cl+=' ring op';else if(o.my?.includes(s))cl+=' ring my';else if(o.op?.includes(s))cl+=' ring op';
    const t=o.tint?.[s];if(t){cl+=' tint';c.style.setProperty('--t',t>0?'#0a49ff':'#e01020');c.style.setProperty('--o',Math.min(.7,Math.abs(t)))}else{c.style.removeProperty('--t');c.style.removeProperty('--o')}
    if(o.ghost===s)h=`<b class="st s${o.side} gh"></b>`;else if(marks.has(s))h+=`<em class="${marks.get(s)==(o.on||0)+1?'on':''}">${marks.get(s)}</em>`;
    c.className=cl;if(c._h!==h){c.innerHTML=h;c._h=h}c.setAttribute('aria-label',nm(s)+(p?' '+CN[p]+'子':' 空')+(marks.has(s)?`，建议 ${marks.get(s)}`:''))}}}
/* ---------- 引擎线程 ---------- */
let W=null,rid=0;const wait={};
const boot=()=>{if(W!==null)return;try{W=new Worker(URL.createObjectURL(new Blob([`const E=(${GEngine})();onmessage=e=>{const d=e.data;postMessage({id:d.id,r:d.h?E.hard(d.f,d.ms):E.analyse(d.f,d.ms,d.d,d.only)})}`],{type:'text/javascript'})));W.onmessage=e=>{wait[e.data.id]?.(e.data.r);delete wait[e.data.id]};W.onerror=()=>{W=false;for(const k in wait)wait[k](null)}}catch(e){W=false}};
const E2=GEngine(),local=(f,ms,d,only)=>new Promise(r=>setTimeout(()=>r(E2.analyse(f,Math.min(ms,350),d,only)),30));
const think=(f,ms,d,only)=>W?new Promise(r=>{const id=++rid;wait[id]=x=>x?r(x):local(f,ms,d,only).then(r);W.postMessage({id,f,ms,d,only})}):local(f,ms,d,only);
const hardLocal=f=>new Promise(r=>setTimeout(()=>r(E2.hard(f,1200)),30));
const thinkHard=f=>W?new Promise(r=>{const id=++rid;wait[id]=x=>x?r(x):hardLocal(f).then(r);W.postMessage({id,f,ms:3500,h:1})}):hardLocal(f);
/* ---------- 解说 ---------- */
const DR=['横','斜','竖','斜'],SN={9:'连五',8:'活四或双四',7:'四三',6:'双三',5:'冲四',4:'活三'};
function explain(s,c=E.turn){const o=3-c,k=cls(s,c),z=cls(s,o),L=E.lines(s,c),r=[],add=(key,t)=>r.push({k:key,t}),dn=v=>L.map((x,d)=>x==v?DR[d]:'').filter(Boolean).join('、'),opp5=E.five(o);
  if(!E.n)return[{k:'open',t:'下在正中心「天元」，往每个方向都有发展空间。'}];
  if(k==9)return[{k:'mate',t:'连成五子，直接赢棋！'}];
  if(z==9)add('must','必须挡：对方下一步就能在这里连成五子。');
  if(k==8)add('win',L.includes(6)?`形成活四：两头都能成五，对方只能挡一头，${opp5&&z!=9?'不过要先处理对方的四。':'下一步必胜。'}`:'双四：同时有两个地方能成五，对方只能挡一个。');
  else if(k==7)add('win','四三：一条线冲四，另一条线活三。对方去挡四，你就把活三变成活四。');
  else if(k==6)add('win','双三：同时做出两个活三，对方很难两个都挡住。');
  else if(k==5){E.make(s);const f=E.spots(c,9)[0];E.unmake();add('four',`冲四（${dn(5)}线），逼对方必须挡在 ${f?nm(f):'成五点'}。`)}
  else if(k==4)add('three',`形成活三（${dn(4)}线），对方不应对，你下一步就成活四。`);
  if(z==8)add('def','防守：让对方下到这里就会成活四或双四，再挡就晚了。');else if(z==7||z==6)add('def',`抢占对方的要点：让给对方就是${SN[z]}。`);else if(z==5&&k<7)add('def2','堵住对方能冲四的方向。');else if(z==4)add('def2','顺便限制对方：对方下在这里能做出活三。');
  if(k<4){const n=L.filter(x=>x>1).length;if(n>1)add('link',`一步连起 ${n} 条线，给后面的双三、四三做准备。`);else if(L.includes(2))add('link',`和自己的子连成活二（${dn(2)}线），下一步可以做活三。`);else if(L.includes(3))add('link','连成三个，但有一头被堵，留着配合别的进攻。')}
  if(!r.length)add('quiet',z?'贴近对方的棋子，限制它的发展。':'占住开阔的位置，为后面的配合留空间。');return r.slice(0,3)}
const DIRN={open:'第一步，想想哪个位置往四面八方都能发展。',mate:'你这一步就能连成五个！横、竖、斜都看一遍。',must:'对方快连成五个了，先挡。',win:'有一步棋能让对方挡不过来，找两条线的交叉点。',four:'可以逼对方一下：找能冲四的地方。',three:'找一个能做出活三的点，逼对方来挡。',def:'对方有个很危险的点，先别让它下到。',def2:'看看对方最想下在哪里，抢先占住。',link:'没有急事。找一个能同时连上自己几个子的点。',quiet:'没有急事。看看哪里最开阔。'};
const wp=s=>s>M-500?1:s<500-M?0:1/(1+Math.pow(10,-s/600)),mateN=s=>Math.ceil((M-Math.abs(s))/2);
const GN=['好棋','可以','不够准确','失误','大漏着'];
/* ---------- 对局 ---------- */
const KEY='gomoku-coach-1';let S={mv:[],me:1,lvl:2,think:false,ctl:false,les:0,task:0,done:[]};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}},mvs=()=>S.mv.map(x=>x.u);
let sel=0,A=null,Ak='',cand=0,rev=3,busy=false,pause=false,tok=0,lastEv=0,pend=null;
const quiet=()=>S.think&&rev<1; // 不给提示：棋盘和文字都不透露危险与机会
const GL=AT.light(()=>{draw();if(!sel)idle()}),dark=()=>S.think&&!GL.on; // 不给提示时，棋盘标记亮几秒就收起
const spot=()=>{AT.clear($('b1'));if(!S.think||!A||rev<2)return;const s=sq(top3()[cand].u);if(rev>2){AT.see($('b1'),top3().map(x=>sq(x.u)));return}AT.flash($('b1'),AT.near(E.X(s),E.Y(s),15,0,0,2).map(([x,y])=>sq(LAB[x]+(y+1))),'area',5000)};
const replay=()=>E.set(mvs()),B1=Board($('b1'),tap),B2=Board($('b2'),ltap),say=t=>{$('say').textContent=t};
function over(){const l=S.mv.at(-1);if(l&&E.won(sq(l.u)))return l.me?['连成五子，你赢了！','漂亮。看看最后几步是怎么让对方挡不过来的。']:['对方连成五子','看看下面的复盘，多半是漏看了对方的活三或四。'];return E.n>224?['平局','棋盘下满了，没有人连成五子。']:null}
const top3=()=>A?A.list.slice(0,3).filter((y,i)=>!i||y.s>A.list[0].s-250&&y.s>500-M):[];
function draw(){replay();const l=S.mv.at(-1),mine=E.turn==S.me&&!S.over,o={last:l&&sq(l.u),side:S.me};
  if(S.over&&l)o.win=E.winLine(sq(l.u));
  if(S.ctl&&!S.over){o.tint={};const mx=E.ALL.map(s=>E.b[s]?[s,0,0]:[s,E.val(s,S.me),E.val(s,3-S.me)]),q=v=>Math.min(.7,Math.log10(1+v)/6.5);for(const[s,a,z]of mx)if(a+z>40)o.tint[s]=a>=z?q(a):-q(z)}
  else if(mine&&!dark()){o.my=E.spots(3-S.me,E.five(3-S.me)?9:6);o.op=E.spots(S.me,E.five(S.me)?9:6).filter(s=>!o.my.includes(s))}
  if(sel)o.ghost=sel;if(mine&&A&&!S.ctl&&rev>2&&!dark()){o.marks=top3().map(x=>sq(x.u));o.on=cand}
  B1(o);$('undo').disabled=!S.mv.some(x=>x.me);$('put').disabled=!sel;$('ctl').setAttribute('aria-pressed',S.ctl)}
function idle(){if(S.over){say('这一局结束了。');return}say(E.turn!=S.me||busy?'对方正在想……':S.ctl?'蓝色是对你更有用的点，红色是对对方更有用的点。颜色越深越重要。':!dark()&&E.five(3-S.me)?'对方有四个了！赶紧看橙圈。':'轮到你了，点一个交叉点预览，再点一次落子。'+(dark()?'':'橙圈是对方的要点，绿圈是你的要点。'))}
function tap(s){if(S.over||pause||busy)return;replay();if(E.turn!=S.me)return;if(E.b[s]){sel=0;say(`${nm(s)} 已经有${CN[E.b[s]]}子了。`);draw();return}if(sel==s){human(s);return}
  sel=s;const f=E.five(3-S.me),w=explain(s)[0];say(quiet()?`选中 ${nm(s)}，再点一次落子。`:`${nm(s)}：${f&&cls(s,3-S.me)!=9&&cls(s,S.me)!=9?`注意，对方下一步就能在 ${nm(f)} 成五！`:w.t}再点一次落子。`);draw()}
async function human(s){const f=mvs(),k=f.join(),u=nm(s),my=++tok;sel=0;let a=Ak==k?A:null;const rec={u,me:1};S.mv.push(rec);S.over=null;busy=true;draw();
  if(E.won(s)){rec.g=0;rec.t='连成五子，直接赢棋！';S.over=over();busy=false;save();draw();coach();idle();return}say('教练在看你这一步……');
  if(!a)a=await(pend&&pend.k==k?pend.p:think(f,700,12));if(my!=tok)return;let e=a.list.find(x=>x.u==u);
  if(!e){const z=await think(f,500,Math.max(1,a.depth),u);if(my!=tok)return;e=z.list[0]}
  const best=a.list.reduce((x,y)=>y.s>x.s?y:x),tp=Math.max(best.s,e.s),l=wp(tp)-wp(e.s);rec.g=tp>M-500&&e.s<M-500?(e.s>600?1:e.s>-300?2:3):tp<500-M?0:l<.05?0:l<.12?1:l<.21?2:l<.34?3:4;E.set(f);
  if(rec.g<2)rec.t=explain(s)[0].t;else{const bt=explain(sq(best.u))[0].t;let r='';if(e.pv[0]){E.make(s);const q=sq(e.pv[0]),z=cls(q,E.turn);r=z==9?`对方下 ${e.pv[0]} 就连成五子了。`:z>5?`对方可以下 ${e.pv[0]}，形成${SN[z]}，你很难挡住。`:e.s<500-M?`对方从 ${e.pv[0]} 开始连续进攻，${mateN(e.s)} 步内能赢。`:e.s>-300?'局面没坏，但错过了更好的机会。':`对方走 ${e.pv[0]} 会占到主动。`;E.unmake()}
    rec.t=(best.s>M-500?`你错过了 ${mateN(best.s)} 步内必胜的机会。`:'')+(rec.g>2?r:'')+`更好的是 ${best.u}：${bt}`}
  busy=false;save();if(rec.g>=3&&best.s>-1500){pause=true;draw();coach();say('先别急，看看这步的问题。');return}coach();reply()}
async function reply(){const my=++tok;pause=false;replay();const o0=over();if(o0){S.over=o0;save();draw();coach();idle();return}busy=true;idle();draw();coach();const t0=Date.now(),f=mvs(),u=S.lvl<3?E2.quick(f,S.lvl):(await(S.lvl>3?thinkHard(f):think(f,1000,12))).list[0].u;
  await new Promise(r=>setTimeout(r,Math.max(0,550-(Date.now()-t0))));if(my!=tok)return;S.mv.push({u,t:`对方下在 ${u}。`});busy=false;save();turn()}
async function turn(){replay();S.over=over();A=null;cand=0;rev=S.think?0:3;GL.off();sel=0;save();draw();coach();idle();if(S.over)return;if(E.turn!=S.me){reply();return}
  const my=++tok,f=mvs(),p=think(f,1000,12);pend={k:f.join(),p};const a=await p;if(my!=tok)return;A=a;Ak=f.join();draw();coach()}
function undo(){if(!S.mv.some(x=>x.me))return;tok++;busy=pause=false;S.over=null;while(S.mv.length&&!S.mv.pop().me);turn()}
/* ---------- 全局面板 ---------- */
function threat(){if(quiet())return'';const o=3-S.me,f=E.spots(o,9),k=E.spots(o,8),d=E.spots(o,6),N=a=>a.slice(0,3).map(nm).join('、');return f.length?`<b>对方有四了，必须挡在 ${N(f)}。</b>`:k.length?`<b>注意，对方下一步能在 ${N(k)} 成活四或双四。</b>`:d.length?`对方在 ${N(d)} 有双重进攻的要点，要留意。`:'暂时没有直接威胁。'}
function evText(s){if(s>M-500)return`你能在 ${mateN(s)} 步内赢`;if(s<500-M)return`对方能在 ${Math.max(1,mateN(s))} 步内赢`;const a=Math.abs(s),w=s>0?'你':'对方';return a<160?'双方势均力敌':a<450?w+'稍占上风':a<1300?w+'明显占优':w+'胜势'}
function world(){const c=S.me,o=3-c,a=E.census(c),z=E.census(o),mine=E.turn==c,o9=E.spots(o,9),o8=E.spots(o,8),m9=E.spots(c,9),m8=E.spots(c,8),m6=E.spots(c,6),o6=E.spots(o,6),ct=q=>[['四',q.four],['活三',q.three],['眠三',q.s3],['活二',q.two]].filter(x=>x[1]).map(x=>`${x[0]} ${x[1]}`).join('，')||'还没有成形';
  const plan=!mine?'':m9.length?'你已经能连成五个，直接赢！':o9.length?'对方有四，什么都别想，先挡住。':m8.length?'你能做成活四或双四，这是必胜的机会。':o8.length?'对方有活三或双四的机会，先防守；或者用冲四一路逼着对方走。':m6.length?'你有双重进攻的要点，仔细找。':o6.length?'对方有双重进攻的要点，抢先占住，或者用活三抢主动。':E.n<8?'布局阶段：棋子挨着下，多走斜线，让每个子能连上两三条线。':a.two+a.three>z.two+z.three?'中盘，你的棋形更多：找两条线的交叉点，做双三或四三。':'中盘阶段：先看对方最想下哪里，挑一个既能挡又能连自己的点。';
  return{mine:ct(a),his:ct(z),plan,li:[[!o8.length&&!o9.length,'对方没有必须马上挡的棋'],[a.two+a.three+a.s3>1,'自己有两条以上能发展的线'],[m6.length>0,'找到了双重进攻的要点']],bad:o9.length?o9:o6,good:m9.length?m9:m6}}
function coach(){replay();const mine=E.turn==S.me&&!S.over,h=[],L=[...S.mv].reverse(),my=L.find(x=>x.me),op=L[0]&&!L[0].me?L[0]:null;
  if(S.over){const g=[0,0,0,0,0];S.mv.forEach(x=>x.me&&x.g!=null&&g[x.g]++);const ix=S.mv.map((x,i)=>({x,i})).filter(q=>q.x.me&&q.x.g>2).sort((a,b)=>b.x.g-a.x.g||a.i-b.i).slice(0,3);
    h.push(`<div><h2>${S.over[0]}</h2><p>${S.over[1]}</p><p>你这一局：好棋 ${g[0]}，可以 ${g[1]}，不够准确 ${g[2]}，失误 ${g[3]}，大漏着 ${g[4]}。</p><div class="row"><button class="go" data-a="new">再来一局</button>${S.lvl<4&&E.won(sq(S.mv.at(-1).u))&&S.mv.at(-1).me?`<button data-a="up">升到「${LV[S.lvl+1]}」再来</button>`:''}</div></div>`);
    if(ix.length)h.push('<div><h3>最值得重下的几步</h3>'+ix.map(q=>`<div class="verd bad"><b>第 ${q.i+1} 手 ${q.x.u}：${GN[q.x.g]}</b><p>${q.x.t}</p><button data-back="${q.i}">回到这一步重走</button></div>`).join('')+'</div>')}
  else{if(S.mv.length<2&&!S.done.length)h.push('<div class="verd"><p><b>只会连五个？</b>先花几分钟学活三、四三，下棋会完全不一样。</p><button data-a="les">去上入门课</button></div>');
    const x=[];if(my&&my.g!=null)x.push(`<div class="verd ${my.g>2?'bad':''}"><b>你下的 ${my.u}：${GN[my.g]}</b><p>${my.t}</p>${pause?'<div class="row" style="margin-top:8px"><button class="go" data-a="undo">重走这一步</button><button data-a="keep">就这么走</button></div>':''}</div>`);if(op)x.push(`<p>${op.t}${mine?threat():''}</p>`);if(x.length)h.push('<div>'+x.join('')+'</div>');
    if(mine){const seg=`${S.think&&rev>2&&A?'<div class="row"><button data-a="lit">在棋盘上再亮一次</button></div>':''}<div class="row"><button data-t="1" aria-pressed="${S.think}">不给提示</button><button data-t="0" aria-pressed="${!S.think}">直接给建议</button></div>`;
      if(!A)h.push(`<div><h2>${S.think?'先自己找一步':'正在分析局面……'}</h2>${seg}</div>`);
      else{const t3=top3(),c=t3[cand],w=explain(sq(c.u));lastEv=A.ev;let s;
        if(rev<3)s=`<h2>${rev<1?'先自己找一步':'提示'}</h2>${rev>0?`<p>方向：${DIRN[w[0].k]}</p>`:'<p>想不出来就点下面，一层一层给提示，棋盘上只亮几秒。</p>'}${rev>1?`<p>大概位置：<b>棋盘上亮起的那一块</b></p>`:''}<button class="go" data-a="more">${['给个方向','告诉我大概在哪','告诉我下在哪'][rev]}</button>${rev>0?'<button data-a="lit">再亮一次</button>':''}`;
        else{const nx=c.pv.length&&w[0].k!='mate'?`对方大概会下 ${c.pv[0]}`+(c.pv[1]?`，你再下 ${c.pv[1]}`:'')+'。':'';
          s=`<h2>建议：${c.u}</h2><ul class="why">${w.map(y=>`<li>${y.t}</li>`).join('')}${c.s>M-500&&w[0].k!='mate'?`<li>按这条路线，${mateN(c.s)} 步内就能赢。</li>`:''}${A.list[0].s<500-M?'<li>局面很难守了，这是抵抗最久的一步。</li>':''}</ul>${nx?`<p class="mut">往后看：${nx}</p>`:''}`+(t3.length>1?`<div class="cands">${t3.map((y,i)=>`<button data-c="${i}" aria-pressed="${i==cand}"><span>${i+1}. ${y.u}</span><span>${i?y.s>t3[0].s-70?'差不多好':'也可以':'首选'}</span></button>`).join('')}</div>`:'')}
        h.push(`<div>${s}${seg}</div>`)}}
    const g=world(),pw=Math.round(wp(lastEv)*100),nl=(a,e)=>a.length?a.slice(0,4).map(nm).join('、'):e;
    h.push(`<div>${S.think?'<details class="gv"><summary>纵观全局（点开看）</summary>':'<h2>纵观全局</h2>'}<div class="bar" role="img" aria-label="形势：${evText(lastEv)}"><span style="width:${pw}%;background:${S.me==1?'#262b45':'#fff'}"></span><span style="flex:1;background:${S.me==1?'#fff':'#262b45'}"></span></div><p><b>${evText(lastEv)}</b></p>${g.plan?`<p>${g.plan}</p>`:''}<p>你的棋形：${g.mine}<br>对方棋形：${g.his}</p><ul class="chk">${g.li.map(([y,t])=>`<li class="${y?'y':''}">${t}</li>`).join('')}</ul>${mine?`<div class="duo"><p class="${g.bad.length?'bad':''}"><b>对方的要点</b><br>${nl(g.bad,'暂时没有')}</p><p><b>你的要点</b><br>${nl(g.good,'暂时没有')}</p></div>`:''}${S.think?'</details>':''}</div>`)}
  if(S.mv.length)h.push(`<details class="kp"><summary>棋谱（${S.mv.length} 手）</summary><p class="log">${S.mv.map((x,i)=>`${i+1}.${x.u}${x.g>2?'？':''}`).join('　')}</p></details>`);
  const op_=[...$('coach').querySelectorAll('details[open]')].map(x=>x.className);$('coach').innerHTML=h.join('');for(const x of $('coach').querySelectorAll('details'))x.open=op_.includes(x.className)}
$('coach').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.c){cand=+d.c;GL.go();setTimeout(spot,30)}else if(d.t){S.think=d.t=='1';rev=S.think?0:3;cand=0;save()}else if(d.back){tok++;S.mv.length=+d.back;S.over=null;busy=pause=false;turn();return}
  else if(d.a=='more'||d.a=='lit'){if(d.a=='more')rev++;GL.go();setTimeout(spot,30)}else if(d.a=='undo'){undo();return}else if(d.a=='keep'){reply();return}else if(d.a=='les'){location.hash='gm-lessons';return}else if(d.a=='new'){fresh();return}else if(d.a=='up'){level(S.lvl+1);fresh();return}sel=0;draw();coach();idle()};
function fresh(){tok++;S.mv=[];S.over=null;S.me=+$('side').value;busy=pause=false;lastEv=0;$('set').hidden=true;$('new').setAttribute('aria-expanded',false);turn()}
$('undo').onclick=undo;$('put').onclick=()=>{if(sel&&!busy&&!pause&&!S.over){replay();human(sel)}};$('ctl').onclick=()=>{S.ctl=!S.ctl;sel=0;save();draw();idle()};$('new').onclick=()=>{const o=$('set').hidden;$('set').hidden=!o;$('new').setAttribute('aria-expanded',o)};$('start').onclick=fresh;
const LV=['','简单','一般','困难','非常难'],LT=['','会经常漏看，适合头几局','会挡也会攻，但算得不深','会往后算好几步','算得更深，会专门找连续进攻的杀棋，每步想几秒'];
function level(v){S.lvl=v;save();lvDraw()}
function lvDraw(){for(const x of $('lv').children)x.setAttribute('aria-pressed',+x.dataset.v==S.lvl)}
$('lv').onclick=e=>{const v=+e.target.closest('button')?.dataset.v;if(!v)return;level(v);say(`电脑改成「${LV[v]}」：${LT[v]}。${S.over?'下一局生效。':'从它的下一步开始生效。'}`);if(S.over)coach()};
for(const[a,z]of[['coach','b1'],['say','b1'],['ltxt','b2'],['lsay','b2']])AT.watch($(a),$(z),AT.coords($(z)));
/* ---------- 入门课 ---------- */
const LES=LESSONS;let ln=0,extra=[],lsel=0,ldone=false,llast=0,lk=0,hintOn=false,bad=0;const T=()=>LES[S.les].t[S.task];
function pos(){const t=T();E.stones(sp(t.b),sp(t.w));for(const s of extra)E.make(s)}
function good(s){const t=T();if(t.line)return nm(s)==sp(t.line)[ln];if(t.any)return sp(t.any).includes(nm(s));if(t.make)return t.make==9?cls(s,1)==9:cls(s,1)==t.make||t.make>5&&cls(s,1)>=t.make;E.make(s);const ok=!E.spots(2,8).length;E.unmake();return ok}
function lload(){ln=0;extra=[];lsel=0;ldone=false;llast=0;bad=0;lk++;pos();ldraw();ltext();$('lsay').textContent=T().g+' 点一次预览，再点一次落子。'}
function ldraw(){pos();const o={last:llast,side:1};if(lsel)o.ghost=lsel;if(hintOn&&!ldone){const s=E.ALL.find(s=>!E.b[s]&&good(s));if(s)o.op=[s]}if(ldone&&llast&&E.won(llast))o.win=E.winLine(llast);B2(o)}
function ltap(s){if(ldone||bad)return;pos();if(E.b[s])return;if(lsel!=s){lsel=s;ldraw();return}lsel=0;const ok=good(s),t=T();extra.push(s);llast=s;
  if(!ok){bad=1;ldraw();const k=lk;$('lsay').textContent=(t.no||'不是这一步。')+' 再试一次。';setTimeout(()=>{if(k!=lk)return;bad=0;extra.pop();llast=extra.at(-1)||0;ldraw()},1200);return}
  if(t.line){ln++;const l=sp(t.line);if(ln<l.length){hintOn=false;ldraw();$('lsay').textContent=t.why[(ln-1)/2]||'';bad=1;const k=lk;setTimeout(()=>{if(k!=lk)return;bad=0;const q=sq(l[ln++]);extra.push(q);llast=q;ldraw()},900);return}}
  ldone=true;hintOn=false;const id=S.les+'-'+S.task;if(!S.done.includes(id))S.done.push(id);save();$('lsay').textContent=t.ok;ldraw();ltext()}
function ltext(){const l=LES[S.les],t=T(),last=S.task==l.t.length-1,end=last&&S.les==LES.length-1;
  $('ltxt').innerHTML=`<h2>${S.les+1}. ${l.n}</h2>${l.p.map(x=>`<p>${x}</p>`).join('')}<p><b>练习 ${S.task+1}/${l.t.length}：</b>${t.g}</p><div class="row">${ldone?`<button class="go" data-l="next">${end?'学完了，去下棋':last?'下一课':'下一题'}</button>`:'<button class="go" data-l="hint">给我提示</button>'}<button data-l="re">重来</button></div>`;
  $('llist').innerHTML=LES.map((x,i)=>`<button data-i="${i}" aria-pressed="${i==S.les}"><span>${i+1}. ${x.n}</span><span>${x.t.every((_,j)=>S.done.includes(i+'-'+j))?'已学会':''}</span></button>`).join('')}
$('ltxt').onclick=e=>{const a=e.target.closest('button')?.dataset.l;if(!a)return;if(a=='hint'){hintOn=true;lsel=0;ldraw();return}hintOn=false;if(a=='next'){if(S.task<LES[S.les].t.length-1)S.task++;else if(S.les<LES.length-1){S.les++;S.task=0}else{S.les=S.task=0;save();location.hash='gm-play';return}save()}lload()};
$('llist').onclick=e=>{const b=e.target.closest('button');if(b){S.les=+b.dataset.i;S.task=0;hintOn=false;save();lload();$('b2').scrollIntoView({block:'nearest'})}};
/* ---------- 速查：x 己方 o 对方 * 要点 ---------- */
$('cheat').innerHTML=[['连五','赢了','横、竖、斜，连成五个就赢。','..xxxxx..'],['活四','下一步必胜','两头都空。对方只能挡一头。','.*xxxx*..'],['冲四','对方必须挡','只剩一个点能成五。用来逼对方走，别白白用掉。','.oxxxx*..'],['活三','对方必须应对','下一步能变成活四。看到对方有活三，马上处理。','..*xxx*..'],['跳活三','和活三一样危险','中间空一格，最容易漏看。空格是要害。','..xx*x...'],['眠三','暂时不急','一头被堵的三，只能变成冲四。留着凑四三。','.oxxx....'],['活二','发展的种子','两头开阔的两个子，下一步可以做活三。','...xx....']].map(([n,v,t,p])=>`<section class="card gc"><svg viewBox="0 0 9 1.400" aria-hidden="true"><path d="M0 .7H9${[...p].map((_,i)=>`M${i+.5} 0V1.400`).join('')}" stroke="#14172b" stroke-width=".04"/>${[...p].map((c,i)=>c=='.'?'':c=='*'?`<circle cx="${i+.5}" cy=".7" r=".2" fill="#1238c9"/>`:`<circle cx="${i+.5}" cy=".7" r=".42" fill="${c=='x'?'#1b1e33':'#fff'}" stroke="#14172b" stroke-width=".05"/>`).join('')}</svg><h2>${n}　${v}</h2><p>${t}</p></section>`).join('');
function show(v){for(const x of['play','lessons','cheats']){$('v-'+x).hidden=x!=v;$('t-'+x).setAttribute('aria-selected',x==v)}if(v=='lessons')lload();if(v=='play'){draw();coach()}}
function start(d){boot();let o=null;try{o=JSON.parse(localStorage.getItem(KEY))}catch(e){}if(d&&d.mv)o=d;if(o&&Array.isArray(o.mv)&&o.mv.every(x=>/^[A-O]([1-9]|1[0-5])$/.test(x.u)))S={...S,...o};if(!LES[S.les]?.t[S.task])S.les=S.task=0;
  const l=S.mv.at(-1);if(l&&l.me&&l.g==null)S.mv.pop();if(!S.h2){S.h2=1;S.think=true}if(!S.h3){S.h3=1;if(S.lvl<2)S.lvl=2}lvDraw();$('side').value=S.me;turn()}
self.GM={start,show,state:()=>S};
}

{
/* ===== 中国象棋 ===== */
const $=i=>document.getElementById('x-'+i),E=XEngine(),{nm,sq,F,TO,pts}=E,M=E.M,START='rnbakabnr/9/1c5c1/p1p1p1p1p/9/9/P1P1P1P1P/1C5C1/9/RNBAKABNR w - - 0 1';
const ty=s=>E.b[s]&7,cn=s=>E.name(E.b[s]),NM=new Map(),ref=s=>{const t=E.col(s,E.b[s]&8)+'路'+cn(s),o=NM.get(t);if(!o)NM.set(t,{s:[s],k:'at'});else if(!o.s.includes(s))o.s=[...o.s,s];return t},mv=m=>{const t=E.san(m);NM.set(t,{s:[F(m),TO(m)],k:'mv'});return t}; // NM：棋谱叫法 → 棋盘位置，每次重写教练栏时重建
const read=m=>{const f=F(m),t=TO(m),c=E.b[f]&8,k=ty(f),dy=(t>>4)-(f>>4),up=(c?-dy:dy)>0?'往前':'往后';const w=n=>c?` ${n} `:n;return`第${w(E.col(f,c))}路的${cn(f)}，`+(dy?k==2||k==3||k==4?`${up}${k==4?'跳':'走'}到第${w(E.col(t,c))}路`:`${up}走 ${Math.abs(dy)} 步`:`横走到第${w(E.col(t,c))}路`)};
const pc=p=>`<svg class="pc" viewBox="0 0 40 40" aria-hidden="true"><ellipse cx="20" cy="22" rx="18.500" ry="17.800" fill="#14172b" opacity=".35"/><circle cx="20" cy="19.500" r="18" fill="${p&8?'#262b45':'#fffaf0'}" stroke="${p&8?'#0a0c18':'#b3121d'}" stroke-width="1.600"/><circle cx="20" cy="19.500" r="14.800" fill="none" stroke="${p&8?'#f8e6bd':'#b3121d'}" stroke-width=".9"/><text x="20" y="27.200" text-anchor="middle" font-size="22" font-weight="700" fill="${p&8?'#f8e6bd':'#b3121d'}">${E.name(p)}</text></svg>`;
const LINES=(()=>{let d='';for(let y=0;y<10;y++)d+=`M.5 ${y+.5}H8.500`;for(let x=0;x<9;x++)d+=x%8?`M${x+.5} .5V4.500M${x+.5} 5.500V9.500`:`M${x+.5} .5V9.500`;d+='M3.500 .5L5.500 2.500M5.500 .5L3.500 2.500M3.500 7.500L5.500 9.500M5.500 7.500L3.500 9.500';
  let q='';for(const[x,y]of[[1,2],[7,2],[1,7],[7,7],[0,3],[2,3],[4,3],[6,3],[8,3],[0,6],[2,6],[4,6],[6,6],[8,6]])for(const i of[-1,1])for(const j of[-1,1])if(x+i>=0&&x+i<9)q+=`M${x+.5+i*.08} ${y+.5+j*.24}v${-j*.16}h${i*.16}`;
  return`<svg class="ln" viewBox="0 0 9 10" aria-hidden="true"><path d="${d}" fill="none" stroke="#14172b" stroke-width=".035"/><path d="${q}" fill="none" stroke="#14172b" stroke-width=".03"/><text x="2.500" y="5.180" text-anchor="middle" font-size=".52" fill="#14172b">楚河</text><text x="6.500" y="5.180" text-anchor="middle" font-size=".52" fill="#14172b">汉界</text></svg>`})();
function Board(el,tap){
  el.innerHTML='<div class="frame xf"><div class="xl" aria-hidden="true"></div><div class="bd xb"></div><div class="xl" aria-hidden="true"></div></div>';
  const bd=el.querySelector('.bd'),lab=el.querySelectorAll('.xl');let flip=null,cells={},prev='';
  const setup=f=>{flip=f;cells={};const o=[];for(let y=0;y<10;y++)for(let x=0;x<9;x++)o.push(f?y*16+8-x:(9-y)*16+x);
    bd.innerHTML=LINES+o.map(s=>`<button data-s="${s}"></button>`).join('')+'<svg class="ar" viewBox="0 0 9 10" aria-hidden="true"></svg>';for(const c of bd.querySelectorAll('button'))cells[c.dataset.s]=c;
    const r=[...'九八七六五四三二一'],k=[...'123456789'];lab[f?0:1].innerHTML=(f?[...r].reverse():r).map(x=>`<span>${x}</span>`).join('');lab[f?1:0].innerHTML=(f?[...k].reverse():k).map(x=>`<span>${x}</span>`).join('')};
  bd.addEventListener('click',e=>{const c=e.target.closest('button');if(c)tap(+c.dataset.s)});
  bd.addEventListener('keydown',e=>{const d={ArrowUp:-9,ArrowDown:9,ArrowLeft:-1,ArrowRight:1}[e.key],l=[...bd.querySelectorAll('button')],i=l.indexOf(document.activeElement);if(d&&i>=0){e.preventDefault();l[i+d]?.focus()}});
  let drag=-1;bd.addEventListener('pointerdown',e=>{if(e.pointerType=='mouse'){const c=e.target.closest('button');drag=c&&E.b[c.dataset.s]?+c.dataset.s:-1}});
  bd.addEventListener('pointerup',e=>{if(e.pointerType!='mouse'||drag<0)return;const c=document.elementFromPoint(e.clientX,e.clientY)?.closest?.('.xb button');if(c&&bd.contains(c)&&+c.dataset.s!=drag){tap(drag,1);tap(+c.dataset.s)}drag=-1});
  return(o={})=>{if(flip!==!!o.flip)setup(!!o.flip);const dots=new Map((o.dots||[]).map(d=>[d.s,d.bad]));
    for(const k in cells){const s=+k,c=cells[k],p=E.b[s];let cl='',h=p?pc(p):'';
      if(o.last?.includes(s))cl+=' last';if(o.sel===s)cl+=' sel';if(o.chk===s)cl+=' chk';if(o.my?.includes(s))cl+=' ring my';else if(o.op?.includes(s))cl+=' ring op';
      const t=o.tint?.[s];if(t){cl+=' tint';c.style.setProperty('--t',t>0?'#0a49ff':'#e01020');c.style.setProperty('--o',Math.min(.6,.18+Math.abs(t)*.13))}else{c.style.removeProperty('--t');c.style.removeProperty('--o')}
      if(o.stars?.includes(s))h+=STAR;if(dots.has(s))h+=`<u class="${dots.get(s)?'bad':''}"></u>`;
      c.className=cl;if(c._h!==h){c.innerHTML=h;c._h=h}
      c.setAttribute('aria-label',nm(s)+(p?' '+(p&8?'黑':'红')+E.name(p):' 空点')+(dots.has(s)?'，可以走':''))}
    const xy=s=>{const x=s&15,y=s>>4;return o.flip?[8.5-x,y+.5]:[x+.5,9.5-y]};
    bd.lastChild.innerHTML=(o.arrows||[]).map(([a,b])=>ARROW(xy(a),xy(b))).join('');
    if(o.anim&&prev!==o.anim+o.key&&!matchMedia('(prefers-reduced-motion:reduce)').matches){const a=xy(sq(o.anim)),t=sq(o.anim.slice(2)),z=xy(t),g=cells[t]?.querySelector('.pc');if(g){cells[t].style.zIndex=3;const an=g.animate([{transform:`translate(${(a[0]-z[0])/.94*100}%,${(a[1]-z[1])/.94*100}%)`},{transform:'none'}],{duration:240,easing:'ease-out'});an.onfinish=an.oncancel=()=>cells[t].style.zIndex=''}}
    prev=o.anim+o.key}}
const STAR='<svg class="star" viewBox="0 0 24 24"><path d="M12 2l3 6.700 7.200.7-5.400 4.900 1.500 7.200L12 17.800 5.700 21.500l1.500-7.200L1.800 9.400 9 8.700z" fill="#ffc93c" stroke="#14172b" stroke-width="1.600" stroke-linejoin="round"/></svg>';
const ARROW=([x1,y1],[x2,y2])=>{const L=Math.hypot(x2-x1,y2-y1),ux=(x2-x1)/L,uy=(y2-y1)/L,ex=x2-ux*.15,ey=y2-uy*.15,hx=ex-ux*.42,hy=ey-uy*.42,sx=x1+ux*.36,sy=y1+uy*.36;return`<path d="M${[[sx-uy*.08,sy+ux*.08],[hx-uy*.08,hy+ux*.08],[hx-uy*.26,hy+ux*.26],[ex,ey],[hx+uy*.26,hy-ux*.26],[hx+uy*.08,hy-ux*.08],[sx+uy*.08,sy-ux*.08]].map(p=>p.map(v=>v.toFixed(3)).join(' ')).join('L')}z" fill="#1238c9" stroke="#fff" stroke-width=".05" opacity=".9"/>`};
/* ---------- 引擎线程 ---------- */
let W=null,rid=0;const wait={};
const boot=()=>{if(W!==null)return;try{W=new Worker(URL.createObjectURL(new Blob([`const E=(${XEngine})();onmessage=e=>{const d=e.data;postMessage({id:d.id,r:E.analyse(d.f,d.ms,d.d,d.seen)})}`],{type:'text/javascript'})));W.onmessage=e=>{wait[e.data.id]?.(e.data.r);delete wait[e.data.id]};W.onerror=()=>{W=false;for(const k in wait)wait[k](null)}}catch(e){W=false}};
const E2=XEngine(),local=(f,ms,d,seen)=>new Promise(r=>setTimeout(()=>r(E2.analyse(f,Math.min(ms,350),d,seen)),30));
const think=(f,ms,d,seen)=>W?new Promise(r=>{const id=++rid;wait[id]=x=>x?r(x):local(f,ms,d,seen).then(r);W.postMessage({id,f,ms,d,seen})}):local(f,ms,d,seen);
/* ---------- 解说 ---------- */
const fm=v=>Math.round(v*10)/10;
function explain(m){
  const me=E.turn,op=me^8,f=F(m),t=TO(m),k=ty(f),c=E.b[t],r=[],nam=cn(f),cv=c?pts(t):0,cnm=c?cn(t):'',kn=op?'将':'帅',mk=me?'将':'帅',add=(key,s)=>r.push({k:key,t:s});
  const chk0=E.inCheck(),bad0=E.hang(me),opp0=E.hang(op).map(x=>x.s),mt0=chk0?0:E.mate1(op),sw=E.swing(m),mob0=E.reach(f).length,open=E.full<=12,ry=s=>me?9-(s>>4):s>>4,names=new Map(bad0.map(x=>[x.s,ref(x.s)]));
  E.make(m);const chk=E.inCheck(),leg=E.legal().length;
  if(!leg){E.unmake();return[{k:'mate',t:chk?`将死！对方的${kn}被攻击，又没有任何办法解除，这步直接赢棋。`:'困毙！对方没有任何合法走法，按规则判负，你赢了。'}]}
  const bad1=E.hang(me),opp1=chk?[]:E.hang(op),mt1=E.mate1(op),hits=E.reach(t).filter(s=>E.b[s]&&(E.b[s]&8)==op&&(ty(s)==1||pts(s)>pts(t)+.6||opp1.some(o=>o.s==s))),mob1=E.reach(t).length;
  if(cv){if(sw>=cv)add('win',`吃掉对方的${cnm}，对方吃不回来，净赚 ${fm(cv)} 分。`);else if(sw>=1)add('win',`用${nam}换对方的${cnm}，算下来净赚 ${fm(sw)} 分。`);else if(sw>-1)add('trade',`用${nam}换对方的${cnm}，双方价值相当。`);else add('sac',`吃掉对方的${cnm}，表面上亏一点，换来的是后续攻势。`)}
  if(chk0)add('esc',r.length?'同时解除了将军。':k==1?`${mk}离开被攻击的位置，解除将军。`:'解除了将军。');
  if(mt0&&!mt1)add('nomate','防住了对方下一步就能将死你的威胁。');
  const saved=bad0.filter(x=>!bad1.some(y=>y.s==(x.s==f?t:x.s))&&!chk0);
  if(saved.length&&!(cv&&sw>=4)){const x=saved[0];add('save',x.s==f?`这个${nam}原来会被吃掉，走开后就安全了。`:`保护了${names.get(x.s)}，它原本会被对方占便宜地吃掉。`)}
  const lost=bad1.some(x=>x.s==t);
  if(chk)add('check','将军，对方必须先应对，主动权在你手里。');
  if(hits.length>1&&!lost)add('fork',`双攻：同时攻击对方的${hits.slice(0,3).map(s=>ty(s)==1?cn(s):ref(s)).join('和')}，很难两边都顾到。`);
  else{const nw=opp1.filter(o=>!opp0.includes(o.s));if(nw.length&&!lost)add('threat',`威胁下一步吃掉对方的${ref(nw[0].s)}。`)}
  if(k==4&&ry(f)==0&&open)add('dev','跳马。马从底线出来参战，也给旁边的车让出路。');
  if(k==5&&ry(f)==0&&((f&15)==0||(f&15)==8)&&open)add('rook','出车。车是最强的子，越早离开角落越好。');
  if(k==6&&(t&15)==4&&(f&15)!=4&&!cv&&open&&!chk)add('center',`炮架到中路，对准对方的中卒和${kn}，牵制对方整个中路。`.replace('中卒',op?'中卒':'中兵'));
  if((k==3&&(t&15)==4||k==2&&ry(t)>ry(f)&&(t&15)==4)&&!chk0&&!cv)add('guard',k==3?`${nam}往中间靠，两只${nam}互相照应，防守更稳。`:`补${nam}，在${mk}前面多一层保护。`);
  if(k==7&&!cv){if(ry(t)==5&&ry(f)==4)add('push',`${nam}过河了，从此能左右走，价值翻倍。`);else if(ry(t)==4&&[2,6].includes(t&15)&&open)add('dev',`挺${nam}，给后面的马让开路。`);else if(ry(t)>5)add('push',`过河的${nam}靠近九宫，能配合其他子进攻。`);else if(!r.length)add('push',`把${nam}往前推，准备过河。`)}
  if(k==5&&!r.length){let n=0;for(let y=0;y<10;y++)if(ty(y*16+(t&15))==7&&(E.b[y*16+(t&15)]&8)==me)n++;if(!n&&(f&15)!=(t&15))add('file','车占住没有自己兵挡着的竖线，可以直通对方阵地。')}
  E.unmake();
  if(!r.length)add('quiet',mob1>mob0?`${nam}换到更活跃的位置，能去的点从 ${mob0} 个增加到 ${mob1} 个。`:'稳健的一步：自己不丢子，也不给对方可乘之机。');
  return r.slice(0,3)}
const DIRN={mate:'这一步可以直接赢棋！看看哪些子能攻击到九宫。',win:'对方有个子没保护好，找找看你能吃到哪个。',trade:'可以考虑一次平等的交换。',sac:'这里有个大胆的走法，看看对方九宫附近。',esc:'你正被将军，先想怎么解除：吃掉、挡住、走开，或撤掉炮架。',nomate:'对方下一步想将死你，先防住。',save:'你有个子正被攻击，先照顾好它。',check:'看看能不能将军，抢到主动。',fork:'有机会一个子同时攻击两个目标。',threat:'找一步能制造威胁的棋。',dev:'看看马，怎么让它更活跃。',rook:'车还在角落里，把它开出来。',center:'想想怎么控制中路。',guard:'防守有点单薄，补一下士象。',file:'给车找一条通畅的竖线。',push:'看看哪个兵适合前进。',quiet:'没有急事。找一个位置最差的子，让它更活跃。'};
const wp=s=>s>M-500?1:s<500-M?0:1/(1+Math.pow(10,-s/500)),mateN=s=>Math.ceil((M-Math.abs(s))/2);
function verdict(A,u){const e=A.list.find(x=>x.u==u),top=Math.max(...A.list.map(x=>x.s)),l=wp(top)-wp(e.s);return{g:top>M-500&&e.s<M-500?(e.s>500?1:2):top<500-M?0:l<.03?0:l<.075?1:l<.14?2:l<.26?3:4,s:e.s,pv:e.pv}}
const GN=['好棋','可以','不够准确','失误','大漏着'];
/* ---------- 对局 ---------- */
const KEY='xiangqi-coach-1';let S={mv:[],me:0,lvl:1,think:false,ctl:false,les:0,task:0,done:[]};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
let sel=-1,A=null,Afen='',cand=0,rev=3,busy=false,pause=false,tok=0,lastEv=0,pend=null;
const quiet=()=>S.think&&rev<1; // 不给提示：棋盘和文字都不透露危险与机会
const GL=AT.light(()=>{draw();if(sel<0)idle()}),dark=()=>S.think&&!GL.on; // 不给提示时，棋盘标记亮几秒就收起
const spot=()=>{AT.clear($('b1'));if(!S.think||!A||rev<2)return;const u=A.list[cand].u;if(rev>2){AT.see($('b1'),[sq(u),sq(u.slice(2))]);return}AT.flash($('b1'),[sq(u)],'at',5000)};
function replay(){E.load(START);for(const x of S.mv)E.make(E.find(x.u));return E.fen()}
function hist(){const o={},l=[];E.load(START);const a=()=>{const k=E.key();o[k]=(o[k]|0)+1;l.push({k,c:E.inCheck(),t:E.turn})};a();for(const x of S.mv){E.make(E.find(x.u));a()}return[o,l]}
function over(){if(!E.legal().length){const w=E.turn!=S.me,c=E.inCheck();return w?[c?'将死，你赢了！':'困毙，你赢了！',c?'漂亮。对方的将帅被攻击，又没有办法解除。':'对方没有任何合法走法，按规则判负。']:[c?'你被将死了':'你被困毙了','看看下面的复盘，从关键失误那一步再来一次最能涨棋。']}
  if(E.thin())return['平局','双方都没有能过河进攻的子了。'];if(E.half>=120)return['平局','连续 60 回合没有吃子，按规则判和。'];
  const[o,l]=hist(),z=l.at(-1);if(o[z.k]>2){const i=l.findIndex(x=>x.k==z.k),g=l.slice(i+1),all=t=>{const q=g.filter(x=>x.t==t);return q.length&&q.every(x=>x.c)},he=all(S.me),i2=all(S.me^8);if(he&&!i2)return['对方长将，你赢了！','一直重复将军而不变招，按规则判负。'];if(i2&&!he)return['长将判负','你一直重复将军而没有变招。规则不允许长将，下次要换一步别的。'];return['平局','同一局面出现了三次，按规则判和。优势方要主动变招。']}return null}
const B1=Board($('b1'),tap),B2=Board($('b2'),ltap);
const TEACH=['h2e2','b2e2','h0g2','b0c2','i0h0','a0b0','g3g4','c3c4','h9g7','b9c7','i9h9','a9b9','g6g5','c6c5','c0e2','g0e2','c9e7','g9e7','h7e7'];
function draw(){replay();const u=S.mv.at(-1)?.u,mine=E.turn==S.me&&!S.over,o={flip:S.me==8,last:u?[sq(u),sq(u.slice(2))]:[],anim:u,key:S.mv.length};if(E.inCheck())o.chk=E.king(E.turn);
  if(sel>=0){o.sel=sel;o.dots=E.legal().filter(m=>F(m)==sel).map(m=>({s:TO(m),bad:!quiet()&&E.swing(m)<=-1}))}
  if(S.ctl){const a=E.count(S.me),b=E.count(S.me^8);o.tint={};for(const s of E.ALL)o.tint[s]=a[s]-b[s]}else if(mine&&!dark()){o.my=E.hang(S.me).map(x=>x.s);o.op=E.inCheck()?[]:E.hang(S.me^8).map(x=>x.s)}
  if(mine&&A&&sel<0&&!S.ctl&&rev>2&&!dark()){const x=A.list[cand];if(x)o.arrows=[[sq(x.u),sq(x.u.slice(2))]]}
  B1(o);$('undo').disabled=!S.mv.some(x=>x.me);$('ctl').setAttribute('aria-pressed',S.ctl)}
const say=t=>{$('say').textContent=t};
const MOVE=[,'将（帅）：在九宫里直走一步。','士（仕）：在九宫里斜走一步。','象（相）：走田字，不过河，田字中心有子就走不了。','马：走日字，前方紧挨着有子会被蹩腿。','车：横竖走任意步，不能越子。','炮：走路像车，吃子要隔着正好一个子。','兵（卒）：过河前只能前进一步，过河后还能左右走。'];
function idle(){if(S.over){say('这一局结束了。');return}say(E.turn!=S.me||busy?'对方正在想……':S.ctl?'蓝色是你控制得更多的位置，红色是对方更多。颜色越深差距越大。':E.inCheck()?'你被将军了！必须先解除。':'轮到你了，点一下棋子再点目标。'+(dark()?'':'橙圈是你有危险的子，绿圈是你能占便宜吃的子。'))}
function tap(s,force){if(S.over||pause||busy)return;replay();if(E.turn!=S.me)return;
  if(sel>=0&&sel!=s){const m=E.legal().find(m=>F(m)==sel&&TO(m)==s);if(m){human(m);return}}
  const p=E.b[s];if(p&&(p&8)==S.me&&(sel!=s||force)){sel=s;const l=E.legal().filter(m=>F(m)==s),bad=!quiet()&&l.some(m=>E.swing(m)<=-1);say(MOVE[p&7]+(l.length?`蓝点可以走${bad?'，红点也能走但会亏子':''}。`:E.inCheck()?'你正被将军，这个子帮不上忙。':'它现在没有能走的地方。'))}
  else{const was=sel;sel=-1;if(p&&(p&8)!=S.me)say(`这是对方的${E.name(p)}，值 ${(p&7)==1?'整局棋':pts(s)+' 分'}。${was>=0?'你选的子现在到不了那里。':MOVE[p&7]}`);else idle()}draw()}
async function human(m){const f=E.fen(),u=E.uci(m),san=mv(m),my=++tok;sel=-1;let a=Afen==f?A:null;const rec={u,san,me:1};S.mv.push(rec);S.over=null;busy=true;draw();say('教练在看你这一步……');
  if(!a)a=await(pend&&pend.f==f?pend.p:think(f,800,30));if(my!=tok)return;
  const v=verdict(a,u);E.load(f);const best=a.list.reduce((x,y)=>y.s>x.s?y:x),bm=E.find(best.u);rec.g=v.g;let txt='';
  if(v.g<2)txt=explain(E.find(u))[0].t;
  else{E.make(E.find(u));let r='';const rp=v.pv[0]&&E.find(v.pv[0]);if(rp){const sw=E.swing(rp),t=TO(rp),c=E.b[t];E.make(rp);const mt=!E.legal().length;E.unmake();
      r=mt?`对方可以走「${mv(rp)}」，直接将死你。`:v.s<500-M?`对方从「${mv(rp)}」开始，${mateN(v.s)} 步内能将死你。`:sw>=1&&c?`对方可以用${cn(F(rp))}吃掉你的${ref(t)}，你净亏 ${fm(sw)} 分。`:v.s>-60?'局面没坏，但错过了一个更大的机会。':`对方走「${mv(rp)}」就会占到便宜。`}
    E.unmake();txt=(best.s>M-500?'你错过了将死的机会。':v.g>2?r:'')+`更好的是「${mv(bm)}」：${explain(bm)[0].t}`}
  rec.t=txt;E.load(f);E.make(E.find(u));busy=false;save();const ov=over();replay();if(ov){S.over=ov;save();draw();coach();idle();return}
  if(v.g>=3&&v.s<M-500&&best.s>-700){pause=true;draw();coach();say('先别急，看看这步的问题。');return}coach();reply()}
async function reply(){const my=++tok;pause=false;busy=true;const[seen]=hist(),f=replay();idle();draw();coach();const t0=Date.now(),L=S.lvl,a=await think(f,[0,250,350,1000][L],[0,1,2,30][L],seen);if(my!=tok)return;
  const nz=[0,190,50,0][L],pick=a.list.map(x=>({u:x.u,s:x.s>M-500?(L==1&&Math.random()<.5?0:x.s):Math.max(x.s,-3000)+(Math.random()+Math.random()-1)*nz})).sort((x,y)=>y.s-x.s)[0];
  await new Promise(r=>setTimeout(r,Math.max(0,650-(Date.now()-t0))));if(my!=tok)return;replay();const m=E.find(pick.u),san=mv(m),c=E.b[TO(m)],t=`对方走了「${san}」${c?`，吃掉你的${E.name(c)}`:''}。`;S.mv.push({u:pick.u,san,t});busy=false;save();turn()}
async function turn(){let f=replay();const ov=over();S.over=ov;f=replay();A=null;cand=0;rev=S.think?0:3;GL.off();sel=-1;save();draw();coach();idle();if(ov)return;if(E.turn!=S.me){reply();return}
  const my=++tok,[seen]=hist();replay();const p=think(f,1000,30,seen);pend={f,p};const a=await p;
  if(+f.split(' ')[5]<=8&&a.list[0].s<M-500){const top=a.list[0].s,bn=y=>y.s+(TEACH.includes(y.u)&&y.s>top-30?70-3*TEACH.indexOf(y.u):0);a.list.sort((x,y)=>bn(y)-bn(x))}
  if(my!=tok)return;A=a;Afen=f;draw();coach()}
function undo(){if(!S.mv.some(x=>x.me))return;tok++;busy=pause=false;S.over=null;while(S.mv.length&&!S.mv.pop().me);turn()}
/* ---------- 全局面板 ---------- */
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function world(){const me=S.me,op=me^8,R=me?9:0,k=me?'将':'帅',ry=s=>me?9-(s>>4):s>>4;let my=0,his=0,big=0,g=0,og=0,cross=0,at=0;for(const s of E.ALL){const p=E.b[s];if(!p||(p&7)==1)continue;const t=p&7,v=pts(s);if((p&8)==me){my+=v;if(t==2||t==3)g++;if(t>3&&ry(s)>4)cross++;if(t>3)at++}else{his+=v;if(t==2||t==3)og++}if(t>3&&t<7)big+=v}
  my=fm(my);his=fm(his);const is=(n,t)=>E.b[sq(n+R)]==(t|me),nh=[is('b',4),is('h',4)].filter(Boolean).length,nr=[is('a',5),is('i',5)].filter(Boolean).length,ph=big<=27?2:E.full<=12&&nh+nr>1||E.full<=6?0:1;
  const mine=E.turn==me,bad=mine?E.hang(me):[],good=mine&&!E.inCheck()?E.hang(op):[],mth=mine&&!E.inCheck()?E.mate1(op):0;let li,plan;const sf=[!bad.length,'自己的子都有保护'];
  if(!ph){li=[[nh==0,`两匹马都跳出来（${2-nh}/2）`],[nr<2,'至少一个车离开角落'],sf];plan='开局阶段：跳马、出车、控制中路。每个子尽量只动一次，别让一个子来回跑。'}
  else if(ph==1){li=[sf,[g>=4,`士象齐全（${g}/4）`],[cross>=2,`有子过河进攻（${cross} 个）`]];plan=my-his>=4?'中局，你子力领先：可以主动换子，局面越简单，优势越容易变成胜利。':his-my>=4?'中局，你子力落后：尽量别换子，保持复杂，等对方出错。':og<3?'中局阶段：对方士象不全，九宫有漏洞。把车马炮集中到那一侧进攻。':'中局阶段：两三个子配合着攻同一处，单独一个子很难得手。'}
  else{const kc=(E.king(me)&15)==4;li=[[kc,`${k}占住中路，帮忙控制中线`],[cross>0,`有子过河进攻（${cross} 个）`],sf];plan=!at?'残局阶段：你没有能进攻的子了，守好九宫争取和棋。':my-his>=4?`残局，你占优势：先用车或炮吃掉对方的士象，再让兵和马靠近九宫，最后将死。`:`残局阶段：兵很宝贵，慢慢过河。${k}可以占中路，限制对方的${op?'将':'帅'}。`}
  if(mth)plan=`小心！对方下一步有「${E.as(op,()=>mv(mth))}」的将死威胁，必须先防。`;else if(mine&&E.inCheck())plan='你被将军了。办法有：吃掉将军的子、挡在中间、把将帅走开；如果是炮将军，还可以撤走炮架。';
  return{my,his,li,plan,bad,good}}
function evText(s){if(s>M-500)return`你能在 ${mateN(s)} 步内赢棋`;if(s<500-M)return`对方能在 ${Math.max(1,mateN(s))} 步内将死你`;const a=Math.abs(s),w=s>0?'你':'对方';return a<70?'双方势均力敌':a<220?w+'稍占上风':a<550?w+'明显占优':w+'胜势'}
function threat(){if(E.inCheck())return'<b>你被将军了。</b>';if(quiet())return'';if(E.mate1(S.me^8))return'<b>它想下一步将死你。</b>';const b=E.hang(S.me);return b.length?`<b>注意，你的${b.slice(0,2).map(x=>ref(x.s)).join('和')}有危险。</b>`:'暂时没有直接威胁。'}
function coach(){NM.clear();replay();const mine=E.turn==S.me&&!S.over,h=[],L=[...S.mv].reverse(),my=L.find(x=>x.me),op=L[0]&&!L[0].me?L[0]:null;
  if(S.over){const g=[0,0,0,0,0];S.mv.forEach(x=>x.me&&x.g!=null&&g[x.g]++);const ix=S.mv.map((x,i)=>({x,i})).filter(o=>o.x.me&&o.x.g>2).sort((a,b)=>b.x.g-a.x.g||a.i-b.i).slice(0,3);
    h.push(`<div><h2>${S.over[0]}</h2><p>${S.over[1]}</p><p>你这一局：好棋 ${g[0]}，可以 ${g[1]}，不够准确 ${g[2]}，失误 ${g[3]}，大漏着 ${g[4]}。</p><button class="go" data-a="new">再来一局</button></div>`);
    if(ix.length)h.push('<div><h3>最值得重下的几步</h3>'+ix.map(o=>`<div class="verd bad"><b>第 ${(o.i>>1)+1} 回合 ${esc(o.x.san)}：${GN[o.x.g]}</b><p>${esc(o.x.t)}</p><button data-back="${o.i}">回到这一步重走</button></div>`).join('')+'</div>')}
  else{if(!S.mv.length&&!S.done.length)h.push('<div class="verd"><p><b>不熟规则？</b>先花几分钟认识棋子，马腿、炮架这些最容易弄错。</p><button data-a="les">去上入门课</button></div>');
    const x=[];if(my&&my.g!=null)x.push(`<div class="verd ${my.g>2?'bad':''}"><b>你走的 ${esc(my.san)}：${GN[my.g]}</b><p>${esc(my.t)}</p>${pause?'<div class="row" style="margin-top:8px"><button class="go" data-a="undo">重走这一步</button><button data-a="keep">就这么走</button></div>':''}</div>`);
    if(op)x.push(`<p>${esc(op.t)}${mine?threat():''}</p>`);if(x.length)h.push('<div>'+x.join('')+'</div>');
    if(mine){const seg=`${S.think&&rev>2&&A?'<div class="row"><button data-a="lit">在棋盘上再亮一次</button></div>':''}<div class="row"><button data-t="1" aria-pressed="${S.think}">不给提示</button><button data-t="0" aria-pressed="${!S.think}">直接给建议</button></div>`;
      if(!A)h.push(`<div><h2>${S.think?'先自己找一步':'正在分析局面……'}</h2>${seg}</div>`);
      else{const c=A.list[cand],m=E.find(c.u),w=explain(m),top=A.list.slice(0,3).filter((y,i)=>!i||y.s>A.list[0].s-170);lastEv=Math.max(...A.list.map(y=>y.s));let s;
        if(rev<3)s=`<h2>${rev<1?'先自己找一步':'提示'}</h2>${rev>0?`<p>方向：${DIRN[w[0].k]}</p>`:'<p>想不出来就点下面，一层一层给提示，棋盘上只亮几秒。</p>'}${rev>1?`<p>该动的子：<b>${ref(F(m))}</b></p>`:''}<button class="go" data-a="more">${['给个方向','告诉我动哪个子','告诉我走到哪'][rev]}</button>${rev>0?'<button data-a="lit">再亮一次</button>':''}`;
        else{let nx='';if(c.pv.length&&w[0].k!='mate'){E.make(m);const r=E.find(c.pv[0]);if(r){nx=`对方大概会走「${mv(r)}」`;E.make(r);const z=c.pv[1]&&E.find(c.pv[1]);if(z)nx+=`，你再走「${mv(z)}」`;E.unmake();nx+='。'}E.unmake()}
          s=`<h2>建议：${mv(m)}</h2><p class="mut">读法：${read(m)}。</p><ul class="why">${w.map(y=>`<li>${y.t}</li>`).join('')}${c.s>M-500&&w[0].k!='mate'?`<li>按这条路线，${mateN(c.s)} 步内就能赢棋。</li>`:''}</ul>${nx?`<p class="mut">往后看：${nx}</p>`:''}`+(top.length>1?`<div class="cands">${top.map((y,i)=>`<button data-c="${i}" aria-pressed="${i==cand}"><span>${mv(E.find(y.u))}</span><span>${i?y.s>top[0].s-35?'差不多好':'也可以':'首选'}</span></button>`).join('')}</div>`:'')}
        h.push(`<div>${s}${seg}</div>`)}}
    const g=world(),pw=Math.round(wp(lastEv)*100),nl=(a,e)=>a.length?a.slice(0,3).map(z=>ref(z.s)).join('、'):e;
    h.push(`<div>${S.think?'<details class="gv"><summary>纵观全局（点开看）</summary>':'<h2>纵观全局</h2>'}<div class="bar ${S.me?'':'rd'}" role="img" aria-label="形势：${evText(lastEv)}"><span style="width:${S.me?100-pw:pw}%"></span></div><p><b>${evText(lastEv)}</b>　子力 你 ${g.my} 分，对方 ${g.his} 分</p><p>${g.plan}</p><ul class="chk">${g.li.map(([y,t])=>`<li class="${y?'y':''}">${t}</li>`).join('')}</ul>${mine?`<div class="duo"><p class="${g.bad.length?'bad':''}"><b>你的危险</b><br>${nl(g.bad,'没有子会被白吃')}</p><p><b>你的机会</b><br>${g.good.length?'可以吃对方 '+nl(g.good):'暂时没有便宜可占'}</p></div>`:''}${S.think?'</details>':''}</div>`)}
  if(S.mv.length)h.push(`<details class="kp"><summary>棋谱（${Math.ceil(S.mv.length/2)} 回合）</summary><p class="log">${S.mv.map((x,i)=>(i%2?'':`${i/2+1}. `)+esc(x.san)+(x.g>2?'？':'')).join('　')}</p></details>`);
  for(const x of[my,op])if(x)NM.set(x.san,{s:[sq(x.u),sq(x.u.slice(2))],k:'mv'});
  const op_=[...$('coach').querySelectorAll('details[open]')].map(x=>x.className);$('coach').innerHTML=h.join('');for(const x of $('coach').querySelectorAll('details'))x.open=op_.includes(x.className)}
$('coach').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.c){cand=+d.c;GL.go();setTimeout(spot,30)}else if(d.t){S.think=d.t=='1';rev=S.think?0:3;cand=0;save()}else if(d.back){tok++;S.mv.length=+d.back;S.over=null;busy=pause=false;turn();return}
  else if(d.a=='more'||d.a=='lit'){if(d.a=='more')rev++;GL.go();setTimeout(spot,30)}else if(d.a=='undo'){undo();return}else if(d.a=='keep'){reply();return}else if(d.a=='les'){location.hash='xq-lessons';return}else if(d.a=='new'){fresh();return}sel=-1;draw();coach();idle()};
AT.watch($('coach'),$('b1'),AT.names(NM));
function fresh(){tok++;S.mv=[];S.over=null;S.lvl=+$('lvl').value;S.me=+$('side').value;busy=pause=false;lastEv=0;$('set').hidden=true;$('new').setAttribute('aria-expanded',false);turn()}
$('undo').onclick=undo;$('ctl').onclick=()=>{S.ctl=!S.ctl;sel=-1;save();draw();idle()};$('new').onclick=()=>{const o=$('set').hidden;$('set').hidden=!o;$('new').setAttribute('aria-expanded',o)};$('start').onclick=fresh;
/* ---------- 入门课 ---------- */
const LES=LESSONS;let lf='',ln=0,lsel=-1,lst=[],ldone=false,llast='',lk=0,hintOn=false;const T=()=>LES[S.les].t[S.task];
function lload(){const t=T();lf=t.f||START;E.load(lf);lf=E.fen();lst=(t.stars||[]).map(sq);ln=0;lsel=-1;ldone=false;llast='';lk++;ldraw();ltext();$('lsay').textContent=t.g}
function ldraw(){E.load(lf);const o={sel:lsel>=0?lsel:undefined,stars:lst,last:llast?[sq(llast),sq(llast.slice(2))]:[],anim:llast,key:'l'+lk+lf};if(E.inCheck())o.chk=E.king(E.turn);if(lsel>=0)o.dots=E.legal().filter(m=>F(m)==lsel).map(m=>({s:TO(m)}));
  if(hintOn&&!ldone){const u=lhint();if(u&&u.length>2)o.arrows=[[sq(u),sq(u.slice(2))]];else if(u)o.op=[sq(u)]}B2(o)}
const red=()=>{const p=E.fen().split(' ');p[1]='w';return p.join(' ')};
function lhint(){const t=T();if(t.tap)return t.tap;if(t.any)return t.any[0];if(t.block)return t.block;if(t.line)return t.line[ln];
  if(t.mate||t.still)return E.legal().filter(m=>{E.make(m);const x=!E.legal().length&&E.inCheck()==!!t.mate;E.unmake();return x}).map(E.uci)[0];
  const f0=E.fen(),q=[[f0,'']],seen=new Set([f0.split(' ')[0]]);for(let i=0;i<q.length&&i<900;i++){const[f,u]=q[i];E.load(f);for(const m of E.legal()){const v=u||E.uci(m);if(lst.includes(TO(m))){E.load(f0);return v}E.make(m);const n=red();E.unmake();const k=n.split(' ')[0];if(!seen.has(k)){seen.add(k);q.push([n,v])}}}E.load(f0);return''}
function lwin(){ldone=true;hintOn=false;const id=S.les+'-'+S.task;if(!S.done.includes(id))S.done.push(id);save();$('lsay').textContent=T().ok;ldraw();ltext()}
function ltap(s,force){if(ldone)return;E.load(lf);const t=T();if(t.tap){if(nm(s)==t.tap)lwin();else $('lsay').textContent=t.no;return}
  if(lsel>=0&&lsel!=s){const m=E.legal().find(m=>F(m)==lsel&&TO(m)==s);if(m){lmove(m);return}}const p=E.b[s];lsel=p&&(p&8)==E.turn&&(lsel!=s||force)?s:-1;ldraw()}
function lmove(m){const t=T(),u=E.uci(m),f0=lf,kn=ty(F(m))==1;let ok=false,msg='';lsel=-1;E.make(m);llast=u;
  if(t.stars){lst=lst.filter(x=>x!=TO(m));lf=red();ldraw();if(!lst.length)lwin();else $('lsay').textContent=`还剩 ${lst.length} 颗星。`;return}
  const L=E.legal().length,ch=E.inCheck();if(t.any)ok=t.any.includes(u);if(t.block)ok=!kn;if(t.mate){ok=!L&&ch;msg=!L?'这是困毙，也能赢，不过这题要求将军。':ch?'将军了，但对方还能逃。':'这步没有将军。'}if(t.still){ok=!L&&!ch;if(ch)msg='这题不要将军，只要封住去路。'}
  if(t.line){ok=u==t.line[ln];if(ok){lf=E.fen();ln++;ldraw();if(ln>=t.line.length){lwin();return}$('lsay').textContent=t.why[(ln-1)/2]||'';const k=lk;setTimeout(()=>{if(k!=lk)return;E.load(lf);E.make(E.find(t.line[ln]));llast=t.line[ln];lf=E.fen();ln++;ldraw()},900);return}}
  lf=E.fen();ldraw();if(ok){lwin();return}const k=lk;$('lsay').textContent=(msg||t.no||'不是这一步。')+' 再试一次。';ldone=true;setTimeout(()=>{if(k!=lk)return;ldone=false;lf=f0;llast='';ldraw()},1200)}
function ltext(){const l=LES[S.les],t=T(),last=S.task==l.t.length-1,end=last&&S.les==LES.length-1;
  $('ltxt').innerHTML=`<h2>${S.les+1}. ${l.n}</h2>${l.p.map(x=>`<p>${x}</p>`).join('')}<p><b>练习 ${S.task+1}/${l.t.length}：</b>${t.g}</p><div class="row">${ldone&&S.done.includes(S.les+'-'+S.task)?`<button class="go" data-l="next">${end?'学完了，去下棋':last?'下一课':'下一题'}</button>`:'<button class="go" data-l="hint">给我提示</button>'}<button data-l="re">重来</button></div>`;
  $('llist').innerHTML=LES.map((x,i)=>`<button data-i="${i}" aria-pressed="${i==S.les}"><span>${i+1}. ${x.n}</span><span>${x.t.every((_,j)=>S.done.includes(i+'-'+j))?'已学会':''}</span></button>`).join('')}
$('ltxt').onclick=e=>{const a=e.target.closest('button')?.dataset.l;if(!a)return;if(a=='hint'){hintOn=true;lsel=-1;ldraw();return}hintOn=false;if(a=='next'){if(S.task<LES[S.les].t.length-1)S.task++;else if(S.les<LES.length-1){S.les++;S.task=0}else{S.les=S.task=0;save();location.hash='xq-play';return}save()}lload()};
$('llist').onclick=e=>{const b=e.target.closest('button');if(b){S.les=+b.dataset.i;S.task=0;hintOn=false;save();lload();$('b2').scrollIntoView({block:'nearest'})}};
/* ---------- 速查 ---------- */
{const X=[[1,'帅 / 将','无价','九宫里直走一步。不能和对方的将帅直接照面。',[[0,1],[0,-1],[1,0],[-1,0]]],[5,'车','9 分','横竖走任意步，全盘最强，要早点出动。',0],[6,'炮','4.5 分','走路像车。吃子（红点）必须隔着正好一个子。子多时强，残局变弱。',0,1],[4,'马','4 分','走日字。紧挨着的直线方向有子就被蹩腿。子少时更强。',[[1,2],[-1,2],[1,-2],[-1,-2],[2,1],[2,-1],[-2,1],[-2,-1]]],[3,'相 / 象','2 分','走田字对角，不过河。田字中心有子就走不了。',[[2,2],[-2,2],[2,-2],[-2,-2]]],[2,'仕 / 士','2 分','九宫里斜走一步，贴身保护将帅。',[[1,1],[-1,1],[1,-1],[-1,-1]]],[7,'兵 / 卒','1～2 分','每次一步，不能后退。过河前只能前进，值 1 分；过河后还能左右走，值 2 分。',[[0,1],[1,0],[-1,0]]]];
$('cheat').innerHTML=X.map(([k,n,v,t,m,cannon])=>{let d='';for(let i=0;i<7;i++)d+=`M.5 ${i+.5}H6.500M${i+.5} .5V6.500`;const L=m||[1,2,3].flatMap(i=>[[i,0],[-i,0],[0,-i],...(cannon?i<2?[[0,i]]:[]:[[0,i]])]),dot=(x,y,c)=>`<circle cx="${3.5+x}" cy="${3.5-y}" r=".26" fill="${c}"/>`,p=(x,y,q)=>`<g transform="translate(${3+x} ${3-y}) scale(.025)">${pc(q).replace(/<\/?svg[^>]*>/g,'')}</g>`;
  return`<section class="card"><svg class="xm" viewBox="0 0 7 7" aria-hidden="true"><path d="${d}" stroke="#14172b" stroke-width=".04"/>${L.map(([x,y])=>dot(x,y,'#1238c9')).join('')}${cannon?p(0,2,15)+dot(0,3,'#d3202e'):''}${p(0,0,k)}</svg><div><h2>${n}　${v}</h2><p>${t}</p></div></section>`}).join('')}
function show(v){for(const x of['play','lessons','cheats']){$('v-'+x).hidden=x!=v;$('t-'+x).setAttribute('aria-selected',x==v)}if(v=='lessons')lload();if(v=='play'){draw();coach()}}
function start(d){boot();let o=null;try{o=JSON.parse(localStorage.getItem(KEY))}catch(e){}if(d&&d.mv)o=d;if(o&&Array.isArray(o.mv)){try{const t={...S,...o};E.load(START);for(const x of t.mv){const m=E.find(x.u);if(!m)throw 0;E.make(m)}S=t}catch(e){}}
  if(!LES[S.les]?.t[S.task])S.les=S.task=0;const l=S.mv.at(-1);if(l&&l.me&&l.g==null)S.mv.pop();if(!S.h2){S.h2=1;S.think=true}$('lvl').value=S.lvl;$('side').value=S.me;turn()}
self.XQ={start,show,state:()=>S};
}

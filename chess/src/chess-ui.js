{
const $=i=>document.getElementById(i),E=Engine(),{nm,sq,F,TO,PR,FL}=E,START='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const CN=['','兵','马','象','车','后','王'],n2=s=>CN[E.b[s]&7]+' '+nm(s),M=E.M;
/* ---------- 棋子 ---------- */
const base='M11 39.5h23v-2.6c0-1.6-1.6-2.4-3.2-2.9H14.2c-1.6.5-3.2 1.3-3.2 2.9z';
const SH={1:['M22.5 7.6a5.4 5.4 0 0 1 3.7 9.4c1.5.2 2.5 1 2.5 2.4 0 1.9-1.5 2.9-3.1 3.1.6 4.8 2.2 8.2 5.2 11.5H14.2c3-3.3 4.6-6.7 5.2-11.5-1.6-.2-3.1-1.2-3.1-3.1 0-1.4 1-2.2 2.5-2.4a5.4 5.4 0 0 1 3.7-9.4z',''],
2:['M31.5 34H14.6c-.2-5.5 5.4-8 6.4-12.4-2.4 1.1-4.4 1.4-6 3.2-1 1.2-1.9 2.2-3.4 1.9-1.6-.3-3.3-1.9-3.1-3.9.2-2.2 3.4-5.6 4.4-8.6.5-1.5.4-2.8 1.4-4.2L13.9 5.4l5.3 3c8.600-.3 14.500 6.500 14.100 17.600-.1 3-1 5.500-1.800 8z','M21.500 12c5 2 7.700 6.800 7.600 13.500M16.900 14.300v.2M11 22.300v.2'],
3:['M22.5 9.300c5 3.600 7.800 7.600 7.800 11.300 0 2.500-1.200 4.200-3 5.200.5 3.200 1.700 5.600 3.500 8.200H14.200c1.800-2.600 3-5 3.500-8.200-1.800-1-3-2.700-3-5.200 0-3.700 2.800-7.700 7.800-11.300zM22.500 4.600a2.300 2.300 0 1 1-.01 0z','M25.500 14l-3.800 6.600M17.700 26h9.600'],
4:['M11.500 8h5.200v3.200h3.300V8h5v3.200h3.300V8h5.200v8.300L30 19.500 31 34H14l1-14.500-3.500-3.200z','M15 19.500h15'],
5:['M14.200 34C13.500 28.500 11 22 7.800 14.500l7.200 6.300 2-11.300 5.500 9.800 5.500-9.800 2 11.300 7.200-6.300C34 22 31.500 28.500 30.800 34zM7.500 10.300a2.300 2.300 0 1 1-.01 0zM16.700 5.500a2.300 2.300 0 1 1-.01 0zM28.300 5.500a2.300 2.300 0 1 1-.01 0zM37.500 10.300a2.300 2.300 0 1 1-.01 0z','M14 29.300q8.500-2.400 17 0'],
6:['M20.900 3.500h3.200v3h3v3.200h-3v3.600c1 .9 1.300 2 1 3.300 1.200-.8 2.600-1.200 4-1.200 3.900 0 6.900 2.800 6.900 6.800 0 5-4.600 8-5.200 11.800H14.200C13.600 30.200 9 27.200 9 22.200c0-4 3-6.800 6.900-6.800 1.400 0 2.800.4 4 1.200-.3-1.300 0-2.400 1-3.300V9.700h-3V6.500h3z','M22.500 17.500v8M14 29.300q8.500-2.400 17 0']};
$('defs').innerHTML='<clipPath id="hf"><path d="M24.500 0h21v45h-21z"/></clipPath>'+Object.entries(SH).map(([k,[d,l]])=>`<symbol id="p${k}" viewBox="0 0 45 45"><g stroke-linejoin="round" stroke-linecap="round" stroke-width="1.7"><path d="${d}${base}" fill="var(--pf)" stroke="var(--ps)"/><path d="${d}${base}" fill="var(--pd)" opacity=".13" clip-path="url(#hf)"/><path d="${l}" fill="none" stroke="var(--pd)"/><path d="M14.500 34h16" stroke="var(--pd)"/></g></symbol>`).join('');
const pc=(p,c='pc')=>`<svg class="${c} ${p&8?'b':'w'}" aria-hidden="true"><use href="#p${p&7}"/></svg>`;
/* ---------- 棋盘组件 ---------- */
let labels=true;
function Board(el,tap){
  el.innerHTML='<div class="frame"><div class="rk" aria-hidden="true"></div><div class="bd"></div><div class="fl" aria-hidden="true"></div></div>';
  const bd=el.querySelector('.bd');let flip=null,cells={},prev='';
  const setup=f=>{flip=f;cells={};const o=[];for(let y=0;y<8;y++)for(let x=0;x<8;x++)o.push(f?y*16+7-x:(7-y)*16+x);
    bd.innerHTML=o.map(s=>`<button data-s="${s}" class="${((s>>4)+s)&1?'':'d'}"></button>`).join('')+'<svg viewBox="0 0 8 8" aria-hidden="true"></svg>';
    for(const c of bd.children)if(c.dataset.s)cells[c.dataset.s]=c;
    const L=[...'abcdefgh'],N=[8,7,6,5,4,3,2,1];el.querySelector('.fl').innerHTML=(f?L.reverse():L).map(x=>`<span>${x}</span>`).join('');el.querySelector('.rk').innerHTML=(f?N.reverse():N).map(x=>`<span>${x}</span>`).join('')};
  bd.addEventListener('click',e=>{const c=e.target.closest('button');if(c)tap(+c.dataset.s)});
  bd.addEventListener('keydown',e=>{const d={ArrowUp:-8,ArrowDown:8,ArrowLeft:-1,ArrowRight:1}[e.key],i=[...bd.children].indexOf(document.activeElement);if(d&&i>=0){e.preventDefault();const t=bd.children[i+d];if(t&&t.dataset.s)t.focus()}});
  let drag=-1;bd.addEventListener('pointerdown',e=>{if(e.pointerType=='mouse'){const c=e.target.closest('button');drag=c&&E.b[c.dataset.s]?+c.dataset.s:-1}});
  bd.addEventListener('pointerup',e=>{if(e.pointerType!='mouse'||drag<0)return;const c=document.elementFromPoint(e.clientX,e.clientY)?.closest?.('.bd button');if(c&&+c.dataset.s!=drag){tap(drag,1);tap(+c.dataset.s)}drag=-1});
  return (o={})=>{ // o: flip,last,sel,dots,arrows,my,op,tint,stars,chk,anim
    if(flip!==!!o.flip)setup(!!o.flip);const dots=new Map((o.dots||[]).map(d=>[d.s,d.bad]));
    for(const k in cells){const s=+k,c=cells[k],p=E.b[s];let cl=((s>>4)+s)&1?'':'d',h='';
      if(o.last?.includes(s))cl+=' last';if(o.sel===s)cl+=' sel';if(o.chk===s)cl+=' chk';if(o.my?.includes(s))cl+=' ring my';else if(o.op?.includes(s))cl+=' ring op';
      const t=o.tint?.[s];if(t){cl+=' tint';c.style.setProperty('--t',t>0?'#0a49ff':'#e01020');c.style.setProperty('--o',Math.min(.62,.2+Math.abs(t)*.14))}else{c.style.removeProperty('--t');c.style.removeProperty('--o')}
      if(p){h=pc(p);if(labels)h+=`<i>${CN[p&7]}</i>`}
      if(o.stars?.includes(s))h+='<svg class="star" viewBox="0 0 24 24"><path d="M12 2l3 6.700 7.200.7-5.400 4.900 1.500 7.200L12 17.800 5.700 21.500l1.500-7.200L1.800 9.400 9 8.700z" fill="#ffc93c" stroke="#14172b" stroke-width="1.600" stroke-linejoin="round"/></svg>';
      if(dots.has(s))h+=`<u class="${dots.get(s)?'bad':''}"></u>`;
      c.className=cl;if(c._h!==h){c.innerHTML=h;c._h=h}
      c.setAttribute('aria-label',nm(s)+(p?' '+(p&8?'黑':'白')+CN[p&7]:' 空格')+(dots.has(s)?'，可以走':''))}
    const xy=s=>{const x=s&15,y=s>>4;return o.flip?[7.5-x,y+.5]:[x+.5,7.5-y]};
    bd.lastChild.innerHTML=(o.arrows||[]).map(([a,b,col])=>{const[x1,y1]=xy(a),[x2,y2]=xy(b),L=Math.hypot(x2-x1,y2-y1),ux=(x2-x1)/L,uy=(y2-y1)/L,ex=x2-ux*.18,ey=y2-uy*.18,hx=ex-ux*.42,hy=ey-uy*.42,sx=x1+ux*.3,sy=y1+uy*.3,q=[[sx-uy*.09,sy+ux*.09],[hx-uy*.09,hy+ux*.09],[hx-uy*.27,hy+ux*.27],[ex,ey],[hx+uy*.27,hy-ux*.27],[hx+uy*.09,hy-ux*.09],[sx+uy*.09,sy-ux*.09]];return`<path d="M${q.map(p=>p.map(v=>v.toFixed(3)).join(' ')).join('L')}z" fill="${col||'#1238c9'}" stroke="#fff" stroke-width=".05" opacity=".9"/>`}).join('');
    if(o.anim&&prev!==o.anim+o.key&&!matchMedia('(prefers-reduced-motion:reduce)').matches){const f=sq(o.anim),t=sq(o.anim.slice(2)),a=xy(f),b=xy(t),g=cells[t]?.querySelector('.pc');if(g){cells[t].style.zIndex=3;const an=g.animate([{transform:`translate(${(a[0]-b[0])/.94*100}%,${(a[1]-b[1])/.94*100}%)`},{transform:'none'}],{duration:240,easing:'ease-out'});an.onfinish=an.oncancel=()=>cells[t].style.zIndex=''}}
    prev=o.anim+o.key}
}
function askPro(side,cb){const d=$('pro');$('prow').innerHTML=[5,4,3,2].map(k=>`<button data-p="${k}">${pc(k|side,'')}${CN[k]}</button>`).join('');$('prow').onclick=e=>{const x=e.target.closest('button');if(x){d.close();cb(+x.dataset.p)}};d.showModal()}
/* ---------- 引擎线程 ---------- */
let W=null,rid=0;const wait={};
try{W=new Worker(URL.createObjectURL(new Blob([`const E=(${Engine})();onmessage=e=>{const d=e.data;postMessage({id:d.id,r:E.analyse(d.f,d.ms,d.d,d.seen)})}`],{type:'text/javascript'})));W.onmessage=e=>{wait[e.data.id]?.(e.data.r);delete wait[e.data.id]};W.onerror=()=>{W=null;for(const k in wait)wait[k](null)}}catch(e){W=null}
const E2=Engine(),local=(f,ms,d,seen)=>new Promise(r=>setTimeout(()=>r(E2.analyse(f,Math.min(ms,350),d,seen)),30));
const think=(f,ms,d,seen)=>W?new Promise(r=>{const id=++rid;wait[id]=x=>x?r(x):local(f,ms,d,seen).then(r);W.postMessage({id,f,ms,d,seen})}):local(f,ms,d,seen);
/* ---------- 解说 ---------- */
const mv=m=>FL(m)==2?`王车易位（王 ${nm(F(m))} → ${nm(TO(m))}）`:`${CN[E.b[F(m)]&7]} ${nm(F(m))} → ${nm(TO(m))}`;
const LV=[[],[],[,'c3','f3','d2','c6','f6']];
function explain(m){ // 当前局面下，为什么走 m
  const me=E.turn,op=me^8,f=F(m),t=TO(m),p=E.b[f],k=p&7,c=E.b[t],r=[],nam=CN[k],add=(key,s)=>r.push({k:key,t:s});
  const chk0=E.inCheck(),bad0=E.hang(me),opp0=E.hang(op).map(x=>x.s),mt0=chk0?0:E.mate1(op),sw=E.swing(m),mob0=E.reach(f).length,open=E.full<=12;
  E.make(m);
  const chk=E.inCheck(),leg=E.legal().length,q=E.b[t]&7,bad1=E.hang(me),opp1=chk?[]:E.hang(op),mt1=E.mate1(op),mob1=E.reach(t).length;
  if(chk&&!leg){E.unmake();return[{k:'mate',t:'将死！对方的王被攻击，又没有任何办法解除，这步直接赢棋。'}]}
  if(PR(m))add('promo',`兵走到底线，变成${CN[PR(m)]}，战斗力大增。`);
  const cv=E.PT[c&7]+(FL(m)==1?1:0);
  if(cv&&!PR(m)){if(sw>=cv)add('win',`吃掉对方的${CN[c&7]||'兵'}，对方吃不回来，净赚 ${cv} 分。`);else if(sw>0)add('win',`用${nam}换对方的${CN[c&7]}，算下来净赚 ${sw} 分。`);else if(sw==0)add('trade',`用${nam}换对方的${CN[c&7]||'兵'}，双方价值相当。`);else add('sac',`吃掉对方的${CN[c&7]||'兵'}，表面上亏一点，换来的是后续攻势。`)}
  if(chk0&&!r.length)add('esc',k==6?'王离开被攻击的格子，解除将军。':'挡在中间，解除将军。');else if(chk0)add('esc','同时解除了将军。');
  if(mt0&&!mt1)add('nomate','挡住了对方下一步就能将死你的威胁。');
  const saved=bad0.filter(x=>!bad1.some(y=>y.s==(x.s==f?t:x.s))&&!(chk0));
  if(saved.length&&!(cv&&sw>=3)){const x=saved[0];add('save',x.s==f?`你的${CN[x.p&7]}原来在 ${nm(x.s)} 会被吃掉，走开后就安全了。`:`保护了 ${nm(x.s)} 的${CN[x.p&7]}，它原本会被对方占便宜地吃掉。`)}
  const me_=bad1.some(x=>x.s==t);
  if(chk)add('check','将军，对方必须先处理王，主动权在你手里。');
  const hits=E.reach(t).filter(s=>E.b[s]&&(E.b[s]&8)==op&&((E.b[s]&7)==6||E.PT[E.b[s]&7]>E.PT[q]||opp1.some(o=>o.s==s)));
  if(hits.length>1&&!me_)add('fork',`双攻：同时攻击${hits.slice(0,3).map(s=>n2(s)).join('和')}，对方很难两边都顾到。`);
  else{const nw=opp1.filter(o=>!opp0.includes(o.s));if(nw.length&&!me_)add('threat',`威胁下一步吃掉对方 ${nm(nw[0].s)} 的${CN[nw[0].p&7]}。`)}
  if(FL(m)==2)add('castle','王躲到角落，前面有兵挡着，更安全；车也来到中间，可以参战。');
  const home=me?7:0,mid=['d4','e4','d5','e5'];
  if((k==2||k==3)&&f>>4==home&&open)add('dev',`把${nam}从底线调出来参战。${k==2?(['c','d','e','f'].includes(nm(t)[0])?'马越靠近中间，能跳的格子越多。':''):'象需要一条开阔的斜线。'}`);
  if(k==1&&open&&mid.includes(nm(t))&&!cv)add('center',`兵占住中心。中心的兵能限制对方，${nm(f)[0]=='e'||nm(f)[0]=='d'?'也给后面的象和后让出路。':'也抢到空间。'}`);
  else if(k==1&&open&&'de'.includes(nm(t)[0])&&!cv)add('center','巩固中心，并给象打开出路。');
  if(k==4){let own=0,opn=0;for(let y=0;y<8;y++){const z=E.b[y*16+(t&15)];if((z&7)==1)(z&8)==me?own++:opn++}if(!own&&FL(m)!=2&&(t&15)!=(f&15))add('file',opn?'车来到自己没有兵阻挡的直线，可以压住对方的兵。':'车占住没有兵的「开放线」，能直通对方阵地。')}
  let np=0;for(let s=0;s<128;s++)if(!(s&136)&&(E.b[s]&7)>1&&(E.b[s]&7)<6)np++;
  if(k==6&&FL(m)!=2&&np<=4&&!chk0)add('king','残局里危险少了，王要主动参战，走向中间或贴近对方的王。');
  if(k==1&&!cv&&!PR(m)&&np<=6)add('push','把兵往前推，离升变成后更近一步。');
  E.unmake();
  if(!r.length)add('quiet',mob1>mob0?`${nam}换到更活跃的位置，能控制的格子从 ${mob0} 个增加到 ${mob1} 个。`:'稳健的一步：自己不丢子，也不给对方可乘之机。');
  return r.slice(0,3)}
const DIRN={mate:'这一步可以直接将死对方！看看哪些子能攻击到王。',promo:'有个兵快到底线了。',win:'对方有个子没保护好，找找看你能吃到哪个。',trade:'可以考虑一次平等的交换。',sac:'这里有个大胆的走法，看看对方王周围。',esc:'你的王正被将军，先想怎么解除：吃掉、挡住、跑开。',nomate:'对方下一步想将死你，先防住。',save:'你有个子正被攻击，先照顾好它。',check:'看看能不能将军，抢到主动。',fork:'有机会一个子同时攻击两个目标。',threat:'找一步能制造威胁的棋。',castle:'王还在中间不太安全，把它安顿好。',dev:'还有马或象在家里睡觉，叫醒一个。',center:'想想怎么抢中心的四个格子（d4 e4 d5 e5）。',file:'给车找一条没有自己兵挡着的直线。',king:'残局了，王可以走出来帮忙。',push:'看看哪个兵可以安全前进。',quiet:'没有急事。找一个位置最差的子，让它更活跃。'};
const wp=s=>s>M-500?1:s<500-M?0:1/(1+Math.pow(10,-s/400));
const mateN=s=>Math.ceil((M-Math.abs(s))/2);
function verdict(A,u){const e=A.list.find(x=>x.u==u),b=A.list[0].s,top=Math.max(...A.list.map(x=>x.s));if(!e)return null;const l=wp(top)-wp(e.s);
  let g=top>M-500&&e.s<M-500?(e.s>500?1:2):top<500-M?0:l<.025?0:l<.07?1:l<.14?2:l<.27?3:4;return{g,s:e.s,pv:e.pv}}
const GN=['好棋','可以','不够准确','失误','大漏着'];
/* ---------- 对局状态 ---------- */
const KEY='chess-coach-1';let S={mv:[],me:0,lvl:1,think:false,lab:true,ctl:false,les:0,task:0,done:[]};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
let sel=-1,A=null,Afen='',cand=0,rev=3,busy=false,pause=false,tok=0,view='play';
const quiet=()=>S.think&&rev<1; // 不给提示：棋盘和文字都不透露危险与机会
const GL=AT.light(()=>{draw();if(sel<0)idle()}),dark=()=>S.think&&!GL.on; // 不给提示时，棋盘标记亮几秒就收起
const spot=()=>{AT.clear($('b1'));if(!S.think||!A||rev<2)return;const u=A.list[cand].u;if(rev>2){AT.see($('b1'),[sq(u),sq(u.slice(2))]);return}AT.flash($('b1'),[sq(u)],'at',5000)};
const lastU=()=>S.mv.at(-1)?.u;
function replay(n=S.mv.length){E.load(START);for(let i=0;i<n;i++)E.make(E.find(S.mv[i].u));return E.fen()}
function seenMap(){const o={};E.load(START);const a=()=>{const k=E.fen().split(' ').slice(0,4).join(' ');o[k]=(o[k]|0)+1;return o[k]};let c=a();for(const x of S.mv){E.make(E.find(x.u));c=a()}return[o,c]}
function over(){const L=E.legal().length;if(!L)return E.inCheck()?(E.turn==S.me?['你被将死了','对方的王赢了这一局。看看下面的复盘，从关键失误那一步再来一次最能涨棋。']:['将死，你赢了！','漂亮。对方的王被攻击又无路可逃。']):['逼和，平局','轮到走棋的一方没被将军，却没有任何合法走法，按规则算平局。优势时要留心给对方留一步可走。'];
  if(E.thin())return['平局','双方剩下的子都不足以将死对方。'];if(E.half>=100)return['平局','连续 50 回合没有吃子也没有走兵，按规则判和。'];const f=E.fen(),[,c]=seenMap();E.load(f);if(c>2)return['平局','同一局面出现了三次，按规则判和。优势方要避免来回走。'];return null}
const B1=Board($('b1'),tap),B2=Board($('b2'),ltap);
const TEACH=['e2e4','d2d4','g1f3','f1c4','b1c3','e1g1','d2d3','e7e5','d7d5','b8c6','g8f6','f8c5','e8g8','d7d6'];
function draw(){
  replay();const u=lastU(),mine=E.turn==S.me&&!S.over,o={flip:S.me==8,last:u?[sq(u),sq(u.slice(2))]:[],anim:u,key:S.mv.length};
  if(E.inCheck())o.chk=E.king(E.turn);
  if(sel>=0){o.sel=sel;o.dots=E.legal().filter(m=>F(m)==sel).map(m=>{const d={s:TO(m)};d.bad=!quiet()&&E.swing(m)<0;return d})}
  if(S.ctl){const a=E.count(S.me),b=E.count(S.me^8);o.tint={};for(let s=0;s<128;s++)if(!(s&136))o.tint[s]=a[s]-b[s]}
  else if(mine&&!dark()){o.my=E.hang(S.me).map(x=>x.s);o.op=E.inCheck()?[]:E.hang(S.me^8).map(x=>x.s)}
  if(mine&&A&&sel<0&&!S.ctl&&rev>2&&!dark()){const x=A.list[cand];if(x)o.arrows=[[sq(x.u),sq(x.u.slice(2))]]}
  B1(o);$('undo').disabled=!S.mv.some(x=>x.me);$('ctl').setAttribute('aria-pressed',S.ctl);$('lab').setAttribute('aria-pressed',S.lab)}
function say(t){$('say').textContent=t}
const MOVE=[,'兵：直走一格（起步可走两格），斜前方一格吃子。','马：走「日」字，能越过别的棋子。','象：沿斜线走，格数不限，不能越子。','车：横着竖着走，格数不限，不能越子。','后：横、竖、斜都能走，格数不限。','王：每次走一格，不能走进会被攻击的格子。'];
function idle(){if(S.over){say('这一局结束了。');return}say(E.turn!=S.me||busy?'对方正在想……':S.ctl?'蓝色是你控制得更多的格子，红色是对方更多。颜色越深差距越大。':E.inCheck()?'你被将军了！必须先解除。':'轮到你了，点一下棋子再点目标格。'+(dark()?'':'红圈是你有危险的子，绿圈是你能占便宜吃的子。'))}
function tap(s,force){
  if(S.over||pause||busy)return;replay();if(E.turn!=S.me)return;
  if(sel>=0&&sel!=s){const ms=E.legal().filter(m=>F(m)==sel&&TO(m)==s);if(ms.length){if(ms.length>1){askPro(S.me,k=>{replay();human(ms.find(m=>PR(m)==k))});return}human(ms[0]);return}}
  const p=E.b[s];
  if(p&&(p&8)==S.me&&(sel!=s||force)){sel=s;const l=E.legal().filter(m=>F(m)==s),bad=!quiet()&&l.some(m=>E.swing(m)<0);
    say(MOVE[p&7]+(l.length?` 蓝点可以走${bad?'，红点也能走但会亏子':''}。`:E.inCheck()?' 你正被将军，这个子帮不上忙。':' 它现在没有能走的格子。'))}
  else{const was=sel;sel=-1;if(p&&(p&8)!=S.me)say(`这是对方的${CN[p&7]}，值 ${(p&7)==6?'整局棋':E.PT[p&7]+' 分'}。${was>=0?'你选的子现在到不了那里。':MOVE[p&7]}`);else idle()}
  draw()}
async function human(m){
  const f=E.fen(),u=E.uci(m),san=E.san(m),my=++tok;sel=-1;let a=Afen==f?A:null;const rec={u,san,me:1,n:mv(m)};S.mv.push(rec);S.over=null;busy=true;A=a;
  draw();say('教练在看你这一步……');
  if(!a)a=await(pend&&pend.f==f?pend.p:think(f,700,30));if(my!=tok)return;
  const v=verdict(a,u);E.load(f);const best=a.list.reduce((x,y)=>y.s>x.s?y:x),bm=E.find(best.u);
  rec.g=v.g;rec.best=best.u;let txt='';const wasB=u==a.list[0].u;
  if(v.g<2){const w=explain(E.find(u));txt=(wasB?'':'')+w[0].t}
  else{E.make(E.find(u));let r='';const rp=v.pv[0]&&E.find(v.pv[0]);
    if(rp){const sw=E.swing(rp),c=E.b[TO(rp)]&7;E.make(rp);const mt=E.inCheck()&&!E.legal().length;E.unmake();
      r=mt?`对方可以走 ${mv(rp)}，直接将死你。`:v.s<500-M?`对方从 ${mv(rp)} 开始，${mateN(v.s)} 步内能将死你。`:sw>0&&c?`对方可以用${CN[E.b[F(rp)]&7]}吃掉你 ${nm(TO(rp))} 的${CN[c]}，你净亏 ${sw} 分。`:v.s>-60?'局面没坏，但错过了一个更大的机会。':`对方走 ${mv(rp)} 就会占到便宜。`}
    E.unmake();const w=explain(bm);
    txt=(best.s>M-500?'你错过了将死的机会。':v.g>2||!w.length?r:'')+`更好的是 ${mv(bm)}：${w[0].t}`}
  rec.t=txt;E.load(f);E.make(E.find(u));busy=false;save();
  const ov=over();if(ov){S.over=ov;save();draw();coach();idle();return}
  if(v.g>=3&&v.s<M-500&&best.s>-600){pause=true;draw();coach();say('先别急，看看这步的问题。');return}
  coach();reply()}
async function reply(){
  const my=++tok;pause=false;busy=true;const f=replay();const[seen]=seenMap();E.load(f);idle();draw();coach();const t0=Date.now();
  const L=S.lvl,a=await think(f,[0,200,250,900][L],[0,1,2,30][L],seen);if(my!=tok)return;
  const nz=[0,170,45,0][L],pick=a.list.map(x=>({u:x.u,s:x.s>M-500?(L==1&&Math.random()<.5?0:x.s):Math.max(x.s,-3000)+(Math.random()+Math.random()-1)*nz})).sort((x,y)=>y.s-x.s)[0];
  await new Promise(r=>setTimeout(r,Math.max(0,650-(Date.now()-t0))));if(my!=tok)return;
  replay();const m=E.find(pick.u),san=E.san(m),c=E.b[TO(m)]&7||(FL(m)==1?1:0);let t=`对方走了 ${mv(m)}`+(c?`，吃掉你的${CN[c]}`:'')+(PR(m)?`，升变成${CN[PR(m)]}`:'')+'。';
  S.mv.push({u:pick.u,san,t});busy=false;save();turn()}
let pend=null;
async function turn(){
  const f=replay();S.over=over();E.load(f);A=null;cand=0;rev=S.think?0:3;GL.off();sel=-1;save();draw();coach();idle();if(S.over)return;
  if(E.turn!=S.me){reply();return}
  const my=++tok,[seen]=seenMap();E.load(f);const p=think(f,900,30,seen);pend={f,p};const a=await p;
  const op=+f.split(' ')[5]<=8;if(op&&a.list[0].s<M-500){const top=a.list[0].s,bn=y=>y.s+(TEACH.includes(y.u)&&y.s>top-30?60-4*TEACH.indexOf(y.u):0);a.list.sort((x,y)=>bn(y)-bn(x))}
  if(my!=tok)return;A=a;Afen=f;draw();coach()}
function undo(){if(!S.mv.some(x=>x.me))return;tok++;busy=pause=false;S.over=null;while(S.mv.length){const x=S.mv.pop();if(x.me)break}turn()}
/* ---------- 全局面板 ---------- */
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function world(){
  const me=S.me,op=me^8,mt=[0,0],cnt={0:[0,0,0,0,0,0,0],8:[0,0,0,0,0,0,0]};for(let s=0;s<128;s++)if(!(s&136)&&E.b[s]){const p=E.b[s];mt[p>>3]+=E.PT[p&7];cnt[p&8][p&7]++}
  const my=mt[me>>3],his=mt[op>>3],np=mt[0]+mt[1]-cnt[0][1]-cnt[8][1];
  const h=me?7:0,at=(n,p)=>E.b[sq(n)]==p,R=me?'8':'1';let home=0;for(const x of'bcfg'){const p=E.b[sq(x+R)];if(p==(('bg'.includes(x)?2:3)|me))home++}
  const k=nm(E.king(me)),pw=1|me,cen=(me?['e5','d5','e4','d4']:['e4','d4','e5','d5']).some(x=>at(x,pw)),cast=S.mv.some((x,i)=>x.me&&/^O-O/.test(x.san)),can=E.cast&(me?12:3);
  const ph=np<=26?2:(home>=2&&E.full<=14)||E.full<=8?0:1;
  const bad=E.turn==me?E.hang(me):[],good=E.turn==me&&!E.inCheck()?E.hang(op):[];const mth=E.turn==me&&!E.inCheck()?E.mate1(op):0;
  let li=[],plan='';
  if(ph==0){li=[[cen,'用兵占住中心'],[home==0,`把两马两象都调出来（${4-home}/4）`],[cast,can||cast?'王车易位，保护好王':'王车已不能易位，留意王的安全']];plan='开局阶段：抢中心、出动马和象、尽早让王躲好。先别急着用后进攻，它容易被追着打。'}
  else if(ph==1){let sh=0;const kx=E.king(me)&15,ky=E.king(me)>>4;for(let d=-1;d<2;d++)for(const y of[1,2]){const z=(ky+(me?-y:y))*16+kx+d;if(!(z&136)&&E.b[z]==pw){sh++;break}}
    li=[[!bad.length,'自己的子都有保护'],[sh>=2,`王前有兵挡着（${sh}/3）`],[home==0,'马和象都已出动']];plan=my-his>=3?'中局，你子力领先：可以主动换子，局面越简单，优势越容易变成胜利。':his-my>=3?'中局，你子力落后：尽量别换子，保持复杂，等对方出错。':'中局阶段：盯住没有保护的子，找双攻和牵制，把位置最差的子调到有用的地方。'}
  else{const e=E.king(me),cd=Math.max(Math.abs((e&15)-3.5),Math.abs((e>>4)-3.5))<2.6;li=[[cd,'王走向中间参战'],[!bad.length,'自己的子都有保护']];plan=his==0||(cnt[op][1]==0&&my-his>=5)?'残局，胜利在望：用你的强子把对方的王一步步逼到棋盘边上，让自己的王靠近帮忙，再将死。小心别走成逼和。':cnt[me][1]?'残局阶段：王要主动出来帮忙，护送兵到底线升变成后。':'残局阶段：你没有兵了，尽量用剩下的子换掉对方的兵。'}
  if(mth)plan=`小心！对方下一步有 ${mvAs(op,mth)} 的将死威胁，必须先防。`;else if(E.inCheck()&&E.turn==me)plan='你的王被将军了。只有三种办法：吃掉将军的子、挡在中间、把王走开。';
  return{my,his,ph,li,plan,bad,good}}
const mvAs=(s,m)=>E.as(s,()=>mv(m));
function evText(s){if(s>M-500)return`你能在 ${mateN(s)} 步内将死对方`;if(s<500-M)return`对方能在 ${Math.max(1,mateN(s))} 步内将死你`;const a=Math.abs(s),w=s>0?'你':'对方';return a<60?'双方势均力敌':a<180?w+'稍占上风':a<450?w+'明显占优':w+'胜势'}
let lastEv=0;
function coach(){
  replay();const mine=E.turn==S.me&&!S.over,h=[],L=[...S.mv].reverse(),my=L.find(x=>x.me),op=L[0]&&!L[0].me?L[0]:null;
  if(S.over){const g=[0,0,0,0,0];S.mv.forEach(x=>x.me&&x.g!=null&&g[x.g]++);const ix=S.mv.map((x,i)=>({x,i})).filter(o=>o.x.me&&o.x.g>2).sort((a,b)=>b.x.g-a.x.g||a.i-b.i).slice(0,3);
    h.push(`<div><h2>${S.over[0]}</h2><p>${S.over[1]}</p><p>你这一局：好棋 ${g[0]}，可以 ${g[1]}，不够准确 ${g[2]}，失误 ${g[3]}，大漏着 ${g[4]}。</p><button class="go" data-a="new">再来一局</button></div>`);
    if(ix.length)h.push('<div><h3>最值得重下的几步</h3>'+ix.map(o=>`<div class="verd bad"><b>第 ${(o.i>>1)+1} 回合 ${esc(o.x.n||o.x.san)}：${GN[o.x.g]}</b><p>${esc(o.x.t)}</p><button data-back="${o.i}">回到这一步重走</button></div>`).join('')+'</div>')}
  else{
    if(!S.mv.length&&!S.done.length)h.push('<div class="verd"><p><b>完全没下过？</b>先花几分钟认识棋子，再回来下会轻松很多。</p><button data-a="les">去上入门课</button></div>');
    const x=[];if(my&&my.g!=null)x.push(`<div class="verd ${my.g>2?'bad':''}"><b>你走的 ${esc(my.n||my.san)}：${GN[my.g]}</b><p>${esc(my.t)}</p>${pause?'<div class="row" style="margin-top:8px"><button class="go" data-a="undo">重走这一步</button><button data-a="keep">就这么走</button></div>':''}</div>`);
    if(op)x.push(`<p>${esc(op.t)}${mine?threat():''}</p>`);if(x.length)h.push('<div>'+x.join('')+'</div>');
    if(mine){
      const seg=`${S.think&&rev>2&&A?'<div class="row"><button data-a="lit">在棋盘上再亮一次</button></div>':''}<div class="row"><button data-t="1" aria-pressed="${S.think}">不给提示</button><button data-t="0" aria-pressed="${!S.think}">直接给建议</button></div>`;
      if(!A)h.push(`<div><h2>${S.think?'先自己找一步':'正在分析局面……'}</h2>${seg}</div>`);
      else{const c=A.list[cand],m=E.find(c.u),w=explain(m),top=A.list.slice(0,3).filter((y,i)=>!i||y.s>A.list[0].s-150);lastEv=Math.max(...A.list.map(y=>y.s));
        let s='';if(rev<3)s=`<h2>${rev<1?'先自己找一步':'提示'}</h2>${rev>0?`<p>方向：${DIRN[w[0].k]}</p>`:'<p>想不出来就点下面，一层一层给提示，棋盘上只亮几秒。</p>'}${rev>1?`<p>该动的子：<b>${CN[E.b[F(m)]&7]} ${nm(F(m))}</b></p>`:''}<button class="go" data-a="more">${['给个方向','告诉我动哪个子','告诉我走到哪'][rev]}</button>${rev>0?'<button data-a="lit">再亮一次</button>':''}`;
        else{let nx='';if(c.pv.length&&w[0].k!='mate'){E.make(m);const r=E.find(c.pv[0]);if(r){nx=`对方大概会走 ${mv(r)}`;E.make(r);const z=c.pv[1]&&E.find(c.pv[1]);if(z)nx+=`，你再走 ${mv(z)}`;E.unmake();nx+='。'}E.unmake()}
          s=`<h2>建议：${mv(m)}</h2><ul class="why">${w.map(y=>`<li>${y.t}</li>`).join('')}${c.s>M-500&&w[0].k!='mate'?`<li>按这条路线，${mateN(c.s)} 步内就能将死对方。</li>`:''}</ul>${nx?`<p class="mut">往后看：${nx}</p>`:''}`+(top.length>1?`<div class="cands">${top.map((y,i)=>`<button data-c="${i}" aria-pressed="${i==cand}"><span>${mv(E.find(y.u))}</span><span>${i?y.s>top[0].s-35?'差不多好':'也可以':'首选'}</span></button>`).join('')}</div>`:'')}
        h.push(`<div>${s}${seg}</div>`)}}
    const g=world(),pw=Math.round(wp(lastEv)*100),nl=(a,e)=>a.length?a.slice(0,3).map(z=>n2(z.s)).join('、'):e;
    h.push(`<div>${S.think?'<details class="gv"><summary>纵观全局（点开看）</summary>':'<h2>纵观全局</h2>'}<div class="bar" role="img" aria-label="形势：${evText(lastEv)}"><span style="width:${S.me?100-pw:pw}%"></span></div><p><b>${evText(lastEv)}</b>　子力 你 ${g.my} 分，对方 ${g.his} 分</p><p>${g.plan}</p><ul class="chk">${g.li.map(([y,t])=>`<li class="${y?'y':''}">${t}</li>`).join('')}</ul>${mine?`<div class="duo"><p class="${g.bad.length?'bad':''}"><b>你的危险</b><br>${nl(g.bad,'没有子会被白吃')}</p><p><b>你的机会</b><br>${g.good.length?'可以吃 '+nl(g.good):'暂时没有便宜可占'}</p></div>`:''}${S.think?'</details>':''}</div>`)}
  if(S.mv.length)h.push(`<details class="kp"><summary>棋谱（${Math.ceil(S.mv.length/2)} 回合）</summary><p class="log">${S.mv.map((x,i)=>(i%2?'':`${i/2+1}. `)+esc(x.san)+(x.g>2?'？':'')).join('　')}</p></details>`);
  const op_=[...$('coach').querySelectorAll('details[open]')].map(x=>x.className);$('coach').innerHTML=h.join('');for(const x of $('coach').querySelectorAll('details'))x.open=op_.includes(x.className)}
function threat(){if(E.inCheck())return'<b>你被将军了。</b>';if(quiet())return'';const m=E.mate1(S.me^8);if(m)return`<b>它想下一步将死你。</b>`;const b=E.hang(S.me);return b.length?`<b>注意，你的${b.slice(0,2).map(x=>n2(x.s)).join('和')}有危险。</b>`:'暂时没有直接威胁。'}
$('coach').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.c){cand=+d.c;GL.go();setTimeout(spot,30)}else if(d.t){S.think=d.t=='1';rev=S.think?0:3;cand=0;save()}
  else if(d.back){tok++;S.mv.length=+d.back;S.over=null;busy=pause=false;turn();return}
  else if(d.a=='more'||d.a=='lit'){if(d.a=='more')rev++;GL.go();setTimeout(spot,30)}else if(d.a=='undo'){undo();return}else if(d.a=='keep'){reply();return}else if(d.a=='les'){location.hash='lessons';return}else if(d.a=='new'){fresh();return}
  sel=-1;draw();coach();idle()};
function fresh(){tok++;S.mv=[];S.over=null;S.lvl=+$('lvl').value;S.me=+$('side').value;busy=pause=false;lastEv=0;$('set').hidden=true;$('new').setAttribute('aria-expanded',false);turn()}
$('undo').onclick=undo;$('ctl').onclick=()=>{S.ctl=!S.ctl;sel=-1;save();draw();idle()};$('lab').onclick=()=>{S.lab=labels=!S.lab;save();draw()};
$('new').onclick=()=>{const o=$('set').hidden;$('set').hidden=!o;$('new').setAttribute('aria-expanded',o)};$('start').onclick=fresh;
for(const[a,z]of[['coach','b1'],['say','b1'],['ltxt','b2'],['lsay','b2']])AT.watch($(a),$(z),AT.coords($(z)));
/* ---------- 入门课 ---------- */
const LES=LESSONS;
let lf='',ln=0,lsel=-1,lst=[],ldone=false,llast='',lk=0;
const T=()=>LES[S.les].t[S.task];
function lload(){const t=T();lf=t.f||START;lst=(t.stars||[]).map(sq);ln=0;lsel=-1;ldone=false;llast='';lk++;ldraw();ltext();$('lsay').textContent=t.g}
function ldraw(){E.load(lf);const o={sel:lsel>=0?lsel:undefined,stars:lst,last:llast?[sq(llast),sq(llast.slice(2))]:[],anim:llast,key:'l'+lk+lf};if(E.king(E.turn)>=0&&E.inCheck())o.chk=E.king(E.turn);if(lsel>=0)o.dots=E.legal().filter(m=>F(m)==lsel).map(m=>({s:TO(m)}));if(hintOn&&!ldone){const u=lhint();if(u&&u.length>2)o.arrows=[[sq(u),sq(u.slice(2))]];else if(u)o.op=[sq(u)]}B2(o)}
let hintOn=false;
function lhint(){const t=T();if(t.tap)return t.tap;if(t.any)return t.any[0];if(t.block)return'b1c3';if(t.line)return t.line[ln];if(t.mate)return E.legal().map(m=>{E.make(m);const x=E.inCheck()&&!E.legal().length;E.unmake();return x&&E.uci(m)}).find(Boolean);
  if(t.stars){ // 最短路找最近的星
    const f0=E.fen(),q=[[f0,'']],seen=new Set([f0.split(' ')[0]]);for(let i=0;i<q.length&&i<600;i++){const[f,u]=q[i];E.load(f);for(const m of E.legal()){const v=u||E.uci(m);if(lst.includes(TO(m))){E.load(f0);return v}E.make(m);const p=E.fen().split(' ');E.unmake();if(!seen.has(p[0])){seen.add(p[0]);p[1]='w';p[3]='-';q.push([p.join(' '),v])}}}E.load(f0)}return''}
function lwin(){ldone=true;hintOn=false;const id=S.les+'-'+S.task;if(!S.done.includes(id))S.done.push(id);save();$('lsay').textContent=T().ok||'做对了！';ltext()}
function ltap(s,force){if(ldone)return;E.load(lf);const t=T();if(t.tap){if(nm(s)==t.tap)lwin();else $('lsay').textContent=`这是 ${nm(s)}。先找字母（底下），再找数字（左边）。`;return}
  if(lsel>=0&&lsel!=s){const ms=E.legal().filter(m=>F(m)==lsel&&TO(m)==s);if(ms.length){if(ms.length>1){askPro(0,k=>{E.load(lf);lmove(ms.find(m=>PR(m)==k))});return}lmove(ms[0]);return}}
  const p=E.b[s];lsel=p&&(p&8)==E.turn&&(lsel!=s||force)?s:-1;ldraw()}
function lmove(m){const t=T(),u=E.uci(m),f0=lf;let ok=false,msg='';lsel=-1;const kn=(E.b[F(m)]&7)==6;E.make(m);llast=u;
  if(t.stars){lst=lst.filter(x=>x!=TO(m));const p=E.fen().split(' ');p[1]='w';p[3]='-';lf=p.join(' ');ldraw();if(!lst.length)lwin();else $('lsay').textContent=`还剩 ${lst.length} 颗星。`;return}
  const L=E.legal().length,ch=E.inCheck();
  if(t.any)ok=t.any.includes(u);if(t.mate){ok=ch&&!L;msg=!L&&!ch?'哎呀，逼和了！对方没被将军却无路可走，只能算平局。':ch?'将军了，但对方还能逃。':''}if(t.block)ok=!kn;
  if(t.line){ok=u==t.line[ln];if(ok){lf=E.fen();ln++;ldraw();if(ln>=t.line.length){lwin();return}$('lsay').textContent=t.why[(ln-1)/2]||'';const k=lk;setTimeout(()=>{if(k!=lk)return;E.load(lf);E.make(E.find(t.line[ln]));llast=t.line[ln];lf=E.fen();ln++;ldraw()},900);return}}
  lf=E.fen();ldraw();if(ok){lwin();return}
  const k=lk;$('lsay').textContent=(msg||t.no||'不是这一步。')+' 再试一次。';ldone=true;setTimeout(()=>{if(k!=lk)return;ldone=false;lf=f0;llast='';ldraw()},1100)}
function ltext(){const l=LES[S.les],t=T(),last=S.task==l.t.length-1,end=last&&S.les==LES.length-1;
  $('ltxt').innerHTML=`<h2>${S.les+1}. ${l.n}</h2>${l.p.map(x=>`<p>${x}</p>`).join('')}<p><b>练习 ${S.task+1}/${l.t.length}：</b>${t.g}</p><div class="row">${ldone&&S.done.includes(S.les+'-'+S.task)?`<button class="go" data-l="next">${end?'学完了，去下棋':last?'下一课':'下一题'}</button>`:'<button class="go" data-l="hint">给我提示</button>'}<button data-l="re">重来</button></div>`;
  $('llist').innerHTML=LES.map((x,i)=>`<button data-i="${i}" aria-pressed="${i==S.les}"><span>${i+1}. ${x.n}</span><span>${x.t.every((_,j)=>S.done.includes(i+'-'+j))?'已学会':''}</span></button>`).join('')}
$('ltxt').onclick=e=>{const a=e.target.closest('button')?.dataset.l;if(!a)return;if(a=='hint'){hintOn=true;lsel=-1;ldraw();return}hintOn=false;
  if(a=='next'){if(S.task<LES[S.les].t.length-1)S.task++;else if(S.les<LES.length-1){S.les++;S.task=0}else{S.les=S.task=0;save();location.hash='play';return}save()}lload()};
$('llist').onclick=e=>{const b=e.target.closest('button');if(b){S.les=+b.dataset.i;S.task=0;hintOn=false;save();lload();$('b2').scrollIntoView({block:'nearest'})}};
/* ---------- 速查 ---------- */
const CH=[[6,'王','无价','每次走一格，任意方向。被将死就输了，要好好保护。'],[5,'后','9 分','横、竖、斜都能走任意格，威力最大，别太早冲出去。'],[4,'车','5 分','横竖走任意格。喜欢没有兵挡着的直线。'],[3,'象','3 分','斜着走任意格，一辈子只在一种颜色的格子上。'],[2,'马','3 分','走「日」字，唯一能越过别的棋子的子。放在中间最强。'],[1,'兵','1 分','直走一格，第一步可走两格。只能斜着吃子（红点）。到底线会升变。']];
$('cheat').innerHTML=CH.map(([k,n,v,t])=>{let c='';for(let y=3;y>=-3;y--)for(let x=-3;x<=3;x++){const a=Math.abs(x),b=Math.abs(y),o=!x&&!y;const m=o?0:k==6?a<2&&b<2:k==5?!x||!y||a==b:k==4?!x||!y:k==3?a==b:k==2?a*b==2:x==0&&(y==1||y==2);c+=`<span class="${m?'m':k==1&&a==1&&y==1?'x':''}">${o?pc(k,''):''}</span>`}return`<section class="card"><div class="mini" aria-hidden="true">${c}</div><div><h2>${n}　${v}</h2><p>${t}</p></div></section>`}).join('');
/* ---------- 页签与启动 ---------- */
function go(v,h=1){if(!['play','lessons','cheats'].includes(v))v='play';view=v;for(const x of['play','lessons','cheats']){$('v-'+x).hidden=x!=v;$('t-'+x).setAttribute('aria-selected',x==v)}if(h&&location.hash!='#'+v)location.hash=v;if(v=='lessons')lload();if(v=='play'){draw();coach()}}
function start(d){let o=null;try{o=JSON.parse(localStorage.getItem(KEY))}catch(e){}if(d&&d.mv)o=d;
  if(o&&Array.isArray(o.mv)){try{const t={...S,...o};E.load(START);for(const x of t.mv){const m=E.find(x.u);if(!m)throw 0;E.make(m)}S=t}catch(e){}}
  if(!LES[S.les]?.t[S.task])S.les=S.task=0;const l=S.mv.at(-1);if(l&&l.me&&l.g==null)S.mv.pop();
  labels=S.lab;if(!S.h2){S.h2=1;S.think=true}$('lvl').value=S.lvl;$('side').value=S.me;turn()}
self.CHESS={start,show:v=>go(v,0),state:()=>S};
}

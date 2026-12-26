/* ===== 围棋、军棋、黑白棋共用的教学框架 ===== */
const byId=i=>document.getElementById(i);
function Grid(el,o,tap){ // o: cols, order(flip)->格号数组, cls, under, side(flip), foot(flip)
  let flip=null,cells={},bd,ov;
  const setup=f=>{flip=f;cells={};el.innerHTML=`<div class="frame ${o.cls}f">${o.side?`<div class="kr" aria-hidden="true">${o.side(f).map(x=>`<span>${x}</span>`).join('')}</div>`:''}<div class="bd ${o.cls}">${o.under?o.under(f):''}${o.order(f).map(s=>s<0?'<hr aria-hidden="true">':`<button data-s="${s}" tabindex="-1"></button>`).join('')}<svg class="ko" viewBox="${o.vb||'0 0 1 1'}" preserveAspectRatio="none" aria-hidden="true"></svg></div>${o.foot?`<div class="kl" aria-hidden="true">${o.foot(f).map(x=>`<span>${x}</span>`).join('')}</div>`:''}</div>`;
    bd=el.querySelector('.bd');ov=bd.lastElementChild;const bs=[...bd.querySelectorAll('button')];for(const c of bs)cells[c.dataset.s]=c;bs[bs.length>>1].tabIndex=0;
    bd.onclick=e=>{const c=e.target.closest('button');if(c){for(const x of bs)x.tabIndex=-1;c.tabIndex=0;tap(+c.dataset.s)}};
    bd.onkeydown=e=>{const d={ArrowUp:-o.cols,ArrowDown:o.cols,ArrowLeft:-1,ArrowRight:1}[e.key],i=bs.indexOf(document.activeElement);if(d&&i>=0){e.preventDefault();const t=bs[i+d];if(t){bs[i].tabIndex=-1;t.tabIndex=0;t.focus()}}}};
  return(f,cell,over)=>{if(flip!==f)setup(f);for(const k in cells){const c=cells[k],r=cell(+k);c.className=r.c||'';c.style.cssText=r.s||'';if(c._h!==r.h){c.innerHTML=r.h||'';c._h=r.h}c.setAttribute('aria-label',r.a||'')}ov.innerHTML=over||''}}
const KG=['好棋','可以','不够准确','失误','大漏着'],kEsc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function Kit(P,cfg){
  const $=i=>byId(P+'-'+i),{Eng}=cfg,E=Eng(),KEY=cfg.key,TH=cfg.th;
  byId('g-'+P).innerHTML=`<main id="${P}-v-play" class="two"><section aria-label="${cfg.name}棋盘"><div id="${P}-b1"></div><p class="say" id="${P}-say" aria-live="polite"></p>
  <div class="row tools">${cfg.tools.map(t=>`<button id="${P}-${t.id}" ${t.ov?'aria-pressed="false"':''}>${t.n}</button>`).join('')}<button id="${P}-undo">悔棋</button><button id="${P}-new" aria-expanded="false">新开一局</button></div>
  <div class="card set" id="${P}-set" hidden><label for="${P}-lvl">电脑水平<select id="${P}-lvl">${cfg.lvls.map((x,i)=>`<option value="${i+1}">${x}</option>`).join('')}</select></label><label for="${P}-side">你执<select id="${P}-side">${cfg.sides.map(([v,x])=>`<option value="${v}">${x}</option>`).join('')}</select></label>${cfg.setx||''}<button class="go" id="${P}-start">开始新的一局</button></div></section><section class="card coach" id="${P}-coach" aria-label="${cfg.name}教练"></section></main>
  <main id="${P}-v-lessons" class="two" hidden><section aria-label="练习棋盘"><div id="${P}-b2"></div><p class="say" id="${P}-lsay" aria-live="polite"></p></section><section class="card coach"><div id="${P}-ltxt"></div><div><h3>全部课程</h3><div class="cands" id="${P}-llist"></div></div></section></main>
  <main id="${P}-v-cheats" hidden>${cfg.cheat}</main>`;
  let S={mv:[],me:1,lvl:1,think:false,ov:{},les:0,task:0,done:[],x:{}};const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
  let W=null,rid=0,E2=null;const wait={};
  const boot=()=>{if(W!==null)return;try{W=new Worker(URL.createObjectURL(new Blob([`const E=(${Eng})();onmessage=e=>postMessage({id:e.data.id,r:E.job(e.data)})`],{type:'text/javascript'})));W.onmessage=e=>{wait[e.data.id]?.(e.data.r);delete wait[e.data.id]};W.onerror=()=>{W=false;for(const k in wait)wait[k](null)}}catch(e){W=false}};
  const local=d=>new Promise(r=>setTimeout(()=>{E2=E2||Eng();r(E2.job({...d,ms:350}))},30)),think=d=>W?new Promise(r=>{const id=++rid;wait[id]=x=>x!==null?r(x):local(d).then(r);W.postMessage({...d,id})}):local(d);
  const mvs=()=>S.mv.map(x=>x.u),pos=()=>({mv:mvs(),...(cfg.pos?cfg.pos(S):{})}),sync=()=>E.set(cfg.raw?pos():mvs());
  let sel=null,A=null,Ak='',cand=0,rev=3,busy=false,pause=false,tok=0,ev=.5,pend=null;
  const api={E,$,get S(){return S},get A(){return A},get sel(){return sel},get rev(){return rev},get quiet(){return S.think&&rev<1},get cand(){return cand},get mine(){return !S.over&&!cfg.pre?.(S)&&E.turn==S.me},set sel(v){sel=v},say:t=>{$('say').innerHTML=t},play:u=>human(u),draw:()=>draw(),coach:()=>coach(),save,refresh:()=>{draw();coach()},think,pos,sync,fresh:()=>fresh(),turn:()=>turn(),reply:()=>reply()};
  const top3=()=>A?A.list.slice(0,3).filter((y,i)=>!i||y.w>A.list[0].w-TH[2]):[];
  api.top3=top3;const B1=cfg.board($('b1'),s=>tap(s)),B2=cfg.board($('b2'),s=>ltap(s));
  function draw(){sync();cfg.draw(B1,api,{A:api.mine&&rev>2?A:null,cands:api.mine&&rev>2?top3():[],cand,last:S.mv.at(-1)?.u,over:!!S.over});$('undo').disabled=!S.mv.some(x=>x.me);for(const t of cfg.tools)if(t.ov)$(t.id).setAttribute('aria-pressed',!!S.ov[t.ov]);else if(t.on)$(t.id).disabled=!t.on(api)||busy||pause}
  function idle(){api.say(cfg.pre?.(S)?cfg.preSay:S.over?(cfg.overSay||'这一局结束了。'):E.turn!=S.me||busy?'对方正在想……':cfg.idle(api))}
  function tap(s){if(busy||pause)return;sync();if(cfg.pre?.(S)){cfg.preTap(s,api);return}if(S.over){cfg.overTap?.(s,api);return}if(E.turn!=S.me)return;cfg.tap(s,api)}
  async function human(u){sync();const d=pos(),k=d.mv.join(),my=++tok;sel=null;let a=Ak==k?A:null;const rec={u,me:1,n:cfg.label(u,api)};
    S.over=null;busy=true;const w0=cfg.explain(u,api,null);S.mv.push(rec);draw();api.say('教练在看你这一步……');if(!a)a=await(pend&&pend.k==k?pend.p:think({t:'an',...d}));if(my!=tok)return;
    let e=a.list.find(x=>x.u==u);if(cfg.deep&&(!e||cfg.deep(e,a))){const z=await think({t:'an',...d,only:u,ms:600});if(my!=tok)return;const r=z.list[0];e={u,w:z.ev,pv:r?[r.u,...r.pv]:[]};if(a.list[0].u==u)e.w=Math.max(e.w,a.list[0].w)}
    e=e||{u,w:a.ev,pv:[]};const best=a.list.reduce((x,y)=>(cfg.bestOf?false:y.w>x.w)?y:x),bw=Math.max(best.w,e.w),l=bw-e.w;let g=a.list.length<2||bw<.05||u==best.u?0:l<TH[0]?0:l<TH[1]?1:l<TH[2]?2:l<TH[3]?3:4;if(cfg.cap)g=cfg.cap(g,u,e,api,d);
    E.set(cfg.raw?d:d.mv);rec.g=g;if(g<2)rec.t=(cfg.explain(u,api,e)[0]||w0[0]).t;else{const r=cfg.refute(u,e,best,api);E.set(cfg.raw?d:d.mv);rec.t=r+`更好的是 ${cfg.label(best.u,api)}：${cfg.explain(best.u,api,best)[0].t}`}
    sync();rec.after=cfg.result?.(api)||'';busy=false;save();if(await fin(my))return;if(g>=3){pause=true;draw();coach();api.say('先别急，看看这步的问题。');return}coach();reply()}
  async function fin(my){sync();let o=cfg.over(api);if(!o)return false;if(o=='wait'){busy=true;draw();api.say(cfg.waitSay);$('coach').innerHTML=`<div><h2>${cfg.waitSay}</h2></div>`;await cfg.settle(api);if(my!=tok)return true;busy=false;sync();o=cfg.over(api)}S.over=o;save();draw();coach();idle();return true}
  api.reover=()=>{sync();S.over=cfg.over(api);save();draw();coach();idle()};
  async function reply(){const my=++tok;pause=false;if(await fin(my))return;if(cfg.auto?.(api)){turn();return}busy=true;idle();draw();coach();const t0=Date.now(),u=await think({t:'p',...pos(),L:S.lvl});if(my!=tok)return;await new Promise(r=>setTimeout(r,Math.max(0,600-(Date.now()-t0))));if(my!=tok)return;sync();const t=cfg.told(u,api);S.mv.push({u,n:cfg.label(u,api),t});sync();const af=cfg.result?.(api);if(af)S.mv.at(-1).t+=af;busy=false;save();turn()}
  async function turn(){const my=++tok;busy=pause=false;A=null;cand=0;rev=S.think?0:3;sel=null;S.over=null;save();sync();if(cfg.pre?.(S)){draw();coach();idle();return}if(await fin(my))return;const au=cfg.auto?.(api);if(au){S.mv.push({u:au,n:cfg.label(au,api),me:E.turn==S.me?1:0,auto:1,t:cfg.autoText(E.turn==S.me)});turn();return}
    draw();coach();idle();if(E.turn!=S.me){reply();return}const d=pos(),p=think({t:'an',...d});pend={k:d.mv.join(),p};const a=await p;if(my!=tok)return;A=a;Ak=d.mv.join();ev=a.ev;draw();coach();if(sel==null)idle()}
  function undo(){if(!S.mv.some(x=>x.me))return;tok++;S.over=null;cfg.unover?.(S);while(S.mv.length){const x=S.mv.pop();if(x.me&&!x.auto)break}turn()}
  function coach(){sync();const pre=cfg.pre?.(S),mine=api.mine,h=[],R=[...S.mv].reverse(),my=R.find(x=>x.me&&!x.auto),op=R[0]&&(!R[0].me||R[0].auto)?R[0]:null;
    if(pre)h.push(cfg.prePanel(api));
    else if(S.over){const g=[0,0,0,0,0];S.mv.forEach(x=>x.me&&x.g!=null&&g[x.g]++);const ix=S.mv.map((x,i)=>({x,i})).filter(q=>q.x.me&&q.x.g>2).sort((a,b)=>b.x.g-a.x.g||a.i-b.i).slice(0,3);
      h.push(`<div><h2>${S.over[0]}</h2><p>${S.over[1]}</p><p>你这一局：好棋 ${g[0]}，可以 ${g[1]}，不够准确 ${g[2]}，失误 ${g[3]}，大漏着 ${g[4]}。</p><button class="go" data-a="new">再来一局</button></div>`);
      if(ix.length)h.push('<div><h3>最值得重下的几步</h3>'+ix.map(q=>`<div class="verd bad"><b>第 ${q.i+1} 手 ${kEsc(q.x.n)}：${KG[q.x.g]}</b><p>${q.x.t}</p><button data-back="${q.i}">回到这一步重走</button></div>`).join('')+'</div>')}
    else{if(S.mv.length<2&&!S.done.length)h.push(`<div class="verd"><p>${cfg.hello}</p><button data-a="les">去上入门课</button></div>`);
      const x=[];if(my&&my.g!=null)x.push(`<div class="verd ${my.g>2?'bad':''}"><b>你走的 ${kEsc(my.n)}：${KG[my.g]}</b><p>${my.t}${my.after||''}</p>${pause?'<div class="row" style="margin-top:8px"><button class="go" data-a="undo">重走这一步</button><button data-a="keep">就这么走</button></div>':''}</div>`);if(op)x.push(`<p>${op.t}${mine&&!api.quiet?cfg.threat(api):''}</p>`);if(x.length)h.push('<div>'+x.join('')+'</div>');
      if(mine){const seg=`<div class="row"><button data-t="1" aria-pressed="${S.think}">不给提示</button><button data-t="0" aria-pressed="${!S.think}">直接给建议</button></div>`;
        if(!A||!A.list.length)h.push(`<div><h2>${S.think?'先自己找一步':'正在分析局面……'}</h2>${seg}</div>`);else{const t3=top3(),c=t3[cand]||t3[0],w=cfg.explain(c.u,api,c);let s;
          if(rev<3)s=`<h2>${rev<1?'先自己找一步':'提示'}</h2>${rev>0?`<p>方向：${cfg.dir[w[0].k]||'找一步最稳妥的棋。'}</p>`:'<p>想不出来就点下面，一层一层给提示。</p>'}${rev>1?`<p>${cfg.where(c.u,api)}</p>`:''}<button class="go" data-a="more">${['给个方向','再具体一点','告诉我答案'][rev]}</button>`;
          else{const nx=cfg.next?.(c,api)||'';s=`<h2>建议：${cfg.label(c.u,api)}</h2><ul class="why">${w.map(y=>`<li>${y.t}</li>`).join('')}</ul>${nx?`<p class="mut">往后看：${nx}</p>`:''}`+(t3.length>1?`<div class="cands">${t3.map((y,i)=>`<button data-c="${i}" aria-pressed="${i==cand}"><span>${i+1}. ${cfg.label(y.u,api)}</span><span>${i?y.w>t3[0].w-TH[0]?'差不多好':'也可以':'首选'}</span></button>`).join('')}</div>`:'')}
          h.push(`<div>${s}${seg}</div>`)}}
      const g=cfg.world(api,ev);h.push(`<div>${S.think?'<details class="gv"><summary>纵观全局（点开看）</summary>':'<h2>纵观全局</h2>'}<div class="bar" role="img" aria-label="${g.head}"><span style="width:${Math.round(ev*100)}%;background:${g.cols[0]}"></span><span style="flex:1;background:${g.cols[1]}"></span></div><p><b>${g.head}</b></p>${g.lines.map(x=>`<p>${x}</p>`).join('')}<ul class="chk">${g.li.map(([y,t])=>`<li class="${y?'y':''}">${t}</li>`).join('')}</ul>${mine&&g.duo?`<div class="duo">${g.duo.map(([t,x,b])=>`<p class="${b?'bad':''}"><b>${t}</b><br>${x}</p>`).join('')}</div>`:''}${S.think?'</details>':''}</div>`)}
    if(S.mv.length)h.push(`<details class="kp"><summary>棋谱（${S.mv.length} 手）</summary><p class="log">${S.mv.map((x,i)=>`${i+1}. ${kEsc(x.n)}${x.g>2?'？':''}`).join('　')}</p></details>`);
    const op_=[...$('coach').querySelectorAll('details[open]')].map(x=>x.className);$('coach').innerHTML=h.join('');for(const x of $('coach').querySelectorAll('details'))x.open=op_.includes(x.className)}
  $('coach').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.p){cfg.preAct(d.p,api);return}if(d.c)cand=+d.c;else if(d.t){S.think=d.t=='1';rev=S.think?0:3;cand=0;save()}else if(d.back){tok++;S.mv.length=+d.back;S.over=null;cfg.unover?.(S);turn();return}else if(d.a=='more')rev++;else if(d.a=='undo'){undo();return}else if(d.a=='keep'){reply();return}else if(d.a=='les'){location.hash=cfg.hash+'lessons';return}else if(d.a=='new'){fresh();return}sel=null;draw();coach();idle()};
  function fresh(){tok++;S.mv=[];S.over=null;S.lvl=+$('lvl').value;S.me=+$('side').value;ev=.5;S.x={};cfg.fresh?.(api);$('set').hidden=true;$('new').setAttribute('aria-expanded',false);turn()}
  $('undo').onclick=undo;$('start').onclick=fresh;$('new').onclick=()=>{const o=$('set').hidden;$('set').hidden=!o;$('new').setAttribute('aria-expanded',o)};
  for(const t of cfg.tools)$(t.id).onclick=()=>{if(t.ov){for(const q of cfg.tools)if(q.ov&&q!=t&&q.grp&&q.grp==t.grp)S.ov[q.ov]=false;S.ov[t.ov]=!S.ov[t.ov];save();draw();idle()}else if(!busy&&!pause)t.act(api)};
  /* 入门课 */
  const LES=cfg.les;let ln=0,pl=[],lsel=null,ldone=false,bad=0,lk=0,hint=false;const T=()=>LES[S.les].t[S.task],arr=x=>typeof x=='string'?x.split(' '):x;
  const want=()=>{const t=T();return t.tap||(t.line?arr(t.line)[ln]:t.any?arr(t.any)[0]:t.show)};
  function lpos(){cfg.lload(E,T());for(const u of pl)cfg.lplay(E,u,T())}
  function lload(){ln=0;pl=[];lsel=null;ldone=false;bad=0;lk++;ldraw();ltext();$('lsay').innerHTML=T().g}
  function ldraw(){lpos();cfg.ldraw(B2,E,T(),{sel:lsel,hint:hint&&!ldone?want():null,last:pl.at(-1),done:ldone,S})}
  function ltap(s){if(ldone||bad)return;lpos();const t=T(),r=cfg.ltap(E,s,lsel,t);if(r==null){lsel=null;ldraw();return}if(r.sel!=null){lsel=r.sel;ldraw();return}if(r.no){$('lsay').innerHTML=r.no;return}lsel=null;const u=r.u;let ok=t.tap?u==t.tap||arr(t.tap2||'').includes(u):t.line?u==arr(t.line)[ln]:t.not?!arr(t.not).includes(u):arr(t.any).includes(u);if(!t.tap)pl.push(u);
    if(!ok){bad=1;ldraw();const k=lk;$('lsay').innerHTML=(t.no||'不是这一步。')+' 再试一次。';setTimeout(()=>{if(k!=lk)return;bad=0;if(!t.tap)pl.pop();ldraw()},1300);return}
    if(t.line){ln++;const l=arr(t.line);if(ln<l.length){hint=false;ldraw();$('lsay').innerHTML=t.why[(ln-1)/2]||'';bad=1;const k=lk;setTimeout(()=>{if(k!=lk)return;bad=0;pl.push(l[ln++]);ldraw()},850);return}}
    ldone=true;hint=false;const id=S.les+'-'+S.task;if(!S.done.includes(id))S.done.push(id);save();$('lsay').innerHTML=t.ok;ldraw();ltext()}
  function ltext(){const l=LES[S.les],t=T(),last=S.task==l.t.length-1,end=last&&S.les==LES.length-1;$('ltxt').innerHTML=`<h2>${S.les+1}. ${l.n}</h2>${l.p.map(x=>`<p>${x}</p>`).join('')}<p><b>练习 ${S.task+1}/${l.t.length}：</b>${t.g}</p><div class="row">${ldone?`<button class="go" data-l="next">${end?'学完了，去下棋':last?'下一课':'下一题'}</button>`:'<button class="go" data-l="hint">给我提示</button>'}<button data-l="re">重来</button></div>`;
    $('llist').innerHTML=LES.map((x,i)=>`<button data-i="${i}" aria-pressed="${i==S.les}"><span>${i+1}. ${x.n}</span><span>${x.t.every((_,j)=>S.done.includes(i+'-'+j))?'已学会':''}</span></button>`).join('')}
  $('ltxt').onclick=e=>{const a=e.target.closest('button')?.dataset.l;if(!a)return;if(a=='hint'){hint=true;lsel=null;ldraw();return}hint=false;if(a=='next'){if(S.task<LES[S.les].t.length-1)S.task++;else if(S.les<LES.length-1){S.les++;S.task=0}else{S.les=S.task=0;save();location.hash=cfg.hash+'play';return}save()}lload()};
  $('llist').onclick=e=>{const b=e.target.closest('button');if(b){S.les=+b.dataset.i;S.task=0;hint=false;save();lload();$('b2').scrollIntoView({block:'nearest'})}};
  function show(v){for(const x of['play','lessons','cheats']){$('v-'+x).hidden=x!=v;$('t-'+x).setAttribute('aria-selected',x==v)}if(v=='lessons')lload();if(v=='play'){draw();coach()}}
  function start(d){boot();let o=null;try{o=JSON.parse(localStorage.getItem(KEY))}catch(e){}if(d&&d.mv)o=d;if(o&&Array.isArray(o.mv)&&cfg.okSave(o,E))S={...S,...o};if(!LES[S.les]?.t[S.task])S.les=S.task=0;const l=S.mv.at(-1);if(l&&l.me&&!l.auto&&l.g==null)S.mv.pop();if(!S.h2){S.h2=1;S.think=true}$('lvl').value=S.lvl;$('side').value=S.me;cfg.boot?.(api);turn()}
  return{start,show,state:()=>S}}
const STONE=['','<b class="st s1"></b>','<b class="st s2"></b>'],NUM=(i,on)=>`<em class="${on?'on':''}">${i}</em>`;

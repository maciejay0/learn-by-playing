/* 看表情、电工、网络安全、穿搭四门课共用：标签页、课程播放、存档。
   课程：{n 课名, s:[步骤], end 小结}
   课程带 adv:1 的归到“进阶”，adv:2 是第三组，组名用 boot 的 lv:[…] 给。编号按组各自从 1 开始。动手题也可以登记在 Kit.W[名字]={enter,html,on:{},input,change}，按钮写 data-a="w" data-f="函数名"
   步骤：h 讲解；ask 选择题 {q,o,a,w}；w 动手题（由各课的 A.widget 画，做对时调 Kit.ok）；hint 提示；set 进入时把舞台摆成什么样 */
self.Kit=(()=>{
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let A,S,R;const W={};const f=(x,...a)=>typeof x=='function'?x(...a):x??'';
const save=()=>{try{localStorage.setItem(A.key,JSON.stringify(S))}catch(e){}};
const step=()=>A.les[S.les].s[R.i];
function enter(i){R={i,ok:false,msg:'',bad:'',pick:[],hint:false,end:false,w:{}};const s=step();A.enter?.(s,R);W[s.w?.k]?.enter?.(s,R);draw(1)}
function draw(top){const full=A.full?.includes(S.tab);$('app').classList.toggle('full',!!full);for(const b of document.querySelectorAll('nav button'))b.setAttribute('aria-selected',b.dataset.v==S.tab);
  $('side').innerHTML=S.tab=='les'?vles():A.view[S.tab]();for(const c of document.querySelectorAll('#side .chips')){const b=c.querySelector('[aria-pressed=true]');if(b)c.scrollLeft=b.offsetLeft-c.offsetLeft-(c.clientWidth-b.offsetWidth)/2}A.after?.(S.tab,R,top);if(top){if(innerWidth>=760)$('side').scrollTop=0;else if(!full)scrollTo(0,0);else scrollTo(0,0)}save()}
function vles(){const L=A.les,l=L[S.les],s=step(),adv=l.adv|0,LV=A.lv||['入门','进阶'],no=i=>L.slice(0,i+1).filter(x=>(x.adv|0)==(L[i].adv|0)).length,cnt=v=>{const a=L.map((x,i)=>i).filter(i=>(L[i].adv|0)==v);return`${a.filter(i=>S.done.includes(i)).length}/${a.length}`},chips=(L.some(x=>x.adv)?`<div class="lvl" role="group" aria-label="难度">${LV.map((t,v)=>L.some(x=>(x.adv|0)==v)?`<button data-a="lvl" data-v="${v}" aria-pressed="${adv==v}">${t} ${cnt(v)}</button>`:'').join('')}</div>`:'')+`<div class="chips" id="lch" aria-label="选课">${L.map((x,i)=>(x.adv|0)!=adv?'':`<button data-a="les" data-i="${i}" aria-pressed="${i==S.les}">${S.done.includes(i)?'✓ ':''}${no(i)} ${x.n}</button>`).join('')}</div>`;
  if(R.end)return chips+`<div class="win"><h2>第 ${no(S.les)} 课学完了</h2><div>${f(l.end)}</div><div class="row">${S.les+1<L.length?`<button data-a="les" data-i="${S.les+1}">下一课：${L[S.les+1].n}</button>`:A.last||''}<button data-a="les" data-i="${S.les}">再来一遍</button></div></div>`;
  let b='';if(s.ask){const q=s.ask;b=`<h3>${q.q}</h3><div class="opt">${q.o.map((o,i)=>`<button data-a="ask" data-i="${i}" ${R.ok||R.pick.includes(i)?'disabled':''} class="${R.pick.includes(i)?(i==q.a?'y':'x'):''}">${o}</button>`).join('')}</div>`}
  if(s.w)b+=W[s.w.k]?.html?W[s.w.k].html(s,R):A.widget(s,R);
  const free=!s.ask&&!s.w;
  return chips+`<div class="steps" role="img" aria-label="第 ${R.i+1} 步，共 ${l.s.length} 步">${l.s.map((_,i)=>`<i class="${i<R.i?'d':i==R.i?'n':''}"></i>`).join('')}</div><h2>${s.t||l.n}</h2><div style="display:grid;gap:10px">${f(s.h)}</div>${s.more?`<details class="more"><summary>再深一点</summary><div>${f(s.more)}</div></details>`:''}${b}<div id="fb" aria-live="polite">${R.ok&&R.msg?`<p class="say y">${R.msg}</p>`:R.bad?`<p class="say x">${R.bad}</p>`:''}</div>${R.hint&&s.hint?`<p class="hint">${f(s.hint)}</p>`:''}<div class="row sp"><div class="row"><button data-a="back" ${R.i?'':'disabled'}>上一步</button>${s.hint&&!R.hint&&!R.ok?'<button data-a="hint">要提示</button>':''}${s.auto&&!R.ok?'<button data-a="auto">替我做</button>':''}</div><button class="go" data-a="next" ${free||R.ok?'':'disabled'}>${R.i+1<l.s.length?'下一步':'学完这课'}</button></div>`}
const ok=m=>{if(R.ok)return;R.ok=true;R.msg=m||'';R.bad='';draw()},no=m=>{if(R.ok)return;R.bad=m;draw()};
const on={lvl(d){const v=+d.v,L=A.les;if((L[S.les].adv|0)==v)return;let i=L.findIndex((x,j)=>(x.adv|0)==v&&!S.done.includes(j));if(i<0)i=L.findIndex(x=>(x.adv|0)==v);on.les({i})},
  w(d,b){W[step().w?.k]?.on?.[d.f]?.(d,step(),R,b)},
  les(d){S.les=+d.i;S.tab='les';enter(0)},
  ask(d){const q=step().ask,i=+d.i;R.pick.push(i);if(i==q.a)ok(q.w);else no(q.x?.[i]||'不是这个，再想想。')},
  back(){enter(R.i-1)},hint(){R.hint=true;draw()},auto(){step().auto(R);ok(step().say||'替你做好了，看一眼是怎么做的，再往下走。')},
  next(){const l=A.les[S.les];if(R.i+1<l.s.length)enter(R.i+1);else{R.end=true;if(!S.done.includes(S.les))S.done.push(S.les);A.leave?.();draw(1)}},
  tab(d){S.tab=d.v;A.tab?.(d.v);if(d.v=='les')enter(R.i);else draw(1)}};
function boot(a){A=a;S={done:[],les:0,tab:'les',...JSON.parse(JSON.stringify(A.state||{}))};document.querySelector('nav').innerHTML=A.tabs.map(([v,n])=>`<button role="tab" data-a="tab" data-v="${v}">${n}</button>`).join('');
  document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled||b.getAttribute('aria-disabled')=='true')return;const h=A.on?.[b.dataset.a]||on[b.dataset.a];h?.(b.dataset,b,e)});
  for(const n of['input','change'])document.addEventListener(n,e=>{if(S?.tab=='les'&&!R?.end&&e.target.closest?.('#side'))W[step().w?.k]?.[n]?.(e.target,step(),R)});
  const start=d=>{let o=null;try{o=JSON.parse(localStorage.getItem(A.key))}catch(e){}if(d&&Array.isArray(d.done))o=d;if(o&&Array.isArray(o.done))S={...S,...o};if(!A.les[S.les])S.les=0;if(!A.tabs.some(t=>t[0]==S.tab))S.tab='les';R={i:0};A.ready?.(S);A.tab?.(S.tab);if(S.tab=='les')enter(0);else{R={i:0,pick:[],w:{}};draw(1)}};
  const H=self.frameElement?null:self.claude?.hot;H?.snapshot?.(()=>S);H?.ready?H.ready(start):start(H?.data)}
return{W,$,esc,boot,draw,ok,no,save,enter,get S(){return S},get R(){return R},step}})();

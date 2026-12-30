/* 荒野求生自己的一份（从看表情等四门课 v1 改来）：标签页、课程播放、存档。比原版多了「看答案」，答对后把「下一步」滚到眼前。
   课程：{n 课名, s:[步骤], end 小结}
   步骤：h 讲解；ask 选择题 {q,o,a,w}；w 动手题（由各课的 A.widget 画，做对时调 Kit.ok）；hint 提示；set 进入时把舞台摆成什么样 */
self.Kit=(()=>{
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let A,S,R;const f=(x,...a)=>typeof x=='function'?x(...a):x??'';
const save=()=>{try{localStorage.setItem(A.key,JSON.stringify(S))}catch(e){}};
const step=()=>A.les[S.les].s[R.i];
function enter(i){R={i,ok:false,msg:'',bad:'',pick:[],hint:false,end:false,w:{}};const s=step();A.enter?.(s,R);draw(1)}
function draw(top){const full=A.full?.includes(S.tab);$('app').classList.toggle('full',!!full);for(const b of document.querySelectorAll('nav button'))b.setAttribute('aria-selected',b.dataset.v==S.tab);
  $('side').innerHTML=S.tab=='les'?vles():A.view[S.tab]();for(const c of document.querySelectorAll('#side .chips')){const b=c.querySelector('[aria-pressed=true]');if(b)c.scrollLeft=b.offsetLeft-c.offsetLeft-(c.clientWidth-b.offsetWidth)/2}A.after?.(S.tab,R,top);if(top){if(innerWidth>=760)$('side').scrollTop=0;else if(!full)scrollTo(0,0);else scrollTo(0,0)}save()}
function vles(){const L=A.les,l=L[S.les],s=step(),chips=`<div class="chips" id="lch" aria-label="选课">${L.map((x,i)=>`<button data-a="les" data-i="${i}" aria-pressed="${i==S.les}">${S.done.includes(i)?'✓ ':''}${i+1} ${x.n}</button>`).join('')}</div>`;
  if(R.end)return chips+`<div class="win"><h2>第 ${S.les+1} 课学完了</h2><div>${f(l.end)}</div><div class="row">${S.les+1<L.length?`<button data-a="les" data-i="${S.les+1}">下一课：${L[S.les+1].n}</button>`:A.last||''}<button data-a="les" data-i="${S.les}">再来一遍</button></div></div>`;
  let b='';if(s.ask){const q=s.ask;b=`<h3>${q.q}</h3><div class="opt">${q.o.map((o,i)=>`<button data-a="ask" data-i="${i}" ${R.ok||R.pick.includes(i)?'disabled':''} class="${R.pick.includes(i)?(i==q.a?'y':'x'):''}">${o}</button>`).join('')}</div>`}
  if(s.w)b+=A.widget(s,R);
  const free=!s.ask&&!s.w;
  return chips+`<div class="steps" role="img" aria-label="第 ${R.i+1} 步，共 ${l.s.length} 步">${l.s.map((_,i)=>`<i class="${i<R.i?'d':i==R.i?'n':''}"></i>`).join('')}</div><h2>${s.t||l.n}</h2><div style="display:grid;gap:10px">${f(s.h)}</div>${b}<div id="fb" aria-live="polite">${R.ok&&R.msg?`<p class="say y">${R.msg}</p>`:R.bad?`<p class="say x">${R.bad}</p>`:''}</div>${R.hint&&s.hint?`<p class="hint">${f(s.hint)}</p>`:''}<div class="row sp"><div class="row"><button data-a="back" ${R.i?'':'disabled'}>上一步</button>${s.hint&&!R.hint&&!R.ok?'<button data-a="hint">要提示</button>':''}${!free&&!R.ok?'<button data-a="auto">看答案</button>':''}</div><button class="go" data-a="next" ${free||R.ok?'':'disabled'}>${R.i+1<l.s.length?'下一步':'学完这课'}</button></div>`}
const ok=m=>{if(R.ok)return;R.ok=true;R.msg=m||'';R.bad='';draw();$('side').querySelector('[data-a=next]')?.scrollIntoView({block:'nearest'})},no=m=>{if(R.ok)return;R.bad=m;draw()};
const on={les(d){S.les=+d.i;S.tab='les';enter(0)},
  ask(d){const q=step().ask,i=+d.i;R.pick.push(i);if(i==q.a)ok(q.w);else no(q.x?.[i]||'不是这个，再想想。')},
  back(){enter(R.i-1)},hint(){R.hint=true;draw()},auto(){const q=step().ask;if(q){R.pick.push(q.a);ok(q.w)}else{A.solve?.(step());ok(step().say||'答案摆好了，看一眼再往下走。')}},
  next(){const l=A.les[S.les];if(R.i+1<l.s.length)enter(R.i+1);else{R.end=true;if(!S.done.includes(S.les))S.done.push(S.les);A.leave?.();draw(1)}},
  tab(d){S.tab=d.v;A.tab?.(d.v);if(d.v=='les')enter(R.i);else draw(1)}};
function boot(a){A=a;S={done:[],les:0,tab:'les',...JSON.parse(JSON.stringify(A.state||{}))};document.querySelector('nav').innerHTML=A.tabs.map(([v,n])=>`<button role="tab" data-a="tab" data-v="${v}">${n}</button>`).join('');
  document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled||b.getAttribute('aria-disabled')=='true')return;const h=A.on?.[b.dataset.a]||on[b.dataset.a];h?.(b.dataset,b,e)});
  const start=d=>{let o=null;try{o=JSON.parse(localStorage.getItem(A.key))}catch(e){}if(d&&Array.isArray(d.done))o=d;if(o&&Array.isArray(o.done))S={...S,...o};if(!A.les[S.les])S.les=0;if(!A.tabs.some(t=>t[0]==S.tab))S.tab='les';R={i:0};A.ready?.(S);A.tab?.(S.tab);if(S.tab=='les')enter(0);else{R={i:0,pick:[],w:{}};draw(1)}};
  const H=self.frameElement?null:self.claude?.hot;H?.snapshot?.(()=>S);H?.ready?H.ready(start):start(H?.data)}
return{$,esc,boot,draw,ok,no,save,enter,get S(){return S},get R(){return R},step}})();

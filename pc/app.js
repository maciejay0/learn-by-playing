// 界面：把手里的零件、目标点、按住往下压这些手法，翻译成 Sim 的动作
{
const $=i=>document.getElementById(i),cl=o=>JSON.parse(JSON.stringify(o)),KEY='pc-coach-1',R=Math.round;
let D={tab:'les',les:0,done:[],ord:0,cfg:{},passed:[],self:null,fix:0,fixed:[]};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){}};
let S=Sim.blank(),Q=Sim.pick(Sim.DEF),W=null,hist=[],msg='',bad=0,info=null,step=0,hint=0,scr='off',post=null,bt=[],th={},ready=0,moves=0,slips=0,won=0,ans='',rep=0,busy=0;
/* ---------- 声音 ---------- */
let ac=null;const snd=(f,d=.05,v=.12)=>{try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();const o=ac.createOscillator(),g=ac.createGain();o.type='square';o.frequency.setValueAtTime(f,ac.currentTime);o.frequency.exponentialRampToValueAtTime(f*.45,ac.currentTime+d);g.gain.setValueAtTime(v,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+d)}catch(e){}};
/* ---------- 状态和动作 ---------- */
const is3=()=>['les','self','fix'].includes(D.tab),L=()=>LES[D.les],stp=()=>D.tab=='les'?L().steps[step]:null;
const say=(m,b=0)=>{msg=m;bad=b;info=null};
function sync(){Scene.sync(S,Q,W,post)}
function act(name,a,quiet){const before=cl(S),r=Sim.op(S,Q,name,a);if(!r.ok){S=before;slips++;say(r.msg,1);snd(140,.12,.08)}else{if(!['power','bios','hz'].includes(name)){hist.push(before);if(hist.length>60)hist.shift()}if(D.tab=='fix'&&!['power','bios','hz','sw','off'].includes(name))moves++;if(!quiet)say(r.msg);if(r.half)snd(240,.05,.06);else snd(name=='lever'||name=='sw'?420:900,.04)}
 if(r.post){post=r.post;boot()}else if(!S.on)off();rep=0;sync();return r}
function off(){bt.forEach(clearTimeout);bt=[];scr='off';post=S.on?post:null}
function boot(){bt.forEach(clearTimeout);bt=[];if(!S.on){scr='off';return}scr='boot';Scene.boot();Scene.look('caseBoard');const p=post,n=p.led?['CPU','DRAM','VGA','BOOT'].indexOf(p.led):4;bt.push(setTimeout(()=>{if(!S.on)return;scr=p.screen;say({CPU:'风扇转了，但 CPU 灯一直亮着。',DRAM:'风扇转了，灯停在 DRAM。',VGA:'风扇转了，灯停在 VGA。',BOOT:'自检走到最后，停在 BOOT。'}[p.led]||(p.ok?'四个灯依次灭了，自检通过。':scr=='nosignal'||scr=='none'?'四个灯都灭了，屏幕却没有画面。':'屏幕上有提示。'),!p.ok);
  if(p.dies)bt.push(setTimeout(()=>{S.on=0;off();say('几秒钟后机器自己断电了，CPU 温度过高的保护。',1);sync();draw()},2600));sync();draw();check()},Math.max(900,(Math.min(n,4)+1)*560)));}
/* ---------- 目标点 ---------- */
const BT=['socket','RAM','M2_1','pcie1','pcie2','ATX24','EPS','CPU_FAN','SYS_FAN','F_PANEL','USB3'];
const targets=()=>{if(!W)return[];if(!W.t)return W.it=='hdmi'||W.it=='ac'?['HDMI_MB',...(S.gpu?['HDMI_GPU']:[]),'AC']:W.it=='board'||W.it=='psu'?['CASE','PSU_BAY','CAGE']:[...BT,...(S.gpu?['GPU_PWR']:[])];if(W.it=='ram'&&!W.slot)return['A1','A2','B1','B2'].filter(k=>S.ram[k]<2);return[]};
const MAP={cpu:'socket',cooler:'socket',socket:'socket',ramslot:'RAM',slotA1:'RAM',slotA2:'RAM',slotB1:'RAM',slotB2:'RAM',m2slot:'M2_1',hs:'M2_1',m2:'M2_1',pcie1:'pcie1',pcie2:'pcie2',h_ATX24:'ATX24',h_EPS:'EPS',h_CPU_FAN:'CPU_FAN',h_SYS_FAN:'SYS_FAN',h_F_PANEL:'F_PANEL',h_USB3:'USB3',h_GPU_PWR:'GPU_PWR',acsock:'AC',case:'CASE',standoff:'CASE',grommet:'CASE',cage:'CAGE',psuvent:'PSU_BAY'};
const home=()=>D.tab=='les'?(stp()?.v||L().v):S.board?'case':'board';
const VWT={cpu:'socket',ram:'ram',m2:'m2',hs:'m2',paste:'socket',cooler:'cooler',psu:'psu',gpu:'pcie',atx:'atx',eps:'eps',gpw:'gpw',usb:'usb',fp:'fpan',board:'case'};
function take(it){if(busy)return;if(W&&W.it==it){W=null;say('放回托盘了。');back();return}if(Sim.live(S)&&it!='hdmi'){say('机器还通着电。先断电，再动手。',1);snd(140,.12,.08);draw();return}W={it};info=null;snd(520,.03,.07);say(`手上拿着${Sim.IN[it]}。点画面里的圆点，放到你觉得对的地方。`);Scene.look(it=='hdmi'||it=='ac'?'rear':it=='board'||it=='psu'?'case':S.board?'caseBoard':'board');sync();draw()}
function aim(t){if(!W||busy)return;if(W.t=='RAM'){W.slot=t;W.flip=S.ram[t]==1?0:Math.random()<.6?1:0;say(`${t} 槽。看小图对准缺口，再压下去。`);sync();draw();return}
 const r=Sim.block(S,Q,W.it,t);if(r){slips++;say(r,1);snd(140,.12,.08);draw();return}W.t=t;const it=W.it;
 if(['usb','sfan','cfan','hdmi','ac'].includes(it)){sync();const k=it,a={t};Scene.look(it=='usb'?'usb':it=='hdmi'?'rear':it=='ac'?'rearPsu':t=='CPU_FAN'?'fan':'sfan');busy=1;draw();setTimeout(()=>{busy=0;act(k,a);W=null;sync();draw();check()},620);return}
 if(it=='cpu')W.rot=1+(Math.random()*3|0);if(it=='psu')W.flip=1;Scene.look(VWT[it]);say({cpu:'悬在插座上方了。对准方向再放。',ram:'选一条槽。',m2:'对准插槽的方向，斜着插。',hs:'散热片在手上。',paste:'挤多少？',cooler:'散热器在 CPU 正上方。',psu:'现在风扇朝上。',gpu:'对准插槽了。要用力，按住不放。',atx:'对准了。按住往里推，直到卡扣响。',eps:'对准了。按住往里推，直到卡扣响。',gpw:'对准了。按住往里推，直到完全没有缝。',fp:'这个小插头是 POWER SW。选两根针。',board:'主板在铜柱上方了。'}[it]||'');sync();draw()}
function fin(){W=null;sync();draw();check()}
function back(){Scene.look(home());sync();draw()}
/* 按住往下压 */
let pr=null;function pressDown(b){if(pr||busy)return;const i=b.querySelector('i'),t0=performance.now();const tick=n=>{if(!pr)return;pr.p=Math.min(1,(n-t0)/950);i.style.transform=`scaleX(${pr.p})`;if(pr.p>=1){pr=null;seat(0)}else pr.r=requestAnimationFrame(tick)};pr={p:0,r:requestAnimationFrame(tick)}}
function pressUp(){if(!pr)return;const p=pr.p;cancelAnimationFrame(pr.r);pr=null;if(p>.3)seat(1);else{say('太轻了，没压进去。按住不要松手。',1);draw()}}
function seat(half){const it=W.it;let r;if(it=='ram')r=act('ram',{slot:W.slot,flip:W.flip,half});else if(it=='gpu')r=act('gpu',{t:W.t,half});else r=act(it,{half});if(!r.ok||half){draw();return}snd(1500,.03,.2);if(it=='gpu'){draw();check(1);return}fin()}
/* ---------- 点到零件：说明和能做的事 ---------- */
const CB=['atx','eps','gpw','usb','fp','sfan','cfan','hdmi','ac'];
function opsFor(id){const o=[],a=(l,f)=>o.push([l,f]),out=p=>()=>{act('out',{p});draw();check()},go=(it,t,x)=>()=>{W={it,t,...x};info=null;say('继续。');Scene.look(VWT[it]);sync();draw()};
 if(['socket','cpu'].includes(id)&&!S.cooler){a(S.lever?'压下拉杆':'抬起拉杆',()=>{act('lever');Scene.look('socket');draw();check()});if(S.cpu&&S.lever)a('取出 CPU',out('cpu'));if(S.paste)a('擦掉硅脂',()=>{act('wipe');draw()})}
 if(id=='cooler'){if(S.scr[0]+S.scr[1]<4)a('拧螺丝',go('cooler','socket'));if(S.uneven)a('松开重拧',()=>{act('loosen');go('cooler','socket')()});a('拆下散热器',out('cooler'))}
 if(id in S.ram){if(S.ram[id]==1)a('再压一压',go('ram','RAM',{slot:id,flip:0}));a('取出来',out(id))}
 if(id=='hs')a('拆下散热片',()=>{act('hsoff');draw();check()});if(id=='m2'){if(S.m2==1)a('压平，拧上螺丝',()=>{act('m2scr');draw();check()});a('取出来',out('m2'))}
 if(id=='gpu'){if(S.gseat==1)a('再压一压',go('gpu',S.gpu));if(!S.gscr&&S.gseat==2)a('拧上螺丝',()=>{act('gscr');draw();check()});a('拆下显卡',out('gpu'))}
 if(CB.includes(id)&&S[id]){if(S[id]===1&&['atx','eps','gpw'].includes(id))a('往里插紧',go(id,Sim.CAB[id][1]));a('拔下来',out(id))}
 if(id=='covers'&&S.covers)a('拆掉两片挡片',()=>{act('covers');draw();check()});if(['sw','acsock'].includes(id)&&S.psu)a(S.sw?'拨到 O，断电':'拨到 I，通电',()=>{act('sw');draw();check()});
 if(id=='pwrbtn'&&S.board)a('按开机键',power);if(id=='psu')a('取出电源',out('psu'));if(id=='board'&&S.board){if(!S.bscr)a('拧上螺丝',()=>{act('bscr');draw();check()});a('拆出主板',out('board'))}return o}
function power(){if(busy)return;W=null;act('power');draw();check()}
function tap(id){if(busy||!is3())return;const s=stp();
 if(s?.find&&!won){if(s.find.includes(id)){snd(1200,.05);ans=INFO[id in S.ram?'stick':id]?.[0]+'，对了。'+s.a;say(ans);next(1)}else{const i=INFO[id in S.ram?'stick':id]||INFO.board;slips++;say(`这是${i[0]}。${i[1]}`)}draw();return}
 if(W&&W.t=='RAM'&&!W.slot){const k=id.replace('slot','');if(k in S.ram&&S.ram[k]<2)return aim(k);return}
 if(W&&!W.t){const t=W.it=='board'||W.it=='psu'?(id=='case'?'CASE':MAP[id]):MAP[id];if(t&&targets().includes(t))return aim(t);return}if(W)return;
 info=id;bad=0;msg='';snd(700,.02,.05);draw()}
Scene.tap=tap;
/* ---------- 小图 ---------- */
const sv=(b,v='0 0 100 100')=>`<svg viewBox="${v}" aria-hidden="true">${b}</svg>`;
function fig(){if(!W)return'';const it=W.it;
 if(it=='cpu'&&W.t)return sv(`<rect x="4" y="4" width="92" height="92" rx="8" fill="#9aa3ad"/><path d="M6 94V72L28 94z" fill="#ffc21a"/><g style="transform-origin:50px 50px;transform:rotate(${W.rot*90}deg);transition:transform .25s"><rect x="20" y="20" width="60" height="60" rx="3" fill="#2f7d55"/><rect x="28" y="28" width="44" height="44" rx="5" fill="#d3d8dc"/><path d="M21 79V64L36 79z" fill="#ffc21a"/></g>`);
 if(it=='ram'&&W.slot){const n=W.flip?56:42;return sv(`<path d="M8 14H92V60H${n+6}V52H${n}V60H8z" fill="#2f7d55"/><path d="M8 14H92V44H8z" fill="#cfd5da"/><path d="M10 54H${n-1}v6H10zM${n+7} 54H90v6H${n+7}z" fill="#ffc21a"/><path d="M4 72H42V66H48V72H96V92H4z" fill="#3a4150"/>`)}
 if(it=='paste'&&W.t)return sv(`<rect x="10" y="10" width="80" height="80" rx="8" fill="#cfd5da" stroke="#7d868f" stroke-width="2"/><circle cx="50" cy="50" r="5" fill="#6d7780"/><circle cx="50" cy="50" r="12" fill="none" stroke="#6d7780" stroke-width="2" stroke-dasharray="4 3"/><circle cx="50" cy="50" r="34" fill="none" stroke="#6d7780" stroke-width="2" stroke-dasharray="4 3"/>`);
 return''}
function fpFig(lab,btn){const c='#151923',X=i=>16+i*34,P=(r,i)=>`<rect x="${X(i)}" y="${r?62:26}" width="20" height="20" rx="3" fill="#e8b63a" stroke="${c}" stroke-width="2"/>`,B=(k,r,i,col,t)=>`<g ${btn?`data-fp="${k}" role="button" tabindex="0" aria-label="${r?'下':'上'}排第 ${i+1}、${i+2} 根针" style="cursor:pointer"`:''}><rect x="${X(i)-6}" y="${r?55:19}" width="66" height="34" rx="7" fill="${lab?col:'#fff'}" stroke="${c}" stroke-width="2"/>${P(r,i)}${P(r,i+1)}${lab?`<text x="${X(i)+27}" y="${r?104:14}" text-anchor="middle" font-size="12" font-weight="700" fill="var(--ink)">${t}</text>`:''}</g>`;
 return`<svg viewBox="0 0 184 112" style="width:${btn?'min(230px,58vw)':'100%'};height:auto" role="img" aria-label="面板针脚">${B('HDD',0,0,'#d7dce6','硬盘灯')}${B('RST',0,2,'#d7dce6','重启键')}${B('LED',1,0,'#d7dce6','电源灯')}${B('PWR',1,2,'#ffe08a','开机键')}${P(0,4)}</svg>`}
$('fpfig').innerHTML=fpFig(1,0);
/* ---------- 工作条 ---------- */
let BB=[];const bt_=(l,f,go)=>{BB.push(f);return`<button data-b="${BB.length-1}" class="${go?'go':''}">${l}</button>`},prs=l=>`<button class="go press" id="press"><i></i><span>${l}</span></button>`;
function bar(){BB=[];let t='',b='',f=fig();if(info){const id=info,i=INFO[id in S.ram?'stick':id]||['零件',''];const o=opsFor(id);t=`<p><b>${i[0]}</b>　${i[1]}</p>`;b=o.map(([l,g])=>bt_(l,g)).join('')}
 else{t=msg?`<p>${msg}</p>`:won?'':stp()?`<p><b>${stp().t}</b></p><p class="mut">${stp().find?'拖动可以转视角，两指可以放大。':'从托盘拿零件，或者点画面里的东西。'}</p>`:'<p class="mut">从托盘拿零件，或者点画面里的东西看它是什么。拖动可以转视角。</p>';
  if(W&&!busy){const it=W.it;const cancel=bt_('放回去',()=>{W=null;say('放回托盘了。');back()});
   if(!W.t)b=cancel;else if(it=='cpu')b=bt_('转 90°',()=>{W.rot=(W.rot+1)%4;msg='';snd(500,.02,.05);sync();draw()})+bt_('放下去',()=>{if(act('cpu',{rot:W.rot}).ok)fin();else draw()},1)+cancel;
   else if(it=='ram')b=W.slot?bt_('掉个头',()=>{W.flip^=1;msg='';snd(500,.02,.05);sync();draw()})+prs('按住往下压')+cancel:cancel;
   else if(it=='m2')b=S.m2?bt_('压平，拧上螺丝',()=>{act('m2scr');fin()},1):bt_('斜着插进去',()=>{act('m2');draw();check(1)},1)+cancel;
   else if(it=='hs')b=(S.hsfilm?W.look?bt_('撕掉这层膜',()=>{act('hsfilm');draw()},1):bt_('翻过来看看',()=>{W.look=1;say('背面的导热垫上，贴着一层透明膜。');draw()}):'')+bt_('盖上去',()=>{if(act('hs').ok)fin();else draw()},!S.hsfilm)+cancel;
   else if(it=='paste')b=[['一粒米',2],['一粒豌豆',1],['一大坨',3]].map(([l,n])=>bt_(l,()=>{act('paste',{n});fin()})).join('')+cancel;
   else if(it=='cooler'){if(!S.cooler)b=(W.look?S.film?bt_('撕掉这层膜',()=>{act('film');draw()},1):'':bt_('翻过来看底面',()=>{W.look=1;Scene.look('under');say(S.film?'铜底座上贴着一层透明膜，边上有个小红片。':'底座很干净，没有膜。');sync();draw()}))+bt_('压上去',()=>{W.look=0;Scene.look('cooler');if(act('cooler').ok){draw();check(1)}else draw()},!S.film)+cancel;
    else{const d=n=>'●'.repeat(n)+'○'.repeat(2-n),sc=i=>()=>{act('screw',{i});if(S.scr[0]+S.scr[1]==4)fin();else draw()};b=bt_('上面拧两圈 '+d(S.scr[1]),sc(1))+bt_('下面拧两圈 '+d(S.scr[0]),sc(0))+(S.scr[0]+S.scr[1]?bt_('松开重拧',()=>{act('loosen');draw()}):'')}}
   else if(it=='board')b=S.board?bt_('拧上螺丝',()=>{act('bscr');fin()},1):bt_('放到铜柱上',()=>{act('board');draw();check(1)},1)+cancel;
   else if(it=='psu')b=bt_('翻个面',()=>{W.flip^=1;say(W.flip?'现在风扇朝上。':'现在风扇朝下。');snd(500,.02,.05);sync();draw()})+bt_('推进去',()=>{act('psu',{flip:W.flip});fin()},1)+cancel;
   else if(it=='gpu')b=S.gseat==2?bt_('拧上螺丝',()=>{act('gscr');fin()},1):prs('按住往下压')+cancel;
   else if(it=='fp'){t+=fpFig(W.man,1);b=bt_(W.man?'合上说明书':'看说明书',()=>{W.man=!W.man;draw()})+cancel}
   else b=prs('按住往里插')+cancel}
  else if(won&&!W&&D.tab=='les')b=D.les<LES.length-1?bt_('下一课：'+LES[D.les+1].n,A.nextl,1):bt_('自己装一台',A.toself,1);
  else if(!W&&bad&&/通着电/.test(msg))b=bt_('关机并断电',()=>{act('off');draw()},1)}
 $('bar').className=bad?'no':'';$('bar').innerHTML=f+`<div class="t">${t}${b?`<div class="row">${b}</div>`:''}</div>`}
/* ---------- 托盘 ---------- */
const PASTE='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 75 65"><g transform="rotate(-28 37 32)"><path d="M18 24h34v16H18z" fill="#e6eaf0" stroke="#5d6676" stroke-width="2"/><path d="M24 26h20v12H24z" fill="#8c959e"/><path d="M52 28h8v8h-8zM60 30h9v4h-9z" fill="#2450c4"/><path d="M6 30h12v4H6zM4 24h4v16H4z" fill="#5d6676"/></g></svg>');
function tray(){let l=Sim.left(S,Q);if(stp()?.find){$('tray').hidden=true;return}$('tray').hidden=false;if(D.tab=='les'){const all=new Set(L().steps.map(s=>s.it).filter(Boolean)),ex={1:['ram','m2'],2:['m2','cooler'],3:['cooler'],4:['m2'],5:['gpu'],6:['gpw'],7:['hdmi'],8:[]}[D.les]||[];if(D.les==3)all.add('hs');if(D.les==4)all.add('cfan'),all.add('paste');if(D.les==7)all.add('gpw');l=l.filter(k=>all.has(k)||ex.includes(k))}
 const ht=hint&&stp()?.it;const nm={board:'主板（整块）'};$('tray').innerHTML=l.map(k=>`<button data-i="${k}" aria-pressed="${W?.it==k}" class="${ht==k&&W?.it!=k?'hit':''}"><img alt="" src="${k=='paste'?PASTE:th[k]||''}">${nm[k]||Sim.IN[k]}${k=='ram'&&Q.ram.k-Sim.sticks(S)>1?` ×${Q.ram.k-Sim.sticks(S)}`:''}</button>`).join('')||'<p>托盘空了，零件都装上了。</p>'}
/* ---------- 画面上的点 ---------- */
let dk=null;function dots(){const ts=busy?[]:targets(),s=stp(),h=hint&&s,want=h?(W?.t=='RAM'?s.slot:s.it==W?.it?(typeof s.at=='function'?s.at(S):s.at):''):'',k=ts.join()+want;if(k!=dk){dk=k;$('dots').innerHTML=ts.map((t,i)=>`<button data-t="${t}" class="${t==want?'hit':''}" aria-label="${W?.t=='RAM'?t+' 槽':'位置 '+(i+1)}">${W?.t=='RAM'?`<b>${t}</b>`:''}</button>`).join('')}for(const b of $('dots').children){const p=Scene.at(b.dataset.t);b.hidden=!p||!p.ok;if(p)b.style.transform=`translate(${p.x}px,${p.y}px)`}
 const r=$('ring'),a=h&&!W&&!busy&&!won?(typeof s.at=='function'?s.at(S):s.at):'',p=a&&(!s.it||s.it=='ac'&&S.ac)?Scene.at(a):null;r.hidden=!p||!p.ok;if(p){r.style.left=p.x+'px';r.style.top=p.y+'px'}}
Scene.onframe(dots);
/* ---------- 屏幕 ---------- */
const LEDS=()=>`<div class="led" aria-label="主板调试灯">${['CPU','DRAM','VGA','BOOT'].map(k=>`<span><i class="${S.on&&post?.led==k&&scr!='boot'?'on':''}"></i>${k}</span>`).join('')}</div>`;
function screen(){const c=(h,k='c')=>`<div class="mon ${k}">${h}</div>`,b=S.on?Sim.bench(S,Q):null;let h;
 if(!S.on)h=c('<p>没有画面。机器没有开。</p>');else if(scr=='boot')h=c('<p>自检中…</p>');else if(scr=='none')h=c('<p>显示器还没有接。</p>');else if(scr=='nosignal')h=c('<p>没有信号</p>');
 else if(scr=='hot')h=c('<p>CPU 98 ℃，还在往上升…</p>');else if(scr=='fan')h=c('<p lang="en">CPU Fan Error!<br>Press F1 to Run SETUP</p>');else if(scr=='nodisk')h=c('<p lang="en">Reboot and Select proper Boot device</p>');
 else if(scr=='post')h=c(`<p>自检通过。内存 ${Q.ram.gb} GB，固态已识别。</p><div class="row" style="justify-content:center"><button data-a="bios">进 BIOS</button><button data-a="desk">进系统</button></div>`);
 else if(scr=='bios')h=c(`<b>BIOS 设置</b><dl><dt>CPU 温度（空闲）</dt><dd>${R(28+(b.t-28)*.35)} ℃</dd><dt>内存速度</dt><dd>${b.mt} MT/s</dd><dt>启动盘</dt><dd>M.2 固态</dd></dl><div class="row"><button data-a="expo" aria-pressed="${!!S.expo}">EXPO ${S.expo?'已打开':'已关闭'}</button><button data-a="desk">保存并进系统</button></div>`,'');
 else h=c(`<b>系统桌面</b><dl><dt>满载时 CPU</dt><dd>${b.t} ℃${b.hot?'，正在降速':''}</dd><dt>内存</dt><dd>${b.mt} MT/s，${b.dual?'双':'单'}通道</dd><dt>游戏能跑</dt><dd>${b.fps} 帧</dd><dt>屏幕能显示</dt><dd>${b.seen} 帧</dd></dl><div class="row"><button data-a="hz60" aria-pressed="${S.hz==60}">60 赫兹</button><button data-a="hz144" aria-pressed="${S.hz==144}">144 赫兹</button><button data-a="bios">重启进 BIOS</button></div>`,'desk');
 return`${h}${LEDS()}<div class="row"><button class="${S.on?'':'go'}" data-a="power">${S.on?'关机':'按开机键'}</button>${S.psu?`<button data-a="${S.sw?'off':'sw'}">${S.sw?'断电，拨到 O':'通电，拨到 I'}</button>`:''}</div>`}
/* ---------- 右侧面板 ---------- */
function side(){const el=$('side');if(D.tab=='les'){const l=L(),s=stp(),n=l.steps.length;let h=`<div class="mut">第 ${D.les+1} 课，共 ${LES.length} 课</div><h2>${l.n}</h2><div class="steps" aria-label="进度 ${Math.min(step,n)}/${n}">${l.steps.map((_,i)=>`<i class="${i<step?'d':i==step?'n':''}"></i>`).join('')}</div>`;
  if(won)h+=`<div class="win"><h2>${D.les==LES.length-1?'点亮了':'这一课完成'}</h2><p>${l.end}</p><div class="row">${D.les<LES.length-1?'<button data-a="nextl">下一课：'+LES[D.les+1].n+'</button>':'<button data-a="toself">自己装一台</button>'}<button class="o" data-a="again">再来一遍</button></div></div>`;
  else h+=`<h3 style="font-size:20px;line-height:1.3">${s.t}</h3><p>${s.d}</p>${s.w?`<p class="why"><b>为什么：</b>${s.w}</p>`:''}${hint?`<p class="hint">${s.h}</p>`:''}<div class="row">${hint?'':'<button data-a="hint">给我提示</button>'}${hint&&s.auto?'<button data-a="auto">替我做这一步</button>':''}<button data-a="again">这一课重来</button></div>`;
  if(D.les==8)h+=screen();h+=`<details ${won?'':''}><summary style="cursor:pointer;min-height:44px;display:flex;align-items:center;font-weight:700">全部课程</summary><div class="list">${LES.map((x,i)=>`<button data-l="${i}" aria-pressed="${i==D.les}"><span>${i+1}. ${x.n}</span><span class="good">${D.done.includes(i)?'学过了':''}</span></button>`).join('')}</div></details>`;el.innerHTML=h}
 else if(D.tab=='self'){const c=D.self.c,left=Sim.left(S,Q),q=Q;const b=S.on&&scr=='desk'?Sim.bench(S,Q):null;let h=`<h2>自己装一台</h2><p>没有步骤，也没人拦你漏装。装好了就接电开机，漏掉的、装错的，机器会用症状告诉你。</p>`;
  if(b){h+=b.L.length?`<h3>能用，但还有 ${b.L.length} 处可以更好</h3>${rep?`<ul class="rep">${b.L.map(x=>`<li><b>${x[0]}</b>${x[1]}</li>`).join('')}</ul>`:'<div><button data-a="rep">告诉我是哪几处</button></div>'}`:`<div class="win"><h2>一点毛病都没有</h2><p>${slips?`中间碰壁 ${slips} 次，最后全部装对了。`:'全程没有碰壁，很稳。'}</p><div class="row"><button data-a="newself">拆了再装一台</button><button class="o" data-v="fix">去修电脑</button></div></div>`}
  h+=screen();if(S.on&&!post?.ok&&scr!='boot')h+=hint?`<p class="hint">${WHY[post.why]||''}</p>`:'<div><button data-a="hint">给我提示</button></div>';else if(!S.on&&!hint)h+='<div class="row"><button data-a="hint">还差什么没装</button><button data-a="newself">全部拆掉重来</button></div>';else if(!S.on)h+=`<p class="hint">${chk(left)}</p>`;
  h+=`<div class="why"><h3>这台的配置</h3><p>${['cpu','mb','ram','gpu','cool','ssd','psu','box'].map(k=>q[k].n).join('；')}</p><p class="mut">想换配置，去“配单”接一个订单。</p></div>`;el.innerHTML=h}
 else if(D.tab=='fix'){const f=Sim.FIX[D.fix],ok=won;let h=`<div class="mut">第 ${D.fix+1} 台，共 ${Sim.FIX.length} 台</div><h2>${f.n}</h2><p>${f.say}</p>`;
  if(ok)h+=`<div class="win"><h2>修好了</h2><p>${f.win}</p><p>${f.par?`你动手 ${moves} 次，最少 ${f.par} 次。`:moves?`你动手 ${moves} 次，其实一个零件都不用拆。`:'一个零件都没拆，漂亮。'}</p><div class="row">${D.fix<Sim.FIX.length-1?'<button data-a="nextf">下一台</button>':''}<button class="o" data-a="againf">再修一次</button></div></div>`;
  h+=screen();if(!ok)h+=`<p class="mut">先开机看症状，再断电动手。修好以后要重新开机、进系统确认。动手 ${moves} 次。</p>${hint?`<p class="hint">${f.tip}</p>`:''}<div class="row">${hint?'':'<button data-a="hint">给我提示</button>'}<button data-a="againf">恢复成刚送来的样子</button></div>`;
  h+=`<details><summary style="cursor:pointer;min-height:44px;display:flex;align-items:center;font-weight:700">全部故障机</summary><div class="list">${Sim.FIX.map((x,i)=>`<button data-f="${i}" aria-pressed="${i==D.fix}"><span>${i+1}. ${x.n}</span><span class="good">${D.fixed.includes(i)?'修好了':''}</span></button>`).join('')}</div></details>`;el.innerHTML=h}}
const WHY={eps:'CPU 灯亮着：CPU 没有吃到电。看主板左上角。',cpu:'CPU 灯亮着：CPU 没装，或者拉杆没有压下去。',ram:'灯停在 DRAM：有内存条没压到底，或者根本没装。',gseat:'灯停在 VGA：显卡没有插到底。',gpw:'灯停在 VGA：显卡的供电线没插，或者没插紧。',nogpu:'灯停在 VGA：这颗 CPU 没有核显，要装显卡才有画面。',nocooler:'CPU 上没有散热器，几秒钟就会过热断电。',cfan:'主板在 CPU_FAN 没有看到风扇转速。看看散热器的线插在哪里。',m2:'BOOT 灯亮着：固态没插好，或者没拧螺丝。',hdmi:'灯全灭，主机没问题。显示器线插错了地方。',nohdmi:'灯全灭，主机没问题。显示器线还没接。'};
const NEED={cpu:'CPU',ram:'内存',m2:'固态硬盘',hs:'固态散热片',paste:'硅脂',cooler:'散热器',cfan:'散热器风扇线',board:'主板没进机箱',psu:'电源',gpu:'显卡',atx:'24 针供电',eps:'CPU 供电',fp:'开机键插头',usb:'前置 USB',sfan:'机箱风扇线',gpw:'显卡供电线',hdmi:'显示器线',ac:'插座电源线'};
function chk(l){const x=l.map(k=>NEED[k]);if(l.length)return'还没装的：'+x.join('、')+'。';const p=Sim.post(S,Q);return{sw:'零件都装上了。电源背后的开关还在 O。',fp:'零件都装上了。开机键的插头插的位置不对。',atx:'24 针供电线没有插到底。'}[p.why]||'零件都装上了，开机试试。'}
/* ---------- 过关 ---------- */
function next(find){step++;hint=0;if(step>=L().steps.length){won=1;if(!D.done.includes(D.les))D.done.push(D.les);save()}const v=stp()?.v;if(!find&&!W)setTimeout(()=>{if(!W&&!S.on)Scene.look(won&&D.les<5?'board':home())},700);if(v)Scene.look(v)}
function check(keep){if(D.tab=='les'&&!won){let g=0;while(!won&&!stp().find&&stp().ok?.(S,{scr})&&g++<9)next(keep&&W)}
 if(D.tab=='self'){D.self.s=S;save()}if(D.tab=='fix'&&!won&&scr=='desk'&&Sim.fixed(S,Q)){won=1;if(!D.fixed.includes(D.fix))D.fixed.push(D.fix);snd(1200,.08);save()}
 if(!W&&!keep&&D.tab!='les'&&!S.on)Scene.look(home());draw()}
function draw(){if(!is3())return;bar();tray();side();dk=null;dots();Scene.kick();$('undo').disabled=!hist.length||S.on}
/* ---------- 进入各页 ---------- */
function reset(){W=null;hist=[];msg='';bad=0;info=null;step=0;hint=0;won=0;moves=0;slips=0;rep=0;busy=0;S.on=0;off()}
function openLes(i){D.les=i;save();Q=Sim.pick(Sim.DEF);S=L().s();reset();Scene.look(L().v);sync();Scene.snap();draw();$('side').scrollTop=0}
function openSelf(fresh){if(fresh||!D.self)D.self={c:D.self?.c||{...Sim.DEF},s:Sim.blank()};Q=Sim.pick(D.self.c);S=D.self.s;reset();Scene.look(home());sync();Scene.snap();draw()}
function openFix(i){D.fix=i;save();Q=Sim.pick(Sim.DEF);S=Sim.fault(i,Q);reset();S.on=0;Scene.look('case');sync();Scene.snap();draw();$('side').scrollTop=0}
async function auto(){const s=stp();if(!s?.auto||busy)return;W=null;const l=typeof s.auto=='function'?s.auto(S):s.auto,b0=D.tab+D.les+step;busy=1;for(const[n,a]of l){act(n,a);draw();await new Promise(r=>setTimeout(r,750));if(b0!=D.tab+D.les+step)break}busy=0;if(l.some(x=>x[0]=='hz'))scr='desk';check()}
/* ---------- 配单 ---------- */
let sent=0;function cfg(){const i=D.ord,o=Sim.ORD[i],c=D.cfg[i]=D.cfg[i]||{...(o.fix||{})},q=Sim.pick(c),sum=Sim.total(c),r=sent?Sim.judge(o,c):null,big=i==2?'2K':'1080p';let perf='';if(q.cpu&&q.gpu&&q.ram){const f=Sim.fps(q,big),m=Math.max(f.c,f.g,150),lo=f.c<f.g;perf=`<h3>${big} 游戏大概多少帧</h3><div class="bars"><div class="${lo?'s':''}"><span>CPU 能出</span><u><i style="width:${f.c/m*100}%"></i></u><span>${R(f.c)}</span></div><div class="${lo?'':'s'}"><span>显卡能出</span><u><i style="width:${f.g/m*100}%"></i></u><span>${R(f.g)}</span></div></div><p>实际约 <b>${R(f.v)} 帧</b>，短的那条（橙色）说了算。</p>`}
 let res='';if(r){if(!r.full)res='<p class="bad"><b>还有零件没选。</b></p>';else{const li=(k,t,cl)=>`<li><b class="${cl}">${k}</b>${t}</li>`;res=`<ul class="ck">${r.need.map(([t,y])=>li(y?'做到':'没到',t,y?'good':'bad')).join('')}${li(r.over>0?'超了':'够用',r.over>0?`超出预算 ${r.over.toLocaleString('en-US')} 元`:`预算还剩 ${(-r.over).toLocaleString('en-US')} 元`,r.over>0?'bad':'good')}${r.iss.map(([l,t])=>li(l==2?'不行':'注意',t,l==2?'bad':'')).join('')}</ul>`;
   if(r.ok){if(!D.passed.includes(i))D.passed.push(i);save();const b=Sim.best(o);res+=`<div class="win"><h2>客人很满意</h2><p>${b&&b.s<r.sum?`同样满足要求、没有短板的搭法里，最省的是 ${b.s.toLocaleString('en-US')} 元，你花了 ${r.sum.toLocaleString('en-US')} 元。多花的钱用在哪里，值不值，自己掂量。`:r.clean?'这已经是最省的搭法了。':'能用，也很省，不过上面写着“注意”的地方要跟客人说清楚。'}</p><div class="row"><button data-a="build">把这台装起来</button>${i<Sim.ORD.length-1?'<button class="o" data-a="nexto">下一位客人</button>':''}</div></div>`}}}
 $('v-cfg').innerHTML=`<div class="ord" role="group" aria-label="客人">${Sim.ORD.map((x,k)=>`<button data-o="${k}" aria-pressed="${k==i}">${x.n}${D.passed.includes(k)?'（成交）':''}</button>`).join('')}</div>
 <div class="cfg"><div><h2>${o.n}</h2><p>${o.t}</p><p>预算 <b>${o.b.toLocaleString('en-US')} 元</b>。要求：</p><ul>${o.need.map(x=>`<li>${x[0]}</li>`).join('')}</ul>${Object.keys(Sim.CAT).map(k=>`<div class="pk"><label for="p-${k}">${Sim.KN[k]}</label><select id="p-${k}" data-p="${k}"><option value="">还没选</option>${Sim.CAT[k].map(x=>`<option value="${x.id}" ${c[k]==x.id?'selected':''}>${x.n}${spec(k,x)}　${x.p.toLocaleString('en-US')} 元</option>`).join('')}</select><span>${q[k]?q[k].p.toLocaleString('en-US'):'—'}</span></div>`).join('')}</div>
 <div><h2>${sum.toLocaleString('en-US')} 元</h2><div class="bars"><div class="${sum>o.b?'s':''}"><span>预算用了</span><u><i style="width:${Math.min(100,sum/o.b*100)}%"></i></u><span>${R(sum/o.b*100)}%</span></div></div>${perf}<div class="row"><button class="go" data-a="send">交给客人看</button>${hint?'':'<button data-a="hint">给我提示</button>'}</div>${hint?`<p class="hint">${o.tip}</p>`:''}${res}<p class="mut">型号是编的，价格和帧数是示意。内存标得贵，是因为 2026 年底真的很贵。</p></div></div>`}
const spec=(k,x)=>{const t={cpu:`${x.sock}，${x.w} W`,mb:`${x.sock}，DDR${x.ddr}`,ram:'',gpu:x.len?`长 ${x.len} cm，${x.w} W`:'',cool:`高 ${x.h} cm，压 ${x.tdp} W`,ssd:'',psu:'',box:`显卡 ≤${x.gpu} cm，散热器 ≤${x.cool} cm`}[k];return t?'，'+t:''};
/* ---------- 事件 ---------- */
function route(){let v=location.hash.slice(1);if(!['les','cfg','self','fix','tips'].includes(v))v=D.tab||'les';go(v)}
function go(v){D.tab=v;save();for(const k of['les','cfg','self','fix','tips'])$('t-'+k).setAttribute('aria-selected',k==v);const d=is3();$('app').classList.toggle('d3',d);$('work').hidden=$('side').hidden=!d;$('v-cfg').hidden=v!='cfg';$('v-tips').hidden=v!='tips';hint=0;sent=0;W=null;scrollTo(0,0);if(v=='cfg')cfg();if(d&&ready){Scene.size();v=='les'?openLes(D.les):v=='self'?openSelf():openFix(D.fix)}}
const A={undo(){if(!hist.length||S.on)return;W=null;S=hist.pop();say('退回了一步。');sync();check()},hint(){hint=1;D.tab=='cfg'?cfg():draw();if(D.tab=='les'&&stp()?.at&&!W&&!stp().v)Scene.look(stp().it=='hdmi'||stp().it=='ac'?'rear':home())},auto,again(){openLes(D.les)},nextl(){openLes(D.les+1)},toself(){location.hash='self'},power,off(){act('off');W=null;sync();draw()},sw(){act('sw');draw();check()},
 bios(){if(!post?.ok)return;scr='bios';draw();check()},desk(){if(!post?.ok)return;scr='desk';draw();check()},expo(){act('bios',{expo:!S.expo});draw();check()},hz60(){act('hz',{hz:60});draw();check()},hz144(){act('hz',{hz:144});draw();check()},rep(){rep=1;draw()},newself(){openSelf(1)},nextf(){openFix(D.fix+1)},againf(){openFix(D.fix)},
 send(){sent=1;cfg()},nexto(){D.ord++;sent=hint=0;save();cfg();scrollTo(0,0)},build(){D.self={c:{...D.cfg[D.ord]},s:Sim.blank()};save();location.hash='self'}};
document.addEventListener('click',e=>{const f=e.target.closest('[data-fp]');if(f&&W?.it=='fp'){act('fp',{p:f.dataset.fp});fin();return}const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
 if(d.v)location.hash=d.v;else if(d.b)BB[d.b]?.();else if(d.i)take(d.i);else if(d.t)aim(d.t);else if(d.w)Scene.look(d.w=='rear'?'rear':S.board?'case':'board');else if(d.l){openLes(+d.l);scrollTo(0,0)}else if(d.f){openFix(+d.f);scrollTo(0,0)}else if(d.o){D.ord=+d.o;sent=hint=0;save();cfg()}else if(d.a)A[d.a]?.()});
document.addEventListener('change',e=>{const k=e.target.dataset?.p;if(k){D.cfg[D.ord][k]=e.target.value;sent=0;save();cfg();$('p-'+k)?.focus()}});
document.addEventListener('pointerdown',e=>{const b=e.target.closest?.('.press');if(b){e.preventDefault();pressDown(b)}});for(const x of['pointerup','pointercancel'])addEventListener(x,pressUp);
document.addEventListener('contextmenu',e=>{if(e.target.closest('.press,#stage'))e.preventDefault()});
document.addEventListener('keydown',e=>{if(e.key!=' '&&e.key!='Enter')return;const b=e.target.closest?.('.press');if(b){e.preventDefault();if(!e.repeat)pressDown(b)}const f=e.target.closest?.('[data-fp]');if(f){e.preventDefault();f.dispatchEvent(new MouseEvent('click',{bubbles:true}))}});document.addEventListener('keyup',e=>{if(e.key==' '||e.key=='Enter')pressUp()});
addEventListener('hashchange',()=>{const v=location.hash.slice(1);if(v!=D.tab)route()});
function start(d){let o=null;try{o=JSON.parse(localStorage.getItem(KEY))}catch(e){}if(d&&d.done)o=d;if(o&&Array.isArray(o.done))D={...D,...o};if(!LES[D.les])D.les=0;if(!Sim.FIX[D.fix])D.fix=0;if(!Sim.ORD[D.ord])D.ord=0;if(D.self&&!Object.values(Sim.pick(D.self.c||{})).every(Boolean))D.self=null;
 setTimeout(()=>{try{th=Scene.init($('cv'));ready=1}catch(e){$('bar').innerHTML='<div class="t"><p>这台设备的浏览器打不开三维画面，装机和修电脑用不了。配单和速查可以正常用。</p></div>';console.error(e)}route()},30)}
const H=self.claude?.hot;H?.snapshot?.(()=>D);H?.ready?H.ready(start):start(H?.data);
window.PC={get S(){return S},get W(){return W},get D(){return D},get step(){return step},get won(){return won},get scr(){return scr},get msg(){return msg},get busy(){return busy},tap,Q:()=>Q};
}

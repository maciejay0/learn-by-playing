{
const{$}=Kit,x=()=>Kit.S.x,st=$('stage'),shuf=a=>a.map(v=>[Math.random(),v]).sort((a,b)=>a[0]-b[0]).map(v=>v[1]);
const scr=(t,h)=>{const k=st.dataset.t==t?st.scrollTop:0;st.dataset.t=t;st.innerHTML=`<div class="scr"><b>${t}</b><div>${h}</div></div>`;st.scrollTop=k};
let P={};
/* ---------- 屏幕 ---------- */
function mail(k,live){const m=MAILS[k],b=(i,[t,w])=>live?`<button data-a="mp" data-i="${i}" class="${P.f?.includes(i)?'f':P.n?.includes(i)?'g':''}">${t}</button>`:`<p>${t}</p>`;scr(m.t,`<div class="hd">${b(0,m.from)}<b>${m.sub}</b></div>${m.b.map((q,i)=>b(i+1,q)).join('')}`)}
const url=(w,on)=>scr('浏览器',`<div class="url">${w.u.map((s,i)=>/^[.]$|^https/.test(s)?`<span style="padding:6px 0">${s}</span>`:`<button data-a="up" data-i="${i}" class="${on&&i==w.a?'g':P.x==i?'f':''}">${s}</button>`).join('')}</div>`);
const lg=(w,ok)=>scr('登录记录',`<div class="lg">${w.r.map((r,i)=>`<button data-a="lp" data-i="${i}" class="${P.f.includes(i)?(ok?'g':'f'):''}"><b>${r[0]}</b><span>${r[1]}</span></button>`).join('')}</div>`);
/* 密码：每秒 1e11 次，平均猜一半 */
const SETS=[['只用数字',10],['小写字母',26],['大小写加数字',62],['再加符号',94]];
const pwT=()=>{const s=(P.len*Math.log10(SETS[P.set][1]))-11-.301,y=s-7.499;const f=v=>v<4?Math.round(10**v).toLocaleString('en-US'):null;return{y,t:s<0?'不到 1 秒':s<1.78?f(s)+' 秒':s<3.556?Math.round(10**(s-1.778))+' 分钟':s<4.937?Math.round(10**(s-3.556))+' 小时':y<0?Math.round(10**(s-4.937))+' 天':y<4?f(y)+' 年':y<8?Math.round(10**(y-4)).toLocaleString('en-US')+' 万年':y<12?Math.round(10**(y-8)).toLocaleString('en-US')+' 亿年':'比宇宙的年龄还长得多'}};
const pwS=()=>scr('猜密码的机器',`<p>${'●'.repeat(P.len)}</p><p class="big">${pwT().t}</p><p>${SETS[P.set][0]}，${P.len} 位，完全随机</p>`);
/* 防火墙 */
const PK=[['顾客','看网站（443）',1,q=>['any','web'].includes(q)],['你，在办公室','远程管理（22）',1,q=>['any','office'].includes(q)],['陌生地址','远程管理（22）',0,q=>q=='any'],['陌生地址','连数据库（3306）',0,q=>q=='any']];
const RU={deny:['拦下','全部',()=>1],all:['放行','全部',()=>1],web:['放行','任何人 → 网站 443',i=>i==0],office:['放行','办公室 → 远程管理 22',i=>i==1],ssh:['放行','任何人 → 远程管理 22',i=>i==1||i==2]};
const fwRun=()=>PK.map((_,i)=>{for(const[k,on]of P.r)if(on&&RU[k][2](i))return RU[k][0]=='放行'?1:0;return 0});
const fwS=()=>{const r=P.go?fwRun():null;scr('防火墙',`<div class="net">${PK.map((q,i)=>`<div class="${r?(r[i]==q[2]?'y':'n'):''}"><span><b>${q[0]}</b>　${q[1]}</span><span>${r?(r[i]?'进来了':'拦下了'):'在等'}${r?(r[i]==q[2]?'　✓':'　✗'):''}</span></div>`).join('')}</div>`)};
/* 备份 */
const BK=[['usb','一直插在电脑上的移动硬盘',[1,0,0]],['nas','办公室柜子里的网络硬盘，一直连着',[1,0,0]],['off','每周接一次，平时锁在柜子里的硬盘',[1,1,0]],['cloud','异地云备份，保留 30 天旧版本，删除要另一个账号',[1,1,1]],['sync','网盘同步，不留旧版本',[1,0,1]]],DZ=['电脑硬盘坏了','勒索软件加密了所有能碰到的地方','办公室着火'];
const bkR=()=>DZ.map((_,i)=>BK.filter(b=>P.s.includes(b[0])&&b[2][i]).length);
const bkS=()=>{const r=P.s.length==2?bkR():null;scr('三种灾难',`<div class="net">${DZ.map((d,i)=>`<div class="${r?(r[i]?'y':'n'):''}"><span>${d}</span><span>${r?(r[i]?`还剩 ${r[i]} 份`:'全没了'):'？'}</span></div>`).join('')}</div>`)};
const PN=['无','看','改'],perS=w=>scr('共享文件夹',`<p>${w.f.map(f=>`<span class="att">${f}</span>`).join(' ')}</p><p>点下面表格里的格子改权限。</p>`);
function widget(s,R){const w=s.w;
 if(w.k=='mail')return`<p>找到 ${P.f.length} 处，共 ${tot(w)} 处。</p>${P.say&&!R.ok?`<p class="say">${P.say}</p>`:''}`;
 if(w.k=='url'||w.k=='log')return w.k=='log'?`<p>选了 ${P.f.length} 条，共 3 条。</p>`:'';
 if(w.k=='pw')return`<div class="sl"><label for="len">长度</label><input type="range" id="len" min="4" max="24" value="${P.len}"><output>${P.len}</output></div><div class="opt two">${SETS.map((q,i)=>`<button data-a="ps" data-i="${i}" aria-pressed="${P.set==i}">${q[0]}</button>`).join('')}</div>`;
 if(w.k=='pick')return`<div class="opt">${w.o.map((o,i)=>`<button data-a="pk" data-i="${i}" aria-pressed="${P.s.includes(i)}" ${R.ok?'disabled':''} class="${R.ok&&o[1]?'y':''}">${o[0]}</button>`).join('')}</div>`;
 if(w.k=='perm')return`<table class="perm"><thead><tr><th></th>${w.f.map(f=>`<th>${f}</th>`).join('')}</tr></thead><tbody>${w.who.map((n,i)=>`<tr><th>${n}</th>${w.f.map((f,j)=>`<td><button data-a="pm" data-i="${i}" data-j="${j}" aria-label="${n}对${f}：${PN[P.v[i][j]]}">${PN[P.v[i][j]]}</button></td>`).join('')}</tr>`).join('')}</tbody></table><button class="go" data-a="pmc">检查</button>`;
 if(w.k=='fw')return`<div style="display:grid;gap:8px">${P.r.map(([k,on],i)=>`<div class="rule" style="${on?'':'opacity:.55'}"><span><b>${RU[k][0]}</b>　${RU[k][1]}</span><button data-a="fu" data-i="${i}" ${i?'':'disabled'} aria-label="往上移">↑</button><button data-a="ft" data-i="${i}">${on?'关掉':'打开'}</button></div>`).join('')}</div><button class="go" data-a="fgo">让他们来敲门</button>`;
 if(w.k=='bk')return`<div class="opt">${BK.map(b=>`<button data-a="bk" data-v="${b[0]}" aria-pressed="${P.s.includes(b[0])}">${b[1]}</button>`).join('')}</div>`;
 if(w.k=='order')return`<div class="opt">${w.o.map((o,i)=>`<button data-a="ord" data-i="${i}" ${P.d.includes(i)?'disabled class="y"':''}>${P.d.includes(i)?P.d.indexOf(i)+1+'　':''}${o}</button>`).join('')}</div>`}
const tot=w=>[MAILS[w.m].from,...MAILS[w.m].b].filter(q=>q[1]).length;
function enter(s){const w=s.w;st.dataset.t='';P={f:[],n:[],s:[],d:[],x:null};if(s.m)scr(...s.m);if(s.mail)mail(s.mail,!!w);
 if(!w){if(!s.m&&!s.mail)scr('值班室',`<p class="big">${s.t}</p>`);return}
 if(w.k=='url')url(w);if(w.k=='pw'){P.len=8;P.set=2;pwS()}if(w.k=='log')lg(w);if(w.k=='fw'){P.r=[['all',1],['deny',1],['ssh',0],['web',1],['office',1]];fwS()}if(w.k=='bk')bkS();if(w.k=='perm'){P.v=w.who.map(()=>w.f.map(()=>0));perS(w)}if(w.k=='pick')scr('待更新',`<p class="big">6 个，只有半天</p>`);if(w.k=='order'&&!s.m)scr('应急',`<p class="big">已经断网了</p><p>接下来呢？</p>`)}
document.addEventListener('input',e=>{if(e.target.id=='len'){P.len=+e.target.value;e.target.nextElementSibling.textContent=P.len;pwS()}});
document.addEventListener('change',e=>{if(e.target.id=='len')pwOk()});const pwOk=()=>{if(pwT().y>=3)Kit.ok('够了。注意，这只对随机的密码成立。写成“名字加生日”，再长也很快被猜到。')};
/* ---------- 值班 ---------- */
let D=null,ans=null,opts=[];
const E=()=>D.hard?HEV:EV,PD=()=>D.hard?3:4;
function newD(h){const q=shuf((h?HEV:EV).map((_,i)=>i)).slice(0,h?9:20);D={q,i:0,s:70,b:70,log:[],...(h?{hard:1,t:4,seen:[]}:{})};x().d=D;ans=null;opts=shuf([0,1,2])}
const day=()=>Math.floor(D.i/PD())+1;
function dutyS(){if(!D)return scr('值班室','<p class="big">还没开始</p><p>坐下来，泡杯茶。</p>');if(D.i>=D.q.length||D.s<=0||D.b<=0)return scr('值班结束',`<p class="big">${D.s<=0?'出大事了':D.b<=0?'生意停了':(D.hard?'三天守完了':'五天守完了')}</p>`);const e=E()[D.q[D.i]];scr(`第 ${day()} 天　${e.k}`,`<b style="font-size:17px">${e.t}</b>${e.b}${D.hard?D.seen.map(i=>`<p class="att"><b>${e.c[i][0]}</b>：${e.c[i][1]}</p>`).join(''):''}`)}
const bars=()=>`<div class="bars two"><div>安全 <b>${Math.max(0,D.s)}</b><span><i style="width:${Math.max(0,D.s)}%"></i></span></div><div>生意 <b>${Math.max(0,D.b)}</b><span><i style="width:${Math.max(0,D.b)}%;background:var(--ac)"></i></span></div></div>`;
function vduty(){if(!D)return`<h2>值班五天</h2><p>每天四件事，有真的威胁，也有完全正常的事。管得太松会出事，管得太严大家没法干活，<b>两边都要顾</b>。</p><p>每次抽的事件不一样。</p>${x().best!=null?`<p>最好成绩：<b>${x().best}</b> 分</p>`:''}<div class="row"><button class="go" data-a="dstart">开始值班</button><button data-a="dstart" data-h="1">★ 进阶值班</button></div><p>★ 进阶值班守三天，每天三件，表面上都看不出对错。每天有 <b>4 格时间</b>可以用来查证，查够了再决定。${x().besth!=null?`最好成绩：<b>${x().besth}</b> 分。`:''}</p>`;
 const dead=ans==null&&(D.s<=0||D.b<=0);if(D.i>=D.q.length||dead){const sc=dead?0:Math.round((D.s+D.b)/2),miss=D.log.filter(l=>!l.g);return`<div class="win"><h2>${dead?'提前结束了':`${sc} 分`}</h2><p>${dead?(D.s<=0?'安全掉到了 0，公司的数据泄露了。':'生意掉到了 0，大家没法工作。'):sc>=90?'又稳又不添乱，可以给别人上课了。':sc>=70?'基本守住了。':'守是守住了，还有不少可以改进。'}</p><div class="row"><button data-a="dstart" data-h="${D.hard||''}">再值一轮</button><button data-a="dstart" data-h="${D.hard?'':1}">${D.hard?'换普通值班':'★ 试试进阶值班'}</button></div></div>${miss.length?`<h2>这几件可以更好</h2>${miss.map(l=>`<div class="box"><b>${E()[l.e].t}</b><p>你选了：${E()[l.e].o[l.o][0]}</p><p>${E()[l.e].why}</p></div>`).join('')}`:'<p>每一件都处理得很好。</p>'}`}
 const e=E()[D.q[D.i]];return`${bars()}<h2>${e.t}</h2><p class="mut">第 ${day()} 天，第 ${D.i%PD()+1} 件，共 ${PD()} 件${D.hard?`。今天还剩 <b>${D.t}</b> 格时间`:''}</p>${D.hard&&ans==null?`<p class="lab">先查一查（每次花 1 格，结果显示在屏幕上）</p><div class="row">${e.c.map((c,i)=>`<button data-a="look" data-i="${i}" ${D.seen.includes(i)||!D.t?'disabled':''}>${c[0]}</button>`).join('')}</div><p class="lab">决定怎么做</p>`:''}<div class="opt">${opts.map(o=>`<button data-a="do" data-i="${o}" ${ans!=null?'disabled':''} class="${ans!=null?(o==bestO(e)?'y':o==ans?'x':''):''}">${e.o[o][0]}</button>`).join('')}</div>${ans!=null?`<p class="say ${ans==bestO(e)?'y':'x'}">${e.o[ans][3]}</p><p>${e.why}</p><button class="go" data-a="dn">${D.i+1<D.q.length&&D.s>0&&D.b>0?((D.i+1)%PD()?'下一件':'下班，明天见'):'看结果'}</button>`:''}`}
const bestO=e=>e.o.map((o,i)=>[o[1]+o[2],i]).sort((a,b)=>b[0]-a[0])[0][1];
const vtips=()=>`<h2>速查</h2><div class="grid">${TIPS.map(t=>`<div><h3>${t[0]}</h3><p>${t[1]}</p></div>`).join('')}</div><h2>资料</h2><ul><li><a href="https://pages.nist.gov/800-63-4/sp800-63b/authenticators">NIST SP 800-63B-4：密码和验证方式</a></li><li><a href="https://www.cisa.gov/stopransomware/ive-been-hit-ransomware">CISA：中了勒索软件怎么办</a></li><li><a href="https://www.npa.go.jp/bureau/cyber/soudan.html">日本警察厅：网络案件咨询</a></li></ul><p class="mut sm">公司、人名和网址都是编的。猜密码的时间按每秒 1,000 亿次估算，网站的加密方式不同，结果会差很多。值班里的分数只是为了练习。</p>`;
const on={mp(d){if(Kit.R.ok)return;const w=Kit.step().w,m=MAILS[w.m],i=+d.i,q=i?m.b[i-1]:m.from;if(P.f.includes(i))return;if(q[1]){P.f.push(i);P.say=q[1]}else{P.n.push(i);P.say='这里没什么问题。'}mail(w.m,1);if(P.f.length==tot(w))Kit.ok(q[1]+' 四处都找到了。处理办法：不点，不回，删掉，再告诉大家。');else Kit.draw()},
 up(d){if(Kit.R.ok)return;const w=Kit.step().w,i=+d.i;if(i==w.a){url(w,1);Kit.ok(w.w)}else{P.x=i;url(w);Kit.no('不是这一段。')}},
 lp(d){if(Kit.R.ok)return;const w=Kit.step().w,i=+d.i;if(P.f.includes(i))P.f=P.f.filter(v=>v!=i);else P.f.push(i);if(P.f.length>3)P.f.shift();const g=P.f.length==3&&P.f.every(v=>w.r[v][2]);lg(w,g);if(g)Kit.ok(w.w);else if(P.f.length==3)Kit.no('有的是正常的，再看看。点一下可以取消。');else Kit.draw()},
 ps(d){P.set=+d.i;pwS();Kit.draw();pwOk()},
 pk(d){const w=Kit.step().w,i=+d.i;P.s=P.s.includes(i)?P.s.filter(v=>v!=i):[...P.s,i].slice(-w.n);if(P.s.length==w.n){if(P.s.every(v=>w.o[v][1]))return Kit.ok(w.w);return Kit.no('这三个里，有的可以等一等。')}Kit.draw()},
 pm(d){P.v[d.i][d.j]=(P.v[d.i][d.j]+1)%3;Kit.R.bad='';Kit.draw()},pmc(){const w=Kit.step().w;for(let i=0;i<w.who.length;i++)for(let j=0;j<w.f.length;j++){const a=w.a[i][j],v=P.v[i][j];if(v!=a)return Kit.no(v>a?`${w.who[i]}对“${w.f[j]}”的权限给多了。`:`${w.who[i]}对“${w.f[j]}”的权限不够，没法干活。`)}Kit.ok('刚刚好：每个人都能干活，丢了哪个账号，损失都有限。')},
 fu(d){const i=+d.i;[P.r[i-1],P.r[i]]=[P.r[i],P.r[i-1]];P.go=0;fwS();Kit.R.bad='';Kit.draw()},ft(d){P.r[d.i][1]^=1;P.go=0;fwS();Kit.R.bad='';Kit.draw()},fgo(){P.go=1;fwS();const r=fwRun(),i=r.findIndex((v,k)=>v!=PK[k][2]);if(i<0)Kit.ok('四个都对。具体的放行写在前面，最后一条全部拦下兜底。');else Kit.no(PK[i][2]?`${PK[i][0]}被挡在外面了：前面有一条更宽的规则先拦下了它，或者缺少放行。`:`${PK[i][0]}进来了：有一条放行的规则太宽。`)},
 bk(d){P.s=P.s.includes(d.v)?P.s.filter(v=>v!=d.v):[...P.s,d.v].slice(-2);bkS();if(P.s.length==2){const r=bkR();if(r.every(Boolean)){if(P.s.includes('off')||P.s.includes('cloud'))return Kit.ok(`三种都撑得过。${P.s.includes('off')&&P.s.includes('cloud')?'这个组合最稳：一份断开，一份在外地。':'最好再把另一份也换成平时断开的。'}`)}const i=r.findIndex(v=>!v);if(i>=0)return Kit.no(`${DZ[i]}的时候，一份都不剩。`)}Kit.draw()},
 ord(d){const s=Kit.step();if(s.w.a[P.d.length]==+d.i){P.d.push(+d.i);Kit.R.bad='';if(P.d.length==s.w.o.length)Kit.ok(s.say);else Kit.draw()}else Kit.no('还没到这一步。')},
 look(d){D.seen.push(+d.i);D.t--;dutyS();st.scrollTop=9e9;Kit.draw()},dstart(d){newD(+d.h||0);dutyS();Kit.draw(1)},do(d){ans=+d.i;const e=E()[D.q[D.i]],o=e.o[ans];D.s=Math.min(100,D.s+o[1]);D.b=Math.min(100,D.b+o[2]);D.log.push({e:D.q[D.i],o:ans,g:ans==bestO(e)});Kit.draw()},
 dn(){D.i++;ans=null;if(D.hard){D.seen=[];if(D.i%3==0)D.t=4}opts=shuf([0,1,2]);if(D.i>=D.q.length&&D.s>0&&D.b>0){const k=D.hard?'besth':'best';x()[k]=Math.max(x()[k]??0,Math.round((D.s+D.b)/2))}dutyS();Kit.draw(1)}};
self.SEC={scr,E:()=>E(),get D(){return D},bestO};
Kit.boot({key:'security-coach-1',les:LES,tabs:[['les','课程'],['duty','值班'],['tips','速查']],state:{x:{}},widget,on,enter,full:['tips'],view:{duty:vduty,tips:vtips},last:'<button data-a="tab" data-v="duty">去值班</button>',leave(){scr('值班室','<p class="big">这一课过关</p>')},ready(S){D=S.x.d||null;if(D&&(!D.q||D.q.some(i=>!(D.hard?HEV:EV)[i])))D=null;if(D&&D.log.length>D.i){D.i=D.log.length;if(D.hard){D.seen=[];if(D.i%3==0)D.t=4}}},tab(t){if(t=='duty'){if(D&&ans==null)opts=opts.length?opts:shuf([0,1,2]);dutyS()}}});
}

/* 规则：强电 E（接线、跳闸、验电、万用表），网络 N（网线、供电、IP、监控）。界面只负责画 */
self.Sim=(()=>{
// 每种零件的端子：名字、相对位置、线往哪个方向出
const T={
 src:{w:84,h:176,p:{L:[84,42,1,0],N:[84,88,1,0],PE:[84,134,1,0]}},
 sw1:{w:76,h:76,p:{L:[16,92,0,1],L1:[60,92,0,1]}},
 sw2:{w:84,h:76,p:{L:[42,-16,0,-1],L1:[16,92,0,1],L2:[68,92,0,1]}},
 swx:{w:84,h:76,p:{A1:[16,-16,0,-1],A2:[68,-16,0,-1],B1:[16,92,0,1],B2:[68,92,0,1]}},
 nc:{w:64,h:52,p:{11:[12,68,0,1],12:[52,68,0,1]}},no:{w:64,h:52,p:{23:[12,68,0,1],24:[52,68,0,1]}},
 km:{w:128,h:84,p:{L1:[18,-15,0,-1],A1:[64,-15,0,-1],13:[110,-15,0,-1],T1:[18,99,0,1],A2:[64,99,0,1],14:[110,99,0,1]}},
 mot:{w:76,h:62,p:{L:[16,-15,0,-1],N:[60,-15,0,-1]}},
 lamp:{w:76,h:92,p:{L:[14,106,0,1],N:[62,106,0,1]}},
 sock:{w:88,h:88,p:{N:[8,106,0,1],PE:[44,106,0,1],L:[80,106,0,1]}},
 ont:{w:96,h:56,p:{LAN:[74,68,0,1]}},
 rt:{w:150,h:52,p:{WAN:[18,66,0,1],LAN1:[60,66,0,1],LAN2:[96,66,0,1],LAN3:[132,66,0,1]}},
 psw:{w:170,h:48,p:{UP:[16,62,0,1],P1:[56,62,0,1],P2:[90,62,0,1],P3:[124,62,0,1],P4:[158,62,0,1]}},
 nvr:{w:104,h:50,p:{LAN:[52,64,0,1]}},pc:{w:78,h:66,p:{LAN:[39,80,0,1]}},cam:{w:62,h:50,p:{LAN:[31,64,0,1]}}};
const uf=()=>{const p={};const f=x=>{if(!(x in p))p[x]=x;while(p[x]!=x)x=p[x]=p[p[x]];return x};return{f,j:(a,b)=>{p[f(a)]=f(b)}}};
/* ---------- 强电 ---------- */
const loads=b=>b.c.flatMap(c=>c.t=='km'?[[c.id,c.id+'.A1',c.id+'.A2']]:c.t=='lamp'||c.t=='mot'?[[c.id,c.id+'.L',c.id+'.N']]:c.t=='sock'&&c.plug?[[c.id,c.id+'.L',c.id+'.N']]:[]);
function solve(b,sw=b.sw||{},on=b.on){const u=uf();for(const w of b.w)if(!w.cut)u.j(w.a,w.b);for(const c of b.c){const v=sw[c.id]||0;if(c.t=='sw1'&&v)u.j(c.id+'.L',c.id+'.L1');if(c.t=='sw2')u.j(c.id+'.L',c.id+(v?'.L2':'.L1'));if(c.t=='swx'){u.j(c.id+'.A1',c.id+(v?'.B2':'.B1'));u.j(c.id+'.A2',c.id+(v?'.B1':'.B2'))}if(c.t=='nc'&&!v)u.j(c.id+'.11',c.id+'.12');if(c.t=='no'&&v)u.j(c.id+'.23',c.id+'.24');if(c.t=='km'&&b.km){u.j(c.id+'.L1',c.id+'.T1');u.j(c.id+'.13',c.id+'.14')}}
  const L=u.f('src.L'),N=u.f('src.N'),P=u.f('src.PE');let trip='';if(L==N)trip='火线和零线直接碰上了，短路';else if(L==P)trip='火线碰到地线了，短路，而且外壳可能带电';else if(N==P)trip='零线和地线碰在一起了，漏电保护器会跳';
  const lit={},hot=new Set([L]);let ch=true;const ld=loads(b).map(([id,x,y])=>[id,u.f(x),u.f(y)]);
  for(const[id,x,y]of ld){const s=[x,y];lit[id]=s.includes(L)&&s.includes(N);if(!trip&&s.includes(L)&&s.includes(P))trip='电从火线走到了地线上，漏电保护器跳了'}
  // 灯丝或电器也能导电：一头有火、另一头断开，那一头同样带电
  while(ch){ch=false;for(const[,x,y]of ld)for(const[p,q]of[[x,y],[y,x]])if(hot.has(p)&&!hot.has(q)&&q!=N&&q!=P){hot.add(q);ch=true}}
  return{u,L,N,P,trip,lit:on&&!trip?lit:{},hot:t=>on&&!trip&&hot.has(u.f(t)),net:t=>{const f=u.f(t);return f==L?'L':f==N?'N':f==P?'PE':''}}}
// 接触器：线圈得电就吸合，吸合又会改变线路，反复算到稳定
function settle(b,sw=b.sw,on=b.on){const k=b.c.find(c=>c.t=='km');if(!k)return'';if(!on){b.km=false;return''}for(let i=0;i<6;i++){const s=solve(b,sw,true);if(s.trip){b.km=false;return s.trip}const v=!!s.lit[k.id];if(v==!!b.km)return'';b.km=v}b.km=false;return'chat'}
function motor(b){const q={...b,km:false,sw:{}},on=()=>!!solve(q,q.sw,true).lit.m,st=(k,v)=>{q.sw={...q.sw,[k]:v};return settle(q,q.sw,true)};
  let t=settle(q,q.sw,true);if(t&&t!='chat')return[['trip',`一合闸就跳：${t}。`]];if(on())return[['m0','还没按启动，电机就转了。来电时自己转起来很危险。']];t=st('go',1);if(t&&t!='chat')return[['trip',`按下启动就跳：${t}。`]];if(!q.km)return[['m1',t=='chat'?'接触器不停地吸合又断开，嗒嗒作响。看看线圈的电是不是被自己的触点断掉了。':'按了启动，接触器没有吸合。线圈 A1 要经过停止、启动两个按钮接到火线，A2 接零线。']];if(!on())return[['m2','接触器吸合了，电机却没转。电机的电要经过主触点 L1、T1。']];st('go',0);if(!on())return[['m3','一松手电机就停。少了自锁：把 13、14 并联在启动按钮两边。']];st('stop',1);if(on())return[['m4','按停止没有用。停止按钮要串在线圈这一路的最前面，自锁也要在它后面。']];st('stop',0);if(on())return[['m5','松开停止，电机又自己转起来了。']];return[]}
function meter(b,x,y){const s=solve(b),q=s.u.f(x)==s.u.f(y);if(!b.on)return q?'通，电阻接近 0 欧':'不通';if(s.trip)return'0 伏，空开已经跳了';const h=[s.hot(x),s.hot(y)],g=[s.net(x),s.net(y)];if(h[0]!=h[1]){const o=h[0]?g[1]:g[0];return o=='N'||o=='PE'?'220 伏左右':'读数飘忽，有一端悬空'}return'0 伏'}
// 找毛病。want: lamps [{id,s:[开关]}], socks [id], loose 允许颜色不对
function check(b,want){const P=[],bad=(k,t)=>{if(!P.some(p=>p[0]==k))P.push([k,t])};const ids=[...new Set((want.lamps||[]).flatMap(l=>l.s))],n=1<<ids.length,st=[];
  for(let i=0;i<Math.max(1,n);i++){const sw={};ids.forEach((id,j)=>sw[id]=i>>j&1);const s=solve(b,sw,true);st.push(s);if(s.trip)bad('trip',`一合闸就跳：${s.trip}。`)}
  if(!P.length)for(const l of want.lamps||[]){const v=st.map(s=>!!s.lit[l.id]);if(!v.some(Boolean))bad('dark','怎么按开关，灯都不亮。从火线开始，顺着走一圈，看断在哪里。');else if(v.every(Boolean))bad('always','灯一直亮，开关管不住它。开关要串在火线中间。');
    else{for(let i=0;i<n;i++)for(let j=0;j<ids.length;j++)if(v[i]==v[i^1<<j])bad('two','有的时候按这个开关，灯没有反应。两个开关之间要有两根线。');st.forEach((s,i)=>{if(!v[i]&&(s.hot(l.id+'.L')||s.hot(l.id+'.N')))bad('live','灯灭了，灯座却还带电。开关装在零线上了，换灯泡的人会触电。')})}}
  if(!P.length&&want.motor)P.push(...motor(b));
  if(!P.length)for(const id of want.socks||[]){const s=st[0],a=['L','N','PE'].map(k=>s.net(id+'.'+k));if(a[0]=='N'&&a[1]=='L')bad('swap','插座左右接反了：火线应该在右边。电器能用，但关掉电器后里面仍可能带电。');else if(a[0]!='L')bad('sl','插座右孔没有火线。');else if(a[1]!='N')bad('sn','插座左孔没有零线。');else if(a[2]!='PE')bad('pe','中间的地线没有接。电器照样能用，但外壳漏电时没有保护。')}
  if(!P.length&&!want.loose){const s=solve(b,{},true);for(const w of b.w){const g=s.net(w.a)||s.net(w.b),c=w.c;if(g=='PE'&&c!='pe')bad('col','地线要用黄绿双色线。');else if(g=='N'&&c!='n')bad('col','零线要用蓝色线。');else if(g!='PE'&&c=='pe')bad('col','黄绿双色线只能做地线，不能拿来当别的用。');else if(g!='N'&&c=='n')bad('col','蓝色线只做零线。去开关和灯的火线要用红色或黄色。')}}
  return P}
/* ---------- 网络 ---------- */
const sub=ip=>ip.split('.').slice(0,3).join('.');
function net(b){const c=Object.fromEntries(b.c.map(x=>[x.id,x])),u=uf(),link={},cab={};for(const w of b.w){cab[w.a]=w;cab[w.b]=w;if(w.q!='dead'&&w.q!='long'){link[w.a]=w.b;link[w.b]=w.a;u.j(w.a,w.b)}}
  for(const x of b.c){const p=Object.keys(T[x.t].p);if(x.t=='rt')p.slice(2).forEach(k=>u.j(x.id+'.LAN1',x.id+'.'+k));if(x.t=='psw')p.slice(1).forEach(k=>u.j(x.id+'.UP',x.id+'.'+k))}
  const rt=b.c.find(x=>x.t=='rt'),ont=b.c.find(x=>x.t=='ont'),LAN=rt?u.f(rt.id+'.LAN1'):null,up=!!(rt&&ont&&u.f(rt.id+'.WAN')==u.f(ont.id+'.LAN')&&LAN!=u.f(ont.id+'.LAN')),D={};
  // 供电
  const pw={};for(const x of b.c)if(x.t=='psw'){let s=0;for(const k of['P1','P2','P3','P4']){const o=link[x.id+'.'+k],d=o&&c[o.split('.')[0]];if(d?.t=='cam'){s+=d.watt||6;pw[d.id]=s<=(x.bud||60)?'poe':'over'}}x.use=s}
  let n=100;for(const x of b.c){if(!['pc','nvr','cam'].includes(x.t))continue;const on=x.t=='cam'?pw[x.id]=='poe':true,seg=u.f(x.id+'.LAN'),lk=!!link[x.id+'.LAN'];let ip=x.ip||'auto',why='';if(ip=='auto'){n++;if(!on)ip='';else if(lk&&seg==LAN)ip='192.168.1.'+n;else if(lk&&ont&&seg==u.f(ont.id+'.LAN'))ip='192.168.100.'+n;else ip='169.254.7.'+n}
    if(!on)why=pw[x.id]=='over'?'供电不够，没启动':'没有电';D[x.id]={on,lk:lk&&on,seg,ip:on?ip:'',why,auto:(x.ip||'auto')=='auto'}}
  for(const k in D)D[k].dup=D[k].ip&&Object.keys(D).some(j=>j!=k&&D[j].ip==D[k].ip&&D[j].seg==D[k].seg);
  for(const k in D){const d=D[k];d.net=d.on&&d.lk&&d.seg==LAN&&up&&sub(d.ip)=='192.168.1'&&!d.dup}
  const sees={};for(const r of b.c.filter(x=>x.t=='nvr'))for(const m of b.c.filter(x=>x.t=='cam')){const a=D[r.id],d=D[m.id];sees[m.id]=!d.on?d.why:!d.lk?'网线不通':a.seg!=d.seg?'和录像机不在同一个网络里':sub(a.ip)!=sub(d.ip)?`网段不同（录像机 ${a.ip}）`:d.dup||a.dup?'IP 地址冲突':m.pw=='old'?'密码不对':''}
  return{D,up,sees,link,cab,pw,LAN}}
function ncheck(b,want){const s=net(b),P=[];if(want.up&&!s.up){const rt=b.c.find(x=>x.t=='rt');P.push(!s.link[rt.id+'.WAN']?'路由器的 WAN 口没有接到光猫，它不知道从哪里上网。':'光猫和路由器之间没接对。光猫的线应该进 WAN 口。')}
  for(const id of want.net||[])if(!s.D[id].net){const d=s.D[id];P.push(`${b.c.find(x=>x.id==id).n}还不能上网：${!d.lk?'网线没接通':d.dup?'IP 地址和别的设备冲突':d.ip.startsWith('169.254')?'没有拿到地址':d.ip.startsWith('192.168.100')?'它直接接在光猫上，绕过了路由器':'地址或线路不对'}。`)}
  for(const id of want.sees||[])if(s.sees[id])P.push(`录像机看不到${b.c.find(x=>x.id==id).n}：${s.sees[id]}。`);
  if(want.giga)for(const w of b.w)if(w.q=='100m')P.push('有一根网线只有 100 兆，八根芯里有断的。');return P}
/* ---------- 其他 ---------- */
const amps=w=>w/220,WIRE={1.5:[15,'照明'],2.5:[21,'普通插座'],4:[28,'厨房、空调']}; // 穿管埋墙的保守载流量（示意）
const B568=['白橙','橙','白绿','蓝','白蓝','绿','白棕','棕'];
return{settle,T,solve,meter,check,net,ncheck,amps,WIRE,B568,loads}})();
if(typeof module!='undefined')module.exports=self.Sim;

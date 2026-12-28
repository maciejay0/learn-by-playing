// 小店经营模型。每个路人有自己的心理价位；账目按权责发生制和现金两本账同时记
const Shop=(()=>{
  const P={lt:{n:'柠檬茶',cost:4,life:1,w:14.5,sd:3.6,we:{sun:2.5,cloud:0,rain:-2.5,cold:-5}},mt:{n:'热奶茶',cost:5,life:1,w:15,sd:3.8,we:{sun:-5,cloud:0,rain:2,cold:4}},ck:{n:'曲奇',cost:3,life:5,w:6.5,sd:3,we:{sun:0,cloud:0,rain:0,cold:0}}};
  const WX={sun:{n:'晴热',f:1.05},cloud:{n:'多云',f:1},rain:{n:'下雨',f:.62},cold:{n:'降温',f:.85}},WD=['周一','周二','周三','周四','周五','周六','周日'],HR=[.5,.7,1,1.7,1.3,.8,.7,1.2,1.5,.6];
  const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const gauss=r=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(6.283185*r());
  // 当天的路人：固定种子时每天来的是同一批人
  function crowd(o){const r=rng(o.seed),n=Math.round(o.n),L=[];const tot=HR.reduce((a,b)=>a+b);for(let i=0;i<n;i++){let x=r()*tot,h=0;while((x-=HR[h])>0&&h<9)h++;const f=gauss(r);L.push({h,t:h+r(),f,a:gauss(r),b:gauss(r),c:gauss(r),loy:r(),look:r()})}return L.sort((a,b)=>a.t-b.t)}
  /* d: {items, price{}, stock{}|null(现做不限), wx, n, seed, cap(每小时能做几杯), q(原料好坏0/1), rival{price,q}} */
  function day(d){const L=crowd(d),st={...(d.stock||{})},lim=!!d.stock,sold={},ev=[],lost={dear:0,out:0,wait:0,rival:0};let rev=0,cap=d.cap||1e9,hour=-1,used=0,carry=0;for(const k of d.items)sold[k]=0;
    for(const c of L){if(c.h!=hour){hour=c.h;carry=Math.max(0,used-cap);used=carry}
      const wtp=k=>P[k].w+P[k].we[d.wx||'cloud']+(d.q?2.2:0)+P[k].sd*(.75*c.f+.66*(k=='lt'?c.a:k=='mt'?c.b:c.c));
      const dr=d.items.filter(k=>k!='ck').map(k=>[wtp(k)-d.price[k],k]).sort((a,b)=>b[0]-a[0]);const best=dr[0]||[-1];
      let alt=0;if(d.rival)alt=Math.max(0,P.lt.w+P.lt.we[d.wx||'cloud']+P.lt.sd*(.75*c.f+.66*c.a)+(d.rival.q?2.2:0)-d.rival.price-(c.loy*6-3+((d.rep??50)-50)/20));
      if(best[0]<=0){lost.dear++;ev.push({t:c.t,o:'dear'});continue}
      if(d.rival&&alt>best[0]){lost.rival++;ev.push({t:c.t,o:'rival'});continue}
      const have=dr.filter(x=>x[0]>0&&(!lim||st[x[1]]>0));if(!have.length){lost.out++;ev.push({t:c.t,o:'out'});continue}
      if(used-cap>=3){lost.wait++;ev.push({t:c.t,o:'wait'});continue}
      const k=have[0][1];used++;sold[k]++;rev+=d.price[k];if(lim)st[k]--;let pay=d.price[k],ck=0;
      if(d.items.includes('ck')&&(!lim||st.ck>0)&&wtp('ck')>d.price.ck){sold.ck++;rev+=d.price.ck;pay+=d.price.ck;ck=1;if(lim)st.ck--}
      ev.push({t:c.t,o:'buy',k,pay,ck,late:used>cap})}
    return{n:L.length,sold,rev,lost,left:st,ev}}
  const cups=s=>(s.lt||0)+(s.mt||0);
  /* 完整经营：一局的状态 */
  function start(o){return{day:1,cash:o.cash??3000,rep:50,batch:{lt:[],mt:[],ck:[]},loan:0,mach:0,machAge:0,recv:[],rentDue:0,hist:[],cost:{lt:4,mt:5,ck:3},...o.init}}
  const inv=(s)=>Object.keys(s.batch).reduce((a,k)=>a+s.batch[k].reduce((x,b)=>x+b.q*b.c,0),0);
  const MACH=2400,MLIFE=60,WAGE=110,FLY=70;
  const equity=s=>s.cash+inv(s)+s.recv.reduce((a,x)=>a+x.v,0)+(s.mach?MACH*(1-s.machAge/MLIFE):0)-s.loan-s.rentDue;
  /* act:{buy{},price{},staff,q,fly,loan(借还),mach,order{q,price,days}}  env:{wx,n,seed,rent,rentEvery,rival,rate,capPer} */
  function step(s,act,env){const e0=equity(s),r={day:s.day,act:JSON.parse(JSON.stringify(act)),env};const c=k=>s.cost[k]+(act.q&&k!='ck'?1.2:0);
    if(act.loan){s.cash+=act.loan;s.loan+=act.loan}if(act.mach&&!s.mach){s.mach=1;s.machAge=0;s.cash-=MACH}
    let bought=0;for(const k of env.items){const q=act.buy?.[k]||0;if(q){bought+=q*c(k);s.batch[k].push({q,c:c(k),d:P[k].life})}}s.cash-=bought;r.bought=bought;
    const rc=s.recv.filter(x=>x.d<=s.day).reduce((a,x)=>a+x.v,0);s.recv=s.recv.filter(x=>x.d>s.day);s.cash+=rc;r.received=rc;
    const stock={};for(const k of env.items)stock[k]=s.batch[k].reduce((a,b)=>a+b.q,0);
    let cogs=0;const take=(k,q)=>{while(q>0&&s.batch[k].length){const b=s.batch[k][0],x=Math.min(q,b.q);b.q-=x;q-=x;cogs+=x*b.c;if(!b.q)s.batch[k].shift()}};
    let oRev=0;if(act.order){const q=Math.min(act.order.q,stock.lt);take('lt',q);stock.lt-=q;oRev=q*act.order.price;if(q)s.recv.push({v:oRev,d:s.day+act.order.days});r.orderQ=q}
    const cap=(env.capPer||11)*(1+(act.staff||0))*(s.mach?1.6:1);
    const n=env.n*(.6+s.rep/125)*(act.fly?1.3:1)*WX[env.wx].f,o=day({items:env.items,price:act.price,stock,wx:env.wx,n,seed:env.seed,cap,q:act.q,rival:env.rival,rep:s.rep});
    for(const k of env.items)take(k,o.sold[k]);s.cash+=o.rev;let waste=0,wq={};for(const k of env.items){s.batch[k]=s.batch[k].filter(b=>{b.d--;if(b.d<=0){waste+=b.q*b.c;wq[k]=(wq[k]||0)+b.q;return false}return true})}
    const wage=(act.staff||0)*WAGE,rent=env.rent||0,every=env.rentEvery||1;s.cash-=wage;s.rentDue+=rent;let rentPaid=0;if(s.day%every==0){rentPaid=s.rentDue;s.cash-=rentPaid;s.rentDue=0}
    const intr=s.loan*(env.rate||0);s.cash-=intr;const fly=act.fly?FLY:0;s.cash-=fly;let dep=0;if(s.mach&&s.machAge<MLIFE){dep=MACH/MLIFE;s.machAge++}
    const served=cups(o.sold),dr=Math.max(-7,Math.min(3.5,served*.035+(act.q?1.2:0)-o.lost.wait*.12-o.lost.out*.09+(50-s.rep)*.04));s.rep=Math.max(5,Math.min(100,s.rep+dr));
    Object.assign(r,{...o,oRev,cogs,waste,wq,wage,rent,rentPaid,intr,fly,dep,cap,dr,profit:o.rev+oRev-cogs-waste-wage-rent-intr-fly-dep,cash:s.cash,stock0:stock});r.gap=equity(s)-e0-r.profit;s.hist.push(r);s.day++;return r}
  /* 30 天自由经营的天气、事件（同一个种子完全可重复） */
  function plan(seed){const r=rng(seed*7919+13),D=[];let w='cloud';for(let i=0;i<30;i++){const x=r();w=i<9?(x<.5?'sun':x<.8?'cloud':'rain'):i<20?(x<.25?'sun':x<.55?'cloud':x<.8?'rain':'cold'):(x<.1?'sun':x<.35?'cloud':x<.6?'rain':'cold');const wd=i%7;
      const y=r(),fc=y<.75?w:['sun','cloud','rain','cold'][r()*4|0];D.push({wx:w,fc,wd,n:Math.round((wd>4?200:150)*(.92+r()*.16)),seed:seed*1000+i,rent:260,rentEvery:7,rate:.002,items:['lt','mt','ck']})}
    const E={};E[8+(r()*3|0)]={k:'cost',t:'柠檬歉收，柠檬茶原料从 4 元涨到 6 元。'};E[13+(r()*3|0)]={k:'rival',t:'对面开了一家店，柠檬茶只卖 10 元。'};E[5+(r()*2|0)]={k:'order',t:'附近公司想订柠檬茶：每天 40 杯，每杯 9 元，连送 5 天，第 7 天后才付款。'};E[21+(r()*3|0)]={k:'mt',t:'奶粉降价，热奶茶原料从 5 元降到 4 元。'};E[18]={k:'rivalup',t:'对面撑不住低价，涨到了 12 元。'};return{D,E}}
  const DEM={sun:[88,18],cloud:[60,58],rain:[26,50],cold:[14,84]};
  const envOf=(pl,s,rival)=>({...pl.D[s.day-1],rival});
  function event(pl,s,x){const e=pl.E[s.day];if(!e)return null;if(e.k=='cost')s.cost.lt=6;if(e.k=='mt')s.cost.mt=4;if(e.k=='rival')x.rival={price:10,q:0};if(e.k=='rivalup'){if(!x.rival)return null;x.rival={price:12,q:0}}return e}
  function refAct(s,d,x){const[a,b]=DEM[d.fc],w=(d.wd>4?1.32:1)*(.6+s.rep/125),ck=s.batch.ck.reduce((q,y)=>q+y.q,0),lt=Math.round(a*w*(x.rival?.8:1)*(s.cost.lt>5?.92:1)/5)*5,mt=Math.round(b*w/5)*5;return{price:{lt:x.rival?12:s.cost.lt>5?13:12,mt:13,ck:6},staff:(lt+mt)>118?1:0,q:0,fly:0,buy:{lt,mt,ck:Math.max(0,45-ck)}}}
  function reference(seed){const pl=plan(seed),s=start({}),x={};for(let i=0;i<30;i++){event(pl,s,x);step(s,refAct(s,pl.D[i],x),envOf(pl,s,x.rival))}return{gain:equity(s)-3000,cash:s.hist.map(h=>h.cash)}}
  return{reference,refAct,event,envOf,DEM,P,WX,WD,HR,day,start,step,plan,equity,inv,cups,rng,MACH,MLIFE,WAGE,FLY}})();
if(typeof module!='undefined')module.exports=Shop;

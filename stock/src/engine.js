// 虚构股市：价格事先由随机数生成，玩家的单子不影响走势。所有公司都是编的
const Mkt=(()=>{
  const T=48,HIST=60; // 每天 48 个 5 分钟；开局前先有 60 天历史
  const CO=[{c:'YHDC',n:'云海电池',s:'新能源',p:24,b:1.35,v:.021,q:900},{c:'QHYL',n:'清河饮料',s:'食品',p:38,b:.6,v:.009,q:1400},{c:'BDYY',n:'北斗医药',s:'医药',p:52,b:.8,v:.019,q:500},{c:'LSYH',n:'磐石银行',s:'银行',p:7.6,b:.75,v:.007,q:9000},{c:'XYYX',n:'星野游戏',s:'游戏',p:16,b:1.2,v:.026,q:700},{c:'TLWL',n:'铁路物流',s:'运输',p:11.5,b:.9,v:.012,q:2500}],ETF={c:'ETF',n:'全市场 ETF',s:'一篮子股票',p:4,b:1,v:.0008,q:30000,etf:1},ALL=[...CO,ETF];
  const RULE={cn:{n:'A 股规则',lim:.1,t1:1,com:.00025,min:5,stamp:.0005,tr:.00001},jp:{n:'日股规则（简化）',lim:.2,t1:0,com:.0005,min:0,stamp:0,tr:0}};
  const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},gz=r=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(6.283185307*r()),r2=x=>Math.round(x*100)/100;
  const GOOD=['季度利润好于预期','拿下一笔大订单','宣布回购股份','新产品卖得很好','行业政策利好'],BAD=['季度利润不及预期','大客户取消订单','大股东计划减持','产品出现质量问题','被监管部门问询'],MEH=['有传闻说要并购，公司没有回应','高管接受采访，谈未来规划','分析师上调目标价','论坛上很多人在讨论','宣布更换办公地址'];
  const eq=.00035; // 所有股票的长期平均涨幅相同，没有哪只「注定」更好
  function gen(seed,days,mode='cn'){const r=rng(seed*104729+7),lim=RULE[mode].lim,D=HIST+days,out=ALL.map(k=>({...k,d:[],lf:Math.log(k.p),q0:k.p})),news=[];let vol=1;
    for(let d=0;d<D;d++){if(r()<.03)vol=r()<.35?2.1:r()<.5?1:.75;const ms=.0095*vol,mg=gz(r)*ms*.5,mt=[...Array(T)].map(()=>gz(r)*ms*.866/Math.sqrt(T));
      out.forEach((k,i)=>{let gap=k.b*mg+gz(r)*k.v*.45,ev=null;if(!k.etf&&r()<.022){const z=gz(r)*.055;if(Math.abs(z)>.018){ev={g:z>0?1:-1,t:(z>0?GOOD:BAD)[r()*5|0]};gap+=z}else ev={g:0,t:MEH[r()*5|0]}}
        const sg=k.b*k.b*ms*ms+k.v*k.v+(k.etf?0:.022*.055*.055);k.lf+=eq-sg/2+gap;const pc=k.d.length?k.d.at(-1).c:k.p,up=r2(pc*(1+lim)),dn=r2(pc*(1-lim)),px=new Float32Array(T),fx=new Int8Array(T);let h=0,l=1e9,V=0,vs=[];
        for(let t=0;t<T;t++){if(t)k.lf+=k.b*mt[t]+gz(r)*k.v*.89/Math.sqrt(T);const f=Math.exp(k.lf),q=Math.max(dn,Math.min(up,Math.max(.01,r2(f))));px[t]=q;fx[t]=f>up*1.001?1:f<dn*.999?-1:0;h=Math.max(h,q);l=Math.min(l,q);const vv=Math.round(k.q*(.5+r())*(t<5||t>43?1.7:1)*(1+Math.abs(gap)*18));V+=vv;vs.push(vv)}
        const o=r2(px[0]);if(ev&&d>=HIST-20)news.push({d,i,...ev,gap:o/pc-1});k.d.push({o,h:r2(h),l:r2(l),c:r2(px[T-1]),px,fx,v:V,vs,up,dn,pc})})}
    return{S:out,news,D,seed,mode,HIST}}
  const last=(M,i,d,t)=>r2(M.S[i].d[d].px[t]);
  // 五档盘口。fx=1 封涨停（没人卖），fx=-1 封跌停（没人买）
  function book(M,i,d,t){const k=M.S[i],x=k.d[d],p=last(M,i,d,t),r=rng(M.seed*31+i*977+d*131+t*17),half=Math.max(1,Math.round(p*(k.etf?.0002:.0006)*100)),st=Math.max(1,Math.round(half/2)),ask=[],bid=[];
    const c=Math.round(p*100);for(let j=0;j<5;j++){const a=(c+Math.ceil(half/2)+j*st)/100,b=(c-Math.floor(half/2)-(half==1?1:0)*0-j*st-(half<2?1:0))/100,q=()=>Math.max(1,Math.round(k.q*(.12+r()*.3)*(1+j*.35)/10))*100;const qa=q(),qb=q();if(a<=x.up+1e-9&&x.fx[t]!=1)ask.push([r2(a),qa]);if(b>=x.dn-1e-9&&x.fx[t]!=-1)bid.push([r2(b),qb])}
    if(x.fx[t]==1&&!bid.length||x.fx[t]==1)bid.unshift([x.up,k.q*90]);if(x.fx[t]==-1)ask.unshift([x.dn,k.q*90]);return{ask:ask.slice(0,5),bid:bid.slice(0,5)}}
  const fee=(mode,side,amt)=>{const R=RULE[mode];return r2(Math.max(R.min,amt*R.com)+(side=='S'?amt*R.stamp:0)+amt*R.tr)};
  const acct=cash=>({cash,cash0:cash,pos:{},ord:[],trd:[],fees:0,id:1,eq:[]});
  const hold=(A,i)=>A.pos[i]||{q:0,av:0,cost:0};
  const frozen=A=>A.ord.filter(o=>o.side=='B'&&o.type=='L').reduce((s,o)=>s+o.res,0),free=A=>r2(A.cash-frozen(A));
  const frozenQ=(A,i)=>A.ord.filter(o=>o.side=='S'&&o.i==i&&o.type=='L').reduce((s,o)=>s+o.q,0);
  function exec(M,A,i,side,q,px,d,t,why){const amt=r2(q*px),f=fee(M.mode,side,amt),p=A.pos[i]||(A.pos[i]={q:0,av:0,cost:0});let pl=null;
    if(side=='B'){p.cost=(p.cost*p.q+amt+f)/(p.q+q);p.q+=q;if(!RULE[M.mode].t1)p.av+=q;A.cash=r2(A.cash-amt-f)}else{pl=r2(amt-f-p.cost*q);p.q-=q;p.av-=q;A.cash=r2(A.cash+amt-f);if(!p.q)delete A.pos[i]}
    A.fees=r2(A.fees+f);const x={i,side,q,px,f,d,t,pl,why};A.trd.push(x);return x}
  // 吃盘口：返回 [成交量, 均价]
  function sweep(bk,side,q,lim){let left=q,amt=0;for(const[p,v]of side=='B'?bk.ask:bk.bid){if(lim!=null&&(side=='B'?p>lim+1e-9:p<lim-1e-9))break;const x=Math.min(left,v);amt+=x*p;left-=x;if(!left)break}const f=q-left;return[f,f?amt/f:0]}
  /* 下单。o:{i,side:'B'|'S',type:'M'|'L'|'T',q,px}，T 是止损单 */
  function place(M,A,o,d,t){const k=M.S[o.i],x=k.d[d],h=hold(A,o.i),bk=book(M,o.i,d,t),R=RULE[M.mode];if(!(o.q>0)||o.q%100)return{err:'数量要是 100 股的整数倍。'};
    if(o.type!='M'){if(!(o.px>0))return{err:'请填价格。'};o.px=r2(o.px);if(o.type=='L'&&(o.px>x.up||o.px<x.dn))return{err:`今天只能在 ${x.dn} 到 ${x.up} 之间报价。`}}
    if(o.side=='S'){const av=h.av-frozenQ(A,o.i);if(o.type!='T'&&o.q>av)return{err:h.q>h.av&&o.q<=h.q?`当天买入的要到下一个交易日才能卖（T+1）。现在可卖 ${Math.max(0,av)} 股。`:`可卖数量不够，现在可卖 ${Math.max(0,av)} 股。`};if(o.type=='T'){if(o.q>h.q)return{err:`你只有 ${h.q} 股。`};if(o.px>=last(M,o.i,d,t))return{err:'止损价要低于现价。'}}}
    else if(o.type=='T')return{err:'这里的止损单只用于卖出。'};
    if(o.type=='T'){A.ord.push({...o,id:A.id++,d,t});return{ok:1,wait:1}}
    if(o.side=='B'){const e=o.type=='L'?o.px:(sweep(bk,'B',o.q)[1]||x.up),need=r2(o.q*e+fee(M.mode,'B',o.q*e));if(need>free(A)+1e-6)return{err:`钱不够：约需 ${need.toLocaleString('en-US')} 元，可用 ${free(A).toLocaleString('en-US')} 元。`}}
    const[f,p]=sweep(bk,o.side,o.q,o.type=='L'?o.px:null);if(o.type=='M'&&!f)return{err:o.side=='B'?'封在涨停，没有人卖，买不到。':'封在跌停，没有人买，卖不掉。'};
    let tr=null;if(f)tr=exec(M,A,o.i,o.side,f,Math.round(p*1000)/1000,d,t,o.type=='M'?'市价':'限价');const rest=o.q-f;if(rest&&o.type=='L')A.ord.push({...o,q:rest,id:A.id++,d,t,res:o.side=='B'?r2(rest*o.px+fee(M.mode,'B',rest*o.px)):0});return{ok:1,tr,rest,wait:rest>0&&o.type=='L'}}
  const cancel=(A,id)=>{A.ord=A.ord.filter(o=>o.id!=id)};
  // 时间走到 (d,t) 时检查挂单
  function work(M,A,d,t){const out=[];for(const o of[...A.ord]){const x=M.S[o.i].d[d],bk=book(M,o.i,d,t);
      if(o.type=='L'){const top=(o.side=='B'?bk.ask:bk.bid)[0];if(top&&(o.side=='B'?top[0]<=o.px:top[0]>=o.px)){cancel(A,o.id);const px=t==0?top[0]:o.px;out.push(exec(M,A,o.i,o.side,o.q,o.side=='B'?Math.min(px,o.px):Math.max(px,o.px),d,t,'限价'))}}
      else if(last(M,o.i,d,t)<=o.px){const h=hold(A,o.i),q=Math.min(o.q,h.av-frozenQ(A,o.i));if(q<=0){if(!h.q)cancel(A,o.id);continue}if(x.fx[t]==-1)continue;const[f,p]=sweep(bk,'S',q);if(f){cancel(A,o.id);out.push(exec(M,A,o.i,'S',q,Math.round((f<q?bk.bid.at(-1)[0]:p)*1000)/1000,d,t,'止损'))}}}
    return out}
  function newDay(A){for(const k in A.pos)A.pos[k].av=A.pos[k].q;A.ord=A.ord.filter(o=>o.type=='T')} // 限价单当天有效，止损单一直有效
  const value=(M,A,d,t)=>r2(Object.entries(A.pos).reduce((s,[i,p])=>s+p.q*last(M,i,d,t),A.cash));
  function stats(M,A){const e=A.eq;let pk=-1,dd=0;for(const v of e){pk=Math.max(pk,v);dd=Math.max(dd,1-v/pk)}const s=A.trd.filter(x=>x.side=='S');return{dd,n:A.trd.length,sells:s.length,win:s.filter(x=>x.pl>0).length,ret:e.at(-1)/A.cash0-1}}
  // 多次模拟一年：whole=持有的股票下标
  function years(n,seed,pick){const r=rng(seed),res=[];for(let k=0;k<n;k++){let vol=1;const L=pick.map(()=>0);for(let d=0;d<240;d++){if(r()<.03)vol=r()<.35?2.1:r()<.5?1:.75;const m=gz(r)*.0095*vol;pick.forEach((i,j)=>{const c=ALL[i],jump=!c.etf&&r()<.022?gz(r)*.055:0;L[j]+=eq-(c.b*c.b*.0095*.0095*vol*vol+c.v*c.v+(c.etf?0:.022*.055*.055))/2+c.b*m+gz(r)*c.v+jump})}res.push(L.reduce((s,x)=>s+Math.exp(x),0)/L.length-1)}return res.sort((a,b)=>a-b)}
  // 追涨对照：大涨超过 5% 的次日开盘买，拿 5 天；和随便哪天买比。单位：扣费前收益
  function chase(seed,days){const r=rng(seed),A=[],B=[];for(const c of CO){const L=[];let vol=1;for(let d=0;d<days;d++){if(r()<.03)vol=r()<.35?2.1:r()<.5?1:.75;const ms=.0095*vol,g=c.b*gz(r)*ms*.5+gz(r)*c.v*.45+(r()<.022?gz(r)*.055:0),n=c.b*gz(r)*ms*.866+gz(r)*c.v*.89;L.push([g,n-(c.b*c.b*ms*ms+c.v*c.v+.022*.055*.055)/2+eq])}
      for(let d=1;d<days-6;d++){let x=L[d+1][1];for(let j=2;j<6;j++)x+=L[d+j][0]+L[d+j][1];x=Math.exp(x)-1;if(L[d][0]+L[d][1]>.049)A.push(x);if(r()<.05)B.push(x)}}return[A,B]}
  return{chase,T,HIST,CO,ETF,ALL,RULE,gen,last,book,fee,acct,hold,free,frozenQ,place,cancel,work,newDay,value,stats,years,sweep,rng,r2}})();
if(typeof module!='undefined')module.exports=Mkt;

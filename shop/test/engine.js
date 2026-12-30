// 随机乱玩 600 局：钱和货不能变成负数或坏数，每局都能收摊；再看稳当掌柜是不是明显强过照单全收的新手
const T=require('../src/engine.js'),mid=a=>a.sort((x,y)=>x-y)[a.length>>1];let bad=0,seen=new Set;
const ok=S=>S.cash>=0&&isFinite(S.cash)&&S.debt>=0&&isFinite(S.debt)&&Object.values(S.stock).every(s=>s.q>0&&isFinite(s.c)&&Number.isInteger(s.q));
function play(seed,hard,f){const S=T.start(seed,hard);let n=0;while(!S.over&&n++<90){for(let i=0;i<9&&!S.d.res;i++)f(S,S.d);seen.add(S.d.id);if(!S.d.res||!ok(S)){bad++;console.log('坏',seed,S.d.id,S.cash,S.debt);break}T.next(S)}if(!S.over||!isFinite(S.cash))bad++;return S}
const rnd=(S,d)=>{const r=Math.random;for(const g of T.GK)if(S.stock[g]&&r()<.05&&d.mode!='sell'&&!d.g)T.market(S,g,-Math.ceil(S.stock[g].q*r()));if(d.ins&&!d.insR&&S.cash>50&&r()<.4)T.inspect(S,d);
 if(d.mode=='buy')return r()<.25||S.cash<5?T.leave(S,d):T.offer(S,d,Math.min(S.cash,T.nice(d.C*(.4+.6*r()))));if(d.mode=='sell')return r()<.2?T.leave(S,d):T.offer(S,d,T.nice(d.C*(1+r())));
 if(d.mode=='bid')return T.bid(S,d,Math.floor(Math.min(d.max,S.cash)*r()));if(d.mode=='stake')return T.stake(S,d,Math.floor(Math.min(d.max,S.cash)*r()));const o=d.opts.map((_,i)=>i).filter(i=>d.need[i]<=S.cash);T.choose(S,d,o[Math.floor(r()*o.length)])};
for(let i=0;i<600;i++)play('r'+i,i%2,rnd);
const naive=(S,d)=>d.mode=='buy'?(d.A<=S.cash?T.offer(S,d,d.A):T.leave(S,d)):d.mode=='sell'?T.offer(S,d,d.A):d.mode=='bid'?T.bid(S,d,Math.min(S.cash,d.est)):d.mode=='stake'?T.stake(S,d,T.nice(d.max*.5)):T.choose(S,d,d.need[0]<=S.cash?0:d.opts.length-1);
const a=[],b=[];for(let i=0;i<600;i++){a.push(play('n'+i,0,naive).cash);b.push(T.ref('n'+i,0).cash)}
console.log('坏局',bad,'| 碰到过的情节',seen.size,'/',Object.keys(T.D).length,'| 没碰到',Object.keys(T.D).filter(k=>!seen.has(k)).join(),'| 新手',mid(a),'稳当',mid(b));if(bad||mid(b)<mid(a)*1.4)process.exit(1);

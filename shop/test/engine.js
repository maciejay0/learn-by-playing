const S=require('../src/engine.js');
console.log('ref',[1,2,3,4,5,6,7,8].map(z=>Math.round(S.reference(z).gain)+'/'+Math.round(Math.min(...S.reference(z).cash))).join(' '));
for(const q of[0,1])console.log('rival9 q'+q,[8,9,10,11,12,13,14,15].map(p=>{const d=S.day({items:['lt'],price:{lt:p},n:160,seed:5,wx:'cloud',q,rival:{price:9,q:0},rep:50});return p+':'+d.sold.lt+'/'+(d.sold.lt*(p-4-(q?1.2:0))).toFixed(0)}).join(' '));
// 备货关：固定价 12 成本 4，天气按预报 75% 准
const d2=(seed,wx,q)=>{const o=S.day({items:['lt'],price:{lt:12},stock:{lt:q},n:130*S.WX[wx].f,seed,wx});return o.rev-q*4};
for(const wx of['sun','cloud','rain','cold'])console.log(wx,[1,2,3].map(z=>{const o=S.day({items:['lt'],price:{lt:12},n:130*S.WX[wx].f,seed:z,wx});return o.sold.lt}).join());
let gap=0;const s=S.start({}),pl=S.plan(5),x={};for(let i=0;i<30;i++){S.event(pl,s,x);const a=S.refAct(s,pl.D[i],x);if(i==2){a.loan=3000;a.mach=1}if(i==6)a.order={q:20,price:9,days:7};if(i==20)a.loan=-1000;a.fly=i%3==0;a.q=i%2;gap=Math.max(gap,Math.abs(S.step(s,a,S.envOf(pl,s,x.rival)).gap))}console.log('gap with everything',gap,Math.round(S.equity(s)),Object.entries(pl.E).map(([k,v])=>k+v.k)+'')

/* 博弈论：全部规则和算法，不碰页面。node 里可以直接 require 来测 */
const SIM=(()=>{
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const rnd=x=>Math.round(x),cl=(x,a,b)=>Math.max(a,Math.min(b,x));

/* 猜数字：k 是往下想几层，r 是乱猜 */
const GP=[['monkey','r'],['cow',0],['bear',0],['rabbit',1],['dog',1],['cat',2],['fox',2],['owl',3]];
function guess(ref,first,r){return GP.map(([a,k])=>{const g=k=='r'?r()*(first?100:Math.min(100,ref*1.6)):ref*Math.pow(2/3,k)+(r()-.5)*(first?8:ref*.12);return{a,k,g:rnd(cl(g,0,100))}})}
function judge(all){const avg=all.reduce((s,x)=>s+x.g,0)/all.length,t=avg*2/3,d=Math.min(...all.map(x=>Math.abs(x.g-t)));return{avg,t,win:all.map(x=>Math.abs(x.g-t)<d+1e-9)}}
/* 换一桌：n 只猴子（平均 50），m 只猫头鹰知道桌上的人，它们互相算到不动为止。你也按猫头鹰算 */
function owls(n,m){let x=30;for(let i=0;i<200;i++)x=2/3*(50*n+(m+1)*x)/(n+m+1);return x}
function table(n,m,r){const o=rnd(owls(n,m)),L=[];for(let i=0;i<n;i++)L.push({a:'monkey',g:rnd((i+r())*100/n)});for(let i=0;i<m;i++)L.push({a:'owl',g:o});return L}

/* 修路：4000 辆车。z 走近道，其余上下平分。过路费按分钟算 */
const N=4000;
function road(z){const a=N/2+z/2,up=a/100+45,zig=2*a/100;return{z,a,up,zig,avg:(z*zig+(N-z)*up)/N}}
const toll=t=>road(cl(2*(4500-100*t)-N,0,N));

/* 倒推分钱：蛋糕一轮轮变小，第 1、3 轮你提，第 2 轮它提，一样多就答应 */
const PIE=[100,60,30];
function shrink(p){let me=0,it=0;for(let i=p.length-1;i>=0;i--)if(i%2)it=p[i]-me;else me=p[i]-it;return{me,it}}

/* 猜罐子：真值 V，每人看到 V 加减 30 以内的估计 */
const ERR=30;
function jar(n,r){const V=rnd(60+r()*80),e=[];for(let i=0;i<n;i++)e.push(rnd(V+(r()*2-1)*ERR));return{V,e}}
function many(d,o,n=7,T=200,seed=11){const r=rng(seed);let win=0,sum=0,lose=0,all=0;for(let i=0;i<T;i++){const{V,e}=jar(n,r),b=e.map((x,j)=>j?x-o:x-d);let w=0;for(let j=1;j<n;j++)if(b[j]>b[w])w=j;all+=V-b[w];if(!w){win++;sum+=V-b[0];if(V<b[0])lose++}}return{win,sum,lose,all:all/T}}
const over=n=>ERR*(n-1)/(n+1);

/* 囚徒困境：1 交货，0 塞空袋 */
const PAY=(a,b)=>a?b?3:0:b?5:1;
const last=(h,k)=>h[h.length-k];
/* (我的记录, 对方记录, 随机, 第几回, 一共几回) → 1 或 0 */
const ST={
 cow:(m,o)=>1,
 wolf:(m,o)=>0,
 parrot:(m,o)=>o.length?last(o,1):1,
 elephant:(m,o)=>o.includes(0)?0:1,
 dog:(m,o)=>o.length>1&&!last(o,1)&&!last(o,2)?0:1,
 owl:(m,o)=>!m.length?1:last(m,1)==last(o,1)?1:0,
 fox:(m,o,r,t)=>t==0?0:t<3?1:o.slice(1,3).includes(0)?last(o,1):0,
 cat:(m,o,r)=>!o.length?1:last(o,1)?r()<.1?0:1:0,
 bear:(m,o)=>{let s=0;for(const x of o)s+=x?1:-1;return s>=0?1:0},
 rat:(m,o,r,t,T)=>t>=T-10?0:o.length?last(o,1):1,
 rabbit:(m,o)=>!o.length?0:last(o,1),
 monkey:(m,o,r)=>r()<.5?1:0};
/* 你的策略：f 第一回；c 对方上回交货时；d 对方上回骗你时；e 最后十回 */
function fix(p){return(m,o,r,t,T)=>{if(p.e&&t>=T-10)return 0;if(p.d==3&&o.includes(0))return 0;if(!t)return p.f?1:0;
  if(last(o,1))return p.c==2?0:p.c==1&&r()<.1?0:1;
  return p.d==1?(o.length>1&&!last(o,2)?0:1):p.d==2?(r()<.3?1:0):p.d==4?1:0}}
function match(A,B,T,noise,r){const a=[],b=[];let x=0,y=0,c=0;for(let t=0;t<T;t++){let i=A(a,b,r,t,T),j=B(b,a,r,t,T);if(noise){if(r()<noise)i=1-i;if(r()<noise)j=1-j}a.push(i);b.push(j);x+=PAY(i,j);y+=PAY(j,i);c+=i+j}return[x/T,y/T,c/2/T]}
const KEYS=Object.keys(ST);
/* 循环赛：每两种打 rep 场，每场 T 回，也和自己打一场。M[i][j] 是 i 碰上 j 时每回平均得分 */
function league(p,noise=0,T=100,rep=20){const k=p?['you',...KEYS]:KEYS,f=k.map(x=>x=='you'?fix(p):ST[x]),n=k.length,M=k.map(()=>Array(n).fill(0)),r=rng(7);
 for(let i=0;i<n;i++)for(let j=i;j<n;j++){let x=0,y=0;for(let q=0;q<rep;q++){const s=match(f[i],f[j],T,noise,r);x+=s[0];y+=s[1]}if(i==j)M[i][i]=(x+y)/2/rep;else{M[i][j]=x/rep;M[j][i]=y/rep}}
 const sc=M.map(v=>v.reduce((a,b)=>a+b,0)/n);return{k,M,sc,rank:k.map((x,i)=>i).sort((a,b)=>sc[b]-sc[a])}}
/* 一代代传下去：得分比平均高的变多，低的变少，少于千分之二就没了 */
function evolve(L,start,G=80){const n=L.k.length;let s=start.slice(),t=s.reduce((a,b)=>a+b,0);s=s.map(x=>x/t);const H=[s];for(let g=0;g<G;g++){const f=L.M.map(v=>v.reduce((a,b,j)=>a+b*s[j],0)),av=f.reduce((a,b,i)=>a+b*s[i],0);s=s.map((x,i)=>x*f[i]/av).map(x=>x<.002?0:x);t=s.reduce((a,b)=>a+b,0);s=s.map(x=>x/t);H.push(s)}return H}
const TOWN={mix:{n:'什么人都有',noise:0,w:{}},bad:{n:'狼窝',noise:0,w:{wolf:14}},fog:{n:'大雾天',noise:.05,w:{}}};
function town(p,id){const t=TOWN[id],L=league(p,t.noise),H=evolve(L,L.k.map(x=>t.w[x]||1));return{L,H}}
/* 六回合里对某种对手最多能拿几分：64 种走法全试 */
function best(k,T=6){let b=0,w=null;for(let m=0;m<1<<T;m++){const a=[],o=[];let s=0;for(let t=0;t<T;t++){const i=m>>t&1,j=ST[k](o,a,()=>.99,t,T);a.push(i);o.push(j);s+=PAY(i,j)}if(s>b){b=s;w=a}}return{b,w}}

/* 点球：你踢左（0）右（1），门将按你的老习惯猜。h 是踢过的边，g 是进没进。几个“看法”各猜一边，猜得准的说话算数 */
function keeper(r){const X=[
 {k:'sw',w:1,c:{},key:()=>'a',pri:()=>.64,why:(p,l)=>p>.5?`人踢完一边，多半会换一边。刚才踢${l}，这脚该换了`:`你不爱换边，刚才踢${l}，还会踢${l}`},
 {k:'res',w:1,c:{},key:(h,g)=>g.at(-1)?'g':'s',pri:(k)=>k=='g'?.56:.66,why:(p,l,g)=>g?(p>.5?'你进了球就爱换一边':'你进了球就爱再来一次'):(p>.5?'你被扑了就会换边':'你被扑了偏不服气，还踢老地方')},
 {k:'run',w:1,c:{},key:h=>{let n=1;while(n<3&&h.at(-n-1)==h.at(-1))n++;return n},pri:k=>[,.58,.72,.8][k],why:(p,l,g,k)=>k>1?(p>.5?`连着踢了${k==3?'好几':'两'}次${l}，你会觉得该换了`:`你能一直踢${l}，我就守${l}`):(p>.5?`刚换到${l}，你又会换回来`:`刚换到${l}，你会再踢一次`)},
 {k:'pat',w:1,c:{},key:h=>h.length>2?h.slice(-3).map(x=>x^h.at(-1)).join(''):'-',pri:()=>.58,why:()=>'你这几脚的花样，前面出现过'}];let P=null;
 return{plan(h,g){if(!h.length){const d=r()<.5?0:1;P=null;return{d,why:'头一脚，随便猜'}}const L=h.at(-1);let s=0,b=null;P=X.map(x=>{const k=x.key(h,g),c=x.c[k]||(x.c[k]=[x.pri(k)*3,3]),p=c[0]/c[1];s+=x.w*(p-.5);if(!b||x.w*Math.abs(p-.5)>b[1])b=[x,x.w*Math.abs(p-.5),p,k];return{x,c,p}});
   let sw=Math.abs(s)<.02?r()<.5:s>0;const same=(b[2]>.5)==sw;return{d:sw?1-L:L,why:same?b[0].why(b[2],L?'右':'左',g.at(-1),b[3]):'几个念头打架，凭感觉'}},
  learn(h){if(!P||h.length<2)return;const sw=h.at(-1)!=h.at(-2)?1:0;for(const{x,c,p}of P){x.w=Math.max(.15,x.w*((p>.5)==!!sw?1.25:.8));c[0]+=sw;c[1]++}}}}
/* 让 f(h,g,r) 来踢 n 脚，返回进了几个 */
function shoot(f,n,seed){const r=rng(seed),K=keeper(r),h=[],g=[];for(let i=0;i<n;i++){const d=K.plan(h,g).d,m=f(h,g,r);h.push(m);g.push(m!=d?1:0);K.learn(h)}return g.reduce((a,b)=>a+b,0)}
return{keeper,shoot,rng,GP,guess,judge,owls,table,road,toll,PIE,shrink,jar,many,over,ERR,PAY,ST,KEYS,fix,match,league,evolve,TOWN,town,best}})();
if(typeof module!='undefined')module.exports=SIM;

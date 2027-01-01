/* node test.js：核对均衡、收益和擂台目标能不能做到 */
const S=require('./sim.js'),A=require('assert'),near=(a,b,e=.01)=>A(Math.abs(a-b)<e,a+' '+b);
near(S.road(0).avg,65);near(S.road(4000).avg,80);A(S.road(4000).up>S.road(4000).zig);let m=99,at;for(let t=0;t<=30;t++){const v=S.toll(t);if(v.z>0&&v.z<4000)near(v.up,v.zig+t);if(v.avg<m)[m,at]=[v.avg,t]}A(m<65&&at>=20&&at<=25);
A.deepEqual(S.shrink(S.PIE),{me:70,it:30});near(S.owls(8,0),32);near(S.owls(4,4),23.53);near(S.owls(0,8),0);
for(let d=0;d<20;d++)A(S.many(d,3).sum<0,'新手桌减'+d);A(S.many(30,3).sum>=0);A(S.many(30,30).sum>0&&S.many(5,30).sum<0);
A.equal(S.best('parrot').b,20);A.equal(S.best('dog').b,26);A.equal(S.best('owl').b,20);
const al=[];for(const f of[0,1])for(const c of[0,1,2])for(const d of[0,1,2,3,4])for(const e of[0,1])al.push({f,c,d,e});const n=[0,0,0,0];
for(const p of al){const f=t=>{const{L,H}=S.town(p,t),z=H.at(-1);return[L.rank.indexOf(0)+1,z[0],z[0]>0&&z[0]>=Math.max(...z)-1e-6]},a=f('mix'),b=f('bad'),c=f('fog');n[0]+=a[0]<=3;n[1]+=a[1]>=.15;n[2]+=b[1]>0;n[3]+=c[2]}
console.log('60 套脾气里，四个目标各有几套能做到：',n);A(n.every(x=>x>0));console.log('ok');
/* 点球：硬币踢应该是一半；爱换边的人、有套路的人应该被看穿 */
const kick={硬币:(h,g,r)=>r()<.5?1:0,爱换边:(h,g,r)=>!h.length?0:r()<.65?1-h.at(-1):h.at(-1),一左一右:h=>h.length%2,一直左:()=>0,赢了留输了换:(h,g,r)=>!h.length?0:r()<.8==!!g.at(-1)?h.at(-1):1-h.at(-1),两左两右:h=>(h.length>>1)%2};
for(const k in kick){let s=0;for(let i=0;i<600;i++)s+=S.shoot(kick[k],15,i+1);const p=s/9000;console.log('点球',k,(p*100).toFixed(1)+'% 进');if(k=='硬币')near(p,.5,.02);else A(p<.5,k)}
/* 六个人：对老实人比对骗子好；狠话对爱占便宜的人管用；认错对陈老师管用；台词一条不缺 */
const{MIND:M,FOLK:F,MORE:MO,FIN}=require('./human.js');
const go=(w,mv,act,old)=>{let c=0,l=0;for(let i=1;i<=500;i++){const r=S.rng(i*7),s=M.make(w,old);for(let n=0;n<6;n++){M.hear(s,act(s));const d=M.decide(s,r);A(F[w].th[d.why],w+d.why);c+=d.h;if(n==5)l+=d.h;M.learn(s,mv(s),d.h)}}return[c/3000,l/500]};
for(const w in F){const f=F[w];A(typeof f.bio=='string'&&f.b.length==2&&f.t.length==2&&f.s.length==2&&f.q.length==2&&f.z.length==2&&f.own.length==2&&f.hi.length==3&&f.p.length==4&&f.c.length==3&&f.bye.length==3&&FIN[w]&&MO[w]);A.equal(Object.keys(f.th).length,13);const[a,la]=go(w,()=>1,()=>'silent'),[b]=go(w,()=>0,()=>'silent'),[t]=go(w,s=>s.his.includes(0)?0:1,()=>'threat'),[o]=go(w,()=>1,()=>'silent',{bad:3,fin:true});console.log(f.n,'交货：对老实人',a.toFixed(2),'末回',la.toFixed(2),'对骗子',b.toFixed(2),'记仇再见',o.toFixed(2));A(a>b+.15&&la<a+.03&&o<a)}

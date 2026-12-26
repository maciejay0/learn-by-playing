function WEngine(){ // 9 路围棋：1 黑先行，2 白；数子法，贴 7.5。格子按 11 宽存，外圈是墙
  const N=9,W=11,SZ=121,KOMI=7.5,L='ABCDEFGHJ',D4=[1,-1,W,-W],DD=[W+1,W-1,-W+1,-W-1],ALL=[];for(let y=1;y<=N;y++)for(let x=1;x<=N;x++)ALL.push(y*W+x);
  const nm=s=>s?L[s%W-1]+(s/W|0):'pass',sq=t=>t=='pass'?0:(+t[1])*W+L.indexOf(t[0])+1;
  const mk=()=>({b:new Uint8Array(SZ).fill(3),h:new Int16Array(SZ),nx:new Int16Array(SZ),pc:new Int16Array(SZ),ps:new Int32Array(SZ),pq:new Int32Array(SZ),e:new Int16Array(81),ep:new Int16Array(SZ),v:new Int32Array(8)}); // v: 空点数 劫点 轮次 上一手 连续停手 手数
  const G=mk(),T=mk(),KS=mk();let g=G;
  const copy=(a,z)=>{z.b.set(a.b);z.h.set(a.h);z.nx.set(a.nx);z.pc.set(a.pc);z.ps.set(a.ps);z.pq.set(a.pq);z.e.set(a.e);z.ep.set(a.ep);z.v.set(a.v)};
  function reset(){for(const s of ALL)g.b[s]=0;ALL.forEach((s,i)=>{g.e[i]=s;g.ep[s]=i});g.v.set([81,0,1,0,0,0,0,0])}
  const atari=h=>{const c=g.pc[h];return c*g.pq[h]==g.ps[h]*g.ps[h]},lone=h=>g.ps[h]/g.pc[h]; // 只剩一口气，以及那口气的位置
  function add(s,c){const b=g.b;b[s]=c;const i=g.ep[s],z=g.e[--g.v[0]];g.e[i]=z;g.ep[z]=i;g.h[s]=s;g.nx[s]=s;let n=0,p=0,q=0;for(const d of D4){const t=s+d,v=b[t];if(!v){n++;p+=t;q+=t*t}else if(v<3){const h=g.h[t];g.pc[h]--;g.ps[h]-=s;g.pq[h]-=s*s}}g.pc[s]=n;g.ps[s]=p;g.pq[s]=q;
    for(const d of D4){const t=s+d;if(b[t]==c&&g.h[t]!=g.h[s]){const A=g.h[s],B=g.h[t];g.pc[A]+=g.pc[B];g.ps[A]+=g.ps[B];g.pq[A]+=g.pq[B];let x=B;do{g.h[x]=A;x=g.nx[x]}while(x!=B);const y=g.nx[A];g.nx[A]=g.nx[B];g.nx[B]=y}}}
  function kill(h){let x=h,n=0,l=0;const L=[];do{L.push(x);x=g.nx[x]}while(x!=h);for(const s of L){g.b[s]=0;g.e[g.v[0]]=s;g.ep[s]=g.v[0]++;n++;l=s}for(const s of L)for(const d of D4){const t=s+d;if(g.b[t]==1||g.b[t]==2){const q=g.h[t];g.pc[q]++;g.ps[q]+=s;g.pq[q]+=s*s}}return[n,l]}
  function legal(s,c=g.v[2]){if(!s)return true;if(g.b[s]||s==g.v[1])return false;for(const d of D4){const v=g.b[s+d];if(!v)return true;if(v==3)continue;const a=atari(g.h[s+d]);if(v==c?!a:a)return true}return false}
  function play(s){const c=g.v[2],o=3-c;g.v[1]=0;g.v[5]++;g.v[2]=o;g.v[3]=s;if(!s){g.v[4]++;return 0}g.v[4]=0;let cap=0,k=0,fr=0;for(const d of D4)if(g.b[s+d]==0||g.b[s+d]==c)fr=1;add(s,c);for(const d of D4)if(g.b[s+d]==o&&g.pc[g.h[s+d]]==0){const r=kill(g.h[s+d]);cap+=r[0];k=r[1]}if(cap==1&&!fr)g.v[1]=k;return cap}
  function eye(s,c){for(const d of D4){const v=g.b[s+d];if(v!=c&&v!=3)return false}let bad=0,wall=0;for(const d of DD){const v=g.b[s+d];if(v==3)wall=1;else if(v==3-c)bad++}return bad+wall<2}
  function set(mv){g=G;reset();for(const u of mv)play(sq(u))}
  function stones(bk,wh,t=1){g=G;reset();for(const u of bk){g.v[2]=1;play(sq(u))}for(const u of wh){g.v[2]=2;play(sq(u))}g.v[2]=t;g.v[1]=g.v[3]=g.v[4]=0}
  // —— 随机模拟 ——
  let rs=88172645;const R=n=>{rs^=rs<<13;rs^=rs>>>17;rs^=rs<<5;return(rs>>>0)%n};
  const amaf=new Uint8Array(SZ);
  function hot(c){ // 紧跟上一手：提子、逃命、扳断
    const l=g.v[3];if(!l)return 0;const o=3-c;
    for(const d of D4){const t=l+d;if(g.b[t]==c&&atari(g.h[t])){const h=g.h[t];let x=h;do{for(const e of D4){const q=x+e;if(g.b[q]==o&&atari(g.h[q])){const z=lone(g.h[q]);if(legal(z,c))return z}}x=g.nx[x]}while(x!=h);const z=lone(h);let f=0;for(const e of D4){const v=g.b[z+e];if(!v)f++;else if(v==c&&g.h[z+e]!=h&&!atari(g.h[z+e]))f+=2}if(f>1&&legal(z,c))return z}}
    if(g.b[l]==o&&atari(g.h[l])){const z=lone(g.h[l]);if(legal(z,c))return z}
    if(R(4)){const k=R(8);for(let i=0;i<8;i++){const d=[1,W+1,W,W-1,-1,-W-1,-W,-W+1][(i+k)&7],s=l+d;if(g.b[s]||!shape(s,c))continue;if(legal(s,c)&&!selfAtari(s,c))return s}}return 0}
  function shape(s,c){const o=3-c;for(const d of D4){if(g.b[s+d]!=o)continue;for(const e of(d==1||d==-1?[W,-W]:[1,-1]))if(g.b[s+e]!=o&&g.b[s+e]!=3&&g.b[s+d+e]==c||g.b[s+e]==c&&g.b[s+d+e]!=o)return true}return false}
  function selfAtari(s,c){let f=0,x=0;for(const d of D4){const v=g.b[s+d];if(!v)f++;else if(v==c){if(!atari(g.h[s+d]))x++}else if(v!=3&&atari(g.h[s+d]))return false}return f<2&&!x}
  function run(own){let pass=0,lim=150;const am=[];while(pass<2&&lim--){const c=g.v[2];let s=hot(c);if(!s){let n=g.v[0],k=n?R(n):0;for(let i=0;i<n;i++){const t=g.e[(k+i)%n];if(!eye(t,c)&&legal(t,c)&&(!selfAtari(t,c)||!R(6))){s=t;break}}}play(s);if(s){pass=0;if(!amaf[s])amaf[s]=c}else pass++}
    let r=0;for(const s of ALL){let v=g.b[s];if(!v){for(const d of D4)if(g.b[s+d]==1||g.b[s+d]==2){v=g.b[s+d];break}}if(v==1){r++;own&&own[s]++}else if(v==2){r--;own&&own[s]--}}return r-KOMI}
  function chains(c){const seen=new Set(),r=[];for(const s of ALL){if(g.b[s]!=c||seen.has(s))continue;const st=[s],q=[],lib=new Set();seen.add(s);while(st.length){const t=st.pop();q.push(t);for(const d of D4){const u=t+d;if(!g.b[u])lib.add(u);else if(g.b[u]==c&&!seen.has(u)){seen.add(u);st.push(u)}}}r.push({st:q,lib:[...lib]})}return r}
  // —— MCTS + RAVE ——
  function node(root){const c=g.v[2],m=[],n=[],w=[],rn=[],rw=[],l=g.v[3];for(let i=0;i<g.v[0];i++){const s=g.e[i];if(eye(s,c)||!legal(s,c))continue;const x=s%W,y=s/W|0,e=Math.min(x,y,10-x,10-y);let p=.5,k=12;
        let nb=0;for(const d of[...D4,...DD])if(g.b[s+d]==1||g.b[s+d]==2)nb++;if(e==1)p-=nb?.05:.25;else if(e==2&&!nb)p-=.08;else if(e>=3)p+=.04;if(shape(s,c)){p+=.12;k+=6}
        for(const d of D4){const v=g.b[s+d];if(v==1||v==2){if(atari(g.h[s+d])){p+=v==c?.12:.28;k+=14}}}if(selfAtari(s,c)){p-=.3;k+=10}if(l&&Math.abs(l%W-x)+Math.abs((l/W|0)-y)<3)p+=.07;
        m.push(s);n.push(0);w.push(0);rn.push(k);rw.push(k*Math.max(.05,Math.min(.95,p)))}
      if(g.v[0]<50||!m.length||g.v[4]){m.push(0);n.push(0);w.push(0);rn.push(6);rw.push(g.v[4]?3:1.8)}return{c,m,n,w,rn,rw,k:[],t:0}}
  function search(ms,maxN,own){const root=node(1),t0=Date.now();let it=0,sum=0;
    while(it<maxN){if(!(it&15)&&Date.now()-t0>ms)break;it++;copy(G,T);g=T;const path=[];let nd=root,ps=g.v[4];amaf.fill(0);const seq=[];
      for(;;){let bi=0,bv=-1;const lt=Math.sqrt(Math.log(nd.t+2));for(let i=0;i<nd.m.length;i++){const n=nd.n[i],rn=nd.rn[i],be=Math.sqrt(350/(3*n+350)),q=n?nd.w[i]/n:0,v=(n?(1-be)*q+be*nd.rw[i]/rn:nd.rw[i]/rn)+.22*lt/Math.sqrt(n+3);if(v>bv){bv=v;bi=i}}
        const s=nd.m[bi];if(s&&!legal(s)){nd.rw[bi]=0;nd.rn[bi]=1e6;if(nd.m.every((x,i)=>nd.rn[i]>=1e6))break;continue}path.push([nd,bi]);seq.push([s,nd.c]);play(s);if(g.v[4]>1)break;if(nd.k[bi])nd=nd.k[bi];else{if(nd.n[bi]>=(nd==root?1:4))nd.k[bi]=node();break}}
      const r=run(own);sum+=r;for(let i=seq.length-1;i>=0;i--)if(seq[i][0])amaf[seq[i][0]]=seq[i][1];
      for(const[n,i]of path){const win=(n.c==1?r>0:r<0)?1:0;n.t++;n.n[i]++;n.w[i]+=win;for(let j=0;j<n.m.length;j++)if(n.m[j]&&amaf[n.m[j]]==n.c){n.rn[j]++;n.rw[j]+=win}}g=G}
    g=G;return{root,it,mean:it?sum/it:0}}
  const pv=nd=>{const r=[];while(nd&&nd.t>12&&r.length<5){let b=0;nd.n.forEach((n,i)=>{if(n>nd.n[b])b=i});if(nd.n[b]<6)break;r.push(nm(nd.m[b]));nd=nd.k[b]}return r};
  function analyse(mv,ms,maxN=1e9,only){set(mv);if(only)play(sq(only));const own=new Float32Array(SZ),c=g.v[2],{root,it,mean}=search(ms,maxN,own);
    const list=root.m.map((s,i)=>({u:nm(s),n:root.n[i],w:root.n[i]?root.w[i]/root.n[i]:0,pv:root.k[i]?pv(root.k[i]):[]})).filter(x=>x.n).sort((a,z)=>z.n-a.n);
    const ev=list[0]?list[0].w:.5;for(const s of ALL)own[s]/=it||1;return{it,ev:only?1-ev:ev,score:mean,own:[...own],list,turn:c}}
  function job(d){if(d.t=='an'){const r=analyse(d.mv,d.ms||1200,1e9,d.only);r.list=r.list.slice(0,40);
      if(!d.only&&!d.mv.length){const q=r.list.find(x=>x.u=='E5');if(q)r.list=[q,...r.list.filter(x=>x!=q)]}
      if(!d.only&&r.list.length&&d.mv.at(-1)=='pass'&&r.list[0].w>.85&&area(r.own)*(r.turn==1?1:-1)>0){const q=r.list.find(x=>x.u=='pass')||{u:'pass',n:0,pv:[]};q.w=r.list[0].w;q.end=1;r.list=[q,...r.list.filter(x=>x!=q)]}else if(!d.only&&r.list.length){const p=r.list.find(x=>x.u=='pass'),t=r.list[0];if(t.u!='pass'&&(p&&p.n>60&&p.w>=t.w-.015||settled(r.own)&&(p||(p&&0)))){const q=p||{u:'pass',n:0,w:t.w,pv:[]};r.list=[q,...r.list.filter(x=>x!=q)]}}return r}
    if(d.t=='own'){const r=analyse(d.mv.concat(),900);return{own:r.own,score:r.score}}
    const L=d.L,a=analyse(d.mv,[0,250,700,1800][L],[0,70,900,1e9][L]),me=a.turn==1?1:-1,p=a.list.find(x=>x.u=='pass'),t=a.list[0];if(!t)return'pass';
    if(d.mv.at(-1)=='pass'&&(t.w<.08||area(a.own)*me>0&&ALL.filter(s=>Math.abs(a.own[s])<.6).length<9))return'pass';if(p&&t.u!='pass'&&(p.n>20&&p.w>=t.w-.02||settled(a.own)))return'pass';if(d.mv.length>140)return'pass';
    if(L==1&&Math.random()<.3){const z=a.list.filter(x=>x.u!='pass'&&!bad(x.u)).slice(0,7);if(z.length)return z[Math.random()*z.length|0].u}return t.u}
  const bad=u=>{const s=sq(u),c=g.v[2];return selfAtari(s,c)};
  const settled=o=>ALL.every(s=>Math.abs(o[s])>.82);
  const area=o=>{let r=0;for(const s of ALL)r+=o[s]>0?1:-1;return r-KOMI};
  // 终局数子：dead 为死子格集合
  function count(dead){const v=new Uint8Array(SZ).fill(3);for(const s of ALL)v[s]=dead.has(s)?0:g.b[s];const o=new Uint8Array(SZ),seen=new Set();let B=0,Wt=0;for(const s of ALL){if(v[s]){o[s]=v[s];continue}if(seen.has(s))continue;const st=[s],q=[];let tb=0,tw=0;seen.add(s);while(st.length){const t=st.pop();q.push(t);for(const d of D4){const u=t+d;if(v[u]==1)tb=1;else if(v[u]==2)tw=1;else if(!v[u]&&!seen.has(u)){seen.add(u);st.push(u)}}}for(const t of q)o[t]=tb&&!tw?1:tw&&!tb?2:0}for(const s of ALL)o[s]==1?B++:o[s]==2?Wt++:0;return{o,B,W:Wt,diff:B-Wt-KOMI}}
  const info=s=>chains(g.b[s]).find(q=>q.st.includes(s));
  return{snap(){copy(G,KS)},back(){copy(KS,G);g=G},set,stones,play,legal,chains,info,analyse,job,count,settled,eye:(s,c)=>eye(s,c),selfAtari,nm,sq,ALL,D4,DD,KOMI,L,get b(){return g.b},get turn(){return g.v[2]},get passes(){return g.v[4]},get ko(){return g.v[1]},get n(){return 81-g.v[0]},get mvn(){return g.v[5]}}
}

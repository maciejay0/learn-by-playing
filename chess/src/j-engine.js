function JEngine(){ // 两人暗棋军棋。side 1 在下方（0–5 行），side 2 在上方（6–11 行）；格号 = 行*5+列
  const NAME=['','工兵','排长','连长','营长','团长','旅长','师长','军长','司令','炸弹','地雷','军旗'],BOMB=10,MINE=11,FLAG=12,CNT=[0,3,3,3,2,2,2,2,1,1,2,3,1],VAL=[0,24,9,14,21,30,42,60,82,100,48,17,3000];
  const ALL=[...Array(60).keys()],R=s=>s/5|0,C=s=>s%5,at=(r,c)=>r*5+c,nm=s=>'abcde'[C(s)]+(R(s)+1),sq=t=>(+t.slice(1)-1)*5+t.charCodeAt(0)-97,lr=(s,c=s<30?1:2)=>c==1?R(s):11-R(s);
  const own=s=>s<30?1:2,camp=s=>{const l=lr(s),c=C(s);return(l==4||l==2)&&(c==1||c==3)||l==3&&c==2},hq=s=>lr(s)==0&&(C(s)==1||C(s)==3);
  const road=ALL.map(()=>[]),rail=ALL.map(()=>[]);
  for(const s of ALL){const r=R(s),c=C(s),l=lr(s);for(const[dr,dc]of[[0,1],[0,-1],[1,0],[-1,0]]){const y=r+dr,x=c+dc;if(y<0||y>11||x<0||x>4)continue;const t=at(y,x);if(own(t)!=own(s)){if(c%2==0){road[s].push(t);rail[s].push([t,dr,dc])}continue}road[s].push(t);const m=lr(t);if(dr==0&&(l==1||l==5)||dc==0&&(c==0||c==4)&&l>0&&m>0)rail[s].push([t,dr,dc])}
    for(const[dr,dc]of[[1,1],[1,-1],[-1,1],[-1,-1]]){const y=r+dr,x=c+dc;if(y<0||y>11||x<0||x>4)continue;const t=at(y,x);if(own(t)==own(s)&&(camp(s)||camp(t)))road[s].push(t)}}
  const SPOT=[0,1,2].map(c=>c?ALL.filter(s=>own(s)==c&&!camp(s)):[]); // 布阵用的 25 格
  // 开局公开信息：各位置可能的子
  const ALLM=0b1111111111110,initMask=s=>{let m=ALLM;const l=lr(s);if(l>1)m&=~(1<<MINE);if(l==5)m&=~(1<<BOMB);if(!hq(s))m&=~(1<<FLAG);return m};
  let ty=new Uint8Array(60),sd=new Uint8Array(60),id=new Int8Array(60),turn=1,pc=[],quiet=0,win=0,log=[],shown=[0,0,0],lastFrom=[0,-1,-1],lastTo=[0,-1,-1];
  function load(set1,set2){ty.fill(0);sd.fill(0);id.fill(-1);pc=[];turn=1;quiet=0;win=0;log=[];shown=[0,0,0];lastFrom=[0,-1,-1];lastTo=[0,-1,-1];
    for(const c of[1,2])SPOT[c].forEach((s,i)=>{const t=(c==1?set1:set2)[i];if(!t)return;ty[s]=t;sd[s]=c;id[s]=pc.length;pc.push({t,c,m:initMask(s),s,moved:0,dead:0})})}
  function place(list,t=1){ty.fill(0);sd.fill(0);id.fill(-1);pc=[];turn=t;quiet=0;win=0;log=[];shown=[0,0,0];lastFrom=[0,-1,-1];lastTo=[0,-1,-1];for(const[s,k,c,m]of list){ty[s]=k;sd[s]=c;id[s]=pc.length;pc.push({t:k,c,m:m||1<<k,s,moved:0,dead:0})}}
  function dests(s,T=ty,S=sd){const k=T[s],c=S[s],r=[];if(!k||k>=MINE||hq(s))return r;const see=new Uint8Array(60);see[s]=1;const add=t=>{if(!see[t]){see[t]=1;if(S[t]!=c&&!(S[t]&&camp(t)))r.push(t)}};
    for(const t of road[s])add(t);
    if(k==1){const q=[s],v=new Uint8Array(60);v[s]=1;while(q.length){const x=q.pop();for(const[t]of rail[x])if(!v[t]){v[t]=1;if(!S[t])q.push(t);add(t)}}}
    else for(const[t0,dr,dc]of rail[s]){let t=t0;for(;;){add(t);if(S[t])break;const n=rail[t].find(x=>x[1]==dr&&x[2]==dc);if(!n)break;t=n[0]}}
    return r}
  const moves=(c=turn)=>{const r=[];for(const s of ALL)if(sd[s]==c)for(const t of dests(s))r.push([s,t]);return r};
  // 交战：1 攻方胜 0 同归于尽 -1 攻方亡
  const fight=(a,d)=>a==BOMB||d==BOMB?0:d==MINE?(a==1?1:-1):d==FLAG?1:a>d?1:a==d?0:-1;
  const bits=f=>{let m=0;for(let k=1;k<13;k++)if(f(k))m|=1<<k;return m};
  const MOVER=bits(k=>k<11);
  function make(f,t){const c=turn,o=3-c,P=pc[id[f]],k=ty[f],ev={f,t,c,k,r:null};P.moved=1;P.m&=MOVER;lastFrom[c]=f;lastTo[c]=t;quiet++;
    if(sd[t]){const Q=pc[id[t]],d=ty[t],r=fight(k,d);ev.d=d;ev.r=r;quiet=0;
      P.m&=bits(x=>fight(x,d)==r);Q.m&=bits(x=>fight(k,x)==r); // 双方各自从结果推断
      const die=(p,s)=>{p.dead=1;if(p.t==9){p.m=1<<9;shown[p.c]=1;for(const q of pc)if(q.c==p.c&&q.t==FLAG)q.m=1<<FLAG;else if(q.c==p.c)q.m&=~(1<<FLAG)}else p.m&=~(1<<9)};
      if(r>=0){die(Q,t);sd[t]=ty[t]=0;id[t]=-1}if(r<=0)die(P,f);if(d==FLAG)win=c;
      if(r==1){ty[t]=k;sd[t]=c;id[t]=id[f];P.s=t}}
    else{ty[t]=k;sd[t]=c;id[t]=id[f];P.s=t}
    ty[f]=sd[f]=0;id[f]=-1;turn=o;log.push(ev);if(!win&&!moves(o).length)win=c;return ev}
  const u2=u=>[sq(u.split('-')[0]),sq(u.split('-')[1])],uci=(f,t)=>nm(f)+'-'+nm(t);
  function set(d){load(d.a,d.b);for(const u of d.mv)make(...u2(u))}
  // 按公开信息随机补全对方的子
  function sample(me){const o=3-me,L=pc.filter(p=>p.c==o),tot=CNT.slice();if(L.length<25)return L.map(p=>[p,p.t]);
    for(let tr=0;tr<60;tr++){const left=tot.slice(),o2=L.map(p=>{let n=0;for(let k=1;k<13;k++)if(p.m>>k&1)n+=CNT[k];return[n+Math.random()*2.5,p]}).sort((x,y)=>x[0]-y[0]),r=[];let ok=1;
      for(const[,p]of o2){let sum=0;const w=[];for(let k=1;k<13;k++){let v=p.m>>k&1?left[k]:0;if(v&&!p.moved&&!p.dead){const l=lr(p.s,o);if(k==MINE)v*=l==0?2.6:1.5;if(k==FLAG)v*=3;if(l==0&&k>5&&k<11)v*=.35;if(l>1&&k==1)v*=.7}w[k]=v;sum+=v}if(!sum){ok=0;break}let x=Math.random()*sum,k=1;while((x-=w[k])>0&&k<12)k++;while(!w[k])k--;left[k]--;r.push([p,k])}
      if(ok)return r}return L.map(p=>{const c=[];for(let k=1;k<13;k++)if(p.m>>k&1)c.push(k);return[p,c[Math.random()*c.length|0]]})}
  // 到某方军旗的行军距离：公路 1，铁路 0.35，路上有子要多花时间，地雷更久
  function field(T,S,c,f){const d=new Float32Array(60).fill(99);if(f<0)return d;d[f]=0;const done=new Uint8Array(60);for(let n=0;n<60;n++){let b=-1;for(let s=0;s<60;s++)if(!done[s]&&d[s]<99&&(b<0||d[s]<d[b]))b=s;if(b<0)break;done[b]=1;const w=b==f?0:!S[b]?0:S[b]==c?(T[b]==MINE?3:camp(b)?6:1.6):.5;if(b!=f&&hq(b))continue;for(const t of road[b]){const k=rail[b].some(x=>x[0]==t)?.35:1,v=d[b]+w+k;if(v<d[t])d[t]=v}}return d}
  let push=1;
  function evalB(T,S,me,flags){let v=0;for(let s=0;s<60;s++){const c=S[s];if(!c)continue;const k=T[s],g=c==me?1:-1;let x=VAL[k];if(k<11){const f=flags[3-c];if(!hq(s))x+=(11-Math.min(11,f[s]))*(k==BOMB?.3:k>4?1.5:k==1?1.1:.6)*push;if(camp(s))x+=2.5;if(hq(s))x*=.55}v+=g*x}return v}
  // 在一个补全局面上给每个根着法估值：我走一步，对方最好的应手，再算我能吃回来的
  function values(T,S,me,ms,depth){const g0=[0,-1,-1];for(let s=0;s<60;s++)if(T[s]==FLAG)g0[S[s]]=s;const fl=[0,field(T,S,1,g0[1]),field(T,S,2,g0[2])],out=[];out.e0=evalB(T,S,me,fl);
    const ap=(f,t)=>{const k=T[f],c=S[f],d=T[t],e=S[t];T[f]=0;S[f]=0;if(!e){T[t]=k;S[t]=c}else{const r=fight(k,d);if(r==1){T[t]=k;S[t]=c}else if(r==0){T[t]=0;S[t]=0}}return[f,t,k,c,d,e]},un=([f,t,k,c,d,e])=>{T[f]=k;S[f]=c;T[t]=d;S[t]=e};
    const delta=(f,t)=>{if(!S[t])return 0;const r=fight(T[f],T[t]);return r==1?VAL[T[t]]:r==0?VAL[T[t]]-VAL[T[f]]:-VAL[T[f]]};
    const caps=c=>{let b=0;for(let s=0;s<60;s++)if(S[s]==c&&T[s]<11)for(const t of dests(s,T,S))if(S[t]){const d=delta(s,t);if(d>b)b=d}return b};
    for(const[f,t]of ms){const h=ap(f,t);let v=evalB(T,S,me,fl);if(h[4]==FLAG)v+=2000;else if(depth>0){let worst=0,bx=null;for(let s=0;s<60;s++)if(S[s]==3-me&&T[s]<11)for(const q of dests(s,T,S))if(S[q]){const d=delta(s,q);if(d>worst){worst=d;bx=[s,q]}}
        if(bx){const g=ap(...bx);const back=depth>1&&g[4]!=FLAG?caps(me):0;un(g);const alt=caps(me)*.35;v+=-worst+Math.min(130,Math.max(0,back*.8));if(depth>1)v+=0*alt}else if(depth>1)v+=Math.min(60,caps(me))*.45}
      un(h);out.push(v)}return out}
  function analyse(d,ms,maxK,depth){set(d);push=1+Math.min(2,quiet/16);const me=turn,ms_=moves(me),n=ms_.length;if(!n||win)return{list:[],ev:.5};const sum=new Float64Array(n),sq2=ms_.map(()=>[0,0,0,0]),t0=Date.now();let k=0,base=0;const T=new Uint8Array(60),S=new Uint8Array(60);
    while(k<maxK&&(k<3||Date.now()-t0<ms)){T.set(ty);S.set(sd);if(!d.open)for(const[p,x]of sample(me))if(!p.dead)T[p.s]=x;k++;
      const v=values(T,S,me,ms_,depth);const e0=v.e0;base+=e0;
      ms_.forEach(([f,t],i)=>{sum[i]+=Math.max(-900,Math.min(900,v[i]-e0));if(S[t]){const r=fight(T[f],T[t]);sq2[i][r==1?0:r==0?1:2]++;if(T[t]==FLAG)sq2[i][3]++}});if(d.open&&k>=1)break}
    base/=k;const rec=log.filter(x=>x.c==me).slice(-8),back=(f,t)=>{let q=f,n=0;for(let i=rec.length-1;i>=0;i--)if(rec[i].t==q&&rec[i].r==null){q=rec[i].f;if(q==t)return 1}return 0};const w=v=>1/(1+Math.pow(10,-v/150));
    let L=ms_.map(([f,t],i)=>({u:uci(f,t),v:sum[i]/k-(back(f,t)?7*push:0)+(sd[t]?Math.min(14,quiet*.3):0),b:S[t]&&sd[t]?sq2[i].map(x=>x/k):null,pv:[]})).sort((x,y)=>y.v-x.v);const b0=Math.max(-250,Math.min(250,base));for(const x of L)x.w=w(b0+x.v);return{list:L,ev:w(b0+Math.max(0,L[0].v)),k}}
  function job(d){if(d.t=='an')return analyse(d,d.ms||900,400,2);const L=d.L,a=analyse({...d,open:0},[0,200,350,1000][L],[0,3,12,400][L],[0,0,1,2][L]),no=[0,26,5,1.5][L];return a.list.map(x=>[x.v+(Math.random()+Math.random()-1)*no,x.u]).sort((x,y)=>y[0]-x[0])[0][1]}
  // 阵型，从第一排（最前）写到最后一排；9司令…1工兵 B炸弹 M地雷 F军旗
  const FORM=[['均衡阵','647358B9125 71B64M132MFM32'],['进攻阵','739465B861B741523 1M232MFM'],['防守阵','563477814B921B63M521MFM23']];
  function parse(str){const q=[...str.replace(/ /g,'')].map(c=>c=='B'?BOMB:c=='M'?MINE:c=='F'?FLAG:+c),rows=[5,3,4,3,5,5],o=[];let i=0;for(const n of rows){o.unshift(q.slice(i,i+n));i+=n}return o.flat()} // 变成从底线往前、每行从左到右
  const forms=FORM.map(([n,s])=>[n,parse(s)]);
  const okAt=(s,k)=>initMask(s)>>k&1;
  function valid(a,c=1){return a.length==25&&CNT.every((n,k)=>a.filter(x=>x==k).length==n)&&SPOT[c].every((s,i)=>okAt(s,a[i]))}
  function mirror(a){const o=a.slice(),S=SPOT[1];S.forEach((s,i)=>{o[S.indexOf(at(R(s),4-C(s)))]=a[i]});return o}
  function randSetup(){let a=forms[Math.random()*3|0][1].slice();if(Math.random()<.5)a=mirror(a);for(let n=0;n<14;n++){const i=Math.random()*25|0,j=Math.random()*25|0,b=a.slice();if(a[i]>=11||a[j]>=11)continue;[b[i],b[j]]=[b[j],b[i]];if(valid(b)&&!(hq(SPOT[1][i])&&b[i]>4)&&!(hq(SPOT[1][j])&&b[j]>4))a=b}return toSide2(a)}
  const toSide1=b=>SPOT[1].map(s=>b[SPOT[2].indexOf(at(11-R(s),4-C(s)))]),toSide2=a=>SPOT[2].map(s=>a[SPOT[1].indexOf(at(11-R(s),4-C(s)))]);
  return{load,place,set,make,moves,dests,fight,job,analyse,sample,NAME,CNT,VAL,ALL,R,C,at,nm,sq,lr,own,camp,hq,road,rail,SPOT,forms,valid,mirror,randSetup,toSide1,toSide2,okAt,uci,u2,BOMB,MINE,FLAG,ty,sd,id,get pc(){return pc},get turn(){return turn},get win(){return win},get quiet(){return quiet},get log(){return log},get shown(){return shown}}
}

function XEngine(){ // 中国象棋：红 0 先行在下方，黑 8；格子 = 行*16+列，行 0 为红方底线
  const K=1,A=2,B=3,N=4,R=5,C=6,P=7,M=100000,VAL=[0,0,200,200,400,900,450,120],L=' KABNRCP';
  const LD=[16,1,-16,-1],DD=[17,15,-17,-15],HL=[[16,33,31],[-16,-33,-31],[1,18,-14],[-1,14,-18]];
  const b=new Int8Array(256),on=s=>s>=0&&(s&15)<9&&s>>4<10,ALL=[];for(let y=0;y<10;y++)for(let x=0;x<9;x++)ALL.push(y*16+x);
  const ks=[-1,-1];let turn=0,half=0,full=1,lo=0,hi=0,st=[];
  let seed=123456789;const rnd=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed|0};
  const Z=[new Int32Array(4096).map(rnd),new Int32Array(4096).map(rnd)],ZT=[rnd(),rnd()];
  const TN=1<<18,tk=new Int32Array(TN),td=new Int8Array(TN),ts=new Int32Array(TN),tf=new Int8Array(TN),tm=new Int32Array(TN);
  const sq=s=>(s.charCodeAt(0)-97)+(+s[1])*16,nm=s=>String.fromCharCode(97+(s&15))+(s>>4);
  const put=(s,p)=>{const o=b[s];if(o){lo^=Z[0][o*256+s];hi^=Z[1][o*256+s]}b[s]=p;if(p){lo^=Z[0][p*256+s];hi^=Z[1][p*256+s];if((p&7)==K)ks[p>>3]=s}};
  function load(f){const[r,t,,,h,n]=f.split(' ');b.fill(0);ks[0]=ks[1]=-1;lo=hi=0;st=[];let y=9,x=0;
    for(const c of r){if(c=='/'){y--;x=0}else if(c>'0'&&c<='9')x+=+c;else{const i=L.indexOf(c.toUpperCase());put(y*16+x++,c<'a'?i:i|8)}}turn=t=='b'?8:0;half=+h||0;full=+n||1}
  function fen(){let s='';for(let y=9;y>=0;y--){let e=0;for(let x=0;x<9;x++){const p=b[y*16+x];if(!p)e++;else{if(e)s+=e;e=0;const c=L[p&7];s+=p&8?c.toLowerCase():c}}if(e)s+=e;if(y)s+='/'}return s+(turn?' b':' w')+' - - '+half+' '+full}
  const pal=(s,c)=>{const x=s&15,y=s>>4;return x>2&&x<6&&(c?y>6:y<3)};
  function kingHit(s,by){if(s<0)return false;
    for(const d of LD){let t=s+d,n=0;while(on(t)){const p=b[t];if(p){if(!n){if(p==(R|by)||p==(K|by)&&(d==16||d==-16))return true;if(p==(P|by)&&t==s+d&&(d==(by?16:-16)||d==1||d==-1))return true}else{if(p==(C|by))return true;break}n++}t+=d}}
    for(const d of DD){const t=s+d;if(!on(t)||b[t])continue;const v=d>0?16:-16,h=d-v;let q=s+d+v;if(on(q)&&b[q]==(N|by))return true;q=s+d+h;if(on(q)&&b[q]==(N|by))return true}
    return false}
  // 逐子走法。cb(目标格, 是否吃子)
  function each(s,cb){const p=b[s],k=p&7,c=p&8,foe=t=>b[t]&&(b[t]&8)!=c;
    if(k==R||k==C){for(const d of LD){let t=s+d;while(on(t)&&!b[t]){cb(t,0);t+=d}if(k==R){if(on(t)&&foe(t))cb(t,1)}else{t+=d;while(on(t)&&!b[t])t+=d;if(on(t)&&foe(t))cb(t,1)}}}
    else if(k==N){for(const[l,u,v]of HL){if(!on(s+l)||b[s+l])continue;for(const o of[u,v]){const t=s+o;if(on(t)&&(!b[t]||foe(t)))cb(t,b[t]?1:0)}}}
    else if(k==K){for(const d of LD){const t=s+d;if(on(t)&&pal(t,c)&&(!b[t]||foe(t)))cb(t,b[t]?1:0)}}
    else if(k==A){for(const d of DD){const t=s+d;if(on(t)&&pal(t,c)&&(!b[t]||foe(t)))cb(t,b[t]?1:0)}}
    else if(k==B){for(const d of DD){const t=s+2*d;if(on(t)&&(c?t>>4>4:t>>4<5)&&!b[s+d]&&(!b[t]||foe(t)))cb(t,b[t]?1:0)}}
    else if(k==P){const f=c?-16:16,x=c?s>>4<5:s>>4>4;for(const d of x?[f,1,-1]:[f]){const t=s+d;if(on(t)&&(!b[t]||foe(t)))cb(t,b[t]?1:0)}}}
  function reach(s){const r=[];each(s,t=>r.push(t));return r}
  function count(side){ // 控制范围：能攻击或保护到的点
    const n=new Int8Array(256);for(const s of ALL){const p=b[s];if(!p||(p&8)!=side)continue;const k=p&7;
      if(k==R)for(const d of LD){let t=s+d;while(on(t)){n[t]++;if(b[t])break;t+=d}}
      else if(k==C)for(const d of LD){let t=s+d;while(on(t)&&!b[t])t+=d;t+=d;while(on(t)){n[t]++;if(b[t])break;t+=d}}
      else{const o=[];each(s,t=>o.push(t));for(const t of o)n[t]++;for(const t of ALL)if(b[t]&&(b[t]&8)==side&&t!=s){const w=b[t];b[t]=w^8;let hit=0;each(s,q=>{if(q==t)hit=1});b[t]=w;if(hit)n[t]++}}}
    return n}
  const F=m=>m&255,TO=m=>m>>8;
  function gen(caps){const o=[];for(const s of ALL){const p=b[s];if(p&&(p&8)==turn)each(s,(t,c)=>{if(c||!caps)o.push(s|t<<8)})}return o}
  function make(m){const f=F(m),t=TO(m),p=b[f],c=b[t];st.push([m,p,c,half,lo,hi,ks[0],ks[1]]);if(c)put(t,0);put(f,0);put(t,p);half=c?0:half+1;if(turn)full++;turn^=8;return!kingHit(ks[(turn^8)>>3],turn)}
  function unmake(){const[m,p,c,h,l,i,k0,k1]=st.pop();turn^=8;if(turn)full--;b[TO(m)]=c;b[F(m)]=p;half=h;lo=l;hi=i;ks[0]=k0;ks[1]=k1}
  const legal=()=>gen().filter(m=>{const ok=make(m);unmake();return ok}),inCheck=()=>kingHit(ks[turn>>3],turn^8);
  const key0=()=>lo^(turn?ZT[0]:0),key1=()=>hi^(turn?ZT[1]:0);
  const thin=()=>!ALL.some(s=>(b[s]&7)>3);
  function evalu(){let e=0;const g=[0,0],rk=[0,0];
    for(const s of ALL){const p=b[s];if(!p)continue;const k=p&7,c=p>>3,x=s&15,y=c?9-(s>>4):s>>4,cx=4-Math.abs(x-4);let v=0;
      if(k==K)v=(y==0?14:y==1?4:0)+(x==4?4:0);
      else if(k==A){v=200+(x==4?6:0);g[c]++}else if(k==B){v=200+(x==4?10:0);g[c]++}
      else if(k==N){let n=0;for(const[l,u,w]of HL)if(on(s+l)&&!b[s+l])n+=(on(s+u)?1:0)+(on(s+w)?1:0);v=370+cx*5+Math.min(y,7)*5+n*6}
      else if(k==R){let n=0;for(const d of LD){let t=s+d;while(on(t)&&!b[t]){n++;t+=d}}v=870+n*4;rk[c]+=2}
      else if(k==C){v=440+(x==4?24:0)+(y==9?6:0);rk[c]++}
      else v=y>4?(y==9?110:185+cx*9+(y>6?18:0)):100+(x==4?14:0)+((x==2||x==6)&&y==4?10:0);
      e+=c?-v:v}
    e-=(4-g[0])*rk[1]*5;e+=(4-g[1])*rk[0]*5;return((turn?-e:e)|0)+5}
  let nodes=0,stop=0,pvs=[],hist=new Int32Array(65536),kil=[];const OUT={},now=()=>Date.now();
  function order(ms,h,ply){const k=kil[ply]||0;return ms.map(m=>{const c=b[TO(m)]&7;return[m==h?1e9:c?1e7+VAL[c]*10-VAL[b[F(m)]&7]:m==k?8e6:hist[F(m)<<8|TO(m)],m]}).sort((x,y)=>y[0]-x[0]).map(x=>x[1])}
  function qs(a,z,ply){if(!(++nodes&511)&&now()>stop)throw OUT;const e=evalu();if(e>=z||ply>36)return e;if(e>a)a=e;let best=e;
    for(const m of order(gen(true),0,ply)){const c=b[TO(m)]&7;if(c==K)return M-ply;if(e+VAL[c]+220<a)continue;let s;if(!make(m)){unmake();continue}try{s=-qs(-z,-a,ply+1)}finally{unmake()}if(s>best){best=s;if(s>a)a=s;if(a>=z)break}}return best}
  function ab(d,a,z,ply,nul){if(!(++nodes&511)&&now()>stop)throw OUT;pvs[ply]=[];if(half>=120||thin())return 0;
    for(let i=st.length-4;i>=0&&i>=st.length-half;i-=2)if(st[i][4]==lo&&st[i][5]==hi)return 0;
    const chk=inCheck();if(chk&&ply<24)d++;if(d<=0)return qs(a,z,ply);
    const k0=key0(),k1=key1(),ix=k0&(TN-1);let h=0;
    if(tk[ix]==k1&&tf[ix]){h=tm[ix];if(td[ix]>=d&&ply>1){let s=ts[ix];if(s>M-500)s-=ply;else if(s<500-M)s+=ply;const f=tf[ix];if(f==1||f==2&&s>=z||f==3&&s<=a)return s}}
    if(!nul&&!chk&&d>=3&&ply>1&&evalu()>=z){let big=0;for(const s of ALL){const p=b[s];if(p&&(p&8)==turn&&(p&7)>3&&(p&7)<7)big++}
      if(big>1){turn^=8;let s;try{s=-ab(d-3,-z,1-z,ply+1,1)}finally{turn^=8}if(s>=z&&s<M-500)return s}}
    let best=-M*2,bm=0,n=0;const a0=a;
    for(const m of order(gen(),h,ply)){const q=!b[TO(m)];if(!make(m)){unmake();continue}n++;let s;
      try{if(n>4&&d>=3&&q&&!chk&&!inCheck()){s=-ab(d-2,-a-1,-a,ply+1);if(s>a)s=-ab(d-1,-z,-a,ply+1)}else s=-ab(d-1,-z,-a,ply+1)}finally{unmake()}
      if(s>best){best=s;bm=m;pvs[ply]=[m].concat(pvs[ply+1]||[])}if(s>a)a=s;if(a>=z){if(q){kil[ply]=m;hist[F(m)<<8|TO(m)]+=d*d}break}}
    if(!n)return ply-M; // 将死与困毙都算输
    let s=best;if(s>M-500)s+=ply;else if(s<500-M)s-=ply;tk[ix]=k1;td[ix]=d;ts[ix]=s;tm[ix]=bm;tf[ix]=best>=z?2:best>a0?1:3;return best}
  const pk=()=>fen().split(' ').slice(0,2).join(' '),uci=m=>nm(F(m))+nm(TO(m));
  function analyse(f,ms,maxD,seen){load(f);tf.fill(0);hist.fill(0);kil=[];const root=legal().map(m=>({m,s:0,pv:[]}));let done=root,depth=0;const t0=now();
    for(const r of root){make(r.m);r.k=pk();r.c=inCheck();unmake()}const base=st.length;
    try{for(let d=1;d<=maxD&&root.length;d++){stop=d<=2?now()+4000:t0+ms;const cur=[];let best=-M*2;
      for(const r of done){make(r.m);pvs[1]=[];let s;try{s=-ab(d-1,-M*2,-(best-400),1)}finally{unmake()}
        const n=(seen||{})[r.k]|0;if(n>1)s=r.c?-3000:0;else if(n&&s<M-500)s-=80;if(s>best)best=s;cur.push({...r,s,pv:(pvs[1]||[]).slice(0,5)})}
      cur.sort((x,y)=>y.s-x.s);done=cur;depth=d;if(best>M-500&&d>M-best+1)break;if(now()-t0>ms*.6)break}
    }catch(e){if(e!==OUT)throw e;while(st.length>base)unmake()}
    return{depth,list:done.map(r=>({u:uci(r.m),s:r.s,pv:r.pv.map(uci)}))}}
  const find=u=>legal().find(m=>uci(m)==u);
  const pts=s=>{const p=b[s];return(p&7)==P?((p&8?s>>4<5:s>>4>4)?2:1):[0,99,2,2,4,9,4.5][p&7]};
  function gain(t){if(!b[t])return 0;const ms=legal().filter(m=>TO(m)==t).sort((x,y)=>pts(F(x))-pts(F(y)));if(!ms.length)return 0;const v=pts(t);make(ms[0]);const g=v-gain(t);unmake();return Math.max(0,g)}
  function swing(m){const v=b[TO(m)]?pts(TO(m)):0;make(m);const g=gain(TO(m));unmake();return v-g}
  function as(side,fn){const t=turn;turn=side;try{return fn()}finally{turn=t}}
  function hang(side){return as(side^8,()=>ALL.filter(s=>b[s]&&(b[s]&8)==side&&(b[s]&7)!=K).map(s=>({s,v:gain(s),p:b[s]})).filter(x=>x.v>=1).sort((x,y)=>y.v-x.v))}
  function mate1(side){return as(side,()=>{if(kingHit(ks[(side^8)>>3],side))return 0;for(const m of legal()){make(m);const x=!legal().length;unmake();if(x)return m}return 0})}
  // 记谱
  const NAME=['','帅仕相马车炮兵','将士象马车炮卒'],CNN='零一二三四五六七八九';
  const name=p=>NAME[p&8?2:1][(p&7)-1],col=(s,c)=>{const n=c?(s&15)+1:9-(s&15);return c?''+n:CNN[n]};
  function san(m){const f=F(m),t=TO(m),p=b[f],c=p&8,k=p&7,num=n=>c?''+n:CNN[n],dy=((t>>4)-(f>>4))*(c?-1:1);
    const same=ALL.filter(s=>b[s]==p&&(s&15)==(f&15)).sort((x,y)=>c?x-y:y-x);let h=name(p)+col(f,c);if(same.length>1&&k!=A&&k!=B){const i=same.indexOf(f);h=(i==0?'前':i==same.length-1?'后':'中')+name(p)}
    return h+(dy?(dy>0?'进':'退')+(k==A||k==B||k==N?col(t,c):num(Math.abs(dy))):'平'+col(t,c))}
  return{load,fen,legal,gen,make,unmake,inCheck,reach,count,analyse,uci,find,gain,swing,as,hang,mate1,san,thin,sq,nm,F,TO,b,pts,name,col,ALL,on,M,key:pk,get turn(){return turn},get full(){return full},get half(){return half},king:c=>ks[c>>3]}
}

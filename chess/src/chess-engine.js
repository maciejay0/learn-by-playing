function Engine(){
  const P=1,N=2,B=3,R=4,Q=5,K=6,M=100000,VAL=[0,100,320,330,500,900,0],PT=[0,1,3,3,5,9,0];
  const NM=[33,31,18,14,-33,-31,-18,-14],BD=[17,15,-17,-15],RD=[16,1,-16,-1],KD=BD.concat(RD);
  const DIR=[,,NM,BD,RD,KD,KD];
  const b=new Int8Array(128),ks=[-1,-1];let turn=0,cast=0,ep=-1,half=0,full=1,lo=0,hi=0,st=[];
  // 位置分（a8 在前，白方视角）
  const T=[,
   '0 0 0 0 0 0 0 0 50 50 50 50 50 50 50 50 10 10 20 30 30 20 10 10 5 5 10 25 25 10 5 5 0 0 0 22 22 0 0 0 5 -5 -10 0 0 -10 -5 5 5 10 10 -20 -20 10 10 5 0 0 0 0 0 0 0 0',
   '-50 -40 -30 -30 -30 -30 -40 -50 -40 -20 0 0 0 0 -20 -40 -30 0 10 15 15 10 0 -30 -30 5 15 20 20 15 5 -30 -30 0 15 20 20 15 0 -30 -30 5 12 15 15 12 5 -30 -40 -20 0 5 5 0 -20 -40 -50 -40 -30 -30 -30 -30 -40 -50',
   '-20 -10 -10 -10 -10 -10 -10 -20 -10 0 0 0 0 0 0 -10 -10 0 5 10 10 5 0 -10 -10 5 5 10 10 5 5 -10 -10 0 12 10 10 12 0 -10 -10 10 10 10 10 10 10 -10 -10 5 0 0 0 0 5 -10 -20 -10 -10 -10 -10 -10 -10 -20',
   '0 0 0 0 0 0 0 0 5 10 10 10 10 10 10 5 -5 0 0 0 0 0 0 -5 -5 0 0 0 0 0 0 -5 -5 0 0 0 0 0 0 -5 -5 0 0 0 0 0 0 -5 -5 0 0 0 0 0 0 -5 0 0 0 5 5 0 0 0',
   '-20 -10 -10 -5 -5 -10 -10 -20 -10 0 0 0 0 0 0 -10 -10 0 5 5 5 5 0 -10 -5 0 5 5 5 5 0 -5 0 0 5 5 5 5 0 -5 -10 5 5 5 5 5 0 -10 -10 0 5 0 0 0 0 -10 -20 -10 -10 -5 -5 -10 -10 -20',
   '-30 -40 -40 -50 -50 -40 -40 -30 -30 -40 -40 -50 -50 -40 -40 -30 -30 -40 -40 -50 -50 -40 -40 -30 -30 -40 -40 -50 -50 -40 -40 -30 -20 -30 -30 -40 -40 -30 -30 -20 -10 -20 -20 -20 -20 -20 -20 -10 20 20 0 0 0 0 20 20 20 35 10 -5 0 5 40 20',
   '-50 -40 -30 -20 -20 -30 -40 -50 -30 -20 -10 0 0 -10 -20 -30 -30 -10 20 30 30 20 -10 -30 -30 -10 30 40 40 30 -10 -30 -30 -10 30 40 40 30 -10 -30 -30 -10 20 30 30 20 -10 -30 -30 -30 0 0 0 0 -30 -30 -50 -30 -30 -30 -30 -30 -30 -50'
  ].map(s=>s&&s.split(' ').map(Number));
  let seed=987654321;const rnd=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed|0};
  const Z=[new Int32Array(15*128).map(rnd),new Int32Array(15*128).map(rnd)],ZC=[new Int32Array(16).map(rnd),new Int32Array(16).map(rnd)],ZE=[new Int32Array(129).map(rnd),new Int32Array(129).map(rnd)],ZT=[rnd(),rnd()];
  const TN=1<<18,tk=new Int32Array(TN),td=new Int8Array(TN),ts=new Int32Array(TN),tf=new Int8Array(TN),tm=new Int32Array(TN);
  const sq=s=>(s.charCodeAt(0)-97)+(+s[1]-1)*16,nm=s=>String.fromCharCode(97+(s&15))+((s>>4)+1);
  const put=(s,p)=>{const o=b[s];if(o){lo^=Z[0][o*128+s];hi^=Z[1][o*128+s]}b[s]=p;if(p){lo^=Z[0][p*128+s];hi^=Z[1][p*128+s];if((p&7)==K)ks[p>>3]=s}};
  function load(f){
    const [r,t,c,e,h,n]=f.split(' ');b.fill(0);ks[0]=ks[1]=-1;lo=hi=0;st=[];let y=7,x=0;
    for(const ch of r){if(ch=='/'){y--;x=0}else if(ch>'0'&&ch<'9')x+=+ch;else{const i='pnbrqk'.indexOf(ch.toLowerCase())+1;put(y*16+x++,ch<'a'?i:i|8)}}
    turn=t=='b'?8:0;cast=0;for(const ch of c||'')cast|={K:1,Q:2,k:4,q:8}[ch]||0;ep=e&&e!='-'?sq(e):-1;half=+h||0;full=+n||1;
  }
  function fen(){
    let s='';for(let y=7;y>=0;y--){let e=0;for(let x=0;x<8;x++){const p=b[y*16+x];if(!p)e++;else{if(e)s+=e;e=0;const c='.pnbrqk'[p&7];s+=p&8?c:c.toUpperCase()}}if(e)s+=e;if(y)s+='/'}
    return s+(turn?' b ':' w ')+((cast&1?'K':'')+(cast&2?'Q':'')+(cast&4?'k':'')+(cast&8?'q':'')||'-')+' '+(ep<0?'-':nm(ep))+' '+half+' '+full}
  function attacked(s,by){
    if(s<0)return false;const d=by?1:-1;let t=s+d*15;if(!(t&136)&&b[t]==(P|by))return true;t=s+d*17;if(!(t&136)&&b[t]==(P|by))return true;
    for(const o of NM){t=s+o;if(!(t&136)&&b[t]==(N|by))return true}
    for(let i=0;i<8;i++){const o=KD[i],sl=i<4?B:R;t=s+o;if(t&136)continue;if(b[t]==(K|by))return true;while(!(t&136)){const p=b[t];if(p){if(p==(sl|by)||p==(Q|by))return true;break}t+=o}}
    return false}
  function reach(s){ // 该子攻击到的格子（含己方棋子所在格）
    const p=b[s],k=p&7,r=[];if(k==P){for(const o of p&8?[-15,-17]:[15,17])if(!((s+o)&136))r.push(s+o);return r}
    for(const o of DIR[k]||[]){let t=s+o;while(!(t&136)){r.push(t);if(b[t]||k==N||k==K)break;t+=o}}return r}
  function count(side){const c=new Int8Array(128);for(let s=0;s<128;s++)if(!(s&136)&&b[s]&&(b[s]&8)==side)for(const t of reach(s))c[t]++;return c}
  const mk=(f,t,p=0,g=0)=>f|t<<7|p<<14|g<<17,F=m=>m&127,TO=m=>m>>7&127,PR=m=>m>>14&7,FL=m=>m>>17;
  function gen(caps){
    const o=[],me=turn,up=me?-16:16;
    for(let s=0;s<128;s++){if(s&136){s+=7;continue}const p=b[s];if(!p||(p&8)!=me)continue;const k=p&7;
      if(k==P){const last=me?0:7,home=me?6:1;let t=s+up;if(t&136)continue;
        if(!b[t]){if(t>>4==last)for(const q of caps?[Q]:[Q,N,R,B])o.push(mk(s,t,q));else if(!caps){o.push(mk(s,t));if(s>>4==home&&!b[t+up])o.push(mk(s,t+up,0,4))}}
        for(const d of[-1,1]){t=s+up+d;if(t&136)continue;const c=b[t];if(c&&(c&8)!=me){if(t>>4==last)for(const q of[Q,N,R,B])o.push(mk(s,t,q));else o.push(mk(s,t))}else if(t==ep&&!c)o.push(mk(s,t,0,1))}
      }else{for(const d of DIR[k]){let t=s+d;while(!(t&136)){const c=b[t];if(c){if((c&8)!=me)o.push(mk(s,t));break}if(!caps)o.push(mk(s,t));if(k==N||k==K)break;t+=d}}
        if(k==K&&!caps){const bs=me?112:0,cr=me?cast>>2:cast,op=me^8;
          if(s==bs+4&&cr&3&&!attacked(s,op)){
            if(cr&1&&b[bs+7]==(R|me)&&!b[bs+5]&&!b[bs+6]&&!attacked(bs+5,op)&&!attacked(bs+6,op))o.push(mk(s,bs+6,0,2));
            if(cr&2&&b[bs]==(R|me)&&!b[bs+1]&&!b[bs+2]&&!b[bs+3]&&!attacked(bs+3,op)&&!attacked(bs+2,op))o.push(mk(s,bs+2,0,2))}}}
    }return o}
  const CM=new Uint8Array(128).fill(15);CM[0]=13;CM[7]=14;CM[4]=12;CM[112]=7;CM[119]=11;CM[116]=3;
  function make(m){
    const f=F(m),t=TO(m),p=b[f],g=FL(m),cs=g==1?t+(turn?16:-16):t,c=b[cs];
    st.push([m,p,c,cs,cast,ep,half,lo,hi,ks[0],ks[1]]);
    if(c)put(cs,0);put(f,0);put(t,PR(m)?PR(m)|turn:p);
    if(g==2){const r=t>f?t+1:t-2,d=t>f?t-1:t+1;put(d,b[r]);put(r,0)}
    ep=g==4?(f+t)/2:-1;cast&=CM[f]&CM[t];half=c||(p&7)==P?0:half+1;if(turn)full++;turn^=8;
    return !(ks[(turn^8)>>3]>=0&&attacked(ks[(turn^8)>>3],turn))}
  function unmake(){
    const [m,p,c,cs,a,e,h,l,i,k0,k1]=st.pop(),f=F(m),t=TO(m);turn^=8;if(turn)full--;
    b[t]=0;b[f]=p;if(c)b[cs]=c;if(FL(m)==2){const r=t>f?t+1:t-2,d=t>f?t-1:t+1;b[r]=b[d];b[d]=0}
    cast=a;ep=e;half=h;lo=l;hi=i;ks[0]=k0;ks[1]=k1}
  function legal(){return gen().filter(m=>{const ok=make(m);unmake();return ok})}
  const inCheck=()=>attacked(ks[turn>>3],turn^8);
  const key0=()=>(lo^ZC[0][cast]^ZE[0][ep+1]^(turn?ZT[0]:0)),key1=()=>(hi^ZC[1][cast]^ZE[1][ep+1]^(turn?ZT[1]:0));
  const cd=s=>{const x=s&15,y=s>>4;return Math.max(3-x,x-4)+Math.max(3-y,y-4)};
  function thin(){let n=0;for(let s=0;s<128;s++){if(s&136){s+=7;continue}const k=b[s]&7;if(k==P||k==R||k==Q)return false;if(k==N||k==B)n++}return n<2}
  const pf=[new Int8Array(10),new Int8Array(10)],pMost=[new Int8Array(10),new Int8Array(10)];
  function evalu(){
    let mg=0,eg=0,ph=0;const mat=[0,0],pn=[0,0],bi=[0,0];pf[0].fill(0);pf[1].fill(0);pMost[0].fill(9);pMost[1].fill(-1);
    for(let s=0;s<128;s++){if(s&136){s+=7;continue}const p=b[s];if((p&7)==P){const c=p>>3,x=(s&15)+1,y=s>>4;pf[c][x]++;pn[c]++;if(c)pMost[1][x]=Math.max(pMost[1][x],y);else pMost[0][x]=Math.min(pMost[0][x],y)}}
    for(let s=0;s<128;s++){if(s&136){s+=7;continue}const p=b[s];if(!p)continue;const k=p&7,c=p>>3,x=s&15,y=s>>4,i=(c?y:7-y)*8+x,sg=c?-1:1;let v=VAL[k];
      if(k==K){mg+=sg*T[6][i];eg+=sg*T[7][i];continue}
      v+=T[k][i];if(k!=P){mat[c]+=VAL[k];ph+=k==Q?4:k==R?2:1}
      if(k==B&&++bi[c]==2)v+=30;
      if(k==R&&!pf[c][x+1])v+=pf[1-c][x+1]?8:18;
      if(k==P){if(pf[c][x+1]>1)v-=8;const o=c?pMost[0]:pMost[1];let ok=true;for(let d=0;d<3;d++)if(c?o[x+d]<y:o[x+d]>y)ok=false;
        if(ok){const a=c?6-y:y-1;mg+=sg*a*a*2;eg+=sg*a*a*5}}
      mg+=sg*v;eg+=sg*v}
    if(ph>24)ph=24;let e=(mg*ph+eg*(24-ph))/24;
    const w=e>0?0:1,l=1-w;if(!pn[l]&&mat[l]<=330&&mat[w]-mat[l]>=400&&ks[0]>=0&&ks[1]>=0){const A=ks[0],Bk=ks[1];e+=(w?-1:1)*(cd(ks[l])*14+(14-Math.abs((A&15)-(Bk&15))-Math.abs((A>>4)-(Bk>>4)))*6)}
    return ((turn?-e:e)|0)+8}
  let nodes=0,stop=0,pvs=[],hist=new Int32Array(128*128),kil=[];const TO_={};
  const now=()=>Date.now();
  function order(ms,h,ply){const k=kil[ply]||0;return ms.map(m=>{const c=b[TO(m)]&7;let s=m==h?1e9:c?1e7+c*100-(b[F(m)]&7):FL(m)==1?1e7:0;if(PR(m)==Q)s+=9e6;if(!s)s=m==k?8e6:hist[F(m)*128+TO(m)];return[s,m]}).sort((x,y)=>y[0]-x[0]).map(x=>x[1])}
  function qs(a,bt,ply){
    if(!(++nodes&1023)&&now()>stop)throw TO_;const e=evalu();if(e>=bt||ply>40)return e;if(e>a)a=e;let best=e;
    for(const m of order(gen(true),0,ply)){const c=b[TO(m)]&7;if(e+VAL[c]+200+(PR(m)?800:0)<a)continue;const ok=make(m);if(!ok){unmake();continue}let s;try{s=-qs(-bt,-a,ply+1)}finally{unmake()}if(s>best){best=s;if(s>a)a=s;if(a>=bt)break}}
    return best}
  function ab(d,a,bt,ply,nul){
    if(!(++nodes&1023)&&now()>stop)throw TO_;pvs[ply]=[];if(half>=100||thin())return 0;
    for(let i=st.length-4;i>=0&&i>=st.length-half;i-=2)if(st[i][7]==lo&&st[i][8]==hi)return 0;
    const chk=inCheck();if(chk)d++;if(d<=0)return qs(a,bt,ply);
    const k0=key0(),k1=key1(),ix=k0&(TN-1);let h=0;
    if(tk[ix]==k1&&tf[ix]){h=tm[ix];if(td[ix]>=d&&ply>1){let s=ts[ix];if(s>M-500)s-=ply;else if(s<500-M)s+=ply;const f=tf[ix];if(f==1||f==2&&s>=bt||f==3&&s<=a)return s}}
    if(!nul&&!chk&&d>=3&&ply>1&&evalu()>=bt){let big=0;for(let s=0;s<128;s++)if(!(s&136)){const p=b[s];if(p&&(p&8)==turn&&(p&7)>1&&(p&7)<6)big++}
      if(big>1){const e=ep;ep=-1;turn^=8;let s;try{s=-ab(d-3,-bt,1-bt,ply+1,1)}finally{turn^=8;ep=e}if(s>=bt&&s<M-500)return s}}
    let best=-M*2,bm=0,n=0;const a0=a;
    for(const m of order(gen(),h,ply)){const quiet=!b[TO(m)]&&!PR(m);if(!make(m)){unmake();continue}n++;let s;
      try{if(n>4&&d>=3&&quiet&&!chk&&!inCheck()){s=-ab(d-2,-a-1,-a,ply+1);if(s>a)s=-ab(d-1,-bt,-a,ply+1)}else s=-ab(d-1,-bt,-a,ply+1)}finally{unmake()}
      if(s>best){best=s;bm=m;pvs[ply]=[m].concat(pvs[ply+1]||[])}
      if(s>a)a=s;if(a>=bt){if(quiet){kil[ply]=m;hist[F(m)*128+TO(m)]+=d*d}break}}
    if(!n)return chk?ply-M:0;
    let s=best;if(s>M-500)s+=ply;else if(s<500-M)s-=ply;tk[ix]=k1;td[ix]=d;ts[ix]=s;tm[ix]=bm;tf[ix]=best>=bt?2:best>a0?1:3;
    return best}
  function analyse(f,ms,maxD,seen){
    load(f);tf.fill(0);hist.fill(0);kil=[];const root=legal().map(m=>({m,s:0,pv:[]}));let done=root,depth=0;stop=now()+ms;const t0=now();
    for(const r of root){make(r.m);r.k=fen().split(' ').slice(0,4).join(' ');unmake()}
    const base=st.length;
    try{for(let d=1;d<=maxD&&root.length;d++){
      if(d<=2)stop=now()+4000;else stop=t0+ms;const cur=[];let best=-M*2;
      for(const r of done){make(r.m);pvs[1]=[];let s;try{s=-ab(d-1,-M*2,-(best-400),1)}finally{unmake()}
        const n=(seen||{})[r.k]|0;if(n>1)s=0;else if(n&&s<M-500)s-=70;if(s>best)best=s;cur.push({m:r.m,k:r.k,s,pv:(pvs[1]||[]).slice(0,5)})}
      cur.sort((x,y)=>y.s-x.s);done=cur;depth=d;if(best>M-500&&d>M-best+1)break;if(now()-t0>ms*.6)break}
    }catch(e){if(e!==TO_)throw e;while(st.length>base)unmake();}
    return{depth,list:done.map(r=>({u:uci(r.m),s:r.s,pv:r.pv.map(uci)}))}}
  const uci=m=>nm(F(m))+nm(TO(m))+(PR(m)?'.pnbrq'[PR(m)]:'');
  const find=u=>legal().find(m=>uci(m)==u);
  // —— 教练用的静态分析 ——
  function gain(t){ // 当前行棋方在 t 格吃子的净收益（分）
    const c=b[t];if(!c)return 0;const ms=legal().filter(m=>TO(m)==t&&(PR(m)==0||PR(m)==Q)).sort((x,y)=>(b[F(x)]&7)%6-(b[F(y)]&7)%6||(b[F(x)]&7)-(b[F(y)]&7));
    if(!ms.length)return 0;ms.sort((x,y)=>rk(b[F(x)])-rk(b[F(y)]));const m=ms[0];make(m);const v=PT[c&7]-gain(t);unmake();return Math.max(0,v)}
  const rk=p=>(p&7)==K?99:PT[p&7];
  function swing(m){const c=st.length,v=PT[b[TO(m)]&7]+(FL(m)==1?1:0)+(PR(m)?PT[PR(m)]-1:0);make(m);const g=gain(TO(m));unmake();return v-g}
  function as(side,fn){const t=turn,e=ep;if(t!=side){turn=side;ep=-1}try{return fn()}finally{turn=t;ep=e}}
  // side 一方哪些子会被对方占便宜地吃掉
  function hang(side){return as(side^8,()=>{const r=[];for(let s=0;s<128;s++)if(!(s&136)&&b[s]&&(b[s]&8)==side&&(b[s]&7)!=K){const v=gain(s);if(v>0)r.push({s,v,p:b[s]})}return r.sort((x,y)=>y.v-x.v)})}
  function mate1(side){return as(side,()=>{if(attacked(ks[(side^8)>>3],side))return 0;for(const m of legal()){make(m);const x=inCheck()&&!legal().length;unmake();if(x)return m}return 0})}
  function san(m){const p=b[F(m)]&7,t=nm(TO(m)),c=b[TO(m)]||FL(m)==1;let s;if(FL(m)==2)s=TO(m)>F(m)?'O-O':'O-O-O';
    else if(p==P)s=(c?nm(F(m))[0]+'x':'')+t+(PR(m)?'='+'.PNBRQ'[PR(m)]:'');
    else{const o=legal().filter(x=>TO(x)==TO(m)&&x!=m&&b[F(x)]==b[F(m)]),f=nm(F(m));let d='';if(o.length)d=!o.some(x=>(F(x)&15)==(F(m)&15))?f[0]:!o.some(x=>F(x)>>4==F(m)>>4)?f[1]:f;s='.PNBRQK'[p]+d+(c?'x':'')+t}
    make(m);if(inCheck())s+=legal().length?'+':'#';unmake();return s}
  return{load,fen,legal,gen,make,unmake,inCheck,attacked,reach,count,analyse,uci,find,gain,swing,as,hang,mate1,san,thin,evalu,sq,nm,F,TO,PR,FL,b,PT,M,
    get turn(){return turn},get full(){return full},get half(){return half},get cast(){return cast},king:c=>ks[c>>3]}
}

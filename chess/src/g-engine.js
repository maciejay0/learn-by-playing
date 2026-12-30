function GEngine(){ // 五子棋：15×15，1 黑先行，2 白；不设禁手，五个或更多相连即胜
  const W=23,N=15,M=100000,D=[1,23,24,22],b=new Uint8Array(W*W).fill(3),ALL=[];
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const s=(y+4)*W+x+4;b[s]=0;ALL.push(s)}
  const X=s=>s%W-4,Y=s=>(s/W|0)-4,nm=s=>String.fromCharCode(65+X(s))+(Y(s)+1),sq=t=>(+t.slice(1)+3)*W+t.charCodeAt(0)-61;
  // 棋形等级（在中心落子后，这条线变成什么）：1 眠二 2 活二 3 眠三 4 活三 5 冲四 6 活四 7 连五
  const P3=[1,3,9,27,81,243,729,2187],memo=new Int8Array(6561).fill(-1);
  const code=w=>{let i=0;for(let k=0,j=0;k<9;k++)if(k!=4)i+=w[k]*P3[j++];return i};
  const five=w=>{let n=1;for(let k=5;k<9&&w[k]==1;k++)n++;for(let k=3;k>=0&&w[k]==1;k--)n++;return n>4};
  function lvl(w){const i=code(w);if(memo[i]>=0)return memo[i];let r=0;if(five(w))r=7;else{let n=0,m=0;for(let k=0;k<9;k++)if(!w[k]){w[k]=1;if(five(w))n++;w[k]=0}
      if(n)r=n>1?6:5;else{for(let k=0;k<9;k++)if(!w[k]){w[k]=1;const q=lvl(w);w[k]=0;m=Math.max(m,q==6?4:q==5?3:q==4?2:q==3?1:0)}r=m}}return memo[i]=r}
  const buf=new Uint8Array(9);for(let i=0;i<6561;i++){let v=i;for(let k=0;k<9;k++){if(k==4){buf[k]=1;continue}buf[k]=v%3;v=v/3|0}lvl(buf)}
  const Q=W*W,DV=[0,1,6,14,50,70,400,900],CV=[0,8,60,90,420,460,7000,20000,60000,900000],tot=[0,0,0],cn=new Int32Array(30);let turn=1,n=0,st=[],lo=0,hi=0;
  let seed=24681357;const rnd=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed|0},Z=[0,1].map(()=>new Int32Array(Q*3).map(rnd));
  // 每个点、每个方向、每一方都存着这条线的三进制编码，落子时只加减，不重算
  const pat=new Int16Array(Q*12),sh=new Uint8Array(Q*12),kc=new Uint8Array(Q*3),vc=new Int32Array(Q*3),nb=new Uint8Array(Q);
  const OF=[],OD=[],OP=[];for(let d=0;d<4;d++)for(let k=-4;k<5;k++)if(k){OF.push(k*D[d]);OD.push(d);OP.push(P3[-k<0?4-k:3-k])}
  const shape=(s,d,c)=>memo[pat[(c*Q+s)*4+d]];
  // 落子点等级：9 连五 8 活四或双四 7 四三 6 双三 5 冲四 4 活三 3 眠三 2 活二 1 眠二
  const cls=(s,c)=>kc[c*Q+s],val=(s,c)=>vc[c*Q+s];
  function grade(i,c){const j=i*4;let f=0,t=0,m=0,w=0,k=-1;for(let d=0;d<4;d++){const v=sh[j+d];w+=DV[v]>>1;if(v==7)k=9;else if(v==6)m=8;else if(v==5)f++;else if(v==4)t++;else if(v>m&&m<8)m=v}
    if(k<0)k=m==8||f>1?8:f&&t?7:t>1?6:f?5:t?4:m;vc[i]=CV[k]+w;const o=kc[i];if(o!=k){cn[c*10+o]--;cn[c*10+k]++;kc[i]=k}}
  function fix(s,c){const i=c*Q+s,j=i*4,e=!b[s];let ch=0;for(let d=0;d<4;d++){const v=e?memo[pat[j+d]]:0,a=sh[j+d];if(v!=a){tot[c]+=DV[v]-DV[a];sh[j+d]=v;ch=1}}if(ch)grade(i,c)}
  for(const s of ALL)for(let c=1;c<3;c++)for(let d=0;d<4;d++){let v=0;for(let k=-4,j=0;k<5;k++){if(!k)continue;if(b[s+k*D[d]])v+=2*P3[j];j++}pat[(c*Q+s)*4+d]=v}
  for(const s of ALL){vc[Q+s]=vc[2*Q+s]=CV[0];fix(s,1);fix(s,2)}
  function add(s,c,g){for(let q=0;q<32;q++){const t=s+OF[q];if(b[t]==3)continue;const d=OD[q],w=g*OP[q],z=OF[q]/D[d];if(z<3&&z>-3)nb[t]+=g;
    for(let e=1;e<3;e++){const i=e*Q+t,j=i*4+d,x=pat[j]+=e==c?w:2*w;if(!b[t]){const v=memo[x],a=sh[j];if(v!=a){tot[e]+=DV[v]-DV[a];sh[j]=v;grade(i,e)}}}}}
  function put(s,c){const o=b[s];if(o){lo^=Z[0][o*Q+s];hi^=Z[1][o*Q+s];b[s]=0;add(s,o,-1)}b[s]=c;if(c){lo^=Z[0][c*Q+s];hi^=Z[1][c*Q+s];add(s,c,1)}fix(s,1);fix(s,2)}
  function make(s){put(s,turn);st.push(s);turn=3-turn;n++}
  function unmake(){const s=st.pop();put(s,0);turn=3-turn;n--}
  function set(moves){while(st.length)unmake();for(const s of ALL)if(b[s])put(s,0);turn=1;n=0;for(const u of moves)make(sq(u))}
  function stones(bk,wh){set([]);for(const u of bk)put(sq(u),1);for(const u of wh)put(sq(u),2);n=bk.length+wh.length;turn=1}
  const near=s=>nb[s]>0;
  const mid=s=>7-Math.max(Math.abs(X(s)-7),Math.abs(Y(s)-7));
  const won=s=>{const c=b[s];for(let d=0;d<4;d++)if(shape(s,d,c)==7)return true;return false};
  function winLine(s){const c=b[s];for(let d=0;d<4;d++){const r=[s];for(const g of[1,-1])for(let t=s+g*D[d];b[t]==c;t+=g*D[d])r.push(t);if(r.length>4)return r}return[]}
  const spots=(c,k)=>ALL.filter(s=>!b[s]&&cls(s,c)>=k);
  let nodes=0,stop=0,pvs=[],kn=0;const OUT={},now=()=>Date.now(),TN=1<<17,tk=new Int32Array(TN),td=new Int8Array(TN),ts=new Int32Array(TN),tf=new Int8Array(TN),tm=new Int32Array(TN);
  // 连续冲四取胜（VCF），返回着法序列或 null
  function vcf(d){if(++kn>1500)return null;const c=turn,o=3-c;let must=0,L=[];
    for(const s of ALL){if(b[s])continue;const k=cls(s,c);if(k==9)return[s];if(cls(s,o)==9){if(must)must=-1;else must=s}if(k==5||k==7||k==8)L.push([k,s])}
    if(d<=0||must==-1)return null;if(must)L=L.filter(x=>x[1]==must);L.sort((a,z)=>z[0]-a[0]);
    for(const[,s]of L){make(s);let r=null;const f=[];for(let e=0;e<4;e++)for(let k=-4;k<5;k++){const t=s+k*D[e];if(!b[t]&&cls(t,c)==9&&!f.includes(t))f.push(t)}
      if(f.length&&!ALLfive(o)){if(f.length>1)r=[s,f[0],f[1]];else{make(f[0]);const q=vcf(d-1);unmake();if(q)r=[s,f[0]].concat(q)}}unmake();if(r)return r}return null}
  const ALLfive=c=>{if(cn[c*10+9])for(const s of ALL)if(!b[s]&&cls(s,c)==9)return s;return 0};
  function gen(K){const c=turn,o=3-c,L=[];let my5=0,op5=0,op5b=0,my4=0,op4=0,m7=0,m6=0,o5=0,o7=0;
    for(const s of ALL){if(b[s])continue;const a=cls(s,c),z=cls(s,o);if(a==9)my5=s;if(z==9){if(op5)op5b=s;else op5=s}if(a==8)my4=s;if(z==8)op4=1;if(a==7)m7=1;else if(a==6)m6=1;if(z==7||z==6)o7=1;if(z==5||z==7)o5=1;if(a||z||near(s))L.push([val(s,c)*1.1+val(s,o)+mid(s),s,a,z])}
    if(my5)return{w:1,m:[my5]};if(op5)return{l:op5b?1:0,m:op5b?[op5,op5b]:[op5]};if(my4)return{w:3,m:[my4]};
    const e=op4?(m7?700:-500):m7?1800:m6?(o5?400:900):o7?-250:0;let q=L;if(op4)q=L.filter(x=>x[3]>=3||x[2]==5||x[2]==7);q.sort((x,y)=>y[0]-x[0]);return{e,m:q.slice(0,K).map(x=>x[1])}}
  function ab(d,a,z,ply){if(!(++nodes&63)&&now()>stop)throw OUT;pvs[ply]=[];if(n>=225)return 0;const g=gen(d>3?9:11);
    if(g.w){pvs[ply]=[g.m[0]];return M-ply-g.w+1}if(g.l){pvs[ply]=[g.m[0]];return ply+2-M}
    if(g.m.length==1&&d<1&&ply<20)d=1;
    if(d<=0)return tot[turn]-tot[3-turn]+90+(g.e||0);
    const k0=lo^(turn==1?0x5bd1e995:0),ix=k0&(TN-1);let h=0;if(tk[ix]==hi&&tf[ix]){h=tm[ix];if(td[ix]>=d&&ply>1&&Math.abs(ts[ix])<M-500){const s=ts[ix],f=tf[ix];if(f==1||f==2&&s>=z||f==3&&s<=a)return s}}
    let best=-M*2,bm=0;const a0=a;if(h&&g.m.includes(h))g.m=[h,...g.m.filter(x=>x!=h)];
    for(const s of g.m){make(s);let v;try{v=-ab(d-1,-z,-a,ply+1)}finally{unmake()}if(v>best){best=v;bm=s;pvs[ply]=[s].concat(pvs[ply+1]||[])}if(v>a)a=v;if(a>=z)break}
    tk[ix]=hi;td[ix]=d;ts[ix]=best;tm[ix]=bm;tf[ix]=best>=z?2:best>a0?1:3;return best}
  function analyse(moves,ms,maxD,only){set(moves);tf.fill(0);const t0=now(),base=st.length;if(!n&&!only)return{depth:1,ev:90,list:[{u:'H8',s:90,pv:['H9']}]};
    kn=0;const win=vcf(10);let root=ALL.filter(s=>!b[s]&&(near(s)||cls(s,1)>2||cls(s,2)>2));if(only)root=[sq(only)];
    root=root.map(s=>({m:s,o:val(s,turn)*1.1+val(s,3-turn)+mid(s),s:0,pv:[]})).sort((x,y)=>y.o-x.o).slice(0,28);if(win&&!only&&!root.some(r=>r.m==win[0]))root.push({m:win[0],s:0,pv:[]});
    for(const r of root){if(win&&win[0]==r.m){r.f=M-win.length;r.pv=win.slice(1);continue}
      make(r.m);if(won(r.m))r.f=M-1;else{kn=0;const q=vcf(8);if(q){r.f=q.length+1-M;r.pv=q}}unmake()}
    if(n==1&&!only){const o=st[0];return{depth:1,ev:-60,list:[24,22,1,23,-24,-22,-1,-23].map(d=>o+d).filter(s=>!b[s]).sort((x,y)=>mid(y)-mid(x)).map((s,i)=>({u:nm(s),s:-60-i,pv:[]}))}}
    let ev=0,done=root.map(r=>({...r,s:r.f??r.o/50})),depth=0;
    try{for(let d=1;d<=maxD;d++){stop=d<3?now()+2500:t0+ms;const cur=[];let best=-M*2;
      for(const r of done){let s=r.f,pv=r.pv;if(s==null){make(r.m);pvs[1]=[];try{s=-ab(d-1,-M*2,-(best-500),1)}finally{unmake()}pv=(pvs[1]||[]).slice()}if(s>best)best=s;cur.push({...r,s,pv})}
      cur.sort((x,y)=>y.s-x.s||(y.o-x.o));ev=Math.abs(best)>M-500||d<2?best:(done[0].s+best)/2;done=cur;depth=d;if(best>M-500&&d>1||now()-t0>ms*.55)break}
    }catch(e){if(e!==OUT)throw e;while(st.length>base)unmake()}
    return{depth,ev:ev|0,list:done.map(r=>({u:nm(r.m),s:r.s|0,pv:r.pv.slice(0,6).map(nm)}))}}
  /* ---------- 「非常难」：连续冲四加活三的杀棋搜索（VCT），再加更深的搜索 ---------- */
  let vn=0,vmax=0,seen=new Map();const key=()=>(lo>>>0)*2097152+(hi>>>0&2097151);
  const has=(c,k)=>cn[c*10+k]>0,first=(c,k)=>{if(cn[c*10+k])for(const s of ALL)if(kc[c*Q+s]==k)return s;return 0},all=(c,k)=>{const r=[];if(cn[c*10+k])for(const s of ALL)if(kc[c*Q+s]==k)r.push(s);return r};
  function around(s){const r=[s];for(let d=0;d<4;d++)for(const g of[1,-1])for(let k=1;k<5;k++){const t=s+g*k*D[d];if(b[t]==3)break;if(!b[t])r.push(t)}return r}
  // 轮到进攻方：能靠连续的四和活三赢就返回着法序列
  function vct(d){if(++vn>vmax||!(vn&63)&&now()>stop)throw OUT;const c=turn,o=3-c;if(has(c,9))return[first(c,9)];
    const f=all(o,9);if(f.length>1)return null;if(!f.length&&has(c,8))return[first(c,8)];if(d<=0)return null;
    const k=key(),h=seen.get(k);if(h!==undefined){if(typeof h!='number')return h;if(h>=d)return null}
    let L;if(f.length)L=cls(f[0],c)>3?f:[];else{L=[...all(c,7)];if(!has(o,8))L.push(...all(c,6));L.push(...all(c,5));if(!has(o,8))L.push(...all(c,4).sort((x,y)=>val(y,c)-val(x,c)))}
    for(const s of L){make(s);let r;try{r=hold(d-1)}finally{unmake()}if(r){r=[s,...r];seen.set(k,r);return r}}
    seen.set(k,d);return null}
  // 轮到防守方：所有挡法都输才算赢
  function hold(d){const o=turn,c=3-o;if(has(o,9))return null;const f=all(c,9);if(f.length>1)return[f[0],f[1]];
    let R;if(f.length)R=f;else{const t=all(c,8);if(!t.length)return null;let q=around(t[0]);for(let i=1;i<t.length;i++){const z=new Set(around(t[i]));q=q.filter(x=>z.has(x))}
      const four=[8,7,5].flatMap(k=>all(o,k));R=[...new Set([...four,...q.sort((x,y)=>val(y,c)+val(y,o)-val(x,c)-val(x,o))])]}
    let pv=[];for(const s of R){make(s);let r;try{r=vct(d-1)}finally{unmake()}if(!r)return null;if(r.length+1>pv.length)pv=[s,...r]}
    return pv.length?pv:null}
  function hunt(maxD,nodesMax,until){const base=st.length,keep=stop;stop=until;vmax=nodesMax;vn=0;seen=new Map();let r=null;try{for(let d=2;d<=maxD&&!r;d+=2){const v0=vn;r=vct(d);if(!r&&vn-v0<3)break}}catch(e){if(e!==OUT)throw e;while(st.length>base)unmake()}stop=keep;return r}
  const MB=[],SB=[],MD=new Int32Array(Q);for(const s of ALL)MD[s]=mid(s);for(let i=0;i<64;i++){MB.push(new Int32Array(24));SB.push(new Float64Array(24))}
  // 返回个数；着法写进 MB[ply]
  function gen2(ply,K,h){const c=turn,o=3-c,m=MB[ply],w=SB[ply],op4=cn[o*10+8]>0,cq=c*Q,oq=o*Q;let k=0;
    for(let i=0;i<225;i++){const s=ALL[i];if(b[s])continue;const a=kc[cq+s],z=kc[oq+s];if(!nb[s]&&a<2&&z<2)continue;if(op4&&z<3&&a!=5&&a!=7)continue;
      const v=s==h?1e9:vc[cq+s]*1.1+vc[oq+s]+MD[s];if(k==K&&v<=w[k-1])continue;let j=k<K?k++:k-1;while(j&&w[j-1]<v){w[j]=w[j-1];m[j]=m[j-1];j--}w[j]=v;m[j]=s}return k}
  function ab2(d,a,z,ply){if(!(++nodes&255)&&now()>stop)throw OUT;if(n>=225)return 0;const c=turn,o=3-c,C=c*10,O=o*10;
    if(cn[C+9])return M-ply;let one=0;if(cn[O+9]){if(cn[O+9]>1)return ply+1-M;one=first(o,9);if(d<1&&ply<40)d=1}else if(cn[C+8])return M-ply-2;
    if(d<=0||ply>60){if(!one&&(cn[C+5]||cn[C+7])){kn=1380;const q=vcf(6);if(q)return M-ply-q.length}
      const o4=cn[O+8],m7=cn[C+7];return tot[c]-tot[o]+90+(one?0:o4?(m7?700:-500):m7?1800:cn[C+6]?(cn[O+5]||cn[O+7]?400:900):cn[O+7]||cn[O+6]?-250:0)}
    const ix=(lo^(c==1?0x5bd1e995:0))&(TN-1);let h=0;if(tk[ix]==hi&&tf[ix]){h=tm[ix];if(td[ix]>=d&&ply>1&&Math.abs(ts[ix])<M-500){const s=ts[ix],f=tf[ix];if(f==1||f==2&&s>=z||f==3&&s<=a)return s}}
    const L=MB[ply];let k=1;if(one)L[0]=one;else k=gen2(ply,d>5?10:d>2?13:16,h&&!b[h]?h:0);
    let best=-M*2,bm=0;const a0=a;
    for(let i=0;i<k;i++){const s=L[i];make(s);let v;try{if(!i)v=-ab2(d-1,-z,-a,ply+1);else{const red=d>2&&i>3?(i>8&&d>4?2:1):0;v=-ab2(d-1-red,-a-1,-a,ply+1);if(v>a&&(red||v<z))v=-ab2(d-1,-z,-a,ply+1)}}finally{unmake()}if(v>best){best=v;bm=s}if(v>a)a=v;if(a>=z)break}
    if(!k)return 0;tk[ix]=hi;td[ix]=d;ts[ix]=best;tm[ix]=bm;tf[ix]=best>=z?2:best>a0?1:3;return best}
  function hard(moves,ms){set(moves);const t0=now(),base=st.length,out=(s,v,depth,why)=>({depth,why,ev:v|0,list:[{u:nm(s),s:v|0,pv:[]}]});
    if(n<2){const r=analyse(moves,50,1),L=r.list.slice(0,n?3:1);return out(sq(L[Math.random()*L.length|0].u),0,1,'open')}
    const g=gen(1);if(g.w||g.l||g.m.length==1&&has(3-turn,9))return out(g.m[0],g.w?M-1:0,1,'must');
    kn=0;const w=vcf(16)||hunt(16,1e9,t0+ms*.25);if(w)return out(w[0],M-w.length,1,'win');
    const me=turn;let root=ALL.filter(s=>!b[s]&&(near(s)||cls(s,1)>2||cls(s,2)>2)).map(s=>({m:s,o:val(s,me)*1.1+val(s,3-me)+mid(s),s:0})).sort((x,y)=>y.o-x.o).slice(0,has(3-me,8)?40:24);
    // 先去掉会被对方连续进攻杀掉的点
    const t1=t0+ms*.55;for(const[i,r]of root.entries()){make(r.m);const q=hunt(12,1e9,Math.min(t1,now()+ms*(i<8?.05:.02)));unmake();if(q)r.f=q.length+1-M}
    let ok=root.filter(r=>r.f==null);if(!ok.length){root.sort((x,y)=>y.f-x.f||y.o-x.o);return out(root[0].m,root[0].f,1,'lost')}
    tf.fill(0);nodes=0;let depth=0,best=ok[0],bv=0;stop=t0+ms;
    try{for(let d=2;d<=20;d++){const cur=[];let a=-M*2;for(const r of ok){make(r.m);let s;try{if(!cur.length)s=-ab2(d-1,-M*2,-a,1);else{s=-ab2(d-1,-a-1,-a,1);if(s>a)s=-ab2(d-1,-M*2,-a,1)}}finally{unmake()}if(s>a){a=s;best=r;bv=s}cur.push({...r,s})}
      ok=cur.sort((x,y)=>y.s-x.s||y.o-x.o);best=ok[0];bv=best.s;depth=d;if(Math.abs(bv)>M-500||now()-t0>ms*.75)break}}catch(e){if(e!==OUT)throw e;while(st.length>base)unmake()}
    return out(best.m,bv,depth,'search')}
  // 快速走法：简单和一般两档用
  function quick(moves,L){set(moves);if(!n)return'H8';const c=turn,o=3-c,R=Math.random,miss5=L==1&&R()<.06,r2=L==1?(R()<.35?0:.25+R()*.6):.9,r1=L==1&&R()<.5?.02:1,no=L==1?500:40;
    return nm(ALL.filter(s=>!b[s]&&near(s)).map(s=>{const z=cls(s,o),v=z==9?(miss5?0:9e5):val(s,o)*(z>4?r2:Math.max(r2,.3));const a=cls(s,c);return[(a==9?2e6:val(s,c)*(a>4?r1:1))+v+mid(s)*6+R()*no,s]}).sort((x,y)=>y[0]-x[0])[0][1])}
  // 盘面上已有的棋形数量
  function census(c){const r=[0,0,0,0,0,0,0,0];for(let d=0;d<4;d++)for(const s of ALL)if(b[s]==c)r[shape(s,d,c)]++;return{four:Math.ceil((r[5]+r[6])/4),three:Math.ceil(r[4]/3),s3:Math.ceil(r[3]/3),two:Math.ceil(r[2]/2)}}
  const lines=(s,c)=>[0,1,2,3].map(d=>b[s]==c||!b[s]?shape(s,d,c):0);
  return{set,stones,make,unmake,analyse,hard,hunt,quick,cls,lines,spots,census,won,winLine,vcf:d=>{kn=0;return vcf(d)},val,nm,sq,X,Y,b,ALL,M,get turn(){return turn},get n(){return n},five:ALLfive,setTurn(t){turn=t}}
}

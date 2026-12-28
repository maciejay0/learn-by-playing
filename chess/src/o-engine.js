function OEngine(){ // 黑白棋 8×8，1 黑先行，2 白；格名 a1 在左上角
  const W=10,D=[-11,-10,-9,-1,1,9,10,11],b=new Uint8Array(100).fill(3),ALL=[];for(let y=1;y<9;y++)for(let x=1;x<9;x++)ALL.push(y*W+x);
  const nm=s=>s?String.fromCharCode(96+s%W)+(s/W|0):'pass',sq=t=>t=='pass'?0:(+t[1])*W+t.charCodeAt(0)-96;
  const cor=[11,18,81,88],XS={22:11,27:18,72:81,77:88},CS={12:11,21:11,17:18,28:18,71:81,82:81,78:88,87:88};
  const PV=new Int16Array(100);const row=[[100,-22,9,5],[-22,-42,-4,-3],[9,-4,2,1],[5,-3,1,1]];for(const s of ALL){let x=s%W-1,y=(s/W|0)-1;x=Math.min(x,7-x);y=Math.min(y,7-y);PV[s]=row[y][x]}
  let turn=1,st=[],n=4;
  function reset(){for(const s of ALL)b[s]=0;b[44]=b[55]=2;b[45]=b[54]=1;turn=1;st=[];n=4}
  function flips(s,c){if(b[s])return null;let r=null;const o=3-c;for(const d of D){let t=s+d;if(b[t]!=o)continue;while(b[t]==o)t+=d;if(b[t]==c){r=r||[];for(let q=s+d;q!=t;q+=d)r.push(q)}}return r}
  const can=(s,c)=>{if(b[s])return false;const o=3-c;for(const d of D){let t=s+d;if(b[t]!=o)continue;while(b[t]==o)t+=d;if(b[t]==c)return true}return false};
  const legal=(c=turn)=>ALL.filter(s=>can(s,c));
  function make(s){if(!s){st.push([0]);turn=3-turn;return}const f=flips(s,turn);b[s]=turn;for(const q of f)b[q]=turn;st.push([s,f]);n++;turn=3-turn}
  function unmake(){const[s,f]=st.pop();turn=3-turn;if(!s)return;b[s]=0;for(const q of f)b[q]=3-turn;n--}
  function set(mv){reset();for(const u of mv)make(sq(u))}
  function board(r,t=1){reset();r=r.replace(/\s/g,'');n=0;ALL.forEach((s,i)=>{b[s]={x:1,o:2}[r[i]]||0;if(b[s])n++});turn=t}
  const count=()=>{let k=[0,0,0];for(const s of ALL)k[b[s]]++;return k};
  // 稳定子（近似）：从己方角出发沿边和内侧推进
  function stable(c){const m=new Uint8Array(100);for(const k of cor){if(b[k]!=c)continue;const dx=k%W==1?1:-1,dy=k<20?W:-W;let lim=8;for(let y=0;y<8&&lim>0;y++){let i=0;while(i<lim&&b[k+y*dy+i*dx]==c){m[k+y*dy+i*dx]=1;i++}lim=i<lim?i-(y?1:0):lim;if(y==0)lim=i}}let r=0;for(const s of ALL)r+=m[s];m.n=r;return m}
  const front=c=>{let r=0;for(const s of ALL)if(b[s]==c)for(const d of D)if(!b[s+d]){r++;break}return r};
  let nodes=0,stop=0,pvs=[];const OUT={},now=()=>Date.now(),M=100000;
  function evalu(){const c=turn,o=3-c;let p=0,m=0,z=0,k=0;for(const s of ALL){const v=b[s];if(!v){if(can(s,c))m++;if(can(s,o))z++}else{let w=PV[s];if(w<0){const q=XS[s]||CS[s];if(q&&b[q]==v)w=12}p+=v==c?w:-w;k+=v==c?1:-1}}
    const f=front(o)-front(c),late=n>44;return p*3+(m-z)*14+(m+z?((m-z)/(m+z+2))*60|0:0)+f*4+(stable(c).n-stable(o).n)*18+(late?k*(n-44):-k)}
  function order(l){return l.map(s=>[PV[s]*3-flips(s,turn).length,s]).sort((x,y)=>y[0]-x[0]).map(x=>x[1])}
  function ab(d,a,z,ply,ps){if(!(++nodes&255)&&now()>stop)throw OUT;pvs[ply]=[];const l=legal();
    if(!l.length){if(ps||!legal(3-turn).length){const k=count();const v=k[turn]-k[3-turn];return v*100+Math.sign(v)*20000}make(0);let v;try{v=-ab(d,-z,-a,ply+1,1)}finally{unmake()}pvs[ply]=[0].concat(pvs[ply+1]||[]);return v}
    if(d<=0)return evalu();let best=-M;for(const s of d>1?order(l):l){make(s);let v;try{v=-ab(d-1,-z,-a,ply+1)}finally{unmake()}if(v>best){best=v;pvs[ply]=[s].concat(pvs[ply+1]||[])}if(v>a)a=v;if(a>=z)break}return best}
  function analyse(mv,ms,maxD){set(mv);const t0=now(),base=st.length,emp=64-n;let done=order(legal()).map(s=>({s,v:0,pv:[]})),depth=0,ev=0,exact=false;
    const ds=[];for(let d=1;d<=Math.min(maxD,emp);d++)ds.push(d);if(maxD>9&&emp<=11&&emp>4)ds.splice(3,ds.length,emp);
    try{for(const d of ds){stop=d<3?now()+3000:t0+(d==emp?ms*2.5:ms);const cur=[];let best=-M;for(const r of done){make(r.s);pvs[1]=[];let v;try{v=-ab(d-1,-M,-(best-(d==emp?1300:260)),1)}finally{unmake()}if(v>best)best=v;cur.push({s:r.s,v,pv:(pvs[1]||[]).slice(0,5)})}
      cur.sort((x,y)=>y.v-x.v);ev=done[0]&&depth&&Math.abs(best)<20000?(done[0].v+best)/2:best;done=cur;depth=d;if(d==emp)exact=true;if(now()-t0>ms*.5&&d!=emp)break}
    }catch(e){if(e!==OUT)throw e;while(st.length>base)unmake()}
    const w=v=>Math.abs(v)>=20000?(v>0?.97+Math.min(.03,(v-20000)/200000):.03-Math.min(.03,(-v-20000)/200000)):Math.abs(v)==0&&exact?.5:1/(1+Math.pow(10,-v/520));
    return{depth,exact,ev:w(ev),raw:ev|0,list:done.map(r=>({u:nm(r.s),v:r.v,w:w(r.v),pv:r.pv.map(nm)}))}}
  function job(d){if(d.t=='an')return analyse(d.mv,d.ms||800,40);const a=analyse(d.mv,300,[0,1,3,30][d.L]);if(d.L>2)return analyse(d.mv,900,40).list[0].u;const no=d.L==1?330:60;return a.list.map(x=>[x.v+(Math.random()+Math.random()-1)*no,x.u]).sort((x,y)=>y[0]-x[0])[0][1]}
  return{set,board,make,unmake,legal,flips,count,stable,front,job,analyse,nm,sq,b,ALL,cor,XS,CS,get turn(){return turn},get n(){return n},over:()=>!legal(1).length&&!legal(2).length}
}

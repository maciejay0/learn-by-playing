/* 三维脸：读 face-data.js，按动作单元变形。Face.set({12:.8,'14L':1}) 设目标，Face.now 是当前值 */
self.Face=(()=>{
// 动作单元 → 模型里的表情形状。每个 AU 分左右
const M={1:['browInnerUp',1],2:['browOuterUp',1],4:['browDown',1.15],5:['eyeWide',1.1],6:['cheekSquint',1.1],7:['eyeSquint',1],9:['noseSneer',1.1],10:['mouthUpperUp',.9],12:['mouthSmile',1],14:['mouthDimple',1],15:['mouthFrown',1.15],16:['mouthLowerDown',.9],20:['mouthStretch',1.05],24:['mouthPress',1.1],43:['eyeBlink',1]};
const MID={17:[['mouthShrugLower',1],['mouthShrugUpper',.45]],18:[['mouthPucker',1]],22:[['mouthFunnel',1]],27:[['jawOpen',1.05]],28:[['mouthRollLower',1],['mouthRollUpper',.9]],25:[['mouthLowerDown_L',.35],['mouthLowerDown_R',.35],['mouthUpperUp_L',.22],['mouthUpperUp_R',.22]],26:[['jawOpen',.55]]};
let cv,rd,sc,cam,geo,base,pos,col,nor,D,SH={},want={},now={},tint=true,rot=[0,0],roll=0,drag=null,raf=0,last=0,anim=null,skinN,dirty=true,root;
const keys=o=>{const r={};for(const k in o){const n=parseInt(k),v=Math.max(0,Math.min(1,o[k]));if(MID[n])r[n]=v;else if(/[LR]$/.test(k))r[k]=v;else{r[n+'L']=v;r[n+'R']=v}}return r};
function load(){const s=atob(self.FACE_DATA),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);self.FACE_DATA='';const hl=new DataView(b.buffer).getUint32(0,true);D=JSON.parse(new TextDecoder().decode(b.subarray(4,4+hl)));const o=4+hl;base=Float32Array.from(new Int16Array(b.buffer,o,D.nv*3),v=>v*D.scale);const idx=new Uint16Array(b.buffer,o+D.idx,D.ni);for(const n in D.shapes){const[a,k,c]=D.shapes[n];SH[n]=[new Uint16Array(b.buffer,o+a,k),Float32Array.from(new Int16Array(b.buffer,o+c,k*3),v=>v*D.scale)]}return idx}
function init(c){cv=c;const idx=load();rd=new THREE.WebGLRenderer({canvas:c,antialias:true,alpha:true});rd.outputEncoding=THREE.sRGBEncoding;sc=new THREE.Scene();cam=new THREE.PerspectiveCamera(24,1,1,300);
  geo=new THREE.BufferGeometry();pos=new Float32Array(base);col=new Float32Array(D.nv*3).fill(1);geo.setAttribute('position',new THREE.BufferAttribute(pos,3).setUsage(THREE.DynamicDrawUsage));geo.setAttribute('color',new THREE.BufferAttribute(col,3).setUsage(THREE.DynamicDrawUsage));geo.setIndex(new THREE.BufferAttribute(idx,1));geo.computeVertexNormals();
  const mt=(c,r,o)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:0,...o});const ms={skin:mt('#e3bfa6',.68,{vertexColors:true}),sock:mt('#7d2f33',.8,{side:2}),gum:mt('#c4646a',.5),teeth:mt('#fbf7ec',.35),sclera:mt('#e9e5e1',.4),iris:mt('#4a3426',.2),lash:mt('#2a2024',.9,{side:2,transparent:true,opacity:.16,depthWrite:false})};
  const arr=[];Object.keys(D.groups).forEach((g,i)=>{geo.addGroup(D.groups[g][0],D.groups[g][1],i);arr.push(ms[g])});root=new THREE.Group();const me=new THREE.Mesh(geo,arr);root.add(me);
  // 瞳孔：虹膜中间盖一片黑
  for(const x of[-1,1]){const ir=iris(x),z=front(ir[0],ir[1]),disc=(r,c,dx,dy,dz)=>{const m=new THREE.Mesh(new THREE.CircleGeometry(r,28),new THREE.MeshBasicMaterial({color:c}));m.position.set(ir[0]+dx,ir[1]+dy,z+dz);root.add(m)};disc(.62,'#3a2519',0,0,.01);disc(.54,'#6b4530',0,0,.02);disc(.27,'#0d0a0a',0,0,.03);disc(.11,'#fff',.2,.22,.04)}
  // 眉毛：沿着额头表面取一条带子，跟着皮肤动
  brows(idx);sc.add(root);
  sc.add(new THREE.HemisphereLight('#fff','#8d6f6c',.55));const k=new THREE.DirectionalLight('#fff1e0',.62);k.position.set(-22,30,40);sc.add(k);const r=new THREE.DirectionalLight('#cfd8ff',.25);r.position.set(40,5,10);sc.add(r);
  const ro=new ResizeObserver(size);ro.observe(c.parentElement);size();
  c.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY,...rot];c.setPointerCapture(e.pointerId)});c.addEventListener('pointermove',e=>{if(!drag)return;rot=[Math.max(-1.3,Math.min(1.3,drag[2]+(e.clientX-drag[0])*.008)),Math.max(-.5,Math.min(.6,drag[3]+(e.clientY-drag[1])*.006))];wake()});for(const n of['pointerup','pointercancel'])c.addEventListener(n,()=>{drag=null});
  apply();wake()}
function iris(s){let b=null;const[a,n]=D.groups.iris,ix=geo.index.array;for(let i=a;i<a+n;i++){const v=ix[i]*3;if(Math.sign(base[v])!=s)continue;if(!b||base[v+2]>b[2])b=[base[v],base[v+1],base[v+2]]}let x=0,y=0,k=0;for(let i=a;i<a+n;i++){const v=ix[i]*3;if(Math.sign(base[v])==s){x+=base[v];y+=base[v+1];k++}}return[x/k,y/k,b[2]]}
const front=(x,y)=>{let z=-99;const[a,n]=D.groups.sclera,ix=geo.index.array;for(let i=a;i<a+n;i++){const v=ix[i]*3;if(Math.hypot(base[v]-x,base[v+1]-y)<.5)z=Math.max(z,base[v+2])}return z};
let br=[];
function brows(){const ir={L:iris(-1),R:iris(1)};const S=D.groups.skin[1];const seen=new Set(),ix=geo.index.array;for(let i=0;i<S;i++)seen.add(ix[i]);const V=[...seen].filter(i=>base[i*3+2]>4);
  for(const s of[-1,1]){const e=s<0?ir.L:ir.R,pts=[];for(let i=0;i<=14;i++){const u=i/14,x=e[0]+s*(-1.75+u*3.9),y=e[1]+1.85+Math.sin(Math.min(1,u*1.25)*Math.PI*.62)*.42-Math.max(0,u-.62)*1.35,w=(.12+.2*Math.min(1,u*5)+.05*Math.sin(u*3.1))*(1-Math.pow(u,3)*.8);pts.push([x,y+w,x,y-w])}
    const at=(x,y)=>{const c=V.map(i=>[(base[i*3]-x)**2+(base[i*3+1]-y)**2,i]).sort((a,b)=>a[0]-b[0]).slice(0,5);let W=0,o=[];for(const[d,i]of c){const w=1/(d+.004);W+=w;o.push([i,w])}return{x,y,n:o.map(([i,w])=>[i,w/W])}};
    const P=pts.flatMap(p=>[at(p[0],p[1]),at(p[2],p[3])]),g=new THREE.BufferGeometry(),a=new Float32Array(P.length*3),ii=[];for(let i=0;i<14;i++){const k=i*2;ii.push(k,k+1,k+2,k+1,k+3,k+2)}g.setAttribute('position',new THREE.BufferAttribute(a,3));g.setIndex(ii);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:'#4b3530',side:2,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6}));m.frustumCulled=false;root.add(m);br.push({P,a,g})}}
function size(){const p=cv.parentElement,w=p.clientWidth,h=p.clientHeight;if(!w||!h)return;rd.setPixelRatio(Math.min(2,devicePixelRatio||1));rd.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();const need=Math.max(1,.84/cam.aspect);cam.position.set(0,3.4,58*need);cam.lookAt(0,3.4,0);dirty=true;wake()}
const add=(n,v)=>{const s=SH[n];if(!s||!v)return;const[k,d]=s;for(let i=0;i<k.length;i++){const j=k[i]*3,q=i*3;pos[j]+=d[q]*v;pos[j+1]+=d[q+1]*v;pos[j+2]+=d[q+2]*v}};
function apply(){pos.set(base);for(const k in now){const v=now[k];if(!v)continue;const n=parseInt(k);if(MID[n]){for(const[s,w]of MID[n])add(s,v*w)}else add(M[n][0]+'_'+k.slice(-1),v*M[n][1])}
  // 张嘴时下巴会带着嘴唇分开；闭眼时抵消睁大
  if(tint){for(let i=0;i<D.nv;i++){const j=i*3,d=Math.hypot(pos[j]-base[j],pos[j+1]-base[j+1],pos[j+2]-base[j+2]),t=Math.min(1,Math.max(0,d-.04)*1.7);col[j]=1;col[j+1]=1-.5*t;col[j+2]=1-.62*t}}else col.fill(1);
  geo.attributes.position.needsUpdate=true;geo.attributes.color.needsUpdate=true;geo.computeVertexNormals();for(const b of br){b.P.forEach((p,i)=>{let x=p.x,y=p.y,z=0;for(const[k,w]of p.n){x+=(pos[k*3]-base[k*3])*w;y+=(pos[k*3+1]-base[k*3+1])*w;z+=pos[k*3+2]*w}b.a[i*3]=x;b.a[i*3+1]=y;b.a[i*3+2]=z+.1});b.g.attributes.position.needsUpdate=true}dirty=true}
function tick(t){raf=0;const dt=Math.min(.05,(t-last)/1000||.016);last=t;let mv=false;
  if(anim?.fn){const e=t-anim.t0,q=anim.fn(Math.min(e,anim.dur));now=keys(q.au);if(q.head){rot=[q.head[0]||0,q.head[1]||0];roll=q.head[2]||0}apply();mv=true;if(e>=anim.dur){const d=anim.done;anim=null;want={...now};d?.()}}
  else if(anim){const e=t-anim.t0;let u;if(e<anim.on)u=e/anim.on;else if(e<anim.on+anim.hold)u=1;else if(e<anim.on*2+anim.hold)u=1-(e-anim.on-anim.hold)/anim.on;else u=0;now={};for(const k in anim.to)now[k]=anim.to[k]*u;apply();mv=true;if(e>=anim.on*2+anim.hold){const d=anim.done;anim=null;now={};want={};apply();d?.()}}
  else{let ch=false;const kk=new Set([...Object.keys(now),...Object.keys(want)]);for(const k of kk){const a=now[k]||0,b=want[k]||0;if(a==b)continue;ch=true;const n=a+(b-a)*Math.min(1,dt*11);now[k]=Math.abs(n-b)<.004?b:n}if(ch){apply();mv=true}}
  if(!drag&&back){rot=[rot[0]*.88,rot[1]*.88];if(Math.abs(rot[0])+Math.abs(rot[1])<.002){rot=[0,0];back=false}mv=true}
  root.rotation.set(rot[1],rot[0],roll);rd.render(sc,cam);if(mv||drag)wake()}
let back=false;const wake=()=>{if(!raf)raf=requestAnimationFrame(tick)};
return{init,set(o,fast){anim=null;want=keys(o);if(fast){now={...want};apply()}wake()},
  // 一闪：hold 停留毫秒，on 出现和消失各用多少毫秒
  flash(o,on,hold,done){want={};now={};anim={to:keys(o),on,hold,t0:performance.now(),done};wake()},
  // 连续播放：fn(毫秒) 返回 {au, head}
  play(fn,dur,done){back=false;anim={fn,dur,done,t0:performance.now()};wake()},stop(){anim=null},
  // 逐帧用：直接摆好一帧，头的角度是弧度
  frame(o,h){anim=null;back=false;now=keys(o);want={...now};if(h){rot=[h[0]||0,h[1]||0];roll=h[2]||0}apply();wake()},pose(x=0,y=0,z=0){back=false;rot=[x,y];roll=z;wake()},
  tint(v){tint=v;apply();wake()},front(){back=true;roll=0;wake()},turn(x,y){rot=[x,y];wake()},get want(){return want},get now(){return now},get busy(){return!!anim},pair:n=>!MID[n]}})();

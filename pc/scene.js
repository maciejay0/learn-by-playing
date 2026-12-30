// 三维画面。只负责把 Sim 的状态画出来：每个零件有一个“装好”的位置和一个悬空的位置，k=0 装好，k=1 悬空。
// 单位是厘米。主板坐标：x 向右（机箱前方），y 向上，z 从主板表面朝外。
const Scene=(()=>{
let T,ren,scn,cam,cv,ready=0,raf=0,dirty=1,tex={};
const P={},hit=[];let S=null,Q=null,W=null,spin=0,ledT=0,post=null,theme='l';
const V=(x,y,z)=>new T.Vector3(x,y,z);
let M={};
function mats(){const m=(c,r=.6,me=0,o={})=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:me,...o});
 M={pcb:m('#fff',.75,.05),blk:m('#23262b',.55),dk:m('#34383f',.6),slot:m('#16181b',.5),wht:m('#f3f4f2',.55),cas:m('#eceeed',.5),cas2:m('#dfe3e2',.6),al:m('#c9ced2',.32,.85),al2:m('#aab0b6',.38,.8),gold:m('#e8b63a',.35,.8),cu:m('#d98452',.3,.85),
 grn:m('#2f7d55',.6),film:m('#5aa9ff',.2,0,{transparent:true,opacity:.62}),red:m('#e23b2e',.5),yel:m('#ffc21a',.5),org:m('#f0752b',.55),cab:m('#f4f4f1',.7),paste:m('#b9bec2',.45),fan:m('#2b2f35',.45),fanw:m('#f7f8f7',.45),glow:m('#fff',.4,0,{emissive:'#fff',emissiveIntensity:0}),glass:new T.MeshStandardMaterial({color:'#dfe9ff',roughness:.08,metalness:0,transparent:true,opacity:.2,depthWrite:false}),tube:m('#1b1e23',.75),port:m('#0f1113',.4),blue:m('#2b63e0',.5)}}
const box=(w,h,d,mt,x=0,y=0,z=0,g)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),mt);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g?.add(o);return o};
const cyl=(r,h,mt,x,y,z,g,ax='z',n=24)=>{const o=new T.Mesh(new T.CylinderGeometry(r,r,h,n),mt);if(ax=='z')o.rotation.x=Math.PI/2;if(ax=='x')o.rotation.z=Math.PI/2;o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g?.add(o);return o};
const rbox=(w,h,d,r,mt,x,y,z,g)=>{const s=new T.Shape(),a=w/2,b=h/2;s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);const o=new T.Mesh(new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.06,bevelThickness:.06,bevelSegments:2,curveSegments:6}),mt);o.position.set(x,y,z-d/2);o.castShadow=o.receiveShadow=true;g?.add(o);return o};
const grp=(id,par)=>{const g=new T.Group();if(id)g.userData.id=id;par?.add(g);return g};
function canvasTex(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;return t}
const label=(txt,w,h,fg='#fff',bg='#23262b',px=64)=>new T.MeshStandardMaterial({roughness:.6,map:canvasTex(Math.round(w*px),Math.round(h*px),(g,W,H)=>{g.fillStyle=bg;g.fillRect(0,0,W,H);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';const L=txt.split('|');L.forEach((l,i)=>{g.font=`700 ${H/L.length*.62}px "Helvetica Neue",Arial,"PingFang SC",sans-serif`;g.fillText(l,W/2,H*(i+.5)/L.length,W*.92)})})});
const face=(w,h,mt,x,y,z,rx,ry,g)=>{const o=new T.Mesh(new T.PlaneGeometry(w,h),mt);o.position.set(x,y,z);o.rotation.set(rx,ry,0);g.add(o);return o};
/* 风扇：朝 +z 吹，可以转 */
function fan(size,th,g,{ring=0,white=0}={}){const f=grp(null,g),r=size/2-.35,fr=white?M.fanw:M.fan;
 const sh=new T.Shape(),a=size/2;sh.moveTo(-a,-a);sh.lineTo(a,-a);sh.lineTo(a,a);sh.lineTo(-a,a);sh.closePath();const ho=new T.Path();ho.absarc(0,0,r,0,7,true);sh.holes.push(ho);const e=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:th,bevelEnabled:false,curveSegments:28}),fr);e.position.z=-th/2;e.castShadow=e.receiveShadow=true;f.add(e);
 const ro=grp(null,f);cyl(size*.17,th*.8,fr,0,0,0,ro);for(let i=0;i<7;i++){const s=new T.Shape(),r0=size*.16,r1=r-.12;s.moveTo(r0,-.5);s.quadraticCurveTo(r1*.6,-size*.12,r1,-size*.02);s.lineTo(r1*.96,size*.17);s.quadraticCurveTo(r1*.5,size*.07,r0,.9);const b=new T.Mesh(new T.ExtrudeGeometry(s,{depth:.12,bevelEnabled:false,curveSegments:5}),fr);const h=grp(null,ro);h.rotation.z=i*Math.PI*2/7;b.rotation.x=.42;b.castShadow=true;h.add(b)}
 if(ring){const t=new T.Mesh(new T.TorusGeometry(r+.02,.11,8,48),M.glow);t.position.z=th/2;f.add(t)}for(const x of[-1,1])for(const y of[-1,1])cyl(.22,.1,M.al2,x*(a-.55),y*(a-.55),th/2+.02,f,'z',10);
 f.userData.ro=ro;return f}
/* 零件登记：final 位置、悬空方向 */
function part(id,par,dir,far=7){const g=grp(id,par),in_=grp(null,g);P[id]={g,in:in_,dir:V(...dir),far,k:9,to:9,base:V(0,0,0),rot:0,rotTo:0,ax:'z',on:0};return in_}
const SX=-1.5,SY=7.2,RX={A1:4.2,A2:5.2,B1:6.2,B2:7.2},RY=6.6,PC1=-3,PC2=-11.1,M2Y=.1;
function boardTex(){return canvasTex(1464,1830,(g,W,H)=>{const s=60,X=x=>(x+12.2)*s,Y=y=>(15.25-y)*s;g.fillStyle='#1d2024';g.fillRect(0,0,W,H);g.strokeStyle='#2b3036';g.lineWidth=3;
 let r=7;const rnd=()=>(r=(r*16807)%2147483647)/2147483647;for(let i=0;i<120;i++){let x=rnd()*W,y=rnd()*H;g.beginPath();g.moveTo(x,y);for(let k=0;k<3;k++){const l=30+rnd()*170;if(k%2){const d=rnd()<.5?-1:1;x+=l*.6;y+=l*.6*d}else x+=l;g.lineTo(x,y)}g.stroke();g.fillStyle='#3a4047';g.beginPath();g.arc(x,y,5,0,7);g.fill()}
 g.fillStyle='#0f1113';for(let i=0;i<150;i++)g.fillRect(rnd()*W,rnd()*H,8+rnd()*16,5+rnd()*8);
 g.fillStyle='#d9dde0';g.textBaseline='middle';const t=(x,y,s2,a='center',z=.62)=>{g.font=`700 ${z*s}px Arial,sans-serif`;g.textAlign=a;g.fillText(s2,X(x),Y(y))};
 t(1.2,13.35,'CPU_FAN','center',.55);t(-2.1,13.35,'AIO_PUMP','center',.55);t(-9,12.85,'CPU_PWR1');t(1.2,-13.35,'SYS_FAN1');t(8.7,-13.3,'F_PANEL');t(9.3,3.4,'ATX_PWR','center',.5);t(9.2,-3,'USB3','center',.55);t(-9,-1.85,'PCI_E1  x16','left',.6);t(-9,-9.95,'PCI_E2  x4','left',.6);t(1.3,.1,'M2_1','left',.6);
 for(const k in RX)t(RX[k],-.75,k,'center',.58);t(8.6,-7,'BOARD ATX','center',.75);g.strokeStyle='#d9dde0';g.lineWidth=3;for(const[x,y]of HOLES){g.beginPath();g.arc(X(x),Y(y),.42*s,0,7);g.stroke();g.fillStyle='#c9a24a';g.beginPath();g.arc(X(x),Y(y),.36*s,0,7);g.fill();g.fillStyle='#0b0c0d';g.beginPath();g.arc(X(x),Y(y),.18*s,0,7);g.fill()}})}
const HOLES=[];for(const x of[-11.4,3.6,11.4])for(const y of[14.5,-1.9,-14.5])HOLES.push([x,y]);
let board,cas,pcbG;
function pins(nx,ny,w,h,mt,g,x,y,z){box(w,h,.9,mt,x,y,z,g);for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)box(w/nx*.62,h/ny*.62,.06,M.port,x-w/2+w*(i+.5)/nx,y-h/2+h*(j+.5)/ny,z+.45,g)}
function buildBoard(){board=grp('board',scn);pcbG=grp(null,board);M.pcb.map=boardTex();box(24.4,30.5,.2,M.pcb,0,0,-.1,pcbG);const b=pcbG;
 // 接口挡板一侧和供电散热片
 const io=grp('io',b);rbox(3.2,13.5,3.6,.35,M.wht,-10.4,7.2,1.9,io);face(8,1.3,label('IO',8,1.3,'#23262b','#f3f4f2'),-10.4,7.2,3.8,0,0,io).rotation.z=Math.PI/2;
 const vr=grp('vrm',b);for(let i=0;i<7;i++)box(1.9,.62,2.6,M.wht,-7.4,3.6+i*1.15,1.3,vr);box(1.3,8,1.6,M.al2,-7.4,7,.8,vr);for(let i=0;i<7;i++)box(.75,1.5,2,M.wht,-5+i*1.02,12.1,1,vr);box(7.2,.9,1.2,M.al2,-1.9,12.1,.6,vr);
 for(let i=0;i<6;i++)box(.9,.9,.7,M.dk,-5.2,4+i*1.1,.35,b);for(let i=0;i<5;i++)cyl(.33,.9,M.al,3.1,3.4+i*.95,.45,b);
 // 插座
 const so=grp('socket',b);so.position.set(SX,SY,0);rbox(5.6,6.6,.4,.3,M.al2,0,0,.2,so);box(4.6,4.6,.22,M.blk,0,0,.46,so);box(4,4,.04,label('',4,4,'#fff','#c9a24a'),0,0,.58,so);
 const pin=canvasTex(256,256,(g)=>{g.fillStyle='#2a2d31';g.fillRect(0,0,256,256);g.fillStyle='#e0b64a';for(let i=0;i<26;i++)for(let j=0;j<26;j++)if(!(i>9&&i<16&&j>9&&j<16))g.fillRect(i*9.8+3,j*9.8+3,5,5)});face(3.9,3.9,new T.MeshStandardMaterial({map:pin,roughness:.4,metalness:.3}),0,0,.605,0,0,so);
 const tri=new T.Shape();tri.moveTo(0,0);tri.lineTo(.75,0);tri.lineTo(0,.75);tri.closePath();const tr=new T.Mesh(new T.ShapeGeometry(tri),M.yel);tr.position.set(-2.72,-2.72,.5);so.add(tr);
 const plate=grp(null,so);plate.position.set(0,2.9,.62);P.plate={g:plate,a:0,to:0};const ps=new T.Shape();ps.moveTo(-2.6,-5.5);ps.lineTo(2.6,-5.5);ps.lineTo(2.6,0);ps.lineTo(-2.6,0);ps.closePath();const ph=new T.Path();ph.moveTo(-1.75,-4.75);ph.lineTo(-1.75,-.95);ph.lineTo(1.75,-.95);ph.lineTo(1.75,-4.75);ph.closePath();ps.holes.push(ph);const pm=new T.Mesh(new T.ExtrudeGeometry(ps,{depth:.12,bevelEnabled:false}),M.al);pm.castShadow=true;plate.add(pm);
 const lv=grp(null,so);lv.position.set(2.95,2.4,.4);P.lev={g:lv,a:0,to:0};cyl(.11,5.4,M.al,0,-2.7,.05,lv,'y',10);cyl(.11,.8,M.al,.35,-5.35,.05,lv,'x',10);
 // 内存槽
 const rs=grp('ramslot',b);for(const k in RX){const g=grp('slot'+k,rs);box(.62,14,.75,k[1]=='2'?M.dk:M.slot,RX[k],RY,.38,g);box(.2,13.2,.05,M.port,RX[k],RY,.78,g);box(.26,.25,.1,M.dk,RX[k],RY-.55,.8,g);for(const y of[-1,1])box(.6,.75,1.35,M.wht,RX[k],RY+y*7.2,.62,g)}
 // M.2
 const m2=grp('m2slot',b);box(1.1,2.3,.5,M.slot,-8.3,M2Y,.25,m2);cyl(.24,.35,M.gold,.1,M2Y,.17,m2);
 // 显卡插槽
 for(const[id,y,mt]of[['pcie1',PC1,M.al],['pcie2',PC2,M.dk]]){const g=grp(id,b);box(9,.78,1.05,mt,-4.6,y,.52,g);box(8.6,.2,.05,M.port,-4.6,y,1.06,g);box(.7,.95,1.2,M.wht,.45,y,.6,g)}
 // 芯片组散热片、第二条 M.2 盖
 const cs=grp('chipset',b);rbox(6.4,5.2,1,.4,M.wht,6.6,-7.2,.55,cs);face(4.6,1,label('CHIPSET',4.6,1,'#8a9096','#f3f4f2'),6.6,-7.2,1.13,0,0,cs);rbox(9,2.2,.7,.25,M.wht,-4.4,-7.1,.4,cs);
 cyl(1,.35,M.al,2.2,-6.6,.18,grp('cmos',b));
 // 各种接口
 pins(2,12,1,5.2,M.wht,grp('h_ATX24',b),11.5,5.6,.45);pins(4,2,1.9,1,M.wht,grp('h_EPS',b),-9,14.4,.45);
 const pinrow=(id,x,y,n,m=1)=>{const g=grp(id,b);box(n*.27+.15,m*.27+.15,.25,M.slot,x,y,.12,g);for(let i=0;i<n;i++)for(let j=0;j<m;j++)if(!(id=='h_F_PANEL'&&i==4&&j==0))box(.08,.08,.75,M.gold,x+(i-(n-1)/2)*.27,y+(j-(m-1)/2)*.27,.5,g)};
 pinrow('h_CPU_FAN',1.2,14.4,4);pinrow('h_SYS_FAN',1.2,-14.4,4);pinrow('h_AIO_PUMP',-2.1,14.4,4);pinrow('h_F_PANEL',9.2,-14.35,5,2);pins(2,9,1,2.4,M.blue,grp('h_USB3',b),11.5,-3,.45);
 const sa=grp('sata',b);for(const y of[-6.2,-8])box(1.4,1.5,1.1,M.slot,11.5,y,.55,sa);
 const dl=grp('dbg',b);P.led={};['CPU','DRAM','VGA','BOOT'].forEach((n,i)=>{const mt=new T.MeshStandardMaterial({color:'#4a4f55',emissive:'#ff3b2a',emissiveIntensity:0});box(.42,.34,.2,mt,10.3,13.6-i*.72,.1,dl);P.led[n]=mt;face(1.4,.42,label(n,1.4,.42,'#d9dde0','#1d2024'),11.3,13.6-i*.72,.012,0,0,dl)})}
function buildParts(){const b=board;let g;
 // CPU
 g=part('cpu',b,[0,0,1],5);P.cpu.base.set(SX,SY,.62);box(4,4,.18,M.grn,0,0,.09,g);rbox(3.1,3.1,.26,.2,M.al,0,0,.34,g);for(const[x,y]of[[0,1.75],[0,-1.75],[1.75,0],[-1.75,0]])box(x?.5:1.7,x?1.7:.5,.24,M.al,x,y,.3,g);face(2.4,1.2,label('CPU|6 CORE',2.4,1.2,'#6b7278','#ccd1d5'),0,.2,.535,0,0,g);const tr=new T.Shape();tr.moveTo(0,0);tr.lineTo(.7,0);tr.lineTo(0,.7);tr.closePath();const tm=new T.Mesh(new T.ShapeGeometry(tr),M.gold);tm.position.set(-1.95,-1.95,.2);g.add(tm);
 // 硅脂
 g=part('paste',b,[0,0,1],0);P.paste.base.set(SX,SY,1.15);const pb=new T.Mesh(new T.SphereGeometry(1,20,14),M.paste);pb.castShadow=true;g.add(pb);P.paste.b=pb;
 // 散热器
 g=part('cooler',b,[0,0,1],18);P.cooler.base.set(SX,SY,1.15);P.cooler.ax='x';const cg=g;box(4,4,1,M.cu,0,0,.5,g);P.film=box(4.3,4.3,.05,M.film,0,0,-.04,g);P.tab=box(1.3,.9,.05,M.red,2.6,-1.2,-.04,g);g=P.air=grp(null,cg);for(let i=0;i<4;i++){const x=-1.5+i;const c=new T.CatmullRomCurve3([V(x,0,.7),V(x*1.05,3.4,1),V(x*1.1-1,4.3,3.2),V(x*1.1-1,4.3,14.6)]),t=new T.Mesh(new T.TubeGeometry(c,24,.3,10),M.cu);t.castShadow=true;g.add(t);const t2=t.clone();t2.scale.y=-1;g.add(t2)}
 const fin=new T.InstancedMesh(new T.BoxGeometry(5,12,.07),M.al,32),mm=new T.Matrix4();for(let i=0;i<32;i++){mm.setPosition(-1,0,3.6+i*.33);fin.setMatrixAt(i,mm)}fin.castShadow=fin.receiveShadow=true;g.add(fin);rbox(5.2,12.2,.35,.3,M.blk,-1,0,14.4,g);face(4,1.2,label('AIR',4,1.2),-1,0,14.67,0,0,g);
 const cf=fan(12,2.5,g,{ring:1,white:1});cf.rotation.y=-Math.PI/2;cf.position.set(2.9,0,8.8);P.cooler.fan=cf;
 g=P.aio=grp(null,cg);cyl(3.1,3.2,M.blk,0,0,2.6,g,'z',40);cyl(2.75,.2,M.dk,0,0,4.25,g,'z',40);const ar=new T.Mesh(new T.TorusGeometry(2.75,.12,8,48),M.glow);ar.position.z=4.32;g.add(ar);face(3.4,1.3,label('PUMP',3.4,1.3),0,0,4.37,0,0,g);for(const y of[-.8,.8])cyl(.55,1.4,M.dk,3.2,y,2.6,g,'x',14);g=cg;const scb=grp(null,g);box(1.4,9.4,.25,M.al2,0,0,1.15,scb);P.cooler.scr=[-1,1].map(y=>{const q=grp(null,g);cyl(.42,1.5,M.al,0,y*4.2,1.6,q);box(.6,.12,.1,M.port,0,y*4.2,2.36,q);return q});
 // 冷排（在机箱顶部）和水管
 g=part('rad',b,[0,-.35,1],15);P.rad.base.set(9.6,17.1,11);rbox(27.6,2.5,12,.1,M.blk,0,0,0,g);for(let i=0;i<24;i++)box(.35,2.1,.1,M.dk,-12+i*1.04,0,6.1,g);box(2,2.7,12.2,M.dk,13,0,0,g);P.rad.f=[-6.6,5.6].map(x=>{const f=fan(12,2.4,g,{ring:1,white:1});f.rotation.x=Math.PI/2;f.position.set(x,-2.5,0);return f});
 P.hose=grp('rad',b);for(const o of[-.8,.8]){const c=new T.CatmullRomCurve3([V(SX+3.7,SY+o,3.8),V(SX+8,SY+o-.6,6.6),V(16,SY-1+o,10.5+o),V(21.5,9.5,11+o*2),V(22.6,14.2,11+o*2.2),V(22.6,16.4,11+o*2.2)]),m=new T.Mesh(new T.TubeGeometry(c,44,.52,10),M.tube);m.castShadow=true;P.hose.add(m)}
 // 内存
 for(const k in RX){g=part(k,b,[0,0,1],6);P[k].base.set(RX[k],RY,.5);P[k].g.userData.id=k;box(.13,13.3,2.9,M.grn,0,0,1.45,g);box(.16,12.4,.35,M.gold,0,0,.2,g);box(.2,.22,.5,M.port,0,-.55,.22,g);rbox(.55,13.3,2.3,.1,M.wht,0,0,2.1,g);box(.4,12.6,.35,M.glow,0,0,3.45,g);for(const x of[-1,1]){const l=face(8,1.2,label('DDR5  16GB',8,1.2,'#23262b','#f3f4f2',32),x*.36,1.5,2.1,0,x*Math.PI/2,g);l.rotation.set(Math.PI/2*0,x*Math.PI/2,0);l.rotateZ(x*Math.PI/2)}}
 // M.2 和散热片
 g=part('m2',b,[0,0,1],5);P.m2.base.set(-8,M2Y,.42);P.m2.ax='y';box(8,2.2,.1,M.blk,4.1,0,0,g);box(.35,2,.12,M.gold,.2,0,0,g);box(1.6,1.6,.16,M.slot,2.4,0,.1,g);for(const x of[4.4,6.3])box(1.5,1.7,.16,M.slot,x,0,.1,g);face(4.6,1.1,label('NVMe SSD 1TB',4.6,1.1,'#23262b','#ffc21a'),4.4,0,.2,0,0,g);
 g=part('hs',b,[0,0,1],5);P.hs.base.set(-4.1,M2Y,.95);rbox(9.6,2.5,.5,.25,M.wht,0,0,0,g);face(3.6,.9,label('M.2',3.6,.9,'#8a9096','#f3f4f2'),1.5,0,.32,0,0,g);for(const x of[-4.2,4.2])cyl(.25,.12,M.al2,x,0,.35,g);
 // 显卡
 g=part('gpu',b,[0,0,1],12);P.gpu.base.set(0,PC1,.6);
 // 主供电等插头和线
 cable('atx',[[11.5,5.6,1.2]],[14.7,4,-1],1,5.2,M.cab,.62,V(0,0,1));cable('eps',[[-9,14.4,1.2]],[-9,17.2,-1],1.9,1,M.yel,.36,V(0,0,1));cable('usb',[[11.5,-3,1.2]],[14.7,-4,-1],1,2.4,M.blue,.3,V(0,0,1));
 cable('sfan',[[1.2,-14.4,1]],[5,-17,-1],1.15,.5,M.dk,.14,V(0,0,1));cable('fp',[[9.2,-14.35,1]],[11,-17,-1],.6,.6,M.red,.12,V(0,0,1));cable('cfan',[[1.2,14.4,1]],[0,11,5],1.15,.5,M.dk,.13,V(0,0,1));cable('pump',[[-2.1,14.4,1]],[SX,SY+2.6,3],1.15,.5,M.dk,.13,V(0,0,1));
 P.mess={};for(const[k,n,rr,mt,pp]of[['atx',4,.3,M.cab,[[8,-17,1],[14.5,-10,11],[16.6,1,9],[14.5,5.4,4],[11.5,5.6,2]]],['eps',2,.32,M.yel,[[5,-17,1],[9,-9,16.4],[5.2,3,17.2],[2.2,11,15.6],[-5,15.6,8],[-9,14.4,1.8]]]]){const g2=grp(k,b);P.mess[k]=g2;for(let i=0;i<n;i++){const o=(i-(n-1)/2)*.75,c=new T.CatmullRomCurve3(pp.map(([x,y,z],j)=>V(x+(k=='eps'?o:o*.6)*(j<5?1:1),y+(k=='atx'?o*(j>2?1.5:.4):0),z)));const m=new T.Mesh(new T.TubeGeometry(c,44,rr,8),mt);m.castShadow=true;g2.add(m)}}
 P.mess.gpw=grp('gpw',b);
 part('usbk',b,[-1,0,0],5);P.usbk.base.set(-12.7,10.9,2);box(3.6,.55,1.5,M.red,-1.9,0,0,P.usbk.in);box(1,.4,1.1,M.al,.3,0,0,P.usbk.in);
 part('lan',b,[-1,0,0],5);P.lan.base.set(-12.7,7.1,2);box(2.2,1,1.2,M.al2,-1,0,0,P.lan.in);box(1.5,.12,.4,M.wht,-.8,.62,0,P.lan.in);for(let i=0;i<5;i++)box(.7,.05,.1,M.gold,-.2,.51,-.44+i*.22,P.lan.in);cyl(.3,2.4,M.yel,-3,0,0,P.lan.in,'x',10);P.lanT=grp('lan',b);{const c=new T.CatmullRomCurve3([V(-14.6,7.1,2),V(-17,6.6,2),V(-19,-6,3),V(-20,-26,5),V(-24,-28.8,8),V(-46,-28.8,2)]),m=new T.Mesh(new T.TubeGeometry(c,50,.28,8),M.yel);P.lanT.add(m)}
 g=part('gpw',b,[0,0,1],5);P.gpw.cab=grp(null,b)}
function cable(id,[a],h,w,hh,mt,r,d){const g=part(id,board,[d.x,d.y,d.z],5);P[id].base.set(...a);const plug=grp(null,g);plugAt(plug,id,w,hh,mt==M.cab?M.blk:mt,mt);const tu=grp(id,board),n=id=='atx'?4:id=='eps'?2:1;P[id].h=h;P[id].tube=tu;P[id].mk=(ax,ay,az)=>{const h=P[id].h;tu.clear();for(let i=0;i<n;i++){const o=(i-(n-1)/2)*(id=='atx'?1.2:.8),vx=id=='eps'?o:0,vy=id=='atx'?o:0;const c=new T.CatmullRomCurve3([V(ax+vx,ay+vy,az+.6),V(ax+vx+(h[0]-ax)*.15,ay+vy+(h[1]-ay)*.15,az+2.3),V(ax+vx+(h[0]-ax)*.8,ay+vy+(h[1]-ay)*.8,az+1.6),V(h[0]+vx,h[1]+vy*.6,h[2])]);const m=new T.Mesh(new T.TubeGeometry(c,22,r,8),mt);m.castShadow=true;tu.add(m)}};P[id].mk(...a)}
const PN={atx:[2,12],eps:[4,2],usb:[2,9],sfan:[4,1],cfan:[4,1],pump:[4,1],fp:[2,1],gpw:[4,2]};
// 插头：底面是针孔，后面带一小截线
function plugAt(g,id,w,h,mt,wire){box(w,h,1.3,mt,0,0,.2,g);const[a,b]=PN[id],W=w*.86,H=h*.84;for(let i=0;i<a;i++)for(let j=0;j<b;j++){const x=-W/2+W*(i+.5)/a,y=-H/2+H*(j+.5)/b;box(W/a*.62,H/b*.62,.04,mt==M.dk||mt==M.blk?M.gold:M.port,x,y,-.46,g);if(!(j%2)||b<3)cyl(Math.min(W/a,H/b)*.3,1.1,wire,x,y,1.3,g,'z',8)}if(w>.9)box(.12,h*.5,.7,mt,w/2+.08,0,.1,g)}
let gpuL=0;
function buildGpu(L){if(gpuL==L)return;gpuL=L;const g=P.gpu.in;g.clear();P.gpu.fans=[];if(!L)return;const x0=-13.2,cx=x0+L/2;box(L-1,.16,11,M.blk,cx,0,6.2,g);box(8.4,.16,.9,M.gold,-4.7,0,.25,g);
 rbox(L-.6,.35,12.2,.1,M.dk,cx,.35,6.9,g);face(9,1.6,label('GRAPHICS',9,1.6,'#c9ced2','#34383f'),cx+2,.6,8,-Math.PI/2,0,g);
 box(L-.6,4,12.2,M.blk,cx,-2.3,6.9,g);box(L-1.4,.9,11.4,M.al2,cx,-4.3,6.9,g);box(L*.55,.5,.12,M.glow,cx-2,-1.1,13.06,g);face(7,1.3,label('16GB  RAY',7,1.3,'#f3f4f2','#23262b'),cx-1,-2.7,13.02,0,0,g);
 const n=L>27?3:2,s=Math.min(10.6,(L-1.5)/n);for(let i=0;i<n;i++){const f=fan(s,1.2,g,{ring:0});f.rotation.x=Math.PI/2;f.position.set(x0+.7+s*(i+.5)+(L-1.4-s*n)/2,-5,6.9);P.gpu.fans.push(f)}
 box(.12,4.3,12.6,M.al,-13.35,-1.9,6.6,g);for(let i=0;i<4;i++)box(.3,.65,1.7,M.port,-13.4,-.5,2.8+i*2.4,g);
 const px=cx+L*.16;P.gpu.px=px;const pg=grp('h_GPU_PWR',g);box(2.2,1.1,.8,M.wht,px,-.9,12.9,pg);for(let i=0;i<4;i++)for(let j=0;j<2;j++)box(.35,.35,.05,M.port,px-.8+i*.53,-1.15+j*.5,13.32,pg);
 // 供电线
 const c=P.gpw;c.in.clear();plugAt(c.in,'gpw',2,1,M.org,M.org);c.base.set(px,PC1-.9,.6+13.4);c.cab.clear();c.cab.userData.id='gpw';for(const o of[-.45,.45]){const cu=new T.CatmullRomCurve3([V(px+o,PC1-.9,14.6),V(px+o+1.2,PC1-1.6,16.2),V(14.4+o*.4,-8.5,13),V(14.8,-10+o,4),V(14.8,-10.5+o,-1)]);const m=new T.Mesh(new T.TubeGeometry(cu,30,.36,8),M.org);m.castShadow=true;c.cab.add(m)}
 const mg=P.mess.gpw;mg.clear();for(const o of[-.45,.45]){const cu=new T.CatmullRomCurve3([V(1+o,-17,2),V(-1+o,-15,13),V(px-5+o,-10,17.4),V(px-1+o,PC1-3,17.6),V(px+o,PC1-.9,14.8)]);const m=new T.Mesh(new T.TubeGeometry(cu,34,.36,8),M.org);m.castShadow=true;mg.add(m)}}
function buildCase(){cas=grp('case',scn);const c=cas,w=M.cas;const fr=(sx,sy,sz,x,y,z)=>box(sx,sy,sz,w,x,y,z,c);
 // 坐标与装好后的主板一致；底 y=-28，顶 y=19，后 x=-14，前 x=27，z -4..20
 fr(41,47,.2,6.5,-4.5,-1.5);fr(41,.4,24,6.5,-28,8);
 const top=grp('topvent',c);box(41,.4,3.4,w,6.5,19,-2.3,top);box(41,.4,3,w,6.5,19,18.5,top);for(let i=0;i<26;i++)box(.7,.3,18,M.cas2,-13+i*1.57,19,8.4,top);
 const ff=grp('front',c);box(.5,47,2,w,27,-4.5,-3,ff);box(.5,47,2,w,27,-4.5,19,ff);for(let i=0;i<30;i++)box(.4,.75,20,M.cas2,27,-27+i*1.57,8,ff);
 // 背板，留出接口、风扇、挡片、电源的开口
 const X=-14,bk=(y0,y1,z0,z1)=>box(.25,y1-y0,z1-z0,w,X,(y0+y1)/2,(z0+z1)/2,c);bk(-28,19,-4,0);bk(-28,19,18.4,20);bk(17.4,19,0,18.4);bk(.2,17.4,4.3,5.6);bk(-1.6,.2,0,18.4);bk(.2,4.6,5.6,18.4);bk(-17,-1.6,0,1.2);bk(-17,-1.6,12.9,18.4);bk(-18.4,-17,0,18.4);bk(-28,-27.2,0,18.4);bk(-27.2,-18.4,16.2,18.4);bk(14.2,.2,0,0);bk(14.4,17.4,0,4.3);
 const cv=grp('covers',c);P.cov=[];for(let i=0;i<7;i++){const o=box(.16,1.75,11.7,M.cas2,X,PC1-.2-i*2.03,7,cv);for(let k=0;k<4;k++)box(.05,.7,1.6,M.port,X-.08,o.position.y,3.4+k*2.5,i<2?o:cv).position.set(...(i<2?[-.09,0,-3.6+k*2.4]:[X-.09,o.position.y,3.4+k*2.4]));if(i<2)P.cov.push(o)}
 // 主板接口（背面能看到）放在主板组里，这里放铜柱、过线孔、硬盘架、电源仓隔板
 const st=grp('standoff',c);for(const[x,y]of HOLES)cyl(.28,1.05,M.gold,x,y,-.9,st);
 const gr=grp('grommet',c);for(const[x,y,a,b]of[[14.7,5,1.6,7],[14.7,-4,1.6,5],[14.8,-10.6,1.6,4],[-9,17.2,3.4,1],[6,-17.1,9,1]])rbox(a,b,.12,.4,M.port,x,y,-1.38,gr);
 const sh=grp('shroud',c);box(40.6,.25,17,w,6.6,-17.9,7.2,sh);box(14,.9,.25,w,-6.8,-18.4,15.6,sh);box(24,9.4,.25,w,14.8,-22.8,15.6,sh);face(9,1.6,label('POWER ON',9,1.6,'#b8bfc2','#eceeed'),16,-22.8,15.75,0,0,sh);
 const cg=grp('cage',c);for(const y of[-21.5,-25])box(9,2.6,12,M.dk,20,y,8,cg);
 for(const y of[-27.6])for(let i=0;i<14;i++)box(.5,.1,13,M.dk,-12.4+i*1.05,y,8,grp('psuvent',c));
 const pn=P.panel=grp('panel',c);const gl=new T.Mesh(new T.PlaneGeometry(39.6,45.6),M.glass);gl.position.set(6.5,-4.5,20.5);pn.add(gl);for(const y of[-27.5,18.5])box(41,.9,.4,w,6.5,y,20.5,pn);for(const x of[-13.6,26.6])box(.9,47,.4,w,x,-4.5,20.5,pn);pn.visible=false;
 // 机箱风扇
 P.cf=[];for(const y of[10.5,-4])P.cf.push([fan(14,2.5,grp('cfans',c),{ring:1,white:1}),25.3,y,8,-Math.PI/2]);P.cf.push([fan(12,2.5,grp('cfans',c),{ring:1,white:1}),-12.4,11,12,-Math.PI/2]);for(const[f,x,y,z,r]of P.cf){f.position.set(x,y,z);f.rotation.y=r}
 const pb=grp('pwrbtn',c);cyl(.9,.5,M.blk,24,19.3,14,pb,'y');P.btn=new T.Mesh(new T.TorusGeometry(.95,.1,8,32),new T.MeshStandardMaterial({color:'#9aa2a8',emissive:'#fff',emissiveIntensity:0}));P.btn.rotation.x=Math.PI/2;P.btn.position.set(24,19.5,14);pb.add(P.btn);for(let i=0;i<2;i++)box(1.4,.1,.6,M.port,20-i*2.4,19.24,14,grp('fusb',c));for(const x of[-10,23])for(const z of[1,16])cyl(1.2,1,M.blk,x,-28.7,z,c,'y');
 // 主板背面接口面
 const rp=grp('reario',pcbG);box(.2,13.4,3.6,M.dk,-12.35,7.2,1.9,rp);const pt=(y,z,h,d,mt)=>box(.16,h,d,mt,-12.48,y,z,rp);P.mbv=[-12.6,12.6,2];pt(12.6,2,.7,1.7,M.port);pt(10.9,1.2,.6,1.5,M.blue);pt(10.9,2.9,.6,1.5,M.blue);pt(9.2,1.2,.6,1.5,M.red);pt(9.2,2.9,.6,1.5,M.red);pt(7.1,2,1.5,1.7,M.port);for(const z of[1,2.1,3.2])pt(2.4,z,.65,.65,M.gold);
 // 电源
 let g=part('psu',c,[1,0,0],0);P.psu.base.set(-5.9,-22.8,8.2);P.psu.ax='x';P.psu.dir=V(1,0,1.1);P.psu.far=20;box(15.6,8.4,15,M.blk,0,0,0,g);const pf=fan(12.4,.5,g);pf.rotation.x=Math.PI/2;pf.position.set(0,-4.25,0);P.psu.fan=pf;face(11,3,label('POWER SUPPLY|650W',11,3,'#ffc21a','#23262b'),0,0,7.52,0,0,g);face(15,8,M.dk,-7.82,0,0,0,-Math.PI/2,g);for(let i=0;i<6;i++)for(let j=0;j<5;j++)box(.05,.8,.8,M.port,-7.85,-3+j*1.3,-6.2+i*1.25,g);
 const as=grp('acsock',g);box(.3,2.2,2.8,M.port,-7.9,1.2,3.8,as);const sw=grp('sw',g);box(.2,1.9,1.4,M.port,-7.9,1.2,6.3,sw);P.sw=box(.35,1.7,1.1,M.red,-7.95,1.2,6.3,sw);face(.5,.5,label('I',.5,.5,'#fff','#e23b2e'),0,0,0,0,0,P.sw).position.set(-.19,.45,0);P.sw.children[0].rotation.y=-Math.PI/2;const o=face(.5,.5,label('O',.5,.5,'#fff','#e23b2e'),-.19,-.45,0,0,-Math.PI/2,P.sw);
 // 背面两根线
 part('hdmi',c,[-1,0,0],5);P.hdmiT=grp('hdmi',c);box(2.4,.8,1.8,M.blk,-1.2,0,0,P.hdmi.in);box(.7,.45,1.3,M.al,.3,0,0,P.hdmi.in);part('ac',c,[-1,0,0],5);P.ac.base.set(-14.1,-21.6,12);box(2.6,1.9,2.4,M.blk,-1.3,0,0,P.ac.in);for(const z of[-.6,0,.6])box(.06,.5,.2,M.gold,.02,z?-.2:.3,z,P.ac.in);P.acT=grp('ac',c);tubeTo(P.acT,-14.1,-21.6,12,.38)}
function tubeTo(g,x,y,z,r){g.clear();const c=new T.CatmullRomCurve3([V(x-2.4,y,z),V(x-5,y-.5,z),V(x-8,Math.max(-26,y-9),z+1),V(x-12,-28.8,z+3),V(x-34,-28.8,z-6)]);const m=new T.Mesh(new T.TubeGeometry(c,40,r,8),M.blk);m.castShadow=true;g.add(m)}
let mat;
function buildDesk(){const tx=canvasTex(512,512,(g)=>{g.fillStyle='#2450c4';g.fillRect(0,0,512,512);g.strokeStyle='#4f78e0';g.lineWidth=2;for(let i=0;i<=8;i++){g.beginPath();g.moveTo(i*64,0);g.lineTo(i*64,512);g.moveTo(0,i*64);g.lineTo(512,i*64);g.stroke()}g.strokeStyle='#7d9cf0';g.lineWidth=4;g.strokeRect(0,0,512,512)});tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.repeat.set(16,16);mat=new T.Mesh(new T.PlaneGeometry(640,640),new T.MeshStandardMaterial({map:tx,roughness:1,color:'#b9c2dc',envMapIntensity:.35}));mat.rotation.x=-Math.PI/2;mat.position.y=-29.2;mat.receiveShadow=true;scn.add(mat);
 // 主板盒子，桌上装板时垫在下面
 const bx=grp('mbbox',scn);P.mbbox=bx;box(30,3.4,36,new T.MeshStandardMaterial({color:'#ffc21a',roughness:.8}),0,-27.5,70,bx);box(26.5,.5,32.5,new T.MeshStandardMaterial({color:'#e7a9c4',roughness:.9}),0,-25.6,70,bx)}
/* ---------- 视角 ---------- */
const VW={caseIn:[[7,-1,6],[.16,.08,1],[46,42]],caseTop:[[6.5,8,8],[.18,-.05,1],[46,30]],rearIO:[[-13,9,3],[-1,.1,.06],[15,14]],pumpv:[[0,13.4,1],[.05,-.2,1],[12,10]],aio:[[2,9,8],[.45,-.1,1],[34,28]],fpan:[[8,-12,.5],[.05,-.2,1],[12,11]], // [目标点(主板坐标), 方向, 要装进画面的宽高]
 board:[[0,0,0],[0,-.5,1],[27,33]],socket:[[SX,SY,1],[.12,-.75,1],[13,12]],ram:[[5.7,RY,1],[.25,-.5,1],[12,18]],m2:[[-4,M2Y,.5],[.1,-.8,1],[14,9]],
 case:[[6.4,-4.6,8],[.2,.13,1],[52,58]],caseBoard:[[0,0,2],[.16,.05,1],[33,36]],pcie:[[-2,-5,5],[.45,.45,1],[30,20]],pan:[[8.6,-13.4,.5],[.05,-.25,1],[9,8]],atx:[[11,4,1],[.35,.1,1],[14,14]],eps:[[-8.5,13.6,1],[.1,-.1,1],[13,11]],gpw:[[4,-4,13],[.35,.25,1],[24,16]],usb:[[11,-3,1],[.35,.1,1],[12,12]],fan:[[1.2,14,1],[.1,-.15,1],[13,11]],sfan:[[2,-14,1],[.1,.1,1],[14,10]],
 cooler:[[SX,SY,8],[.75,-.1,1],[28,28]],under:[[SX,SY,15],[.1,-.45,1],[20,18]],psu:[[2,-22,8],[.35,.25,1],[40,22]],rear:[[-14,-4.6,8],[-1,.12,.42],[34,50]],rearTop:[[-13,5,5],[-1,.15,.5],[22,20]],rearPsu:[[-14,-22,9],[-1,.15,.5],[20,14]],btn:[[20,18,12],[.3,.7,1],[20,14]],led:[[10.5,12.4,0],[.1,-.05,1],[7,6]]};
let vw='board',yaw=0,pit=0,zoom=1,cur=null;const BM=()=>board.matrixWorld;
function goal(){const v=VW[vw]||VW.board,desk=bt<.5&&!/^(case|rear|psu|btn)/.test(vw);let[t,d,f]=v,tg=V(...t),dir=V(...d).normalize();if(desk)dir=V(d[0],Math.min(d[1],-.42),1).normalize();
 const m=new T.Matrix4().compose(desk?DP:CP,desk?DQ:CQ,V(1,1,1));tg.applyMatrix4(m);dir.transformDirection(m);
 const sp=new T.Spherical().setFromVector3(dir);sp.theta+=yaw;sp.phi=Math.max(.12,Math.min(desk?1.35:1.62,sp.phi+pit));dir.setFromSpherical(sp);
 const h=Math.tan(cam.fov*Math.PI/360),dist=Math.max(f[1]/2/h,f[0]/2/(h*cam.aspect))*zoom+3;return{t:tg,p:tg.clone().addScaledVector(dir,dist)}}
let DP,CP,DQ,CQ;
let bt=0,bto=0;
/* ---------- 同步 ---------- */
const put=(id,vis,k=0,rot=0,o={})=>{const p=P[id];if(!p)return;p.on=vis;if(vis&&p.k>1.5){p.k=o.from??1.25;p.rot=o.r0??rot}p.to=vis?k:1.6;p.rotTo=rot};
function sync(s,q,w,p){S=s;Q=q;W=w;post=p;if(!ready)return;const h=(it)=>W&&W.it==it;buildGpu(q.gpu.len);
 bto=s.board?1:0;if(bt<0)bt=bto;P.plate.to=s.lever?-1.95:0;P.lev.to=s.lever?1.7:0;if(!s.cpu&&!s.lever)P.plate.to=0;
 put('cpu',s.cpu||h('cpu')&&W.t,s.cpu?0:1,h('cpu')&&!s.cpu?-(W.rot||0)*Math.PI/2:0);
 const pn=s.paste||0;put('paste',pn>0&&!s.cooler&&s.cpu,0);P.paste.b.scale.set(...[[.1,.1,.1],[.42,.42,.24],[.2,.2,.14],[1.35,1.1,.5]][pn]);
 put('cooler',s.cooler||h('cooler')&&W.t,s.cooler?(s.scr[0]+s.scr[1]<4?.01:0):W?.look?1.2:.5,h('cooler')&&!s.cooler&&W.look?-2.6:s.uneven?.035:0);P.film.visible=P.tab.visible=!!s.film&&!s.cooler;P.cooler.scr.forEach((g,i)=>g.position.z=.7-(s.cooler?s.scr[i]*.35:0));
 for(const k in RX){const hv=h('ram')&&W.slot==k,v=s.ram[k];put(k,v||hv,v==2?0:v==1?.09:1,hv&&W.flip&&v<1?Math.PI:0)}
 put('m2',s.m2||h('m2')&&W.t,s.m2?0:.8,s.m2==2?0:-.42);put('hs',s.hs||h('hs')&&W.t,s.hs?0:.8,0);
 P.gpu.base.y=(s.gpu||W?.t)=='pcie2'?PC2:PC1;put('gpu',s.gpu||h('gpu')&&W.t,s.gpu?(s.gseat==2?0:.05):1);if(q.gpu.len){P.gpw.base.y=P.gpu.base.y-.9;P.gpw.cab.position.y=P.gpu.base.y-PC1}
 const wc=!!q.cool.aio;P.air.visible=!wc;P.aio.visible=wc;P.film.visible=P.tab.visible=!!s.film&&!s.cooler;put('rad',!!(s.rad||h('rad')&&W.t),s.rad?0:1);P.hose.visible=!!s.rad&&!!s.cooler;P.panel.visible=!!s.panel;P.lanT.visible=!!s.lan;put('usbk',!!(s.usbk||h('usbk')&&W.t),s.usbk?0:1);put('lan',!!(s.lan||h('lan')&&W.t),s.lan?0:1);{const nh=wc?[4,14,8]:[0,11,5];if(P.cfan.h[0]!=nh[0]){P.cfan.h=nh;P.cfan.at=''}}
 for(const k of['atx','eps','usb','sfan','fp','cfan','gpw','pump']){const on=s[k],hv=h(k)&&W.t,half=(k=='atx'||k=='eps'||k=='gpw')&&on==1;put(k,on||hv,on?(half?.12:0):1);if(k=='sfan'||k=='cfan'){const t=on||W?.t,c=t=='CPU_FAN';P[k].base.set(1.2,c?14.4:-14.4,1);if(P[k].at!=t&&on){P[k].at=t;P[k].mk(1.2,c?14.4:-14.4,1)}}const tb=k=='gpw'?P.gpw.cab:P[k].tube;const ms=P.mess[k],bad=ms&&on&&s.rt[k];tb.visible=!!on&&!bad;if(ms){ms.visible=!!bad;if(k=='gpw')ms.position.y=P.gpu.base.y-PC1}}
 put('psu',s.psu||h('psu')&&W.t,s.psu?0:1,(h('psu')&&!s.psu?W.flip:s.flip)?Math.PI:0);P.cov.forEach(o=>o.visible=!!s.covers);
 const hp=s.hdmi||(h('hdmi')?(W.t=='HDMI_GPU'?'gpu':W.t=='HDMI_MB'?'mb':''):'');if(hp){const y=hp=='gpu'?(s.gpu=='pcie2'?PC2:PC1)-.5:12.6,z=hp=='gpu'?3.4:2;P.hdmi.base.set(hp=='gpu'?-13.6:-12.6,y,z);if(P.hdAt!=hp){P.hdAt=hp;tubeTo(P.hdmiT,hp=='gpu'?-13.6:-12.6,y,z,.3)}}
 put('hdmi',!!(s.hdmi||h('hdmi')&&W.t),s.hdmi?0:1);P.hdmiT.visible=!!s.hdmi;put('ac',s.ac||h('ac')&&W.t,s.ac?0:1);P.acT.visible=!!s.ac;P.sw.rotation.z=s.sw?.16:-.16;
 cas.visible=true;P.mbbox.visible=!s.board;kick()}
const ease=(a,b,d,r)=>{const x=1-Math.exp(-d*r);return Math.abs(b-a)<.0015?b:a+(b-a)*x};
let last=0,still=0;
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
function frame(n){raf=0;const d=calm()?9:Math.min(.05,(n-last)/1000||.016);last=n;let mv=0;const go=(o,k,b,r)=>{const v=ease(o[k],b,d,r);if(v!==o[k]){o[k]=v;mv=1}};
 const box0={bt};go(box0,'bt',bto,3.2);bt=box0.bt;{const e=bt;board.position.lerpVectors(DP,CP,e);board.position.y+=Math.sin(e*Math.PI)*26;board.quaternion.slerpQuaternions(DQ,CQ,e)}
 for(const id of['plate','lev'])go(P[id],'a',P[id].to,7);P.plate.g.rotation.x=P.plate.a;P.lev.g.rotation.x=P.lev.a;
 for(const id in P){const p=P[id];if(!p.g||p.to==null||p.dir==null)continue;if(p.k!=9){go(p,'k',p.to,p.to==0||p.to<.2?6.5:9);go(p,'rot',p.rotTo,9)}const vis=p.on||(p.k<1.5&&p.k!=9);p.g.visible=!!vis;if(!vis){p.k=9;continue}p.g.position.copy(p.base).addScaledVector(p.dir,p.far*p.k);if(p.ax=='x')p.in.rotation.set(p.rot,0,0);else if(p.ax=='y')p.in.rotation.set(0,p.rot,0);else p.in.rotation.set(0,0,p.rot)}
 // 通电效果
 const on=S&&S.on&&post,run=on&&!calm();ledT+=d;if(on){mv=1}const sp=run?d*22:0;if(run){if(S.cfan){P.cooler.fan.userData.ro.rotation.z+=sp;if(S.rad)P.rad.f.forEach(f=>f.userData.ro.rotation.z+=sp)}if(S.sfan)P.cf.forEach(f=>f[0].userData.ro.rotation.z+=sp*.8);if(S.gpu&&S.gpw==2)(P.gpu.fans||[]).forEach(f=>f.userData.ro.rotation.z+=sp*.7);P.psu.fan.userData.ro.rotation.z+=sp*.5}
 const gl=on?1.1:0;if(M.glow.emissiveIntensity!=gl)M.glow.emissiveIntensity=gl;P.btn.material.emissiveIntensity=on?1.5:0;const sq=['CPU','DRAM','VGA','BOOT'],st=on?Math.floor(ledT/.55):-1;sq.forEach((k,i)=>{const lit=on&&(post.led==k?st>=i:st==i&&(!post.led||i<sq.indexOf(post.led)));P.led[k].emissiveIntensity=lit?2.4:0});
 // 镜头
 const g=goal();if(!cur){cur=g}else{const r=drag?18:5.5,a=cur.p.distanceTo(g.p)+cur.t.distanceTo(g.t);if(a>.02){const x=1-Math.exp(-d*r);cur.p.lerp(g.p,x);cur.t.lerp(g.t,x);mv=1}}cam.position.copy(cur.p);cam.lookAt(cur.t);
 ren.render(scn,cam);for(const f of subs)f();still=mv?0:still+1;if(still<3)kick()}
const subs=[];function kick(){still=0;if(!raf&&ready&&cv.clientWidth)raf=requestAnimationFrame(frame)}
function size(){const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;ren.setPixelRatio(Math.min(2,devicePixelRatio||1));ren.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();cur=null;kick()}
function look(v,keep){if(v==vw&&keep)return;vw=v;yaw=pit=0;zoom=1;kick()}
/* 手势 */
let drag=null,pts=new Map(),pd=0,moved=0,onTap=null;
function gest(){cv.addEventListener('pointerdown',e=>{pts.set(e.pointerId,[e.clientX,e.clientY]);cv.setPointerCapture(e.pointerId);drag=1;if(pts.size==1)moved=0});
 cv.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];p[0]=e.clientX;p[1]=e.clientY;moved+=Math.abs(dx)+Math.abs(dy);if(pts.size==1){if(moved<5)return;yaw-=dx*.007;pit-=dy*.007;yaw=Math.max(-2.6,Math.min(2.6,yaw));pit=Math.max(-1.2,Math.min(1.2,pit))}else{const[a,b]=[...pts.values()],D=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd)zoom=Math.max(.35,Math.min(1.8,zoom*pd/D));pd=D;moved=99}kick()});
 const up=e=>{if(!pts.delete(e.pointerId))return;if(pts.size<2)pd=0;if(!pts.size){drag=null;if(e.type=='pointerup'&&moved<9){const id=pickAt(e.clientX,e.clientY);if(id)onTap?.(id)}}};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
 cv.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.max(.35,Math.min(1.8,zoom*Math.exp(e.deltaY*.0012)));kick()},{passive:false})}
function pickAt(x,y){const r=cv.getBoundingClientRect(),rc=new T.Raycaster(),m=new T.Vector2((x-r.left)/r.width*2-1,-(y-r.top)/r.height*2+1);rc.setFromCamera(m,cam);for(const h of rc.intersectObjects([board,cas,P.mbbox],true)){let o=h.object,v=1;for(let p=o;p;p=p.parent)if(!p.visible)v=0;if(!v)continue;while(o&&!o.userData.id)o=o.parent;if(o)return o.userData.id}return null}
/* 目标点在屏幕上的位置 */
const TG={AIO_PUMP:[-2.1,14.4,1],USB_R:[-12.8,10.6,2],LAN:[-12.8,7.1,2],RAD_TOP:[9.6,16.6,17],RAD_REAR:[-12,10,15],RAD_LOW:[13,-15,14],HOLE_TL:[-9,17.2,-1],HOLE_R1:[14.7,6.5,-1],HOLE_R2:[14.9,-3.4,0],HOLE_R3:[14.8,-10.6,-1],HOLE_B:[6,-17,-1],TIE_BACK:[20,4,-1],TIE_FAN:[23.6,11,8],TIE_VENT:[-5,-27,15],PANEL:[6.5,-4,20.5],f_eps2:[3,8,16.5],f_atx2:[16,1,10],f_gpw2:[1,-9,17.5],socket:[SX,SY,.8],RAM:[5.7,RY+3,1],A1:[RX.A1,RY+6,.9],A2:[RX.A2,RY+2,.9],B1:[RX.B1,RY-2,.9],B2:[RX.B2,RY-6,.9],M2_1:[-3.4,M2Y,.8],pcie1:[-4.6,PC1,1.1],pcie2:[-4.6,PC2,1.1],ATX24:[11.5,5.6,1],EPS:[-9,14.4,1],CPU_FAN:[1.2,14.4,1],SYS_FAN:[1.2,-14.4,1],F_PANEL:[9.2,-14.35,1],USB3:[11.5,-3,1],HDMI_MB:[-12.6,12.6,2],HDMI_GPU:[-13.6,PC1-.5,3.4],AC:[-14.2,-21.6,12],CASE:[0,0,0],PSU_BAY:[-5.9,-22.8,15],CAGE:[20,-22.8,15],f_cooler:[SX-1,SY,15.8],f_ram:[5.7,RY,4],f_gpu:[1,-5,14],f_m2:[1.6,M2Y,1.4],f_psu:[-5.9,-22.8,15.8],f_atx:[12.4,5.6,3],f_eps:[-9,15.4,3],f_cfans:[24,-4,16],f_led:[10.3,12.6,.3],COV:[-14.2,-4,7],SW:[-14,-21.6,14.5],BTN:[24,19.6,14],LEV:[SX+3,SY-2,1]};
function at(t){if(!ready)return null;let p=TG[t];if(t=='GPU_PWR')p=[P.gpu.px||0,P.gpu.base.y-.9,14];if(t=='HDMI_GPU')p=[-13.6,P.gpu.base.y-.5,3.4];if(!p)return null;const v=V(...p),c=['CASE','PSU_BAY','CAGE','AC','f_psu','f_cfans','COV','SW','BTN','PANEL','TIE_VENT'].includes(t);v.applyMatrix4(c?cas.matrixWorld:board.matrixWorld).project(cam);const r=cv.clientWidth,h=cv.clientHeight;return{x:(v.x+1)/2*r,y:(1-v.y)/2*h,ok:v.z<1&&Math.abs(v.x)<1.02&&Math.abs(v.y)<1.02}}
/* 小图：把零件单独拍一张 */
function thumbs(w=150,h=130,only){const o={},r=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.setSize(w,h,false);r.outputEncoding=T.sRGBEncoding;const sc=new T.Scene();sc.environment=null;sc.add(new T.HemisphereLight('#fff','#9aa4b8',1.1));const L=new T.DirectionalLight('#fff',1.4);L.position.set(-3,6,8);sc.add(L);const c=new T.PerspectiveCamera(30,w/h,.1,400);
 const sh=(id,src,dir)=>{if(only&&!only.includes(id))return;const g=src.clone(true);g.visible=true;const hid=[];g.traverse(o=>{if(!o.visible)hid.push(o)});hid.forEach(o=>o.removeFromParent());g.position.set(0,0,0);g.rotation.set(0,0,0);const w=new T.Group();w.add(g);sc.add(w);w.updateMatrixWorld(true);const b=new T.Box3().setFromObject(w),m=b.getCenter(V(0,0,0)),s=b.getBoundingSphere(new T.Sphere()).radius;c.position.copy(m).addScaledVector(V(...dir).normalize(),s/Math.sin(15*Math.PI/180)*.92);if(Math.abs(dir[2])>.9&&!dir[1])c.up.set(0,1,0);c.lookAt(m);r.render(sc,c);o[id]=r.domElement.toDataURL();sc.remove(w)};
 sh('cpu',P.cpu.in,[.2,-.5,1]);sh('ram',P.A2.in,[1,-.25,.45]);sh('m2',P.m2.in,[.1,-.6,1]);sh('hs',P.hs.in,[.1,-.6,1]);const keep=[P.film,P.tab,P.air,P.aio].map(x=>x.visible);P.film.visible=P.tab.visible=false;P.air.visible=true;P.aio.visible=false;sh('cooler',P.cooler.in,[.9,.35,.75]);P.air.visible=false;P.aio.visible=true;sh('cooler_w',P.cooler.in,[.5,-.7,.8]);sh('rad',P.rad.in,[.35,-.8,.7]);sh('usbk',P.usbk.in,[.8,.7,.7]);sh('lan',P.lan.in,[.8,.7,.7]);sh('psu',P.psu.in,[.45,.4,1]);sh('gpu',P.gpu.in,[.35,-.75,1]);sh('board',pcbG,[.15,-.45,1]);if(only){const v=P.panel.visible;P.panel.visible=false;sh('case',cas,[.5,.22,1]);P.panel.visible=v}for(const k of['atx','eps','usb','sfan','cfan','pump','fp','gpw'])sh(k,P[k].in,[.75,.8,-1]);sh('hdmi',P.hdmi.in,[1,.6,.8]);sh('ac',P.ac.in,[1,.6,.8]);[P.film,P.tab,P.air,P.aio].forEach((x,i)=>x.visible=keep[i]);r.dispose();r.forceContextLoss?.();return o}
function init(canvas){T=window.THREE;T.ColorManagement.legacyMode=false;cv=canvas;ren=new T.WebGLRenderer({canvas:cv,antialias:true});ren.outputEncoding=T.sRGBEncoding;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=1.05;scn=new T.Scene();scn.background=new T.Color('#2450c4');scn.fog=new T.Fog('#2450c4',150,330);cam=new T.PerspectiveCamera(32,1,1,600);
 DP=V(0,-25,70);CP=V(0,0,0);DQ=new T.Quaternion().setFromEuler(new T.Euler(-Math.PI/2,0,0));CQ=new T.Quaternion();
 mats();const es=new T.Scene();es.background=new T.Color('#aebad6');const lm=(c,i)=>new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i)});const e=(w,h,x,y,z,c,i)=>{const o=new T.Mesh(new T.PlaneGeometry(w,h),lm(c,i));o.position.set(x,y,z);o.lookAt(0,0,0);es.add(o)};e(8,8,0,10,2,'#fff',5);e(5,9,-10,3,4,'#fff',3);e(5,9,10,2,6,'#dfe8ff',2);e(14,3,0,-8,0,'#3d62cf',1);const pm=new T.PMREMGenerator(ren);scn.environment=pm.fromScene(es,.04).texture;
 scn.add(new T.HemisphereLight('#ffffff','#8ea6e6',.25));const L=new T.DirectionalLight('#fff6e8',1.7);L.position.set(-38,70,90);L.target.position.set(4,-6,20);L.castShadow=true;L.shadow.mapSize.set(2048,2048);Object.assign(L.shadow.camera,{left:-70,right:70,top:70,bottom:-70,near:10,far:260});L.shadow.bias=-.0006;L.shadow.normalBias=.06;scn.add(L,L.target);
 buildDesk();buildBoard();buildParts();buildCase();ready=1;gest();new ResizeObserver(size).observe(cv);buildGpu(29);cas.updateMatrixWorld(true);size();return thumbs()}
return{thumbs,init,sync,look,kick,at,pickAt,size,snap(){bt=bto;cur=null;for(const id in P){const p=P[id];if(p.dir){p.k=p.on?p.to:9;p.rot=p.rotTo}if(p.a!=null)p.a=p.to}kick()},boot(){ledT=0},set tap(f){onTap=f},onframe:f=>subs.push(f),get view(){return vw},get moving(){return still<1},dbg:()=>({yaw,pit,zoom,k:Object.fromEntries(Object.entries(P).filter(x=>x[1].dir).map(([a,b])=>[a,+b.k.toFixed(2)]))})}})();

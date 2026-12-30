/* 衣服、颜色、点评规则、画人台。一身衣服 o：{outer:[款,色,图案], top:[款,色,图案], bot:[款,色], shoe:[款,色], acc:[款,色], fit 上衣松紧 0-2, len 上衣长短 0-2, tuck 塞进去, rise 腰高 0-1, pl 裤长 0-2} */
self.W=(()=>{
const C={w:['白','#f7f6f2',1],cr:['米白','#eadfc8',1],lg:['浅灰','#c3c6ca',1],mg:['中灰','#8a8e94',1],ch:['炭灰','#45494f',1],bk:['黑','#1d1e22',1],nv:['藏青','#1f2c4c',1],dn:['牛仔蓝','#4a6c99',1],kh:['卡其','#c2a878',1],cm:['驼色','#b27a45',1],br:['深棕','#5a3a28',1],lb:['浅蓝','#a9c6e6',0],bl:['亮蓝','#1f62d0',0],gr:['墨绿','#1f4d3c',0],ol:['橄榄绿','#73733c',0],ye:['芥末黄','#d8a327',0],or:['砖橙','#c65d32',0],rd:['正红','#c62828',0],wn:['酒红','#6d1f32',0],pk:['粉','#e8a9b6',0],pu:['紫','#6b4a8c',0]};
// 名字, 正式度 0-4, 保暖, 其他
const IT={outer:{'':['不穿',null,0],blazer:['西装外套',3,2,250],denim:['牛仔外套',1,2,206],cardi:['开衫',2,2,244],trench:['风衣',3,2.5,345],coat:['大衣',3,5,340],puffer:['羽绒服',1,6,236]},
 top:{tee:['T 恤',0,1],polo:['Polo 衫',1,1],shirt:['衬衫',3,1.5],knit:['针织衫',2,3],turtle:['高领衫',2,3],hood:['卫衣',0,3]},
 bot:{jeans:['直筒牛仔裤',1,1.5,1],slim:['修身裤',2,1.5,0],chino:['休闲裤',2,1.5,1],suit:['西裤',3,1.5,1],wide:['阔腿裤',2,1.5,2],shorts:['短裤',0,0,1],skirt:['半裙',2,.5,2]},
 shoe:{sneak:['运动鞋',1,0],canvas:['帆布鞋',0,0],loafer:['乐福鞋',3,0],oxford:['系带皮鞋',4,0],boot:['短靴',2,.5]},
 acc:{'':['不戴',null,0],scarf:['围巾',null,1.5],cap:['棒球帽',0,0]}};
const PAT={'':'纯色',st:'条纹',ck:'格子',pr:'印花'};
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255),lum=c=>{const[r,g,b]=rgb(C[c][1]).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4),y=.2126*r+.7152*g+.0722*b;return y>.008856?116*Math.cbrt(y)-16:903.3*y},hue=c=>{const[r,g,b]=rgb(C[c][1]),M=Math.max(r,g,b),d=M-Math.min(r,g,b);if(!d)return 0;const h=M==r?(g-b)/d%6:M==g?(b-r)/d+2:(r-g)/d+4;return(h*60+360)%360},sat=c=>{const v=rgb(C[c][1]),M=Math.max(...v);return M?(M-Math.min(...v))/M:0},hd=(a,b)=>{const d=Math.abs(a-b)%360;return Math.min(d,360-d)};
const base={outer:['','nv',''],top:['tee','w',''],bot:['jeans','dn'],shoe:['sneak','w'],acc:['','cm'],fit:1,len:1,tuck:0,rise:1,pl:1};
const mk=o=>({...JSON.parse(JSON.stringify(base)),...JSON.parse(JSON.stringify(o||{}))});
const waist=o=>o.rise?190:212,hem=o=>o.tuck?waist(o)+3:[206,232,262][o.len],ratio=o=>(hem(o)-78)/352;
const parts=o=>[...(o.outer[0]?[['outer',o.outer[1],3]]:[]),['top',o.top[1],o.outer[0]?1:2.5],['bot',o.bot[1],3],['shoe',o.shoe[1],.5],...(o.acc[0]?[['acc',o.acc[1],.5]]:[])];
const forms=o=>['outer','top','bot','shoe','acc'].map(k=>IT[k][o[k][0]][1]).filter(v=>v!=null),avgF=o=>{const f=['outer','top','bot','shoe'].map(k=>IT[k][o[k][0]][1]).filter(v=>v!=null);return f.reduce((a,b)=>a+b,0)/f.length};
const warm=o=>['outer','top','bot','shoe','acc'].reduce((a,k)=>a+IT[k][o[k][0]][2],0);
const suit=o=>o.outer[0]=='blazer'&&o.bot[0]=='suit'&&o.outer[1]==o.bot[1];
function groups(o){const g=[];for(const[,c,a]of parts(o))if(!C[c][2]){const h=hue(c),f=g.find(q=>hd(q.h,h)<36);if(f){f.a+=a;if(!f.c.includes(c))f.c.push(c)}else g.push({h,a,c:[c],s:sat(c)})}return g}
// 点评：k 方面，s good / bad / tip
function judge(o){const n=[],add=(k,s,t)=>n.push({k,s,t}),g=groups(o),nm=q=>q.c.map(c=>C[c][0]).join('、');
  if(!g.length)add('颜色','good','全是中性色，怎么搭都不会乱。想要一点精神，可以在小件上加一个颜色。');else if(g.length==1)add('颜色','good',`${nm(g[0])}是主角，其他是中性色，一眼就知道看哪里。`);else if(g.length==2){const[a,b]=g;if(a.a>=2.5&&b.a>=2.5&&hd(a.h,b.h)>60)add('颜色','bad',`${nm(a)}和${nm(b)}面积差不多，两个都想当主角。留一个，另一个缩小，或换成中性色。`);else add('颜色','good',`${nm(a)}和${nm(b)}一大一小，有主有次。`)}else add('颜色','bad',`有 ${g.length} 种抢眼的颜色：${g.map(nm).join('，')}。减到一两种会清楚很多。`);
  const big=[o.outer[0]?o.outer[1]:null,o.top[1],o.bot[1]].filter(Boolean),L=big.map(lum),df=Math.max(...L)-Math.min(...L),same=new Set(big).size==1;
  if(same)add('深浅','tip','从头到脚一个颜色，显得利落。这种穿法靠料子和版型撑，注意让它们有区别。');else if(Math.max(...L)<38)add('深浅','bad','几件都很深，却不是同一个颜色，远看黑成一片。让其中一件亮起来。');else if(df<14&&dE(big)<34)add('深浅','bad','几件衣服深浅太接近，又不是同一个颜色，看上去像没配好。让其中一件明显深一些或浅一些。');else add('深浅','good',df>55?'深浅对比强，轮廓清楚，显得精神。':'深浅有层次，看着柔和。');
  const r=ratio(o);add('比例',r>.47?'bad':'good',r>.47?'上衣盖过胯，看起来上半身长、腿短。塞进去，或换短一点的上衣。':r>.41?'上下差不多对半，日常够用。把上衣塞进去，腿会显得更长。':'腰线清楚，下半身占得多，显得腿长。');
  const f=o.top[0]=='hood'?Math.max(1,o.fit):o.fit,b=IT.bot[o.bot[0]][3];if(f==2&&b==2&&!o.tuck)add('廓形','bad','上下都很宽，又看不到腰，人被衣服淹没了。收紧一头，或把上衣塞进去。');else if(f==0&&b==0)add('廓形','tip','上下都贴身，线条清楚，但也最挑场合和舒适度。');else add('廓形','good',f!=b?'一松一紧，有对比。':'松紧适中，很平衡。');
  const F=forms(o),d=Math.max(...F)-Math.min(...F);add('正式度',d>2?'bad':'good',d>2?`最正式和最随意的差了 ${d} 级，像从两套衣服里拼出来的。换掉其中一头。`:avgF(o)>=2.6?'整套偏正式，彼此合得来。':avgF(o)>=1.5?'介于正式和休闲之间，多数场合都行。':'整套休闲，彼此合得来。');
  if(o.outer[2]&&o.top[2])add('图案','bad','外套和里面都有图案，互相抢。留一个，另一个换纯色。');else if(o.outer[2]||o.top[2])add('图案','good','只有一处图案，刚好当重点。');
  if(['','cap'].includes(o.acc[0])==false&&!C[o.acc[1]][2]||big.includes(o.shoe[1]))add('呼应','good',big.includes(o.shoe[1])?`鞋子的${C[o.shoe[1]][0]}在身上也出现了，前后呼应。`:'小件上的颜色成了点睛的地方。');
  return n}
// 几件之间最大的色差（CIELAB）。深浅接近但颜色差得远，不算糊
const lab=c=>{const[l,k,h]=LCH(c),t=h*Math.PI/180;return[l,k*Math.cos(t),k*Math.sin(t)]},dE=a=>Math.max(...a.flatMap(x=>a.map(y=>{const p=lab(x),q=lab(y);return Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])})));
const bads=o=>judge(o).filter(v=>v.s=='bad');
/* ---------- 画 ---------- */
let id=0;
const pt=(p,k)=>p.map(([x,y])=>`${100+x*k} ${y}`);
function sym(p){return'M'+p.map(([x,y])=>`${100+x} ${y}`).join('L')+'L'+p.slice().reverse().map(([x,y])=>`${100-x} ${y}`).join('L')+'z'}
function cloth(d,c,pat,o={}){const u='c'+(++id),dk=lum(c)<35;return`<clipPath id="${u}"><path d="${d}"/></clipPath><path d="${d}" fill="${C[c][1]}" stroke="${dk?'#0006':'#0003'}" stroke-width="1.2" stroke-linejoin="round"/><g clip-path="url(#${u})">${pat=='st'?Array.from({length:24},(_,i)=>`<path d="M20 ${84+i*9}H180" stroke="${lum(c)>50?'#1f2c4c':'#f7f6f2'}" stroke-width="2.6"/>`).join(''):pat=='ck'?Array.from({length:14},(_,i)=>`<path d="M${30+i*11} 60V360M20 ${70+i*20}H180" stroke="${dk?'#fff':'#000'}" stroke-width="3" opacity=".2"/>`).join(''):pat=='pr'?Array.from({length:40},(_,i)=>`<circle cx="${48+(i%6)*21+(i/6|0)%2*10}" cy="${92+(i/6|0)*24}" r="5" fill="${['#e2553d','#ffd34d','#2a9d8f'][i%3]}"/>`).join(''):''}<path d="M112 60H190V440H112z" fill="#000" opacity="${dk?.2:.08}"/>${o.in||''}</g>`}
const arm=(s,e,w,c)=>{const y=e?150:226,x=e?100+s*51:100+s*53;return`<path d="M${100+s*38} 97Q${100+s*50} ${e?120:150} ${x} ${y}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="butt" stroke-linejoin="round"/>`};
const sleeve=(c,w,sh)=>[-1,1].map(s=>arm(s,sh,w+2,lum(c)<35?'#0009':'#0004')+arm(s,sh,w,C[c][1])).join('');
function fig(o,dx=0){const sk='#d9b08c',W0=waist(o),H=hem(o),e=[3,8,17][o.fit],tk=o.top[0],oc=o.outer[0],bk=o.bot[0],be={slim:[22,8],jeans:[27,5],chino:[27,5],suit:[28,5],wide:[42,1]}[bk],A=[404,424,433][o.pl];let s='';
  s+=`<ellipse cx="100" cy="446" rx="70" ry="9" fill="#3b1020" opacity=".18"/>`;
  s+=`<path d="M80 240L82 432H97L99 250L101 250L103 432H118L120 240z" fill="${sk}"/>`; // 腿
  // 鞋
  for(const k of[-1,1]){const X=100+k*16,c=o.shoe[1],t=o.shoe[0];const st='stroke="#0005" stroke-width="1"';if(t=='boot')s+=`<rect x="${X-10}" y="398" width="20" height="40" rx="4" fill="${C[c][1]}" ${st}/>`;s+=`<path d="M${X-11} 442V430Q${X-9} 420 ${X} 420Q${X+9} 420 ${X+11} 430V442z" fill="${C[c][1]}" ${st}/>`;s+=t=='sneak'||t=='canvas'?`<rect x="${X-13}" y="438" width="26" height="${t=='sneak'?8:5}" rx="3" fill="#fff" ${st}/><path d="M${X-5} 427H${X+5}M${X-6} 432H${X+6}" stroke="${lum(c)>60?'#8a8e94':'#fff'}" stroke-width="1.6"/>`:`<rect x="${X-12}" y="440" width="24" height="4" fill="#2a1a14"/>${t=='loafer'?`<path d="M${X-8} 430H${X+8}" stroke="#0007" stroke-width="3"/>`:t=='oxford'?`<path d="M${X} 424V434M${X-4} 427H${X+4}M${X-4} 431H${X+4}" stroke="#fff8" stroke-width="1.3"/>`:''}`}
  // 下装
  if(bk=='skirt')s+=cloth(sym([[30,W0],[37,232],[54,338]]),o.bot[1],'',{in:'<path d="M88 215L80 340M112 215L120 340" stroke="#0002" stroke-width="2"/>'});
  else if(bk=='shorts')s+=cloth(`M69 ${W0}H131L138 236L139 314H103L100 256L97 314H61L62 236z`,o.bot[1],'');
  else{const[a,b]=be,h=36+(bk=='wide'?5:0);s+=cloth(`M${100-31} ${W0}H131L${100+h} 236L${100+a} ${A}H${100+b}L101 256H99L${100-b} ${A}H${100-a}L${100-h} 236z`,o.bot[1],'',{in:(bk=='suit'?`<path d="M${100-(a+b)/2} 262V430M${100+(a+b)/2} 262V430" stroke="#0004" stroke-width="1.2"/>`:'')+(bk=='jeans'?'<path d="M100 256V214M74 214Q80 226 90 226M126 214Q120 226 110 226" stroke="#e0a458" stroke-width="1.4" fill="none"/>':'')+(o.pl==2?`<path d="M${100-a} 414q${a-b>12?10:8} 7 ${a-b} 0M${100+b} 414q8 7 ${a-b} 0" stroke="#0005" stroke-width="2" fill="none"/>`:'')})}
  s+=`<path d="M69 ${W0+3}H131" stroke="#0005" stroke-width="5"/>`;
  // 手臂和脖子
  s+=[-1,1].map(k=>arm(k,0,13,sk)+`<circle cx="${100+k*53}" cy="232" r="8" fill="${sk}"/>`).join('')+`<path d="M91 60H109V84H91z" fill="${sk}"/>`;
  const sh=tk=='tee'||tk=='polo';if(!(sh&&oc))s+=sleeve(o.top[1],[17,20,26][o.fit],sh);
  const hx=o.tuck?32+e*.5:34+e;s+=cloth(sym([[12,77],[37+e*.45,87],[37+e,124],[(o.tuck?33:35)+e*.9,(124+H)/2],[hx,H]]),o.top[1],o.top[2],{in:tk=='shirt'?`<path d="M100 84V${H}" stroke="#0004" stroke-width="1.3"/>${[104,126,148,170,192,214].filter(y=>y<H-5).map(y=>`<circle cx="100" cy="${y}" r="1.7" fill="#0007"/>`).join('')}`:tk=='polo'?'<path d="M100 82V116" stroke="#0005" stroke-width="2"/>':tk=='knit'?`<path d="M50 ${H-6}H150" stroke="#0002" stroke-width="9" stroke-dasharray="2 3"/>`:tk=='hood'?`<path d="M80 ${H-46}H120L128 ${H-14}H72z" fill="#0001" stroke="#0003"/>`:''});
  const cl=C[o.top[1]][1],ed='stroke="#0004" stroke-width="1.2"';
  s+=tk=='turtle'?`<rect x="88" y="62" width="24" height="21" rx="4" fill="${cl}" ${ed}/>`:tk=='shirt'||tk=='polo'?`<path d="M88 74L100 86L93 98L82 82zM112 74L100 86L107 98L118 82z" fill="${cl}" ${ed}/>`:tk=='hood'?`<path d="M80 84Q82 64 100 66Q118 64 120 84Q110 98 100 98Q90 98 80 84z" fill="${cl}" ${ed}/><path d="M91 80Q100 90 109 80V70H91z" fill="${sk}"/><path d="M95 96v20M105 96v20" stroke="#fff9" stroke-width="2"/>`:`<path d="M87 76Q100 94 113 76" fill="${sk}" ${ed}/>`;
  // 外套，敞开
  if(oc){const c=o.outer[1],Y=IT.outer[oc][3],q=oc=='puffer'?16:oc=='coat'?13:10,x=Math.max(q,e*.7),pn=k=>`M${100+k*14} 76L${100+k*(41+x*.5)} 87L${100+k*(39+x)} 126L${100+k*(38+x+(Y>300?8:0))} ${Y}H${100+k*(Y>300?17:14)}L${100+k*13} 130z`;s+=sleeve(c,oc=='puffer'?30:24,0);for(const k of[-1,1])s+=cloth(pn(k),c,o.outer[2],{in:oc=='puffer'?Array.from({length:7},(_,i)=>`<path d="M20 ${104+i*20}H180" stroke="#0004" stroke-width="2"/>`).join(''):oc=='denim'?`<path d="M${100+k*20} 112H${100+k*40}V130H${100+k*20}z" fill="none" stroke="#e0a458" stroke-width="1.3"/><path d="M20 ${Y-7}H180" stroke="#0003" stroke-width="2"/>`:oc=='trench'?`<path d="M20 196H180" stroke="#0004" stroke-width="7"/>`:oc=='cardi'?`<path d="M${100+k*17} 90V${Y}" stroke="#0002" stroke-width="7"/>`:`<path d="M${100+k*24} 208H${100+k*42}" stroke="#0004" stroke-width="2.4"/>`});
    if(['blazer','coat','trench'].includes(oc))for(const k of[-1,1])s+=`<path d="M${100+k*13} 74L${100+k*25} 90L${100+k*31} 104L${100+k*24} 108L${100+k*13} 140z" fill="${C[c][1]}" stroke="${lum(c)<35?'#fff5':'#0005'}" stroke-width="1.2"/>`;
    if(oc=='denim'||oc=='puffer')for(const k of[-1,1])s+=`<path d="M${100+k*10} 70L${100+k*24} 76L${100+k*22} 94L${100+k*13} 92z" fill="${C[c][1]}" stroke="#0004" stroke-width="1.2"/>`}
  // 头
  s+=`<ellipse cx="100" cy="42" rx="19" ry="23" fill="${sk}"/><path d="M80 44Q76 14 102 15Q126 16 120 44Q117 30 104 29Q88 32 80 44z" fill="#2c211d"/>`;
  if(o.acc[0]=='cap')s+=`<path d="M79 34Q80 12 100 12Q120 12 121 34z" fill="${C[o.acc[1]][1]}" stroke="#0004"/><path d="M78 34H122Q124 40 100 40Q76 40 78 34z" fill="${C[o.acc[1]][1]}" stroke="#0005"/>`;
  if(o.acc[0]=='scarf')s+=`<path d="M108 80L122 84L118 156H102z" fill="${C[o.acc[1]][1]}" stroke="#0004"/><path d="M80 72Q100 62 120 72Q124 88 100 92Q76 88 80 72z" fill="${C[o.acc[1]][1]}" stroke="#0004"/><path d="M84 80Q100 88 117 78" stroke="#0003" stroke-width="2" fill="none"/>`;
  return`<g transform="translate(${dx} 0)">${s}</g>`}
// 明度、彩度、色相（CIELAB 的 LCh）
const LCH=c=>{const[r,g,b]=rgb(C[c][1]).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4),X=(.4124*r+.3576*g+.1805*b)/.95047,Y=.2126*r+.7152*g+.0722*b,Z=(.0193*r+.1192*g+.9505*b)/1.08883,f=t=>t>.008856?Math.cbrt(t):7.787*t+16/116,A=500*(f(X)-f(Y)),B=200*(f(Y)-f(Z));return[116*f(Y)-16,Math.hypot(A,B),(Math.atan2(B,A)*180/Math.PI+360)%360]};self.LCH=LCH;
return{C,IT,PAT,mk,judge,bads,fig,lum,hue,hd,groups,ratio,waist,avgF,forms,warm,suit,parts}})();
if(typeof module!='undefined')module.exports=self.W;

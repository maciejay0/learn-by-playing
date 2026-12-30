/* 十二个闯关。st 是一步一步：s 屏幕上那一句，m 要提示时箭头指哪，a(附近, q) 能做什么，k(q, dt) 做完没有。q 是这一关自己的数据 */
self.Quest=(()=>{
const{mk,dist,say,snd,fx}=World,G=()=>World.G,hd=(a,b,n=24)=>Math.hypot(a.x-b[0],a.y-b[1])<n,clean=(O,x,y,r)=>O.filter(o=>Math.hypot(o.x-x,(o.y-y)*1.2)>r||o.keep);
const base=(b,seed=3)=>{const p=L[I].p;return clean(World.scatter(b,seed),p[0],p[1],22)};
const near=(n,t)=>n.find(o=>o.t==t);
const L=[
{n:'先停下来',ic:['rock',1,'forest'],b:'forest',h:15.3,p:[256,318],e:'停下来，才看得见来路。记得路就往回走，不记得就留在原地。别顺着沟往下走。',
 set(q){const g=G();g.objs=clean(base('forest'),256,318,26);g.fog=.5},
 st:[{s:'你迷路了，到处都一样。点一下地面，走几步看看。',k:q=>{const p=G().p;G().fog=Math.min(3.4,.6+(p.w||0)/18);if((p.w||0)<46)return 0;const at=[[34,4],[-34,4],[0,36],[0,-34],[46,20],[-46,20]].map(([a,b])=>[p.x+a,p.y+b]).find(([a,b])=>a>214&&a<380&&b>172&&b<366&&['g','h','p','d'].includes(Art.zone('forest',a,b)[0])&&!Art.zone('forest',a,b+12)[0].match(/[wvc]/))||[p.x+34,p.y+4];q.r=mk('rock',at[0],at[1],[0,'forest']);G().objs=clean(clean(G().objs,(p.x+at[0])/2,(p.y+at[1])/2,24),at[0],at[1],24);G().objs.push(q.r);return 1}},
 {s:'越走越慌，越慌越看不清。找块石头坐下来。',m:q=>[q.r.x,q.r.y],a:(n,q)=>near(n,'rock')&&{l:'坐下，喘口气',h:2,on:(t,d)=>{G().fog=Math.max(0,G().fog-d*1.4)},f:()=>{G().fog=0;const p=G().p;for(let i=1,T=[[p.x,p.y-6],[(p.x+322)/2,(p.y+246)/2+6],[322,246],[352,222],[388,213]];i<T.length;i++){const[a,b]=T[i-1],[c,d]=T[i],n=Math.hypot(c-a,d-b)/11;for(let k=0;k<n;k++)G().objs.push(mk('print',a+(c-a)*k/n+(k%2?2:-2),b+(d-b)*k/n))}q.ok=1}},k:q=>q.ok},
 {s:'心静下来了。看地上，有你来时的脚印。',m:()=>[396,212],k:()=>hd(G().p,[396,212],20)}]},
{n:'今晚睡哪里',ic:['flag'],b:'forest',h:16.6,p:[296,292],e:'抬头看枯枝，低头看积水。离溪水远一点，也别睡在山顶。',
 set(q){const g=G();g.objs=clean(clean(clean(clean(clean(base('forest'),214,232,28),262,126,30),372,292,26),346,352,26),300,250,40);g.objs.push(mk('dead',232,222,[],{keep:1}));q.f=[[212,232,'dead'],[262,128,'ridge'],[374,294,'creek'],[346,354,'pit'],[306,244,'ok']].map(([x,y,k])=>mk('flag',x,y,[],{k}));g.objs.push(...q.f)},
 st:[{s:'天快黑了，有五面小旗。挑一处搭帐篷。',m:()=>[306,244],a:(n,q)=>{const f=near(n,'flag');return f&&{l:'睡在这里',h:1.4,f:()=>{q.s=f;q.t=0;q.hut=mk('hut',f.x,f.y+4,['forest',1,true]);const g=G();g.objs=g.objs.filter(o=>o!=f);g.objs.push(q.hut);g.p.hide=1;g.lock=1;q.w=0}}},
  k(q,d){const g=G();if(!q.s)return 0;const f=q.s;q.t+=d;q.h=q.t;g.h0=16.6+Math.min(1,q.t/7)*14.6;const t=q.t;if(t>1&&!q.z){q.z=1;fx('zz',f.x,f.y,4)}const ev=(m,fn)=>{if(t>3.6&&!q.w){q.w=1;say(m,9);fn()}};
   if(f.k=='dead')ev('半夜，枯树断了，砸在帐篷上。',()=>{g.sh=3;snd.n(160,.7,.6,'lowpass');const o=g.objs.find(o=>o.t=='dead'&&hd(o,[232,222],8));if(o)o.rot=-1.45});
   if(f.k=='creek'){g.sky_=t>2.2&&t<6?'rain':'clear';ev('上游下雨，溪水漫上来，东西全泡了。',()=>{snd.n(500,1.2,.4);q.pd=mk('puddle',f.x+4,f.y+3,[],{r0:6});g.objs.push(q.pd)});if(q.pd)q.pd.r0=Math.min(40,q.pd.r0+d*20)}
   if(f.k=='pit'){g.cold=Math.min(.8,t/6);ev('冷空气和水都往低处流。你冻了一夜。',()=>{q.pd=mk('puddle',f.x,f.y+3,[],{r0:8});g.objs.push(q.pd)});if(q.pd)q.pd.r0=Math.min(24,q.pd.r0+d*7)}
   if(f.k=='ridge')ev('山顶风最大。帐篷被吹跑了。',()=>{snd.n(500,1.6,.5,'lowpass');q.fly=1});if(q.fly){q.hut.x+=d*70;q.hut.y-=d*26;q.hut.rot=(q.hut.rot||0)+d*3}
   if(t<7.4)return 0;g.sh=0;g.cold=0;g.sky_='clear';if(f.k=='ok'){g.p.hide=0;return 1}g.objs=g.objs.filter(o=>o!=q.hut&&o!=q.pd);g.p.hide=0;g.lock=0;g.p.x=f.x;g.p.y=f.y+10;g.h0=16.6;q.s=null;q.z=0;q.fly=0;q.pd=null;say('这里不行。换一面旗再试。',5);return 0}}]},
{n:'搭个窝',ic:['hut','forest',3,false],b:'forest',h:15.6,p:[300,294],e:'又小又厚，身下垫高。让你暖和的是你自己，窝只负责不让热量跑掉。',
 set(q){const g=G();g.objs=clean(base('forest',5),300,262,54);q.c=mk('hut',300,262,['forest',1,false],{r:12});g.objs.push(q.c);q.n=0;q.b=0;for(let i=0;i<16;i++){const a=i*2.4,r=36+i*1.8;g.objs.push(mk('pile',300+Math.cos(a)*r,268+Math.sin(a)*r*.85,['forest']))}g.temp=()=>Math.round(2+q.n*.95+q.b*1.4);g.rate=30},
 st:[{s:'今晚只有 2 度。抱落叶，把架子盖厚。',m:q=>{const g=G(),c=g.p.has;if(c&&c[1]>3||c&&!g.objs.some(o=>o.t=='pile'))return[300,262];const o=g.objs.filter(o=>o.t=='pile').sort((a,b)=>dist(a,g.p)-dist(b,g.p))[0];return o?[o.x,o.y]:[300,262]},a:(n,q)=>haul(n,q,()=>{q.n+=2;q.c.a=['forest',q.n>=10?3:q.n>=4?2:1,false];return q.n>=12}),k:q=>q.n>=12},
 {s:'不漏了。再抱两捧，铺在身下。',m:q=>{const g=G(),c=g.p.has;if(c)return[300,262];const o=g.objs.filter(o=>o.t=='pile').sort((a,b)=>dist(a,g.p)-dist(b,g.p))[0];return o?[o.x,o.y]:null},a:(n,q)=>haul(n,q,()=>{q.b++;return q.b>=2}),k:q=>q.b>=2},
 {s:'钻进去试试。',m:()=>[300,262],a:(n,q)=>n.includes(q.c)&&{l:'钻进去',h:.5,f:()=>{G().p.hide=1;fx('zz',300,262,3);q.in=0}},k:(q,d)=>q.in!=null&&(q.in+=d)>2.6}]},
{n:'生火',ic:['fire',0],b:'forest',h:16.8,p:[306,292],e:'火绒、细枝、粗枝、大木头，一级一级来。雨后，干柴在枯树上，不在地上。',
 set(q){const g=G();g.objs=clean(base('forest',7),300,262,50).map(o=>o.t=='branch'?{...o,wet:1}:o);q.r=mk('ash',300,262,[],{r:7});g.objs.push(q.r);g.objs=clean(g.objs.filter(o=>o.t!='dead'),226,224,26);g.objs.push(mk('dead',226,224,[],{keep:1}));for(const[x,y]of[[262,318],[352,262],[318,314]]){g.objs=clean(g.objs,x,y,12);g.objs.push(mk('tinder',x,y))}q.t=0;q.w=0},
 st:[{s:'刚下过雨。找两把干草，再找干的柴。',m:q=>{if(q.t<2){const o=G().objs.find(o=>o.t=='tinder');if(o)return[o.x,o.y]}return[226,224]},a(n,q){const o=n.find(o=>['tinder','branch','dead'].includes(o.t)&&!o.done);if(!o)return null;if(o.t=='tinder')return{l:'薅一把干草',h:.5,f:()=>{q.t++;rm(o);got(['tinder'],o);say(`干草 ${q.t}/2，${q.w?'干柴有了':'还要干柴'}`)}};if(o.t=='branch')return{l:'捡树枝',h:.3,f:()=>{rm(o);snd.bad();say('湿的，点不着。看看没有倒在地上的枯枝。')}};return{l:'掰枯枝',h:1.3,f:()=>{q.w=1;o.done=1;snd.n(900,.15,.3);got(['branch',0],o);say(`咔嚓，脆的，是干柴。${q.t<2?`干草 ${q.t}/2`:''}`)}}},k:q=>q.t>=2&&q.w},
 {s:'东西齐了，回石圈生火。',m:()=>[300,262],a:(n,q)=>n.includes(q.r)&&{l:'生火',f:()=>Mini.fire({ferro:1},()=>{q.r.t='fire';q.ok=1;snd.ok()})},k:q=>q.ok}]},
{n:'找水',ic:['drop'],b:'forest',h:9,p:[268,300],e:'看不见水时，听声音，往低处找。烧到大滚一分钟能杀菌；绿油漆一样的水有毒，煮也没用。',
 set(q){const g=G();g.objs=clean(base('forest',9),280,270,44);q.r=mk('fire',290,262,[],{r:7});g.objs.push(q.r);g.ear=1},
 st:[{s:'渴了。图上有两处水，去找能喝的那处。',m:()=>[380,290],a(n,q){const g=G(),z=near(n,'pond')?'v':wet(g.p);if(z=='v')return{l:'凑近看看',h:.6,f:()=>say('像绿油漆。蓝藻有毒，烧开也去不掉。')};if(z=='w')return{l:'把水壶装满',h:1.2,f:()=>{q.w=1;got(['bottleg'],g.p)}}},k:q=>q.w},
 {s:'看着很清，也不能直接喝。拿回火边。',m:()=>[290,262],a:(n,q)=>n.includes(q.r)?{l:'烧到大滚',h:3,on:()=>{if(Math.random()<.2)fx('smk',290,254,1.2,{s:1})},f:()=>{q.b=1;snd.pick()}}:wet(G().p)=='w'&&{l:'直接喝',f:()=>{snd.bad();say('忍住。上游可能有动物的粪便。')}},k:q=>q.b},
 {s:'放凉了，喝吧。',a:(n,q)=>({l:'喝水',h:1,f:()=>{q.d=1;got(['drop'],G().p)}}),k:q=>q.d}]},
{n:'遇到熊',ic:['bear',0],b:'forest',h:8.4,p:[318,280],e:'熊会追跑的东西。看着它，慢慢往后退。真扑上来，就趴下护住头和脸。',
 set(q){const g=G();g.objs=clean(base('forest',11).filter(o=>Math.abs(o.y-280)>20||o.x<206||o.x>400),318,280,40);q.b=mk('bear',384,274,[],{mad:0,v:0,r:0});g.mobs=[q.b];g.face=()=>[q.b.x,q.b.y];q.t=0},
 st:[{s:'那边有只熊，它也看见你了。怎么离开？',a:(n,q)=>q.go?null:{l:'慢慢退',f:()=>q.go=.42,alt:{l:'转身就跑',f:()=>q.go=1}},k(q,d){const g=G(),b=q.b,p=g.p,r=dist(b,p);q.t+=d;if(q.go){const ok=!World.blk(p.x-7,p.y);World.push(ok?-q.go:-.2*q.go,ok?.04:q.go)}if(p.v>48||r<52)b.mad+=d*(r<52?2.4:1.5);else b.mad=Math.max(0,b.mad-d*.3);b.v=0;if(b.mad>1){b.v=1;const a=Math.atan2(p.y-b.y,p.x-b.x);b.x+=Math.cos(a)*142*d;b.y+=Math.sin(a)*142*d;if(!q.c){q.c=1;snd.n(130,.8,.7,'lowpass')}if(r<16)return fail(q.t<3||p.v>48?'你一跑，它就追，它比你快得多。看着它，慢慢退。':'离得太近，它觉得被你威胁了。慢慢退远。')}else if(q.t>3&&r<150&&Math.sin(q.t)>.4){b.v=1;b.x+=(p.x-b.x)/r*9*d;b.y+=(p.y-b.y)/r*9*d}if(r>112&&b.mad<=.6){World.push(0,0);return 1}return 0}},
 {s:'它转身走了。',k(q,d){const b=q.b;b.away=1;b.vx=1;b.v=1;b.x+=60*d;q.z=(q.z||0)+d;return q.z>2.2}}]},
{n:'打雷了',ic:['bolt'],b:'forest',h:15,p:[262,126],e:'不当最高的，不靠近孤树和水。蹲低，别躺平。最后一声雷过后，再等 30 分钟。',
 set(q){const g=G();g.sky_='storm';g.objs=clean(base('forest',4),300,250,60).filter(o=>!(Art.zone('forest',o.x,o.y)[0]=='h'&&/tree|fir/.test(o.t)));g.objs.push(mk('fir',330,240,[],{lone:1}));g.objs=clean(g.objs,236,262,34);for(const[x,y]of[[220,248],[254,250],[214,272],[256,276],[236,288]])g.objs.push(mk('bush',x,y));q.t=0;q.n=6},
 st:[{s:'打雷了，你站在最高的地方。点个安全点的地方，蹲下。',m:()=>[236,266],a:(n,q)=>({l:'蹲下',h:4,keep:1,on:(t)=>{G().p.lie=0;if(t>1.6&&!q.hit){q.hit=1;const w=where();if(w)bolt(w[0],w[1],1),q.bad=w[2];else bolt(330,240)}},up:()=>{q.hit=0},f:()=>{if(q.bad)return;q.ok=1}}),
  k(q,d){q.t+=d;q.n-=d;if(q.bad){q.x=(q.x||0)+d;return q.x>.5?fail(q.bad):0}if(q.n<0){q.n=7;const p=G().p,z=Art.zone('forest',p.x,p.y)[0];if(z=='h'&&q.t>20){bolt(p.x,p.y);q.bad='山顶上，你就是最高的那个点。快往下走。'}else bolt(330,240)}return q.ok}}]},
{n:'影子找北',ic:['stick'],b:'desert',h:10.5,p:[300,288],e:'影子从西往东走。先放的石头是西，后放的是东，脸朝着北时西在左手。',
 set(q){const g=G();g.objs=clean(base('desert',6),300,262,56);q.c=mk('stick',300,262,[],{r:4});g.objs.push(q.c);q.ro=[70,130,200,290][Math.random()*4|0];q.h=10.5;q.s=[];g.h=()=>q.h;g.under=(x,X,Y,px)=>{const[a,b]=tip(q),n=26;for(let i=0;i<=n;i++)px(300+(a-300)*i/n-X-1,262+(b-262)*i/n-Y-1,3,2,'#5a3f2299');if(q.s.length>1){const[u,v]=q.s;for(let i=-14;i<28;i+=2)px(u[0]+(v[0]-u[0])*i/14-X,u[1]+(v[1]-u[1])*i/14-Y,3,2,'#1f5c3a')}}},
 st:[{s:'画面上方不一定是北。先在影子尖上放一块石头。',m:q=>tip(q),a:(n,q)=>stone(q),k:q=>q.s.length>0},
 {s:'等影子走一段。',m:()=>[300,268],a:(n,q)=>({l:'等两个小时',h:3,on:(t)=>{q.h=10.5+2.5*t/3},up:()=>{q.h=10.5},f:()=>{q.h=13;q.w=1}}),k:q=>q.w},
 {s:'影子挪了。在新的影子尖上再放一块。',m:q=>tip(q),a:(n,q)=>stone(q),k:q=>q.s.length>1},
 {s:'两块石头连成东西线。现在，往北走。',m:q=>{const a=q.ro*Math.PI/180;return[300+Math.sin(a)*60,262-Math.cos(a)*60]},k(q){const p=G().p,x=p.x-300,y=p.y-262;if(q.w==1){q.w=2;p.x=300;p.y=274}if(Math.hypot(x,y)<50)return 0;const a=(Math.atan2(x,-y)*180/Math.PI-q.ro+720)%360;if(a<45||a>315)return 1;p.x=300;p.y=274;snd.bad();say(a<135?'那是东。先放的石头在西边，再想想。':a<225?'正好反了，那是南。':'那是西。先放的石头在西边。',6);return 0}}]},
{n:'星星找北',ic:['zz'],b:'forest',h:22,p:[300,284],e:'勺口两颗星，延长五倍就是北极星。看不见勺子，就找 W 形的仙后座。',
 set(q){const g=G();g.objs=clean(base('forest',5),300,262,50);g.objs.push(mk('fire',330,276,[],{r:7}))},
 st:[{s:'今晚很晴。抬头看看。',a:(n,q)=>({l:'抬头看',f:()=>Mini.star({ra:17,t:'找到像勺子的七颗星。勺口两颗，往前延长五倍，点那颗北极星。',w:'不是这颗。勺子最外面两颗连成线，再往前五倍。'},()=>q.a=1)}),k:q=>q.a},
 {s:'过了几小时，勺子落到山后面了。',a:(n,q)=>({l:'再看一次',f:()=>Mini.star({ra:23,cut:1,t:'勺子看不见了。找 W 形的五颗星，W 的开口对着北极星。',w:'不是这颗。从 W 中间那颗，往开口的方向走。'},()=>q.b=1)}),k:q=>q.b}]},
{n:'让人看见',ic:['heli',0],b:'forest',h:10,p:[300,296],e:'大、亮、整齐。V 是需要帮助，X 是需要医生。站到空地上，两手举成 Y。',
 set(q){const g=G();g.objs=clean(base('forest',5),300,262,62);q.s=[[-24,-22],[-16,-8],[-8,6],[0,20],[8,6],[16,-8],[24,-22]].map(([x,y])=>mk('slot',300+x,254+y));g.objs.push(...q.s);for(let i=0;i<9;i++){const a=i*.72+.3;const x=300+Math.cos(a)*(42+i%3*6),y=262+Math.sin(a)*(40+i%2*6);g.objs=clean(g.objs,x,y,9);g.objs.push(mk('stone',x,y))}},
 st:[{s:'把白石头搬到空地，摆成一个大大的 V。',m:q=>{const g=G();if(g.p.has){const o=q.s.find(o=>!o.on);return[o.x,o.y]}const o=g.objs.filter(o=>o.t=='stone').sort((a,b)=>dist(a,g.p)-dist(b,g.p))[0];return o&&[o.x,o.y]},a(n,q){const g=G(),c=g.p.has,s=c&&q.s.filter(o=>!o.on).sort((a,b)=>dist(a,g.p)-dist(b,g.p))[0];if(s&&dist(s,g.p)<30)return{l:'摆在这里',f:()=>{s.on=1;snd.pick();if(--c[1]<1)g.p.has=null}};const o=near(n,'stone');if(o&&(!c||c[1]<4))return{l:'搬石头',h:.25,f:()=>{rm(o);g.p.has=[['stone'],(c?c[1]:0)+1];snd.pick()}}},k:q=>q.s.every(o=>o.on)},
 {s:'有声音，直升机来了！用镜子晃它。',in(q){const g=G();g.heli={x:180,y:130,z:90};g.p.has=null},a:(n,q)=>({l:'用反光镜',f:()=>Mini.mirror({},()=>q.m=1)}),k(q,d){const h=G().heli;h.x=316+Math.sin(G().T*.5)*100;h.y=130+Math.sin(G().T*.9)*16;return q.m}},
 {s:'它看见你了！',k(q,d){const h=G().heli;h.x+=(300-h.x)*d*1.4;h.y+=(196-h.y)*d*1.4;h.z=Math.max(24,h.z-d*24);q.z=(q.z||0)+d;return q.z>3.4}}]},
{n:'止血',ic:['heart'],b:'forest',h:12,p:[268,214],e:'先看安全，再用力压，一直压到有人来，别松开看。压不住，才在伤口上方扎止血带，记下时间。',
 set(q){const g=G();g.objs=clean(base('forest',8),256,206,46);q.f=mk('lie',240,182,['island'],{keep:1});g.objs.push(q.f);q.r=0;q.t=0},
 st:[{s:'同伴从崖上摔下来，腿在流血。崖上还在掉石头！',m:q=>[q.f.x,q.f.y],a:(n,q)=>dist(q.f,G().p)<30&&{l:'先把他拖开',h:1.6,f:()=>{q.d=1}},k(q,d){q.t+=d;if((q.r-=d)<0){q.r=1.1;q.k=mk('stone',226+Math.random()*30,158,[],{fy:1});G().objs.push(q.k);snd.n(300,.12,.3)}for(const o of G().objs)if(o.fy)o.y+=d*46;G().objs=G().objs.filter(o=>!o.fy||o.y<196);if(!q.d)return 0;q.f.x+=(262-q.f.x)*d*2;q.f.y+=(232-q.f.y)*d*2;G().p.x=q.f.x+14;G().p.y=q.f.y+3;q.dd=(q.dd||0)+d;return q.dd>1.6}},
 {s:'这里安全了。用布压住伤口，按住别松手。',m:q=>[q.f.x,q.f.y],in(q){q.f.x=262;q.f.y=232;G().objs=G().objs.filter(o=>!o.fy)},a:(n,q)=>dist(q.f,G().p)<30&&{l:'用力压住',h:9,keep:1,on:t=>{if(t>4&&!q.h){q.h=1;say('想松手看看？别看，接着压。',4)}},up:t=>{q.h=0;snd.bad();say(t>1?'一松手，血又涌出来了。重新压。':'压住不要松。')},f:()=>q.p=1},k(q){if(!(World.G.T*3%1<.05)||q.p)return q.p;fx('txt',q.f.x+8,q.f.y+16,.8,{a:['drop']});return 0}},
 {s:'止住了。给他盖上外套保暖，等救援。',m:q=>[q.f.x,q.f.y],a:(n,q)=>dist(q.f,G().p)<30&&{l:'盖上外套',h:.8,f:()=>q.w=1},k:q=>q.w}]},
{n:'冻住的湖',ic:['firs'],b:'snow',h:13,p:[276,322],e:'颜色深、有水流、积着雪的冰最薄。能绕就绕。掉下去，就趴着用力踢水，滚上来。',
 set(q){const g=G();g.sky_='snow';g.objs=clean(clean(base('snow',4),276,322,26),418,322,24).filter(o=>Math.hypot((o.x-350)/84,(o.y-318)/62)>1||o.x>424);g.objs.push(mk('flag',418,322));g.cold=.2},
 st:[{s:'小旗在湖对面。走过去。',m:()=>[418,322],k(q,d){const p=G().p,z=Art.zone('snow',p.x,p.y)[0];if(z=='k'){q.c=(q.c||0)+d;if(!q.a){q.a=1;snd.n(2400,.3,.4);say('脚下咔咔响，冰的颜色变深了！',4)}G().sh=1;if(q.c>.9){G().cold=1;G().p.hide=1;snd.n(400,.9,.6);return fail('冰裂了，你掉进了水里。深色的冰最薄，沿着岸绕过去。')}}else{q.c=0;q.a=0;G().sh=0}return hd(p,[418,322],16)}}]}
];
/* 小工具 */
const rm=o=>{const g=G();g.objs=g.objs.filter(q=>q!=o)},got=(a,o)=>{snd.pick();fx('txt',o.x,o.y,.9,{a})};
const wet=p=>{for(const[x,y]of[[0,0],[14,0],[-14,0],[0,14],[0,-14],[20,0],[-20,0]]){const z=Art.zone(G().b,p.x+x,p.y+y)[0];if(z=='w'||z=='v')return z}return''};
function haul(n,q,put){const g=G(),c=g.p.has;if(c&&n.includes(q.c))return{l:'铺上去',h:.3,f:()=>{snd.n(1500,.14,.2);if(put()||--c[1]<1)g.p.has=null}};const o=near(n,'pile');if(o&&(!c||c[1]<4))return{l:'抱落叶',h:.3,f:()=>{rm(o);snd.n(1500,.12,.16);g.p.has=[['pile','forest'],(c?c[1]:0)+1]}}}
const tip=q=>{const r=Math.PI/180,H=(q.h-12)*15*r,d=-12*r,l=35*r,s=Math.sin(l)*Math.sin(d)+Math.cos(l)*Math.cos(d)*Math.cos(H),E=-Math.cos(d)*Math.sin(H),N=Math.cos(l)*Math.sin(d)-Math.sin(l)*Math.cos(d)*Math.cos(H),k=34/s,a=q.ro*r,u=-E*k,v=N*k;return[300+u*Math.cos(a)-v*Math.sin(a),262+u*Math.sin(a)+v*Math.cos(a)]};
const stone=q=>{const t=tip(q);return hd(G().p,t,17)&&{l:'放石头',h:.3,f:()=>{q.s.push(t);snd.pick();G().objs.push(mk('stone',t[0],t[1]+3))}}};
const bolt=(x,y,big)=>{fx('bolt',x,y,.6);snd.n(110,1.8,.8,'lowpass');snd.n(1800,.25,.4);const g=G();g.sh=2;setTimeout(()=>{if(World.G==g)g.sh=0},350)};
/* 蹲在哪里会被打到 */
const where=()=>{const g=G(),p=g.p,z=Art.zone('forest',p.x,p.y)[0];if(z=='h'||z=='r'&&p.y<172)return[p.x,p.y,'山顶上，你就是最高的那个点。'];const o=g.objs.find(o=>o.lone);if(dist(o,p)<44)return[o.x,o.y,'闪电打中了那棵孤零零的树，电从地面传到你身上。'];if(World.wd(p.x,p.y)<20)return[p.x,p.y,'水边会导电，也容易涨水。'];const c=g.objs.filter(o=>/bush|tree|fir/.test(o.t)&&dist(o,p)<44).length;return c<2?[p.x,p.y,'四周空空的，你就是最高的。找一片矮树丛。']:null};
let I=0,q={},cur=0,dn=()=>{},failed=0;
const card=(h,t,b,c)=>World.panel(`<div class="gbox">${c?'<canvas class="cutc" id="gcut"></canvas>':''}<h2>${h}</h2><p>${t}</p><div class="row">${b.map((x,i)=>`<button data-g="call" data-i="${i}" class="${i?'':'go'}">${x[0]}</button>`).join('')}</div></div>`)||(G().call=b.map(x=>x[1]),c&&Cut.play(document.getElementById('gcut'),c,L[I].b,{bear:I==5}));
function fail(m){if(failed)return 0;failed=1;snd.bad();const g=G();setTimeout(()=>{if(World.G==g)card('再来一次',m,[['重来',()=>start(I)],['回到关卡',()=>g.exit()]],{5:'run>bear',6:'squat>zap',11:'walk>ice'}[I])},500);return 0}
function step(i){cur=i;const s=L[I].st[i];const g=G();g.lock=0;g.mark=null;say(s.s,9999);s.in?.(q)}
function start(i,done){if(done)dn=done;I=i;const l=L[i];q={};cur=0;failed=0;const g=World.open({b:l.b,p:l.p,h0:l.h,h(){return g.h0},sky(){return g.sky_||'clear'},act:n=>{const s=l.st[cur];return!failed&&s?.a?.(n,q)||null},
 tick(d){if(failed)return;if(g.rate){g.h0=Math.min(19.4,g.h0+d/g.rate);g.sky_=g.h0>18?'rain':'clear'}const s=l.st[cur];if(!s)return;if(s.k(q,d)){snd.pick();if(cur+1<l.st.length)step(cur+1);else win()}},
 bar:()=>`<b>${i+1} ${l.n}</b><span>${g.temp?`窝里 ${g.temp()} 度`:g.ear?'水声 '+'▮'.repeat(Math.max(0,5-Math.floor(Math.max(0,g.wd??120)/28)))+'▯'.repeat(Math.min(5,Math.floor(Math.max(0,g.wd??120)/28))):`${Math.min(cur+1,l.st.length)}/${l.st.length}`}</span><button data-g="call" data-i="h">提示</button>`,exit(){World.close();dn(-1)}});g.call={h(){const s=l.st[cur];if(s?.m)g.mark=()=>s.m(q)}};l.set(q);step(0);return g}
function win(){cur=99;const g=G();snd.ok();g.mark=null;say('');dn(I);setTimeout(()=>{if(World.G==g)card('过关！',L[I].e,[...(I+1<L.length?[[`下一关：${L[I+1].n}`,()=>start(I+1)]]:[]),['再玩一次',()=>start(I)],['回到关卡',()=>g.exit()]])},700)}
return{L,start,get q(){return q},get cur(){return cur},get I(){return I},tip:()=>tip(q)}})();

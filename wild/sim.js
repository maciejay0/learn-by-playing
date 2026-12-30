/* 生存模拟的规则，不碰页面。单位：小时、升、摄氏度。数字是为了教学简化过的，不是医学模型。
   体感 = 气温 + 衣服 + 庇护所 + 火 + 干活发热 - 风 - 湿 - 冰凉的地面；低于 12 体温往下掉，高于 31 往上走 */
self.Sim=(()=>{
const BIO={
forest:{n:'秋天的山林',d:'十月底，下午两点，你和同伴走散，找不到路了。夜里只有几度，常下雨。',h0:14,lo:3,hi:15,rise:6,set:17.5,rain:.4,wear:4,s0:20,rate:2.7,wood:4,seek:.8,ph:.25,note:'失温'},
snow:{n:'冬天的雪山',d:'中午一点，起雾迷路。夜里零下十二度，风大。到处是雪，但雪不能直接当水喝。',h0:13,lo:-12,hi:-3,rise:7,set:16.8,rain:.4,wear:14,s0:17,rate:3.4,wood:3,seek:0,ph:.2,note:'严寒'},
desert:{n:'抛锚在沙漠',d:'上午十一点，车坏在没人的土路上。白天四十二度，夜里九度，几乎找不到水。',h0:11,lo:9,hi:42,rise:5.7,set:18.8,rain:0,wear:2,s0:24,rate:3,wood:2,seek:.06,ph:.12,note:'脱水和中暑'},
island:{n:'漂到无人岛',d:'上午九点，船翻了，你游到一个小岛上。又热又晒，四周全是不能喝的水。',h0:9,lo:23,hi:32,rise:5.8,set:18.4,rain:.45,wear:0,s0:14,rate:2.4,wood:4,seek:.3,ph:0,note:'淡水'}};
const ITEM={lighter:['打火机','点火最省事，怕湿'],ferro:['打火棒','湿了也能用，要练'],knife:['小刀','捡柴、搭窝更快'],tarp:['防水布','挡雨遮阴接雨水'],blanket:['急救毯','反射体热，还能反光'],jacket:['羽绒服','暖，湿了就不暖'],rain:['雨衣','下雨不会湿透'],pot:['金属水壶','装 1 升，能直接烧水'],filter:['滤水器','滤掉细菌和寄生虫'],water:['两升水','装在大瓶子里'],whistle:['哨子','比喊叫省力，传得远'],mirror:['反光镜','晴天，很远都看得见'],lamp:['头灯','天黑也能干活'],map:['地图和指南针','看得到哪里有水、哪里空旷'],food:['三根能量棒','提点力气'],aid:['急救包','受伤时少受罪']};
const rn=s=>{s.r=s.r+0x6D2B79F5|0;let t=Math.imul(s.r^s.r>>>15,1|s.r);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),has=(s,k)=>s.kit.includes(k);
function make(b,kit,seed){const B=BIO[b],s={b,kit,r:seed|0,t:0,T:37,D:.4,E:88,wet:b=='island'?.5:0,inj:0,sick:0,ill:0,shel:0,bed:0,wood:0,fire:0,raw:0,clean:b=='desert'?3:.5,cap:b=='desert'?4:.5,src:0,R:0,sign:0,leg:0,bat:3,bars:kit.includes('food')?3:0,log:[],hist:[],ev:[],gap:0,cnt:{},flag:{},over:null};
 if(has(s,'pot'))s.cap+=1;if(has(s,'water')){s.cap+=2;s.clean+=2}let p=0;s.w=[];for(let i=0;i<60;i++){p=rn(s)<(p?.62:B.rain*.42)?1:0;const c=p&&rn(s)<.25?2:p;s.w.push([c,+(rn(s)*4-2).toFixed(1),rn(s)<.4?2:rn(s)<.6?1:0])}if(b!='island')s.w[0][0]=0;rec(s);return s}
const hour=s=>(BIO[s.b].h0+s.t)%24,day=s=>Math.floor((BIO[s.b].h0+s.t)/24)+1,W=s=>s.w[Math.min(59,Math.floor(s.t/4))];
const lit=s=>{const h=hour(s),B=BIO[s.b];return h>=B.rise&&h<B.set},left=s=>lit(s)?BIO[s.b].set-hour(s):0;
const sky=s=>{const c=W(s)[0];return c==0?(W(s)[1]<-1.2?'cloud':'clear'):s.b=='snow'?'snow':c==2?'storm':'rain'};
function air(s,h=hour(s)){const B=BIO[s.b],k=.5-.5*Math.cos(((h-5+24)%24)/24*2*Math.PI),q=h>=5&&h<=15?.5-.5*Math.cos((h-5)/10*Math.PI):.5+.5*Math.cos(((h-15+24)%24)/14*Math.PI);return B.lo+(B.hi-B.lo)*(q*.85+k*.15)+W(s)[1]*.6-(W(s)[0]&&s.b!='snow'?2.5:0)}
/* a: work 0 歇着 1 干活 2 重活；camp 在营地；sleep 睡着 */
function feel(s,a={},h){const L=a.camp&&!a.ns?s.shel:a.shade?1:0,wd=W(s)[2]*3*(L>=2?.1:L?.5:1),B=BIO[s.b],T=air(s,h);let f=T+B.wear-wd-9*s.wet*(T<28?1:.2);if(a.camp)f+=T<20?[0,2,5,9][L]:0;if(a.camp&&s.fire&&!a.nf&&!a.work&&T<22)f+=9;if(has(s,'jacket')&&T<18)f+=7*(1-.7*s.wet);if(a.camp&&has(s,'blanket')&&T<18)f+=4;if(!a.work&&T<20)f+=a.camp&&!a.ns&&s.bed?3:(a.sleep?-4:-1);f+=T<20?(a.work||0)*5:(a.work||0)*3;const hh=h??hour(s);if(T<20)f=Math.min(f,27);if(T>27&&hh>8&&hh<17.5&&!W(s)[0]&&!L)f+=7;return f}
const rec=s=>s.hist.push([+(s.t).toFixed(1),+s.T.toFixed(2),+Math.max(0,100-s.D/7.5*100).toFixed(0),Math.round(s.E)]);
const mult=s=>1+(s.sign?.7:0)+(s.fire&&s.shel?.15:0)+(s.b=='desert'?.3:0);
const sig=(s,v)=>{s.R+=s.t>=BIO[s.b].s0?v:v*.25};
function end(s,win,why){if(!s.over)s.over={win,why,t:s.t}}
/* dt 小时；像素版每次只走一点点 */
function step(s,a={},dt=1){if(s.over)return;const f=feel(s,a),w=W(s),L=a.camp&&!a.ns?s.shel:a.shade?1:0,sn=s.b=='snow',t0=Math.floor(s.t+1e-6);s.t+=dt;
 s.D+=dt*(.075+(a.work||0)*.06+Math.max(0,f-27)*.021+(s.ill>0?.1:0));
 if(f<12)s.T-=dt*(12-f)*.021*(s.E<15?1.3:1);else if(f>31)s.T+=dt*(f-31)*(s.D>2.5?.05:.012);else s.T+=dt*clamp(37-s.T,-.4,.35);if(f<=31&&s.T>37.2)s.T-=dt*.3;
 s.E-=dt*((a.work||0)*4.5*(1+s.inj*.35)+(s.ill>0?1.5:0)+(s.D>3?1:0));if(!a.work)s.E+=dt*(a.sleep?(f>8&&f<31?7:2.5):2.5);s.E=clamp(s.E,0,Math.max(50,100-day(s)*7));
 if(w[0]&&!(L>=1)&&!has(s,'rain'))s.wet+=dt*(sn?.12:.38*w[0]);if(a.work==2)s.wet+=dt*.07;s.wet-=dt*(s.fire&&!a.nf&&!a.work&&a.camp?.35:air(s)>20&&!w[0]?.3:.04);s.wet=clamp(s.wet,0,1);
 if(s.fire){s.wood-=dt*(a.sleep?.65:.75);if(s.wood<=0){s.wood=0;s.fire=0}else if(w[0]&&!s.shel&&!sn&&rn(s)<.4*dt)s.fire=0}
 if(s.sick>0&&(s.sick-=dt)<=0){s.sick=0;s.ill=36;s.note='肚子绞痛，开始拉。是前几天喝的生水。'}if(s.ill>0)s.ill-=dt;
 if(s.t>=BIO[s.b].s0&&lit(s))s.R+=dt*BIO[s.b].rate*mult(s)*(w[0]?.55:1);if(Math.floor(s.t+1e-6)>t0)rec(s);
 if(s.T<31)end(s,0,'cold');else if(s.T>40.6)end(s,0,'heat');else if(s.D>=7.5)end(s,0,'dry');else if(s.inj>=3.5)end(s,0,'hurt');else if(s.R>=100&&lit(s))end(s,1,'found')}
const run=(s,n,a)=>{for(let i=0;i<n&&!s.over;i++)step(s,a)};
const BONE=['cold','heat','dry','hurt','found','walk'];
/* 行动：n 名字，g 分组，t 小时，ok 能不能做（返回原因字符串就是不能），go 做完说一句 */
const day1=s=>lit(s)?0:'要等天亮';
const A={
shel:{g:0,n:s=>s.shel==0?(s.b=='desert'?'搭遮阴棚':s.b=='snow'?'挖雪坑':'搭庇护所'):s.shel==1?'把庇护所封严':'加厚庇护所',t:s=>s.shel==0&&has(s,'tarp')?1:2,ok:s=>s.shel>=3?'已经够好了':s.E<12?'没力气了':0,go(s){run(s,A.shel.t(s),{work:has(s,'knife')?1:1.5});s.shel++;return s.shel==1?(s.b=='desert'?'有一片阴影了，比太阳底下凉快得多。':'有顶了，不过风还是会钻进来。'):s.shel==2?'风灌不进来了，雨也漏不进来。':'又厚又小，体温就能把里面焐暖。'}},
bed:{g:0,n:()=>'铺厚垫子',t:()=>1,ok:s=>s.bed?'铺好了':s.b=='island'||s.b=='desert'?'这里地面不冷':0,go(s){run(s,1,{work:1});s.bed=1;return'手掌厚的干叶和树枝压在身下，地面吸不走热量了。'}},
wood:{g:0,n:()=>'捡柴',t:()=>1,ok:s=>s.E<8?'没力气了':s.wood>=16?'够多了':0,go(s){const v=BIO[s.b].wood+(has(s,'knife')?1:0)-(W(s)[0]&&s.b!='snow'?1:0);run(s,1,{work:1});s.wood+=v;return`捡到够烧 ${v} 小时左右的柴。`}},
fire:{g:0,n:()=>'生火',t:s=>has(s,'lighter')||has(s,'ferro')?1:2,ok:s=>s.fire?'火还着着':s.wood<2?'柴不够':0,go(s){const k=has(s,'lighter'),f=has(s,'ferro'),r=W(s)[0]&&!s.shel&&s.b!='snow';let p=k?.96:f?.85:.18;if(r)p-=f?.25:.45;if(s.wet>.6&&k&&!f)p-=.2;const n=A.fire.t(s);const o=rn(s)<p;s.wood-=1;run(s,n,{work:k||f?.4:2,camp:1});if(o){s.fire=1;return'火着了。先细后粗，一点点加。'}return k||f?(r?'雨把火绒打湿了，没点着。先搭个顶会容易很多。':'火绒没引着，再试一次。'):'钻木半天，手都磨破了，只冒了点烟。没有打火的东西，生火非常难。'}},
dry:{g:0,n:()=>'烤干衣服',t:()=>1,ok:s=>!s.fire?'要先有火':s.wet<.15?'衣服是干的':0,go(s){run(s,1,{camp:1});s.wet=Math.max(0,s.wet-.4);return'衣服冒着白气，慢慢干了。'}},
drink:{g:1,n:s=>`喝干净的水`,t:()=>0,ok:s=>s.clean<.05?'没有干净的水':s.D<.15?'现在不渴':0,go(s){const v=Math.min(1,s.clean,Math.max(.25,s.D));s.clean-=v;s.D=Math.max(0,s.D-v);return`喝了 ${v.toFixed(1)} 升。`}},
seek:{g:1,n:()=>'找水源',t:()=>2,ok:s=>s.src?'已经知道水在哪':!BIO[s.b].seek?'这里只有雪':day1(s)||(s.E<12?'没力气了':0),go(s){run(s,2,{work:1});if(rn(s)<BIO[s.b].seek){s.src=1;return s.b=='desert'?'在背阴的岩缝里找到一小洼水。运气非常好。':'找到一条流动的小溪，还得处理了才能喝。'}s.R-=1;return s.b=='desert'?'什么都没有，还流了很多汗。在沙漠里找水，多半是亏的。':'没找到。留意低处、鸟叫和特别绿的草木。'}},
fetch:{g:1,n:()=>'去打水',t:()=>1,ok:s=>!s.src?'还不知道哪里有水':s.raw+s.clean>=s.cap-.1?'瓶子都满了':0,go(s){run(s,1,{work:.6});const v=s.cap-s.raw-s.clean;s.raw+=v;return`装了 ${v.toFixed(1)} 升生水。`}},
melt:{g:1,b:'snow',n:()=>'化雪成水',t:()=>1,ok:s=>!s.fire?'要先有火':s.clean>=s.cap-.1?'瓶子都满了':0,go(s){const p=has(s,'pot');run(s,1,{camp:1});const v=Math.min(s.cap-s.clean-s.raw,p?1.5:.4);s.clean+=v;return p?`壶里留一点水垫底，再加雪，煮出 ${v.toFixed(1)} 升。`:`没有能上火的容器，只能把装雪的瓶子放在火边，慢慢化出 ${v.toFixed(1)} 升。`}},
rainw:{g:1,n:()=>'接雨水',t:()=>1,ok:s=>s.b=='snow'?'下的是雪':!W(s)[0]?'现在没下雨':s.raw+s.clean>=s.cap-.1?'瓶子都满了':0,go(s){const v=Math.min(s.cap-s.raw-s.clean,(has(s,'tarp')?2.5:.6)*W(s)[0]);run(s,1,{camp:1});s.clean+=v;return has(s,'tarp')?`防水布兜成漏斗，接了 ${v.toFixed(1)} 升。直接接到的雨水很干净。`:`用叶子引水，接了 ${v.toFixed(1)} 升。有块布会快得多。`}},
coco:{g:1,b:'island',n:()=>'找椰子',t:()=>2,ok:s=>(s.cnt.coco||0)>=4?'附近的都捡完了':day1(s)||(s.E<12?'没力气了':0),go(s){run(s,2,{work:1});const v=has(s,'knife')?.9:.5;s.D=Math.max(0,s.D-v);s.E=Math.min(100,s.E+6);return`捡地上的，不爬树。砸开两个，喝到 ${v} 升椰子水，还吃了点椰肉。`}},
clean:{g:1,n:s=>has(s,'filter')?'过滤生水':'把水烧开',t:s=>has(s,'filter')?0:1,ok:s=>s.raw<.05?'没有生水':has(s,'filter')?0:!has(s,'pot')?'没有能烧水的容器':!s.fire?'要先有火':0,go(s){const v=s.raw;if(!has(s,'filter'))run(s,1,{camp:1});s.clean+=v;s.raw=0;return has(s,'filter')?`滤好 ${v.toFixed(1)} 升。山里的溪水，这样够用了。`:`大滚一分钟，得到 ${v.toFixed(1)} 升干净的水。`}},
rawd:{g:1,n:()=>'直接喝生水',t:()=>0,ok:s=>s.raw<.05?'没有生水':s.D<.3?'现在不渴':0,go(s){const v=Math.min(1,s.raw,s.D);s.raw-=v;s.D-=v;if(!s.sick&&!s.ill&&rn(s)<.5)s.sick=26+Math.floor(rn(s)*36);if(s.D<2)s.flag.raw=1;return`喝了 ${v.toFixed(1)} 升。解渴了，会不会闹肚子，过一两天才知道。`}},
snowe:{g:1,b:'snow',n:()=>'直接吃雪',t:()=>0,ok:s=>s.D<.3?'现在不渴':0,go(s){s.D=Math.max(0,s.D-.15);s.T-=.25;s.flag.snow=1;return'一大口雪只有一点点水，肚子里却凉透了。'}},
sign:{g:2,n:()=>'摆地面大字',t:()=>1,ok:s=>s.sign?'摆好了':day1(s),go(s){run(s,1,{work:1});s.sign=1;return s.b=='snow'?'在雪上踩出一个三米多长的 V，再铺上树枝，天上看是黑的。':'空地上摆了一个三米多长的 V，意思是“需要帮助”。'}},
smoke:{g:2,n:()=>'放烟',t:()=>1,ok:s=>!s.fire?'要先有火':s.wood<2?'柴不够':day1(s),go(s){s.wood-=1;const w=W(s)[0];sig(s,w?2:7);run(s,1,{work:.3,camp:1});s.smk=1;return w?'下着雨，烟贴着地散了，效果不大。':'往旺火上盖湿叶子，一股白烟冲过树顶。'}},
mirror:{g:2,n:()=>has0('mirror'),t:()=>1,ok:s=>!has(s,'mirror')&&!has(s,'blanket')?'没有反光的东西':W(s)[0]||sky(s)=='cloud'?'没有太阳':day1(s),go(s){sig(s,has(s,'mirror')?6:3);run(s,1,{camp:1});return'顺着天边慢慢扫了一遍。远处的人看到，会是一下一下的强光。'}},
whis:{g:2,n:s=>has(s,'whistle')?'吹哨子':'大声喊',t:()=>1,ok:()=>0,go(s){sig(s,has(s,'whistle')?4:1.2);run(s,1,{camp:1});if(!has(s,'whistle')){s.E-=4;s.D+=.05}return has(s,'whistle')?'一组一组地吹，吹完停下来听。':'喊了一阵，嗓子哑了，声音也传不远。'}},
phone:{g:2,n:()=>'去高处找手机信号',t:()=>1,ok:s=>s.b=='island'?'手机泡坏了':s.bat<=0?'手机没电了':s.flag.sent?'已经联系上了':day1(s)||(s.E<12?'没力气了':0),go(s){s.bat--;run(s,1,{work:1});if(rn(s)<BIO[s.b].ph){s.flag.sent=1;const B=BIO[s.b];s.R+=45;if(s.t<B.s0)s.w0=1;return'跳出一格信号！带位置的求救短信发出去了。对方回：原地别动。'}return s.bat?`没有信号。关机省电，还能再试 ${s.bat} 次。`:'没有信号，手机也没电了。'}},
walk:{g:2,n:()=>'离开这里，自己走',t:()=>3,ok:s=>s.b=='island'?'四面是海':day1(s)||(left(s)<3?'天黑前走不完':s.E<20?'没力气了':0),go(s){const m=has(s,'map'),good=m&&!W(s)[0]&&(s.b=='forest'||s.b=='snow');s.flag.walk=(s.flag.walk||0)+1;s.shel=0;s.bed=0;s.fire=0;s.wood=0;s.sign=0;s.src=0;run(s,3,{work:s.b=='snow'?2:1.4});if(s.over)return'';if(good){s.leg++;if(s.leg>=(s.b=='snow'?4:3)){end(s,1,'walk');return'前面就是公路。你自己走出来了。'}return`对着地图，认准一条山脊往前走。照这样，大约还要走 ${(s.b=='snow'?4:3)-s.leg} 段。营地得重新搭。`}s.R=Math.max(0,s.R-22);if(rn(s)<(s.b=='desert'?.25:.4)){s.inj+=1;return'绕了一大圈，还摔了一跤。更糟的是，搜救队现在要找的范围更大了。'}return m?'天气太差，地图也对不上，走了不少冤枉路。':'没有地图和指南针，走着走着又绕回来了。搜救队要找的范围也更大了。'}},
eat:{g:3,n:()=>'吃一根能量棒',t:()=>0,ok:s=>!s.bars?'没有了':s.D>3.5?'太渴了，先喝水':0,b0:'food',go(s){s.bars--;s.E=Math.min(100,s.E+16);s.D+=.05;return'有点力气了。'}},
food:{g:3,n:()=>'找吃的',t:()=>2,ok:s=>day1(s)||(s.E<12?'没力气了':0),go(s){run(s,2,{work:1});if(rn(s)<.3){s.E=Math.min(100,s.E+10);return'找到一点认得的东西，刚够把花掉的力气补回来。'}return'忙了两个小时，什么也没找到。头几天，找吃的常常是亏本买卖。'}},
rest:{g:3,n:()=>'歇一小时',t:()=>1,ok:()=>0,go(s){run(s,1,{camp:1});return feel(s,{camp:1})<8?'坐着不动，越来越冷。':'缓过来一点。'}},
sleep:{g:3,n:s=>lit(s)?'睡一觉':'睡到天亮',t:s=>lit(s)?3:Math.ceil((BIO[s.b].rise-hour(s)+24)%24),ok:s=>lit(s)&&s.E>70&&left(s)>2?'还不困':0,go(s){const n=A.sleep.t(s);let i=0;for(;i<n&&!s.over;i++){const F=s.fire;step(s,{camp:1,sleep:1});if(F&&!s.fire&&feel(s,{camp:1,sleep:1})<10&&i<n-1){i++;s.wake=1;return'火灭了，你冻醒了。'}if(s.T<35.2&&i<n-1&&!s.wk){s.wk=1;i++;return'浑身发抖，冻醒了。得做点什么。'}}s.wk=0;return n>4?'天亮了。':'睡了一会儿。'}}};
const has0=()=>'用反光镜照天边';
const act=(s,k)=>{const a=A[k],r=s.b&&a.b&&a.b!=s.b?'不适用':a.ok(s);if(r||s.over)return null;const dk=!lit(s),t0=s.t,c=s.cnt;s.smk=0;s.note='';c[k]=(c[k]||0)+1;let m=a.go(s);if(dk&&['shel','bed','wood','fetch','whis'].includes(k)&&!has(s,'lamp')&&!s.fire&&k!='whis'&&rn(s)<.22&&!s.over){s.inj+=.7;m+=' 摸黑干活，你绊了一跤，扭到了。'}if(s.note)m+=' '+s.note;s.gap+=1;s.log.push([t0,k,m]);if(!lit(s)&&!s.flag.n1&&s.t>4){s.flag.n1=1;s.flag.n1s=s.shel;s.flag.n1b=s.bed}return m};
const E0={T:0,D:0,E:0,wet:0,R:0,inj:0,wood:0,raw:0,clean:0};
function apply(s,e){for(const k in E0)if(e[k])s[k]+=e[k];if(e.inj>0&&has(s,'aid'))s.inj-=e.inj*.4;for(const k of['fire','shel','bed','src'])if(k in e)s[k]=e[k];if(e.sick)s.sick=e.sick;if(e.hrs)run(s,e.hrs,{camp:1,work:e.work||0});s.E=clamp(s.E,0,100);s.wet=clamp(s.wet,0,1);s.D=Math.max(0,s.D);for(const k of['wood','raw','clean','R'])s[k]=Math.max(0,s[k]);if(e.dead)end(s,0,e.dead);if(!s.over){if(s.T<31)end(s,0,'cold');else if(s.D>=7.5)end(s,0,'dry');else if(s.inj>=3.5)end(s,0,'hurt')}}
/* 今晚最冷的时候，按现在的准备躺着，体感多少 */
const night=s=>{const q={...s,wet:s.wet};let m=99;for(const h of[21,0,3,5])m=Math.min(m,feel(q,{camp:1,sleep:1},h));return m};
/* 教练：现在最该做什么。提示按钮和自动测试都用它 */
function coach(s){const can=k=>{const a=A[k];return!(a.b&&a.b!=s.b)&&!a.ok(s)},h=hour(s),L=lit(s),cold=s.b=='forest'||s.b=='snow',nf=night(s),hot=!cold&&L&&h>9&&h<17,W0=W(s)[0];
 if(can('drink')&&s.D>.5)return['drink','有干净的水就喝，别省着。水在身体里才有用。'];
 if(can('clean')&&(s.D>.3||L))return['clean','手上有生水，处理好再喝。'];
 if(can('rawd')&&s.D>3)return['rawd','已经很渴了，又没法处理。缺水比闹肚子更快要命，先喝。'];
 if(can('rainw')&&s.clean<1.2)return['rainw','下着雨，这是最干净的水。'];
 if(s.T<36&&can('fire'))return['fire','体温在掉，先生火。'];
 if(s.wet>.4&&can('dry')&&cold)return['dry','湿衣服带走热量快得多，先烤干。'];
 if(can('melt')&&s.clean<.5&&s.D>.4)return['melt','有火有雪，就有水。'];
 if(cold){if(s.shel<2&&can('shel'))return['shel',s.shel?'还在漏风，封严它。':'天黑前，先有个能挡风的地方。'];if(!s.bed)return['bed','地面会一直吸走热量，身下要垫厚。'];if(s.b=='snow'&&s.shel<3&&can('shel')&&(L||nf<8))return['shel','零下十几度，要更厚更小。']}
 else if(!s.shel&&can('shel'))return['shel','先有阴影。晒着什么都不做，也在大量流汗。'];
 const nw=cold?9:2;
 if(can('wood')&&s.wood<(L?(left(s)<4.5||s.b=='snow'?nw:4):2)&&!hot&&(L||has(s,'lamp')||s.fire||s.T<35.5))return['wood',L?'天黑前多备些柴，一夜要烧掉一大堆。':'火要续上。'];
 if(!L&&can('fire')&&cold)return['fire','天黑了，火能取暖，也让人安心。'];
 if(!L)return['sleep','晚上别乱走，睡觉保存体力。'];
 if(can('fire')&&s.wood>=5&&(cold||(!hot&&s.t>8)))return['fire','有火就能烧水、取暖、放烟。'];
 if(can('sign')&&!(hot&&s.b=='desert'))return['sign','地上的大字做一次，一直有用。'];
 if(can('phone')&&!hot&&s.E>40&&s.t>3)return['phone','到近处的高点试一次，不行就关机省电。'];
 if(!s.src&&can('seek')&&s.b!='desert'&&s.clean+s.raw<.6&&!(s.b=='island'&&(s.cnt.seek||0)>1))return['seek','水快没了。在附近找，别走远。'];
 if(can('fetch')&&s.clean+s.raw<Math.min(1,s.cap*.5))return['fetch','把瓶子都装满。'];
 if(can('coco')&&s.D>1&&(h<10||h>15||s.D>2.5))return['coco','椰子水能补一点。'];
 if(can('mirror')&&s.t>=BIO[s.b].s0-2)return['mirror','晴天，反光能传得很远。'];
 if(can('smoke')&&s.t>=BIO[s.b].s0-2&&s.wood>=4&&!W0)return['smoke','白天用烟，搜救的人容易看见。'];
 if(can('whis')&&s.t>=BIO[s.b].s0-2&&has(s,'whistle')&&s.D<3)return['whis','隔一阵吹一组，说不定附近就有人。'];
 if(can('eat')&&s.E<50)return['eat','体力低了，吃一点。'];
 return['rest',hot?'最热的时候躲在阴影里别动，傍晚再干活。':'该做的都做了，保存体力，等人来。']}
const score=s=>{const l=s.over,c=v=>clamp(v,0,1);return l?.win?Math.round(35*c((s.T-32)/4.5)+30*c(1-s.D/6)+15*c(s.E/60)+20*c(1-s.inj/2.5)):0};
return{BIO,ITEM,A,make,act,apply,feel,air,hour,day,lit,left,sky,W,night,coach,score,has,step,run}})();

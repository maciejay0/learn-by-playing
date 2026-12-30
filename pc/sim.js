// 装机规则：状态、每个动作能不能做、开机后会发生什么。三维画面和界面都只看这里的状态。
const Sim=(()=>{
/* ---------- 配件库（虚构型号，价格是示意价，单位元） ---------- */
const CAT={
cpu:[
 {id:'a56',n:'上一代 6 核，不带核显',p:680,sock:'AM4',w:65,igpu:0,game:112,multi:68},
 {id:'a5g',n:'上一代 6 核，带核显',p:780,sock:'AM4',w:65,igpu:1,game:95,multi:66},
 {id:'c6g',n:'6 核，带核显',p:1200,sock:'AM5',w:88,igpu:1,game:140,multi:100},
 {id:'c6f',n:'6 核，不带核显',p:1000,sock:'AM5',w:88,igpu:0,game:140,multi:100},
 {id:'c8x',n:'8 核，大缓存',p:2400,sock:'AM5',w:120,igpu:1,game:230,multi:145},
 {id:'c12',n:'12 核',p:2600,sock:'AM5',w:170,igpu:1,game:170,multi:225},
 {id:'i14',n:'14 核（另一种插槽）',p:1500,sock:'LGA1851',w:125,igpu:1,game:150,multi:170}],
mb:[
 {id:'bm',n:'小板 M-ATX',p:700,sock:'AM5',ddr:5,form:'M-ATX'},
 {id:'ba',n:'大板 ATX',p:950,sock:'AM5',ddr:5,form:'ATX'},
 {id:'ia',n:'大板 ATX',p:1000,sock:'LGA1851',ddr:5,form:'ATX'},
 {id:'b4',n:'上一代小板 M-ATX',p:450,sock:'AM4',ddr:4,form:'M-ATX'}],
ram:[
 {id:'d16',n:'16 GB（8×2）DDR4',p:850,gb:16,k:2,ddr:4},
 {id:'r8',n:'16 GB（16×1）DDR5',p:1650,gb:16,k:1,ddr:5},
 {id:'r16',n:'16 GB（8×2）DDR5',p:1700,gb:16,k:2,ddr:5},
 {id:'r32',n:'32 GB（16×2）DDR5',p:3100,gb:32,k:2,ddr:5},
 {id:'r64',n:'64 GB（32×2）DDR5',p:6600,gb:64,k:2,ddr:5},
 {id:'d32',n:'32 GB（16×2）DDR4',p:1350,gb:32,k:2,ddr:4}],
gpu:[
 {id:'g0',n:'不装独立显卡',p:0,vram:0,w:0,len:0,perf:0},
 {id:'gu',n:'二手上一代中端卡 12 GB',p:1700,vram:12,w:170,len:24,perf:76,used:1},
 {id:'g1',n:'入门卡 8 GB',p:1900,vram:8,w:150,len:24,perf:85},
 {id:'g2',n:'主流卡 16 GB',p:2900,vram:16,w:200,len:29,perf:135},
 {id:'g3',n:'高端卡 16 GB',p:5600,vram:16,w:300,len:32,perf:215,plug:1},
 {id:'g4',n:'大显存卡 24 GB',p:7800,vram:24,w:300,len:32,perf:190,plug:1},
 {id:'g5',n:'旗舰卡 32 GB',p:21000,vram:32,w:575,len:35,perf:330,plug:1}],
cool:[
 {id:'k1',n:'下压小散热器',p:70,tdp:95,h:7},
 {id:'k2',n:'单塔风冷',p:140,tdp:180,h:15.5},
 {id:'k3',n:'双塔风冷',p:260,tdp:250,h:16.8},
 {id:'k4',n:'240 水冷',p:420,tdp:280,h:5.5,aio:240}],
ssd:[
 {id:'s0',n:'机械硬盘 2 TB',p:480,tb:2,hdd:1},
 {id:'s1',n:'固态 M.2 512 GB',p:480,tb:.5},
 {id:'s2',n:'固态 M.2 1 TB',p:850,tb:1},
 {id:'s3',n:'固态 M.2 2 TB',p:1600,tb:2}],
psu:[
 {id:'p4',n:'450 W',p:260,w:450},
 {id:'p6',n:'650 W',p:420,w:650},
 {id:'p8',n:'850 W，带新显卡接口',p:680,w:850,plug:1},
 {id:'p10',n:'1000 W，带新显卡接口',p:950,w:1000,plug:1}],
box:[
 {id:'xm',n:'小机箱',p:230,form:['M-ATX'],gpu:30,cool:15.8,rad:120},
 {id:'xa',n:'中塔机箱',p:330,form:['M-ATX','ATX'],gpu:38,cool:17.5,rad:360}]};
const KN={cpu:'处理器 CPU',mb:'主板',ram:'内存',gpu:'显卡',cool:'散热器',ssd:'硬盘',psu:'电源',box:'机箱'};
const pick=c=>{const o={};for(const k in CAT)o[k]=CAT[k].find(x=>x.id==c[k])||null;return o};
const DEF={cpu:'c6f',mb:'ba',ram:'r32',gpu:'g2',cool:'k2',ssd:'s2',psu:'p6',box:'xa'};
const total=c=>Object.values(pick(c)).reduce((a,x)=>a+(x?x.p:0),0);
const load=q=>(q.cpu?.w||0)+(q.gpu?.w||0)+80;
/* 兼容检查：[严重程度 2 装不了 / 1 能用但不好, 文字] */
function check(c){const q=pick(c),{cpu,mb,ram,gpu,cool,ssd,psu,box}=q,L=[];
 if(cpu&&mb&&cpu.sock!=mb.sock)L.push([2,`CPU 是 ${cpu.sock} 插槽，主板是 ${mb.sock}，插不进去。`]);
 if(ram&&mb&&ram.ddr!=mb.ddr)L.push([2,`主板用 DDR${mb.ddr}，内存是 DDR${ram.ddr}，缺口位置不同，插不进去。`]);
 if(mb&&box&&!box.form.includes(mb.form))L.push([2,`${mb.form} 主板太大，这个机箱放不下。`]);
 if(gpu?.len&&box&&gpu.len>box.gpu)L.push([2,`显卡长 ${gpu.len} 厘米，机箱只容得下 ${box.gpu} 厘米。`]);
 if(cool&&box&&cool.h>box.cool)L.push([2,`散热器高 ${cool.h} 厘米，机箱限高 ${box.cool} 厘米，侧板盖不上。`]);
 if(cool?.aio&&box&&box.rad<cool.aio)L.push([2,`水冷的冷排是 ${cool.aio} 规格，这个机箱最大只装得下 ${box.rad}。`]);
 if(cpu&&gpu&&!cpu.igpu&&!gpu.len)L.push([2,'CPU 不带核显，又没有独立显卡，开机不会有画面。']);
 if(psu&&cpu&&gpu){const w=load(q);if(w>psu.w*.9)L.push([2,`整机满载约 ${w} W，${psu.w} W 的电源带不动，玩游戏时会突然断电。`]);else if(w>psu.w*.83)L.push([1,`整机满载约 ${w} W，${psu.w} W 的电源太紧，最好留两成以上余量。`])}
 if(gpu?.plug&&psu&&!psu.plug)L.push([1,'这张显卡用新的 16 针供电口，电源没有原生线，只能用转接头。']);
 if(cool&&cpu&&cool.tdp<cpu.w)L.push([1,`CPU 满载约 ${cpu.w} W，散热器只压得住 ${cool.tdp} W，会很热、很吵，还会降速。`]);
 if(gpu?.used)L.push([1,'二手显卡没有保修，买的时候要当面跑一会儿游戏。']);if(ssd?.hdd)L.push([1,'只有机械硬盘，系统装在上面，开机和打开程序都会很慢。']);
 if(ram?.k==1)L.push([1,'只有一根内存，走单通道，游戏帧数会低一些。']);
 return L}
const RES={'1080p':1,'2K':.68,'4K':.38};
const mix=(a,b)=>Math.pow(Math.pow(a,-5)+Math.pow(b,-5),-1/5);
function fps(q,res='1080p',f={}){const c=q.cpu.game*(f.dual===0||(f.dual==null&&q.ram.k<2)?.82:1)*(f.expo===0?.92:1)*(f.hot?.7:1),g=(q.gpu.perf||16)*RES[res]*(f.lane?.86:1);return{c,g,v:mix(c,g)}}
/* 客人的订单 */
const ORD=[
{n:'外婆的电脑',t:'看视频、视频通话、网上购物。要便宜、安静，不玩游戏。',b:4800,need:[['内存至少 16 GB',q=>q.ram.gb>=16],['系统装在固态硬盘上',q=>!q.ssd.hdd],['开机有画面',q=>q.cpu.igpu||q.gpu.len>0]],tip:'她用不到独立显卡。但没有独显的时候，画面从哪里来？看看 CPU 有没有核显。上一代平台配 DDR4 也完全够用，能省不少。'},
{n:'宿舍里打网游',t:'小林有一台 1080p、144 赫兹的显示器，想流畅打网游。',b:8500,need:[['1080p 至少 115 帧',q=>fps(q).v>=115],['内存至少 16 GB',q=>q.ram.gb>=16],['固态至少 1 TB',q=>!q.ssd.hdd&&q.ssd.tb>=1]],tip:'看下面那两条杆：CPU 能出多少帧、显卡能出多少帧，短的那条说了算。钱要花在短的那条上。'},
{n:'2K 大屏玩单机',t:'想在 2K 屏上开高画质玩大作。',b:14500,need:[['2K 至少 125 帧',q=>fps(q,'2K').v>=125],['内存至少 32 GB',q=>q.ram.gb>=32],['固态至少 1 TB',q=>!q.ssd.hdd&&q.ssd.tb>=1]],tip:'分辨率越高，显卡越累，CPU 的负担几乎不变。所以分辨率上去以后，预算要往显卡挪。'},
{n:'剪视频的工作机',t:'剪 4K 视频，素材很多，导出要快。',b:15500,need:[['多核性能至少 200 分',q=>q.cpu.multi>=200],['内存至少 64 GB',q=>q.ram.gb>=64],['固态至少 2 TB',q=>!q.ssd.hdd&&q.ssd.tb>=2],['有独立显卡帮忙编码',q=>q.gpu.len>0]],tip:'导出吃核心数，时间线吃内存。显卡够用就行。核心多的 CPU 发热也大，散热器别省。'},
{n:'在家跑 AI 模型',t:'想在本地跑 300 亿参数左右的语言模型，量化后大约要 20 GB 显存。',b:16000,need:[['显存至少 24 GB',q=>q.gpu.vram>=24],['内存至少 32 GB',q=>q.ram.gb>=32],['固态至少 1 TB',q=>!q.ssd.hdd&&q.ssd.tb>=1]],tip:'跑模型先看显存装不装得下，再看速度。装不下的部分会挪到内存里，慢很多。'},
{n:'小桌子上的小主机',t:'桌子很小，只能用小机箱。1080p 玩游戏。',b:8200,fix:{box:'xm'},need:[['1080p 至少 105 帧',q=>fps(q).v>=105],['内存至少 16 GB',q=>q.ram.gb>=16],['必须用小机箱',q=>q.box.id=='xm']],tip:'小机箱卡三样：主板多大、显卡多长、散热器多高。一样一样对。'}];
function judge(o,c){const q=pick(c),full=Object.values(q).every(Boolean),L=full?check(c):[],sum=total(c);const need=o.need.map(([t,f])=>[t,full&&!!f(q)]);return{full,sum,over:sum-o.b,iss:L,need,ok:full&&sum<=o.b&&need.every(x=>x[1])&&!L.some(x=>x[0]==2),clean:!L.length}}
function best(o){let b=null;const K=Object.keys(CAT),go=(i,c,s)=>{if(b&&s>=b.s)return;if(i==K.length){const r=judge(o,c);if(r.ok&&r.clean)b={s,c:{...c}};return}for(const x of CAT[K[i]])go(i+1,{...c,[K[i]]:x.id},s+x.p)};go(0,{},0);return b}

/* ---------- 装机状态 ---------- */
const blank=()=>({lever:0,cpu:0,paste:0,film:1,cooler:0,scr:[0,0],uneven:0,cfan:'',ram:{A1:0,A2:0,B1:0,B2:0},hs:1,hsfilm:1,m2:0,board:0,bscr:0,psu:0,flip:0,atx:0,eps:0,fp:'',usb:0,sfan:'',covers:1,gpu:'',gseat:0,gscr:0,gpw:0,hdmi:'',ac:0,sw:0,on:0,expo:0,hz:60,rad:0,pump:'',mk:0,usbk:0,lan:0,bootf:'ssd',os:0,dg:0,dm:0,rt:{atx:0,eps:0,gpw:0},tie:0,panel:0});
const setA=(o,...a)=>Object.assign(o,...a);
function full(q=pick(DEF)){const s=blank();setA(s,{cpu:1,paste:1,film:0,cooler:1,scr:[2,2],cfan:'CPU_FAN',hsfilm:0,m2:2,board:1,bscr:1,psu:1,flip:0,atx:2,eps:2,fp:'PWR',usb:1,sfan:'SYS_FAN',ac:1,sw:1,expo:1,hz:144,mk:1,lan:1,os:2,dg:1,dm:1,tie:1});if(q.cool.aio)setA(s,{rad:1,pump:'AIO_PUMP'});
 if(q.ram.k==1)s.ram.A2=2;else s.ram.A2=s.ram.B2=2;if(q.gpu.len)setA(s,{covers:0,gpu:'pcie1',gseat:2,gscr:1,gpw:2,hdmi:'gpu'});else s.hdmi='mb';return s}
const sticks=s=>Object.values(s.ram).filter(Boolean).length;
const live=s=>s.ac&&s.sw;
const CAB={atx:['主板供电线（24 针）','ATX24'],eps:['CPU 供电线（4+4 针）','EPS'],gpw:['显卡供电线','GPU_PWR'],usb:['机箱前置 USB 线','USB3'],sfan:['机箱风扇线','SYS_FAN'],pump:['水泵线','AIO_PUMP'],cfan:['散热器风扇线','CPU_FAN'],fp:['开机键小插头','F_PANEL'],hdmi:['显示器线','HDMI'],ac:['插座电源线','AC']};
const TN={socket:'CPU 插座',RAM:'内存插槽',M2_1:'M.2 固态插槽',pcie1:'第一条显卡插槽',pcie2:'第二条长插槽',ATX24:'24 针主供电口',EPS:'CPU 供电口',CPU_FAN:'CPU_FAN 风扇针',SYS_FAN:'SYS_FAN 风扇针',AIO_PUMP:'AIO_PUMP 水泵针',USB_R:'背面的 USB 口',LAN:'背面的网线口',RAD_TOP:'机箱顶部',RAD_REAR:'机箱后面的风扇位',RAD_LOW:'机箱底部',HOLE_TL:'左上角的过线孔',HOLE_R1:'右边上面的过线孔',HOLE_R2:'右边中间的过线孔',HOLE_R3:'右边下面的过线孔',HOLE_B:'底下的过线孔',F_PANEL:'机箱面板针脚',USB3:'前置 USB 插座',GPU_PWR:'显卡供电口',HDMI_MB:'主板上的视频口',HDMI_GPU:'显卡上的视频口',AC:'电源插口',CASE:'机箱里的铜柱',PSU_BAY:'底部电源仓',CAGE:'硬盘架'};
const IN={cpu:'CPU',ram:'内存条',m2:'固态硬盘',hs:'固态散热片',paste:'硅脂',cooler:'散热器',board:'主板',psu:'电源',gpu:'显卡',atx:'主板供电线',eps:'CPU 供电线',gpw:'显卡供电线',usb:'前置 USB 线',sfan:'机箱风扇线',cfan:'散热器风扇线',fp:'开机键插头',hdmi:'显示器线',ac:'插座电源线',rad:'冷排和风扇',pump:'水泵线',usbk:'系统安装 U 盘',lan:'网线'};
/* 托盘里还剩什么 */
function left(s,q){const L=[];if(!s.cpu)L.push('cpu');if(sticks(s)<q.ram.k)L.push('ram');if(!s.m2)L.push('m2');if(!s.hs)L.push('hs');if(!s.paste&&!s.cooler)L.push('paste');if(!s.cooler)L.push('cooler');else{if(q.cool.aio&&!s.rad)L.push('rad');if(!s.cfan)L.push('cfan');if(q.cool.aio&&!s.pump)L.push('pump')}if(!s.board)L.push('board');if(!s.psu)L.push('psu');if(q.gpu.len&&!s.gpu)L.push('gpu');
 for(const k of['atx','eps','fp','usb','sfan'])if(!s[k])L.push(k);if(s.gpu&&!s.gpw)L.push('gpw');if(!s.hdmi)L.push('hdmi');if(!s.ac)L.push('ac');if(!s.lan)L.push('lan');if(!s.os&&!s.usbk)L.push('usbk');return L}
/* 把 item 拿到 t 上，会不会被拦住。返回拦住的原因，空串表示可以动手 */
const HOT=['hdmi','usbk','lan'],SOFT=['mk','bootf','install','oobe','drv','osskip','bios','hz'];
function block(s,q,it,t){
 if(s.panel&&!['hdmi','usbk','lan','ac'].includes(it))return'侧板盖着，手伸不进去。先点侧板拆下来。';
 if(live(s)&&!HOT.includes(it))return'机器还通着电。先断电，再伸手进去。';
 const n=IN[it],wrong=why=>why||`${n}和“${TN[t]}”形状对不上，插不进去。`;
 switch(it){
 case'cpu':if(t!='socket')return wrong();if(!s.lever)return'插座的金属盖还压着。先点插座，把拉杆抬起来。';return'';
 case'ram':return t=='RAM'?'':wrong(t.startsWith('pcie')?'这是给显卡的插槽，比内存槽短，缺口也不同。':'');
 case'm2':if(t!='M2_1')return wrong(t.startsWith('pcie')?'那是显卡插槽。固态硬盘是一小片口香糖大小的板子，有自己的 M.2 插槽。':'');if(s.hs)return'插槽上还盖着散热片。先点散热片，拆下来。';if(s.gpu)return'显卡挡在上面，手伸不进去。先拆显卡。';return'';
 case'hs':if(t!='M2_1')return wrong();if(s.gpu)return'显卡挡在上面。先拆显卡。';if(s.m2==1)return'固态还翘着，没拧螺丝，盖不下去。';return'';
 case'paste':if(t!='socket')return'硅脂只涂在 CPU 顶盖上，涂到别处可能短路。';if(!s.cpu)return'CPU 还没装。硅脂绝对不能滴进空插座里。';if(s.lever)return'先把插座的拉杆压好，再涂硅脂。';return'';
 case'cooler':if(t!='socket')return wrong('散热器要压在 CPU 上，才能把热带走。');if(!s.cpu)return'CPU 还没装，散热器没有东西可压。';if(q.cool.aio&&!s.board)return'水冷头和冷排连在一起，冷排要锁在机箱上。先把主板装进机箱。';if(s.lever)return'插座的拉杆还没压好。';return'';
 case'rad':if(t=='RAD_REAR')return'后面只有一个 12 厘米的风扇位，240 的冷排放不下。';if(t=='RAD_LOW')return'冷排放在底部，水泵就成了整条水路的最高点，气泡会聚在泵里，又吵又伤泵。';if(t!='RAD_TOP')return wrong();return s.cooler?'':'先把水冷头压到 CPU 上。';
 case'pump':if(t=='AIO_PUMP')return'';if(t=='CPU_FAN'||t=='SYS_FAN')return'插得进去，但风扇针会按温度降速，水泵要一直全速转。找标着 AIO_PUMP 的那一组。';return wrong('水泵线是一个小插头，要找一排 4 根针的地方。');
 case'usbk':if(!s.board)return'主板还没进机箱。';if(t!='USB_R')return wrong();return s.mk?'':'这个 U 盘还是空的。先在另一台电脑上把它做成安装盘。';
 case'lan':return!s.board?'主板还没进机箱。':t=='LAN'?'':wrong();
 case'cfan':if(t=='AIO_PUMP')return'这组针会一直全速，风扇会很吵。它是留给水泵的。';if(t=='CPU_FAN'||t=='SYS_FAN'){if(s.sfan==t)return'这组针已经插了机箱风扇。';return''}return wrong('风扇线是 4 针小插头，要找一排 4 根针的地方。');
 case'sfan':if(t=='AIO_PUMP')return'这组针会一直全速，风扇会很吵。它是留给水泵的。';if(!s.board)return'主板还没进机箱，机箱风扇的线够不着。';if(t=='CPU_FAN'||t=='SYS_FAN'){if(t=='CPU_FAN'&&s.cfan=='CPU_FAN')return'这组针已经插了散热器风扇。';if(t=='SYS_FAN'&&s.cfan=='SYS_FAN')return'这组针被散热器风扇占着。';return''}return wrong('风扇线是 4 针小插头，要找一排 4 根针的地方。');
 case'board':return t=='CASE'?'':wrong('主板要平放到机箱里那一排铜柱上。');
 case'psu':return t=='PSU_BAY'?'':wrong('这里放不下电源。电源仓在机箱底部靠后，后面有一个方形开口。');
 case'gpu':if(!t.startsWith('pcie'))return wrong('显卡要插进主板上最长的那种插槽。');if(!s.board)return'显卡的铁片要锁在机箱后面。等主板进了机箱再装。';if(s.covers)return'机箱后面的挡片还没拆，显卡的接口伸不出去。先点机箱后面的挡片。';return'';
 case'hdmi':if(t=='HDMI_MB'||t=='HDMI_GPU')return s.board?'':'主板还没进机箱。';return wrong('显示器线要插到机箱背面的视频口。');
 case'ac':if(t!='AC')return wrong('这根线插到机箱背面、电源自己的插口上。');return s.psu?'':'电源还没装。';}
 // 剩下的都是电源线和机箱线
 if(!s.board&&it!='eps'&&it!='atx')return'主板还没进机箱，机箱里的线够不着。';
 if((it=='atx'||it=='eps'||it=='gpw')&&(!s.psu||!s.board))return s.psu?'主板还没进机箱，线够不着。':'电源还没装，线是从电源来的。';
 if(CAB[it][1]==t)return'';
 if(it=='eps'&&t=='GPU_PWR')return'看着都是 8 针，其实每个针孔的形状不一样，正负极也是反的。这是 CPU 供电线，硬插会烧。';
 if(it=='gpw'&&t=='EPS')return'看着像，但这是显卡供电线，和 CPU 供电口的针孔形状、极性都不同。';
 if(it=='gpw'&&t=='ATX24')return'24 针口要插最宽的那根线。';
 if(it=='fp')return'开机键的插头只有 2 个孔。要找主板右下角那一小片标着 F_PANEL 的针脚。';
 return wrong()}
/* 动作。返回 {ok,msg}；ok=0 时状态不变 */
const no=msg=>({ok:0,msg}),yes=(msg='')=>({ok:1,msg});
function op(s,q,name,a={}){
 const free=['ac','sw','power','off','panel',...HOT,...SOFT],hot=free.includes(name)&&name!='panel'||name=='out'&&HOT.includes(a.p);if(s.panel&&!free.includes(name)&&!(name=='out'&&[...HOT,'ac'].includes(a.p)))return no('侧板盖着，手伸不进去。先点侧板拆下来。');if(live(s)&&!hot)return no('机器还通着电。先断电，再伸手进去。');
 const b=(it,t)=>block(s,q,it,t);let r;
 switch(name){
 case'lever':if(s.cooler)return no('散热器压在上面，拉杆动不了。');s.lever=s.lever?0:1;return yes(s.lever?'拉杆抬起，金属盖翻开了。':s.cpu?'拉杆压下去要用点力，这是正常的。CPU 压紧了。':'空插座盖上了。');
 case'cpu':if(r=b('cpu','socket'))return no(r);if(a.rot)return no('方向不对：CPU 角上的金色三角，要对着插座上的三角。硬压会压弯底下的针脚。');s.cpu=1;return yes('轻轻一放就落进去了。放 CPU 从来不需要用力。');
 case'ram':if(r=b('ram','RAM'))return no(r);if(!(a.slot in s.ram))return no('没有这条槽。');if(s.ram[a.slot]==2)return no('这条槽已经有内存了。');if(a.flip)return no('缺口没对上槽里的凸起。把内存条掉个头。');if(!s.ram[a.slot]&&sticks(s)>=q.ram.k)return no('内存条都装上了。');s.ram[a.slot]=a.half?1:2;return a.half?{ok:1,half:1,msg:'只进去了一半，两头的卡扣还没弹起来。'}:yes('咔哒。两头的卡扣都扣住了。');
 case'hsoff':if(s.gpu)return no('显卡挡着，先拆显卡。');s.hs=0;return yes('散热片拆下来了，下面就是 M.2 插槽。');
 case'm2':if(r=b('m2','M2_1'))return no(r);s.m2=1;return yes('斜着插到底了。松手后它会翘着，这是正常的。');
 case'm2scr':if(!s.m2)return no('固态还没插。');if(s.gpu)return no('显卡挡在上面，螺丝刀伸不进去。先拆显卡。');s.m2=2;return yes('压平，拧紧。');
 case'hsfilm':s.hsfilm=0;return yes('撕掉了散热片背面的保护膜。');
 case'hs':if(r=b('hs','M2_1'))return no(r);s.hs=1;return yes(s.hsfilm?'盖上了。':'盖上了，导热垫贴着固态。');
 case'paste':if(r=b('paste','socket'))return no(r);s.paste=a.n;return yes(['','中间一粒豌豆大小，压下去会自己摊开。','只有一粒米大小，可能盖不满。','挤了一大坨，压下去会从边上溢出来。'][a.n]);
 case'wipe':s.paste=0;return yes('用酒精棉把旧硅脂擦干净了。');
 case'film':s.film=0;return yes('撕掉了底座上的透明保护膜。');
 case'cooler':if(r=b('cooler','socket'))return no(r);s.cooler=1;s.scr=[0,0];s.uneven=0;return yes('散热器放上去了，还没拧螺丝，先扶稳。');
 case'screw':{if(!s.cooler)return no('散热器还没放上去。');const i=a.i,o=1-i;if(s.scr[i]==2)return no('这一颗已经到底了。');s.scr[i]++;if(s.scr[i]-s.scr[o]>1)s.uneven=1;return yes(s.uneven&&s.scr[i]==2&&s.scr[o]==0?'一边先拧到底了，散热器被压歪了一点。':s.scr[0]==2&&s.scr[1]==2?'两边都拧到底了。':'拧了两圈。')}
 case'loosen':s.scr=[0,0];s.uneven=0;return yes('两颗螺丝都松开了，可以重新拧。');
 case'cfan':if(r=b('cfan',a.t))return no(r);if(!s.cooler)return no('散热器还没装。');s.cfan=a.t;return yes('插好了。');
 case'sfan':if(r=b('sfan',a.t))return no(r);s.sfan=a.t;return yes('插好了。');
 case'board':s.board=1;return yes('主板的孔都对准了下面的铜柱。');
 case'bscr':if(!s.board)return no('主板还没放进去。');s.bscr=1;return yes('九颗螺丝都拧上了，不用拧得很死。');
 case'psu':s.psu=1;s.flip=a.flip?1:0;return yes(s.flip?'推进去了，电源风扇朝上。':'推进去了，电源风扇朝下，对着底部的进风口。');
 case'covers':s.covers=0;return yes('拆掉了两片挡片。');
 case'gpu':if(r=b('gpu',a.t))return no(r);if(s.gpu&&s.gpu!=a.t)return no('显卡已经插着了。');s.gpu=a.t;s.gseat=a.half?1:2;return a.half?{ok:1,half:1,msg:'还没到底，插槽尾部的卡扣没有响。'}:yes('咔哒，插槽尾部的卡扣锁住了。');
 case'gscr':if(!s.gpu)return no('显卡还没插。');s.gscr=1;return yes('铁片锁在机箱上了，显卡不会往下坠。');
 case'atx':case'eps':case'gpw':if(r=b(name,CAB[name][1]))return no(r);if(name=='gpw'&&!s.gpu)return no('显卡还没装。');if(!s[name])s.rt[name]=q.neat?0:1,s.tie=q.neat?s.tie:0;s[name]=a.half?1:2;return a.half?{ok:1,half:1,msg:'插进去一点，但卡扣还没扣上。'}:yes('卡扣扣住了。轻轻往外拉一下，拉不出来就对了。');
 case'rad':if(r=b('rad',a.t||'RAD_TOP'))return no(r);s.rad=a.flip?2:1;return yes(s.rad==2?'冷排锁在顶部了，风扇往机箱里吹。':'冷排锁在顶部了，风扇往外排热。');
 case'pump':if(r=b('pump',a.t||'AIO_PUMP'))return no(r);s.pump='AIO_PUMP';return yes('水泵线插好了，通电就会一直全速转。');
 case'lan':if(r=b('lan','LAN'))return no(r);s.lan=1;return yes('网线插好了，口子旁边的小灯会闪。');
 case'usbk':if(r=b('usbk','USB_R'))return no(r);s.usbk=1;return yes('U 盘插在主板背面的 USB 口上了。');
 case'mk':if(a.w=='off'){s.mk=1;return yes('安装盘做好了。U 盘里原来的东西都清空了。')}return no(a.w=='pack'?'别人改过的系统，里面多半塞了推广软件，甚至后门。装系统只用官网下载的。':'把文件夹拷过去没有用。启动盘需要专门的引导文件，要用工具来做。');
 case'bootf':s.bootf=a.d;return yes(a.d=='usb'?'下次开机先找 U 盘。':'下次开机先找固态硬盘。');
 case'install':if(!s.usbk||!s.mk)return no('没有找到安装文件。');if(a.d=='usb')return no('这是安装盘自己。选它会把安装文件清掉，也装不进去。看容量和名字，选固态硬盘。');if(s.m2!=2)return no('没有找到固态硬盘。');s.os=1;s.dg=s.dm=0;return yes('文件拷完了，机器要自己重启一次。');
 case'oobe':if(s.os!=1)return no('还没到这一步。');if(!s.lan)return no('这一步要联网才能继续。无线网卡的驱动还没装，最省事的办法是先插网线。');s.os=2;return yes('设置完成，进到桌面了。');
 case'drv':if(s.os!=2)return no('先把系统装好。');s[a.k=='g'?'dg':'dm']=1;return yes(a.k=='g'?'显卡驱动装好了。':'主板驱动装好了，芯片组、声卡、无线网卡都认出来了。');
 case'osskip':if(!s.lan||s.m2!=2)return no('先把固态装好、网线插上。');Object.assign(s,{os:2,dg:1,dm:1,mk:1,usbk:0,bootf:'ssd'});return yes('系统和驱动都装好了。');
 case'route':{const H={atx:'HOLE_R1',eps:'HOLE_TL',gpw:'HOLE_R3'};if(!(a.k in H)||!s[a.k])return no('这根线还没插。');if(a.h=='HOLE_R2'&&s.gpu&&a.k=='gpw')return no('这个孔被显卡挡在后面，线穿不出来。');if(a.h!=H[a.k])return no('从这个孔出来，线还要在正面横跨半块主板。找离插座最近的孔。');s.rt[a.k]=0;s.tie=0;return yes('线从背后绕过来，正面只露出一小段。')}
 case'tie':if(!s.board)return no('主板还没进机箱。');if(a.at=='fan')return no('扎在风扇框上，线头容易被扇叶卷进去。');if(a.at=='vent')return no('那里是电源的进风口，线堆在那里会闷住它。');if(Object.keys(s.rt).some(k=>s[k]&&s.rt[k]))return no('正面还有线横着，先绕到背后再扎。');s.tie=1;return yes('用扎带固定在背板的扣位上了，留了一点余量，没有勒死。');
 case'panel':if(s.panel){s.panel=0;return yes('侧板拆下来了。')}if(!s.board)return no('里面还是空的。');if(Object.keys(s.rt).some(k=>s[k]&&s.rt[k]))return no('有线鼓在正面，侧板会压到它。先把线理到背后。');if(!s.tie)return no('背后的线一大团，另一边的侧板关不上。先扎好。');s.panel=1;return yes('侧板盖好了。');
 case'usb':if(r=b('usb','USB3'))return no(r);s.usb=1;return yes('插好了，机箱前面的 USB 口能用了。');
 case'fp':if(r=b('fp','F_PANEL'))return no(r);s.fp=a.p;return yes('插上了。');
 case'hdmi':if(r=b('hdmi',a.t))return no(r);if(a.t=='HDMI_GPU'&&!s.gpu)return no('还没有装显卡。');s.hdmi=a.t=='HDMI_GPU'?'gpu':'mb';return yes('显示器接上了。');
 case'ac':if(!s.psu)return no('电源还没装。');s.ac=1;return yes('电源线插上了。');
 case'sw':s.sw=s.sw?0:1;if(!s.sw)s.on=0;return yes(s.sw?'电源开关拨到 I，通电了。':'电源开关拨到 O，断电了。');
 case'off':s.sw=0;s.on=0;return yes('关机，并把电源开关拨到 O。');
 case'power':{if(s.on){s.on=0;return yes('关机了。')}const p=post(s,q);s.on=p.fans?1:0;return{ok:1,msg:p.fans?'':'按下去，什么反应都没有。',post:p}}
 case'bios':s.expo=a.expo?1:0;return yes(s.expo?'打开了内存的预设超频。':'关掉了内存的预设超频。');
 case'hz':s.hz=a.hz;return yes(`刷新率改成 ${a.hz} 赫兹。`);
 case'out':{const p=a.p;if(p=='cpu'){if(s.cooler)return no('散热器还压着 CPU。先拆散热器。');if(!s.lever)return no('先把拉杆抬起来。');s.cpu=0;s.paste=0;return yes('CPU 取出来了，注意别碰底下的触点。')}
  if(p=='cooler'){s.cooler=0;s.scr=[0,0];s.uneven=0;s.cfan='';s.paste=0;s.rad=0;s.pump='';return yes(q.cool.aio?'冷排和水冷头一起拆下来了。旧硅脂已经擦掉，装回去之前要重新涂。':'散热器拆下来了。旧硅脂已经擦掉，装回去之前要重新涂。')}
  if(p=='m2'){if(s.hs)return no('先拆上面的散热片。');s.m2=0;return yes('固态取出来了。')}
  if(p=='gpu'){s.gpu='';s.gseat=s.gscr=s.gpw=0;if(s.hdmi=='gpu')s.hdmi='';return yes('拔掉供电线、松开卡扣，显卡取出来了。')}
  if(p in s.ram){s.ram[p]=0;return yes('掰开两头的卡扣，内存条取出来了。')}
  if(p=='board'){if(s.gpu)return no('先拆显卡。');if(s.rad)return no('先拆水冷。');Object.assign(s,{board:0,bscr:0,atx:0,eps:0,usb:0,fp:'',sfan:'',hdmi:'',lan:0,usbk:0});return yes('线都拔掉，主板取出来了。')}
  if(p=='psu'){Object.assign(s,{psu:0,atx:0,eps:0,gpw:0,ac:0});return yes('电源取出来了。')}
  if(p=='rad'){s.rad=0;return yes('冷排拆下来了。')}if(['atx','eps','gpw','usb','ac','usbk','lan'].includes(p)){s[p]=0;if(p=='ac')s.on=0;return yes('拔下来了。')}if(['fp','sfan','cfan','hdmi','pump'].includes(p)){s[p]='';return yes('拔下来了。')}return no('这个拆不了。')}}
 return no('做不了这个动作。')}
/* 按下电源键之后会怎样 */
function post(s,q){const R=(o)=>({fans:1,led:'',screen:'none',ok:0,...o});
 if(!s.ac)return R({fans:0,why:'ac'});if(!s.sw)return R({fans:0,why:'sw'});if(!s.psu||!s.board||s.atx!=2)return R({fans:0,why:'atx'});if(s.fp!='PWR')return R({fans:0,why:'fp'});
 const ns=s.hdmi?'nosignal':'none';
 if(s.eps!=2)return R({led:'CPU',screen:ns,why:'eps'});if(!s.cpu||s.lever)return R({led:'CPU',screen:ns,why:'cpu'});
 const st=Object.values(s.ram);if(!st.some(x=>x==2)||st.some(x=>x==1))return R({led:'DRAM',screen:ns,why:'ram'});
 if(s.gpu&&(s.gseat!=2||s.gpw!=2))return R({led:'VGA',screen:ns,why:s.gseat!=2?'gseat':'gpw'});
 if(!s.gpu&&!q.cpu.igpu)return R({led:'VGA',screen:ns,why:'nogpu'});
 const pic=s.hdmi=='gpu'?!!s.gpu:s.hdmi=='mb'?q.cpu.igpu:0,scr=x=>pic?x:ns;
 if(!s.cooler)return R({screen:scr('hot'),why:'nocooler',dies:1});
 if(s.cfan!='CPU_FAN')return R({screen:scr('fan'),why:'cfan',ok:0,part:1});
 if(s.m2!=2)return R({led:'BOOT',screen:scr('nodisk'),why:'m2'});
 if(!pic)return R({screen:ns,why:s.hdmi?'hdmi':'nohdmi'});
 return R({screen:'post',ok:1,why:'',next:s.usbk&&s.bootf=='usb'?'usb':s.os==0?'empty':s.os==1?'oobe':'sys'})}
/* 进系统后的体检 */
function bench(s,q){const A=s.ram.A1||s.ram.A2,B=s.ram.B1||s.ram.B2,dual=A&&B?1:0,W=q.cpu.w;
 const aio=q.cool.aio;let t=48+W*(aio?.13:.2)+(aio&&!s.pump?52:0)+(aio&&!s.rad?14:0)+(aio&&s.rad==2?2:0)+(s.rt.eps&&s.eps?7:0)+(s.sfan&&s.rt.atx&&s.atx?1:0)+(q.cool.tdp<W?16:0)+(s.film?34:0)+(s.paste==0?26:s.paste==2?7:s.paste==3?2:0)+(s.uneven?6:0)+(s.sfan?0:6);const hot=t>=95;t=Math.min(97,Math.round(t));
 const slow=s.ram.A1||s.ram.B1?1:0,mt=q.ram.ddr==5?(s.expo?(slow&&!(s.ram.A2&&s.ram.B2)?5200:6000):4800):s.expo?3200:2133,igpuRun=s.hdmi=='mb';
 const q2=igpuRun?{...q,gpu:{...q.gpu,perf:0}}:q,f=fps(q2,'1080p',{dual,expo:s.expo,hot,lane:s.gpu=='pcie2'}),L=[];
 if(s.film)L.push(['散热器底座的保护膜没撕','热传不出去，CPU 一忙就到九十多度，只好自己降速。']);
 else if(s.paste==0)L.push(['没有涂硅脂','底座和 CPU 之间有看不见的缝，空气几乎不导热。']);
 if(s.paste==2&&!s.film)L.push(['硅脂太少','没盖满顶盖，温度高了几度。']);if(s.paste==3)L.push(['硅脂太多','不影响使用，只是溢出来，以后拆的时候很脏。']);
 if(aio&&!s.pump)L.push(['水泵没有转','水不流动，热就停在水冷头里。水泵线要插 AIO_PUMP。']);if(aio&&!s.rad)L.push(['冷排没有固定','冷排要锁在机箱顶部，不能晃着放。']);if(aio&&s.rad==2)L.push(['冷排风扇往里吹','能用，但会把热风送回机箱。装在顶部时，往外排更好。']);
 if(s.rt.eps&&s.eps)L.push(['有线碰到了散热器的风扇','CPU 供电线从正面横过去，扇叶会刮到它。改从背后走。']);else if((s.rt.atx&&s.atx)||(s.rt.gpw&&s.gpw))L.push(['线从正面横过去','挡风，也难打理。从背后的孔穿过来。']);
 if(s.os==2&&!s.dg)L.push(['显卡驱动没有装','系统只用基本的显示驱动，游戏跑不起来。']);if(s.os==2&&!s.dm)L.push(['主板驱动没有装','无线网卡、声卡可能用不了，芯片组也跑不出最好的状态。']);if(s.usbk&&s.os==2)L.push(['安装 U 盘还插着','下次开机可能又跑进安装程序，拔掉收好。']);
 if(s.uneven)L.push(['散热器压歪了','一边先拧死，另一边没贴紧。松开后交替拧。']);
 if(q.ram.k>1&&!dual)L.push(['两根内存走了单通道','都插在同一个通道上了。换到第 2 和第 4 条槽。']);else if(slow&&dual)L.push(['内存没插在推荐的槽里','两根内存应该插第 2 和第 4 条（A2、B2），信号更好，频率才跑得上去。']);
 if(!s.expo)L.push(['内存没跑到标称速度',`买的是 ${q.ram.ddr==5?6000:3200}，现在只有 ${mt}。进 BIOS 打开 EXPO 或 XMP。`]);
 if(s.gpu=='pcie2')L.push(['显卡插在了第二条槽','那条槽只有 4 条通道，第一条有 16 条。']);
 if(igpuRun&&s.gpu)L.push(['显示器插在主板上','画面走的是核显，独立显卡在旁边闲着。']);
 if(!s.sfan)L.push(['机箱风扇没有转','热空气排不出去，里面会闷。']);
 if(s.flip)L.push(['电源风扇朝上','它会吸机箱里的热空气，也没有滤网。能用，但朝下更好。']);
 if(!s.bscr)L.push(['主板没拧螺丝','搬动时会晃，可能碰到机箱短路。']);if(s.gpu&&!s.gscr)L.push(['显卡没锁螺丝','时间久了会往下坠。']);
 if(!s.usb)L.push(['前置 USB 没接','机箱前面的 USB 口不能用。']);if(s.hsfilm&&s.hs&&s.m2)L.push(['固态散热片的膜没撕','导热垫隔着一层膜，固态会偏热。']);
 if(!s.hs)L.push(['固态散热片没装回去','长时间拷文件时会变慢。']);
 if(s.hz<144)L.push(['显示器只跑在 60 赫兹','显示器能到 144。在系统的显示设置里改。']);
 return{t,hot,mt,dual,fps:s.dg?Math.round(f.v):0,seen:Math.min(s.hz,Math.round(f.v)),snd:s.rt.eps&&s.eps?'哒哒的刮擦声':aio&&!s.pump?'风扇一直在吼':hot?'风扇很吵':'正常',L}}
/* 修电脑：在装好的机器上动手脚 */
const FIX=[
{n:'按了没反应',say:'“我昨天给机箱擦了擦灰，今天按开机键，一点反应都没有。”',m:s=>{s.sw=0},par:0,tip:'完全没反应，先查电有没有进来，从外往里查：插座、电源线、电源背后的开关，最后才拆机箱。',win:'电源背后的开关被碰到了 O。这是最常见的“坏了”，也是最先要查的。'},
{n:'新装的，按了没反应',say:'“第一次自己装，电都通了，按开机键就是不动。”',m:s=>{s.fp='RST'},par:2,tip:'电源通着，但按键没有用。按键的信号靠一根很细的小插头传到主板，看看它插在哪两根针上。',win:'开机键的插头插到了重启键的针脚上。说明书里那张小图一定要看。'},
{n:'风扇转，屏幕黑',say:'“灯亮了，风扇也在转，屏幕就是黑的。主板上有个小灯一直亮着。”',m:s=>{s.eps=0},par:1,tip:'先看主板右上角哪个调试灯亮着。CPU 灯亮，先查 CPU 有没有吃到电。',win:'CPU 供电线没插。它在主板左上角，藏在散热器后面，新手最容易漏。'},
{n:'搬家以后开不了机',say:'“搬了一次家，就开不了机了，风扇会转。”',m:s=>{s.ram.A2=1},par:1,tip:'调试灯停在 DRAM，说的是内存。先把内存重新插紧，不用急着买新的。',win:'内存条松了。搬运、热胀冷缩都可能让它翘起一点点，重新按紧就好。'},
{n:'装好了，没信号',say:'“风扇转，灯都灭了，说明自检过了吧？可是显示器说没有信号。”',m:s=>{s.hdmi='mb'},par:2,tip:'四个调试灯都灭了，说明主机多半没事。问题在主机和显示器之间。去背面看看线插在哪里。',win:'显示器线插在了主板上，而这颗 CPU 没有核显。装了独立显卡，线就要插显卡。'},
{n:'显卡的灯亮着',say:'“换了新显卡以后就没画面了。旧卡没有另外插线。”',m:s=>{s.gpw=1},par:1,tip:'VGA 灯亮，查显卡三件事：插到底没有、供电线插了没有、插紧没有。',win:'供电线只插进去一半。新的 16 针接口尤其要插到底，没插紧会发热，严重时会烧化。'},
{n:'玩一会儿就卡',say:'“刚装好的，玩十分钟就开始卡，风扇声音像吹风机。”',m:s=>{s.film=1;s.on=0},par:9,tip:'先开机看 CPU 温度。快到一百度，就是热没有传出去：硅脂、底座、螺丝，都要拆下散热器才看得到。',win:'散热器底座的保护膜没撕。拆下来撕掉、重新涂硅脂、重新装，温度就下来了。'},
{n:'开机停在风扇报错',say:'“每次开机都停在一行英文，要按 F1 才能进系统。”',m:s=>{s.cfan='SYS_FAN';s.sfan=''},par:3,tip:'屏幕上那行英文已经告诉你了：主板在 CPU_FAN 那里没有看到风扇。',win:'散热器风扇插错了地方。主板只盯着 CPU_FAN，那里没有转速就会报警。'},
{n:'找不到硬盘',say:'“能进 BIOS，但是系统起不来，说没有可以启动的设备。”',m:s=>{s.m2=1;s.hs=0},par:7,tip:'BOOT 灯亮，说的是启动盘。固态硬盘拧螺丝了吗？没拧它会翘起来，接触不到。',win:'固态硬盘没有拧螺丝，翘起来就接触不良。'},
{n:'比同学的慢',say:'“我和同学的配置一模一样，游戏帧数却少了一大截。”',m:s=>{s.ram={A1:2,A2:2,B1:0,B2:0};s.expo=0},par:2,tip:'两台配置一样，差别就在设置和插法。看看内存有没有走双通道，速度是不是标称的速度。',win:'两根内存插在同一个通道里，BIOS 里也没打开 EXPO。两样都改过来，不花一分钱。'},
{n:'高刷屏像没买一样',say:'“花钱买了 144 赫兹的显示器，看着和以前一样。”',m:s=>{s.hz=60},par:0,tip:'帧数够不够？够的话，看看系统里显示器设成了多少赫兹。',win:'系统默认只开 60 赫兹，要自己在显示设置里改。'},
{n:'装系统装了三遍',say:'“进度条走完，自己重启，然后又回到安装的第一页。我已经装了三遍了。”',m:s=>{Object.assign(s,{os:1,dg:1,dm:1,usbk:1,bootf:'usb',expo:1})},par:1,tip:'文件其实已经拷进固态了。想一想重启之后，机器先去哪里找系统。',win:'重启后机器又从 U 盘启动了。第一次重启时拔掉 U 盘，或者把固态调回第一位，就会接着往下装。'},
{n:'卡在“连接到网络”',say:'“系统装到一半，要我连接网络，可是列表是空的，也没有跳过按钮。”',m:s=>{Object.assign(s,{os:1,dg:1,dm:1,lan:0})},par:1,tip:'无线网卡的驱动还没有装，所以看不到无线网。有没有不需要另装驱动的上网办法？',win:'插网线最省事。没有网线的话，可以用手机的 USB 网络共享，或者提前把网卡驱动拷进 U 盘。'},
{n:'新系统，游戏打不开',say:'“系统刚装好，桌面看着正常，一开游戏就报错。”',m:s=>{s.dg=0},par:0,tip:'硬件都认出来了吗？看看系统里显示的是哪种显示适配器。',win:'显卡驱动没有装。去显卡厂商的官网下载，不要用来路不明的“驱动大师”。'},
{n:'理过线以后有怪声',say:'“我自己加了一根线，现在一开机就哒哒哒响，CPU 也比以前热。”',m:s=>{s.rt.eps=1;s.tie=0},par:1,tip:'哒哒声是有东西在敲扇叶。断电以后转一下画面，看看哪根线离风扇太近。',win:'CPU 供电线从正面拉过去，碰到了散热器的风扇。从左上角的孔绕到背后就好了。'},
{n:'水冷也压不住',say:'“花钱换了水冷，结果比以前还热，待机都烫手。”',q:{cool:'k4'},m:s=>{s.pump=''},par:1,tip:'水冷靠水流动来搬热。温度这么高，先确认水有没有在流。',win:'水泵线没有插，水不流动，水冷头里的水很快就烧热了。'}];
const fault=(i,q)=>{const s=full(q);for(const k of[].concat(i))FIX[k].m(s);return s};
const fixed=(s,q)=>{const p=post(s,q);return s.on&&p.ok&&p.next=='sys'&&!bench(s,q).L.length};
return{SOFT,CAT,KN,DEF,pick,total,load,check,fps,ORD,judge,best,blank,full,left,block,op,post,bench,FIX,fault,fixed,live,sticks,CAB,TN,IN}})();
if(typeof module!='undefined')module.exports=Sim;

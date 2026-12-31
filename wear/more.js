/* 第三组课“配饰和更多单品”，更多改一件、场合、参考穿搭，以及“今日挑战”的场景 */
{
const p=(...a)=>a.map(x=>`<p>${x}</p>`).join(''),{C,IT,mk,bads,judge,avgF,warm,parts,acs,isDr,belted,lum,AK}=W,rest=o=>bads(o)[0]?.t||'',ACC=['acc'],ALL=['outer','top','bot','shoe','acc','how'],has=(o,k,...t)=>t.length?t.includes(o[k][0]):!!o[k][0];
const D=(t,o,sl,goal,h,hint,x={})=>({t,o,h,w:{k:'dress',sl,goal},hint,...x}),A=(t,o,h,q,op,a,w,x={})=>({t,o,h,ask:{q,o:op,a,w},...x}),P2=(t,a,b,h,q,ok,w,x={})=>({t,pair:[a,b],h,ask:{q,o:['A','B'],a:ok,w},...x});
const G={outer:['blazer','nv',''],top:['ocbd','lb',''],bot:['taper','kh'],shoe:['loafer','br'],tuck:1},B={top:['tee','w',''],bot:['jeans','dn'],shoe:['sneak','w'],tuck:1};
LES.push(
{adv:2,n:'配饰是干什么的',s:[
 P2('只差三样小东西',B,{...B,hat:['cap','nv'],bag:['tote','cr'],wr:['watch','br']},p('两身都是白 T 恤、牛仔裤、小白鞋。B 多了一顶帽子、一个布包、一块表。'),'哪一身看着像“想过要穿什么”？',1,'对。衣服没变，三样小东西就让一身基本款有了主意。'),
 {t:'配饰分两种',o:{...B,bag:['tote','cr'],belt:['belt','br'],gls:['round','bk']},h:p('<b>有用的</b>：包、手表、眼镜、皮带、帽子、围巾。每天都会用到，先把这些挑好。','<b>好看的</b>：项链、耳饰、手镯、丝巾。它们负责画龙点睛，放在最后加。')},
 D('给基本款加一到三样',B,ACC,o=>{const n=acs(o).length;return!n?'还没有加配饰。':n>3?`加了 ${n} 样，先控制在三样以内。`:rest(o)},p('上面有九个位置：帽子、围巾、领口、眼镜、耳饰、包、腰带、手腕、袜子。随便挑一到三样。'),'包和手表最不容易出错。')],
 end:p('先买天天用得上的，再买让你心动的。')},
{adv:2,n:'包',s:[
 P2('西装该背什么',{outer:['blazer','ch',''],top:['shirt','w',''],bot:['suit','ch'],shoe:['derby','bk'],tuck:1,bag:['back','bk']},{outer:['blazer','ch',''],top:['shirt','w',''],bot:['suit','ch'],shoe:['derby','bk'],tuck:1,bag:['brief','bk']},p('同一套西装，换了包。'),'见客户时哪身更合适？',1,'对。双肩包的带子会把西装肩膀压皱。电脑重，可以用能手提的公文包或结实的托特包。'),
 A('大小看你带什么',{...G,bag:['tote','br']},p('每天要带电脑、水杯、充电器、一本书。'),'买哪种最省心？',['好看的小手提包，再拎一个纸袋','能放下电脑、底部挺的托特包或公文包','腰包'],1,'对。纸袋一出现，整身都白搭了。先列要带的东西，再选包。'),
 D('给周末配一个包',{outer:['chore','ol',''],top:['tee','w',''],bot:['jeans','dn'],shoe:['hi','w'],tuck:1},ACC,o=>!has(o,'bag')?'还没背包。':o.bag[0]=='brief'?rest(o)||'公文包太正式了。':rest(o),p('去公园，带水、相机和一本书。手最好空出来。'),'斜挎包、双肩包或胸包，颜色用中性色最稳。'),
 A('包和鞋要同色吗',{...G,bag:['cross','br']},p('很多老规矩说：包、鞋、皮带必须一个颜色。'),'现在一般怎么看？',['必须完全同色','正式场合尽量同色，平时颜色有关联就行','完全不用管'],1,'对。正式时同色最省心。平时同一个色系，或者包和身上某个小地方呼应，就够了。')],
 end:p('包是用得最久的一件配饰，按带的东西选大小，按最常去的地方选正式度。')},
{adv:2,n:'帽子',s:[
 {t:'六种帽子，六种心情',o:{outer:['pea','nv',''],top:['turtle','cr',''],bot:['jeans','dn'],shoe:['chelsea','br'],hat:['beret','wn']},h:p('<b>棒球帽</b> 休闲、运动　<b>毛线帽</b> 冬天、户外<br><b>渔夫帽</b> 遮阳、街头　<b>贝雷帽</b> 文艺、复古<br><b>礼帽</b> 秋冬外套　<b>草帽</b> 夏天、海边')},
 D('大衣配哪顶',{outer:['coat','ch',''],top:['turtle','cr',''],bot:['pleatp','bk'],shoe:['chelsea','bk'],hat:['cap','rd']},ACC,o=>!has(o,'hat')?'这次一定要戴一顶。':['cap','bucket','straw'].includes(o.hat[0])?`${IT.hat[o.hat[0]][0]}和这身对不上，换一种。`:rest(o),p('红色棒球帽和这身大衣各说各的。换一顶合得来的。'),'贝雷帽、礼帽都行，颜色选中性色或酒红。'),
 A('戴上显头大',{...B,hat:['bucket','bk']},p('同一顶帽子，有人戴着刚好，有人显得头大。'),'最先该调什么？',['换贵的','帽子的深浅和帽檐大小：帽冠别太浅，帽檐和脸宽差不多','把头发全塞进去'],1,'对。帽冠太浅会浮在头顶，像顶着个碗。试戴时看侧面，也要露一点头发出来。'),
 A('进屋要不要摘',{outer:['blazer','nv',''],top:['knit','lg',''],bot:['chino','kh'],shoe:['loafer','br']},p('去老师办公室，或者正式的餐厅。'),'帽子怎么办？',['一直戴着，造型的一部分','进门就摘下来，拿在手里或放进包里'],1,'对。出门前想好摘了帽子头发会不会塌，这也是搭配的一部分。')],
 end:p('帽子最先被看到。第一顶选藏青、黑或米色，百搭。')},
{adv:2,n:'领口',s:[
 {t:'领口是脸的画框',o:{outer:['blazer','nv',''],top:['shirt','w',''],bot:['suit','nv'],shoe:['oxford','bk'],nk:['tie','wn'],tuck:1},h:p('别人看你，大半时间在看脸和领口。这一小块的功夫最划算。','领带、领结要有衬衫领子托着；项链、小丝巾适合圆领、V 领或高领。')},
 D('系一条领带',{outer:['blazer','ch',''],top:['tee','w',''],bot:['suit','ch'],shoe:['derby','bk'],nk:['tie','rd'],tuck:1},['top','acc'],o=>!['tie','ktie'].includes(o.nk[0])?'领带要留着。':rest(o),p('领带挂在了 T 恤上。让它有地方待。'),'里面换成有领子的衬衫。颜色可以选酒红或藏青，比正红沉稳。'),
 A('领带打多长',{outer:['blazer','nv',''],top:['shirt','lb',''],bot:['suit','nv'],shoe:['derby','br'],nk:['tie','nv','dt'],belt:['belt','br'],tuck:1},p('领带打好，照镜子。'),'尖端停在哪里最合适？',['肚脐上面','皮带扣附近','大腿中间'],1,'对，刚碰到皮带扣。太短像小学生，太长像没系好。'),
 A('项链和领型',{outer:['cardi','ch',''],top:['vneck','cr',''],bot:['jeans','bk'],shoe:['flat','bk'],nk:['pend','gd'],hair:2},p('V 领毛衣，想戴一条项链。'),'哪种最顺？',['坠子落在 V 字里面，形状和领口一致','坠子正好压在领边上','五条叠着戴'],0,'对。项链顺着领口走，或者落在露出皮肤的地方。压在领边上会一直打架。'),
 D('高领外面',{outer:['coat','cm',''],top:['turtle','bk',''],bot:['jeans','dn'],shoe:['chelsea','bk'],hair:1},ACC,o=>!['chain','pend','pearl'].includes(o.nk[0])?'在“领口”里选一条项链。':rest(o),p('黑色高领是一块很好的底板。给它加一条项链。'),'金色细链、吊坠或珍珠，都会从黑色里跳出来。')],
 end:p('有领子配领带，没领子配项链或丝巾。一次一样就够。')},
{adv:2,n:'皮和金属',s:[
 {t:'两条老规矩，很好用',o:{...G,belt:['belt','br'],wr:['watch','br']},h:p('<b>皮跟皮走</b>：皮鞋、皮带、表带，颜色一致。<br><b>金属跟金属走</b>：表、皮带扣、首饰，都用金或都用银。','越正式越要遵守，越休闲越可以放开。')},
 D('这身有两处对不上',{outer:['blazer','nv',''],top:['shirt','w',''],bot:['suit','nv'],shoe:['oxford','bk'],belt:['belt','br'],wr:['steel','sv'],ear:['stud','gd'],tuck:1},ACC,o=>!has(o,'belt')?'皮带要留着，只是换个颜色。':o.belt[1]!='bk'?'鞋是黑的，皮带呢？':judge(o).some(v=>v.k=='金属'&&v.s=='tip')?'金色和银色还混在一起。':rest(o),p('整套很正式，可是皮带和金属各管各的。'),'皮带换成黑色；耳钉和手表统一成同一种金属。'),
 A('金银混戴',{top:['knit','bk',''],bot:['jeans','dn'],shoe:['chelsea','bk'],nk:['chain','gd'],wr:['steel','sv'],ear:['hoop','gd'],hair:1},p('奶奶给的金项链，自己买的银色手表，都想戴。'),'怎样看起来是故意的？',['只混一样，祈祷没人发现','金色和银色各出现两次以上，或者有一件本身就是双色','用胶带缠一下'],1,'对。出现一次像疏忽，出现两次就是设计。'),
 A('皮带要不要系',{top:['tee','lg',''],bot:['taper','nv'],shoe:['sneak','w'],tuck:1},p('裤子有皮带环，上衣塞进去了，腰刚好合适。'),'要系吗？',['有环就必须系','正式场合要系；休闲时不系也行，但别让空环太显眼','从来不用'],1,'对。上衣盖住腰的时候，系不系没人知道，舒服就好。')],
 end:p('正式的时候让皮和金属各自统一。平时有一半对上，就已经很整齐。')},
{adv:2,n:'眼镜和耳饰',s:[
 P2('贴着脸的东西最有存在感',{top:['knit','gr',''],bot:['cord','kh'],shoe:['desert','br'],gls:['round','bk']},{top:['knit','gr',''],bot:['cord','kh'],shoe:['desert','br'],gls:['square','sv']},p('只换了一副眼镜。'),'哪副更抢眼？',0,'对。深色、粗框会先被看到。想让人先看眼睛，选细金属框。'),
 A('脸型的说法',{top:['shirt','w',''],bot:['jeans','dn'],shoe:['loafer','br'],gls:['half','br'],tuck:1},p('网上常说“圆脸配方框，方脸配圆框”。'),'怎么用这条建议？',['当成铁律','当成试戴的起点。更重要的是宽度合适、不滑、眼睛在镜片中间'],1,'对。镜框总宽接近脸宽，鼻托贴得稳，比形状重要得多。'),
 A('耳饰和项链',{top:['slip','bk',''],shoe:['heel','bk'],ear:['drop','gd'],hair:3},p('戴了一对长耳坠，晚上吃饭。'),'项链呢？',['配一条同样夸张的','不戴，或者换成很细的','再加一条围巾'],1,'对。耳朵和脖子离得近，让其中一个当主角。'),
 D('自己试一次',{outer:['blazer','cr',''],top:['knit','bk',''],bot:['wide','bk'],shoe:['flat','bk'],tuck:1,hair:1},ACC,o=>!has(o,'ear')&&!has(o,'gls')?'选一副眼镜，或者一对耳饰。':acs(o).length>2?'这次最多两样。':rest(o),p('给脸旁边加一到两样东西。'),'金色耳环配黑和米白很稳。')],
 end:p('脸旁边一次只留一个主角。')},
{adv:2,n:'袜子',s:[
 P2('坐下来才会看见',{outer:['blazer','ch',''],top:['shirt','w',''],bot:['suit','ch'],shoe:['oxford','bk'],pl:0,tuck:1,sock:['crew','w']},{outer:['blazer','ch',''],top:['shirt','w',''],bot:['suit','ch'],shoe:['oxford','bk'],pl:0,tuck:1,sock:['crew','ch']},p('同一套西装，袜子不同。'),'哪身更稳？',1,'对。正装的袜子跟着裤子走，而且要够长，坐下时不露小腿。'),
 D('让袜子当主角',{top:['sweat','lg',''],bot:['bermuda','nv'],shoe:['gat','w']},ACC,o=>!has(o,'sock')?'选一双袜子。':C[o.sock[1]][2]&&o.sock[0]!='stripe'?'这次选一双有颜色的，或者条纹的。':rest(o),p('短裤配中筒袜，袜子就成了重点。'),'酒红、墨绿的中筒袜，或者条纹袜。'),
 A('只有一种袜子时',{...B,sock:['crew','w']},p('懒得每天挑。'),'买哪种最省事？',['一打同款的黑或藏青，再来几双白色运动袜','每双都不一样，每天玩配对','不穿'],0,'对。同款的好处是丢一只也不心疼。')],
 end:p('正式时袜子要隐身，休闲时可以让它说一句话。')},
{adv:2,n:'裙子和连衣裙',s:[
 {t:'一件就是一身',o:{top:['sdr','nv',''],shoe:['loafer','br'],belt:['belt','br'],bag:['tote','br'],hair:2,tuck:0},h:p('连衣裙最省事：不用想上下怎么配。要想的只剩三件：<b>腰线、鞋、外套长度</b>。')},
 P2('腰带的作用',{top:['slip','wn',''],shoe:['heel','bk'],hair:3},{top:['slip','wn',''],shoe:['heel','bk'],belt:['wide','bk'],hair:3},p('同一条吊带长裙。'),'哪身的腰线更清楚？',1,'对。不系也好看，是垂下来的直线；系上就分出上下。看你今天想要哪种。'),
 A('裙子配什么外套',{outer:['denim','dn',''],top:['slip','cr',''],shoe:['sneak','w'],hair:2},p('长裙配外套，长度很要紧。'),'哪种最容易显得利落？',['短到腰的外套，或者比裙子更长的大衣','刚好盖到屁股最宽处的外套'],0,'对。短外套露出腰，长大衣把裙子收进去。停在最宽处，就把那里画了一条线。'),
 D('让百褶裙走路',{outer:['coat','ch',''],top:['hood','lg',''],bot:['pleat','nv'],shoe:['sneak','w'],hair:1,fit:2},['outer','top','shoe','acc','how'],o=>o.bot[0]!='pleat'?'裙子留着。':o.tuck||o.top[0]=='crop'||['turtle','vneck'].includes(o.top[0])&&o.fit<2||isDr(o)?rest(o):'百褶裙已经很有体积了，上面收一收：塞进去，或者换贴身、短一点的上衣。',p('下面蓬开，上面又宽，人就没了形状。把上面收住。'),'换高领衫或衬衫，塞进去，松紧选合身。')],
 end:p('裙子先看腰线，再配外套长度，最后定鞋。')},
{adv:2,n:'外套怎么选',s:[
 A('下雨天爬山',{outer:['shell','ol',''],top:['longt','ch',''],bot:['cargo','kh'],shoe:['run','bk'],bag:['back','bk']},p('秋天，山上可能下雨，走起来会出汗。'),'最该带哪件？',['羊毛大衣','防水透气的冲锋衣，里面穿快干衣，冷了加抓绒','厚羽绒服'],1,'对。三层：贴身的快干，中间的保暖，外面的挡风雨。热了就脱中间那层。'),
 D('8 度，去图书馆',{top:['tee','w',''],bot:['jeans','dn'],shoe:['sneak','w']},['outer','top','acc','how'],o=>warm(o)<6.8?'还不够暖。':warm(o)>11?'进了图书馆会热。':!['fleece','gilet','pea','parka','puffer','coat','bomber','leather','cardi'].includes(o.outer[0])?'要一件外套，进屋能脱。':rest(o),p('外面冷，里面有暖气。试试没用过的外套：抓绒、羽绒马甲、海军短大衣、派克。'),'里面换毛衣，外面短大衣或抓绒；再加条围巾也算保暖。'),
 A('皮夹克配什么',{outer:['leather','bk',''],top:['tee','w',''],bot:['jeans','dn'],shoe:['chelsea','bk'],tuck:1},p('黑色皮夹克本身已经很有态度。'),'里面和下面怎么配最稳？',['铆钉、破洞、骷髅头，一次配齐','干净的白 T 或针织，直筒裤，别的都安静','亮片裤'],1,'对。一件有态度的单品，其他就别再说话了。'),
 A('第一件大衣买什么',{outer:['coat','nv',''],top:['knit','lg',''],bot:['chino','kh'],shoe:['chelsea','br'],acc:['scarf','wn']},p('预算只够一件，要穿五年。'),'怎么选？',['今年最流行的颜色','藏青、炭灰或驼色，单排扣，能套进一件毛衣，长度到膝盖上下','打折最多的'],1,'对。试穿时里面要穿着毛衣，手臂能抬起来，肩膀不紧。')],
 end:p('按最常遇到的天气买外套，按最常去的地方选样子。')},
{adv:2,n:'出门前减一样',s:[
 {t:'一加一加一，就太多了',o:{outer:['blazer','cr',''],top:['blouse','bk',''],bot:['pencil','bk'],shoe:['heel','bk'],hat:['beret','wn'],acc:['scarf','wn'],gls:['sun','bk'],ear:['drop','gd'],bag:['hand','wn'],wr:['bangle','gd'],belt:['wide','bk'],hair:1,tuck:1},h:p('单独看，每样都不错。放在一起，眼睛不知道停在哪里。','一个好用的习惯：出门前照镜子，<b>拿掉最后加上去的那样</b>。')},
 D('减到刚刚好',{outer:['blazer','cr',''],top:['blouse','bk',''],bot:['pencil','bk'],shoe:['heel','bk'],hat:['beret','wn'],acc:['scarf','wn'],gls:['sun','bk'],ear:['drop','gd'],bag:['hand','wn'],wr:['bangle','gd'],belt:['wide','bk'],hair:1,tuck:1},ACC,o=>{const n=acs(o).length;return n<2?'减过头了，留两三样。':n>4?`还有 ${n} 样，再减。`:rest(o)},p('只动配饰，留下二到四样，让它们有主有次。'),'留包和耳饰，再选一样酒红的，和包呼应。'),
 D('从头搭一身，用上三样配饰',{top:['tee','w',''],bot:['jeans','dn'],shoe:['sneak','w']},ALL,o=>{const n=acs(o).length;return n<3?`现在有 ${n} 样配饰，要三样。`:n>4?'太多了，最多四样。':!judge(o).some(v=>v.k=='呼应')?'让一个颜色在身上出现两次，比如包和鞋，或者帽子和袜子。':rest(o)},p('结业题。随便什么风格，要有三到四样配饰，而且至少有一处颜色呼应。'),'棕色乐福鞋、棕皮带、棕表带，再加一个有颜色的小东西。')],
 end:p('会加是本事，会减是眼光。去“今日挑战”练一练吧，那里的题没有尽头。')});
FIX.push(
 {n:'领带去哪儿了',o:{outer:['blazer','nv',''],top:['crop','w',''],bot:['suit','nv'],shoe:['derby','bk'],nk:['tie','wn'],tuck:1},e:'领带要有领子托着，正式的一套里也容不下短上衣。换成衬衫，两件事一起解决。'},
 {n:'赶课的经理',o:{outer:['db','ch',''],top:['shirt','lb',''],bot:['pleatp','ch'],shoe:['monk','br'],bag:['back','rd'],tuck:1},e:'双排扣西装背上红色双肩包，肩膀和气氛都被压垮了。'},
 {n:'白袜子',o:{outer:['blazer','bk',''],top:['shirt','w',''],bot:['suit','bk'],shoe:['oxford','bk'],sock:['crew','w'],pl:0,tuck:1},e:'黑裤子、黑皮鞋，中间一道白。换深色袜，或者干脆不露。'},
 {n:'两张棋盘',o:{outer:['chore','nv',''],top:['ocbd','lb','ck'],bot:['pleat','lg','ck'],shoe:['loafer','bk'],hair:2,tuck:1},e:'上下都是格子。留一处。'},
 {n:'圣诞树',o:{outer:['pea','nv',''],top:['turtle','cr',''],bot:['jeans','dn'],shoe:['chelsea','br'],hat:['beret','br'],acc:['scarf','br'],nk:['pend','gd'],ear:['hoop','gd'],bag:['cross','br'],wr:['watch','br'],gls:['round','br'],belt:['belt','br'],tuck:1},e:'每样都不错，加起来就太多。留三四样。'},
 {n:'海边的羽绒服',max:2,o:{outer:['puffer','ol',''],top:['cable','cr',''],bot:['bermuda','kh'],shoe:['sandal','br'],hat:['straw','cr'],bag:['basket','cm']},no:o=>o.outer[0]&&warm(o)<4?'':o.hat[0]=='straw'&&warm(o)>5.5?'草帽和厚衣服还在打架。':'',e:'上半身过冬，下半身过夏天。选一个季节，另一头跟过来。'},
 {n:'借来的皮带',o:{outer:['blazer','ch',''],top:['shirt','w',''],bot:['suit','ch'],shoe:['oxford','bk'],belt:['belt','cm'],wr:['watch','bk'],tuck:1},e:'黑皮鞋配驼色皮带，坐下时正好露在中间。'},
 {n:'户外到了会议室',max:2,o:{outer:['shell','bl',''],top:['shirt','w',''],bot:['suit','nv'],shoe:['oxford','bk'],nk:['tie','wn'],hat:['beanie','or'],tuck:1},e:'冲锋衣和毛线帽是爬山的，剩下的是开会的。换掉那两样。'});
const F=(o,a,b,lo,hi)=>avgF(o)<a?lo:avgF(o)>b?hi:'',N=t=>t>=29?[0,3.4]:[Math.max(0,1.5+(25-t)*.33-1.2),1.5+(25-t)*.33+3.2],T=(o,t)=>{const[a,b]=N(t),v=warm(o);return v<a?`${t} 度，这身会冷。`:v>b?`${t} 度，这身太热了。`:''},WET=['trench','coat','puffer','shell','parka'],wet=o=>!WET.includes(o.outer[0])?'下着雨，要一件能挡雨的外套。':['canvas','hi','desert','sandal','mule'].includes(o.shoe[0])?`${IT.shoe[o.shoe[0]][0]}一踩水就完了。`:'',walk=o=>['heel','oxford','monk','mule'].includes(o.shoe[0])?`${IT.shoe[o.shoe[0]][0]}走不了远路。`:'';
OCC.push(
 {n:'第一次约会',t:19,h:'下午看展，晚上吃饭。想显得用心，又不想像去面试。至少一样配饰。',no:o=>T(o,19)||F(o,1.4,2.7,'再用心一点点。','像去面试了，放松些。')||(!acs(o).length?'加一样配饰，会显得用了心。':'')},
 {n:'音乐节',t:28,h:'站一整天，太阳大，地上有泥。双手要空着。',no:o=>warm(o)>3.6?'会热晕的。':walk(o)||(!o.hat[0]&&o.gls[0]!='sun'?'太阳很大，帽子或墨镜至少要一样。':'')||(['tote','hand','brief','basket'].includes(o.bag[0])?'这个包要一直用手拎。':'')||(o.shoe[0]=='sandal'?'地上有泥，还会被踩脚。':'')||F(o,0,1.6,'','音乐节不用这么正式。')},
 {n:'下雪的早晨',t:-2,h:'走二十分钟去车站，路上结冰。',no:o=>T(o,-2)||(!['boot','combat','chelsea','tall','desert'].includes(o.shoe[0])?'路上结冰，要一双靴子。':'')||(!o.hat[0]&&!o.acc[0]?'头和脖子最怕冷，帽子或围巾选一样。':'')},
 {n:'朋友的画展开幕',t:16,h:'来的都是搞创作的。允许有一件夸张的，但只能一件。',no:o=>{const n=[o.outer[0]&&o.outer[2],o.top[2],!isDr(o)&&o.bot[2],...parts(o).filter(q=>!C[q[1]][2]).map(()=>1)].filter(Boolean).length;return T(o,16)||(!n?'太安静了，留一个会被记住的地方：一处图案，或一个颜色。':n>2?`有 ${n} 处在抢戏，减到一两处。`:'')||F(o,1.2,3.2,'再用心一点。','')}},
 {n:'海边度假',t:31,h:'白天沙滩，傍晚在露台吃饭。',no:o=>T(o,31)||(o.outer[0]?'31 度不用外套。':'')||(['oxford','monk','heel','boot','combat','tall','derby'].includes(o.shoe[0])?'沙子会灌进鞋里。':'')||(!o.hat[0]&&o.gls[0]!='sun'?'带上帽子或墨镜。':'')||(lum(o.top[1])<35?'深色上衣在太阳下会很烫。':'')},
 {n:'公司年会',t:18,h:'酒店宴会厅，请柬写着“正装，可带一点闪亮”。',no:o=>F(o,2.7,4,'再正式一些。','')||(!['nk','ear','wr'].some(k=>o[k][0]&&['gd','sv','rg','w'].includes(o[k][1]))?'加一点闪亮：项链、耳饰或手表，选金属色或珍珠。':'')||(o.bot[0]=='jeans'&&!isDr(o)?'牛仔裤不合适。':'')},
 {n:'去山上露营',t:9,h:'白天走路，晚上围着火坐。可能下小雨。',no:o=>T(o,9)||wet(o)||walk(o)||(['coat','trench'].includes(o.outer[0])?'长大衣会拖泥，换能活动的。':'')||(o.bag[0]!='back'?'东西多，背个双肩包。':'')||F(o,0,1.7,'','露营不用这么讲究。')},
 {n:'替老师去接机',t:12,h:'第一次见面的外国教授，要举牌子，帮忙拉行李。',no:o=>T(o,12)||F(o,1.9,3.2,'第一印象，再整齐一点。','太隆重了，还要搬行李呢。')||walk(o)||(o.gls[0]=='sun'?'墨镜摘掉，对方要看见你的眼睛。':'')});
// 参考穿搭：名字，配方，一身
self.LOOKS=[
['常春藤','西装外套、牛津纺、卡其裤、乐福鞋',{outer:['blazer','nv',''],top:['ocbd','lb',''],bot:['chino','kh'],shoe:['loafer','br'],belt:['belt','br'],nk:['ktie','wn'],tuck:1}],
['工装','工装外套、亨利衫、丹宁、靴子',{outer:['chore','ol',''],top:['henley','cr',''],bot:['jeans','dn'],shoe:['combat','br'],hat:['beanie','nv'],belt:['belt','br'],tuck:1}],
['极简','没有图案，三种中性色',{outer:['coat','cm',''],top:['turtle','cr',''],bot:['pleatp','bk'],shoe:['chelsea','bk'],bag:['tote','bk'],tuck:1}],
['日系宽松','宽衬衫、宽裤、斜挎包',{top:['ocbd','w',''],bot:['wide','ol'],shoe:['gat','w'],fit:1,tuck:1,bag:['cross','bk'],gls:['round','bk'],hat:['cap','nv']}],
['山系','冲锋衣、抓绒的颜色、跑鞋',{outer:['shell','te',''],top:['longt','lg',''],bot:['cargo','kh'],shoe:['run','w'],hat:['bucket','kh'],bag:['back','ch'],tuck:1}],
['法式','条纹衫、直筒裤、平底鞋',{outer:['trench','kh',''],top:['knit','w','st'],bot:['jeans','dn'],shoe:['flat','bk'],nk:['sq','rd'],bag:['hand','bk'],hair:1,tuck:1}],
['复古七十年代','灯芯绒、喇叭裤、暖棕色',{outer:['leather','br',''],top:['turtle','cr',''],bot:['flare','dn'],shoe:['boot','br'],belt:['belt','br'],gls:['sun','br'],hair:4,tuck:1}],
['学院','针织背心、百褶裙、长袜',{outer:['blazer','nv',''],top:['vest','lg',''],bot:['pleat','nv'],shoe:['loafer','bk'],sock:['knee','nv'],nk:['ktie','wn'],bag:['cross','bk'],hair:2,tuck:1}],
['街头','飞行夹克、束脚裤、高帮',{outer:['bomber','ol',''],top:['tee','w',''],bot:['jogger','bk'],shoe:['hi','w'],hat:['cap','bk'],bag:['sling','bk'],nk:['chain','sv']}],
['通勤','飘带衬衫、铅笔裙、手提包',{outer:['trench','kh',''],top:['blouse','cr',''],bot:['pencil','nv'],shoe:['heel','bk'],bag:['hand','bk'],ear:['pst','w'],hair:3,tuck:1}],
['新中式','立领盘扣、阔腿裤、素色',{outer:['','nv',''],top:['mandarin','cr',''],bot:['wide','ch'],shoe:['flat','bk'],wr:['beads','wn'],hair:3,fit:0}],
['晚餐','吊带长裙加西装外套',{outer:['blazer','cr',''],top:['slip','wn',''],shoe:['heel','bk'],ear:['drop','gd'],bag:['hand','bk'],hair:2}],
['海边','古巴领、短裤、草帽',{top:['camp','cr',''],bot:['bermuda','te'],shoe:['sandal','br'],hat:['straw','nv'],gls:['sun','bk'],bag:['basket','cm']}],
['水手','海军短大衣、毛线帽、条纹',{outer:['pea','nv',''],top:['longt','w','st'],bot:['wide','cr'],shoe:['desert','br'],hat:['beanie','wn'],tuck:1}],
['深冬','派克、麻花毛衣、靴子',{outer:['parka','ol',''],top:['cable','cr',''],bot:['cord','br'],shoe:['combat','br'],hat:['beanie','cm'],acc:['long','cm']}],
['双排扣','整套双排扣，配高领',{outer:['db','ch',''],top:['turtle','lg',''],bot:['pleatp','ch'],shoe:['monk','bk'],belt:['belt','bk'],wr:['steel','sv'],tuck:1}]];
// 今日挑战的场景：名字，说明，正式度下限和上限，气温范围，额外要求
self.SCN=[
['去图书馆写论文','坐一整天，空调忽冷忽热。',0,2.4,[8,27]],['和老师一对一','讨论下一步的实验。',1.3,3,[5,29]],['超市和洗衣房','半小时的事，但可能碰到熟人。',0,1.9,[2,33]],['朋友家吃火锅','味道大，要脱鞋，会热。',0,2.3,[0,22],o=>o.sock[0]||!['tall','combat'].includes(o.shoe[0])?'':'要脱鞋的地方，这双鞋太难脱。'],['逛美术馆','走三小时，想拍几张照片。',1.1,3,[6,30],walk],['小公司面试','互联网公司，写着“着装随意”。',1.7,3.2,[5,30]],['婚礼二次会','婚礼后的小聚会，餐厅包场。',2.2,3.8,[8,28],o=>['cap','beanie','bucket'].includes(o.hat[0])?'帽子留在家里。':''],['骑车去河边','来回十公里。',0,1.6,[10,28],o=>['maxi','pencil','wide'].includes(o.bot[0])&&!isDr(o)||isDr(o)?'骑车会卷进链条。':['heel','sandal','mule'].includes(o.shoe[0])?'踩脚踏板要一双包得住的鞋。':''],['看夜场演出','小剧场，结束后去喝一杯。',1,2.9,[3,28]],['一日往返出差','早上六点的新干线，下午见客户。',2.3,3.8,[4,30],o=>o.bag[0]?'':'要带电脑，背个包。'],['秋游','爬小山，中午野餐。',0,1.7,[9,22],walk],['下午茶','老房子改的咖啡馆，要拍照。',1.2,3,[8,30]],['台风前的采购','风很大，随时会下雨。',0,2.2,[15,26],o=>wet(o)||(['straw','fedora'].includes(o.hat[0])?'风一来，帽子就没了。':'')],['演讲比赛当评委','坐在第一排，会有人录像。',2.4,3.8,[10,28]],['逛旧货市场','露天，要翻东西，要还价。',0,2,[5,30],o=>['w','cr'].includes(o.bot[1])&&!isDr(o)?'浅色裤子蹲下翻一会儿就脏了。':''],['夜跑后直接去吃饭','跑五公里，饭馆很普通。',0,1.2,[8,27],o=>['run','sneak','gat'].includes(o.shoe[0])?'':'要跑步，换运动的鞋。'],['跨年倒数','在江边站到半夜。',.5,3,[-3,8]],['见女朋友或男朋友的家人','第一次上门，吃晚饭，要脱鞋。',1.8,3.1,[3,30],o=>o.gls[0]=='sun'?'墨镜摘掉。':'']];
// 返回不合适的理由，没有就返回空
self.chkCh=(c,o)=>{const s=SCN[c.i],[k,t,col]=c.m;if(o[k][0]!=t||o[k][1]!=col||k=='bot'&&isDr(o))return`今天要用上${C[col][0]}的${IT[k][t][0]}。`;const f=avgF(o);return T(o,c.t)||(c.w=='雨'?wet(o):'')||(c.w=='大太阳'&&!o.hat[0]&&o.gls[0]!='sun'?'太阳很晒，帽子或墨镜带一样。':'')||(f<s[2]?'太随意了，再正式一点。':f>s[3]?'太正式了，放松一点。':'')||s[5]?.(o)||rest(o)};
TIPS.push(['配饰放几样','两到四样最稳。先有用的（包、表、皮带），再好看的（首饰、丝巾）。出门前拿掉最后加上去的那样。'],['皮和金属','正式时，皮鞋、皮带、表带同色；首饰、表、皮带扣统一用金或银。'],['领口','有领子配领带、领结；圆领、V 领、高领配项链或小丝巾。领带尖刚到皮带扣。'],['包','能放下每天要带的东西。西装不背双肩包。'],['裙子的外套','要么短到腰，要么比裙子长。']);
}

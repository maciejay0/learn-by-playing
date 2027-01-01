// 解剖图：外形还是课里飞的那架，里面加上真实位置大致对得上的零件。可以透视、拆开、点零件、动舵面。
(function () {
  const T = THREE, $ = i => document.getElementById(i), clamp = Sim.clamp, lerp = Sim.lerp;
  // —— 每个零件：[名字, 分组, 是什么, 为什么这样做, 去飞哪课] ——
  const TXT = {
    c172: {
      eng: ['发动机', '动力', '四个气缸左右平躺，两两相对，一共约 5.9 升，2700 转时 180 马力。靠迎面的风冷却，所以气缸外面有一圈圈散热片。', '每个气缸有<b>两个火花塞</b>，由两台互不相干的磁电机点火，连电瓶都不需要。坏掉一套，另一套还能让它转。所以起飞前要左右各试一次。', 'eng'],
      prop: ['螺旋桨', '动力', '一对会转的机翼，直径 1.93 米，直接装在曲轴上，没有变速箱。发动机转一圈，它就转一圈。', '桨叶角度是固定的，像自行车只有一个挡：爬升和巡航都能用，但都不是最合适。转起来几乎看不见，<b>地面上永远当它随时会转</b>。', 'rto'],
      exh: ['排气管和暖气', '动力', '废气从下面排走，外面套一层壳，借它的热给座舱供暖。', '管子裂了，<b>一氧化碳</b>会混进暖风里，闻不出来。头疼、犯困就关暖气、开窗、尽快落地。'],
      elec: ['电瓶和发电机', '动力', '发电机由发动机带着转，供电并给电瓶充电。电瓶用来启动。', '发电机坏了，发动机照样转，因为点火不靠它。电台和灯只能靠电瓶再撑一阵。'],
      fire: ['防火墙', '机身', '发动机和座舱之间的一块钢板，管线都从小孔穿过来。', '发动机着火时，它替你争取时间。这时要<b>切断燃油</b>，别让油继续送过来。'],
      tank: ['油箱', '燃油', '左右机翼里各一个，合起来 56 加仑，大约 212 升，能用的是 53 加仑。', '油在头顶上，靠重力就能往下流，再由油泵送进发动机。油装在机翼里，还能抵消一部分把机翼往上掰的力。', 'eng'],
      sel: ['油箱选择阀', '燃油', '两个座位中间地板上的旋钮：左、右、双侧。', '平时放在<b>双侧</b>。很多次空中停车，油箱里其实还有油，只是没接到那一边。', 'eng'],
      cable: ['驾驶盘和钢索', '操纵', '驾驶盘、脚舵和舵面之间，是实实在在的钢索和滑轮，没有电脑，也没有液压。', '所以手上能感到风的力：飞得越快，杆越重。没电了也照样能操纵。', 'feel'],
      ail: ['副翼', '操纵', '机翼外侧的后缘。左右反着动：一边往下、升力变大，另一边往上、升力变小，飞机就滚转。', '往下偏的那边阻力也变大，会把机头往反方向拽一下，所以转弯时要带一点脚舵。', 'turn'],
      elev: ['升降舵', '操纵', '平尾的后半截。拉杆时它往上翘，把机尾往下压，机头就抬起来。', '它管的是机头和速度，不直接管高度。拉过头就会失速。', 'feel'],
      rud: ['方向舵', '操纵', '垂尾的后半截，用脚踩。管机头左右。', '它不是用来转弯的，转弯靠压坡度。起飞滑跑、侧风落地时最离不开它。', 'xw'],
      flap: ['襟翼', '操纵', '机翼内侧的后缘，用电机往后往下推，最多 30 度。', '升力和阻力一起变大，所以能飞得更慢、下得更陡。快的时候放会伤到结构。', 'slow'],
      wing: ['机翼', '机身', '翼展 11 米。上面拱、下面平，把经过的空气往下推，自己就被往上托。', '装在头顶上，往下看视野好，油也能自己流下来。', 'stall'],
      spar: ['翼梁和翼肋', '机身', '从翼根到翼尖的一根大梁，加上一片片翼肋。蒙皮只有一毫米左右厚，力主要由它们扛。', '设计能承受 3.8 倍重力。颠簸时减速，就是为了不让一阵风超过这个数。'],
      strut: ['斜撑杆', '机身', '机翼和机身之间那根斜杆，帮翼梁分担力量。', '有了它，翼梁可以做得更轻。代价是多一点阻力。'],
      tail: ['尾翼', '机身', '横的叫平尾，竖的叫垂尾。像箭尾的羽毛，让机头总想回到迎风的方向。', '平尾平时其实在<b>往下压</b>，用来平衡机头那边的重量。'],
      gear: ['起落架', '机身', '固定的，不会收。前轮带减震支柱，主轮的腿本身就是一片弹簧钢。', '主轮结实，前轮脆弱，所以落地一定要<b>主轮先着地</b>。', 'land'],
      panel: ['仪表板和陀螺', '仪表', '姿态仪和航向仪里是高速旋转的陀螺，转起来以后会守住自己的方向，所以能告诉你机身歪没歪。', '看不见外面时，身体会骗你，陀螺不会。', 'imc'],
      pitot: ['空速管和静压孔', '仪表', '左翼下面的小管子迎着风，量风压；机身侧面的小孔量静止的气压。两个一减就是空速。', '管子只有笔那么粗，一点冰、一只虫子就能堵住。', 'pitot'],
      skin: ['机身蒙皮', '机身', '铆在一起的薄铝板。力由整层壳一起承担，不光靠骨架。', '所以别踩没写“可以踩”的地方，凹一块强度就会变差。'],
      seat: ['座位和行李舱', '机身', '四个座位，后面能放 120 磅行李，大约 54 公斤。', '重量放哪里很要紧：<b>太靠后，机头会压不下来</b>，失速就改不出来。坐满四个人时，通常不能加满油。']
    },
    jet: {
      fan: ['风扇', '动力', '直径 1.73 米。吸进来的空气，大约<b>七份里有六份</b>只被它往后推，根本不进燃烧室。', '大部分推力是它给的。推很多空气、每份推慢一点，比推一点空气、推很快更省油，也更安静。', 'jto'],
      comp: ['压气机', '动力', '风扇后面 4 级低压、9 级高压，一级一级把空气压到原来的三十倍左右。', '气流乱了它会“喘振”，砰砰响还喷火。所以推力变化不能太急，电脑会管着。'],
      burn: ['燃烧室', '动力', '压缩过的空气在这里喷油燃烧，不停地烧，不像汽车那样一下一下点火。', '火焰比叶片金属的熔点还热，叶片能活下来，是因为自己里面通着冷空气。'],
      turb: ['涡轮', '动力', '1 级高压带动高压压气机，4 级低压带动前面的风扇。中间是两根套在一起的轴。', '热气先推它转，它再带前面。所以发动机一旦停转，要靠别处来的压缩空气重新吹起来。', 'jv1'],
      apu: ['辅助动力装置 APU', '动力', '机尾里的小涡轮发动机，不产生推力，只供电和压缩空气。', '两台大发动机都停了时，它能重新给全机供电。'],
      tank: ['油箱', '燃油', '左右机翼加上机身中间的油箱，能装两万多升。', '先用中间的，<b>机翼里的留到后面</b>：翼里的油能压住往上弯的机翼，减轻翼根受的力。'],
      hyd: ['三套液压', '操纵', '绿、蓝、黄三套各管各的，压力都是 3000 psi。每个重要舵面至少连着两套。', '坏一套几乎感觉不到，坏两套还能飞。管子故意走不同的路，免得一处破损全断。'],
      fcc: ['飞控电脑', '操纵', '侧杆只发出电信号，几台电脑算好以后，再叫液压去推舵面。', '它们由不同的厂家、不同的程序做成，防止同一个错误让所有电脑一起出错。', 'jfeel'],
      ail: ['副翼', '操纵', '在机翼最外侧。左右反着动，让飞机滚转。', '它可以由绿、蓝两套液压推。扰流板也会在往下沉的那边抬起来帮忙。', 'jfeel'],
      spoil: ['扰流板', '操纵', '机翼上面能翻起来的板子。空中当减速板，也帮忙滚转。', '接地后全部打开，升力一下子没了，重量压到轮子上，<b>刹车才有用</b>。', 'jland'],
      flap: ['襟翼和缝翼', '操纵', '后缘往后往下伸，前缘的缝翼往前伸。机翼变大也变弯。', '后掠翼高速时很好，慢下来就不够用。没有它们，落地要快得多。', 'jland'],
      elev: ['升降舵', '操纵', '平尾的后缘，管俯仰。左边归绿和蓝，右边归黄和蓝。', '前面整片平尾也能慢慢转，用来自动配平。'],
      rud: ['方向舵', '操纵', '垂尾后缘。三套液压都连着它。', '起飞时坏一台发动机，全靠它把机头稳在跑道上，所以垂尾要这么高。', 'jv1'],
      tail: ['尾翼', '机身', '平尾管俯仰稳定，垂尾管左右稳定。', '垂尾的大小，是按“一台发动机停了还能不能走直线”来定的。', 'jv1'],
      wing: ['机翼', '机身', '往后掠了 25 度。飞到音速的八成时，能推迟激波出现。', '看着硬，其实很软：飞行时翼尖会往上弯一大截，这是设计好的，能吸收颠簸。'],
      spar: ['翼盒', '机身', '前后两根大梁加上下蒙皮，围成一个盒子，油就装在这个盒子里。', '左右两边在机身下面连成一体，这是全机最结实的地方。'],
      pack: ['空调组件', '机身', '从发动机抽来的热空气，在这里冷却、调温，再送进客舱。', '有两台，坏一台也能维持增压，只是要飞低一点。', 'jdep'],
      out: ['外流活门', '机身', '机身后下方的一个小门。空气一直往里送，它决定放走多少，客舱压力就是这样控制的。', '还有两个纯机械的安全活门，压力太高时会自己打开。', 'jdep'],
      bulk: ['耐压隔框', '机身', '前后两端的“盖子”，和机身一起围成一个气瓶。后面那个是球面，因为球面最能扛压。', '每飞一次就鼓起、放松一次，跟反复掰铁丝一样会累。所以客机按<b>起落次数</b>检查裂纹。', 'jdep'],
      cabin: ['客舱和货舱', '机身', '地板上面坐人，下面装行李和货物，两边一起增压。', '货舱里有烟雾探测和灭火瓶，因为空中没人能下去。'],
      rat: ['冲压空气涡轮 RAT', '动力', '藏在肚子里的小螺旋桨。平时看不见。', '主要电源全没了，它会自己弹出来，靠迎面的风转起来，给蓝色液压打压，再带出一点电。这样<b>最后关头还有舵面可用</b>。'],
      radar: ['气象雷达', '仪表', '机头罩里的平板天线，往前扫，看哪里雨大。', '红色和紫色的地方要绕开。机头罩不能用金属，不然电波出不去。'],
      gear: ['起落架', '机身', '前面两个轮，后面四个轮，主轮有碳刹车。轮舱里收放要十几秒。', '没有液压也能放：打开锁，靠重力和风自己掉下来。', 'jland'],
      nac: ['发动机短舱', '动力', '外面的罩子，也把风扇推的那股空气收拢往后送。', '反推时，罩子后半截往后滑，把这股风改成<b>往前斜着吹</b>。', 'jland'],
      skin: ['机身', '机身', '直径不到 4 米的铝合金圆筒。圆形最能扛住里面的气压。', '窗户都是圆角。早年的彗星客机在开口的方角处开裂，在空中解体，从那以后都改圆了。']
    },
    ftr: {
      duct: ['进气道', '动力', '在肚子下面。机头大角度抬起时，机头反而能帮它把气流引正。', '发动机只吃得下亚音速的空气。超音速飞行时，空气在进口前面经过一道激波先慢下来。'],
      fan: ['风扇和压气机', '动力', '三级风扇加上后面的压气机。旁边绕过去的空气，只有进核心机的大约三分之一。', '和客机正好相反：推的空气少，但喷得快，高速时才有劲。'],
      burn: ['燃烧室和涡轮', '动力', '喷油燃烧，热气推动涡轮，涡轮再带动前面。', '只有这一台发动机。它停了，就只剩滑翔和弹射两条路。', 'fej'],
      ab: ['加力燃烧室', '动力', '涡轮后面的一段长筒。废气里还有氧气，在这里再喷一次油，再烧一次。', '推力能多一半以上，耗油却翻好几倍。所以只在起飞、爬升、急需速度时用。', 'fto'],
      noz: ['可变喷口', '动力', '一圈能开能合的金属片。开加力时张大，不开时收小。', '气流变热膨胀，口子不跟着变大，压力会倒灌回去，让发动机喘振。', 'fto'],
      tank: ['油箱', '燃油', '机身和机翼里塞满了油，大约三吨。', '全开加力，十来分钟就能烧光。飞战斗机第一件事是<b>算油</b>。'],
      epu: ['应急动力装置', '动力', '发动机停了，它能在几秒内接上，给液压和电供能，大约撑十分钟。', '没有它，舵面会立刻不听使唤。它用的燃料有剧毒，落地后要让专人来处理。', 'fej'],
      fcc: ['飞控电脑', '操纵', '四套同时算，互相投票，错的那套会被踢出去。', '这架飞机<b>天生不稳定</b>，电脑每秒要修几十次。没有它，人是飞不住的。', 'ffeel'],
      ail: ['襟副翼', '操纵', '一片舵面干两件事：左右反着动是副翼，一起往下是襟翼。', '放起落架时会自动放下，不用你管。'],
      lef: ['前缘襟翼', '操纵', '机翼前缘会自己往下低头，低多少由电脑按速度和迎角决定。', '让气流在大迎角时晚一点脱开，转弯能拉得更狠。', 'fg'],
      elev: ['全动平尾', '操纵', '整片一起转，不只是后半截。左右一起动管俯仰，反着动还能帮忙滚转。', '超音速时，铰链式升降舵前面会出现激波，变得没用。整片转就没这个问题。'],
      rud: ['方向舵', '操纵', '垂尾后缘。', '大迎角时气流被机身挡住，它会变弱，电脑会限制你别踩太多。'],
      brk: ['减速板', '操纵', '尾巴两边，像剪刀一样上下张开。', '它减速但不影响机头方向，进近时一直开着，推力能留得高一些，要复飞时更快有劲。', 'fland'],
      seat: ['弹射座椅', '保命', '后仰 30 度。拉一下手柄，座舱盖先飞走，火箭把人连座椅一起推出去。', '后仰让心脏和脑袋的高度差变小，拉高过载时<b>不那么容易黑视</b>。离地 2000 英尺以上就该决定。', 'fej'],
      glass: ['座舱盖', '保命', '一整块，前面没有框，四面看得很清楚。', '看得见，就是战斗机最好的防撞设备。弹射时它会先抛掉。'],
      wing: ['机翼和边条', '机身', '很薄，前面那条细长的“边条”和机身连成一体。', '抬头很大时，边条会卷出一对旋涡，贴着机翼上面流，替机翼吸住气流。', 'fg'],
      spar: ['多根翼梁', '机身', '机翼太薄，一根大梁不够高，所以用很多根并排。', '要扛 9 倍重力。9G 时，全机像有两百多吨重。', 'fg'],
      radar: ['机头雷达', '仪表', '天线装在机头罩里，看前方几十公里有没有别的飞机。', '编队和防撞都用得上。机头罩用能透过电波的材料做。', 'fjoin'],
      hyd: ['两套液压', '操纵', 'A、B 两套，每个主要舵面都连着两套。', '只坏一套，还能飞回家。两套都没了，只能弹射。'],
      tail: ['垂尾和腹鳍', '机身', '一片大垂尾，尾巴下面还有两片小腹鳍。', '超音速时尾翼效果会变差，所以要做得大一些，下面再补两片。'],
      gear: ['起落架', '机身', '很细，往机身里收。', '轮距窄，侧风和重落地都容易出事，所以接地要轻、要正。', 'fland'],
      skin: ['机身', '机身', '机身和机翼没有明显的接缝，是一起鼓出来的。', '这样机身自己也能产生升力，里面还能多装油。']
    }
  };
  const ALIAS = { cowl: 'skin', stripe: 'skin', glass: 'skin', nose: 'skin', inlet: 'duct', inmouth: 'duct', nozin: 'noz', flame: 'ab', htail: 'tail', fin: 'tail', vfin: 'tail' }; // 外形零件归到哪一条讲解
  const SHELL = new Set(['cowl', 'skin', 'stripe', 'glass', 'nose', 'inlet', 'wing', 'htail', 'fin', 'vfin', 'nac', 'noz']);
  // 拆开时往哪挪（米）。x 会按左右取正负
  const EX = {
    c172: { cowl: [0, 1.5, -1.2], stripe: [0, 0, 0], glass: [0, 2.6, 0], wing: [2.4, 1.6, 0], strut: [1.6, .2, 0], flap: [0, 0, .7], ail: [0, 0, .7], htail: [1, .5, .8], fin: [0, 1, .8], elev: [0, .5, 1.6], rud: [0, 1, 1.7], gear: [.5, -1, 0], prop: [0, 0, -2.4], eng: [0, 0, -1.2], exh: [0, -.7, -1.1], elec: [.4, .5, -.7], fire: [0, 0, -.45], panel: [0, .5, -.1], tank: [2.4, 2.2, 0], spar: [2.4, 1.05, 0], sel: [0, -.5, 0], seat: [0, .3, .1], pitot: [-1.2, .7, -.6], cable: [0, 0, 0] },
    jet: { skin: [0, 4.6, 0], wing: [5, 0, 0], flap: [0, 0, 1.6], ail: [0, 0, 1.6], spoil: [0, 1.3, .5], htail: [2.6, 1, 2.6], fin: [0, 3.4, 2.6], elev: [2.6, 1, 4.2], rud: [0, 3.4, 4.2], gear: [0, -3, 0], nac: [5, -1, 0], fan: [5, -1, -4], comp: [5, -1, -2.6], burn: [5, -1, -.6], turb: [5, -1, 1.2], tank: [5, 1.8, 0], spar: [5, -1.4, 0], apu: [0, 0, 4.4], bulk: [0, 0, 0], cabin: [0, 1, 0], pack: [0, -1.6, 0], out: [0, -1.4, 0], rat: [-1, -1.6, 0], hyd: [0, -.6, 0], fcc: [0, -1.4, -.5], radar: [0, 0, -2.4] },
    ftr: { nose: [0, 0, -1.6], skin: [0, 1.7, 0], glass: [0, 2.8, 0], inlet: [0, -1.5, -.6], inmouth: [0, -1.5, -.6], wing: [1.7, 0, 0], ail: [1.7, 0, .7], lef: [1.7, 0, -.7], htail: [1, 0, 1], elev: [1.3, -.2, 1.2], fin: [0, 1.9, 1.2], rud: [0, 1.9, 1.9], vfin: [.4, -.9, .4], gear: [0, -1.3, 0], noz: [0, 0, 2.6], nozin: [0, 0, 2.6], flame: [0, 0, 2.6], brk: [.9, 0, 1.4], fan: [0, 0, 0], burn: [0, 0, .5], ab: [0, 0, 1.2], duct: [0, -.6, -.4], tank: [0, .8, 0], epu: [.9, .3, 0], fcc: [0, .5, -.9], seat: [0, 1.5, 0], spar: [1.7, -.6, 0], radar: [0, 0, -2.4], hyd: [0, -.35, 0] }
  };
  const Lm = (c, o) => new T.MeshLambertMaterial(Object.assign({ color: c, side: T.DoubleSide }, o));
  // —— 里面的零件 ——
  function inner(ty, root) {
    const G = {}, grp = id => G[id] ||= (() => { const o = new T.Group(); o.name = id; o.userData.inn = 1; root.add(o); return o; })();
    const add = (id, geo, c, x = 0, y = 0, z = 0, o) => { const m = new T.Mesh(geo, Lm(c, o)); m.position.set(x, y, z); grp(id).add(m); return m; }, box = (w, h, d) => new T.BoxGeometry(w, h, d), cz = (r1, r2, l, n = 20, open) => new T.CylinderGeometry(r1, r2, l, n, 1, !!open).rotateX(-Math.PI / 2), cx = (r, l, n = 16) => new T.CylinderGeometry(r, r, l, n).rotateZ(Math.PI / 2);
    const tube = (id, pts, r, c) => add(id, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), false, 'catmullrom', .12), pts.length * 9, r, 6), c);
    const side = id => [1, -1].map(s => { const o = new T.Group(); o.name = id; o.userData.inn = 1; o.userData.s = s; root.add(o); return o; }), put = (g, geo, c, x, y, z, o) => { const m = new T.Mesh(geo, Lm(c, o)); m.position.set(x, y, z); g.add(m); return m; };
    const shape = (p, h) => { const s = new T.Shape(); p.forEach(([x, z], i) => i ? s.lineTo(x, -z) : s.moveTo(x, -z)); const g = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, -h / 2, 0); return g; };
    const blades = (g, n, r0, r1, w, c, z, x = 0, y = 0) => { const h = new T.Group(); h.position.set(x, y, z); h.userData.spin = 1; g.add(h); for (let i = 0; i < n; i++) { const b = new T.Mesh(box(w, r1 - r0, .03), Lm(c)); const a = i / n * 6.283; b.position.set(-Math.sin(a) * (r0 + r1) / 2, Math.cos(a) * (r0 + r1) / 2, 0); b.rotation.set(0, 0, a); b.rotateY(.75); h.add(b); } h.add(new T.Mesh(cz(r0, r0, .12), Lm('#59656c'))); return h; };
    if (ty == 'c172') {
      add('eng', box(.32, .3, .95), '#6d7a82', 0, -.02, -1.72); for (const s of [1, -1]) for (const [z, k] of [[-1.98, 0], [-1.52, .06]]) { add('eng', cx(.095, .32), '#8b969c', s * .3, -.02, z + s * k); for (let i = 0; i < 5; i++) add('eng', cx(.135, .018), '#c5cdd1', s * (.2 + i * .045), -.02, z + s * k); add('eng', box(.07, .22, .2), '#39444a', s * .46, -.02, z + s * k); }
      add('exh', cx(.075, .55), '#b0643a', 0, -.37, -1.35); for (const s of [1, -1]) tube('exh', [[s * .34, -.14, -1.95], [s * .34, -.33, -1.7], [s * .2, -.37, -1.35]], .032, '#b0643a'); tube('exh', [[.2, -.37, -1.35], [.24, -.5, -1.2], [.24, -.6, -1.05]], .035, '#8a4b2a');
      add('elec', box(.2, .2, .16), '#d8c23a', .33, .15, -1.06); add('elec', cz(.075, .075, .14), '#5b8f5e', .22, -.16, -2.12); add('fire', box(1.0, .8, .03), '#dfe5e8', 0, 0, -.96);
      add('panel', box(1.0, .34, .05), '#23292d', 0, .27, -.74); for (let i = 0; i < 6; i++) add('panel', cz(.055, .055, .1, 14), '#e9eef0', -.36 + (i % 3) * .14, .34 - (i / 3 | 0) * .14, -.77); add('panel', box(.2, .24, .12), '#3f4a50', .2, .27, -.79);
      for (const g of side('tank')) { const s = g.userData.s; g.position.set(s * .5, 1, 0); g.rotation.z = s * .03; put(g, box(1.5, .13, .62), '#e8a32b', s * 1.15, 0, -.12); } add('sel', cz(.07, .07, .05).rotateX(Math.PI / 2), '#d8371f', 0, -.45, -.3); for (const s of [1, -1]) tube('sel', [[s * .9, 1, .1], [s * .53, .92, .08], [s * .53, 0, -.1], [s * .06, -.45, -.3]], .016, '#e8a32b'); tube('sel', [[0, -.45, -.3], [0, -.42, -.9], [0, -.2, -1.4]], .018, '#e8a32b');
      for (const g of side('spar')) { const s = g.userData.s; g.position.set(s * .5, 1, 0); g.rotation.z = s * .03; put(g, box(4.9, .14, .06), '#7fb0c9', s * 2.5, 0, -.36); put(g, box(4.9, .12, .04), '#7fb0c9', s * 2.5, 0, .44); for (let i = 0; i < 11; i++) put(g, box(.025, .13, 1.1), '#a9c8d6', s * (.12 + i * .47), 0, 0); }
      for (const [x, z] of [[-.25, -.2], [.25, -.2], [-.25, .72], [.25, .72]]) { add('seat', box(.4, .1, .42), '#7a6a58', x, -.22, z); add('seat', box(.4, .55, .09), '#8c7b67', x, .06, z + .24).rotation.x = .2; } add('seat', box(.6, .35, .5), '#a98a5c', 0, -.15, 1.5);
      const CG = '#2fae5f'; for (const s of [1, -1]) { add('cable', new T.TorusGeometry(.11, .018, 8, 16, 4.2).rotateZ(-.5), '#111', s * .24, .2, -.52); tube('cable', [[s * .24, .2, -.7], [s * .2, -.4, -.7], [s * .12, -.38, 1], [s * .05, .1, 3.4], [s * .05, .34, 4.8]], .012, CG); tube('cable', [[s * .24, .2, -.7], [s * .53, .3, -.75], [s * .52, .96, -.4], [s * 1.6, 1.02, .5], [s * 4.2, 1.1, .52]], .012, '#3f8fd6'); tube('cable', [[s * .16, -.36, -.86], [s * .25, -.42, 0], [s * .22, -.2, 1.8], [s * .1, .3, 5.1]], .012, '#d65fb0'); add('cable', box(.09, .14, .03), '#7c878c', s * .16, -.34, -.86); }
      tube('pitot', [[-2.5, .86, -.75], [-2.5, .86, -.45], [-2.5, 1, -.3], [-.55, .98, -.3], [-.54, .4, -.7], [-.3, .3, -.76]], .016, '#ff7a33'); add('pitot', cz(.022, .022, .3), '#f0561d', -2.5, .86, -.85); add('pitot', cx(.04, .02), '#f0561d', -.58, .02, -.6);
    }
    if (ty == 'jet') {
      root.children.filter(o => o.name == 'elevx').forEach(o => root.remove(o));
      const X = 5.75, Y = -2.35; for (const id of ['fan', 'comp', 'burn', 'turb']) for (const g of side(id)) { const s = g.userData.s; if (id == 'fan') { const h = blades(g, 22, .3, .98, .24, '#dfe7eb', -4.95, s * X, Y); const c = new T.Mesh(new T.ConeGeometry(.3, .5, 18).rotateX(-Math.PI / 2), Lm('#39444a')); c.position.z = -.3; h.add(c); } if (id == 'comp') { for (let i = 0; i < 4; i++) blades(g, 14, .3, .56 - i * .02, .08, '#8fc1dc', -4.5 + i * .13, s * X, Y); for (let i = 0; i < 9; i++) blades(g, 12, .2 + i * .008, .42 - i * .013, .06, '#5a9cc4', -3.92 + i * .1, s * X, Y); put(g, cz(.07, .07, 3.1), '#dfe5e8', s * X, Y, -3.4); } if (id == 'burn') { const m = put(g, new T.TorusGeometry(.3, .11, 12, 26), '#ff7a2a', s * X, Y, -2.86); m.scale.z = 1.7; m.material.emissive.set('#8a2a00'); } if (id == 'turb') { blades(g, 16, .22, .4, .08, '#e0b25a', -2.55, s * X, Y); for (let i = 0; i < 4; i++) blades(g, 16, .22, .44 + i * .045, .08, '#c98f3c', -2.36 + i * .14, s * X, Y); } }
      for (const g of side('tank')) { const s = g.userData.s, m = put(g, shape([[1.7, -3.4], [6.2, -1.1], [14.6, 3.6], [14.6, 4.5], [6.3, 1.7], [1.7, 1.7]].map(([x, z]) => [x * s, z]), .2), '#e8a32b', 0, -1.15, 0); m.rotation.z = s * .09; } add('tank', box(2.6, .7, 3.6), '#d98f1c', 0, -1.45, -1.1);
      for (const g of side('spar')) { const s = g.userData.s, h = new T.Group(); h.position.y = -1.15; h.rotation.z = s * .09; g.add(h); const bar = (a, b, w) => { const dx = b[0] - a[0], dz = b[1] - a[1], m = new T.Mesh(box(Math.hypot(dx, dz), .3, w), Lm('#7fb0c9')); m.position.set(s * (a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2); m.rotation.y = -s * Math.atan2(dz, dx); h.add(m); }; bar([0, -3.7], [6.2, -1.3], .12); bar([6.2, -1.3], [16.6, 4.5], .12); bar([0, 1.9], [6.3, 1.9], .12); bar([6.3, 1.9], [16.6, 5.2], .12); for (let i = 1; i < 14; i++) { const x = i * 1.18, f = x < 6.2 ? -3.7 + x / 6.2 * 2.4 : -1.3 + (x - 6.2) / 10.4 * 5.8, b = x < 6.3 ? 1.9 : 1.9 + (x - 6.3) / 10.3 * 3.3; const m = new T.Mesh(box(.05, .26, b - f), Lm('#a9c8d6')); m.position.set(s * x, 0, (f + b) / 2); h.add(m); } }
      add('cabin', box(3.6, .07, 26.5), '#8d99a0', 0, -.62, -.7); const im = new T.InstancedMesh(box(.42, .82, .42), Lm('#3c6fa8'), 29 * 6), m4 = new T.Matrix4(); let k = 0; for (let r = 0; r < 29; r++) for (const x of [-1.5, -1.02, -.54, .54, 1.02, 1.5]) { m4.setPosition(x, -.18, -10.6 + r * .79); im.setMatrixAt(k++, m4); } grp('cabin').add(im); for (const [z, l] of [[-7.4, 4.6], [6.6, 7]]) add('cabin', box(2, .8, l), '#b89766', 0, -1.1, z); for (const x of [-.55, .55]) add('cabin', box(.55, 1, .55), '#5b6970', x, .1, -13.2);
      add('bulk', cz(1.35, 1.35, .1, 26), '#e2574c', 0, -.2, -14.5); const bk = add('bulk', new T.SphereGeometry(2.3, 26, 10, 0, 6.283, 0, .78).rotateX(Math.PI / 2), '#e2574c', 0, .22, 11.9); bk.scale.set(.9, 1.0, .8);
      add('apu', cz(.32, .26, 1.6), '#5b8f5e', 0, 1.12, 19); add('apu', cz(.12, .12, .7), '#39444a', 0, 1.25, 20.4); for (const s of [1, -1]) add('pack', box(.8, .4, 1.7), '#58b0a8', s * .5, -1.62, -4.1); add('out', cz(.3, .3, .12).rotateX(Math.PI / 2), '#ff5a8a', .5, -1.72, 11.2); add('rat', box(.09, 1.3, .1), '#f0561d', -1.5, -2.45, 2.6); add('rat', cz(.13, .13, .45), '#23292d', -1.5, -2.45, 2.75); add('rat', box(.09, .9, .12), '#9aa6ac', -1.5, -1.95, 2.9);
      for (const x of [-.6, 0, .6]) add('fcc', box(.5, .6, 1), '#7a5fc0', x, -1.2, -11.7); const rd = add('radar', cz(.62, .62, .07, 26), '#d9dfe2', 0, -.45, -15.35); rd.rotation.x = -.12;
      [['#28b35a', -.35, 0], ['#3f8fd6', 0, .12], ['#e8c21f', .35, 0]].forEach(([c, x, y], i) => { tube('hyd', [[x, -1.62 + y, -2], [x * 1.6, -1.6 + y, 4], [x * 2, -1 + y, 12], [x, .9 + y, 18.6], [x * 4, 1.06, 19.4]], .055, c); tube('hyd', [[x, .9 + y, 18.6], [x * .15, 2.6, 19.6], [x * .15, 5.4 - i * .7, 20.2]], .05, c); for (const s of [1, -1]) tube('hyd', [[x, -1.62 + y, -.5 + i * .3], [s * 4, -.95, 2.2 + i * .2], [s * (12.5 - i * 2.6), -.15, 4.9 - i * .6]], .05, c); });
      for (const s of [1, -1]) { const e = new T.Group(); e.name = 'elev'; e.position.set(s * .5, 1.05, 19.85); e.rotation.y = -s * .19; e.userData.s = s; root.add(e); put(e, box(5.6, .15, .7), '#dfe6e9', s * 2.95, 0, .34); }
    }
    if (ty == 'ftr') {
      const rd = add('radar', cz(.24, .24, .05, 22), '#d9dfe2', 0, .04, -6.1); rd.rotation.x = .1; for (let i = 0; i < 4; i++) add('fcc', box(.26, .2, .34), '#7a5fc0', i % 2 ? .16 : -.16, .12, -4.7 + (i >> 1) * .42);
      const st = new T.Group(); st.name = 'seat'; st.userData.inn = 1; st.position.set(0, .38, -2.42); st.rotation.x = .52; root.add(st); put(st, box(.42, .95, .12), '#3f4a50', 0, .35, .06); put(st, box(.42, .12, .45), '#8a5a3c', 0, -.1, -.2); put(st, box(.26, .2, .14), '#23292d', 0, .85, .02); for (const s of [1, -1]) put(st, box(.03, 1.25, .05), '#c5cdd1', s * .18, .35, .15); put(st, new T.TorusGeometry(.05, .016, 8, 14), '#ffd22e', 0, -.02, -.44);
      tube('duct', [[0, -.92, -2.85], [0, -.88, -1.6], [0, -.5, -.2], [0, -.08, 1], [0, 0, 1.75]], .34, '#4fa6d8').material.setValues({ transparent: true, opacity: .55 });
      const f = grp('fan'); for (let i = 0; i < 3; i++) blades(f, 18, .13, .43 - i * .02, .1, '#dfe7eb', 1.95 + i * .16); for (let i = 0; i < 8; i++) blades(f, 12, .16, .33 - i * .008, .06, '#5a9cc4', 2.5 + i * .09); add('fan', cz(.05, .05, 2.3), '#dfe5e8', 0, 0, 3); const bn = add('burn', new T.TorusGeometry(.22, .09, 12, 24), '#ff7a2a', 0, 0, 3.4); bn.scale.z = 1.6; bn.material.emissive.set('#8a2a00'); for (let i = 0; i < 3; i++) blades(grp('burn'), 14, .14, .32 + i * .03, .07, '#e0b25a', 3.68 + i * .13);
      add('ab', cz(.44, .42, 2.3, 24, true), '#c9743a', 0, 0, 5.35, { transparent: true, opacity: .75 }); for (const r of [.14, .27]) add('ab', new T.TorusGeometry(r, .016, 8, 22), '#39444a', 0, 0, 4.35); for (let i = 0; i < 6; i++) { const b = add('ab', box(.02, .3, .02), '#39444a', -Math.sin(i * 1.047) * .22, Math.cos(i * 1.047) * .22, 4.35); b.rotation.z = i * 1.047; }
      add('tank', box(.95, .45, 1.5), '#e8a32b', 0, .22, -.85); add('tank', box(.8, .14, 1.9), '#e8a32b', 0, .46, 1.6); for (const g of side('tank')) { const s = g.userData.s; put(g, shape([[1, -1.4], [3.4, .7], [3.4, 1.5], [1, 1.5]].map(([x, z]) => [x * s, z]), .07), '#e8a32b', 0, .02, 0); }
      for (const g of side('spar')) { const s = g.userData.s; for (let i = 0; i < 6; i++) { const z = -1.1 + i * .55, l = Math.min(3.85, (z + 2.1) / 3.35 * 3.8 + .2); put(g, box(l, .1, .05), '#7fb0c9', s * (.9 + l / 2), .02, z); } }
      add('epu', new T.CapsuleGeometry(.1, .55, 6, 14).rotateX(Math.PI / 2), '#ff5a8a', .72, .16, -1.5); [['#28b35a', -.3], ['#e8c21f', .3]].forEach(([c, x]) => { tube('hyd', [[x, -.35, -.4], [x * 1.6, -.42, 2.5], [x * 2.2, -.2, 5.4]], .025, c); tube('hyd', [[x * 1.4, -.35, 3.8], [x * .3, .5, 5.6], [x * .12, 1.6, 6.3]], .022, c); for (const s of [1, -1]) tube('hyd', [[x, -.35, .6], [s * 1.2, -.08, 1.9 + x], [s * 2.6, 0, 2.3]], .022, c); });
      for (const s of [1, -1]) { const e = new T.Group(); e.name = 'lef'; e.userData.s = s; e.position.set(s * .98, .02, -2.02); e.rotation.y = -s * .722; root.add(e); put(e, box(4.9, .1, .32), '#6d7980', s * 2.5, 0, -.02); }
    }
  }

  // —— 动一动 ——
  const MV = {
    c172: [['拉杆', { y: 1 }, '升降舵往上翘，机尾被往下压，<b>机头抬起</b>。', ['elev']], ['推杆', { y: -1 }, '升降舵往下，机尾被抬起，<b>机头低下去</b>。', ['elev']], ['往左压', { x: -1 }, '左副翼往上、右副翼往下：左边升力小、右边升力大，<b>往左滚</b>。', ['ail']], ['踩右舵', { r: 1 }, '方向舵往右偏，把机尾往左推，<b>机头转向右</b>。', ['rud']], ['放襟翼', { f: 1 }, '襟翼往后往下伸，机翼变弯，<b>能飞得更慢</b>。', ['flap']]],
    jet: [['拉杆', { y: 1 }, '两边升降舵一起往上翘，<b>机头抬起</b>。', ['elev']], ['往左压', { x: -1 }, '左副翼往上、右副翼往下，左边的扰流板也会帮忙，<b>往左滚</b>。', ['ail']], ['踩右舵', { r: 1 }, '方向舵往右偏，<b>机头转向右</b>。左发停了，就靠它顶住。', ['rud']], ['放襟翼', { f: 1 }, '后缘襟翼往后往下，<b>机翼变大变弯</b>，低速也托得住。', ['flap']], ['减速板', { s: 1 }, '板子翻起来，升力变小、阻力变大。', ['spoil']], ['收起落架', { g: 0 }, '收进肚子里，阻力小很多。', ['gear']]],
    ftr: [['拉杆', { y: 1 }, '整片平尾一起转，前缘往下，<b>机头抬起</b>。', ['elev']], ['往左压', { x: -1 }, '襟副翼一上一下，平尾也反着动来帮忙，<b>往左滚</b>，一秒多就能转半圈。', ['ail', 'elev']], ['踩右舵', { r: 1 }, '方向舵往右偏，<b>机头转向右</b>。', ['rud']], ['减速板', { s: 1 }, '尾巴两边像剪刀一样张开。', ['brk']], ['开加力', { a: 1 }, '再喷一次油、再烧一次，喷口张大，尾巴拖出一条火。', ['ab', 'noz']], ['收起落架', { g: 0 }, '往机身里收。', ['gear']]]
  };

  let rd = null, sc, cam, cur = null, on = false, sel = null, mv = null, V = { yaw: -2.35, pitch: .32, zoom: 1, see: 0, ex: 0 }, W = { ...V, see: .75 }, tgt = new T.Vector3(), tw = new T.Vector3(), c = { x: 0, y: 0, r: 0, f: 0, s: 0, g: 1, a: 0 }, M = {}, last = 0, vis = false;
  const DIST = { c172: 19, jet: 76, ftr: 27 }, VW = { a: ['斜看', -2.35, .32], s: ['侧面', -Math.PI / 2, .04], t: ['上面', Math.PI, 1.45], f: ['前面', Math.PI, .06], b: ['后面', 0, .2] };
  function build(ty) {
    if (M[ty]) return M[ty]; const P = ty == 'c172' ? PlaneKit.plane() : Planes[ty](PlaneKit.loft); P.cabin(false); const root = P.g; for (const ch of [...root.children]) if (ch.name == 'ins') root.remove(ch); root.getObjectByName('belt')?.removeFromParent(); inner(ty, root); // 机身腰线是一整块板，透视时会像多了一层地板
    const pcs = [], E = EX[ty], bb = new T.Box3(), v = new T.Vector3(); root.updateMatrixWorld(true);
    root.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.forceSinglePass = true; o.userData.op = o.material.transparent ? o.material.opacity : 1; } });
    const walk = (o, top) => { for (const ch of o.children) { if (ch.name && E[ch.name] || ch.name && TXT[ty][ALIAS[ch.name] || ch.name]) { bb.setFromObject(ch).getCenter(v); const s = ch.userData.s || (Math.abs(v.x) > .3 ? Math.sign(v.x) : 0), e = E[ch.name] || [0, 0, 0], one = /^(pitot|rat|elec|epu)$/.test(ch.name); pcs.push({ o: ch, n: ch.name, id: TXT[ty][ch.name] ? ch.name : ALIAS[ch.name] || ch.name, b: ch.position.clone(), e: new T.Vector3(one ? e[0] : s * e[0], e[1], e[2]) }); } if (!ch.isMesh) walk(ch, false); } };
    walk(root, true); // 左右各自成对的零件，拆开时往两边走
    return M[ty] = { P, root, pcs };
  }
  const own = o => { while (o && !(o.name && TXT[cur][ALIAS[o.name] || o.name] || o.name && TXT[cur][o.name])) o = o.parent; return o && (TXT[cur][o.name] ? o.name : ALIAS[o.name]); };
  function paint() { const m = M[cur], deep = sel && m.pcs.some(p => p.id == sel && p.o.userData.inn); for (const p of m.pcs) { const hit = p.id == sel || mv && mv[3].includes(p.id), shell = SHELL.has(p.n), inn = p.o.userData.inn; const k = inn ? deep && !hit ? .22 : 1 : hit && sel == p.id && p.n != 'skin' ? Math.max(.8, 1 - W.see * .3) : shell ? 1 - W.see * .9 : 1 - W.see * .55; const own1 = o => { for (const ch of o.children) { if (m.pcs.some(q => q.o === ch)) continue; own1(ch); } if (o.isMesh) { const a = o.userData.op * k; o.material.opacity = a; if (o.material.transparent != a < .99) { o.material.transparent = a < .99; o.material.needsUpdate = true; } o.material.depthWrite = a > .5; if (o.material.emissive) { o.userData.em ??= o.material.emissive.getHex(); o.material.emissive.setHex(hit ? 0xb84410 : o.userData.em); } } }; own1(p.o); } }
  function resize() { const b = $('anc').parentElement, w = b.clientWidth, h = b.clientHeight; if (!w || !h) return; rd.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); rd.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  const bb = new T.Box3(), vv = new T.Vector3(); function center(id, out) { bb.makeEmpty(); let side = false; for (const p of M[cur].pcs) if (p.id == id) { const b = new T.Box3().setFromObject(p.o); if (b.isEmpty()) continue; if (/^(tank|spar|fan|comp|burn|turb|nac|wing|ail|flap|spoil|lef|strut)$/.test(id)) { if (cur == 'ftr' && /fan|burn/.test(id)) { bb.union(b); continue; } if (side || (b.max.x + b.min.x) * (Math.sin(W.yaw) || 1) < 0) continue; side = true; } bb.union(b); } return bb.isEmpty() ? out.set(0, 0, 0) : bb.getCenter(out); }
  function draw(dt) {
    const m = M[cur]; if (!m) return; const k = 1 - Math.exp(-dt * 7), q = W; for (const n of ['pitch', 'zoom', 'see', 'ex']) V[n] = Math.abs(q[n] - V[n]) < .002 ? q[n] : lerp(V[n], q[n], k); V.yaw = lerp(V.yaw, q.yaw, k); const want = mv ? mv[1] : {}; for (const n in c) { const t = want[n] ?? (n == 'g' ? 1 : 0); c[n] = lerp(c[n], t, k * .8); }
    const S = { flap: c.f, rpm: 34, gear: c.g, spoil: c.s, ab: c.a }; m.P.fly(S, [c.x, c.y, c.r], { dt, view: 'orbit' }, performance.now() / 1000);
    for (const p of m.pcs) { const base = p.n == 'gear' && cur == 'jet' ? p.o.position.y : p.b.y; p.o.position.set(p.b.x + p.e.x * V.ex, base + p.e.y * V.ex, p.b.z + p.e.z * V.ex); if (p.n == 'elev' && cur == 'jet') p.o.rotation.x = -c.y * .4; if (p.n == 'lef') p.o.rotation.x = 0; if (p.n == 'noz') p.o.scale.set(1 + c.a * .3, 1 + c.a * .3, 1); if (p.n == 'flame') p.o.visible = c.a > .05; if (p.n == 'gear' && cur != 'c172') p.o.visible = c.g > .06; }
    m.root.traverse(o => { if (o.userData.spin) o.rotation.z -= dt * 1.4; });
    if (sel) center(sel, tw); else tw.set(0, cur == 'jet' ? .6 : .1, 0).setZ(cur == 'c172' ? .9 : cur == 'jet' ? 2.4 : 0); tgt.lerp(tw, sel ? k * .6 : k); const d = DIST[cur] * V.zoom * (1 + V.ex * .5) * Math.max(1, 1.25 / cam.aspect * .92);
    cam.position.set(tgt.x - Math.sin(V.yaw) * Math.cos(V.pitch) * -d, tgt.y + Math.sin(V.pitch) * d, tgt.z + Math.cos(V.yaw) * Math.cos(V.pitch) * d); cam.lookAt(tgt); paint2(); rd.render(sc, cam);
    const L = $('anl'); if (sel) { center(sel, vv).project(cam); L.hidden = false; const b = $('anc').parentElement; L.style.left = clamp((vv.x + 1) / 2 * b.clientWidth, 56, b.clientWidth - 56) + 'px'; L.style.top = clamp((1 - vv.y) / 2 * b.clientHeight, 44, b.clientHeight - 6) + 'px'; } else L.hidden = true;
  }
  let pk = ''; const paint2 = () => { const k = [W.see.toFixed(2), sel, mv?.[0], cur].join(); if (k != pk) { pk = k; paint(); } };
  function info() {
    const t = sel && TXT[cur][sel]; if (t) return `<h3>${t[0]}</h3><p>${t[2]}</p><p class="s">${t[3]}</p>${t[4] ? `<button data-go="${t[4]}">去飞这一课</button>` : ''}`; if (mv) return `<h3>${mv[0]}</h3><p>${mv[2]}</p>`;
    return `<h3>点一个零件</h3><p>在图上点，或者从下面的名字里选。横着拖可以转着看。</p><p class="s">“透视”往右拉，外壳变透明；“拆开”往右拉，零件散开。</p>`;
  }
  function pick(id, from) { sel = sel == id && from != 'pic' ? null : id; mv = null; if (sel) { const inn = M[cur].pcs.some(p => p.id == sel && p.o.userData.inn); if (inn && W.see < .6) { W.see = .85; $('ans').value = 85; } W.zoom = /^(skin|wing|spar|hyd|cable|cabin|tail)$/.test(sel) ? .8 : cur == 'jet' ? /^(fan|comp|burn|turb)$/.test(sel) ? .24 : .42 : .55; } else W.zoom = 1; ui(); }
  // 手机上从下面的名字里选，要滚回去才看得见图
  const back = () => { const b = $('anbox').getBoundingClientRect(); if (b.top < 60 && innerWidth < 900) $('anbox').scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  function ui() { $('ani').innerHTML = info(); $('anl').textContent = sel ? TXT[cur][sel][0] : ''; document.querySelectorAll('#anp button').forEach(b => b.setAttribute('aria-pressed', b.dataset.p == sel)); document.querySelectorAll('#anm button').forEach((b, i) => b.setAttribute('aria-pressed', !!mv && MV[cur][i] === mv)); pk = ''; if (matchMedia('(prefers-reduced-motion:reduce)').matches) for (let i = 0; i < 40; i++) draw(.05); }
  function show(ty) {
    if (!rd) { try { rd = new T.WebGLRenderer({ canvas: $('anc'), antialias: true, alpha: true }); rd.outputEncoding = T.sRGBEncoding; } catch (e) { $('anc').parentElement.innerHTML = '<p class="soft" style="padding:20px">这台设备没能打开三维画面。下面的名字照样可以点来看讲解。</p>'; } if (rd) { sc = new T.Scene(); cam = new T.PerspectiveCamera(30, 1, .1, 400); sc.add(new T.HemisphereLight('#ffffff', '#8fa0a8', .85)); const l = new T.DirectionalLight('#fff', .7); l.position.set(4, 9, -6); sc.add(l); new IntersectionObserver(e => { vis = e[0].isIntersecting; if (vis) kick(); }).observe($('anc')); addEventListener('resize', () => { if (on) resize(); }); } }
    if (cur != ty) { if (rd && cur) sc.remove(M[cur].root); cur = ty; sel = mv = null; W.zoom = 1; if (rd) { sc.add(build(ty).root); tgt.set(0, 0, 0); } else M[ty] ||= { pcs: [] }; const g = {}; for (const k in TXT[ty]) (g[TXT[ty][k][1]] ||= []).push(k); $('anp').innerHTML = Object.entries(g).map(([n, ks]) => `<div><b>${n}</b>${ks.map(k => `<button data-p="${k}">${TXT[ty][k][0]}</button>`).join('')}</div>`).join(''); $('anm').innerHTML = MV[ty].map(m => `<button>${m[0]}</button>`).join(''); }
    on = true; if (rd) { resize(); ui(); kick(); } else $('ani').innerHTML = info();
  }
  let going = false; function kick() { if (going) return; going = true; last = performance.now(); requestAnimationFrame(loop); }
  function loop(t) { if (!on || !vis || !rd) { going = false; return; } const dt = clamp((t - last) / 1000, .001, .05); last = t; if (!window.__hold) draw(dt); requestAnimationFrame(loop); }
  // —— 手势 ——
  function bind() {
    const v = $('anc').parentElement; let id = null, x, y, moved, two = null; const P = new Map();
    v.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; P.set(e.pointerId, e); if (P.size == 2) { const [a, b] = [...P.values()]; two = [Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), W.zoom]; } id = e.pointerId; x = e.clientX; y = e.clientY; moved = 0; try { v.setPointerCapture(id); } catch (_) { } });
    v.addEventListener('pointermove', e => { if (!P.has(e.pointerId)) return; P.set(e.pointerId, e); if (P.size == 2 && two) { const [a, b] = [...P.values()]; W.zoom = clamp(two[1] * two[0] / Math.max(20, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)), .2, 1.6); moved = 99; return; } const dx = e.clientX - x, dy = e.clientY - y; x = e.clientX; y = e.clientY; moved += Math.abs(dx) + Math.abs(dy); W.yaw -= dx * .009; V.yaw = W.yaw; W.pitch = clamp(W.pitch + dy * .007, -.9, 1.5); });
    const up = e => { P.delete(e.pointerId); if (P.size < 2) two = null; if (e.type == 'pointerup' && moved < 9 && rd) hit(e); }; v.addEventListener('pointerup', up); v.addEventListener('pointercancel', up); v.addEventListener('wheel', e => { if (!e.ctrlKey) return; e.preventDefault(); W.zoom = clamp(W.zoom * (1 + e.deltaY * .004), .2, 1.6); }, { passive: false });
    const ray = new T.Raycaster(); function hit(e) { const b = $('anc').getBoundingClientRect(); ray.setFromCamera({ x: (e.clientX - b.left) / b.width * 2 - 1, y: 1 - (e.clientY - b.top) / b.height * 2 }, cam); const h = ray.intersectObject(M[cur].root, true).filter(q => { let o = q.object; while (o) { if (!o.visible) return false; o = o.parent; } return own(q.object); }), a = h.find(q => q.object.material.opacity > .5) || h[0]; if (a) pick(own(a.object), 'pic'); else if (sel) pick(sel); }
    $('ans').oninput = e => { W.see = e.target.value / 100; }; $('ane').oninput = e => { W.ex = e.target.value / 100; }; $('anp').onclick = e => { const b = e.target.closest('[data-p]'); if (!b) return; pick(b.dataset.p); back(); }; $('anm').onclick = e => { const b = e.target.closest('button'); if (!b) return; const m = MV[cur][[...$('anm').children].indexOf(b)]; mv = mv === m ? null : m; sel = null; W.zoom = mv ? .85 : 1; ui(); back(); };
    $('anv').innerHTML = Object.entries(VW).map(([k, q]) => `<button data-v="${k}">${q[0]}</button>`).join('') + '<span><button data-v="+" aria-label="放大">＋</button><button data-v="-" aria-label="缩小">－</button></span>'; $('anv').onclick = e => { const k = e.target.dataset.v; if (!k) return; if (k == '+' || k == '-') { W.zoom = clamp(W.zoom * (k == '+' ? .75 : 1.33), .2, 1.6); return; } W.pitch = VW[k][2]; let d = VW[k][1] - W.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); W.yaw += d; };
  }
  window.Anat = { show, hide() { on = false; }, bind, TXT, pick, MV, t: { draw, get W() { return W; }, get sel() { return sel; }, M, get cur() { return cur; }, move(i) { mv = MV[cur][i]; sel = null; ui(); }, center } };
})();

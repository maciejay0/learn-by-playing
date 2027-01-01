# 边玩边学 learn-by-playing

给零基础的人用的中文互动课合集，全部是静态网页，手机和电脑都能用。

| 文件夹 | 内容 |
| --- | --- |
| [`chess/`](chess/) | 边下边学棋：国际象棋、中国象棋、五子棋、9 路围棋、军棋、黑白棋 |
| [`music/`](music/) | 音乐入门互动课：听懂音乐 + 民谣吉他，含流行歌伴奏 |
| [`flight/`](flight/) | 边飞边学开飞机：小飞机、客机、战斗机的 3D 飞行课，构造解剖、座舱按键、安全课，含管制通话、结冰、雷暴和风切变，飞行中能切到原理画面 |
| [`shop/`](shop/) | 边玩边学做买卖：海港商行，24 桩买卖，砍价、识假货、暗标、赊账、入股，附 28 条生意经 |
| [`stock/`](stock/) | 边玩边学炒股：九节零基础小课和只有买卖的练手盘，再到虚构公司的下单关卡和 120 天模拟盘 |
| [`pc/`](pc/) | 边玩边学装电脑：认零件和看参数、三维装机、配单、修故障机 |
| [`face/`](face/) | 看表情：三维脸上认面部动作和微表情，进阶有定级、逐帧标时间、读软件输出 |
| [`electric/`](electric/) | 电工：接灯和插座、万用表、网络和监控调试、查故障，进阶有接触器自锁、子网、VLAN |
| [`security/`](security/) | 网络安全：只讲防守，入门、进阶、实战各十课，五个查日志的案件，在虚构公司里值班 |
| [`wear/`](wear/) | 穿搭：114 件衣服和配饰，颜色、比例、场合、配饰，每天不同的搭配挑战，十六套参考穿搭 |
| [`wild/`](wild/) | 荒野求生：像素小游戏，十二关学生火、找水、搭窝，再去山林、雪山、沙漠和无人岛活到获救，附十四节课文，只供了解和娱乐 |
| [`game/`](game/) | 博弈论：两局说清楚。和六个模拟的人搭伙（脾气、心思和台词写在 `human.js`，不联网），和会学你习惯的门将踢点球；另有六个小局和策略擂台 |

`index.html` 是首页，点进去选课。

## 怎么打开

在仓库根目录起一个本地服务器，再用浏览器打开 <http://localhost:8000>：

```sh
python3 -m http.server
```

进度存在当前浏览器里，不跨设备，换网址也不会带过去。标题字体从 Google Fonts 加载，连不上时会用系统字体。

## 加一门新课

新建一个文件夹，入口叫 `index.html`，资源用相对路径，然后在根目录的 `index.html` 里照着加一块，再在脚本的 `C` 里加一行。首页点一下，课程就在同一页里打开。

`face/`、`electric/`、`security/`、`wear/`、`game/` 各带一份相同的 `kit.js` 和 `kit.css`，改了要一起换。`game/` 的规则在 `sim.js`，测试：`node game/test.js`，`python3 game/play.py`。

`face`、`electric`、`security`、`wear` 各带一份相同的 `kit.js` 和 `kit.css`（标签页、课程播放、存档），改了要四份一起换；入门课在 `data.js`，进阶课在 `adv.js`。第三组课：`security/adv2.js`（实战）、`wear/more.js`（配饰）；`security/cases.js` 是案件。测试：`node wear/test.js`，`python3 wear/play.py`，`python3 security/play.py`。`wild` 用的是较早的一份，两边不要互相覆盖。

## 第三方素材

- 乐器录音：[tonejs-instruments](https://github.com/nbrosowsky/tonejs-instruments)，CC BY 3.0，做过修改，见 [`music/README.md`](music/README.md)
- 三维引擎：[three.js](https://threejs.org) r149，MIT，文件在 `flight/`、`pc/`、`face/` 的 `lib/three.min.js`
- 三维人脸：[ICT-FaceKit](https://github.com/ICT-VGL/ICT-FaceKit)，MIT，许可证全文在 `face/face-data.js` 开头
- `face/face-data.js` 由 [`face/tools/pack.py`](face/tools/pack.py) 从 ICT-FaceKit 的 OBJ 生成

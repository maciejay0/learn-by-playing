/* ===== 黑白棋 ===== */
self.OT=(()=>{const CN=['','黑','白'],sp=s=>s.split(' ');
const spots=(E,c)=>E.legal(c),cs=(E,l)=>l.filter(s=>E.cor.includes(s));
function board(el,tap){const g=Grid(el,{cols:8,cls:'ob',order:()=>[1,2,3,4,5,6,7,8].flatMap(y=>[1,2,3,4,5,6,7,8].map(x=>y*10+x)),side:()=>[1,2,3,4,5,6,7,8],foot:()=>[...'abcdefgh']},tap);return g}
const cell=(E,o)=>s=>{const p=E.b[s];let c='',h=STONE[p];if(p&&o.last==s)h=`<b class="st s${p} lt"></b>`;if(o.fl?.includes(s))c+=' last';if(o.stab?.[s])c+=' tint';const i=o.c?.indexOf(s);if(i>=0)h+=NUM(i+1,i==o.on);else if(o.dots?.includes(s))h+=`<u class="${o.bad?.includes(s)?'bad':''}"></u>`;if(o.hint==s)c+=' ring op';return{c,h,s:o.stab?.[s]?'--t:#ffc93c;--o:.6':'',a:E.nm(s)+(p?' '+CN[p]+'子':' 空')+(o.dots?.includes(s)?'，可以下':'')}};
const risky=(E,l)=>l.filter(s=>{const q=E.XS[s]||E.CS[s];return q&&!E.b[q]});
function explain(u,{E},e){if(u=='pass')return[{k:'pass',t:'没有能翻的子，只能停一手。'}];const s=E.sq(u),c=E.turn,o=3-c,f=E.flips(s,c)?.length||0,r=[],add=(k,t)=>r.push({k,t}),c0=cs(E,E.legal(o)).length,m0=E.legal(o).length,s0=E.stable(c).n,n=E.n;E.make(s);const lo=E.legal(o),m1=lo.length,me1=E.legal(c).length,s1=E.stable(c).n,c1=cs(E,lo).length,done=E.over(),k=E.count();E.unmake();
  if(done)add('win',`下完这步棋局结束，${CN[1]} ${k[1]} 比 ${CN[2]} ${k[2]}。`);
  if(E.cor.includes(s))add('corner','占角！角上的子四面都夹不到，永远不会被翻回去，还能带着旁边的子一起变稳。');
  if(!m1&&me1&&!done)add('pass2','对方下完就没有地方可走，只能停一手，你可以连着下。');
  if(c0&&!c1)add('guard','堵住对方占角的机会。');
  if(s1>s0+1&&!E.cor.includes(s))add('stab',`贴着自己的角往外扩，这里大约多出 ${s1-s0} 个不会再被翻回去的子。`);
  if(m1&&m1<=3&&m0>m1&&!done)add('mob',`走完后对方只剩 ${m1} 个地方能下，很容易被逼着走坏棋。`);else if(m1&&m1<m0&&n<50&&!done)add('mob2',`对方能下的地方从 ${m0} 个减到 ${m1} 个。`);
  if(f<=2&&n<44&&r.length<2)add('few',n<14?`只翻 ${f} 个子。中盘自己的子少一点反而灵活，对方可以下手的地方也少。`:`安静的一步，只翻 ${f} 个子，不给对方新的机会。`);
  if(!r.length)add(n>50?'end':'quiet',n>50?`收官阶段，每个子都算数，这步翻 ${f} 个子。`:`翻 ${f} 个子，没有给对方留下明显的便宜。`);return r.slice(0,3)}
const evT=(w,ex,v)=>{const a=Math.abs(w-.5),p=w>.5?'你':'对方';if(ex)return v==0?'算到底：双方走最好会打平':`算到底：双方都走最好，${p}赢 ${Math.round((Math.abs(v)-20000)/100)} 个子`;return a<.08?'双方势均力敌':a<.2?p+'稍占上风':a<.36?p+'明显占优':p+'胜势'};
return Kit('o',{name:'黑白棋',key:'othello-coach-1',hash:'ot-',Eng:OEngine,th:[.06,.13,.22,.36],board,
  lvls:['陪练：经常走坏，适合头几局','普通：懂得抢角，算得不深','认真：全力下，最后十来步算到底'],sides:[[1,'黑棋（先走）'],[2,'白棋（后走）']],
  tools:[{id:'stab',n:'稳定子',ov:'stab'}],hello:'<b>第一次玩？</b>几分钟就能学会，但有个反直觉的窍门：中盘翻得越多，往往越吃亏。',
  okSave:(o,E)=>{try{E.set([]);for(const x of o.mv){const s=E.sq(x.u);if(s&&!E.legal().includes(s))return false;E.make(s)}return true}catch(e){return false}},
  draw(B,a,v){const{E,S,mine}=a,l=E.legal(),o={last:v.last&&E.sq(v.last),c:v.cands.map(x=>E.sq(x.u)),on:v.cand,dots:mine?l:[],bad:mine&&!a.dark?risky(E,l):[]};if(S.ov.stab){const x=E.stable(1),y=E.stable(2);o.stab=x.map((q,i)=>q||y[i])}B(false,cell(E,o))},
  tap(s,a){const{E}=a;if(E.legal().includes(s)){a.play(E.nm(s));return}a.say(E.b[s]?`这里已经有${CN[E.b[s]]}子了。`:'这里夹不住对方的子，不能下。只能下在有圆点的地方。')},
  idle:a=>a.S.ov.stab?'黄色底的子已经稳定，基本不会再被翻回去。':!a.dark&&risky(a.E,a.E.legal()).length?'轮到你了，圆点是能下的地方。红点挨着空角，容易把角送给对方。':'轮到你了，圆点是能下的地方。',
  label:u=>u=='pass'?'停一手':u,explain,dir:{win:'最后一步了，算一算子数。',corner:'看看四个角。',pass2:'有一步能让对方无棋可走。',guard:'对方盯上了一个角，想办法别让他占到。',stab:'从自己已有的角往外延伸。',mob:'数一数：哪一步走完，对方能下的地方最少？',mob2:'数一数：哪一步走完，对方能下的地方更少？',few:'找一步翻子很少的安静棋。',end:'收官了，比较每步最后的得失。',quiet:'避开空角旁边的格子，选稳妥的。',pass:'没有选择。'},
  spot:(u,{E})=>{const y=E.sq(u)/10|0;return y?[[1,2,3,4,5,6,7,8].map(x=>y*10+x),'area']:null},
  where:(u,{E})=>{const s=E.sq(u);return`大概位置：<b>第 ${s/10|0} 横行</b>`},next:(c,{E})=>c.pv.length?`对方大概会${c.pv[0]=='pass'?'停一手':'下 '+c.pv[0]}`+(c.pv[1]&&c.pv[1]!='pass'?`，你再下 ${c.pv[1]}`:'')+'。':'',
  told:(u,{E})=>`对方下在 ${u}，翻了 ${E.flips(E.sq(u),E.turn).length} 个子。`,
  threat:({E,S})=>{const c=cs(E,E.legal(3-S.me)),m=cs(E,E.legal(S.me));return m.length?`<b>机会：你能占角 ${m.map(E.nm).join('、')}。</b>`:c.length?`<b>注意，对方盯着角 ${c.map(E.nm).join('、')}。</b>`:''},
  refute(u,e,best,{E}){const s=E.sq(u),q=E.XS[s]||E.CS[s];E.make(s);const c=cs(E,E.legal()),m=E.legal().length;return c.length?`这样对方能占角 ${c.map(E.nm).join('、')}。`:q&&!E.b[q]?`这里挨着空角 ${E.nm(q)}，以后很容易把角送出去。`:m>8?`走完后对方有 ${m} 个地方能下，太自由了。`:'这步让对方更舒服。'},
  auto:({E})=>E.legal().length?null:'pass',autoText:me=>me?'你没有能下的地方，自动停一手，对方继续下。':'对方没有能下的地方，停一手，你可以连着下！',
  over({E,S}){if(!E.over())return null;const k=E.count(),a=k[S.me],z=k[3-S.me];return a>z?[`你赢了，${a} 比 ${z}`,'棋盘上没有能下的地方了，子多的一方获胜。']:a<z?[`你输了，${a} 比 ${z}`,'看看下面的复盘，多半是丢角或中盘翻得太多。']:[`平局，${a} 比 ${z}`,'双方子数一样。']},
  world({E,S,A,mine},ev){const c=S.me,o=3-c,k=E.count(),m=E.legal(c),z=E.legal(o),n=E.n,cc=q=>E.cor.filter(s=>E.b[s]==q).length,st=E.stable(c).n,so=E.stable(o).n,ph=n<20?0:n<50?1:2;
    return{cols:c==1?['#262b45','#fff']:['#fff','#262b45'],head:evT(ev,A?.exact,A?.list[0]?.v),lines:[`子数 你 ${k[c]}，对方 ${k[o]}　能下的地方 你 ${m.length}，对方 ${z.length}`,ph==0?'开局阶段：待在中间，少翻子，别急着往边上走。现在子数多少不重要。':ph==1?'中盘阶段：比的是谁能下的地方多。逼对方走到空角旁边，角就是你的。':'收官阶段：现在子数才真正重要。先占不会被翻的位置，尽量让自己下最后一手。'],
      li:[[cc(c)>cc(o),`占角（你 ${cc(c)}，对方 ${cc(o)}）`],[m.length>=z.length,'自己能下的地方不比对方少'],[st>=so&&st>0,`稳定的子（你 ${st}，对方 ${so}）`]],duo:[['对方的机会',cs(E,z).length?'占角 '+cs(E,z).map(E.nm).join('、'):'暂时占不到角',cs(E,z).length],['你的机会',cs(E,m).length?'占角 '+cs(E,m).map(E.nm).join('、'):'暂时占不到角']]}},
  lload:(E,t)=>t.s?E.board(t.s.replace(/\//g,'')):E.set([]),lplay:(E,u)=>E.make(E.sq(u)),
  ldraw(B,E,t,o){const l=E.legal(1);B(false,cell(E,{last:o.last&&E.sq(o.last),dots:E.turn==1&&!o.done?l:[],hint:o.hint&&E.sq(o.hint)}))},
  ltap:(E,s,sel,t)=>E.legal().includes(s)?{u:E.nm(s)}:{no:'这里夹不住白子，不能下。看圆点。'},
  les:[
  {n:'夹住就翻',p:['黑棋先走。每一步都要<b>夹住</b>对方的子：你新下的子和你原来的子之间，横、竖、斜连着的对方子全部翻成你的颜色。','夹不到子的地方不能下。最后谁的子多谁赢。'],t:[{any:'d3 c4 f5 e6',g:'你是黑棋。圆点是能下的地方，随便选一个。',ok:'看到了吗？夹在中间的白子变成了黑子。'},{s:'......../....o.x./....ooxo/...oo.x./...ooxx./...o..x./..oxo.../.o...o..',any:'d3',g:'一步可以往好几个方向同时翻。找到翻得最多的那一步。',ok:'一次翻了 6 个。不过后面你会学到：翻得多不一定好。',no:'这步翻得没那么多，看看能同时夹住横、竖、斜的点。'}]},
  {n:'角是最值钱的',p:['角上的子四面都没法夹，<b>永远翻不回去</b>。占了角，沿着边的子也会跟着变稳。'],t:[{s:'.....xo./.....o../...xooo./..xxxxx./..oxo.../xxx...../......../........',any:'h1',g:'有一个角可以占，拿下它。',ok:'这个子一直到终局都是你的。',no:'看看四个角里哪个有圆点。'}]},
  {n:'别走空角旁边',p:['既然角这么重要，就别帮对方拿到它。角还空着时，<b>紧挨着角的三个格子</b>最危险，尤其是斜着挨着的那个。','对局里这些格子会标成红点。'],t:[{s:'....o.../..o.o.../..oxo.x./.xxoox../.o.oxo../..ooo.../...o..../........',not:'b1 b2',show:'d2',g:'黑棋下。左上角 a1 还空着，选一步不会送角的棋。',ok:'对。除非有明确的理由，别碰空角旁边。',no:'这个格子挨着空的 a1，对方很可能借它占到角。'}]},
  {n:'中盘要少翻',p:['新手总想翻最多的子。其实中盘子越多，对方能夹你的地方也越多，自己反而没好棋可走。','更好的标准是：<b>走完后，对方能下的地方越少越好</b>。'],t:[{s:'......../....x.x./...xxx../..xxxo../...xxo../ooxxxox./.x...o../.x......',any:'f8',g:'哪一步走完，对方只剩 2 个地方能下？',ok:'对方只剩两个选择，很容易被逼着走坏棋。',no:'走完后对方能下的地方还很多。'}]},
  {n:'让对方无棋可走',p:['如果一方没有能下的地方，就要停一手，另一方接着下。能连走两步，优势很大。'],t:[{s:'...xxx../....x.../..oooo../..ooooo./o.oooo../xooo..../.oo...../........',any:'a4',g:'找到让白棋完全没地方下的那一步。',ok:'白棋只能停一手，又轮到你了。',no:'白棋还有地方可以下。'}]},
  {n:'收官：每个子都算',p:['最后几格要一格一格地算：我下这里，对方下那里，最后谁多？','通常<b>最后一手</b>很占便宜，因为你翻过来的子对方再也翻不回去。'],t:[{s:'xx.xxooo/xxoxoxoo/xoxxooxo/xxoooooo/xxxooooo/xooooxoo/xoooooox/...xxxxx',any:'c1',g:'只剩几个空格了，只有一步能赢。找到它。',ok:'算清楚再下，赢 2 个子也是赢。',no:'这样走到最后会输。把剩下的几步都算一遍。'}]}],
  cheat:`<div class="txt" style="margin-top:0"><section class="card"><h2>规则</h2><ul><li>8×8 棋盘，黑棋先走，轮流下子。</li><li>每步必须夹住并翻转至少一个对方的子，横、竖、斜都算。</li><li>没有能下的地方就停一手，对方继续。</li><li>双方都不能下时结束，子多的赢。</li></ul></section><section class="card"><h2>位置的价值</h2><ul><li><b>四个角</b>：最好，永远翻不回去。</li><li><b>角旁边的三格</b>：角空着时最差，等于帮对方抢角。</li><li><b>边</b>：比较稳，但太早占边会让自己没棋可走。</li><li><b>中间 16 格</b>：开局待在这里最灵活。</li></ul></section><section class="card"><h2>三个阶段怎么想</h2><ul><li><b>开局</b>：少翻子，待在中间。</li><li><b>中盘</b>：让对方能下的地方变少，逼他走角旁边。</li><li><b>收官</b>：开始数子，争取下最后一手。</li></ul></section></div>`})})();

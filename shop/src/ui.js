{
const $=i=>document.getElementById(i),{G,GK,N,D,P,W,worth,stockV,nice}=Trade,R=Math.round,num=v=>(v<0?'−':'')+Math.abs(R(v)).toLocaleString('en-US'),KEY='trade-coach-1';
// 生意经：名字，道理，现实里的例子
const K={
batna:['看他有没有退路','谈价时，谁更不怕谈崩，谁就占上风。对方的底价由他的退路决定，不由他嘴上的话决定。','租房时，房子空了三个月的房东，和昨天刚挂出来的房东，底价完全不同。'],
info:['卖的比买的清楚','货的毛病卖家知道，你不知道。所以便宜货里，次货的比例往往更高。先花小钱查清楚，再出大钱。','买二手车先找人验车，几百块能省几万块。'],
chase:['别追已经涨高的','涨了很多，不是还会涨的理由。先问平常价是多少，再问今天贵了多少。','全网都在抢的东西，常常过两个月就半价。'],
margin:['买得低，才错得起','没人知道最低点在哪里。买价比平常价低得多，就算看错了，亏得也有限。','投资里把这段差价叫安全边际。'],
liquid:['账面价不等于拿到手的价','东西越多、越急着卖，价就被自己压得越低。买之前先想好怎么卖出去。','房子估价三百万，急卖可能只拿到两百六十万。'],
ev:['先算平均值，再出价','机会乘以赚头，减去机会乘以亏头，才是它值多少。只看最好的结果，就会出太高。','四成机会值七百，六成机会值十几，平均大约三百。'],
toogood:['凭什么轮到我','好得离谱的机会，要先解释它为什么落到你头上。解释不了，就当它是假的。','「内部价」「仅限今天」，说的都是这类事。'],
rep:['名声也是本钱','这一单少赚的，可能从下一单回来。一条街上的生意，做的是很多次，不是一次。','老店肯退换，亏的是一件货，留住的是一个客人。'],
sunk:['花掉的，别算进去','已经花了的钱，继续或放弃都拿不回来。只比较从现在起，哪条路更好。','电影难看就走，票钱反正已经花了。'],
curse:['中标的人常常买贵了','大家都在估同一样东西，出价最高的，往往是高估最多的。所以竞价要主动往下压，人越多压得越多。','抢地、抢版权、抢人，赢家常常后悔，这叫赢家的诅咒。'],
shade:['出价要给自己留利润','暗标里照实价出，中了也没赚头。对手少的时候，可以压得更低一点。','投标、竞拍的老手，出的都不是心里的最高价。'],
need:['同一件货，急的人出价高','价钱不只看货，也看谁要、什么时候要。遇上急需的人，不用按市价卖。','下雨天的伞、起飞前一天的机票。'],
anchor:['别围着他的数字谈','先说出口的数字会把人带过去，哪怕它是随口编的。自己先想好市价，再开口。','标着原价 999 的衣服卖 299，你觉得便宜，是因为看见了 999。'],
credit:['赊账就是借钱给他','多卖的价钱，是他可能不还的补偿。价再高，不还就是零。','很多公司不是没生意，是钱收不回来才倒的。'],
forward:['先定价，后交货','价定死了，你就不再是卖货，而是在赌行情。想睡得着，接单那天就把货备齐。','工厂接了半年后的订单，会马上把原料价锁住。'],
size:['好机会也别全押','平均能赚的买卖，一次全押，输一回就出局。每次只押一部分，才等得到平均数。','能赢六成的赌局，每把全押，十把之内几乎一定输光。'],
insure:['保险买的是不出局','平均算，保险多半是亏的。值不值得买，看那件坏事你扛不扛得住。','手机屏碎了，自己扛得住；一场大病，多数人扛不住。'],
lever:['借来的钱有价钱','赚头超过利息，借钱才划算。它让赚的更多，也让亏的更多，而且利息天天要付。','同样跌两成，全用自己的钱亏两成，借了一半的人亏四成。'],
option:['花小钱，买一个「到时再说」','定金锁住价格，却不强迫你买。最多亏定金，涨了全归你。越说不准的时候越值钱。','付几百块留住一套房子，再慢慢想。'],
motive:['他为什么告诉我','听消息先看说话的人想要什么。手里有货的人，自然说要涨。','推荐你买的人，如果靠你买来拿钱，这话就要打折。'],
arb:['价差会被人填平','两地差价要先减掉运费和时间。看得见的价差，别人也看得见，去得晚就没了。','代购刚出现时很赚，人一多就只剩辛苦钱。'],
repeat:['还要见面的人，值得守约','只打一次交道，占便宜最划算。要打很多次，守约反而赚得更多。最后一次，最容易翻脸。','同一条街的店很少天天打价格战，因为明天还要见面。'],
ponzi:['拿新人的钱付旧人的利','说不清怎么赚钱，利却特别高、特别准时，就要当心。早早拿到利，不能证明它是真的。','历史上这类骗局反复出现，后来有了个名字，叫庞氏骗局。'],
signal:['用做得到的事证明自己','人人都会说自己的货好。只有货真的好的人，才敢答应「不好包退」。','无理由退货、长保修，说的就是「我敢」。'],
pair:['对你更值钱的东西','一样东西的价，取决于它落在谁手里。能和你手上的东西配起来，就比对别人更值钱。','隔壁邻居买你家的房子，往往比外人肯多出钱，因为他能打通。'],
agency:['让他也疼','你看不见他怎么做事，就让他的好处和你绑在一起。只拿固定工钱的人，没有理由多走一步路。','店长拿分红、创始人拿股份，都是这个道理。'],
asym:['亏有底，赚没顶','输了只亏一点、赢了可能很大的事，值得多试几次。反过来的事，一次也别做。','写一封自荐信，最多没人回。'],
honest:['有几成把握，说几成','把不确定说清楚，会少卖一点钱，但不会有人回来找你算账。','卖二手时把划痕拍清楚，事后就少一场争吵。']};
let S0={cur:null,done:[],games:[],hard:0};try{const x=JSON.parse(localStorage.getItem(KEY));if(x&&x.done)S0={...S0,...x}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S0))}catch(e){}};
let shown=-1,S=S0.cur,val=0,tip=0,book=0,sel=null,tq=0,mood=0,talk='';
/* ---------- 顶栏和场景 ---------- */
function hud(){$('hud').innerHTML=S&&!S.over?`<span>银子 <b>${num(S.cash)}</b></span><span>货 <b>${num(stockV(S)+S.items.reduce((a,i)=>a+i.cost,0))}</b></span><span>${S.turn>N?'清账':`${S.turn} / ${N} 桩`}</span><button id="bk">${book?'回到买卖':'生意经'}</button>`:`<span><b>做买卖</b></span><button id="bk">${book?'返回':'生意经'}</button>`;$('bk').onclick=()=>{book=!book;all();scrollTo(0,0)}}
function scene(){const d=S&&!S.over?S.d:{look:12,art:'silver'};$('scene').innerHTML=Art.scene(d,mood,S?S.turn:0,S&&S.turn!=shown,d.res?.open?d._c:'');shown=S?S.turn:0}
/* ---------- 价格线：谈完才亮底牌 ---------- */
function priceLine(d){const b=d.mode=='buy',paid=d.pay!=null,m=[[d.R,b?'他的底价':'他最多肯出','var(--red)'],[d.V,b?'货真正能换':'市上直接卖','var(--ok)'],[d.C0||d.A,'他先开价','var(--mu)']];if(paid)m.push([d.pay,'成交','var(--gold)',1]);else if(d.last!=null)m.push([d.last,'你最后出','var(--gold)',1]);
  const w=Math.max(280,$('deal').clientWidth-32),v=m.map(x=>x[0]),lo=Math.min(...v),hi=Math.max(...v),X=t=>26+(w-52)*(hi>lo?(t-lo)/(hi-lo):.5),rows=[[],[],[],[]],ys=[36,92,14,112];
  const o=m.sort((a,c)=>(c[3]||0)-(a[3]||0)).map(([t,n,c,k])=>{const s=`${n} ${num(t)}`,l=[...s].reduce((a,c)=>a+(c>'~'?14:8.5),0),x=Math.max(l/2+2,Math.min(w-l/2-2,X(t)));let r=rows.findIndex(q=>q.every(([a,e])=>x+l/2<a||x-l/2>e));if(r<0)r=3;rows[r].push([x-l/2-6,x+l/2+6]);return`<path d="M${X(t)} 60V${ys[r]+(ys[r]<60?5:-14)}" stroke="var(--line)" stroke-width="2"/><circle cx="${X(t)}" cy="60" r="${k?10:7}" fill="${c}"/><text x="${x}" y="${ys[r]}" text-anchor="middle" fill="var(--ink)" ${k?'font-weight="700"':''}>${s}</text>`});
  return`<svg class="line" viewBox="0 0 ${w} 118" role="img" aria-label="${m.map(x=>x[1]+num(x[0])).join('，')}"><path d="M14 60H${w-14}" stroke="var(--line)" stroke-width="5" stroke-linecap="round"/>${o.join('')}</svg>`}
/* ---------- 一桩买卖 ---------- */
const rnd=a=>a[Math.floor(Math.random()*a.length)];
function lim(d){if(d.mode=='buy')return[Math.min(nice(d.C0?d.C0*.3:d.A*.3),S.cash),Math.min(d.C,S.cash)];if(d.mode=='sell')return[d.C,nice((d.C0||d.A)*2.2)];if(d.mode=='bid')return[5,Math.min(d.max,S.cash)];return[0,Math.min(d.max,S.cash)]}
function lbl(d){if(d.mode=='buy')return val>=d.C?`就 ${num(val)} 两，买了`:`还价 ${num(val)} 两`;if(d.mode=='sell')return val<=d.C?`就 ${num(val)} 两，卖了`:`要价 ${num(val)} 两`;if(d.mode=='bid')return`写 ${num(val)} 两投进去`;return val?`${d.lab} ${num(val)} 两`:'这回不投'}
function side2(d){if(d.mode=='buy'||d.mode=='sell'){const a=d.C0||d.A,p=R(val/a*100);return val==d.C?'他现在的价':d.mode=='buy'?`他开价的 ${p}%`:`比他出的高 ${p-100}%`}if(d.mode=='bid')return`你估它值 ${num(d.A)} 两`;return S.cash?`现银的 ${R(val/S.cash*100)}%`:''}
function reset(){const d=S.d,[a,b]=lim(d);val=d.mode=='buy'?b:d.mode=='sell'?a:d.mode=='bid'?Math.min(b,d.A):0;tip=0}
function deal(){const d=S.d,el=$('deal');if(d.res)return result(d);
  const ev=W(S).ev.filter(e=>e.d<=S.day&&e.d>S.pd).pop();let h=`<p class="who">${d.who}</p><p class="say">${talk||d.say}</p><ul class="cl">${d.clues.map(c=>`<li>${c}</li>`).join('')}</ul>`;
  const hint=D[d.id].tip?`<button id="ask" ${tip?'hidden':''}>问参谋</button>`:'',ins=d.ins&&!d.insR?`<button id="ins" ${S.cash<d.ins.fee?'disabled':''}>请师傅看货，${d.ins.fee} 两</button>`:'';
  if(d.mode=='pick')h+=`<div class="opt">${d.opts.map((o,i)=>`<button data-i="${i}" class="${d.opts.length==1?'go':''}" ${d.need[i]>S.cash?'disabled':''}><span>${o[0]}</span><small>${d.need[i]>S.cash?'现银不够':o[1]}</small></button>`).join('')}</div>`;
  else{const[a,b]=lim(d),no=b<a||b<5;if(no&&d.mode!='stake')h+=`<p class="tip">现银不够，这桩做不了。</p><div class="act"><button class="w go" id="no">让他走</button></div>`;
    else h+=`<div class="pr"><output id="out"></output><input type="range" id="rg" min="${a}" max="${b}" step="${b>=400?5:1}" value="${val}" aria-label="出价"></div><div class="act">${d.mode=='stake'?'':`<button id="no">${d.mode=='sell'?'不卖':d.mode=='bid'?'不投':'不要'}</button>`}<button class="go ${d.mode=='stake'?'w':''}" id="yes"></button></div>`}
  h+=`<div class="min">${ins}${hint}</div>${tip?`<p class="tip">${D[d.id].tip}</p>`:''}${ev?`<span class="news">${ev.off?'官府告示':'码头传闻'}：${ev.t}</span>`:''}`;el.innerHTML=h;
  const up=()=>{if(!$('rg'))return;$('out').innerHTML=`${num(val)} 两<small>${side2(d)}</small>`;$('yes').textContent=lbl(d)};up();
  if($('rg'))$('rg').oninput=e=>{val=+e.target.value;const[a,b]=lim(d);if(val>=b-2)val=b;if(val<=a+2)val=a;up()};
  if($('ask'))$('ask').onclick=()=>{tip=1;deal()};if($('ins'))$('ins').onclick=()=>{Trade.inspect(S,d);const[a,b]=lim(d);val=Math.max(a,Math.min(b,val));fin()};
  for(const b of el.querySelectorAll('[data-i]'))b.onclick=()=>{Trade.choose(S,d,+b.dataset.i);after()};
  if($('yes'))$('yes').onclick=()=>{if(d.mode=='bid')Trade.bid(S,d,val);else if(d.mode=='stake')Trade.stake(S,d,val);else if(!Trade.offer(S,d,val))return counter();after()};
  if($('no'))$('no').onclick=()=>{if(d.mode=='bid'){Trade.bid(S,d,0);return after()}if(!Trade.leave(S,d))return counter(1);after()}}
function counter(back){const d=S.d,c=num(d.C),b=d.mode=='buy';mood=back?3:d.rude?2:d.pat==1?3:0;talk=back?`（他追了出来）等等，${c} 两，真的到底了。`:(d.rude?rnd(b?['你是来逗我的吧？','这个价，我扔海里也不卖。']:['你怎么不去抢？','这个价够买你半间铺子了。']):rnd(b?['太低了。','再添点。','这样我要亏本。']:['贵了。','再让让。','这个数我回去没法交代。']))+(d.pat==1?`最后一句话，${c} 两。`:`${c} 两。`);reset();fin()}
function after(){const d=S.d,x=d.res;talk='';if(d.pay!=null){const b=d.mode=='buy',a=d.C0||d.A,f=Math.abs(d.pay-d.R)/Math.max(1,Math.abs(a-d.R));mood=(b?f>.6:f>.6)?4:1}else mood=d.mode=='buy'||d.mode=='sell'?2:x.g<-60?3:x.g>60?1:0;
  d.nw=!x.wait&&K[d.k]&&!S0.done.includes(d.k)?1:0;if(d.nw)S0.done.push(d.k);fin();scrollTo(0,0)}
function result(d){const x=d.res,k=K[d.k];$('deal').innerHTML=`<div class="res"><p class="who">${d.who}</p><h2>${x.h}</h2>${x.g?`<p class="g ${x.g<0?'bad':'ok'}">${x.g<0?'亏':'赚'} ${num(Math.abs(x.g))} 两${x.deal&&d.mode=='buy'?'（按现在能换的价）':''}</p>`:''}${x.t?`<p>${x.t}</p>`:''}${d.mode=='buy'||d.mode=='sell'?priceLine(d):''}${d.nw?`<div class="kn"><b>${k[0]}</b><p>${k[1]}</p></div>`:''}<button class="go" id="nx">${S.turn>=N&&!S.due.length?'收摊，算总账':'下一桩'}</button></div>`;
  $('nx').onclick=()=>{Trade.next(S);mood=S.d?.mood||0;talk='';sel=null;if(S.over){S0.games.push({c:S.cash,h:S.hard});if(S0.games.length>30)S0.games.shift()}else reset();fin();scrollTo(0,0)}}
/* ---------- 行情和存货 ---------- */
function spark(g){const p=W(S).px[g].slice(Math.max(0,S.day-20),S.day+1),b=G[g][1],lo=Math.min(b*.75,...p),hi=Math.max(b*1.25,...p),Y=v=>29-26*(v-lo)/(hi-lo),X=i=>2+i*78/(p.length-1);return`<svg viewBox="0 0 84 32" aria-hidden="true"><path d="M0 ${Y(b)}H84" stroke="var(--mu)" stroke-dasharray="3 3"/><path d="M${p.map((v,i)=>X(i).toFixed(1)+' '+Y(v).toFixed(1)).join('L')}" fill="none" stroke="var(--red)" stroke-width="2.500"/><circle cx="80" cy="${Y(p[p.length-1])}" r="3.500" fill="var(--red)"/></svg>`}
function side(){const el=$('side');if(!S||S.over){el.innerHTML='';return}const ev=W(S).ev.filter(e=>e.d<=S.day&&e.d>S.day-9).reverse().slice(0,3);
  const row=g=>{const p=P(S,g),s=S.stock[g],k=R((p/G[g][1]-1)*100);return`<button class="gr" data-g="${g}" aria-expanded="${sel==g}"><span>${G[g][0]}<small>平常 ${G[g][1]} 两</small></span>${spark(g)}<span><b>${p.toFixed(0)} 两</b><small class="${k>8?'bad':k<-8?'ok':''}">${k>=0?'贵':'便宜'} ${Math.abs(k)}%</small></span><span>${s?`<b>${s.q} 担</b><small>成本 ${num(s.c/s.q)}</small>`:'<small>没有货</small>'}</span></button>${sel==g?`<div class="trade"><b id="tl"></b><input type="range" id="tr" min="${-(s?.q||0)}" max="${mx(g)}" value="${tq}" aria-label="数量"><div class="act"><button class="go w" id="tg"></button></div></div>`:''}`};
  el.innerHTML=`<h2>行情和我的货</h2><p class="mu">点一行，可以直接去市上买卖。一次越多，价越差。</p>${GK.map(row).join('')}${S.items.map((i,j)=>`<div class="it"><span>${i.n}<small>花了 ${num(i.cost)} 两${i.ins?i.ins=='ok'?'，师傅说像真的':'，师傅说是假的':''}</small></span>${i.ship?'<small>还在修</small>':`<button data-it="${j}">拿去卖</button>`}</div>`).join('')}
  ${S.debt?`<div class="it"><span>欠钱庄 ${num(S.debt)} 两<small>每天涨千分之八</small></span><button id="rp" ${S.cash<1?'disabled':''}>还 ${num(Math.min(S.cash,Math.ceil(S.debt)))} 两</button></div>`:''}
  <h2>还没了结的事</h2><ul class="due">${due()||'<li class="mu">没有</li>'}</ul>${ev.length?`<h2>最近的消息</h2><ul class="due">${ev.map(e=>`<li>${e.off?'官府告示':'码头传闻'}：${e.t}</li>`).join('')}</ul><p class="mu">官府告示很少错，码头传闻常常是假的。</p>`:''}<h2>名声 ${R(S.rep)}</h2><p class="mu">满分 100，开局 50。名声好，别人肯多让一点价，也更愿意介绍生意。</p>`;
  for(const b of el.querySelectorAll('.gr'))b.onclick=()=>{const g=b.dataset.g;sel=sel==g?null:g;tq=S.stock[g]?-S.stock[g].q:0;side()};
  if(sel){const g=sel,up=()=>{const v=P(S,g)*Math.abs(tq);$('tl').textContent=tq<0?`卖 ${-tq} 担`:tq?`买 ${tq} 担`:s0(g)?'往左卖，往右买':'往右拖，买进';$('tg').textContent=tq<0?`卖出，得 ${num(Trade.val(S,g,-tq))} 两`:tq?`买进，付 ${num(v*Trade.buyF(v))} 两`:'不动';$('tg').disabled=!tq};up();$('tr').oninput=e=>{tq=+e.target.value;up()};$('tg').onclick=()=>{Trade.market(S,g,tq);sel=null;if(!S.d.res)clampVal();fin()}}
  for(const b of el.querySelectorAll('[data-it]'))b.onclick=()=>{const i=S.items[b.dataset.it],p=Trade.sellItem(S,+b.dataset.it);b.closest('.it').innerHTML='';S.log.push({w:'市上',h:`卖${i.n}`,g:0,k:'',id:'mkt'});note=`${i.n}卖了 ${num(p)} 两，${p>=i.cost?'赚':'亏'} ${num(Math.abs(p-i.cost))} 两。`;if(!S.d.res)clampVal();fin()};
  if(note){const p=document.createElement('p');p.className='tip';p.textContent=note;el.prepend(p);note=''}
  if($('rp'))$('rp').onclick=()=>{Trade.repay(S);if(!S.d.res)clampVal();fin()}}
let note='';const s0=g=>S.stock[g];
function clampVal(){const d=S.d;if(d.mode=='sell'&&(S.stock[d.g]?.q||0)<d.q){const h=S.stock[d.g]?.q||0;if(!h){Trade.leave(S,d);if(!d.res)Trade.leave(S,d);return}const f=h/d.q;for(const k of['R','A','C','V','C0','last'])if(d[k])d[k]=nice(d[k]*f);d.q=h}if(d.mode=='pick'&&d.g&&['credit','guar'].includes(d.id)&&(S.stock[d.g]?.q||0)<d.q){Trade.choose(S,d,2);return}if(d.mode=='pick'){if(d.id=='deliver'){const n=D.deliver.make(S,Math.random,d.x);Object.assign(d,n)}return}const[a,b]=lim(d);val=Math.max(a,Math.min(b,val))}
function mx(g){let q=0;while(q<80){const v=P(S,g)*(q+1);if(v*Trade.buyF(v)>S.cash)break;q++}return q}
function due(){const T={collect:'罗五的欠条',deliver:'给吴爷交货',landfall:'郑娘子的船回港',arb2:'小六跑船回来',exercise:'孙姐的定金到期',partner2:'阿福回来对账',ship2:'旧船还在修',ponzi2:'金先生那里的利钱'};return S.due.filter(e=>T[e.id]).map(e=>`<li>${T[e.id]}，<span class="mu">${e.day>S.day?`还有 ${e.day-S.day} 天`:'就这两天'}</span></li>`).join('')}
/* ---------- 开局、收摊、生意经 ---------- */
function begin(h){S=S0.cur=Trade.start(String(Date.now()%1e9)+Math.floor(Math.random()*1e4),h);book=0;mood=0;talk='';sel=null;reset();fin();scrollTo(0,0)}
function intro(){$('deal').innerHTML=`<h1>做买卖</h1><p style="margin-top:10px">海港边的一间商行，本钱一千两。每天有一个人上门，一共二十四桩。</p><ul class="cl"><li>拖一下出价，对方会还价，也会翻脸走人</li><li>话有真有假，货也有真有假。谈完才亮底牌</li><li>你怎么对人，过些天会有人找回来</li></ul><div class="act"><button class="go w" id="go">开张</button></div>`;$('go').onclick=()=>begin(0)}
function over(){const s=S,rf=S.ref=S.ref||Trade.ref(s.seed,s.hard).cash,c0=s.hist[0],mxv=Math.max(s.cash,rf,c0,1),L=s.log.filter(l=>l.g&&!l.wait).sort((a,b)=>b.g-a.g),li=a=>a.map(l=>`<div class="it"><span>${l.w}<small>${l.h}</small></span><b class="${l.g<0?'bad':'ok'}">${l.g<0?'−':'+'}${num(Math.abs(l.g))}</b></div>`).join('')||'<p class="mu">没有</p>',best=Math.max(...S0.games.filter(g=>g.h==s.hard).map(g=>g.c),s.cash);
  $('deal').innerHTML=`<h1>收摊了</h1><p class="big">${num(s.cash)} 两</p><p>${s.cash>rf*1.15?'你比稳当掌柜强出一大截，看人和看货都有一手。':s.cash>rf*.95?'和稳当掌柜差不多。想再往上，就看能不能认出谁在说谎。':s.cash>c0?'赚了，但不如稳当掌柜。看看下面，银子漏在哪里。':'这回亏了本。多半是一两桩大的，看看下面。'}</p><div class="cmp">${[['你',s.cash],['稳当掌柜',rf],['开局本钱',c0]].map(([n,v])=>`<div><span>${n}</span><i style="width:${Math.max(1,v/mxv*100)}%"></i><span>${num(v)}</span></div>`).join('')}</div><p class="mu">稳当掌柜遇到的是同样的人和行情，他不听故事，只按常理出价。${S0.games.length>1?`你的最好成绩是 ${num(best)} 两。`:''}</p><div class="act"><button class="go w" id="ag">再开一局</button><button class="w" id="hd">${s.hard?'换成平常年：本钱一千':'换成大风年：本钱六百，人更难缠'}</button></div>`;
  $('side').innerHTML=`<h2>最赚的几桩</h2>${li(L.filter(l=>l.g>0).slice(0,3))}<h2>最亏的几桩</h2>${li(L.filter(l=>l.g<0).reverse().slice(0,3))}${s.over.rows.length?`<h2>收摊时处理掉的货</h2>${s.over.rows.map(r=>`<div class="it"><span>${r[0]}<small>花了 ${num(r[2])} 两</small></span><b class="${r[1]<r[2]?'bad':'ok'}">卖得 ${num(r[1])}</b></div>`).join('')}`:''}`;$('ag').onclick=()=>begin(s.hard);$('hd').onclick=()=>begin(s.hard?0:1)}
function books(){const n=S0.done.length,t=Object.keys(K).length;$('scene').innerHTML='';$('deal').innerHTML=`<h1>生意经</h1><p style="margin:8px 0 14px">${n?`记下 ${n} 条，还有 ${t-n} 条要碰上了才会写进来。`:`一共 ${t} 条，碰上了才会写进来。`}</p>${S0.done.filter(k=>K[k]).map(k=>`<div class="k"><h3>${K[k][0]}</h3><p>${K[k][1]}</p><p class="mu">${K[k][2]}</p></div>`).join('')}<p class="mu" style="margin-top:18px">故事、价钱和成败的机会都是编的，只为了把道理讲清楚。现实里的例子也只是帮助理解，不是投资建议。</p>`;$('side').innerHTML=''}
function all(){hud();$('scene').hidden=!!book;if(book)return books();scene();if(!S)return intro(),$('side').innerHTML='';if(S.over)return over();deal();side()}
function fin(){S0.cur=S;save();all()}
if(S&&!S.over&&!S.d.res)reset();if(S&&S.over)mood=1;all();
let rw=innerWidth;addEventListener('resize',()=>{if(innerWidth!=rw){rw=innerWidth;if(S&&S.d?.res&&!book)deal()}});
}

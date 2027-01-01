/* 舞台（上面那张画）和六局的动手题。规则都在 sim.js，动物在 ani.js，擂台在 arena.js */
{
const {N,at,ico}=ANI,W=Kit.W,st=Kit.$('stage'),INK='#3a130c',RED='#d13a22',GOLD='#ffd23f';
let seed=Date.now()&0xffffff;const R0=()=>SIM.rng(seed++),pick=a=>a[Math.random()*a.length|0];
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const T=(x,y,s,o={})=>`<text x="${x}" y="${y}" text-anchor="${o.a||'middle'}" style="font-size:${o.z||16}px;font-weight:${o.w||700}" fill="${o.f||INK}">${s}</text>`;
/* 会飞的动物：先画在 from，再滑到 to */
const fly=(k,m,s,from,to)=>`<g class="fly" style="transform:translate(${from[0]}px,${from[1]}px)" data-to="${to[0]},${to[1]}"><g transform="scale(${s})">${ANI.head(k,m)}</g></g>`;
function scene(h,label){st.innerHTML=`<svg viewBox="0 0 400 300" role="img" aria-label="${label||'游戏画面'}">${h}</svg>`;const f=st.querySelectorAll('.fly');if(f.length){st.getBoundingClientRect();for(const g of f){if(g.dataset.tf){g.style.transform=g.dataset.tf;continue}const[x,y]=g.dataset.to.split(',');g.style.transform=`translate(${x}px,${y}px)`}}}
const table='<path d="M-600 700V330Q-40 226 200 226T1000 330V700z" fill="#b02c17"/><path d="M-600 700V342Q-40 238 200 238T1000 342V700z" fill="#d13a22"/>';
const flag=(x,y0,y1,s,c)=>{const w=[...s].reduce((a,c)=>a+(c>'⺀'?15.500:c==' '?4.500:9),14),l=x+w>396?x-w:x;return`<path d="M${x} ${y0}V${y1}" stroke="${c}" stroke-width="3"/><rect x="${l}" y="${y0-2}" width="${w}" height="24" rx="4" fill="${c}"/>`+T(l+w/2,y0+16,s,{f:'#fff',z:15})};
const say=(k,m,s)=>`<div class="talk">${ico(k,m)}<p>${s}</p></div>`;
const sl=(id,l,a,b,v,step=1)=>`<div class="sl"><label for="${id}">${l}</label><input type="range" id="${id}" min="${a}" max="${b}" step="${step}" value="${v}"><output id="${id}-o">${v}</output></div>`;
const val=(t,R)=>{const o=Kit.$(t.id+'-o');if(o)o.textContent=t.value;R.w.v=+t.value};
const go=(f,s,x='')=>`<button class="go" data-a="w" data-f="${f}" ${x}>${s}</button>`,bt=(f,s,x='')=>`<button data-a="w" data-f="${f}" ${x}>${s}</button>`;
const big=(s,c='')=>`<p class="calc ${c}">${s}</p>`;

/* ---------- 猜数字 ---------- */
const X=g=>22+g*3.56,AX=224;
function lineup(L,quiet){scene(table+L.map((x,i)=>{const n=L.length,a=n>1?i/(n-1):.5;return at(x.a,40+a*320,150-Math.sin(a*Math.PI)*62,.42)}).join('')+(quiet?'':T(200,275,'等你报数',{f:'#fff',z:18})),'一桌动物')}
function line(all,J){const s=all.map((x,i)=>({...x,i})).sort((a,b)=>a.g-b.g),lv=[];const pos=s.map(x=>{let l=0;while(lv[l]!=null&&X(x.g)-lv[l]<29)l++;lv[l]=X(x.g);return{x,l}}),H=Math.min(30,165/Math.max(1,lv.length));
 scene(`<path d="M${X(0)} ${AX}H${X(100)}" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`+[0,25,50,75,100].map(v=>`<path d="M${X(v)} ${AX}v8" stroke="${INK}" stroke-width="3"/>`+T(X(v),AX+26,v,{z:15,w:600})).join('')
 +flag(X(J.t),18,AX,`三分之二 ${J.t.toFixed(0)}`,'#0b6b48')+`<path d="M${X(J.avg)} ${AX+2}l-7 12h14z" fill="${RED}"/>`+T(SIM_cl(X(J.avg),50,350),AX+58,`平均 ${J.avg.toFixed(0)}`,{f:'#b02c17'})
 +pos.map(({x,l})=>fly(x.a,J.win[x.i]?'h':'n',x.a=='you'?.36:.29,[X(x.g),-30],[X(x.g),AX-18-l*H])).join(''),`数轴：平均 ${J.avg.toFixed(0)}，三分之二是 ${J.t.toFixed(0)}`)}
const SIM_cl=(x,a,b)=>Math.max(a,Math.min(b,x));
const wins=(all,J)=>all.filter((x,i)=>J.win[i]).map(x=>N[x.a]);
W.guess={enter(s,R){R.w={r:0,ref:50,v:50,log:[],rng:R0()};lineup([...SIM.GP.map(x=>({a:x[0]})),{a:'you'}])},
 html(s,R){const w=R.w;if(w.J){const me=w.J.win.at(-1),g=a=>w.all.find(x=>x.a==a).g;return`<p class="say ${me?'y':''}"><b>${me?'你赢了这一轮。':`${[...new Set(wins(w.all,w.J))].join('、')}赢了。`}</b>你报 ${w.log.at(-1).v}，三分之二是 ${w.J.t.toFixed(1)}。</p>${say('cow','n',w.r==1?`大家大概在 50 上下吧。我报 ${g('cow')}。`:`上回平均 ${w.old.toFixed(0)}，我就跟着报 ${g('cow')}。`)}${say('fox','n',w.r==1?`会有人报 50，聪明点的报 33，所以我报 ${g('fox')}。`:`它们会往下挪一层，那我多挪一层，报 ${g('fox')}。`)}${R.ok?'':go('nx',`第 ${w.r+1} 轮`)}`}
  return(w.r?`<p>第 ${w.r+1} 轮。上一轮平均 ${w.ref.toFixed(0)}，大家都看见了。</p>`:'')+sl('g-v','你报',0,100,w.v)+go('go','报出去')},
 input:(t,s,R)=>val(t,R),
 on:{go(d,s,R){const w=R.w;w.all=[...SIM.guess(w.ref,!w.r,w.rng),{a:'you',g:w.v}];w.J=SIM.judge(w.all);w.log.push({v:w.v,me:w.J.win.at(-1),avg:w.J.avg});w.r++;w.old=w.ref;w.ref=w.J.avg;line(w.all,w.J);
   if(w.r==3)Kit.ok(`三轮里你赢了 ${w.log.filter(x=>x.me).length} 轮。平均数一路往下掉：${w.log.map(x=>x.avg.toFixed(0)).join('、')}。`);else Kit.draw()},
  nx(d,s,R){R.w.J=null;R.w.v=Math.round(R.w.ref);lineup([...SIM.GP.map(x=>({a:x[0]})),{a:'you'}]);Kit.draw()}}};
const TB=[[8,0,'八只猴子，全是乱报的。'],[0,8,'八只猫头鹰，个个算到底，也都知道别人算到底。'],[4,4,'四只猴子，四只猫头鹰。猫头鹰看得见猴子也在桌上。']];
W.tables={enter(s,R){R.w={i:0,v:33,n:0};this.set(R)},set(R){const[n,m]=TB[R.w.i];R.w.L=SIM.table(n,m,R0());R.w.J=null;lineup([...R.w.L,{a:'you'}])},
 html(s,R){const w=R.w,[,,t]=TB[w.i];return`<div class="steps">${TB.map((_,i)=>`<i class="${i<w.i||R.ok?'d':i==w.i?'n':''}"></i>`).join('')}</div><p><b>第 ${w.i+1} 桌：</b>${t}</p>${w.J?`<p class="say ${w.hit?'y':'x'}">${w.hit?'<b>够准。</b>':'<b>差得有点远。</b>'}你报 ${w.v}，三分之二是 ${w.J.t.toFixed(1)}。${w.hit?['猴子平均 50，三分之二就是 33，一层就够。','只有这一桌，0 才是好答案。',`猫头鹰没报 0，报了 ${w.L.at(-1).g}。知道旁边有人乱来，聪明人也会跟着往上挪。`][w.i]:['想想八只猴子平均下来是多少。','它们会一层一层算到底。','猴子把平均数抬高了，猫头鹰也知道这一点。'][w.i]}</p>`:''}${R.ok?'':w.J?go(w.hit?'nx':'re',w.hit?'下一桌':'同样的人，再来一次'):sl('g-v','你报',0,100,w.v)+go('go','报出去')}`},
 input:(t,s,R)=>val(t,R),
 on:{go(d,s,R){const w=R.w,all=[...w.L,{a:'you',g:w.v}];w.J=SIM.judge(all);w.hit=Math.abs(w.v-w.J.t)<=4;line(all,w.J);if(w.hit&&w.i==2)Kit.ok('三桌三个答案：33、0、二十出头。聪明人报几，要看桌上坐着谁。');else Kit.draw()},
  nx(d,s,R){R.w.i++;W.tables.set(R);Kit.draw()},re(d,s,R){W.tables.set(R);Kit.draw()}}};

/* ---------- 拍卖一百块 ---------- */
function stacks(a,b,k,o={}){const top=Math.max(120,a,b),px=v=>v/top*172,B=262,col=(x,v,c)=>{let h='';for(let i=0;i<v/10;i++)h+=`<rect x="${x-34}" y="${B-px((i+1)*10)}" width="68" height="${px(10)-1.500}" rx="3" fill="${i%2?c:c+'d9'}"/>`;return h};
 const y=B-px(100);scene(`<path d="M-600 ${B}H1000V900H-600z" fill="#b02c17"/><path d="M20 ${y}H380" stroke="#0b6b48" stroke-width="3" stroke-dasharray="7 6"/><g transform="translate(200 ${y})"><rect x="-37" y="-19" width="74" height="38" rx="5" fill="#0b6b48"/><rect x="-32" y="-14" width="64" height="28" rx="3" fill="none" stroke="#ffffff88" stroke-width="2"/>${T(0,7,'100 块',{f:'#fff',z:17})}</g>`
 +col(90,a,'#6d7a88')+col(310,b,'#e0a800')+at(k,90,B-px(a)-24,.5,o.m||'n')+at('you',310,B-px(b)-24,.48)+T(90,B+27,`${N[k]} ${a}`,{f:'#fff',z:18})+T(310,B+27,`你 ${b}`,{f:'#fff',z:18}),`${N[k]}出到 ${a}，你出到 ${b}`)}
W.auc={enter(s,R){R.w={a:10,b:0,lim:130+10*(Math.random()*11|0)};stacks(10,0,'wolf')},
 html(s,R){const w=R.w;if(w.end)return w.end+(R.ok&&w.b<100?bt('re','再来一次'):'');const n=w.a+10;return say('wolf',w.a>=100?'a':'n',w.a<50?`才 ${w.a} 块，换 100 块，多合算。`:w.a<90?`我出 ${w.a}，赢了还赚 ${100-w.a}。你要让给我？`:w.a<=100?`${w.a}！现在停我就白丢 ${w.a}，哪能停。`:`${w.a}！反正赢了能拿回 100，总比白丢强。`)
  +`<div class="opt two">${bt('up',`加到 ${n} 块`)}${bt('out',w.b?`收手，付 ${w.b} 块`:'不玩了，走人')}</div>`},
 on:{up(d,s,R){const w=R.w;w.b=w.a+10;if(w.b>=w.lim){stacks(w.a,w.b,'wolf',{m:'s'});return fin(R,true)}w.a=w.b+10;stacks(w.a,w.b,'wolf',{m:w.a>90?'a':'n'});Kit.draw()},out(d,s,R){stacks(R.w.a,R.w.b,'wolf',{m:'h'});fin(R,false)},re(d,s,R){Kit.enter(R.i)}}};
function fin(R,win){const w=R.w,g=(win?100:0)-w.b,o=(win?0:100)-w.a,h=w.a+w.b-100;w.end=big(`你 ${g>0?'+'+g:g}　狼 ${o>0?'+'+o:o}`,g<0?'bad':'')+(h>0?say('monkey','h',`我是主持人。收进来 ${w.a+w.b}，送出去 100，净赚 ${h}。谢谢两位。`):'');
 Kit.ok(!w.b?'一口都没跟，一块没亏。这其实是对付狼最好的办法。想看看跟下去会怎样，可以再来一次。':win&&w.b<=100?'你捡到便宜了，这一回狼先松口。它的底线每次都不一样，再来一次未必。':win?`你赢了，花 ${w.b} 块买回 100 块。`:w.b<100?`你停在 ${w.b}。钱是白丢了，可再往上只会更贵。`:`两边都出过了 100，还在加。为 100 块，两个人一共掏了 ${w.a+w.b}。`)}
W.jump={enter(s,R){R.w={v:30};stacks(0,0,'fox')},html(s,R){const w=R.w;return(w.m||'')+(R.ok?'':sl('g-v','你开价',10,100,w.v,10)+go('go','喊出去'))},input:(t,s,R)=>val(t,R),
 on:{go(d,s,R){const w=R.w,b=w.v,g=90-b;if(g>0){stacks(b+10,b,'fox',{m:'h'});w.m=say('fox','h',`我出 ${b+10}，赢了赚 ${g}。来！`)+`<p>它进场了，又是一架停不下来的。你这 ${b} 块眼看要白丢。换个开价。</p>`;Kit.draw()}
  else if(b==100){stacks(0,100,'fox',{m:'s'});w.m=say('fox','s','不来了。')+'<p>吓是吓住了，可你花 100 买 100，白忙。再低一点行不行？</p>';Kit.draw()}
  else{stacks(0,90,'fox',{m:'s'});w.m=say('fox','s','跟到 100 也只是白忙，不来了。');Kit.ok('你赚 10 块，不多，可稳。开头一步就让对方看清“进来没好处”，仗就不用打了。碰上不算账只逞强的，这招会失灵。')}}}};

/* ---------- 修路 ---------- */
const PT={S:[34,160],A:[200,62],B:[200,258],E:[366,160]};
function city(z,o={}){const r=SIM.road(z),half=(SIM_N-z)/2,q=(a,b,n,c)=>{const[x1,y1]=PT[a],[x2,y2]=PT[b],w=5+n/190;return`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#8a4a3c" stroke-width="${w+7}" stroke-linecap="round"/><path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`+(still||!n?'':[0,1,2].slice(0,1+(n>1200)+(n>2500)).map(i=>`<circle r="4" fill="#fff"><animateMotion dur="${c=='#ffc7a8'?3.4:1.6+n/900}s" begin="${-i*1.1}s" repeatCount="indefinite" path="M${x1} ${y1}L${x2} ${y2}"/></circle>`).join(''))};
 const heat=n=>n>3200?'#c2210c':n>2400?'#e8622a':'#f0a03c',m=x=>x.toFixed(x%1?1:0),lab=(x,y,s,f='#fff')=>`<rect x="${x-s.length*7.500-5}" y="${y-16}" width="${s.length*15+10}" height="23" rx="6" fill="#fff6ec"/>`+T(x,y+1,s,{z:15});
 scene(q('S','A',r.a,heat(r.a))+q('A','E',half,'#ffc7a8')+q('S','B',half,'#ffc7a8')+q('B','E',r.a,heat(r.a))+(o.link?q('A','B',z,z?'#ffd23f':'#d9b7a4'):o.plan?`<path d="M200 74V246" stroke="#8a4a3c" stroke-width="4" stroke-dasharray="6 8"/>`:'')
 +lab(98,92,`窄 ${m(r.a/100)} 分`)+lab(306,92,'宽 45 分')+lab(98,240,'宽 45 分')+lab(306,240,`窄 ${m(r.a/100)} 分`)+(o.link?lab(200,164,'近道 0 分'):'')
 +['S','E'].map(k=>`<circle cx="${PT[k][0]}" cy="${PT[k][1]}" r="17" fill="${INK}"/>`+T(PT[k][0],PT[k][1]+6,k=='S'?'家':'城',{f:'#fff',z:15})).join('')+['A','B'].map(k=>`<circle cx="${PT[k][0]}" cy="${PT[k][1]}" r="8" fill="${INK}"/>`).join('')
 +(o.me?at('you',...o.me,.36):'')+T(200,26,o.t||`平均 ${m(+r.avg.toFixed(1))} 分钟`,{z:20}),o.t||`平均 ${r.avg.toFixed(1)} 分钟`)}
const SIM_N=4000;let clock;
W.build={enter(s,R){clearInterval(clock);R.w={};city(0,{plan:1,t:'现在人人 65 分钟'})},html(s,R){const w=R.w;return w.day==null?`<div class="opt two">${bt('y','修')}${bt('n','不修')}</div>${w.no?say('bear','a','隔壁城都有近道，就我们没有！市长不管事！'):''}`:`<div aria-live="off">${big(`通车第 ${w.day} 天`)}<p>走近道的有 ${Math.round(w.z)} 辆。${w.day<4?'头几个发现近道的人，快得很。':w.day<9?'大家都听说了，纷纷改走近道。':'所有人都走近道了。'}</p></div>`},
 on:{n(d,s,R){R.w.no=1;Kit.draw()},y(d,s,R){const w=R.w;w.day=0;w.z=0;const tick=()=>{w.day++;w.z=w.day>=10?4000:Math.min(4000,4000*Math.pow(w.day/10,1.4));city(w.z,{link:1});if(w.day>=10){clearInterval(clock);Kit.ok('多了一条路，每个人反而慢了 15 分钟：从 65 变成 80。没有人开错，也没有多一辆车。')}else Kit.draw()};tick();clearInterval(clock);clock=setInterval(()=>{if(Kit.R.w!==w)return clearInterval(clock);tick()},still?120:650)}}};
const RT=[['上路：先窄后宽','40 + 45 = 85 分钟，比大家慢 5 分钟。',[290,112]],['下路：先宽后窄','45 + 40 = 85 分钟，比大家慢 5 分钟。',[110,208]],['近道：窄、近道、窄','40 + 0 + 40 = 80 分钟。堵，可已经是最快的了。',[222,130]]];
W.drive={enter(s,R){R.w={t:[]};city(4000,{link:1})},html(s,R){const w=R.w;return`<div class="opt">${RT.map((x,i)=>bt('p',`${x[0]}${w.t.includes(i)?`<br><span class="sm">${x[1]}</span>`:''}`,`data-i="${i}" aria-pressed="${w.l==i}"`)).join('')}</div>`},
 on:{p(d,s,R){const w=R.w,i=+d.i;w.l=i;if(!w.t.includes(i))w.t.push(i);city(4000,{link:1,me:RT[i][2],t:i==2?'你走近道：80 分钟':'你换了路：85 分钟'});if(w.t.length>1&&!R.ok)Kit.ok(w.t.includes(2)&&w.t.length<3?'别的路要 85 分钟，近道是 80。你也会留在近道上，所有人都这么想。':'换到哪条都更慢，所以没人单独改。大家就这么一起堵着。');else Kit.draw()}}};
W.toll={enter(s,R){R.w={v:0,b:80};city(4000,{link:1,t:'不收费：平均 80 分钟'})},html(s,R){const w=R.w,r=SIM.toll(w.v);return sl('g-v','过路费',0,30,w.v)+`<div id="tl">${this.info(w.v)}</div>`+(R.ok?'':go('go','就收这么多'))},
 info(v){const r=SIM.toll(v);return big(`平均 ${r.avg.toFixed(1)} 分钟`)+`<p>走近道 ${r.z.toFixed(0)} 辆，其余 ${(4000-r.z).toFixed(0)} 辆走上下两条路。</p>`},
 input(t,s,R){val(t,R);const r=SIM.toll(R.w.v);Kit.$('tl').innerHTML=this.info(R.w.v);city(r.z,{link:1})},
 on:{go(d,s,R){const r=SIM.toll(R.w.v);if(r.avg<65)Kit.ok(`平均 ${r.avg.toFixed(1)} 分钟，比没修路时的 65 还快一点。近道留给少数人用才有用，价钱帮你挑出了合适的人数。`);else Kit.no(r.z?(r.avg==65?'刚好 65，和没修一样。再多收一点点。':'近道上还是太挤，再多收一点。'):'太贵了，近道空着，和没修路一样是 65。')}}};

/* ---------- 分钱 ---------- */
function split(k,me,it,o={}){const w=340,x=30,m=me/(o.tot||100)*w,n=it/(o.tot||100)*w,y=214;scene(`<path d="M-600 188H1000V900H-600z" fill="#b02c17"/>`+at('you',92,112,.95)+at(k,300,112,1.3,o.m||'n')
 +(o.flip?`<g transform="rotate(-13 200 230)"><rect x="${x}" y="${y}" width="${w}" height="34" rx="6" fill="#7c1f10"/></g>`+Array.from({length:14},(_,i)=>`<circle cx="${40+i*25}" cy="${184-(i*37%46)}" r="7" fill="${GOLD}" stroke="#a87400" stroke-width="2"/>`).join('')+T(200,284,'掀桌了，两个人都是 0',{f:'#fff',z:18})
 :`<rect x="${x}" y="${y}" width="${w}" height="34" rx="6" fill="#7c1f10"/><rect x="${x}" y="${y}" width="${Math.max(0,m)}" height="34" rx="6" fill="${GOLD}"/><rect x="${x+w-n}" y="${y}" width="${n}" height="34" rx="6" fill="#fff6ec"/>`+(m>46?T(x+m/2,y+24,me,{z:19}):'')+(n>40?T(x+w-n/2,y+24,it,{z:19}):'')+T(x,y+60,`你 ${me}`,{a:'start',f:'#fff',z:18})+T(x+w,y+60,`${N[k]} ${it}`,{a:'end',f:'#fff',z:18}))
 +(o.lim!=null?flag(x+w-o.lim/100*w,170,y+36,`底线 ${o.lim}`,'#0b6b48'):''),`你 ${me}，${N[k]} ${it}`)}
const UP=[['dog',30,'差不多公平就行。'],['bear',45,'敢看不起我，你试试。'],['owl',1,'一块钱也是钱。']],UM=UP.reduce((a,x)=>a+100-x[1],0);
W.ulti={enter(s,R){R.w={i:0,v:50,sum:0,no:0};split(UP[0][0],50,50)},
 html(s,R){const w=R.w,[k,l,t]=UP[w.i];return`<div class="row sp"><b>第 ${w.i+1} 位，共 3 位</b><span>你已经拿到 ${w.sum}</span></div>`+(w.r!=null?`<p class="say ${w.r?'y':'x'}">${w.r?`${N[k]}点头了。它的底线是 ${l}，你多给了 ${w.v-l}。`:`${N[k]}掀桌了。它的底线是 ${l}，你差了 ${l-w.v}。`}</p>`+(R.ok?'':go('nx','下一位')):say(k,'n',t)+sl('g-v','给它',0,100,w.v)+go('go','就这么分'))},
 input(t,s,R){val(t,R);split(UP[R.w.i][0],100-R.w.v,R.w.v)},
 on:{go(d,s,R){const w=R.w,[k,l]=UP[w.i];w.r=w.v>=l;if(w.r)w.sum+=100-w.v;else w.no++;split(k,100-w.v,w.v,w.r?{m:'h',lim:l}:{m:'a',flip:1});if(w.i==2)Kit.ok(`三位一共拿到 ${w.sum}。每次都对半分是 150，摸准三条底线最多 ${UM}。${w.no?`被掀了 ${w.no} 次桌。`:'一次桌都没被掀。'}猫头鹰一块钱就肯，熊差一点都不行。`);else Kit.draw()},
  nx(d,s,R){const w=R.w;w.i++;w.r=null;w.v=50;split(UP[w.i][0],50,50);Kit.draw()}}};
const RP=[['dog',35,'我 65，你 35，行吧？'],['fox',15,'我 85，你 15。总比没有强。'],['rat',1,'我 99，你 1。一块钱也是钱嘛。']];
W.resp={enter(s,R){R.w={i:0,sum:0,no:0,log:[]};split('dog',35,65)},html(s,R){const w=R.w,x=RP[w.i];return R.ok?'':say(x[0],w.i?'h':'n',x[2])+`<div class="opt two">${bt('y',`点头，拿 ${x[1]}`)}${bt('n','掀桌，都没有')}</div>`+(w.log.length?`<p class="mut">前面：${w.log.join('，')}</p>`:'')},
 on:{y(d,s,R){step2(R,1)},n(d,s,R){step2(R,0)}}};
function step2(R,y){const w=R.w,x=RP[w.i];if(y)w.sum+=x[1];else w.no+=x[1];w.log.push(`${N[x[0]]}${y?'拿到 '+x[1]:'掀了桌'}`);w.i++;if(w.i==3){w.i=2;split(x[0],x[1],100-x[1],y?{m:'h'}:{flip:1,m:'s'});return Kit.ok(w.no?`你拿到 ${w.sum}，掀桌少拿了 ${w.no}。这 ${w.no} 块买了一口气，也让下一个人不敢分得太难看。`:`三次都点头，拿到 ${w.sum}。算账算得最清楚，可大家也会知道，分你一块你就肯。`)}split(RP[w.i][0],RP[w.i][1],100-RP[w.i][1]);Kit.draw()}
W.dict={enter(s,R){R.w={v:50};split('rabbit',50,50)},html(s,R){return R.ok?'':sl('g-v','给它',0,100,R.w.v)+go('go','就这么分')},input(t,s,R){val(t,R);split('rabbit',100-R.w.v,R.w.v)},
 on:{go(d,s,R){const v=R.w.v;split('rabbit',100-v,v,{m:v>=30?'h':v?'n':'s'});Kit.ok(`你给了 ${v}。${v?'按“只看自己的钱”来算，一分都不用给。':'这正是“只看自己的钱”算出来的答案。'}一份 2011 年的汇总里，一百多个这类实验平均给出去 28% 左右。上一局多给的钱，有一部分是怕掀桌，有一部分是真觉得该给。`)}}};
W.melt={enter(s,R){R.w={v:50,h:0};split('owl',50,50)},html(s,R){const w=R.w;return(w.m||'')+(R.ok?'':w.st==2?`<div class="opt two">${bt('y2','点头，拿 30')}${bt('n2','不干，再化一次')}</div>`:sl('g-v','给它',0,100,w.v,5)+go('go','这么分行不行'))},input(t,s,R){val(t,R);split('owl',100-R.w.v,R.w.v)},
 on:{go(d,s,R){const w=R.w,v=w.v;if(v<30){w.st=2;split('owl',30,30,{m:'a'});w.m=say('owl','a',`才 ${v}？拖到下一轮我能拿 30，不答应。现在剩 60，你 30，我 30。`);return Kit.draw()}split('owl',100-v,v,{m:'h'});if(v==30)return w.m=say('owl','h','30。拖下去我也是 30，成交。'),Kit.ok('你留了 70，不能再多了。最后一轮你能拿 30，所以第二轮它得给你 30，自己剩 30；那么头一轮给它 30，它就没理由拖。');w.m=say('owl','h',`${v}，成交。`)+`<p>它答应了，你留 ${100-v}。可它其实肯拿更少，再试试少给一点。</p>`;Kit.draw()},
  y2(d,s,R){R.w.st=0;R.w.m='<p>你拿到 30，比头一轮就谈成差远了。重来，头一口给多少它才不拖？</p>';split('owl',50,50);R.w.v=50;Kit.draw()},n2(d,s,R){R.w.st=0;R.w.m='<p>钱化到 30，由你提，你全拿，它拿 0 也点头。你还是 30，它什么都没有。所以第二轮它给 30 刚刚好。重来，头一口给多少？</p>';split('owl',50,50);R.w.v=50;Kit.draw()}}};

/* ---------- 罐子 ---------- */
const JX=v=>20+(SIM_cl(v,20,180)-20)*2.25,JW=['you','cow','fox','rabbit','bear','cat','owl'];
const pot=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-44-40H44V-30Q60-20 60 10V50Q60 64 44 64H-44Q-60 64-60 50V10Q-60-20-44-30z" fill="#ffffffb0" stroke="${INK}" stroke-width="4"/>${Array.from({length:26},(_,i)=>`<circle cx="${-44+(i*31%89)}" cy="${52-(i*17%62)}" r="9" fill="${i%3?GOLD:'#e0a800'}" stroke="#a87400" stroke-width="2"/>`).join('')}<rect x="-50" y="-54" width="100" height="16" rx="4" fill="${RED}"/></g>`;
W.jar={enter(s,R){R.w={i:0,sum:0,won:0,w3:0};this.set(R)},set(R){const r=R0(),j=SIM.jar(7,r);Object.assign(R.w,{...j,v:j.e[0],r,done:0});scene(pot(200,130,1.25)+T(200,266,`你瞄了一眼，猜是 ${j.e[0]} 块`,{z:20}),`一罐硬币，你猜是 ${j.e[0]} 块`)},
 html(s,R){const w=R.w;return`<div class="row sp"><b>第 ${w.i+1} 罐，共 3 罐</b><span>你的盈亏 ${w.sum>0?'+':''}${w.sum}</span></div>`+(w.done?`<p class="say ${w.g>=0?'y':'x'}">${w.t}</p>`+(R.ok?'':go('nx','下一罐')):`<p>你猜是 <b>${w.e[0]}</b> 块，真的在 ${w.e[0]-30} 到 ${w.e[0]+30} 之间。</p>`+sl('g-v','你出价',20,180,w.v)+go('go','封好递上去'))},
 input:(t,s,R)=>val(t,R),
 on:{go(d,s,R){const w=R.w,b=w.e.map((x,i)=>i?x-Math.floor(w.r()*7):w.v);let k=0;b.forEach((x,i)=>{if(x>b[k])k=i});w.g=w.V-b[k];w.done=1;if(!k){w.sum+=w.g;w.won++}if(w.g<0)w.w3++;w.t=`${k?N[JW[k]]+'出':'你出'} ${b[k]} 拿到罐子，里面是 ${w.V} 块，${w.g<0?'亏 '+-w.g:'赚 '+w.g}。`;
  scene(`<path d="M${JX(w.V)} 34V286" stroke="#0b6b48" stroke-width="4"/>`+flag(JX(w.V),10,34,`真的 ${w.V}`,'#0b6b48')+w.e.map((x,i)=>{const y=58+i*34;return`<path d="M14 ${y}H386" stroke="#e8b490" stroke-width="2"/>`+(i==k?`<circle cx="${JX(x)}" cy="${y}" r="20" fill="${GOLD}" stroke="${RED}" stroke-width="4"/>`:'')+fly(JW[i],i==k?(w.g<0?'s':'h'):'n',i?.27:.32,[200,-30],[JX(x),y])}).join(''),'每个人猜的数，和罐子里真有的钱');
  if(w.i==2)Kit.ok(`三罐里有 ${w.w3} 罐，拿到的人亏了钱。看图：大家猜的数散在真数两边，拿走罐子的总是右边那个。`);else Kit.draw()},nx(d,s,R){R.w.i++;W.jar.set(R);Kit.draw()}}};
function curve(P,o){const mx=Math.max(300,...P.map(p=>Math.abs(p[1]))),Y=v=>128-v/mx*98,x=d=>46+d*8.3;scene(`<path d="M40 128H390" stroke="${INK}" stroke-width="3"/>`+T(14,60,'赚',{a:'start',f:'#0b6b48',z:18})+T(14,206,'亏',{a:'start',f:'#b02c17',z:18})+[0,10,20,30,40].map(d=>T(x(d),262,d,{z:15,w:600})).join('')+T(218,287,'每次比自己猜的低多少',{z:15,w:600})+P.map((p,i)=>`<path d="M${x(p[0])} 128V${Y(p[1])}" stroke="${p[1]<0?RED:'#0b6b48'}" stroke-width="11" ${i<P.length-1?'opacity=".55"':''}/>`+(i==P.length-1?T(SIM_cl(x(p[0]),60,350),p[1]<0?Y(p[1])+20:Y(p[1])-8,(p[1]>0?'+':'')+p[1],{z:18}):'')).join('')+(P.length?'':T(218,100,`连开 200 罐，对面六位${o<10?'新手':'老手'}`,{z:18})),'试过的规矩各赚亏多少')}
W.many={enter(s,R){R.w={v:0,p:[]};curve([],s.w.o)},html(s,R){const w=R.w,m=w.m;return(m?`<p>200 罐里你拿到 ${m.win} 罐${m.win?`，其中 ${m.lose} 罐亏`:''}。</p>`:'')+sl('g-v','每次低',0,40,w.v)+go('go','连开 200 罐')},input:(t,s,R)=>val(t,R),
 on:{go(d,s,R){const w=R.w,m=w.m=SIM.many(w.v,s.w.o);w.p=w.p.filter(p=>p[0]!=w.v);w.p.push([w.v,m.sum]);curve(w.p,s.w.o);const novice=s.w.o<10;if(R.ok)return Kit.draw();
  if(novice?m.sum>=0:m.sum>0)Kit.ok(novice?`不亏了，代价是一罐也${m.win?'难':''}拿不到。对面都是新手，出价太高，拿到的平均亏 ${(-m.all).toFixed(0)} 块。跟一群不懂的人抢，最好的办法常常是让给他们。`:`净赚 ${m.sum}。大家都懂赢家诅咒，价钱就回到合理的地方，拿到的人才有得赚。可以再换几个数，看哪里最赚。`);
  else Kit.no(m.win?`亏了 ${-m.sum}。拿到的多半是自己猜高的那几罐，再低一点。`:'一罐都没拿到，不赚不亏。这回要赚到钱，别压得太低。')}}};

/* ---------- 两个口袋 ---------- */
const bag=(x,y,v,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">${v==null||v=='?'||v=='!'?`<path d="M-22-18Q0-6 22-18 34 12 26 30-26 30-26 30-34 12-22-18z" fill="#a8754a"/><path d="M6-12Q24-20 22-18 34 12 26 30H8Q18 8 6-12z" fill="#8a5a34"/><path d="M-16-16l-6-14 12 6 10-8 10 8 12-6-6 14z" fill="#8a5a34"/>${v=='!'?`<path d="M-27 4H27V12H-27z" fill="${GOLD}"/><circle cy="8" r="9" fill="${RED}"/>`:T(0,18,'?',{f:'#fff',z:22})}`:`<path d="M-24-12Q0-20 24-12 34 12 26 30H-26Q-34 12-24-12z" fill="#a8754a"/><ellipse cy="-12" rx="24" ry="8" fill="#5a341c"/>${v?`<path d="M-14-14l6-16H8l6 16-14 12z" fill="${GOLD}"/><path d="M0-2L-5-14H5zM-14-14H14" fill="#e0a800" stroke="#a87400" stroke-width="1.500"/>`:T(0,18,'空',{f:'#fff',z:20})}`}</g>`;
function swap(k,a,b,o={}){const L=o.log||[];scene(`<path d="M-600 196H1000V900H-600z" fill="#b02c17"/><path d="M194 20H206V196H194z" fill="#8a4a3c"/>`+at('you',82,78,.9)+(k?at(k,318,82,1.05,o.m||'n'):`<g transform="translate(318 82)"><circle r="42" fill="#3a130c"/>${T(0,17,'?',{f:'#fff',z:46})}</g>`)+bag(82,162,a)+bag(318,162,b)
 +L.map((x,i)=>bag(48+i*61,226,x[0],.42)+bag(48+i*61,258,x[1],.42)).join('')+(L.length?'':a==null||a=='?'?T(200,242,o.t||'同时递过去，拿到才能打开',{f:'#fff',z:18}):T(82,232,`你 ${SIM.PAY(a,b)} 分`,{f:'#fff',z:20})+T(318,232,`${k?N[k]:'它'} ${SIM.PAY(b,a)} 分`,{f:'#fff',z:20}))+(L.length?T(14,232,'你',{a:'start',f:'#fff',z:14})+T(14,264,o.ta||'它',{a:'start',f:'#fff',z:14}):''),'两个人隔着墙换口袋')}
W.once={enter(s,R){R.w={};swap('wolf','?','?')},html(s,R){return R.ok?'':`<p>都交货，各 3 分。都是空袋，各 1 分。一个交货一个空袋，骗人的 5 分，被骗的 0 分。</p><div class="opt two">${bt('p','交货','data-i="1"')}${bt('p','塞空袋','data-i="0"')}</div>`},
 on:{p(d,s,R){const v=+d.i;swap('wolf',v,0,{m:v?'h':'n'});Kit.ok(v?'你拿到一个空袋，0 分，狼 5 分。':'两边都是空袋，各 1 分。要是都交货，本来各有 3 分。')}}};
const MK=[['parrot',['parrot','cow','wolf','elephant']],['dog',['dog','parrot','elephant','cow']],['owl',['owl','parrot','cow','elephant']]],MD={parrot:'你上回怎样，它这回怎样',cow:'怎么都交货',wolf:'怎么都塞空袋',elephant:'骗过它一次，它再也不交货',dog:'连着骗它两次才还手',owl:'拿到分高就照旧，吃亏了就换'};
W.mask={enter(s,R){R.w={i:0,a:[],o:[],s:0,right:0,k:[...MK].map(x=>[x[0],[...x[1]].sort(()=>Math.random()-.5)]).sort(()=>Math.random()-.5)};swap(null,'?','?')},
 html(s,R){const w=R.w,[k,op]=w.k[w.i],n=w.a.length;const H=`<div class="row sp"><b>第 ${w.i+1} 位，共 3 位</b><span>第 ${Math.min(6,n+(n<6))} 回，你 ${w.s} 分</span></div>`;if(R.ok)return H;
  if(w.g!=null)return H+`<p class="say ${w.g==k?'y':'x'}">${w.g==k?'猜对了，':'不是，'}它是<b>${N[k]}</b>：${MD[k]}。${w.a.includes(0)?`这六回最多能拿 ${SIM.best(k).b} 分。`:'你一次都没骗过它，所以它和老牛看上去一模一样。'}</p>`+go('nx','下一位');
  if(n==6)return H+`<h3>它是谁？</h3><div class="opt">${op.map(a=>`<button data-a="w" data-f="g" data-i="${a}" class="who">${ico(a,'n',38)}<span><b>${N[a]}</b>　${MD[a]}</span></button>`).join('')}</div>`;
  return H+(n?`<p>上一回：你${w.a.at(-1)?'交货':'塞空袋'}，它${w.o.at(-1)?'交货':'塞空袋'}，你得 ${SIM.PAY(w.a.at(-1),w.o.at(-1))} 分。</p>`:'')+`<div class="opt two">${bt('p','交货','data-i="1"')}${bt('p','塞空袋','data-i="0"')}</div>`},
 on:{p(d,s,R){const w=R.w,k=w.k[w.i][0],y=SIM.ST[k](w.o,w.a,()=>.99,w.a.length,6),v=+d.i;w.a.push(v);w.o.push(y);w.s+=SIM.PAY(v,y);swap(null,v,y,{log:w.a.map((x,i)=>[x,w.o[i]])});Kit.draw()},
  g(d,s,R){const w=R.w,k=w.k[w.i][0];w.g=d.i;if(d.i==k)w.right++;swap(k,w.a[5],w.o[5],{m:d.i==k?'s':'h',log:w.a.map((x,i)=>[x,w.o[i]])});if(w.i==2)Kit.ok(`${d.i==k?'猜对了':'它其实是'+N[k]}：${MD[k]}。三位里认出 ${w.right} 位。${w.right==3?'会试探，眼力也好。':'试探要花代价，可不试就不知道对面是谁。'}`);else Kit.draw()},
  nx(d,s,R){const w=R.w;w.i++;w.a=[];w.o=[];w.s=0;w.g=null;swap(null,'?','?');Kit.draw()}}};
const matrix=()=>`<div class="mx"><span></span><b>${ico('wolf','n',34)}交货</b><b>${ico('wolf','a',34)}空袋</b><b>${ico('you','n',30)}交货</b><i>你 3<br>狼 3</i><i>你 0<br>狼 5</i><b>${ico('you','n',30)}空袋</b><i class="hi">你 5<br>狼 0</i><i class="hi">你 1<br>狼 1</i></div>`;
self.GAMEAPP={matrix,swap,sl,scene,at,T,table,ico,say};

/* 只有文字的步骤，舞台上放对应的场面 */
const CAST=[()=>lineup([...SIM.GP.map(x=>({a:x[0]})),{a:'you'}],1),()=>stacks(90,80,'wolf',{m:'a'}),()=>city(4000,{link:1}),()=>split('owl',30,30),()=>scene(pot(200,140,1.35)),()=>swap('wolf','?','?')];
const vtips=()=>`<h2>速查</h2><div class="grid">${TIPS.map(t=>`<div><h3>${t[0]}</h3><p>${t[1]}</p><p class="mut sm">在这里碰到过：${t[2]}</p></div>`).join('')}</div><p class="mut sm">数字和人物都是编的，规则照着经典的博弈来。真人实验的数出自娜格尔 1995 年的猜数字实验、恩格尔 2011 年的独裁者博弈汇总，以及阿克塞尔罗德 1980 年的策略比赛。</p>`;
Kit.boot({key:'game-coach-1',les:LES,lv:['一局','细讲'],tabs:[['duel','两局'],['les','小局'],['arena','擂台'],['tips','速查']],state:{x:{},tab:'duel'},widget:()=>'',on:{...ARENA.on,...DUEL.on},full:['tips','arena'],view:{duel:DUEL.view,arena:ARENA.view,tips:vtips},last:'<button data-a="tab" data-v="arena">上擂台</button>',
 enter(s){clearInterval(clock);if(!s.w)CAST[LES[Kit.S.les].c]?.()},leave(){scene(table+['cow','fox','you','owl','rabbit'].map((k,i)=>at(k,60+i*70,k=='you'?120:145,k=='you'?.8:.62,'h')).join('')+T(200,278,'这一局玩完了',{f:'#fff',z:20}))},ready(S){if(!S.x.v2){S.x.v2=1;S.tab='duel'}DUEL.ready(S)},tab(t){clearInterval(clock);ARENA.tab(t);DUEL.tab(t)},after:t=>ARENA.after(t)});
}

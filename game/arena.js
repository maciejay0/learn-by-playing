/* 擂台：配一套脾气，和十二种动物循环赛，再一代代传下去 */
const ARENA=(()=>{
const {N,ico}=ANI,S=()=>Kit.S.x,DEF={f:1,c:1,d:0,e:1},DS={cow:'怎么都交货',wolf:'怎么都塞空袋',parrot:'你上回怎样，它这回怎样',elephant:'被骗一次，永远不交货',dog:'连着被骗两次才还手',owl:'得分高就照旧，吃亏就换一样',fox:'先骗一次试试，不还手就一直骗',cat:'以牙还牙，可每十回偷骗一回',bear:'看总账，被骗的多过守信的才翻脸',rat:'以牙还牙，最后十回一直骗',rabbit:'先防着，头一回不交货，之后以牙还牙',monkey:'扔硬币决定'};
const Q=[['头一回',[['交货',1],['塞空袋',0]],'f'],['它上回交了货，这回我',[['照样交货',0],['偶尔骗一次',1],['骗它',2]],'c'],['它上回骗了我，这回我',[['马上还手',0],['连着两次才还手',1],['还手，三成机会算了',2],['从此不再交货',3],['照样交货',4]],'d'],['最后十回',[['照旧',0],['一直骗',1]],'e']];
const TN={mix:['什么人都有','十二种脾气各占一份。'],bad:['狼窝','一半以上是狼。'],fog:['大雾天','每二十回会有一回看走眼：想交货，递出去却成了空袋，或者反过来。']};
const GOAL=[['循环赛进前三','“什么人都有”那座镇子',r=>r.t=='mix'&&r.rk<=3],['传到第 80 代，占到 15% 以上','“什么人都有”那座镇子',r=>r.t=='mix'&&r.fin>=.15],['在狼窝里活到第 80 代','狼窝',r=>r.t=='bad'&&r.fin>0],['大雾天里，数你最多','大雾天。上一套好办法在这里可能不灵',r=>r.t=='fog'&&r.top]];
let res=null,g=80,tm;
const cfg=()=>S().p||(S().p={...DEF}),tw=()=>S().t||'mix';
function run(){const p=cfg(),t=tw(),{L,H}=SIM.town(p,t),z=H.at(-1),mx=Math.max(...z);res={t,L,H,rk:L.rank.indexOf(0)+1,fin:z[0],top:z[0]>0&&z[0]>=mx-1e-6};const o=S().q||[];res.nw=GOAL.map((q,i)=>i).filter(i=>q2(i)&&!o.includes(i));S().q=[...o,...res.nw];
 res.ev=[];const n=L.k.length;for(let j=0;j<n;j++){const d=H.findIndex(s=>!s[j]);if(d>0)res.ev.push([d,j])}res.ev.sort((a,b)=>a[0]-b[0]);const w=L.k.indexOf('wolf');res.wolf=H.reduce((b,s,i)=>s[w]>H[b][w]?i:b,0)}
const q2=i=>GOAL[i][2](res);
function rows(){const s=res.H[g],o=s.map((v,i)=>i).sort((a,b)=>s[b]-s[a]||res.L.sc[b]-res.L.sc[a]);const m=Math.max(...s);return o.map(i=>`<div class="pop ${i?'':'me'} ${s[i]?'':'out'}">${ico(res.L.k[i],s[i]?(s[i]==m?'h':'n'):'s',32)}<span>${N[res.L.k[i]]}</span><i><b style="width:${(s[i]/m*100).toFixed(1)}%"></b></i><em>${s[i]?(s[i]*100).toFixed(s[i]<.1?1:0)+'%':'没了'}</em></div>`).join('')}
function paint(){const r=Kit.$('pops');if(!r)return;r.innerHTML=rows();Kit.$('gen').value=g;Kit.$('gn').textContent=g?`第 ${g} 代`:'刚开始'}
function play(){clearInterval(tm);if(matchMedia('(prefers-reduced-motion:reduce)').matches){g=80;return paint()}g=0;paint();tm=setInterval(()=>{if(++g>=80||!Kit.$('pops')){g=Math.min(g,80);clearInterval(tm)}paint()},90)}
function story(){const L=res.L,nm=i=>N[L.k[i]],by={};for(const[d,j]of res.ev)(by[d]||(by[d]=[])).push(nm(j));const w=L.k.indexOf('wolf'),pk=res.wolf;return`<ul class="ev">${pk>1?`<li>第 ${pk} 代，狼最多，占 ${(res.H[pk][w]*100).toFixed(0)}%。好骗的快被骗光了，狼碰上狼只有 1 分，从这儿往下掉。</li>`:''}${Object.entries(by).map(([d,a])=>`<li>第 ${d} 代，${a.join('、')}没了。</li>`).join('')}</ul>`}
function view(){const p=cfg(),q=S().q||[];return`<div class="ar"><section><h2>配一套你的脾气</h2><p>和十二种动物两两换一百回口袋，都交货各 3 分，骗到手 5 分，被骗 0 分，都是空袋各 1 分。</p>
${Q.map(([t,o,k])=>`<div class="dial"><h3>${t}</h3><div class="row">${o.map(([n,v])=>`<button data-a="ap" data-k="${k}" data-v="${v}" aria-pressed="${p[k]==v}">${n}</button>`).join('')}</div></div>`).join('')}
<div class="dial"><h3>去哪座镇子</h3><div class="row">${Object.entries(TN).map(([k,v])=>`<button data-a="at" data-v="${k}" aria-pressed="${tw()==k}">${v[0]}</button>`).join('')}</div><p class="mut">${TN[tw()][1]}</p></div>
<button class="go" data-a="ago">开打</button></section>
<section id="ares">${res?`<h2>${res.fin?(res.top?'你成了镇上最多的一种':`你活下来了，占 ${(res.fin*100).toFixed(0)}%`):`第 ${res.H.findIndex(s=>!s[0])} 代，你没了`}</h2><p>循环赛第 ${res.rk} 名，平均每回 ${res.L.sc[0].toFixed(2)} 分。下面是一代代传下去：分高的变多，分低的变少。</p>
${res.nw.length?`<p class="say y">达成：${res.nw.map(i=>GOAL[i][0]).join('；')}</p>`:''}
<div class="gen"><button data-a="apl">重放</button><input type="range" id="gen" min="0" max="80" value="${g}" aria-label="第几代"><b id="gn"></b></div><div id="pops"></div>${story()}
<details class="more"><summary>你和每一位打成什么样</summary><div>${res.L.k.map((k,i)=>i).slice(1).sort((a,b)=>res.L.M[0][b]-res.L.M[0][a]).map(i=>`<div class="vs">${ico(res.L.k[i],'n',30)}<span><b>${N[res.L.k[i]]}</b>　${DS[res.L.k[i]]}</span><em>${res.L.M[0][i].toFixed(1)} : ${res.L.M[i][0].toFixed(1)}</em></div>`).join('')}<p class="mut sm">每回平均分，左边是你。</p></div></details>`:`<h2>十二位对手</h2><div class="cast">${SIM.KEYS.map(k=>`<div>${ico(k,'n',46)}<p><b>${N[k]}</b><br>${DS[k]}</p></div>`).join('')}</div>`}</section>
<section class="goal"><h2>四个目标</h2><ul>${GOAL.map((x,i)=>`<li class="${q.includes(i)?'d':''}"><b>${q.includes(i)?'✓ ':''}${x[0]}</b><br><span class="mut">${x[1]}</span></li>`).join('')}</ul>${q.length==4?`<div class="box"><p>最稳的脾气有四样：先守信，被骗会还手，还完肯和好，别人一眼看得懂。1980 年，政治学家阿克塞尔罗德请人用程序比过一场，拿第一的“以牙还牙”只有这么几条。</p><p>可没有哪一套到处都赢。会看走眼的时候，以牙还牙会为一个误会吵到底，宽一点反而更好。换一批对手，名次也会变。</p></div>`:''}</section></div>`}
const on={ap(d){cfg()[d.k]=+d.v;stop();Kit.draw()},at(d){S().t=d.v;stop();Kit.draw()},ago(){run();Kit.draw();const e=Kit.$('ares');if(innerWidth<900)e.scrollIntoView({block:'start'});play()},apl(){play()}};
const stop=()=>{clearInterval(tm);res=null};
document.addEventListener('input',e=>{if(e.target.id=='gen'){clearInterval(tm);g=+e.target.value;paint()}});
return{view,on,tab(t){if(t!='arena')clearInterval(tm)},after(t){if(t=='arena'&&res)paint()}}})();

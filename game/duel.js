/* 两局：和一个模拟的人搭伙（脑子和台词在 human.js），和会看穿你的门将踢点球 */
const DUEL=(()=>{
const {ico,at}=ANI,PAY=(a,b)=>SIM.PAY(a,b),X=()=>Kit.S.x,T=(...a)=>GAMEAPP.T(...a),pk=a=>a[Math.random()*a.length|0],N=6,KICK=15;
const ta=()=>'linyu'.includes(G?.w)?'她':'他',who=()=>FOLK[G.w];
let G=null,pen=null;
const pass=ms=>new Promise(r=>setTimeout(r,ms)),still=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- 搭伙：人是 human.js 里写好的，不联网 ---------- */
const score=()=>G.r.reduce((a,x)=>[a[0]+PAY(x.m,x.h),a[1]+PAY(x.h,x.m)],[0,0]);
const SHORT=[['行。','好。','嗯，来吧。'],['嗯。','看你的了。','先这样。'],['哼。','随你说。','少来这套。']];
/* 同一局里一句话不说两遍 */
const once=(l,alt)=>{const u=G.used,x=l.find(t=>t&&!u.includes(t))??(alt||[]).find(t=>!u.includes(t))??pk(alt||l);u.push(x);return x};
/* 你能说的话，看眼下的情形给 */
function lines(){const s=G.s,F=who(),n=s.n,m=s.mine.at(-1),h=s.his.at(-1),o=[];
 if(m===0)o.push(['sorry',s.ch>1?'又是我不对，这回一定补上。':'上回是我不对，这回补上。']);if(h===0)o.push(['blame','上回那袋怎么是空的？']);if(m&&h&&G.act!='praise')o.push(['praise','咱俩配合得不错。']);
 o.push(['promise',s.bk?'这回是真的，我一定交货。':n?'我这回还交货，你呢？':'我这回老实交货，你也是吧？']);
 o.push(n%2||h===0?['threat','你要是骗我，后面我一袋都不给。']:['probe','你这回打算给什么？']);
 if(F.c[G.c])o.push(['chat',F.c[G.c][0]]);o.push(['silent','不说话']);return o}
function reply(act,d){const F=who(),s=G.s,t=d.tone,lie=!d.h&&t<2,k=MIND.P[G.w].kind,R=Math.random();
 if(act=='chat')return F.c[G.c++][1];if(act=='promise')return once([lie&&R<.5?F.p[3]:F.p[t]],SHORT[t]);if(act=='threat')return once([F.t[s.a>.3||R<.2?1:0]],SHORT[t]);
 if(act=='sorry')return once([F.s[s.a<.5&&s.ch<2?0:1]],SHORT[t]);if(act=='blame')return once([F.b[R<k+.15?0:1]],SHORT[1]);if(act=='praise')return once([F.g],SHORT[0]);
 if(act=='probe')return once([F.q[R<(d.h?.15:.3+k*.6)?1:0]],SHORT[t]);return once([F.z[s.n&&!(s.mine.at(-1)&&s.his.at(-1))?1:0]],SHORT[t])}
function think(d){const w=G.w;return once([FOLK[w].th[d.why],...(MORE[w][d.why]||[])],SAME[d.h])}
function start(w){const rel=(X().rel||(X().rel={}))[w];G={id:Date.now(),w,s:MIND.make(w,rel),r:[],p:'talk',c:0,used:[]};G.c=rel?rel.n%3:0;G.say=FOLK[w].hi[!rel?0:rel.bad?2:1];G.md=rel?.bad?'a':'n';X().d=G;paint();Kit.draw(1)}
async function talk(act,u){if(!G||G.p!='talk')return;MIND.hear(G.s,act);G.act=act;const d=MIND.decide(G.s,Math.random),id=G.id,n=G.r.length;G.u=act=='silent'?'':u;G.o={h:d.h,in:think(d),say:reply(act,d),slow:d.slow};G.p='wait';paint();Kit.draw();
 await pass(still?50:[650,1300,2600][d.slow]+Math.random()*400);if(G?.id!=id||G.p!='wait'||G.r.length!=n)return;G.p='pick';redraw()}
const redraw=()=>{Kit.save();if(Kit.S.tab=='duel'){paint();Kit.draw()}};
function pick(m){const o=G.o,F=who(),h=o.h;MIND.learn(G.s,m,h);G.r.push({h,m,in:o.in,slow:o.slow});G.o=null;const k=m&&h?'cc':h?'y':m?'h':'dd';G.say=once(F.r[k],k=='cc'?['好。','嗯，继续。','稳当。']:k=='y'?['又来。','……']:k=='h'?['别看我。','咳。']:['唉。','又是这样。']);G.md=k=='y'?(G.s.ch>1||G.s.a>.5?'a':'s'):k=='cc'?'h':k=='h'?'n':'a';
 if(G.r.length==N)end();else G.p='talk';paint();Kit.draw(1)}
/* 散伙：他说实话，也把这笔账记到下次 */
function end(){const F=who(),R=G.r,bad=R.filter(x=>!x.m).length,hc=R.findIndex(x=>!x.h),own=R.filter(x=>!x.h).length,fin=!R[N-1].m;G.p='end';
 G.fin=[bad==1&&fin?FIN[G.w]:F.bye[Math.min(2,bad)],hc<0?F.own[0]:F.own[1].replace('{n}',hc+1),F.nx[bad<2?0:1]].join('');const r=X().rel||(X().rel={});r[G.w]={n:(r[G.w]?.n||0)+1,bad,fin,own};X().g1=(X().g1||0)+1}
function lesson(){const[a,b]=score(),s=a+b,R=G.r,i=R.findIndex((x,k)=>!x.m&&k<N-1),L=R[N-1],av=(l,f)=>l.reduce((q,x)=>q+f(x),0)/l.length;
 const hi=R.findIndex((x,k)=>!x.h&&k<N-1);
 return[['囚徒困境',`单看每一回，塞空袋都比交货多拿。${s==36?'可你俩一次都没骗，一共拿了 36 分，这是两个人加起来的最高分。':`可你俩一共拿了 ${s} 分，要是六回都交货，一共有 36 分。少掉的 ${36-s} 分，就是互相提防的代价。`}`],
 ['以后还见，才有信誉',i>=0?`你第 ${i+1} 回塞了空袋，当回拿 ${PAY(R[i].m,R[i].h)} 分。那之后你平均每回 ${av(R.slice(i+1),x=>PAY(x.m,x.h)).toFixed(1)} 分，一直都交货的话是每回 3 分。${av(R.slice(i+1),x=>PAY(x.m,x.h))<3?'便宜拿一次，信任要赔好几回。':'这回让你占到了便宜，换老周那样的人就难说了。'}`:hi>=0?`你前五回没骗过人，${ta()}第 ${hi+1} 回先动了手。你接下来怎么待${ta()}，就是在告诉${ta()}骗你划不划算。一直忍着，${ta()}多半会再来。`:'前五回谁都没动手。骗一次多拿 2 分，可要赔上后面每一回的 3 分，不划算。守信不一定因为心善，也可以是算出来的。'],
 ['倒推',`最后一回没有以后，谁也罚不到谁。你${L.m?'交了货':'塞了空袋'}，${ta()}${L.h?'交了货':'塞了空袋'}。${L.m&&L.h?'按只看分数的算法，两个人都该骗，你们没骗。真人不只看分数。':L.h?'':ta()+'早就想到了这一步。'}要是两边都只看分数，第六回会骗，那第五回也不必守信，一路推到头一回。所以长久的买卖，最怕知道哪天散伙。`]]}
const SL=['想都没想，就封好了口袋。','想了想，封好了口袋。','犹豫了好一会儿，才封上口袋。'];
function v1(){const w=who(),[a,b]=score(),n=G.r.length,L=G.r.at(-1);
 const top=`<div class="row sp"><b>${G.p=='end'?'散伙了':`第 ${Math.min(N,n+1)} 回，共 ${N} 回`}</b><span>你 <b>${a}</b>　${w.n} <b>${b}</b></span></div>`;
 if(G.p=='end')return top+`<h2>${a>b?`你比${w.n}多 ${a-b} 分`:a<b?`${w.n}比你多 ${b-a} 分`:'你俩一样多'}</h2>${GAMEAPP.say(G.w,G.md,G.fin)}
 <h3>${ta()}当时心里怎么想</h3><div class="tl">${G.r.map((x,i)=>`<div><b>${i+1}</b><p>你${x.m?'交货':'<u>空袋</u>'}，${ta()}${x.h?'交货':'<u>空袋</u>'}${x.slow>1?'，犹豫了很久':''}<br><span class="mut">${x.in}</span></p></div>`).join('')}</div>
 <h3>你刚刚玩的就是博弈论</h3>${lesson().map(x=>`<div class="ls"><b>${x[0]}</b><p>${x[1]}</p></div>`).join('')}
 <p class="mut">${ta()}会记得这一局。下次再找${ta()}，开头的态度就不一样了。</p>
 <div class="row"><button class="go" data-a="dp">去踢第二局</button><button data-a="d1" data-w="${G.w}">再找${w.n}</button><button data-a="dh">换个人</button></div>`;
 if(G.p=='talk')return top+(n?`<p>你${L.m?'交货':'塞空袋'}，${w.n}${L.h?'交货':'塞空袋'}。你 ${PAY(L.m,L.h)} 分，${ta()} ${PAY(L.h,L.m)} 分。</p>`:`<h2>${w.n}，${w.a} 岁，${w.j}</h2><p>${w.bio}</p><p>每回两人同时递口袋。都交货，各 3 分；都是空袋，各 1 分；一个空袋一个交货，空袋的 5 分，交货的 0 分。</p>`)
  +GAMEAPP.say(G.w,G.md,G.say)+`<div class="qk" role="group" aria-label="你说">${lines().map(([k,t])=>`<button data-a="ds" data-k="${k}">${t}</button>`).join('')}</div>`;
 const me=G.u?`<p class="mine">${G.u}</p>`:'';
 if(G.p=='wait')return top+me+`<p class="mut" role="status">${w.n}在想…</p>`;
 return top+me+GAMEAPP.say(G.w,G.md=='s'?'n':G.md,G.o.say)+`<p>${w.n}${SL[G.o.slow]}改不了了，你呢？</p><div class="opt two"><button data-a="dk" data-v="1">交货</button><button data-a="dk" data-v="0">塞空袋</button></div>`}

/* ---------- 点球 ---------- */
const GX=[112,288];
function goal(k){const d=k?k.d:null,bx=k?GX[k.m]:200,fl=(h,f,t,s='')=>`<g class="fly" style="transform:${f}" data-tf="${t}">${h}</g>`;
 const kp=`<g><path d="M-14 62L-20 104M14 62L20 104" stroke="#1d1416" stroke-width="13" stroke-linecap="round"/><path d="M-26 30L-54-4M26 30L54-4" stroke="#ffb11f" stroke-width="13" stroke-linecap="round"/><circle cx="-56" cy="-8" r="9" fill="#fff"/><circle cx="56" cy="-8" r="9" fill="#fff"/><path d="M-26 22H26L20 70H-20z" fill="#ffb11f"/><g transform="translate(0 -8) scale(.62)">${ANI.head('gk',k?(k.g?'s':'h'):'n')}</g></g>`;
 const ball='<g><circle r="13" fill="#fff" stroke="#1d1416" stroke-width="3"/><path d="M0-6l6 4-2 7h-8l-2-7z" fill="#1d1416"/></g>';
 const net=Array.from({length:13},(_,i)=>`<path d="M${44+i*26} 42V190" stroke="#fff" stroke-width="1.500" opacity=".8"/>`).join('')+Array.from({length:6},(_,i)=>`<path d="M44 ${50+i*26}H356" stroke="#fff" stroke-width="1.500" opacity=".8"/>`).join('');
 GAMEAPP.scene(`<path d="M-600 190H1000V900H-600z" fill="#3f8f4f"/><path d="M-600 190H1000V204H-600z" fill="#357a43"/><path d="M44 42H356V190H44z" fill="#e9b894"/>${net}<path d="M40 192V38H360V192" fill="none" stroke="#fff" stroke-width="9"/>
 ${fl(kp,'translate(200px,92px) rotate(0deg)',d==null?'translate(200px,92px) rotate(0deg)':`translate(${d?262:138}px,104px) rotate(${d?52:-52}deg)`)}${fl(ball,'translate(200px,262px)',k?`translate(${bx}px,${k.g?104:96}px) scale(.8)`:'translate(200px,262px)')}
 ${k?T(200,286,k.g?'进了':'扑住了',{f:'#fff',z:24}):''}`,k?(k.g?'球进了':'门将扑住了'):'点球，等你踢')}
function pstart(){const r=SIM.rng(Date.now()&0xffffff);pen={K:SIM.keeper(r),h:[],g:[],last:null,end:0};pen.next=pen.K.plan([],[]);G=null;X().d=null;paint();Kit.draw(1)}
function shoot(m){const q=pen.next;pen.h.push(m);const g=m!=q.d?1:0;pen.g.push(g);pen.K.learn(pen.h);pen.last={m,d:q.d,g,why:q.why};if(pen.h.length>=KICK){pen.end=1;X().g2=(X().g2||0)+1;X().pb=Math.max(X().pb??0,sum(pen.g))}else pen.next=pen.K.plan(pen.h,pen.g);paint();Kit.draw(pen.end)}
const sum=a=>a.reduce((x,y)=>x+y,0),pc=(a,b)=>Math.round(a/b*100);
function habits(){const h=pen.h,g=pen.g,o=[];let sw=0,wg=0,ng=0,ws=0,ns=0;for(let i=1;i<h.length;i++){const s=h[i]!=h[i-1];sw+=s;if(g[i-1]){ng++;wg+=s}else{ns++;ws+=s}}
 const p=sw/(h.length-1);o.push(`你踢完一边，下一脚换边的有 ${sw} 次，不换的有 ${h.length-1-sw} 次。${p>.57?'人想装得随机，就会换得太勤，这是最常见的马脚。':p<.43?'你偏爱踢老地方，门将守着就行。':pen.g.filter(x=>!x).length>9?'换得不多不少，可你踢得有固定的花样，他把花样记住了。':'换得不多不少，这一点很难抓。'}`);
 if(ng>2&&ns>2&&Math.abs(wg/ng-ws/ns)>.25)o.push(`进球以后你换边 ${pc(wg,ng)}%，被扑以后换边 ${pc(ws,ns)}%。输赢在牵着你走。`);return o}
function v2(){const n=pen.h.length,s=sum(pen.g),l=pen.last,top=`<div class="row sp"><b>${pen.end?'踢完了':`第 ${n+1} 脚，共 ${KICK} 脚`}</b><span>进了 <b>${s}</b>，被扑 <b>${n-s}</b></span></div>`,w=l?GAMEAPP.say('gk',l.g?'s':'h',`我当时想：${l.why}。${l.g?'没猜中。':''}`):'';
 if(!pen.end)return top+(n?w:`<h2>踢哪边，他就猜哪边</h2><p>踢左或踢右。他扑对边就没了，扑错边就进。每一脚，他都在你踢之前就想好了。</p>`)+`<div class="opt two kick"><button data-a="dg" data-v="0">踢左</button><button data-a="dg" data-v="1">踢右</button></div>`;
 return top+`<h2>${s>8?'他没怎么看透你':s>6?'差不多打平':`他看穿了你 ${n-s} 次`}</h2>${habits().map(x=>`<p>${x}</p>`).join('')}
 ${pen.c==null?`<button class="go" data-a="dc">让硬币替你踢 5,000 脚</button>`:`<div class="box"><p class="calc">硬币 5,000 脚进了 ${pen.c.toLocaleString('en')} 脚</p><p>同一个门将，猜硬币只能猜中一半。硬币没习惯，他学多久都没用。</p></div>
 <h3>你刚刚玩的就是博弈论</h3><div class="ls"><b>零和</b><p>你进球就是他丢球，没有“一起赚”这回事，说好话也没用。这和搭伙正好相反。</p></div><div class="ls"><b>混合策略</b><p>踢左和踢右，没有哪边永远对。最稳的是左右各一半，而且没有规律可找。</p></div><div class="ls"><b>纳什均衡</b><p>你各踢一半，他怎么扑都只能猜中一半；他各扑一半，你怎么踢也只能进一半。谁单独改都不会更好，就停在这儿了。</p></div>`}
 <div class="row">${pen.c!=null?'<button class="go" data-a="dh">两局合起来看</button>':''}<button data-a="dp">再踢一轮</button></div>`}

/* ---------- 开头和总结 ---------- */
function home(){const a=X().g1,b=X().g2,dn=a&&b,sum=`<div class="box"><h2>两局合起来，就是博弈论</h2><p><b>只有一件事：</b>你怎么选最好，要看别人怎么选；别人也在这么看你。</p><p><b>能一起赚的时候</b>（搭伙），难在互信。还会再见、骗人会被罚，守信才划算。</p><p><b>你赢就是他输的时候</b>（点球），没有永远对的一招，要紧的是别让人猜着。</p><p><b>最后会停在哪：</b>停在谁单独改都不会更好的地方，这叫纳什均衡。搭伙要是只做一回，会停在两个空袋；点球会停在各踢一半。停下来的地方，不一定是最好的地方。</p></div>`;
 return`${dn?sum:`<h2>两局，说清楚博弈论</h2><p>你怎么选最好，要看别人怎么选，而别人也在看你。博弈论讲的就是这件事。</p>`}
 <div class="gm"><h3>${a?'✓ ':''}第一局　搭伙</h3><p>挑一个人，搭伙六回。他们各有脾气和私心，会守信，会骗你，也会记仇。</p><div class="ppl">${Object.keys(FOLK).map(k=>{const r=X().rel?.[k];return`<button data-a="d1" data-w="${k}">${ico(k,r?(r.bad>1?'a':r.bad?'n':'h'):'n',46)}<span><b>${FOLK[k].n}</b><br><span class="mut sm">${!r?FOLK[k].j:r.bad?`记得你骗过 ${r.bad} 回`:'记得你没骗过人'}</span></span></button>`}).join('')}</div></div>
 <div class="gm"><h3>${b?'✓ ':''}第二局　点球</h3><p>对面的门将会记住你怎么踢，猜你下一脚。十五脚，看你能不能不被看穿。${b?`你最多进过 ${X().pb} 个。`:''}</p><button class="go" data-a="dp">开踢</button></div>
 ${dn?'<p class="mut">还想玩，上面有“小局”和“擂台”。</p>':''}`}
function paint(){if(Kit.S.tab!='duel')return;if(pen)return goal(pen.last);if(!G)return GAMEAPP.scene(`<path d="M-600 230H1000V900H-600z" fill="#b02c17"/>`+['zhou','lin','tang','chen','jie','yu'].map((k,i)=>at(k,45+i*62,i%2?178:126,.72)).join('')+at('you',200,258,.55),'六个可能和你搭伙的人');
 const lg=G.r.map(x=>[x.m,x.h]),L=G.r.at(-1),op=G.p=='end'||(G.p=='talk'&&L);
 GAMEAPP.swap(G.w,op?L.m:'?',op?L.h:G.p=='pick'?'!':'?',{log:lg,m:G.md,ta:ta(),t:G.p=='pick'?ta()+'封好了，等你':G.p=='wait'?ta()+'在想':'先说句话'})}
const on={d1(d){pen=null;start(d.w)},dh(){G=pen=null;X().d=null;paint();Kit.draw(1)},dp(){pstart()},ds(d,b){talk(d.k,b.textContent)},dk(d){if(G?.p=='pick')pick(+d.v)},
 dg(d){if(pen&&!pen.end)shoot(+d.v)},dc(){const s=Date.now()&0xffff;pen.c=SIM.shoot((h,g,r)=>r()<.5?1:0,5000,s);Kit.draw()}};
return{on,view:()=>pen?v2():G?v1():home(),tab(t){if(t=='duel')paint()},ready(S){G=S.x.d||null;if(G&&(!G.s||!FOLK[G.w]))G=null;if(G?.p=='wait')G.p='pick'},get G(){return G},get pen(){return pen}}})();

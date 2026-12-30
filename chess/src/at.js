/* ===== 看位置：文字里的坐标点一下，棋盘上亮几秒，自己消失。六种棋共用 ===== */
const AT=(()=>{
  const cell=(b,s)=>b.querySelector(`.bd [data-s="${s}"]`);
  // kind: 'at' 单点或几个点；'mv' 起点到终点；'area' 大概范围
  function flash(b,sqs,kind='at',ms=3000){const bd=b.querySelector('.bd'),cs=sqs.map(s=>cell(b,s)).filter(Boolean);if(!bd||!cs.length)return;clear(b);
    const w=document.createElement('div'),W=bd.clientWidth,H=bd.clientHeight,P=100/W,Q=100/H;w.className='glw '+kind;w.setAttribute('aria-hidden','true');
    const c=cs.map(x=>({x:x.offsetLeft,y:x.offsetTop,w:x.offsetWidth,h:x.offsetHeight}));let h='';
    if(kind=='area'){const l=Math.min(...c.map(q=>q.x)),t=Math.min(...c.map(q=>q.y)),r=Math.max(...c.map(q=>q.x+q.w)),m=Math.max(...c.map(q=>q.y+q.h));h=`<b style="left:${l*P}%;top:${t*Q}%;width:${(r-l)*P}%;height:${(m-t)*Q}%"></b>`}
    else{if(kind=='mv'&&c[1]){const[a,z]=c,X=q=>q.x+q.w/2,Y=q=>q.y+q.h/2;h=`<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${[['#fff',9],['#1238c9',5]].map(([k,n])=>`<path d="M${X(a)} ${Y(a)}L${X(z)} ${Y(z)}" stroke="${k}" stroke-width="${n}" stroke-linecap="round"/>`).join('')}</svg>`}
      h+=c.map((q,i)=>{const d=Math.min(q.w,q.h);return`<b class="${kind=='mv'&&!i?'fr':''}" style="left:${(q.x+(q.w-d)/2)*P}%;top:${(q.y+(q.h-d)/2)*Q}%;width:${d*P}%;height:${d*Q}%"></b>`}).join('')}
    w.innerHTML=h;const la=bd.lastElementChild;if(la.localName=='svg')la.before(w);else bd.append(w); // 箭头层必须一直是最后一个，重画时靠它定位
    b.addEventListener('pointerdown',()=>clear(b),{once:true});b._gt=setTimeout(()=>clear(b),ms);reveal(cs)}
  function clear(b){clearTimeout(b._gt);b.querySelector('.glw')?.remove()}
  // 目标不在屏幕里才滚动，而且只滚到刚好看得见
  function reveal(cs){const r=cs.map(c=>c.getBoundingClientRect()),t=Math.min(...r.map(q=>q.top)),m=Math.max(...r.map(q=>q.bottom)),d=t<12?t-28:m>innerHeight-12?m-innerHeight+28:0;if(d)scrollBy({top:d,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
  // 坐标类：e4、J10、「e2 → e4」、「d4 e4 d5 e5」
  const coords=b=>t=>{const r=[];for(const m of t.matchAll(/[A-Za-z]\d{1,2}/g)){const i=m.index,n=m[0].length;if(/[A-Za-z0-9]/.test(t[i-1]||'')||/[A-Za-z0-9]/.test(t[i+n]||''))continue;const c=b.querySelector(`.bd [aria-label^="${m[0]} "]`);if(!c)continue;const p=r.at(-1),gap=p?t.slice(p.i+p.n,i):'';
      if(p&&(/^\s*→\s*$/.test(gap)&&p.s.length==1)){p.n=i+n-p.i;p.s.push(c.dataset.s);p.k='mv'}else if(p&&gap==' '&&p.k!='mv'){p.n=i+n-p.i;p.s.push(c.dataset.s)}else r.push({i,n,s:[c.dataset.s],k:'at'})}return r};
  // 名称类（象棋）：map 里存「马二进三」→ 起点终点，「五路兵」→ 位置
  const names=map=>t=>{const ks=[...map.keys()].sort((a,z)=>z.length-a.length),r=[];for(let i=0;i<t.length;i++){const k=ks.find(q=>t.startsWith(q,i));if(k){const v=map.get(k);r.push({i,n:k.length,s:v.s,k:v.k});i+=k.length-1}}return r};
  function watch(el,b,find){const o=new MutationObserver(run);
    function run(){const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),L=[];while(w.nextNode()){const n=w.currentNode;if(!n.parentElement.closest('button,summary,.log,.at,svg'))L.push(n)}
      for(const n of L){const t=n.data,r=find(t);if(!r.length)continue;const f=document.createDocumentFragment();let j=0;for(const q of r){f.append(t.slice(j,q.i));const a=document.createElement('span');a.className='at';a.tabIndex=0;a.setAttribute('role','button');a.title='在棋盘上看位置';a.textContent=t.slice(q.i,q.i+q.n);a._q=q;f.append(a);j=q.i+q.n}f.append(t.slice(j));n.replaceWith(f)}
      o.takeRecords()}
    const go=e=>{const a=e.target.closest?.('.at');if(!a||!a._q||e.type=='keydown'&&e.key!='Enter'&&e.key!=' ')return;e.preventDefault();e.stopPropagation();flash(b,a._q.s,a._q.k)};
    el.addEventListener('click',go,true);el.addEventListener('keydown',go,true);o.observe(el,{childList:true,subtree:true,characterData:true});run()}
  // 「不给提示」时，棋盘上的标记只亮几秒
  function light(redraw,ms=5000){let t=0;const L={on:false,go(){clearTimeout(t);L.on=true;t=setTimeout(()=>{L.on=false;redraw()},ms)},off(){clearTimeout(t);L.on=false}};return L}
  // 大概范围：包住目标的一小块，目标不一定在正中
  const near=(x,y,n,X,Y,r)=>{const k=(x*7+y*13)%(2*r-1)-(r-1),l=(x*5+y*3)%(2*r-1)-(r-1),o=[];for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){const a=x+i+k,c=y+j+l;if(a>=X&&c>=Y&&a<X+n&&c<Y+n)o.push([a,c])}return o};
  const see=(b,sqs)=>{const c=sqs.map(s=>cell(b,s)).filter(Boolean);if(c.length)reveal(c)};
  return{flash,see,clear,coords,names,watch,light,near}
})();

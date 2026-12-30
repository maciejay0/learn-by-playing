/* ===== 六种棋的切换 ===== */
{
const $=i=>document.getElementById(i),V=['play','lessons','cheats'],G={c:self.CHESS,x:self.XQ,g:self.GM,w:self.WQ,j:self.JQ,o:self.OT},PRE={c:'',x:'xq-',g:'gm-',w:'go-',j:'jq-',o:'ot-'},on={},LAST='coach-last-game';let data={};
function route(){const h=location.hash.slice(1);let g=Object.keys(PRE).find(k=>PRE[k]&&h.startsWith(PRE[k]))||(V.includes(h)?'c':null),v=g?h.slice(PRE[g].length):'play';if(!V.includes(v))v='play';
  if(!g){try{g=localStorage.getItem(LAST)}catch(e){}if(!G[g])g='c'}try{localStorage.setItem(LAST,g)}catch(e){}
  for(const k in G){$('g-'+k).hidden=k!=g;$('n-'+k).hidden=k!=g;$('s-'+k).setAttribute('aria-pressed',k==g);if(k==g&&!on[k]){on[k]=1;G[k].start(data?.[k])}}G[g].show(v)}
for(const k in G)$('s-'+k).onclick=e=>{const m=$('games');if(e.currentTarget.getAttribute('aria-pressed')=='true'){m.classList.toggle('open');return}m.classList.remove('open');location.hash=PRE[k]+'play'};
for(const n of document.querySelectorAll('nav'))n.onclick=e=>{const b=e.target.closest('button');if(b){location.hash=b.dataset.v;scrollTo(0,0)}};
addEventListener('hashchange',route);
const H=self.frameElement?null:self.claude?.hot;H?.snapshot?.(()=>Object.fromEntries(Object.keys(G).map(k=>[k,on[k]?G[k].state():data?.[k]])));
const go=d=>{data=d?.mv?{c:d}:d||{};route()};H?.ready?H.ready(go):go(H?.data);
}

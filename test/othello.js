const fs=require('fs');const E=eval('('+fs.readFileSync(__dirname+'/../src/o-engine.js','utf8')+')')();
function pf(d,ps){if(!d)return 1;const l=E.legal();if(!l.length){if(ps)return 1;E.make(0);const r=pf(d-1,1);E.unmake();return r}let k=0;for(const s of l){E.make(s);k+=pf(d-1);E.unmake()}return k}
E.set([]);console.log([1,2,3,4,5,6,7].map(d=>pf(d))+'','expect 4,12,56,244,1396,8200,55092');
function play(L1,L2,k){let w=0,t=0;for(let g=0;g<k;g++){let mv=[];for(;;){E.set(mv);if(E.over())break;if(!E.legal().length){mv.push('pass');continue}const L=E.turn==1?L1:L2;mv.push(L==3?E.analyse(mv,150,40).list[0].u:E.job({t:'p',mv,L}))}const c=(E.set(mv),E.count());if(c[1]>c[2])w++}return w+'/'+k}
console.log('L2>L1',play(2,1,12),'L3>L2',play(3,2,5),'L3w: black L2 wins',play(2,3,4));
const m=[];E.set(m);for(let i=0;i<20;i++){E.set(m);m.push(E.nm(E.legal()[i%E.legal().length]||0))}const t=Date.now(),a=E.analyse(m,800,40);console.log(a.depth,Date.now()-t,a.list.slice(0,3));

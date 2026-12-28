const fs=require('fs');const E=eval('('+fs.readFileSync(__dirname+'/../src/xq-engine.js','utf8')+')')(),S='rnbakabnr/9/1c5c1/p1p1p1p1p/9/9/P1P1P1P1P/1C5C1/9/RNBAKABNR w - - 0 1';
function perft(d){let n=0;for(const m of E.gen()){if(E.make(m))n+=d>1?perft(d-1):1;E.unmake()}return n}
E.load(S);console.log([1,2,3,4].map(perft).join(),'expect 44,1920,79666,3290240',E.fen()==S);
E.load('r1ba1a3/4kn3/2n1b4/pNp1p1p1p/4c4/6P2/P1P2R2P/1CcC5/9/2BAKAB2 w - - 0 1');console.log([1,2,3].map(perft).join(),'expect 38,1128,43929');
const t=Date.now(),a=E.analyse(S,900,30);E.load(S);console.log(a.depth,Date.now()-t,a.list.slice(0,6).map(x=>E.san(E.find(x.u))+x.s).join(' '));

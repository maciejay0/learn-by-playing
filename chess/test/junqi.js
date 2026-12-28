const fs=require('fs');const E=eval('('+fs.readFileSync(__dirname+'/../src/j-engine.js','utf8')+')')();
E.forms.forEach(([n,a])=>console.log(n,E.valid(a),E.valid(E.mirror(a)),E.valid(E.toSide2(a),2)));for(let i=0;i<200;i++)if(!E.valid(E.randSetup(),2))console.log('bad setup');
let bad=0,smp=0,sb=0;function game(L1,L2){const d={a:E.toSide2(E.randSetup()),b:E.randSetup(),mv:[]};
  while(d.mv.length<600){E.set(d);if(E.win||E.quiet>=80)break;for(const p of E.pc)if(!(p.m>>p.t&1)){bad++}
    if(d.mv.length%7==0){smp++;const s=E.sample(E.turn),c=E.CNT.slice();let ok=1;for(const[p,k]of s){c[k]--;if(!(p.m>>k&1))ok=0}if(c.some(x=>x))ok=0;if(!ok)sb++}
    const L=E.turn==1?L1:L2;d.mv.push(L=='C'?E.analyse({...d,ms:0},130,400,2).list[0].u:L?E.job({t:'p',...d,L}):(m=>E.uci(...m[Math.random()*m.length|0]))(E.moves()))}
  return[E.win,d.mv.length]}
const T=(a,b,n)=>{const r=[0,0,0];let l=0;for(let i=0;i<n;i++){const s=i%2,[w,len]=game(s?b:a,s?a:b);r[w?(w==1)!=!!s?0:1:2]++;l+=len}console.log('L'+a,'vs L'+b,'win/lose/draw',r+'','avg plies',l/n|0)};
T('C',2,12);T('C',1,8);console.log(bad,sb)
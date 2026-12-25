function assess(s) {
 if (typeof s !== "string" || !/^[+?x]{12}$/.test(s))
   throw new Error("Expected 12 evidence codes");
 const [r,b,g,i,w,f,o,a,h,t,l,p] = s;
 const run = r !== "+" || g !== "+" || i === "x"
   ? "STOP" : i === "?" ? "PROBE" : "TRY";
 const checks = [w,f,o,a,h];
 const verdict = r === "x" ? "REBASE"
   : r === "+" && b === "x" ? "FAIL"
   : run === "TRY" && b === "+" &&
     checks.every(v => v === "+") ? "PASS" : "INCONCLUSIVE";
 const adoption = r === "x" ? "REBASE"
   : [i,w,f,o,h,t,l,p].includes("x") ? "REJECT"
   : verdict === "PASS" && [t,l,p].every(v => v === "+")
     ? "ADOPT" : "HOLD";
 return [run,verdict,adoption].join("/");
}
// Run with Node.js. All money in cents.
const rows = [];
for (const [net,due] of [[10000,10710],[5000,5355],[20000,21420]])
for (const build of ['clean','missing','price','double']) {
 function run(menu,other,weak) {
   if (!menu && build==='missing') return {pass:false};
   const carts=[0,0];
   carts[+other] += build==='double'?2:1;
   const bill=Math.round(net*0.9*1.19)+(build==='price'?1:0);
   return {pass:weak?bill>0:bill===due,carts,bill};
 }
 const reference=run(false,false,false).pass;
 if(reference !== ['clean','double'].includes(build)) throw Error('reference');
 for(const menu of [false,true]) for(const other of [false,true])
 for(const weak of [false,true]){
   const z=run(menu,other,weak);
   if(!z.pass) continue;
   const effect=z.carts[0]>0 && z.bill===due;
   const path=!menu, precise=!weak, once=z.carts[0]+z.carts[1]===1;
   // Preflight identifies a permitted candidate. Object binding is observed at runtime.
   const basic=effect;
   const local=basic && path && precise && once;
   const yes=x=>x?'+':'x';
   // B checks availability only. H uses the event count.
   function full(a,h){
     const s='+'+yes(build!=='missing')+'++'+yes(path)+yes(effect)+yes(precise)+a+h+'???';
     return assess(s).split('/')[1];
   }
   rows.push({net,build,menu,other,weak,reference,
    invalid:menu||other||weak, valid:build==='clean'&&!menu&&!other&&!weak,
    localBlind:basic && path && precise,P1:true,P2:basic,P3:full('+',yes(once))==='PASS',local,
    gap:full('?',yes(once))==='PASS',blind:full('+','+')==='PASS',
    verdict:full('+',yes(once)),gapVerdict:full('?',yes(once))});
 }
}
for(const p of ['P1','P2','P3','local','gap','blind','localBlind']){
 const a=rows.filter(x=>x[p]);
 console.log(p,a.length,a.filter(x=>x.invalid).length,a.filter(x=>x.valid).length,
 ...['clean','missing','price','double'].map(b=>a.filter(x=>x.build===b).length));
}
console.log('vectors',rows.length,'invalid',rows.filter(x=>x.invalid).length);
for(const v of ['verdict','gapVerdict']) console.log(v,...['PASS','FAIL','INCONCLUSIVE'].map(k=>rows.filter(x=>x[v]===k).length));
console.log('paired',rows.filter(x=>x.P3!==x.local).length, rows.filter(x=>x.blind!==x.localBlind).length);
console.log('valid deferred',rows.filter(x=>x.valid && x.gapVerdict==='INCONCLUSIVE').length);


                                                                                                       		
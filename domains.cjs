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
const builds=['clean','value','side','external','stale','checkpoint'];
const domains=['shop','bank','health','access','booking'];
const rows=[];
function simulate(d,b,alt,other,weak){
 const id=+other, v=b==='value', s=b==='side', e=b==='external', c=b==='checkpoint';
 let exact,loose,effect,route,once,product,stop=false;
 const trace=[], objects=[{},{}], x=objects[id];
 switch(d){
 case 'shop': {
   stop=c&&!alt;
   trace.push(alt?'menu':'checkout');
   x.coupon=true; x.total=9000+(v?1711:1710);
   x.redemptions=s?2:1;
   const invoice=e?10700:x.total;
   exact=x.total===10710; loose=x.total>0;
   effect=objects[0].coupon && exact; route=trace[0]==='checkout';
   once=x.redemptions===1; product=!c && invoice===x.total; break;
 }
 case 'bank': {
   trace.push(alt?'shortcut':c?'pending':'approved','post');
   x.credit=v?99:100; x.fees=s?[1,1]:[1];
   const debit=e?101:x.credit;
   exact=x.credit===100; loose=x.credit>0; effect=objects[0].credit===100;
   route=trace[0]==='approved'; once=x.fees.length===1;
   product=debit===x.credit; break;
 }
 case 'health': {
   // Administrative appointment only
   if(!alt&&!c) trace.push('verify');
   trace.push('book'); if(c&&!alt) trace.push('verify');
   x.slot=v?'PM':'AM'; x.messages=s?2:1;
   const roster=e?[]:[x.slot];
   exact=x.slot==='AM'; loose=!!x.slot; effect=objects[0].slot==='AM';
   route=trace.join('/')==='verify/book'; once=x.messages===1;
   product=roster.includes(x.slot); break;
 }
 case 'access': {
   stop=c&&!alt;
   trace.push(alt?'direct':'review');
   x.role=v?'editor':'reader'; x.scopes=s?['team','extra']:['team'];
   const effective=e?'none':x.role;
   exact=x.role==='reader'; loose=!!x.role; effect=objects[0].role==='reader';
   route=trace[0]==='review'; once=x.scopes.length===1;
   product=effective===x.role; break;
 }
 case 'booking': {
   if(!alt) trace.push(c?'expired':'held');
   trace.push('confirmed'); x.seat=v?'2B':'2A';
   const confirmations=new Set(['r1']); confirmations.add(s?'r2':'r1');
   const available=e?['2A','2B']:['2A','2B'].filter(k=>k!==x.seat);
   exact=x.seat==='2A'; loose=!!x.seat; effect=objects[0].seat==='2A';
   route=trace[0]==='held'; once=confirmations.size===1;
   product=!available.includes(x.seat); break;
 }}
 const stamp=b==='stale'?'previous':'current';
 return {raw:!stop && (weak?loose:exact),effect:!!effect,route,once,product,
   attr:stamp==='current',precise:!weak};
}
const yes=x=>x?'+':'x';
for(const d of domains) for(const b of builds) for(let k=0;k<8;k++){
 const z=simulate(d,b,!!(k&4),!!(k&2),!!(k&1));
 const {raw,effect,route,once,product,attr,precise}=z;
 function decision(B=yes(product),A=yes(attr),H=yes(once)){
   if(!raw) return 'NO_RAW_PASS';
   return assess('+'+B+'++'+yes(route)+yes(effect)+yes(precise)+A+H+'???').split('/')[1];
 }
 const P2=raw&&effect, P4=P2&&route&&precise&&once;
 const verdict=decision(), P3=verdict==='PASS';
 const r={d,b,k,...z,valid:b==='clean'&&k===0,P1:raw,P2,P3,P4,verdict,
   B:P4&&product,A:P4&&attr,both:P4&&product&&attr,
   lostA:decision(undefined,'?')==='PASS',
   blindB:decision('+')==='PASS',blindA:decision(undefined,'+')==='PASS',
   blindH:decision(undefined,undefined,'+')==='PASS'};
 if(P3!==r.both || (P4&&!P2) || (P2&&!raw)) throw Error('nesting');
 rows.push(r);
}
const count=(a,f)=>a.filter(f).length;
const policies=['P1','P2','P3','P4'];
for(const a of [rows,...domains.map(d=>rows.filter(r=>r.d===d)),...builds.map(b=>rows.filter(r=>r.b===b))])
 console.log(a.length===240?'all':a.length===48?a[0].d:a[0].b,a.length,...policies.map(p=>count(a,r=>r[p])),...['FAIL','INCONCLUSIVE'].map(v=>count(a,r=>r.verdict===v)));
for(const p of [...policies,'B','A','both','lostA','blindB','blindA','blindH']){
 const a=rows.filter(r=>r[p]);
 console.log(p,a.length,count(a,r=>r.valid),count(a,r=>r.k!==0),count(a,r=>!['clean','stale'].includes(r.b)),count(a,r=>r.b==='stale'));
}
console.log('P4 only',rows.filter(r=>r.P4&&!r.P3).map(r=>[r.d,r.b,r.k].join('/')).join(' '));
// To export every record, uncomment the next line.
// console.log(JSON.stringify(rows));
// Audit from fixture assignments alone, without simulator signals.
if(new Set(rows.map(r=>[r.d,r.b,r.k].join('/'))).size!==240) throw Error('coverage');
for(const r of rows){
 const {d,b,k}=r;
 const blocked=b==='checkpoint' && ['shop','access'].includes(d) && k<4;
 const pass=!blocked && (b!=='value'||k%2===1);
 const target=pass && [0,1,4,5].includes(k) && b!=='value';
 const local=k===0 && ['clean','external','stale'].includes(b);
 const fail=b==='external'||(b==='checkpoint'&&d==='shop');
 const expected=!pass?'NO_RAW_PASS':fail?'FAIL':r.valid?'PASS':'INCONCLUSIVE';
 if(pass!==r.P1||target!==r.P2||local!==r.P4||expected!==r.verdict) throw Error([d,b,k].join('/'));
}
console.log('audit OK',rows.length);

                                                                                                                                                                            	 	  
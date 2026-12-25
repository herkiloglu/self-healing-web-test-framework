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
const cases = [
 ["++++++++++++","TRY/PASS/ADOPT"],
 ["++++++++++??","TRY/PASS/HOLD"],
 ["+++?????????","PROBE/INCONCLUSIVE/HOLD"],
 ["+x++x+++++++","TRY/FAIL/REJECT"],
 ["++++x+++++++","TRY/INCONCLUSIVE/REJECT"],
 ["+++x??x?????","STOP/INCONCLUSIVE/REJECT"],
 ["+?+++++?++++","TRY/INCONCLUSIVE/HOLD"],
 ["x???????????","STOP/REBASE/REBASE"],
 ["++x?????????","STOP/INCONCLUSIVE/HOLD"],
 ["++++++++++x+","TRY/PASS/REJECT"],
 ["+++++++++++?","TRY/PASS/HOLD"],
 ["+xx?????????","STOP/FAIL/HOLD"],
 ["++++++?+++++","TRY/INCONCLUSIVE/HOLD"],
 ["+++++++++x++","TRY/PASS/REJECT"],
 ["?x++++++++++","STOP/INCONCLUSIVE/HOLD"],
 ["++++++++x+++","TRY/INCONCLUSIVE/REJECT"]
];
for (const [s,expected] of cases)
  if (assess(s) !== expected) throw Error("Example "+s);
let n=0;
const seen=new Set();
for (let j=0;j<3**12;j++) {
  const s=j.toString(3).padStart(12,"0").replace(/[012]/g,d=>"+?x"[d]);
  const out=assess(s);
  const [e,v,d]=out.split("/");
  const bad = (e !== "STOP" && (s[0]!=="+" || s[2]!=="+")) ||
    (e==="PROBE" && v==="PASS") ||
    (v==="PASS" && s.slice(0,9)!=="+++++++++") ||
    ((v==="FAIL") !== (s[0]==="+" && s[1]==="x")) ||
    ((d==="ADOPT") !== (s==="++++++++++++")) ||
    (s[0]==="x" && out!=="STOP/REBASE/REBASE") ||
    (v!==assess(s.slice(0,9)+"???").split("/")[1]);
  if (bad) throw Error("Invariant "+s);
  seen.add(out);
  n++;
}
console.log(cases.length,n,seen.size);
const conditional = {ADOPT:0, HOLD:0, REJECT:0};
for (const t of "+?x") for (const l of "+?x") for (const p of "+?x") {
  const tail=t+l+p;
  const [e,v,d]=assess("+".repeat(9)+tail).split("/");
  const expected=tail.includes("x") ? "REJECT" :
            tail.includes("?") ? "HOLD" : "ADOPT";
  if (e!=="TRY" || v!=="PASS" || d!==expected) throw Error(tail);
  conditional[d]++;
}
if (conditional.ADOPT!==1 || conditional.HOLD!==7 ||
    conditional.REJECT!==19) throw Error("Conditional counts");
console.log(conditional);




function check(ok) { if (!ok) throw Error("Metric check failed"); }
function ratio(k,n) {
  check([k,n].every(Number.isSafeInteger) && k>=0 && k<=n);
  return n===0 ? null : k/n;
}
function bounds(k,u,n) {
  check(Number.isSafeInteger(u) && u>=0);
  return [ratio(k,n),ratio(k+u,n)];
}
function equal(a,b) { check(JSON.stringify(a)===JSON.stringify(b)); }
function paired(base,healed) {
  const before = new Set(base), after = new Set(healed);
  const lost = [...before].filter(x=>!after.has(x));
  const gained = [...after].filter(x=>!before.has(x));
  return [ratio(before.size-lost.length,before.size),lost,gained];
}
equal(paired([1,2,3,4],[1,2,5,6]),[0.5,[3,4],[5,6]]);
equal(paired([],[]),[null,[],[]]);
equal(bounds(2,1,4),[0.5,0.75]);
equal(bounds(0,0,0),[null,null]);
equal([ratio(4,20),bounds(1,2,20),ratio(18,20)],[0.2,[0.05,0.15],0.9]);
equal([ratio(80,100),ratio(75,80),ratio(3,75),bounds(3,5,80)],
     [0.8,0.9375,0.04,[0.0375,0.10]]);
for (const [id,known,supported,decision] of [
  [1,12,12,"ADOPT"],[2,10,10,"HOLD"],
  [10,12,11,"REJECT"],[11,11,11,"HOLD"]]) {
  const v=cases[id-1][0];
  equal([v.replaceAll("?","").length,v.replaceAll("+","").length,
       assess(v).split("/")[2]],[known,12-supported,decision]);
}
const keys="RBGIWFOAHTLP";
const baseline="+".repeat(12);
const responses=[];
for (let i=0;i<keys.length;i++) {
  for (const replacement of ["?","x"]) {
    const v=baseline.slice(0,i)+replacement+baseline.slice(i+1);
    const [run,verdict,adoption]=assess(v).split("/");
    check((run!=="TRY")==="RGI".includes(keys[i]));
    check((verdict==="PASS")==="TLP".includes(keys[i]));
    check(adoption!=="ADOPT");
    responses.push([keys[i],replacement,run,verdict,adoption]);
  }
}
equal(responses.length,24);
console.log(responses);





              	
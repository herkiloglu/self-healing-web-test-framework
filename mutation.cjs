// Branch changes act before downstream stages. All inputs are local, fixed source code.
const base=require('node:fs').readFileSync('baseline.cjs','utf8');
const src=base.split('const cases')[0],suite=base.slice(src.length);
const compile=x=>new Function(x+';return assess')();
const original=compile(src),keys='RBGIWFOAHTLP', veto='IWFOHTLP', variants=[];
function add(id,code){
 let b0=0;
 try{new Function('console',code+suite)({log(){}})}catch(e){if(e.constructor!==Error)throw e;b0=1}
 variants.push({id,fn:compile(code),b0,b1:b0,b2:b0,n:0,profile:new Uint8Array(531441)});
}
for(let k=0;k<12;k++) for(const type of ['U','S']){
 const op=type==='U'?"s[k]==='?'?'+':s[k]":"s[k]==='?'?'x':s[k]==='x'?'?':s[k]";
 add(type+keys[k],src.replace('const [r,','const k='+k+';s=s.slice(0,k)+('+op+')+s.slice(k+1); const [r,'));
}
for(let k=0;k<8;k++)for(const type of ['D','C']){
 const list=[...veto.toLowerCase()];
 list[k]=type==='D'?"'+'":"("+list[(k+1)%8]+"==='?'?'+':"+list[k]+")";
 add(type+veto[k],src.replace('[i,w,f,o,h,t,l,p]','['+list.join(',')+']'));
}
for(const [name,cycle] of [['run',['STOP','PROBE','TRY']],['verdict',['REBASE','FAIL','PASS','INCONCLUSIVE']],['adoption',['REBASE','REJECT','ADOPT','HOLD']]]){
 for(const [k,label] of cycle.entries()){
 const idx=src.indexOf('"'+label+'"',src.indexOf('const '+name+' ='));
 add('Y'+name+'-'+label,src.slice(0,idx)+JSON.stringify(cycle[(k+1)%cycle.length])+src.slice(idx+label.length+2));
 }}
const codes=new Map();
for(let j=0;j<531441;j++){
 const s=j.toString(3).padStart(12,'0').replace(/[012]/g,d=>'+?x'[d]);
 const goal=original(s),h=s.replaceAll('+','').length;
 const rejection=s[0]!=='x'&&[3,4,5,6,8,9,10,11].some(i=>s[i]==='x');
 if(goal.endsWith('/REJECT')!==rejection)throw Error(s);
 for(const m of variants){
 const out=m.fn(s);
 if(!codes.has(out))codes.set(out,codes.size);
 m.profile[j]=codes.get(out);
 if(goal!==out){m.n++;if(h<=1)m.b1=1;if(h<=2)m.b2=1;}
 }}
const changed=variants.filter(m=>m.n),unique=[];
for(const m of changed)if(!unique.some(o=>o.n===m.n&&o.profile.every((x,i)=>x===m.profile[i])))unique.push(m);
for(const a of [changed,unique])console.log(a.length,...['b0','b1','b2'].map(k=>a.reduce((n,m)=>n+m[k],0)));
console.log('id,changed,B0,B1,B2');
for(const m of variants)console.log([m.id,m.n,m.b0,m.b1,m.b2].join(','));
           	 		
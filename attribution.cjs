// Run with node attribution.cjs. Same folder as pilot.cjs and domains.cjs.
const fs=require('node:fs');
function trials(file){
 const src=fs.readFileSync(file,'utf8');
 return new Function('console',src+'\nreturn {rows,assess}')(console);
}
const pilot=trials('pilot.cjs'), ext=trials('domains.cjs');
const y=x=>x?'+':'x',out=[];
function add(g,d,b,k,v,rawVerdict){
 const base=ext.assess(v),t=v.split('');
 if(base.split('/')[1]!==rawVerdict) throw Error([g,d,b,k]);
 // Give no credit for an unmet obligation. Do not blame the patch from the trace alone.
 if(b==='checkpoint' && !(k&4))t[4]='?';
 if(['price','value'].includes(b) && !(k&2))t[5]='?';
 if(['side','double'].includes(b))t[8]='?';
 const updated=ext.assess(t.join(''));
 if(updated.split('/')[1]!==rawVerdict)throw Error('verdict changed');
 out.push([g,d,b,k,v,base,t.join(''),updated]);
}
for(const r of pilot.rows){
 const k=4*r.menu+2*r.other+Number(r.weak);
 add('pilot',r.net,r.build,k,'+'+y(r.build!=='missing')+'++'+y(!r.menu)+y(!r.other&&r.build!=='price')+y(!r.weak)+'+'+y(r.build!=='double')+'???',r.verdict);
}
for(const r of ext.rows.filter(x=>x.raw)){
 add('extension',r.d,r.b,r.k,'+'+y(r.product)+'++'+y(r.route)+y(r.effect)+y(r.precise)+y(r.attr)+y(r.once)+'???',r.verdict);
}
for(const study of ['pilot','extension']){
 const a=out.filter(r=>r[0]===study);
 const count=i=>a.reduce((o,r)=>(o[r[i]]=(o[r[i]]||0)+1,o),{});
 console.log(study,a.length,count(5),count(7));
 const changes=a.filter(r=>r[5]!==r[7]);
 console.log(changes.map(r=>r.slice(1,4)));
 if(changes.length!==(study==='pilot'?3:8)||changes.some(r=>r[3]!==0||!r[5].endsWith('REJECT')||!r[7].endsWith('HOLD')))throw Error('audit');
}
fs.writeFileSync('attribution.csv',['study,workflow_or_cents,build,index,original_vector,original_triple,revised_vector,revised_triple',...out.map(r=>r.join(','))].join('\n')+'\n');

             		 	
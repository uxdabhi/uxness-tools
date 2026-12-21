(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.UXnessMath=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const z={90:1.6448536269514722,95:1.959963984540054,99:2.5758293035489004};
const finite=(n,label,min,max)=>{if(!Number.isFinite(n)||n<min||n>max)throw Error(label+' must be between '+min+' and '+max+'.');return n};
const count=(n,label,min=0)=>{if(!Number.isSafeInteger(n)||n<min)throw Error(label+' must be a whole number of at least '+min+'.');return n};
function critical(c){if(!Object.hasOwn(z,c))throw Error('Choose a supported confidence level.');return z[c]}
function sample({population,confidence,margin,proportion}){const Z=critical(confidence),e=finite(margin,'Margin of error',.01,99.99)/100,p=finite(proportion,'Expected proportion',.01,99.99)/100;
const n0=Z*Z*p*(1-p)/(e*e);let n=n0;if(population!==null){const N=count(population,'Population size',1);n=n0/(1+(n0-1)/N);n=Math.min(N,Math.max(1,Math.ceil(n)))}else n=Math.max(1,Math.ceil(n));return {n,confidence,margin,proportion,population}}
function interval({successes,total,confidence}){count(total,'Total observations',1);count(successes,'Successes');if(successes>total)throw Error('Successes cannot exceed total observations.');const Z=critical(confidence),p=successes/total,d=1+Z*Z/total,c=(p+Z*Z/(2*total))/d,h=Z*Math.sqrt(p*(1-p)/total+Z*Z/(4*total*total))/d;return {p,lower:Math.max(0,c-h),upper:Math.min(1,c+h),confidence}}
function sus(scores){if(scores.length!==10||scores.some(x=>!Number.isInteger(x)||x<1||x>5))throw Error('Enter all ten responses from 1 to 5.');return scores.reduce((s,x,i)=>s+(i%2===0?x-1:5-x),0)*2.5}
function response({invited,completed}){count(invited,'Eligible invited participants',1);count(completed,'Completed responses');if(completed>invited)throw Error('Completed responses cannot exceed eligible invitations.');return completed/invited}
function normalTail(x){const t=1/(1+0.2316419*Math.abs(x));return Math.exp(-x*x/2)/Math.sqrt(2*Math.PI)*t*(0.319381530+t*(-0.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))))}
function ab({aTotal,aSuccess,bTotal,bSuccess,confidence}){count(aTotal,'Variant A visitors',1);count(bTotal,'Variant B visitors',1);count(aSuccess,'Variant A conversions');count(bSuccess,'Variant B conversions');if(aSuccess>aTotal||bSuccess>bTotal)throw Error('Conversions cannot exceed visitors.');critical(confidence);const a=aSuccess/aTotal,b=bSuccess/bTotal,p=(aSuccess+bSuccess)/(aTotal+bTotal),expected=[aTotal*p,aTotal*(1-p),bTotal*p,bTotal*(1-p)];if(expected.some(v=>v<5))throw Error('Expected counts are too small for the z-test. Use an exact test such as Fisher’s exact test.');const zz=(b-a)/Math.sqrt(p*(1-p)*(1/aTotal+1/bTotal)),pv=Math.min(1,2*normalTail(zz)),alpha=1-confidence/100;return {a,b,difference:b-a,lift:a===0?null:(b-a)/a,z:zz,p:pv,significant:Math.abs(zz)>=critical(confidence),alpha}}
return {sample,interval,sus,response,ab};
});

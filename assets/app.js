(function(){
'use strict';
const config=window.UXNESS_CONFIG||{},slug=document.body.dataset.tool||'home';
let analyticsLoaded=false;
const configured=Boolean(config.umamiScript&&config.umamiWebsiteId&&/^https:\/\//.test(config.umamiScript));
function preference(){try{return localStorage.getItem('uxness-analytics')}catch{return null}}
function setPreference(v){try{localStorage.setItem('uxness-analytics',v)}catch{}}
function loadAnalytics(){if(!configured||analyticsLoaded)return;analyticsLoaded=true;const script=document.createElement('script');script.defer=true;script.src=config.umamiScript;script.dataset.websiteId=config.umamiWebsiteId;if(config.umamiDomains)script.dataset.domains=config.umamiDomains;document.head.appendChild(script)}
function track(event,tool=slug,placement){try{if(preference()==='yes'&&window.umami&&typeof window.umami.track==='function')window.umami.track(event,{tool,...(placement?{placement}: {})})}catch{}}
const banner=document.getElementById('analytics-consent');
const prefBtn=document.getElementById('analytics-preferences');
if(configured){prefBtn.hidden=false;banner.hidden=preference()!==null;if(preference()==='yes')loadAnalytics();prefBtn.addEventListener('click',()=>{banner.hidden=false;banner.querySelector('button').focus()});banner.querySelector('[data-accept]').addEventListener('click',()=>{setPreference('yes');banner.hidden=true;loadAnalytics();prefBtn.focus()});banner.querySelector('[data-decline]').addEventListener('click',()=>{setPreference('no');banner.hidden=true;if(analyticsLoaded)location.reload();else prefBtn.focus()})}
document.querySelectorAll('[data-track]').forEach(a=>a.addEventListener('click',()=>track(a.dataset.track,a.dataset.targetTool||slug,a.dataset.placement)));
const form=document.querySelector('[data-calculator]');if(!form)return;
const result=document.getElementById('result'),value=document.getElementById('result-value'),detail=document.getElementById('result-detail'),msg=document.getElementById('form-message'),copy=document.getElementById('copy-result'),copyStatus=document.getElementById('copy-status');
let started=false,lastResult='';
const num=k=>{const v=form.elements[k].value.trim();return v===''?NaN:Number(v)}, optional=k=>form.elements[k].value.trim()===''?null:num(k);
const pct=(x,dp=2)=> (x*100).toFixed(dp)+'%';
const nfmt=n=>n.toLocaleString('en-GB');
function show(val,description){value.textContent=val;detail.textContent=description;lastResult=document.querySelector('h1').textContent+'\n'+val+'\n'+description;result.hidden=false;copy.disabled=false;copyStatus.textContent='';msg.textContent='';}
function clear(){result.hidden=true;copy.disabled=true;lastResult='';copyStatus.textContent=''}
form.addEventListener('input',()=>{if(!started){started=true;track('calculator_start')}clear();msg.textContent=''});
form.addEventListener('submit',e=>{e.preventDefault();if(!started){started=true;track('calculator_start')}clear();if(!form.reportValidity())return;try{const M=window.UXnessMath;switch(slug){
case 'sample-size-calculator':{const r=M.sample({population:optional('population'),confidence:num('confidence'),margin:num('margin'),proportion:num('proportion')});show(nfmt(r.n)+' responses','Minimum completed responses\n'+r.confidence+'% confidence · ±'+r.margin+' percentage points\nExpected proportion: '+r.proportion+'% · Population: '+(r.population===null?'Unknown / large':nfmt(r.population)));break}
case 'confidence-interval-calculator':{const r=M.interval({successes:num('successes'),total:num('total'),confidence:num('confidence')});show(pct(r.lower)+' – '+pct(r.upper),r.confidence+'% Wilson confidence interval\nObserved proportion: '+pct(r.p));break}
case 'sus-calculator':{const score=M.sus(Array.from({length:10},(_,i)=>num('q'+(i+1))));show(score.toFixed(1)+' / 100','System Usability Scale score for one respondent. This is a score, not a percentage.');break}
case 'survey-response-rate-calculator':{const r=M.response({invited:num('invited'),completed:num('completed')});show(pct(r),'Completed responses: '+nfmt(num('completed'))+' of '+nfmt(num('invited'))+' eligible invitations');break}
case 'ab-testing-calculator':{const r=M.ab({aTotal:num('aTotal'),aSuccess:num('aSuccess'),bTotal:num('bTotal'),bSuccess:num('bSuccess'),confidence:num('confidence')});show(r.significant?'Statistically significant':'Not statistically significant','A: '+pct(r.a)+' | B: '+pct(r.b)+'\nB − A: '+(r.difference*100).toFixed(2)+' percentage points\nRelative lift: '+(r.lift===null?'Undefined (A = 0)':pct(r.lift))+'\nTwo-sided p-value: '+(r.p<.0001?'less than 0.0001':r.p.toFixed(4))+' · α = '+r.alpha.toFixed(2)+'\n'+(r.significant?'Evidence of a difference under test assumptions; assess practical impact.':'Insufficient evidence of a difference; this does not establish equivalence.'));break}
default:throw Error('Unknown calculator.');
}track('calculation_complete')}catch(err){msg.textContent=err.message}});
form.addEventListener('reset',()=>{clear();msg.textContent='';started=false});
copy.addEventListener('click',async()=>{if(!lastResult)return;try{await navigator.clipboard.writeText(lastResult);copyStatus.textContent='Copied to clipboard.';track('copy_result')}catch{copyStatus.textContent='Clipboard unavailable. Select and copy the displayed result manually.'}});
})();

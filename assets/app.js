(function(){
'use strict';
const config=window.UXNESS_CONFIG||{},slug=document.body.dataset.tool||'home';
let analyticsLoaded=false,volatilePreference=null;
const measurementId=String(config.ga4MeasurementId||'').trim().toUpperCase();
const domain='tools.uxness.in',consentKey='uxness-ga4-analytics-v1',cookiePrefix='uxness_tools';
const configured=/^G-[A-Z0-9]+$/.test(measurementId)&&location.hostname===domain;
const disabledKey='ga-disable-'+measurementId;
const denied={analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'};
// Only an origin and path are needed. Avoid URLs with query strings or fragments.
const safeUrl=raw=>{try{const u=new URL(raw);return u.origin+u.pathname}catch{return ''}};
const pageLocation=location.origin+location.pathname;
const pageReferrer=safeUrl(document.referrer);
const allowedTools=new Set(['home','sample-size-calculator','confidence-interval-calculator','sus-calculator','survey-response-rate-calculator','ab-testing-calculator','about','privacy']);
const allowedEvents=new Set(['tool_card_click','calculator_start','calculation_complete','copy_result','article_click','resource_click','related_tool_click']);
const allowedPlacements=new Set(['homepage','sidebar','recommended']);
function preference(){try{return localStorage.getItem(consentKey)||volatilePreference}catch{return volatilePreference}}
function setPreference(v){volatilePreference=v;try{localStorage.setItem(consentKey,v)}catch{}}
function loadAnalytics(){
 if(!configured||analyticsLoaded||preference()!=='yes')return;
 analyticsLoaded=true;window[disabledKey]=false;
 window.dataLayer=window.dataLayer||[];
 window.gtag=function(){window.dataLayer.push(arguments)};
 const g=window.gtag;
 g('consent','default',denied);
 g('consent','update',{...denied,analytics_storage:'granted'});
 g('js',new Date());
 g('config',measurementId,{
  send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,
  cookie_domain:domain,cookie_prefix:cookiePrefix,cookie_path:'/',cookie_expires:15552000,cookie_update:false,
  cookie_flags:'SameSite=Lax;Secure',page_location:pageLocation,page_referrer:pageReferrer
 });
 g('event','page_view',{send_to:measurementId,page_location:pageLocation,page_referrer:pageReferrer});
 const script=document.createElement('script');script.async=true;
 script.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(measurementId);
 document.head.appendChild(script);
}
function deleteAnalyticsCookies(){
 // Remove only UXness Tools' own prefixed cookies, never the main site's cookies.
 for(const entry of document.cookie.split(';')){
  const name=entry.split('=')[0].trim();
  if(!name.startsWith(cookiePrefix+'_')&&!name.startsWith('_'+cookiePrefix+'_'))continue;
  document.cookie=name+'=; Max-Age=0; Path=/; Secure; SameSite=Lax';
  document.cookie=name+'=; Max-Age=0; Path=/; Domain='+domain+'; Secure; SameSite=Lax';
 }
}
function track(event,tool=slug,placement){
 if(!configured||!analyticsLoaded||preference()!=='yes'||!allowedEvents.has(event)||!allowedTools.has(tool))return;
 try{window.gtag('event',event,{send_to:measurementId,tool,page_location:pageLocation,page_referrer:pageReferrer,...(allowedPlacements.has(placement)?{placement}:{})})}catch{}
}
const banner=document.getElementById('analytics-consent');
const prefBtn=document.getElementById('analytics-preferences');
if(configured){
 window[disabledKey]=preference()!=='yes';prefBtn.hidden=false;banner.hidden=preference()!==null;
 if(preference()==='yes')loadAnalytics();
 prefBtn.addEventListener('click',()=>{banner.hidden=false;banner.querySelector('button').focus()});
 banner.querySelector('[data-accept]').addEventListener('click',()=>{setPreference('yes');banner.hidden=true;loadAnalytics();prefBtn.focus()});
 banner.querySelector('[data-decline]').addEventListener('click',()=>{setPreference('no');window[disabledKey]=true;banner.hidden=true;deleteAnalyticsCookies();if(analyticsLoaded)location.reload();else prefBtn.focus()});
}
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

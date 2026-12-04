(function(){
"use strict";
var C=window.SITE_CFG, app=document.getElementById("app");
var TK="fwa_session";
var IDLE=900000;
try{localStorage.removeItem("ooz_session");localStorage.removeItem(TK)}catch(e){}
function touch(){try{sessionStorage.setItem(TK+"_t",String(Date.now()))}catch(e){}}
function sess(){try{var t=+(sessionStorage.getItem(TK+"_t")||0);if(Date.now()-t>IDLE){sessionStorage.removeItem(TK);return null}return JSON.parse(sessionStorage.getItem(TK)||"null")}catch(e){return null}}
function setSess(s){if(s){sessionStorage.setItem(TK,JSON.stringify(s));touch()}else{sessionStorage.removeItem(TK);sessionStorage.removeItem(TK+"_t")}}
["click","keydown","touchstart"].forEach(function(ev){document.addEventListener(ev,function(){if(sess())touch()},true)});
function el(tag,attrs,kids){var e=document.createElement(tag);for(var k in (attrs||{})){if(k==="class")e.className=attrs[k];else if(k==="text")e.textContent=attrs[k];else e.setAttribute(k,attrs[k])}(kids||[]).forEach(function(c){e.appendChild(typeof c==="string"?document.createTextNode(c):c)});return e}
function clear(n){while(n.firstChild)n.removeChild(n.firstChild)}
async function token(){var s=sess();if(!s)return null;
  if(s.expires_at*1000-Date.now()>60000)return s.access_token;
  var r=await fetch(C.url+"/auth/v1/token?grant_type=refresh_token",{method:"POST",headers:{apikey:C.key,"Content-Type":"application/json"},body:JSON.stringify({refresh_token:s.refresh_token})});
  if(!r.ok){setSess(null);return null}
  var j=await r.json();setSess({access_token:j.access_token,refresh_token:j.refresh_token,expires_at:j.expires_at});return j.access_token}
async function api(path,opt){opt=opt||{};var t=await token();
  var h={apikey:C.key,Authorization:"Bearer "+(t||C.key),"Content-Type":"application/json"};
  if(opt.prefer)h.Prefer=opt.prefer;
  var r=await fetch(C.url+"/rest/v1/"+path,{method:opt.method||"GET",headers:h,body:opt.body?JSON.stringify(opt.body):undefined});
  if(!r.ok)throw new Error("HTTP "+r.status);
  return opt.prefer==="return=minimal"?null:r.json()}
function fmt(d){try{return new Date(d).toLocaleString("ar-EG",{dateStyle:"full",timeStyle:"short",timeZone:"Africa/Cairo"})}catch(e){return d}}
function hero(t,p){return el("div",{class:"hero"},[el("h1",{text:t}),el("p",{text:p})])}
function loading(){clear(app);app.appendChild(el("div",{class:"sk h"}));var g=el("div",{class:"cards"});for(var i=0;i<4;i++)g.appendChild(el("div",{class:"sk c"}));app.appendChild(g)}
var SEEN=false;
function track(kind,o){try{if(navigator.doNotTrack==="1"||sess()||location.hash==="#/panel")return;o=o||{};
  var vid=localStorage.getItem("fwa_v");if(!vid){vid=(crypto.randomUUID?crypto.randomUUID():String(Math.random()).slice(2)+Date.now());localStorage.setItem("fwa_v",vid)}
  fetch(C.url+"/rest/v1/site_events",{method:"POST",keepalive:true,headers:{apikey:C.key,Authorization:"Bearer "+C.key,"Content-Type":"application/json",Prefer:"return=minimal"},body:JSON.stringify({kind:kind,path:o.path||null,target:o.target||null,plat:o.plat||null,vid:vid})}).catch(function(){})}catch(e){}}
document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[data-pl]");if(a)track("click",{path:(location.hash.replace(/^#/,"")||"/").slice(0,80),target:(a.getAttribute("data-vt")||"").slice(0,120),plat:a.getAttribute("data-pl")})},true);
function cairoDay(){return new Date().toLocaleDateString("en-CA",{timeZone:"Africa/Cairo"})}
async function quizCard(){var qs;try{qs=await api("site_quiz?select=*&order=sort,id")}catch(e){return null}
  if(!qs||!qs.length)return null;var d=cairoDay(),q=qs.filter(function(x){return x.day===d})[0];
  if(!q){var n=Math.floor(Date.parse(d+"T00:00:00Z")/86400000);q=qs[n%qs.length]}
  var box=el("div",{class:"quiz"},[el("span",{class:"qt",text:"سؤال اليوم"}),el("p",{class:"qq",text:q.q})]);
  var ops=el("div",{class:"opts"}),ans=el("div");
  (q.options||[]).forEach(function(t,i){var b=el("button",{type:"button",class:"opt",text:t});b.addEventListener("click",function(){
    [].forEach.call(ops.children,function(x,j){x.disabled=true;if(j===q.answer)x.classList.add("ok")});if(i!==q.answer)b.classList.add("bad");
    clear(ans);var a=el("div",{class:"ans"},[el("b",{text:i===q.answer?"إجابة صح! ":"الإجابة الصح: "+q.options[q.answer]+". "}),document.createTextNode(q.note||"")]);
    if(q.source_url&&/^https:\/\//.test(q.source_url)){a.appendChild(el("br"));a.appendChild(el("a",{href:q.source_url,target:"_blank",rel:"noopener noreferrer",text:"المصدر: "+(q.source_name||"رابط")}))}ans.appendChild(a)});ops.appendChild(b)});
  box.appendChild(ops);box.appendChild(ans);return box}
function fail(){clear(app);app.appendChild(el("p",{class:"err",text:"مقدرناش نحمل البيانات. جرب تعمل تحديث للصفحة."}))}
function row(n,v,d){var r=el("div",{class:"row"},[el("b",{text:n})]);if(v)r.appendChild(el("span",{class:"v",text:v}));if(d)r.appendChild(el("span",{class:"d",text:d}));return r}

var PL=[["يوتيوب","https://www.youtube.com/channel/UCR62izgkSqFxdeSN948Io6w"],["تيك توك","https://www.tiktok.com/@fedwastafed_eg"],["إنستجرام","https://www.instagram.com/fedwastafed_eg/"],["فيسبوك","https://www.facebook.com/fedwastafed.eg"],["إكس","https://x.com/fedwastafed_eg"],["ثريدز","https://www.threads.com/@fedwastafed_eg"]];
function ytid(u){var m=/^https:\/\/(?:www\.)?(?:youtube\.com\/shorts\/|youtu\.be\/)([A-Za-z0-9_-]{11})/.exec(u||"");return m?m[1]:null}
async function home(){loading();
  var posts=[];try{posts=await api("site_posts?select=*&order=sort.desc.nullsfirst,id.desc&limit=6")}catch(e){return fail()}
  clear(app);
  var h=el("div",{class:"hero big"},[el("span",{class:"logo lg",role:"img","aria-label":"شعار فيد واستفيد"}),el("div",{},[el("h1",{text:"هل تعلم؟ معلومة في فيديو قصير"}),el("p",{text:"فيديوهات بالمصري عن حقائق ومعلومات بتفاجئك."}),
    el("div",{class:"chips"},[el("span",{class:"chip",text:"فيديوهين كل يوم"}),el("span",{class:"chip",text:"1 ظهرًا و9 مساءً بتوقيت مصر"})]),
    el("div",{class:"cta"},[el("a",{class:"btn light",href:"#/videos",text:"شوف المحتوى"}),el("a",{class:"btn",href:"#/platforms",text:"تابعنا"})])])]);
  app.appendChild(h);var qc=await quizCard();if(qc)app.appendChild(qc);
  app.appendChild(el("h2",{text:"آخر المنشور"}));
  var g=el("div",{class:"cards"});posts.forEach(function(p){g.appendChild(card(p))});app.appendChild(g);
  app.appendChild(el("p",{},[el("a",{href:"#/videos",text:"كل المحتوى"})]));
  app.appendChild(el("h2",{text:"تابعنا على"}));
  var pl=el("div",{class:"plats"});PL.forEach(function(x){pl.appendChild(el("div",{class:"pcard"},[el("b",{text:x[0]}),el("a",{class:"btn sm","data-pl":"profile","data-vt":x[0],href:x[1],target:"_blank",rel:"noopener noreferrer",text:"تابع"})]))});app.appendChild(pl)}
var PN=[["yt","يوتيوب"],["tt1","تيك توك"],["tt2","تيك توك 2"],["ig","إنستجرام"],["fb","فيسبوك"],["x","إكس"],["th","ثريدز"]];
var OK=/^https:\/\/(www\.youtube\.com|www\.tiktok\.com|www\.instagram\.com|(?:www\.)?facebook\.com|x\.com|www\.threads\.com)\//;
function card(p){var L=p.links||{},c=el("div",{class:"card"});var id=ytid(L.yt||p.url);
  var main=null;["yt","ig","fb","x","th","tt1","tt2"].forEach(function(k){if(!main&&L[k]&&OK.test(L[k]))main=L[k]});if(!main&&p.url&&/^https:\/\//.test(p.url))main=p.url;
  var th=el(main?"a":"div",{class:"thumb"+(id?"":" ph")});if(main){th.setAttribute("href",main);th.setAttribute("target","_blank");th.setAttribute("rel","noopener noreferrer");th.setAttribute("aria-label",p.title);th.setAttribute("data-pl","main");th.setAttribute("data-vt",p.title)}
  if(id)th.appendChild(el("img",{src:"https://i.ytimg.com/vi/"+id+"/hqdefault.jpg",alt:"",loading:"lazy"}));else th.appendChild(el("span",{class:"phtxt",text:p.title}));
  if(main)th.appendChild(el("span",{class:"play",text:"\u25B6"}));c.appendChild(th);
  c.appendChild(el("h3",{text:p.title}));if(p.body)c.appendChild(el("p",{text:p.body}));
  var ch=el("div",{class:"links"});PN.forEach(function(n){if(L[n[0]]&&OK.test(L[n[0]]))ch.appendChild(el("a",{class:"lk","data-pl":n[0],"data-vt":p.title,href:L[n[0]],target:"_blank",rel:"noopener noreferrer",text:n[1]}))});
  if(ch.childNodes.length)c.appendChild(ch);return c}
var ORD="site_posts?select=*&order=sort.desc.nullsfirst,id.desc";
async function videos(){loading();var posts;try{posts=await api(ORD)}catch(e){return fail()}
  clear(app);app.appendChild(hero("المحتوى","كل فيديو بيفتح على المنصة نفسها. اختار المنصة اللي تحبها."));
  var bar=el("div",{class:"filters"}),g=el("div",{class:"cards"});
  function show(k){g.textContent="";posts.filter(function(p){return !k||(p.links&&p.links[k])}).forEach(function(p){g.appendChild(card(p))});[].forEach.call(bar.children,function(b){b.classList.toggle("on",b.getAttribute("data-k")===(k||""))})}
  [["","الكل"]].concat(PN).forEach(function(n){var b=el("button",{type:"button",class:"fl","data-k":n[0],text:n[1]});b.addEventListener("click",function(){show(n[0])});bar.appendChild(b)});
  app.appendChild(bar);app.appendChild(g);show("")}
async function platforms(){loading();var ps;try{ps=await api("site_platforms?select=*&order=sort")}catch(e){return fail()}
  clear(app);app.appendChild(hero("منصاتنا","تابعنا في أي مكان."));
  ps.forEach(function(p){var r=row(p.name,p.handle);if(p.url&&/^https:\/\//.test(p.url)){r.appendChild(el("a",{class:"btn sm",href:p.url,target:"_blank",rel:"noopener noreferrer",text:"افتح الصفحة"}))}app.appendChild(r)});
  app.appendChild(el("p",{class:"note",text:"الاسم @fedwastafed_eg في معظم المنصات. على فيسبوك بنقطة بدل الشرطة التحتية."}))}
function about(){clear(app);app.appendChild(hero("عن فيد واستفيد","قناة معلومات بالمصري."));
  app.appendChild(el("p",{text:"كل فيديو قصير فيه معلومة واحدة واضحة."}));
  app.appendChild(el("p",{text:"الشغل بيتعمل بمساعدة أدوات ذكاء اصطناعي وبيتراجع قبل النشر."}))}

function aal(t){try{return JSON.parse(atob(t.split(".")[1].replace(/-/g,"+").replace(/_/g,"/"))).aal}catch(e){return null}}
function lockLeft(){try{var o=JSON.parse(localStorage.getItem("fwa_lk")||"{}");if(o.until&&o.until>Date.now())return o.until-Date.now()}catch(e){}return 0}
function failed(){try{var o=JSON.parse(localStorage.getItem("fwa_lk")||"{}");if(!o.t||Date.now()-o.t>600000)o={n:0};o.n=(o.n||0)+1;o.t=Date.now();if(o.n>=5){o.until=Date.now()+300000;o.n=0}localStorage.setItem("fwa_lk",JSON.stringify(o))}catch(e){}}
function okLogin(){try{localStorage.removeItem("fwa_lk")}catch(e){}}
async function auth(path,tok,method,body){var r=await fetch(C.url+"/auth/v1/"+path,{method:method||"POST",headers:{apikey:C.key,Authorization:"Bearer "+tok,"Content-Type":"application/json"},body:body?JSON.stringify(body):undefined});var j=null;try{j=await r.json()}catch(e){}return{ok:r.ok,j:j}}
function codeForm(title,sub,extra,onCode){clear(app);app.appendChild(hero(title,sub));var err=el("p",{class:"err"});
  var cd=el("input",{type:"text",inputmode:"numeric",autocomplete:"one-time-code",maxlength:"6",pattern:"[0-9]{6}",required:"required",dir:"ltr"});
  var f=el("form",{},extra.concat([el("label",{text:"الكود (6 أرقام)"}),cd,el("button",{type:"submit",text:"تأكيد"}),err]));
  f.addEventListener("submit",async function(ev){ev.preventDefault();err.textContent="";try{var e=await onCode(cd.value.trim());if(e)err.textContent=e}catch(x){err.textContent="حصل خطأ في الاتصال."}});app.appendChild(f)}
async function mfaStep(j){var tok=j.access_token,factors=((j.user&&j.user.factors)||[]).filter(function(f){return f.factor_type==="totp"});
  var ver=factors.filter(function(f){return f.status==="verified"})[0];
  async function done(v){setSess({access_token:v.access_token,refresh_token:v.refresh_token,expires_at:v.expires_at||Math.floor(Date.now()/1000)+(v.expires_in||3600)});okLogin();panel("log")}
  if(ver){return codeForm("التحقق بخطوتين","افتح تطبيق المصادقة واكتب الكود الحالي.",[],async function(code){
    var ch=await auth("factors/"+ver.id+"/challenge",tok);if(!ch.ok)return"تعذر بدء التحقق.";
    var v=await auth("factors/"+ver.id+"/verify",tok,"POST",{challenge_id:ch.j.id,code:code});if(!v.ok||!v.j.access_token){failed();return"الكود غلط أو انتهى."}
    await done(v.j)})}
  for(var i=0;i<factors.length;i++){await auth("factors/"+factors[i].id,tok,"DELETE")}
  var en=await auth("factors",tok,"POST",{factor_type:"totp",friendly_name:"owner-"+Date.now(),issuer:"fedwastafed"});
  if(!en.ok||!en.j.totp){return loginView("تعذر إعداد التحقق بخطوتين.")}
  var q=en.j.totp.qr_code,sec=en.j.totp.secret,fid=en.j.id;
  var m=/<svg[\s\S]*<\/svg>/.exec(q||"");var img=el("img",{class:"qr",alt:"QR",src:m?"data:image/svg+xml;charset=utf-8,"+encodeURIComponent(m[0]):q});
  return codeForm("إعداد التحقق بخطوتين","امسح الكود بتطبيق مصادقة (Google Authenticator أو غيره) ثم اكتب الكود اللي هيظهر.",[img,el("p",{class:"note",dir:"ltr",text:sec})],async function(code){
    var ch=await auth("factors/"+fid+"/challenge",tok);if(!ch.ok)return"تعذر بدء التحقق.";
    var v=await auth("factors/"+fid+"/verify",tok,"POST",{challenge_id:ch.j.id,code:code});if(!v.ok||!v.j.access_token)return"الكود غلط.";
    await done(v.j)})}
function loginView(msg){clear(app);app.appendChild(hero("لوحة التحكم","خاصة بصاحب الموقع. الدخول بالإيميل وكلمة السر."));
  var err=el("p",{class:"err",text:msg||""});
  var em=el("input",{type:"email",autocomplete:"username",required:"required",dir:"ltr"});
  var pw=el("input",{type:"password",autocomplete:"current-password",required:"required",dir:"ltr"});
  var f=el("form",{},[el("label",{text:"الإيميل"}),em,el("label",{text:"كلمة السر"}),pw,el("button",{type:"submit",text:"دخول"}),err]);
  f.addEventListener("submit",async function(ev){ev.preventDefault();err.textContent="";
    var L=lockLeft();if(L){err.textContent="محاولات كتير. استنى "+Math.ceil(L/60000)+" دقيقة.";return}
    try{var r=await fetch(C.url+"/auth/v1/token?grant_type=password",{method:"POST",headers:{apikey:C.key,"Content-Type":"application/json"},body:JSON.stringify({email:em.value.trim(),password:pw.value})});
      var j=await r.json();if(!r.ok||!j.access_token){failed();err.textContent="الإيميل أو كلمة السر غلط.";return}
      pw.value="";setSess({access_token:j.access_token,refresh_token:j.refresh_token,expires_at:j.expires_at||Math.floor(Date.now()/1000)+(j.expires_in||3600)});okLogin();panel("log")}catch(e){err.textContent="حصل خطأ في الاتصال."}});
  app.appendChild(f)}
var TICK=null;
function cairoSec(){var p=new Intl.DateTimeFormat("en-GB",{timeZone:"Africa/Cairo",hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:false}).formatToParts(new Date()),o={};p.forEach(function(x){o[x.type]=+x.value});return (o.hour%24)*3600+o.minute*60+o.second}
function nextIn(times){var now=cairoSec(),best=null;times.split(",").forEach(function(t){var a=t.split(":"),v=(+a[0])*3600+(+a[1])*60-now;if(v<=0)v+=86400;if(best===null||v<best[0])best=[v,t]});return best}
function clock(sec){var h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),s=sec%60;return String(h).padStart(2,"0")+":"+String(m).padStart(2,"0")+":"+String(s).padStart(2,"0")}
function t12(t){var a=t.split(":"),h=+a[0],m=a[1],ap=h>=12?"م":"ص";h=h%12||12;return h+":"+m+" "+ap}
function cdBadge(src){var b=el("span",{class:"cd"});b.setAttribute("data-src",src);b.setAttribute("role","timer");return b}
function cdTick(){var ns=document.querySelectorAll(".cd");if(!ns.length){clearInterval(TICK);TICK=null;return}
  [].forEach.call(ns,function(n){var src=n.getAttribute("data-src"),lab=n.getAttribute("data-l")||"";
    if(src.indexOf("T")>-1){var d=Math.round((Date.parse(src)-Date.now())/1000);if(d<=0){n.textContent="حان الوقت"+(lab?" · "+lab:"");n.classList.add("now")}else{n.textContent=clock(d)+(lab?" · "+lab:"")}}
    else{var r=nextIn(src);n.textContent=clock(r[0])+" · "+t12(r[1]);n.classList.toggle("soon",r[0]<600)}})}
function cdStart(){cdTick();if(!TICK)TICK=setInterval(cdTick,1000)}
var tabs=[["log","سجل المنفذ"],["tasks","المهام الدورية"],["accounts","الحسابات"],["open","المعلّق"],["quiz","سؤال اليوم"],["work","شغل المساعد"],["dash","لوحة الأرقام"],["stats","الإحصائيات"],["post","نشر محتوى"]];
async function panel(tab){
  var tk=await token();if(!tk)return loginView();
  tab=tab||"log";clear(app);app.appendChild(hero("لوحة التحكم","الحسابات والمهام والمنفذ. بدون أي باسوردات."));
  var bar=el("div",{class:"tabs"});tabs.forEach(function(t){var b=el("button",{type:"button",text:t[1],class:t[0]===tab?"on":""});b.addEventListener("click",function(){panel(t[0])});bar.appendChild(b)});
  var out=el("button",{type:"button",class:"ghost",text:"خروج"});out.addEventListener("click",function(){setSess(null);loginView()});bar.appendChild(out);
  app.appendChild(bar);var body=el("div");app.appendChild(body);
  try{
    if(tab==="log"){var l=await api("panel_log?select=*&order=created_at.desc");
      var f=el("form",{},[el("label",{text:"مهمة جديدة"}),el("input",{name:"t",required:"required"}),el("label",{text:"تفاصيل"}),el("input",{name:"d"}),el("button",{type:"submit",text:"إضافة للسجل"})]);
      f.addEventListener("submit",async function(ev){ev.preventDefault();await api("panel_log",{method:"POST",prefer:"return=minimal",body:{title:f.t.value,detail:f.d.value}});panel("log")});
      body.appendChild(f);body.appendChild(el("h2",{text:"المنفذ (الأحدث أولًا)"}));l.forEach(function(x){body.appendChild(row(x.title,"",(x.detail?x.detail+" · ":"")+fmt(x.created_at)))})}
    if(tab==="tasks"){var t=await api("panel_tasks?select=*&order=sort");t.forEach(function(x){var r=row(x.name,x.schedule,x.detail);if(x.times){r.insertBefore(cdBadge(x.times),r.children[1]||null)}body.appendChild(r)});cdStart()}
    if(tab==="accounts"){var a=await api("panel_accounts?select=*&order=sort");var last="";a.forEach(function(x){if(x.grp!==last){last=x.grp;body.appendChild(el("h2",{text:x.grp}))}body.appendChild(row(x.name,x.handle,x.note))});
      body.appendChild(el("p",{class:"note",text:"الأسماء فقط. الباسوردات في الخزنة."}))}
    if(tab==="open"){var o=await api("panel_open?select=*&order=sort");o.forEach(function(x){body.appendChild(row(x.name,"",x.detail))})}
    if(tab==="work"){var wk=await api("panel_work?select=*&order=sort");var tk2=wk.filter(function(x){return x.kind==="task"}),nt=wk.filter(function(x){return x.kind==="note"});
      var cnt={};tk2.forEach(function(x){cnt[x.status]=(cnt[x.status]||0)+1});
      var SC={"جاري":"run","مستني ردك":"wait","مركون":"park","خلص":"done"};
      body.appendChild(el("div",{class:"stats"},["جاري","مستني ردك","مركون","خلص"].map(function(k){return el("div",{class:"stat"},[el("b",{text:String(cnt[k]||0)}),el("span",{text:k})])})));
      ["جاري","مستني ردك","خلص","مركون"].forEach(function(k){var g=tk2.filter(function(x){return x.status===k});if(!g.length)return;body.appendChild(el("h2",{text:k+" ("+g.length+")"}));
        g.forEach(function(x){body.appendChild(el("div",{class:"wk"},[el("div",{class:"wh"},[el("b",{text:x.title}),el("span",{class:"bd "+SC[k],text:k})]),(x.next_at?(function(){var c=cdBadge(x.next_at);c.setAttribute("data-l",x.next_label||"");return c})():document.createTextNode("")),el("p",{},[el("span",{class:"lb",text:"اللي تم: "}),document.createTextNode(x.done||"-")]),el("p",{},[el("span",{class:"lb",text:"آخر تطور: "}),document.createTextNode(x.latest||"-")])]))})});
      cdStart();
      if(nt.length){body.appendChild(el("h2",{text:"حاجات مهمة"}));var ul=el("ul",{class:"nl"});nt.forEach(function(x){ul.appendChild(el("li",{text:x.done}))});body.appendChild(ul)}
      body.appendChild(el("p",{class:"note",text:"آخر تحديث للقائمة: "+(tk2[0]?tk2[0].updated:"-")+". القائمة لقطة بتتحدث لما المساعد يحدّثها، مش لحظية."}))}
    if(tab==="dash"){var ds=await api("panel_stats?select=*&order=sort");var PS=ds.filter(function(x){return x.kind==="plat"}),VS=ds.filter(function(x){return x.kind==="video"});
      var nf=function(n){return n==null?"-":Number(n).toLocaleString("en-US")};var today=cairoDay();
      var fresh=PS.filter(function(x){return x.as_of===today&&x.views!=null});var totV=0,totF=0;fresh.forEach(function(x){totV+=x.views});PS.forEach(function(x){totF+=x.followers||0});
      var best=fresh.slice().sort(function(a,b){return b.views-a.views})[0];
      var asof=PS.map(function(x){return x.as_of}).sort().slice(-1)[0];
      body.appendChild(el("div",{class:"stats"},[el("div",{class:"stat"},[el("b",{text:nf(totV)}),el("span",{text:"مشاهدات (المنصات المحدّثة اليوم)"})]),el("div",{class:"stat"},[el("b",{text:nf(totF)}),el("span",{text:"إجمالي المتابعين"})]),el("div",{class:"stat"},[el("b",{text:best?best.title:"-"}),el("span",{text:"أقوى منصة"})]),el("div",{class:"stat"},[el("b",{text:String(VS.filter(function(x){return x.plat==="yt"}).length)}),el("span",{text:"فيديوهات يوتيوب مقيسة"})])]));
      body.appendChild(el("h2",{text:"مقارنة المنصات (المشاهدات)"}));
      var mx=1;PS.forEach(function(x){if(x.views>mx)mx=x.views});
      var hb=function(label,val,w,tag,cls){var f=el("span",{class:"fill"+(cls?" "+cls:"")});f.style.width=Math.max(1,w)+"%";var r=el("div",{class:"hrow"},[el("span",{class:"hl",text:label}),el("span",{class:"htr"},[f]),el("span",{class:"hv",text:val})]);if(tag)r.appendChild(el("span",{class:"tag",text:tag}));return r};
      PS.slice().sort(function(a,b){return (b.views||0)-(a.views||0)}).forEach(function(x){body.appendChild(hb(x.title,x.views==null?"غير متاح":nf(x.views),x.views==null?0:Math.round(x.views/mx*100),x.as_of===today?"":"قراءة "+x.as_of,x.as_of===today?"":"old"))});
      body.appendChild(el("h2",{text:"المتابعين والمحتوى"}));
      var tb=el("div",{class:"tbl"});[["المنصة","المتابعين","المنشورات","المشاهدات","آخر قراءة"]].concat(PS.map(function(x){return [x.title,nf(x.followers),nf(x.items),x.views==null?"-":nf(x.views),x.as_of]})).forEach(function(r,i){var rr=el("div",{class:"tr"+(i?"":" th")});r.forEach(function(c){rr.appendChild(el("span",{text:c}))});tb.appendChild(rr)});body.appendChild(tb);
      var by={};VS.forEach(function(v){var o=by[v.key]||(by[v.key]={t:v.title,k:v.key,yt:null,tt1:null,tt2:null});o[v.plat]=v.views});
      var vids=Object.keys(by).map(function(k){var o=by[k];o.sum=(o.yt||0)+(o.tt1||0)+(o.tt2||0);return o}).sort(function(a,b){return b.sum-a.sum});
      body.appendChild(el("h2",{text:"أعلى الفيديوهات (يوتيوب + تيك توك)"}));
      var vm=vids.length?vids[0].sum:1;
      vids.slice(0,10).forEach(function(o,i){var wrap=el("div",{class:"hrow"},[el("span",{class:"hl",text:(i+1)+". "+o.t})]);var tr=el("span",{class:"htr"});
        [["yt","y"],["tt1","t1"],["tt2","t2"]].forEach(function(p){if(o[p[0]]){var f=el("span",{class:"fill "+p[1]});f.style.width=(o[p[0]]/vm*100)+"%";tr.appendChild(f)}});
        wrap.appendChild(tr);wrap.appendChild(el("span",{class:"hv",text:nf(o.sum)}));body.appendChild(wrap)});
      body.appendChild(el("p",{class:"legend"},[el("span",{class:"dot y"}),document.createTextNode(" يوتيوب  "),el("span",{class:"dot t1"}),document.createTextNode(" تيك توك القديم  "),el("span",{class:"dot t2"}),document.createTextNode(" تيك توك الجديد")]));
      body.appendChild(el("h2",{text:"نفس الفيديو على كل منصة"}));
      var mt=el("div",{class:"tbl"});[["الفيديو","يوتيوب","تيك توك القديم","تيك توك الجديد"]].forEach(function(r){var rr=el("div",{class:"tr th c4"});r.forEach(function(c){rr.appendChild(el("span",{text:c}))});mt.appendChild(rr)});
      vids.forEach(function(o){var rr=el("div",{class:"tr c4"});rr.appendChild(el("span",{text:o.t}));var m=Math.max(o.yt||0,o.tt1||0,o.tt2||0);["yt","tt1","tt2"].forEach(function(k){var c=el("span",{text:o[k]==null?"-":nf(o[k])});if(o[k]!=null&&o[k]===m&&m>0)c.className="best";rr.appendChild(c)});mt.appendChild(rr)});body.appendChild(mt);
      body.appendChild(el("p",{class:"note",text:"أرقام يوتيوب وتيك توك مقروءة من حسابات القناة يوم "+asof+". فيسبوك وإنستجرام وثريدز: المشاهدات من قراءة 1 ديسمبر (المتابعين اتحدّثوا). إكس مش بيعرض مشاهدات من غير اشتراك مدفوع. الأرقام لقطة وقت القراءة مش لحظية."}))}
    if(tab==="quiz"){var qf=el("form",{},[el("label",{text:"السؤال"}),el("input",{name:"q",required:"required",maxlength:"200"}),el("label",{text:"الاختيار 1"}),el("input",{name:"o0",required:"required",maxlength:"80"}),el("label",{text:"الاختيار 2"}),el("input",{name:"o1",required:"required",maxlength:"80"}),el("label",{text:"الاختيار 3"}),el("input",{name:"o2",required:"required",maxlength:"80"}),
        el("label",{text:"رقم الإجابة الصح"}),el("select",{name:"a"},[el("option",{value:"0",text:"1"}),el("option",{value:"1",text:"2"}),el("option",{value:"2",text:"3"})]),
        el("label",{text:"توضيح قصير"}),el("input",{name:"n",maxlength:"300"}),el("label",{text:"اسم المصدر"}),el("input",{name:"sn",required:"required",maxlength:"80"}),el("label",{text:"رابط المصدر (https)"}),el("input",{name:"su",required:"required",dir:"ltr"}),
        el("label",{text:"تاريخ العرض (اختياري)"}),el("input",{name:"d",type:"date",dir:"ltr"}),el("button",{type:"submit",text:"إضافة السؤال"}),el("p",{class:"err",id:"qerr"})]);
      qf.addEventListener("submit",async function(ev){ev.preventDefault();var u=qf.su.value.trim();if(!/^https:\/\//.test(u)){document.getElementById("qerr").textContent="رابط المصدر لازم يبدأ بـ https";return}
        try{await api("site_quiz",{method:"POST",prefer:"return=minimal",body:{q:qf.q.value,options:[qf.o0.value,qf.o1.value,qf.o2.value],answer:+qf.a.value,note:qf.n.value||null,source_name:qf.sn.value,source_url:u,day:qf.d.value||null,sort:Date.now()%1000000000}});panel("quiz")}catch(x){document.getElementById("qerr").textContent="تعذر الحفظ."}});
      body.appendChild(qf);var ql=await api("site_quiz?select=*&order=sort,id");body.appendChild(el("h2",{text:"الأسئلة ("+ql.length+")"}));
      ql.forEach(function(x){var r=row(x.q,"",x.options[x.answer]+" · "+(x.source_name||"")+(x.day?" · "+x.day:""));var db=el("button",{type:"button",class:"ghost",text:"حذف"});db.addEventListener("click",async function(){if(confirm("حذف السؤال؟")){await api("site_quiz?id=eq."+x.id,{method:"DELETE",prefer:"return=minimal"});panel("quiz")}});r.appendChild(db);body.appendChild(r)})}
    if(tab==="stats"){var st=await api("rpc/get_stats",{method:"POST",body:{}});var sv=function(a,b){return el("div",{class:"stat"},[el("b",{text:String(b==null?0:b)}),el("span",{text:a})])};
      var v=st.visitors||{},w=st.views||{};
      body.appendChild(el("div",{class:"stats"},[sv("زوار اليوم",v.today),sv("زوار 7 أيام",v.d7),sv("زوار 30 يوم",v.d30),sv("مشاهدات صفحات اليوم",w.today),sv("مشاهدات 7 أيام",w.d7),sv("مشاهدات 30 يوم",w.d30)]));
      var lst=function(t,a,k,n){body.appendChild(el("h2",{text:t}));if(!a||!a.length){body.appendChild(el("p",{class:"muted",text:"لسه مفيش بيانات."}));return}a.forEach(function(x){body.appendChild(row(x[k]||"-",String(x[n])))})};
      lst("أكتر الصفحات زيارة",st.pages,"p","n");lst("أكتر الفيديوهات ضغطًا",st.videos,"t","n");lst("الضغطات حسب المنصة",st.plats,"p","n");
      body.appendChild(el("h2",{text:"آخر 14 يوم (زوار)"}));var ds=st.days||[],mx=1;ds.forEach(function(x){if(x.u>mx)mx=x.u});
      var bars=el("div",{class:"bars"});ds.forEach(function(x){var b=el("div",{class:"bar",title:x.d+": "+x.u});b.style.height=Math.max(2,Math.round(x.u/mx*100))+"%";bars.appendChild(b)});body.appendChild(bars);
      body.appendChild(el("p",{class:"note",text:"العد مجهول بدون كوكيز. الزائر اللي مفعّل Do Not Track أو مانع التتبع مش بيتعد، وزياراتك وأنت داخل اللوحة مش بتتعد. الأرقام تقريبية."}))}
    if(tab==="post"){var pf=el("form",{},[el("label",{text:"النوع"}),el("select",{name:"k"},[el("option",{value:"fact",text:"معلومة"}),el("option",{value:"video",text:"فيديو"})]),el("label",{text:"العنوان"}),el("input",{name:"t",required:"required"}),el("label",{text:"النص"}),el("textarea",{name:"b",rows:"4"}),el("label",{text:"رابط (https فقط، اختياري)"}),el("input",{name:"u",dir:"ltr"}),el("button",{type:"submit",text:"نشر"}),el("p",{class:"err",id:"perr"})]);
      pf.addEventListener("submit",async function(ev){ev.preventDefault();var u=pf.u.value.trim();if(u&&!/^https:\/\//.test(u)){document.getElementById("perr").textContent="الرابط لازم يبدأ بـ https";return}
        await api("site_posts",{method:"POST",prefer:"return=minimal",body:{kind:pf.k.value,title:pf.t.value,body:pf.b.value||null,url:u||null}});location.hash="#/videos"});body.appendChild(pf)}
  }catch(e){body.appendChild(el("p",{class:"err",text:"حصل خطأ. جرب تخرج وتدخل تاني."}))}
}
var routes={"":home,"/":home,"/videos":videos,"/platforms":platforms,"/about":about,"/panel":function(){panel("log")}};
function route(){var h=location.hash.replace(/^#/,"")||"/";var key=h==="/"?"home":h.slice(1);
  document.querySelectorAll("#nav a").forEach(function(a){a.classList.toggle("on",a.getAttribute("data-r")===key)});
  (routes[h]||home)();window.scrollTo(0,0);if(h!=="/panel")track("view",{path:(h==="/"?"/":h).slice(0,80)})}
window.addEventListener("hashchange",route);route();
setInterval(function(){if(location.hash==="#/panel"&&!sess())route()},30000);
(function(){var n=0,t=0,b=document.querySelector(".brand");if(!b)return;
b.addEventListener("click",function(e){var now=Date.now();if(now-t>3000)n=0;t=now;n++;if(n>=5){n=0;e.preventDefault();location.hash="#/panel"}})})();
})();

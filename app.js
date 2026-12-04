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
function loading(){clear(app);app.appendChild(el("p",{class:"muted",text:"جاري التحميل..."}))}
function fail(){clear(app);app.appendChild(el("p",{class:"err",text:"مقدرناش نحمل البيانات. جرب تعمل تحديث للصفحة."}))}
function row(n,v,d){var r=el("div",{class:"row"},[el("b",{text:n})]);if(v)r.appendChild(el("span",{class:"v",text:v}));if(d)r.appendChild(el("span",{class:"d",text:d}));return r}

var PL=[["يوتيوب","https://www.youtube.com/channel/UCR62izgkSqFxdeSN948Io6w"],["تيك توك","https://www.tiktok.com/@fedwastafed_eg"],["إنستجرام","https://www.instagram.com/fedwastafed_eg/"],["فيسبوك","https://www.facebook.com/fedwastafed.eg"],["إكس","https://x.com/fedwastafed_eg"],["ثريدز","https://www.threads.com/@fedwastafed_eg"]];
function ytid(u){var m=/^https:\/\/(?:www\.)?(?:youtube\.com\/shorts\/|youtu\.be\/)([A-Za-z0-9_-]{11})/.exec(u||"");return m?m[1]:null}
async function home(){loading();
  var posts=[];try{posts=await api("site_posts?select=*&order=sort.desc.nullsfirst,id.desc&limit=6")}catch(e){return fail()}
  clear(app);
  var h=el("div",{class:"hero"},[el("h1",{text:"هل تعلم؟ معلومة في فيديو قصير"}),el("p",{text:"فيديوهات بالمصري عن حقائق ومعلومات بتفاجئك."}),
    el("div",{class:"chips"},[el("span",{class:"chip",text:"فيديوهين كل يوم"}),el("span",{class:"chip",text:"1 ظهرًا و9 مساءً بتوقيت مصر"})]),
    el("div",{class:"cta"},[el("a",{class:"btn",href:"#/videos",text:"شوف المحتوى"}),el("a",{class:"btn light",href:"#/platforms",text:"تابعنا"})])]);
  app.appendChild(h);
  app.appendChild(el("h2",{text:"آخر المنشور"}));
  var g=el("div",{class:"cards"});posts.forEach(function(p){g.appendChild(card(p))});app.appendChild(g);
  app.appendChild(el("p",{},[el("a",{href:"#/videos",text:"كل المحتوى"})]));
  app.appendChild(el("h2",{text:"تابعنا على"}));
  var pl=el("div",{class:"chips plat"});PL.forEach(function(x){pl.appendChild(el("a",{class:"chip link",href:x[1],target:"_blank",rel:"noopener noreferrer",text:x[0]}))});app.appendChild(pl)}
var PN=[["yt","يوتيوب"],["tt1","تيك توك"],["tt2","تيك توك 2"],["ig","إنستجرام"],["fb","فيسبوك"],["x","إكس"],["th","ثريدز"]];
var OK=/^https:\/\/(www\.youtube\.com|www\.tiktok\.com|www\.instagram\.com|(?:www\.)?facebook\.com|x\.com|www\.threads\.com)\//;
function card(p){var L=p.links||{},c=el("div",{class:"card"});var id=ytid(L.yt||p.url);
  var main=null;["yt","ig","fb","x","th","tt1","tt2"].forEach(function(k){if(!main&&L[k]&&OK.test(L[k]))main=L[k]});if(!main&&p.url&&/^https:\/\//.test(p.url))main=p.url;
  var th=el(main?"a":"div",{class:"thumb"+(id?"":" ph")});if(main){th.setAttribute("href",main);th.setAttribute("target","_blank");th.setAttribute("rel","noopener noreferrer");th.setAttribute("aria-label",p.title)}
  if(id)th.appendChild(el("img",{src:"https://i.ytimg.com/vi/"+id+"/hqdefault.jpg",alt:"",loading:"lazy"}));else th.appendChild(el("span",{class:"phtxt",text:p.title}));
  if(main)th.appendChild(el("span",{class:"play",text:"\u25B6"}));c.appendChild(th);
  c.appendChild(el("h3",{text:p.title}));if(p.body)c.appendChild(el("p",{text:p.body}));
  var ch=el("div",{class:"links"});PN.forEach(function(n){if(L[n[0]]&&OK.test(L[n[0]]))ch.appendChild(el("a",{class:"lk",href:L[n[0]],target:"_blank",rel:"noopener noreferrer",text:n[1]}))});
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
function loginView(msg){clear(app);app.appendChild(hero("لوحة التحكم","خاصة بصاحب الموقع. الدخول بالإيميل وكلمة السر ثم كود التحقق."));
  var err=el("p",{class:"err",text:msg||""});
  var em=el("input",{type:"email",autocomplete:"username",required:"required",dir:"ltr"});
  var pw=el("input",{type:"password",autocomplete:"current-password",required:"required",dir:"ltr"});
  var f=el("form",{},[el("label",{text:"الإيميل"}),em,el("label",{text:"كلمة السر"}),pw,el("button",{type:"submit",text:"دخول"}),err]);
  f.addEventListener("submit",async function(ev){ev.preventDefault();err.textContent="";
    var L=lockLeft();if(L){err.textContent="محاولات كتير. استنى "+Math.ceil(L/60000)+" دقيقة.";return}
    try{var r=await fetch(C.url+"/auth/v1/token?grant_type=password",{method:"POST",headers:{apikey:C.key,"Content-Type":"application/json"},body:JSON.stringify({email:em.value.trim(),password:pw.value})});
      var j=await r.json();if(!r.ok||!j.access_token){failed();err.textContent="الإيميل أو كلمة السر غلط.";return}
      pw.value="";await mfaStep(j)}catch(e){err.textContent="حصل خطأ في الاتصال."}});
  app.appendChild(f)}
var tabs=[["log","سجل المنفذ"],["tasks","المهام الدورية"],["accounts","الحسابات"],["open","المعلّق"],["post","نشر محتوى"]];
async function panel(tab){
  var tk=await token();if(!tk||aal(tk)!=="aal2")return loginView();
  tab=tab||"log";clear(app);app.appendChild(hero("لوحة التحكم","الحسابات والمهام والمنفذ. بدون أي باسوردات."));
  var bar=el("div",{class:"tabs"});tabs.forEach(function(t){var b=el("button",{type:"button",text:t[1],class:t[0]===tab?"on":""});b.addEventListener("click",function(){panel(t[0])});bar.appendChild(b)});
  var out=el("button",{type:"button",class:"ghost",text:"خروج"});out.addEventListener("click",function(){setSess(null);loginView()});bar.appendChild(out);
  app.appendChild(bar);var body=el("div");app.appendChild(body);
  try{
    if(tab==="log"){var l=await api("panel_log?select=*&order=created_at.desc");
      var f=el("form",{},[el("label",{text:"مهمة جديدة"}),el("input",{name:"t",required:"required"}),el("label",{text:"تفاصيل"}),el("input",{name:"d"}),el("button",{type:"submit",text:"إضافة للسجل"})]);
      f.addEventListener("submit",async function(ev){ev.preventDefault();await api("panel_log",{method:"POST",prefer:"return=minimal",body:{title:f.t.value,detail:f.d.value}});panel("log")});
      body.appendChild(f);body.appendChild(el("h2",{text:"المنفذ (الأحدث أولًا)"}));l.forEach(function(x){body.appendChild(row(x.title,"",(x.detail?x.detail+" · ":"")+fmt(x.created_at)))})}
    if(tab==="tasks"){var t=await api("panel_tasks?select=*&order=sort");t.forEach(function(x){body.appendChild(row(x.name,x.schedule,x.detail))})}
    if(tab==="accounts"){var a=await api("panel_accounts?select=*&order=sort");var last="";a.forEach(function(x){if(x.grp!==last){last=x.grp;body.appendChild(el("h2",{text:x.grp}))}body.appendChild(row(x.name,x.handle,x.note))});
      body.appendChild(el("p",{class:"note",text:"الأسماء فقط. الباسوردات في الخزنة."}))}
    if(tab==="open"){var o=await api("panel_open?select=*&order=sort");o.forEach(function(x){body.appendChild(row(x.name,"",x.detail))})}
    if(tab==="post"){var pf=el("form",{},[el("label",{text:"النوع"}),el("select",{name:"k"},[el("option",{value:"fact",text:"معلومة"}),el("option",{value:"video",text:"فيديو"})]),el("label",{text:"العنوان"}),el("input",{name:"t",required:"required"}),el("label",{text:"النص"}),el("textarea",{name:"b",rows:"4"}),el("label",{text:"رابط (https فقط، اختياري)"}),el("input",{name:"u",dir:"ltr"}),el("button",{type:"submit",text:"نشر"}),el("p",{class:"err",id:"perr"})]);
      pf.addEventListener("submit",async function(ev){ev.preventDefault();var u=pf.u.value.trim();if(u&&!/^https:\/\//.test(u)){document.getElementById("perr").textContent="الرابط لازم يبدأ بـ https";return}
        await api("site_posts",{method:"POST",prefer:"return=minimal",body:{kind:pf.k.value,title:pf.t.value,body:pf.b.value||null,url:u||null}});location.hash="#/videos"});body.appendChild(pf)}
  }catch(e){body.appendChild(el("p",{class:"err",text:"حصل خطأ. جرب تخرج وتدخل تاني."}))}
}
var routes={"":home,"/":home,"/videos":videos,"/platforms":platforms,"/about":about,"/panel":function(){panel("log")}};
function route(){var h=location.hash.replace(/^#/,"")||"/";var key=h==="/"?"home":h.slice(1);
  document.querySelectorAll("#nav a").forEach(function(a){a.classList.toggle("on",a.getAttribute("data-r")===key)});
  (routes[h]||home)();window.scrollTo(0,0)}
window.addEventListener("hashchange",route);route();
setInterval(function(){if(location.hash==="#/panel"&&!sess())route()},30000);
(function(){var n=0,t=0,b=document.querySelector(".brand");if(!b)return;
b.addEventListener("click",function(e){var now=Date.now();if(now-t>3000)n=0;t=now;n++;if(n>=5){n=0;e.preventDefault();location.hash="#/panel"}})})();
})();

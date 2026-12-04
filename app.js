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

async function home(){loading();
  var posts=[];try{posts=await api("site_posts?select=*&order=published_at.desc&limit=6")}catch(e){return fail()}
  clear(app);app.appendChild(hero("هل تعلم؟ معلومة في فيديو قصير","فيديوهات بالمصري عن حقائق ومعلومات بتفاجئك. فيديوهين كل يوم، 1 ظهرًا و9 مساءً بتوقيت مصر."));
  app.appendChild(el("h2",{text:"آخر المنشور"}));
  var g=el("div",{class:"cards"});posts.forEach(function(p){g.appendChild(card(p))});app.appendChild(g);
  app.appendChild(el("p",{},[el("a",{href:"#/videos",text:"كل المحتوى"})]))}
function card(p){var c=el("div",{class:"card"},[el("h3",{text:p.title})]);if(p.body)c.appendChild(el("p",{text:p.body}));
  if(p.url&&/^https:\/\//.test(p.url)){c.appendChild(el("p",{},[el("a",{href:p.url,target:"_blank",rel:"noopener",text:"افتح"})]))}return c}
async function videos(){loading();var posts;try{posts=await api("site_posts?select=*&order=published_at.desc")}catch(e){return fail()}
  clear(app);app.appendChild(hero("المحتوى","كل الحقائق والفيديوهات اللي نزلت. الجديد بيتضاف هنا."));
  var g=el("div",{class:"cards"});posts.forEach(function(p){g.appendChild(card(p))});app.appendChild(g)}
async function platforms(){loading();var ps;try{ps=await api("site_platforms?select=*&order=sort")}catch(e){return fail()}
  clear(app);app.appendChild(hero("منصاتنا","تابعنا في أي مكان."));
  ps.forEach(function(p){var r=row(p.name,p.handle);if(p.url&&/^https:\/\//.test(p.url)){r.appendChild(el("a",{href:p.url,target:"_blank",rel:"noopener",text:"افتح الصفحة"}))}app.appendChild(r)});
  app.appendChild(el("p",{class:"note",text:"الاسم @fedwastafed_eg في معظم المنصات. على فيسبوك بنقطة بدل الشرطة التحتية."}))}
function about(){clear(app);app.appendChild(hero("عن فيد واستفيد","قناة معلومات بالمصري."));
  app.appendChild(el("p",{text:"كل فيديو قصير فيه معلومة واحدة واضحة."}));
  app.appendChild(el("p",{text:"الشغل بيتعمل بمساعدة أدوات ذكاء اصطناعي وبيتراجع قبل النشر."}))}

function loginView(){clear(app);app.appendChild(hero("لوحة التحكم","خاصة بصاحب الموقع. الدخول بالإيميل وكلمة السر."));
  var err=el("p",{class:"err"});
  var em=el("input",{type:"email",autocomplete:"username",required:"required",dir:"ltr"});
  var pw=el("input",{type:"password",autocomplete:"current-password",required:"required",dir:"ltr"});
  var f=el("form",{},[el("label",{text:"الإيميل"}),em,el("label",{text:"كلمة السر"}),pw,el("button",{type:"submit",text:"دخول"}),err]);
  f.addEventListener("submit",async function(ev){ev.preventDefault();err.textContent="";
    try{var r=await fetch(C.url+"/auth/v1/token?grant_type=password",{method:"POST",headers:{apikey:C.key,"Content-Type":"application/json"},body:JSON.stringify({email:em.value.trim(),password:pw.value})});
      var j=await r.json();if(!r.ok||!j.access_token){err.textContent="الإيميل أو كلمة السر غلط.";return}
      setSess({access_token:j.access_token,refresh_token:j.refresh_token,expires_at:j.expires_at});panel("log")}catch(e){err.textContent="حصل خطأ في الاتصال."}});
  app.appendChild(f)}
var tabs=[["log","سجل المنفذ"],["tasks","المهام الدورية"],["accounts","الحسابات"],["open","المعلّق"],["post","نشر محتوى"]];
async function panel(tab){
  if(!(await token()))return loginView();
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

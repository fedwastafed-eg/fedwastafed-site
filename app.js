(function(){
"use strict";
var C=window.SITE_CFG, app=document.getElementById("app");
try{localStorage.removeItem("ooz_session");localStorage.removeItem("fwa_session")}catch(e){}
function el(tag,attrs,kids){var e=document.createElement(tag);for(var k in (attrs||{})){if(k==="class")e.className=attrs[k];else if(k==="text")e.textContent=attrs[k];else e.setAttribute(k,attrs[k])}(kids||[]).forEach(function(c){e.appendChild(typeof c==="string"?document.createTextNode(c):c)});return e}
function clear(n){while(n.firstChild)n.removeChild(n.firstChild)}
async function api(path,opt){opt=opt||{};
  var h={apikey:C.key,Authorization:"Bearer "+C.key,"Content-Type":"application/json"};
  if(opt.prefer)h.Prefer=opt.prefer;
  var r=await fetch(C.url+"/rest/v1/"+path,{method:opt.method||"GET",headers:h,body:opt.body?JSON.stringify(opt.body):undefined});
  if(!r.ok)throw new Error("HTTP "+r.status);
  return opt.prefer==="return=minimal"?null:r.json()}
var NS="http://www.w3.org/2000/svg";
var ICONS={sun:"M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z|M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",moon:"M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z",eye:"M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z|M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",users:"M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2|M9 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z|M23 21v-2a4 4 0 0 0-3-3.9|M16 3.1a4 4 0 0 1 0 7.8",trophy:"M8 21h8M12 17v4|M7 4h10v5a5 5 0 0 1-10 0z|M17 5h3v2a3 3 0 0 1-3 3|M7 5H4v2a3 3 0 0 0 3 3",film:"M4 2h16a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z|M7 2v20M17 2v20M2 12h20M2 7h5M2 17h5M17 17h5M17 7h5",clock:"M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z|M12 6v6l4 2",file:"M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z|M14 2v6h6|M16 13H8M16 17H8M10 9H8",repeat:"M17 1l4 4-4 4|M3 11V9a4 4 0 0 1 4-4h14|M7 23l-4-4 4-4|M21 13v2a4 4 0 0 1-4 4H3",inbox:"M22 12h-6l-2 3h-4l-2-3H2|M5.5 5.1L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.8 4H7.2a2 2 0 0 0-1.7 1.1z",help:"M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z|M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3|M12 17h.01",brief:"M4 7h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z|M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16",grid:"M3 3h7v7H3z|M14 3h7v7h-7z|M14 14h7v7h-7z|M3 14h7v7H3z",trend:"M23 6l-9.5 9.5-5-5L1 18|M17 6h6v6",edit:"M12 20h9|M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z",check:"M20 6L9 17l-5-5",refresh:"M23 4v6h-6|M1 20v-6h6|M3.5 9a9 9 0 0 1 14.9-3.4L23 10|M1 14l4.6 4.4A9 9 0 0 0 20.5 15",link:"M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7|M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7",chev:"M6 9l6 6 6-6",alert:"M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z|M12 9v4|M12 17h.01",out:"M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4|M16 17l5-5-5-5|M21 12H9"};
ICONS.search="M11 3a8 8 0 1 0 0 16 8 8 0 0 0 0-16z|M21 20.3l-4.3-4.3";
function ico(n){var s=document.createElementNS(NS,"svg");s.setAttribute("viewBox","0 0 24 24");s.setAttribute("class","ico");s.setAttribute("aria-hidden","true");(ICONS[n]||"").split("|").forEach(function(d){var p=document.createElementNS(NS,"path");p.setAttribute("d",d);s.appendChild(p)});return s}
function navIcons(){var M={home:"grid",videos:"film",platforms:"users",about:"help"};document.querySelectorAll("#nav a").forEach(function(a){var k=a.getAttribute("data-r");if(!M[k]||a.querySelector("svg.ico"))return;a.insertBefore(ico(M[k]),a.firstChild)})}
navIcons();
function theme(){var t=null;try{t=localStorage.getItem("fwa_theme")}catch(e){}return t==="dark"?"dark":"light"}
function applyTheme(t){document.documentElement.setAttribute("data-theme",t);var m=document.querySelector("meta[name=theme-color]");if(m)m.setAttribute("content",t==="dark"?"#2a1015":"#b3202b");var b=document.getElementById("theme");if(b){while(b.firstChild)b.removeChild(b.firstChild);b.appendChild(ico(t==="dark"?"sun":"moon"));b.setAttribute("aria-label",t==="dark"?"التبديل للوضع الفاتح":"التبديل للوضع الداكن");b.setAttribute("title",t==="dark"?"الوضع الفاتح":"الوضع الداكن")}}
applyTheme(theme());
(function(){var b=document.getElementById("theme");if(b)b.addEventListener("click",function(){var t=theme()==="dark"?"light":"dark";try{localStorage.setItem("fwa_theme",t)}catch(e){}applyTheme(t)})})();
function fmtS(d){try{return new Date(d).toLocaleString("ar-EG",{dateStyle:"medium",timeStyle:"short",timeZone:"Africa/Cairo"})}catch(e){return d}}
function fmtA(d){if(!d)return"-";var v=String(d);if(v.indexOf("T")>0)return fmtS(v);try{return new Date(v+"T12:00:00").toLocaleDateString("ar-EG",{day:"numeric",month:"long",timeZone:"Africa/Cairo"})}catch(e){return v}}
function readLabel(x){var e=(x&&x.extra)||{};var r=e.read||{};return fmtA(r.at||(x&&x.as_of))}
var META=null;
async function meta(){try{var r=await api("site_meta?select=*");var o={};r.forEach(function(x){o[x.key]=x.at});META=o}catch(e){META=META||{}}return META}
async function pubUpd(){var m=await meta(),u=document.getElementById("upd");if(!u)return;while(u.firstChild)u.removeChild(u.firstChild);if(m.links_at){u.appendChild(ico("refresh"));u.appendChild(document.createTextNode("آخر تحديث للروابط والمحتوى: "+fmtS(m.links_at)))}u.appendChild(el("span",{class:"nx"},[ico("clock"),document.createTextNode(" التحديث الجاي "),cdBadge("23:30")]));cdStart()}
function fmt(d){try{return new Date(d).toLocaleString("ar-EG",{dateStyle:"full",timeStyle:"short",timeZone:"Africa/Cairo"})}catch(e){return d}}
function shortD(s){try{return new Date(String(s)+"T12:00:00").toLocaleDateString("ar-EG",{day:"numeric",month:"long",timeZone:"Africa/Cairo"})}catch(e){return s}}
function hero(t,p){return el("div",{class:"hero"},[el("h1",{text:t}),el("p",{text:p})])}
function loading(){clear(app);app.appendChild(el("div",{class:"sk h"}));var g=el("div",{class:"cards"});for(var i=0;i<4;i++)g.appendChild(el("div",{class:"sk c"}));app.appendChild(g)}
var SEEN=false;
function track(kind,o){try{if(navigator.doNotTrack==="1")return;o=o||{};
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
function fail(){clear(app);var b=el("button",{type:"button"},[ico("refresh"),"حاول تاني"]);b.addEventListener("click",function(){route()});app.appendChild(el("p",{class:"err",text:"مقدرناش نحمل البيانات."}));app.appendChild(b)}
function row(n,v,d){var r=el("div",{class:"row"},[el("b",{text:n})]);if(v)r.appendChild(el("span",{class:"v",text:v}));if(d)r.appendChild(el("span",{class:"d",text:d}));return r}

var PL=[["يوتيوب","https://www.youtube.com/channel/UCR62izgkSqFxdeSN948Io6w"],["تيك توك","https://www.tiktok.com/@fedwastafed_eg"],["إنستجرام","https://www.instagram.com/fedwastafed_eg/"],["فيسبوك","https://www.facebook.com/fedwastafed.eg"],["إكس","https://x.com/fedwastafed_eg"],["إكس 2","https://x.com/fedwastafedeg1"],["ثريدز","https://www.threads.com/@fedwastafed_eg"]];
function ytid(u){var m=/^https:\/\/(?:www\.)?(?:youtube\.com\/shorts\/|youtu\.be\/)([A-Za-z0-9_-]{11})/.exec(u||"");return m?m[1]:null}

/* ---------- تطبيق One: نسخة واحدة بتتقرا من version.json ---------- */
var ONE_URL="https://one-social.pages.dev/version.json";
var ONE_APK="https://one-social.pages.dev/one-1.0.0.apk";
function oneSize(b){if(!b||isNaN(b))return "";var kb=b/1024;return (kb>=1024?(kb/1024).toFixed(1)+" ميجا":Math.round(kb)+" كيلو")}
function oneDate(d){if(!d)return "";var p=String(d).slice(0,10).split("-");return p.length===3?(+p[2])+" / "+(+p[1])+" / "+p[0]:String(d)}
function oneCard(){
  var box=el("div",{class:"one-card"});
  var h=el("div",{class:"one-head"},[el("b",{class:"one-name",text:"تطبيق One"})]);
  var meta=el("p",{class:"one-meta",text:"بيقرا النسخة من المصدر…"});
  var notes=el("p",{class:"one-notes"});
  var btn=el("a",{class:"btn",href:ONE_APK,rel:"noopener noreferrer",download:"one-1.0.0.apk",text:"نزّل الـAPK"});
  box.appendChild(h);box.appendChild(meta);box.appendChild(notes);box.appendChild(btn);
  function paint(v){
    if(!v||!v.version){meta.textContent="مقدرناش نقرا بيانات النسخة دلوقتي.";return}
    var bits=["الإصدار "+v.version];
    if(v.size)bits.push(oneSize(v.size));
    if(v.date)bits.push(oneDate(v.date));
    meta.textContent=bits.join(" · ");
    notes.textContent=v.notes||"";
    if(v.url&&/^https:\/\//.test(v.url)){btn.setAttribute("href",v.url);btn.setAttribute("download","one-"+v.version+".apk")}
    box.setAttribute("data-version",v.version);
  }
  var last=null;
  function pull(){
    fetch(ONE_URL+"?t="+Date.now(),{cache:"no-store"}).then(function(r){if(!r.ok)throw new Error("http");return r.json()})
      .then(function(v){var key=JSON.stringify(v);if(key!==last){last=key;paint(v)}})
      .catch(function(){if(!last){meta.textContent="مقدرناش نقرا بيانات النسخة دلوقتي."}});
  }
  pull();setInterval(pull,60000);
  return box;
}

async function home(){loading();
  var posts=[];try{posts=await api("site_posts?select=*&kind=neq.hidden&order=sort.desc.nullsfirst,id.desc&limit=6")}catch(e){return fail()}
  await numsMap();
  clear(app);
  var h=el("div",{class:"hero big"},[el("span",{class:"logo lg",role:"img","aria-label":"شعار فيد واستفيد"}),el("div",{},[el("h1",{text:"هل تعلم؟ معلومة في فيديو قصير"}),el("p",{text:"فيديوهات بالمصري عن حقائق ومعلومات بتفاجئك."}),
    el("div",{class:"chips"},[el("span",{class:"chip",text:"معلومة في دقيقة"}),el("span",{class:"chip",text:"محتوى بالمصري"})]),
    el("div",{class:"cta"},[el("a",{class:"btn light",href:"#/videos",text:"شوف المحتوى"}),el("a",{class:"btn",href:"#/platforms",text:"تابعنا"})])])]);
  app.appendChild(h);app.appendChild(oneCard());var qc=await quizCard();if(qc)app.appendChild(qc);
  app.appendChild(el("h2",{text:"آخر المنشور"}));
  var g=el("div",{class:"cards"});posts.forEach(function(p){g.appendChild(card(p))});app.appendChild(g);
  app.appendChild(el("p",{},[el("a",{href:"#/videos",text:"كل المحتوى"})]));
  app.appendChild(el("h2",{text:"تابعنا على"}));
  var pl=el("div",{class:"plats"});PL.forEach(function(x){pl.appendChild(el("div",{class:"pcard"},[el("b",{text:x[0]}),el("a",{class:"btn sm","data-pl":"profile","data-vt":x[0],href:x[1],target:"_blank",rel:"noopener noreferrer",text:"تابع"})]))});app.appendChild(pl)}
var PN=[["yt","يوتيوب"],["tt1","تيك توك"],["tt2","تيك توك 2"],["ig","إنستجرام"],["fb","فيسبوك"],["x","إكس"],["x2","إكس 2"],["th","ثريدز"]];
var OK=/^https:\/\/(www\.youtube\.com|www\.tiktok\.com|www\.instagram\.com|(?:www\.)?facebook\.com|x\.com|www\.threads\.com)\//;
var NUMS={};
var SHOW_NUMS=false; /* numbers stay off the public site (3:38 AM decision). Code kept, switch on when asked. */
async function numsMap(){if(!SHOW_NUMS)return NUMS;try{var r=await api("site_video_numbers?select=title,plat,views,as_of");var o={};(r||[]).forEach(function(x){if(x.views==null)return;(o[x.title]=o[x.title]||[]).push(x)});NUMS=o}catch(e){NUMS=NUMS||{}}return NUMS}
var NSTOP={"تعرف":1,"إن":1,"ايه":1,"إيه":1,"ازاي":1,"إزاي":1,"في":1,"من":1,"على":1,"عن":1,"مع":1,"اللي":1,"هو":1,"هي":1,"ده":1,"دي":1,"كل":1,"بعد":1,"قبل":1,"بين":1};
function nnorm(x){return String(x||"").replace(/[^0-9A-Za-z\u0600-\u06FF]+/g,"").toLowerCase()}
function ntoks(x){return String(x||"").replace(/[^0-9A-Za-z\u0600-\u06FF]+/g," ").trim().split(/\s+/).filter(function(t){return t.length>1&&!NSTOP[t]})}
function numsFor(t){if(!t)return null;if(NUMS[t])return NUMS[t];var k=nnorm(t),keys=Object.keys(NUMS),c=[];
 keys.forEach(function(q){var qk=nnorm(q);if(k&&qk&&(qk.indexOf(k)>-1||k.indexOf(qk)>-1)){c.push(q);return}
  var T=ntoks(t),B=ntoks(q);if(!T.length||!B.length)return;var sh=T.length<=B.length?T:B,lo=T.length<=B.length?B:T,ok=true;
  sh.forEach(function(x){if(lo.indexOf(x)<0)ok=false});if(ok)c.push(q)});
 return c.length===1?NUMS[c[0]]:null}
function card(p){var L=p.links||{},c=el("div",{class:"card"});var id=ytid(L.yt||p.url);
  var RM=p.links_removed||{};var main=null;["yt","ig","fb","x","th","tt1","tt2"].forEach(function(k){if(!main&&L[k]&&OK.test(L[k])&&!RM[k])main=L[k]});if(!main&&p.url&&/^https:\/\//.test(p.url))main=p.url;
  var th=el(main?"a":"div",{class:"thumb"+(id?"":" ph")});if(main){th.setAttribute("href",main);th.setAttribute("target","_blank");th.setAttribute("rel","noopener noreferrer");th.setAttribute("aria-label",p.title);th.setAttribute("data-pl","main");th.setAttribute("data-vt",p.title)}
  if(id)th.appendChild(el("img",{src:"https://i.ytimg.com/vi/"+id+"/hqdefault.jpg",alt:"",loading:"lazy"}));else th.appendChild(el("span",{class:"phtxt",text:p.title}));
  if(main)th.appendChild(el("span",{class:"play",text:"\u25B6"}));c.appendChild(th);
  c.appendChild(el("h3",{text:p.title}));if(p.body)c.appendChild(el("p",{text:p.body}));
  var NN=SHOW_NUMS?numsFor(p.title):null;
  if(NN&&NN.length){var nrow=el("div",{class:"nums"}),rows=NN.slice().sort(function(a,b){return (b.views||0)-(a.views||0)});
    var dts=rows.map(function(x){return String(x.as_of||"").slice(0,10)}).filter(function(v,i,a){return v&&a.indexOf(v)===i}).sort();
    rows.forEach(function(x){var chip=el("span",{class:"nchip"},[el("i",{class:"dot p-"+x.plat}),document.createTextNode(" "+(PSN[x.plat]||x.plat)+" "+nfm(x.views))]);
      if(dts.length>1&&x.as_of)chip.appendChild(el("span",{style:"font-size:10.5px;opacity:.6",text:" \u00b7 "+fmtA(x.as_of)}));
      nrow.appendChild(chip)});
    if(dts.length===1)nrow.appendChild(el("span",{class:"ndt",text:"\u0642\u0631\u0627\u0621\u0629 "+fmtA(dts[0])}));
    c.appendChild(nrow)}
  var ch=el("div",{class:"links"});PN.forEach(function(n){if(L[n[0]]&&OK.test(L[n[0]])){if(RM[n[0]]){var gs=el("span",{class:"lk",text:n[1]+" · "+RM[n[0]]});gs.style.opacity=".55";gs.style.textDecoration="line-through";gs.setAttribute("aria-label",n[1]+": "+RM[n[0]]);ch.appendChild(gs)}else ch.appendChild(el("a",{class:"lk","data-pl":n[0],"data-vt":p.title,href:L[n[0]],target:"_blank",rel:"noopener noreferrer",text:n[1]}))}});
  if(ch.childNodes.length)c.appendChild(ch);return c}
var ORD="site_posts?select=*&kind=neq.hidden&order=sort.desc.nullsfirst,id.desc";
async function videos(){loading();var posts;try{posts=await api(ORD)}catch(e){return fail()}
  await numsMap();
  clear(app);app.appendChild(hero("المحتوى","كل فيديو بيفتح على المنصة نفسها. اختار المنصة اللي تحبها."));
  var bar=el("div",{class:"filters"}),g=el("div",{class:"cards"}),curK="";
  var s=el("input",{type:"search",class:"srch",placeholder:"دوّر على فيديو بالعنوان",dir:"rtl","aria-label":"بحث في الفيديوهات"});
  var srow=el("div",{class:"search"},[ico("search"),s]);
  function show(){var k=curK,q=(s.value||"").trim();g.textContent="";
    posts.filter(function(p){if(k&&!(p.links&&p.links[k]))return false;if(!q)return true;return (p.title||"").indexOf(q)>-1||((p.body||"").indexOf(q)>-1)}).forEach(function(p){g.appendChild(card(p))});
    if(!g.childNodes.length)g.appendChild(el("p",{class:"note",text:"مفيش نتايج للبحث ده."}));
    [].forEach.call(bar.children,function(b){b.classList.toggle("on",b.getAttribute("data-k")===curK)})}
  [["","الكل"]].concat(PN).forEach(function(n){var b=el("button",{type:"button",class:"fl","data-k":n[0],text:n[1]});b.addEventListener("click",function(){curK=n[0];show()});bar.appendChild(b)});
  s.addEventListener("input",show);
  app.appendChild(srow);app.appendChild(bar);app.appendChild(g);show()}
async function platforms(){loading();var ps;try{ps=await api("site_platforms?select=*&order=sort")}catch(e){return fail()}
  clear(app);app.appendChild(hero("منصاتنا","تابعنا في أي مكان."));
  ps.forEach(function(p){var r=row(p.name,p.handle);if(p.url&&/^https:\/\//.test(p.url)){r.appendChild(el("a",{class:"btn sm",href:p.url,target:"_blank",rel:"noopener noreferrer",text:"افتح الصفحة"}))}app.appendChild(r)});
  app.appendChild(oneCard());
  app.appendChild(el("p",{class:"note",text:"الاسم @fedwastafed_eg في معظم المنصات. على فيسبوك بنقطة بدل الشرطة التحتية."}))}
function about(){clear(app);app.appendChild(hero("عن فيد واستفيد","قناة معلومات بالمصري."));
  app.appendChild(el("p",{text:"كل فيديو قصير فيه معلومة واحدة واضحة."}));
  app.appendChild(el("p",{text:"الشغل بيتعمل بمساعدة أدوات ذكاء اصطناعي وبيتراجع قبل النشر."}))}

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
var PSN={yt:"يوتيوب",tt1:"تيك توك قديم",tt2:"تيك توك جديد",fb:"فيسبوك",ig:"إنستجرام",x:"إكس 1",x2:"إكس 2",th:"ثريدز"};
function nfm(n){return n==null?"-":Number(n).toLocaleString("en-US")}
var routes={"":home,"/":home,"/videos":videos,"/platforms":platforms,"/about":about};
function route(){var h=location.hash.replace(/^#/,"")||"/";var key=h==="/"?"home":h.slice(1);
  document.querySelectorAll("#nav a").forEach(function(a){a.classList.toggle("on",a.getAttribute("data-r")===key)});
  (routes[h]||home)();window.scrollTo(0,0);track("view",{path:(h==="/"?"/":h).slice(0,80)})}
window.addEventListener("hashchange",route);route();pubUpd();setInterval(pubUpd,600000);
function setHH(){var h=document.querySelector(".top");if(h)document.documentElement.style.setProperty("--hh",h.offsetHeight+"px")}
setHH();window.addEventListener("resize",setHH);if(window.ResizeObserver){try{new ResizeObserver(setHH).observe(document.querySelector(".top"))}catch(e){}}
})();

(function(){
  var STAGES=[["idea","فكرة"],["script","سكربت"],["voiceover","ناراسيون"],["render","مونتاج"],["qa","فحص جودة"],["approved","معتمد"],["published","منشور"]];
  var old=document.getElementById("videos-body"); if(old) old.remove();
  var btn=document.getElementById("videos-btn");
  if(btn){var nb=btn.cloneNode(true); btn.parentNode.replaceChild(nb,btn); btn=nb;}
  var sheet=document.getElementById("vsheet"); if(!sheet) return;
  var box=document.createElement("div"); box.id="videos2-body";
  var close=document.getElementById("vsheet-close");
  sheet.insertBefore(box, close||null);
  var st=document.createElement("style");
  st.textContent=".vtable{width:100%;border-collapse:collapse;font-size:13px;table-layout:fixed}.vtable th{font-weight:600;opacity:.6;font-size:11px;text-align:right;padding:4px 6px;border-bottom:1px solid rgba(255,255,255,.12)}.vtable td{padding:6px;border-bottom:1px solid rgba(255,255,255,.06);vertical-align:middle}.vtable .vn{width:26px;font-variant-numeric:tabular-nums;opacity:.75}.vtable .vt{width:26%;overflow-wrap:anywhere}.vtable .vs{width:22%}.vtable .vs.off{opacity:.55}.vtable .vw{width:22%;font-size:11px;opacity:.7}.vtable .vl{width:52px;text-align:left}.vtable .vempty td{opacity:.5}";
  document.head.appendChild(st);
  var data=null;
  function fmt(iso){try{return new Date(iso).toLocaleString("ar-EG-u-nu-latn",{hour:"2-digit",minute:"2-digit",day:"numeric",month:"short"});}catch(e){return "";}}
  function age(iso){if(!iso)return "";var m=Math.floor((Date.now()-new Date(iso).getTime())/60000);if(!isFinite(m))return "";if(m<60)return "قبل "+Math.max(1,m)+" دقيقة";var h=Math.floor(m/60);if(h<48)return "قبل "+h+" ساعة";return "قبل "+Math.floor(h/24)+" يوم";}
  function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c];});}
  function render(){
    var body=document.getElementById("videos2-body"); if(!body) return;
    var pill=document.getElementById("vids-pill");
    if(!data||!Array.isArray(data.videos)){body.innerHTML='<div class="pbanner bad">لا يوجد ملف حالات بعد. ما في حالة مخترعة.</div>'; if(pill)pill.textContent="غير متوفر"; return;}
    if(pill)pill.textContent=data.updated_at?age(data.updated_at):"بلا حالة";
    var rows=data.videos.map(function(v){
      var has=!!v.stage;
      var state=has?esc(v.stage_ar||v.stage):"ما بلّشت";
      var when=v.stage_at?fmt(v.stage_at):"—";
      var link=v.link?'<a href="'+esc(v.link)+'" target="_blank" rel="noopener">الرابط</a>':"—";
      return '<tr class="vrow'+(has?'':' vempty')+'"><td class="vn">'+v.n+'</td><td class="vt">'+(v.tool?esc(v.tool):"—")+'</td><td class="vs'+(has?'':' off')+'">'+state+'</td><td class="vw">'+when+'</td><td class="vl">'+link+'</td></tr>';
    }).join("");
    body.innerHTML='<table class="vtable" dir="rtl"><thead><tr><th>#</th><th>الأداة</th><th>الحالة</th><th>آخر تحديث</th><th>الرابط</th></tr></thead><tbody>'+rows+'</tbody></table><div class="pfoot">كل حالة مكتوبة من تقرير الوكيل اللي عمل الخطوة. «ما بلّشت» يعني ما في وكيل بلّش هالفيديو بعد — ما في حالة مخترعة.</div>';
  }
  async function poll(){try{var r=await fetch("data/videos.json?t="+Date.now(),{cache:"no-store"});data=await r.json();}catch(e){data=null;} if(sheet&&!sheet.classList.contains("hidden"))render();}
  if(btn) btn.addEventListener("click",function(){sheet.classList.remove("hidden"); var ov=document.getElementById("sheet-overlay"); if(ov)ov.classList.remove("hidden"); render();});
  poll(); setInterval(poll,15000);
})();

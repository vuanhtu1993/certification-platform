(function(){
  "use strict";
  var D = window.LEARN || {certs:{},questions:[],labs:[],fcs:{},handson:{}};
  var QIDX = {}; (D.questions||[]).forEach(function(q){ QIDX[q.id]=q; });
  var _inflight = {}, _qLoaded = {}, _fcLoaded = {}, _manifestLoaded = !!(D.labs && D.labs.length);
  var worker=navigator.serviceWorker, earlyLoads=new Set();
  function cacheEarlyLoads(){
    if(!worker.controller) return;
    earlyLoads.forEach(function(url){
      fetch(url, {cache:"no-cache"}).catch(function(){});
    });
    earlyLoads.clear();
  }
  if(worker && !worker.controller) worker.addEventListener("controllerchange", cacheEarlyLoads, {once:true});

  function fetchJSON(url){
    if(_inflight[url]) return _inflight[url];
    // The worker precaches the manifest. Replay only other data loaded before it took control.
    var startedWithoutController=worker && !worker.controller && url!=="data/manifest.json";
    _inflight[url]=fetch(url, {cache:"no-cache"}).then(function(r){
      if(!r.ok) throw new Error("HTTP "+r.status+" for "+url);
      return r.json();
    }).then(function(data){
      if(startedWithoutController){
        earlyLoads.add(url);
        cacheEarlyLoads();
      }
      return data;
    }).finally(function(){
      delete _inflight[url];
    });
    return _inflight[url];
  }
  function ensureManifest(){
    if(_manifestLoaded) return Promise.resolve();
    return fetchJSON("data/manifest.json").then(function(m){
      D.certs=m.certs||{}; D.handson=m.handson||{}; D.labs=m.labs||[];
      _manifestLoaded=true;
    });
  }
  function ensureQuestions(cert){
    if(_qLoaded[cert]) return Promise.resolve();
    return fetchJSON("data/"+cert+"/questions.json").then(function(qs){
      if(!_qLoaded[cert]){
        qs.forEach(function(q){ if(!QIDX[q.id]){ QIDX[q.id]=q; D.questions.push(q); } });
        _qLoaded[cert]=true;
      }
    });
  }
  function ensureAllQuestions(){
    var certs=Object.keys(D.certs||{});
    return Promise.all(certs.map(ensureQuestions));
  }
  function ensureFlashcards(cert){
    if(_fcLoaded[cert]) return Promise.resolve();
    return fetchJSON("data/"+cert+"/flashcards.json").then(function(fc){
      if(!_fcLoaded[cert]){
        D.fcs=D.fcs||{};
        Object.keys(fc).forEach(function(k){ D.fcs[k]=fc[k]; });
        _fcLoaded[cert]=true;
      }
    });
  }
  function ensureLab(cert, slug){
    var lab=D.labs.filter(function(l){ return l.cert===cert && l.slug===slug; })[0];
    var needLab=!lab || !lab._loaded;
    var pLab=needLab ? fetchJSON("data/"+cert+"/labs/"+slug+".json").then(function(full){
      full._loaded=true;
      var idx=D.labs.indexOf(lab);
      if(idx>=0) D.labs[idx]=full; else D.labs.push(full);
    }) : Promise.resolve();
    return Promise.all([pLab, ensureQuestions(cert)]);
  }
  function ensurePractice(cert){
    var pPrac=window.PRACTICE ? Promise.resolve() : fetchJSON("data/practice.json").then(function(p){ window.PRACTICE=p; });
    return Promise.all([pPrac, ensureQuestions(cert)]);
  }
  function ensureArchlab(){
    if(window.ARCHLAB_DATA) return Promise.resolve();
    return fetchJSON("data/tfa/archlab.json").then(function(d){ window.ARCHLAB_DATA=d; });
  }
  var renderId=0;
  function renderLoading(target, pending, lab){
    var id=renderId;
    var loading='<div class="loading-pane"><span role="status">'+L("Loading lesson data…","Đang tải dữ liệu…")+'</span></div>';
    target.innerHTML=lab ? '<div class="lab">'+renderRail(lab)+'<div class="lab-main">'+loading+'</div></div>' : loading;
    pending.then(function(){
      if(id===renderId) render();
    },function(){
      if(id!==renderId) return;
      var message=navigator.onLine===false
        ? L("This content is unavailable offline. Reconnect and try again.","Nội dung này chưa có ngoại tuyến. Hãy kết nối mạng rồi thử lại.")
        : L("Could not load this content. Check your connection and try again.","Không tải được nội dung. Hãy kiểm tra kết nối rồi thử lại.");
      target.querySelector(".loading-pane").innerHTML='<p role="alert">'+message+'</p>'
        +'<button class="btn primary" type="button" data-retry-load>'+L("Retry","Thử lại")+'</button> '
        +'<a class="btn link" href="index.html">'+L("Back to all certificates","Về tất cả chứng chỉ")+'</a>';
    });
  }
  var CERT_ORDER = ["ccdv","ccao","ccarp","ccarf","tfa"];
  // nhóm theo hãng: màn danh sách chỉ hiện một nhóm, đường dẫn là Tất cả chứng chỉ › nhóm › mã chứng chỉ
  var CERT_GROUPS = [
    {certs:["ccdv","ccao","ccarp","ccarf"], en:"Claude certificates", vi:"Chứng chỉ Claude", topic:"Claude"},
    {certs:["tfa"], en:"HashiCorp certificates", vi:"Chứng chỉ HashiCorp", topic:"Terraform"}
  ];
  function groupOf(c){ return CERT_GROUPS.filter(function(g){ return g.certs.indexOf(c)>=0; })[0]||CERT_GROUPS[0]; }
  var CERT_SHORT = {ccdv:"CCDV",ccao:"CCAO",ccarp:"CCAR-P",ccarf:"CCAR-F",tfa:"TFA"};
  var EXAM_COLOR = {ccdv:"#c98a2f",ccao:"#cc6b49",ccarp:"#8a5cc4",ccarf:"#974324",tfa:"#2f7f86"};

  var LS="learn-console-v1";
  function load(){ try{ return JSON.parse(localStorage.getItem(LS))||{}; }catch(e){ return {}; } }
  function save(){ try{ localStorage.setItem(LS,JSON.stringify(state)); }catch(e){} }
  var s0=load();
  // slugs: bài cuối đã mở của TỪNG đề (đổi đề rồi quay lại vẫn đúng bài); lần đầu vào thì mở trang tổng quan
  var state={ cert:s0.cert||"ccdv", slugs:s0.slugs||{}, lang:s0.lang||"en", theme:s0.theme||null,
    view:s0.view||(s0.cert?"labs":"home"), cardMode:s0.cardMode||"word", fcSpeak:!!s0.fcSpeak };
  if(s0.slug && !state.slugs[state.cert]) state.slugs[state.cert]=s0.slug;

  // câu đã trả lời (lần chọn ĐẦU TIÊN — dùng để tính điểm, không đổi khi làm lại): {id:{p, ok}} — lưu riêng để quay lại vẫn còn
  var ALS="learn-answers-v1";
  var answers=(function(){ try{ return JSON.parse(localStorage.getItem(ALS))||{}; }catch(e){ return {}; } })();
  function saveAns(){ try{ localStorage.setItem(ALS,JSON.stringify(answers)); }catch(e){} }
  // trạng thái làm lại khi chọn sai — chỉ để hiển thị, KHÔNG lưu (tải lại trang thì câu đang làm lại dở coi như mới,
  // điểm lần đầu ở answers[] không mất): attempt = lần chọn hiện tại, revealed = đã lộ đáp án đầy đủ (đúng, hoặc Xem đáp án).
  var attempt={}, revealed={};

  var railOpen={};          // domain nào trên thanh trái đang được mở thêm
  var railListOpen=false;   // màn hẹp: danh sách bài đang mở hay gập
  var figFit=false;         // màn hẹp: sơ đồ đang thu vừa khung hay giữ cỡ chữ đọc được
  var qJumpOpen=false;      // mục "③ Câu hỏi" trên thanh trái / thanh nhảy nhanh đang xổ ra ô nhảy số hay gập

  // animation demo: mặc định dừng nếu người dùng đặt "giảm chuyển động" trong hệ điều hành
  var animPaused = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion:reduce)").matches);

  // flashcard "known" progress lives in its own key so it doesn't bloat main state
  var KLS="learn-cards-v1";
  function loadKnown(){ try{ return JSON.parse(localStorage.getItem(KLS))||{}; }catch(e){ return {}; } }
  function saveKnown(){ try{ localStorage.setItem(KLS,JSON.stringify(known)); }catch(e){} }
  var known=loadKnown();
  // migrate old format ({key:1}) → spaced-repetition record {b:box, d:dueDay}
  Object.keys(known).forEach(function(k){ if(typeof known[k]==="number") known[k]={b:3,d:dayNum()+7}; });
  var IV=[0,1,3,7,16,35];   // days until next review, indexed by box; box>=3 (>=7 days) counts as "đã thuộc"
  var deck={ sig:null, queue:[], history:[], flip:false, follow:null };   // follow: khoá từ đang học, giữ lại khi đổi Theo từ ↔ Theo câu

  function isEN(){ return state.lang==="en"; }
  function L(en,vi){ return state.lang==="en"?en:vi; }
  function T(o){ if(o==null) return ""; if(typeof o==="string") return o; return o[state.lang]||o.en||o.vi||""; }
  function esc(t){ return String(t==null?"":t).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];}); }
  function rich(t){ return esc(t).replace(/`([^`\n]+)`/g,'<code class="ic">$1</code>'); }
  function shuffle(a){ for(var i=a.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)); var t=a[i];a[i]=a[j];a[j]=t; } return a; }
  function dayNum(){ var d=new Date(); return Math.floor((d.getTime()-d.getTimezoneOffset()*60000)/86400000); } // local day index
  function letters(arr){ return arr.slice().sort(function(a,b){return a-b;}).map(function(i){ return String.fromCharCode(65+i); }).join(", "); }

  // theme
  function applyTheme(){ if(state.theme) document.documentElement.setAttribute("data-theme",state.theme); else document.documentElement.removeAttribute("data-theme"); }
  applyTheme();
  document.getElementById("theme").onclick=function(){
    var dark=(state.theme==="dark")||(!state.theme&&matchMedia("(prefers-color-scheme:dark)").matches);
    state.theme=dark?"light":"dark"; applyTheme(); save();
    var f=document.getElementById("pv-frame");
    try{ if(f&&f.contentDocument) f.contentDocument.documentElement.setAttribute("data-theme",state.theme); }catch(e){}
  };
  Array.prototype.forEach.call(document.querySelectorAll("#langsw button"),function(b){
    b.onclick=function(){ var l=b.getAttribute("data-l"); if(state.lang===l) return; if(ql) ql.switchTo(l,true); else { state.lang=l; save(); render(); } };
  });
  Array.prototype.forEach.call(document.querySelectorAll("#tabs button"),function(b){
    b.onclick=function(){
      var view=b.getAttribute("data-view");
      if(view==="archlab") window.ARCHLAB.navigate("#/labs", archCtx()); else go(view);
    };
  });
  document.getElementById("brand").onclick=function(e){ e.preventDefault(); go("home"); };
  function go(view){ if(state.view===view){ window.scrollTo(0,0); return; } state.view=view; save(); render(); window.scrollTo(0,0); }

  // chữ trên thanh trên theo ngôn ngữ đang chọn + đường dẫn "<nhóm> › <mã chứng chỉ>"
  // view "home" = màn danh sách đề (không có tab); 4 view còn lại đều thuộc đề đang chọn (state.cert)
  function applyChrome(){
    document.documentElement.lang=state.lang;
    var atList=state.view==="home";
    document.body.classList.toggle("at-list", atList);
    Array.prototype.forEach.call(document.querySelectorAll("#tabs button"),function(b){ b.classList.toggle("on", b.getAttribute("data-view")===state.view); });
    Array.prototype.forEach.call(document.querySelectorAll("#langsw button"),function(b){ var on=b.getAttribute("data-l")===state.lang; b.classList.toggle("on",on); b.setAttribute("aria-pressed",on?"true":"false"); });
    document.getElementById("langsw").setAttribute("aria-label",L("Language","Ngôn ngữ"));
    document.getElementById("lang-help").textContent=L("Press and hold to preview the other language.","Nhấn giữ để xem nhanh ngôn ngữ còn lại.");
    var crumb=document.getElementById("crumb"), here=document.getElementById("crumb-here"), c=D.certs[state.cert];
    crumb.classList.toggle("in", !atList);
    here.hidden=atList; crumb.querySelector(".sep").hidden=atList;
    if(!atList && c){
      here.innerHTML='<span class="dot" style="--c:'+EXAM_COLOR[state.cert]+'"></span>'+esc(c.code);
      here.title=c.name;
    }
    var siteHome=document.getElementById("site-home");
    if(siteHome) siteHome.textContent=L("All certificates","Tất cả chứng chỉ");
    var brand=document.getElementById("brand");
    var group=groupOf(state.cert), groupName=T(group);
    document.getElementById("brand-name").textContent=groupName;
    document.title=(!atList&&c)?c.code+" · "+groupName:groupName;
    brand.title=atList?"":groupName;
    brand.setAttribute("aria-label", atList?groupName:L("Back to ","Về nhóm ")+groupName);
    document.getElementById("tab-labs").textContent=L("Lessons","Bài học");
    document.getElementById("tab-practice").textContent=L("Practice","Luyện đề");
    document.getElementById("tab-cards").textContent=L("Flashcards","Thẻ từ");
    document.getElementById("tab-review").textContent=L("Weak spots","Điểm yếu");
    // tab "Khóa prep": chỉ hiện khi bản này có dữ liệu khóa (bản local; bản công khai không có prep-index.js)
    document.getElementById("tab-prep").textContent=L("Prep course","Khóa prep");
    document.getElementById("tabbtn-prep").hidden=!(window.PREPV && window.PREPV.available(state.cert));
    // tab "Lab kiến trúc": chỉ đề nào có dữ liệu lab mới hiện
    document.getElementById("tab-archlab").textContent=L("Architecture labs","Lab kiến trúc");
    document.getElementById("tabbtn-archlab").hidden=!window.ARCHLAB.available(state.cert);
    document.getElementById("brand-sub").textContent=L("Learn the mechanism, then meet the exam","Học cơ chế, rồi gặp đề thi");
    document.getElementById("theme").setAttribute("aria-label",L("Light / dark","Đổi sáng/tối"));
  }

  // keep --bar-h in sync with the real sticky-bar height (affects sticky offsets + scrollspy)
  function measureBar(){
    var t=document.getElementById("top");
    var h=t?Math.round(t.getBoundingClientRect().height):0;
    document.documentElement.style.setProperty("--bar-h", h+"px");
  }

  // ── dữ liệu bài + tiến độ ──
  function isReady(l){ return l.status==="ready"; }
  function labsFor(cert){ return D.labs.filter(function(l){return l.cert===cert;}); }
  function readyLab(cert,slug){
    var ls=labsFor(cert);
    var byslug=ls.filter(function(l){return l.slug===slug && isReady(l);})[0];
    if(byslug) return byslug;
    return ls.filter(isReady)[0]||null;
  }
  function labIds(lab){ var ids=lab.questionIds||[]; return _qLoaded[lab.cert]?ids.filter(function(id){ return QIDX[id]; }):ids; }
  function labStat(lab){
    var ids=labIds(lab), a=0, c=0;
    ids.forEach(function(id){ var r=answers[id]; if(r){ a++; if(r.ok) c++; } });
    // all = câu nào cũng đã làm; done (đã học) = làm hết và đúng hết; làm hết mà còn câu sai = cần ôn lại
    var all=ids.length>0 && a===ids.length;
    return {n:ids.length, a:a, c:c, w:a-c, all:all, done:all && c===ids.length};
  }
  function certStat(cert){
    var ls=labsFor(cert).filter(isReady), done=0, a=0, c=0, n=0;
    ls.forEach(function(l){ var s=labStat(l); if(s.done) done++; a+=s.a; c+=s.c; n+=s.n; });
    return {labs:ls.length, done:done, a:a, c:c, n:n};
  }
  // bài nên học tiếp của một đề: bài đang dở; nếu đã xong thì bài chưa xong kế tiếp
  function nextLab(cert){
    var ls=labsFor(cert).filter(isReady); if(!ls.length) return null;
    var s=state.slugs[cert], i=-1;
    ls.forEach(function(l,k){ if(l.slug===s) i=k; });
    if(i<0) i=0;
    for(var k=0;k<ls.length;k++){ var l=ls[(i+k)%ls.length]; if(!labStat(l).all) return l; }
    return ls[i];
  }
  function labPos(lab){ var ls=labsFor(lab.cert).filter(isReady), i=0; ls.forEach(function(l,k){ if(l.slug===lab.slug) i=k; }); return {i:i, n:ls.length}; }
  function currentLab(){ return readyLab(state.cert, state.slugs[state.cert]); }
  function openLab(cert,slug){ state.cert=cert; state.slugs[cert]=slug; state.view="labs"; railListOpen=false; save(); render(); window.scrollTo(0,0); }

  // ── diagrams (hand-authored SVG, theme-aware via CSS tokens) ──
  var DIAGRAMS={
    "workflow-vs-agent":
    '<svg class="diagram" viewBox="0 0 744 362" role="img" aria-label="A workflow runs Claude and tools along a fixed path set in code. An agent loops between Claude and its tools — act, read the result, decide again — until Claude judges the goal met.">'
    +'<defs>'
    +'<marker id="arw" markerWidth="9" markerHeight="9" refX="7" refY="3" orient="auto"><path d="M0,0 L7,3 L0,6 Z" fill="var(--line-strong)"/></marker>'
    +'<marker id="arwA" markerWidth="9" markerHeight="9" refX="7" refY="3" orient="auto"><path d="M0,0 L7,3 L0,6 Z" class="dg-hl-fill"/></marker>'
    +'</defs>'
    +'<line x1="356" y1="46" x2="356" y2="338" class="dg-div"/>'
    // LEFT — workflow
    +'<text x="165" y="26" text-anchor="middle" class="dg-title">WORKFLOW</text>'
    +node(90,44,150,'Ticket in')+arw(165,78,165,110)
    +node(90,110,150,'Classify')+arw(165,144,165,176)
    +node(90,176,150,'Draft reply')+arw(165,210,165,242)
    +node(90,242,150,'Route to human')+arw(165,276,165,308)
    +node(90,308,150,'Done')
    +'<text x="255" y="196" class="dg-lbl">code sets</text><text x="255" y="210" class="dg-lbl">the order</text>'
    // RIGHT — agent
    +'<text x="548" y="26" text-anchor="middle" class="dg-title">AGENT</text>'
    +node(473,44,150,'Goal given')+arw(548,78,548,110)
    +'<rect x="458" y="110" width="180" height="46" rx="10" class="dg-em"/>'
    +'<text x="548" y="129" text-anchor="middle" class="dg-t">Claude decides</text>'
    +'<text x="548" y="146" text-anchor="middle" class="dg-t">what to do next</text>'
    +node(548,224,132,'Call a tool')
    +node(420,224,120,'Done')
    // act down-right
    +'<path class="dg-arw" d="M572,156 L600,224" marker-end="url(#arw)"/><text x="578" y="196" text-anchor="end" class="dg-lbl">act</text>'
    // result loop back (accent)
    +'<path class="dg-hl" d="M640,224 C644,200 640,176 622,156" marker-end="url(#arwA)"/><text x="652" y="186" class="dg-lbl hl">result →</text><text x="652" y="200" class="dg-lbl hl">decide again</text>'
    // done down-left
    +'<path class="dg-arw" d="M524,156 L492,224" marker-end="url(#arw)"/><text x="470" y="196" text-anchor="end" class="dg-lbl">done?</text>'
    +'<\/svg>'
  };
  function node(x,y,w,label){
    var cx=x+w/2;
    return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="34" rx="9" class="dg-node"/>'
      +'<text x="'+cx+'" y="'+(y+22)+'" text-anchor="middle" class="dg-t">'+label+'</text>';
  }
  function arw(x1,y1,x2,y2){ return '<path class="dg-arw" d="M'+x1+','+y1+' L'+x2+','+y2+'" marker-end="url(#arw)"/>'; }

  // ── trang tổng quan ──
  function renderHome(){
    var group=groupOf(state.cert), certs=group.certs.filter(function(c){ return D.certs[c]; });
    var ready=D.labs.filter(function(l){ return isReady(l)&&certs.indexOf(l.cert)>=0; }), nq=0; ready.forEach(function(l){ nq+=labIds(l).length; });
    var cur=state.slugs[state.cert] ? currentLab() : null, resume="";
    if(cur){
      var p=labPos(cur), s=labStat(cur);
      var st = s.done ? L("finished · "+s.c+"/"+s.n+" correct","đã xong · đúng "+s.c+"/"+s.n)
             : s.all ? L("needs review · "+s.c+"/"+s.n+" correct","cần ôn lại · đúng "+s.c+"/"+s.n)
             : s.a ? L(s.a+"/"+s.n+" questions answered","đã làm "+s.a+"/"+s.n+" câu") : L("not started yet","chưa làm câu nào");
      resume='<section class="resume"><div class="rs-txt"><span class="rs-k">'+L("Pick up where you left off","Học tiếp chỗ đang dở")+'</span>'
        +'<h2>'+esc(T(cur.title))+'</h2>'
        +'<span class="rs-m"><span class="dot" style="--c:'+EXAM_COLOR[cur.cert]+'"></span>'+esc(D.certs[cur.cert].code)+' · '+L("Lesson","Bài")+' '+(p.i+1)+'/'+p.n+' · '+st+'</span></div>'
        +'<button class="btn primary" data-open="'+cur.cert+'|'+cur.slug+'">'+L("Continue","Học tiếp")+' →</button></section>';
    } else {
      var first=nextLab(certs[0])||ready[0];
      if(first) resume='<section class="resume"><div class="rs-txt"><span class="rs-k">'+L("New here?","Mới bắt đầu?")+'</span>'
        +'<h2>'+L("Start with lesson 1 of "+D.certs[first.cert].code,"Bắt đầu với bài 1 của "+D.certs[first.cert].code)+'</h2>'
        +'<span class="rs-m">'+esc(T(first.title))+' · '+L("about 10 minutes","khoảng 10 phút")+'</span></div>'
        +'<button class="btn primary" data-open="'+first.cert+'|'+first.slug+'">'+L("Start","Bắt đầu")+' →</button></section>';
    }
    var rows=certs.map(function(c){
      var cs=certStat(c), nx=nextLab(c), started=!!state.slugs[c]||cs.a>0;
      var pct=cs.labs?Math.round(cs.done/cs.labs*100):0;
      return '<div class="exam-row" style="--c:'+EXAM_COLOR[c]+'">'
        +'<div class="ex-name"><div class="ex-code"><span class="dot"></span>'+esc(D.certs[c].code)+' <span>· '+cs.labs+' '+L("lessons","bài")+' · '+cs.n+' '+L("questions","câu")+'</span></div>'
        +'<h3>'+esc(D.certs[c].name)+'</h3>'
        +(nx?'<span class="ex-next">'+(started?L("Next: ","Tiếp theo: "):L("Starts with: ","Bắt đầu từ: "))+esc(T(nx.title))+'</span>':'')+'</div>'
        +'<div class="prog"><span class="bar"><i style="width:'+pct+'%"></i></span>'
        +'<span>'+L("Done ","Đã học ")+'<b>'+cs.done+'/'+cs.labs+'</b> '+L("lessons","bài")+'</span>'
        +'<small>'+(cs.a?L(cs.c+"/"+cs.a+" answers correct","đúng "+cs.c+"/"+cs.a+" câu đã làm"):L("No answers yet","Chưa làm câu nào"))+'</small>'
        +practiceLine(c)+weakLine(c)+'</div>'
        +'<div class="ex-acts">'+(nx?'<button class="btn" data-open="'+c+'|'+nx.slug+'">'+(started?L("Continue","Học tiếp"):L("Start","Học bài"))+' →</button>':'')
        +'<button class="btn'+((practiceStat(c)||{}).live?' primary':'')+'" data-practice="'+c+'">'+((practiceStat(c)||{}).live?L("Resume practice","Làm tiếp đề"):L("Practice exam","Luyện đề"))+' →</button></div>'
        +'</div>';
    }).join("");
    // bản web có trang chủ chung (trang có manifest PWA, nằm cạnh index.html); bản chạy trên máy thì chuyển thẳng sang nhóm còn lại
    var other=CERT_GROUPS[CERT_GROUPS.indexOf(group)===0?1:0];
    var more=document.querySelector('link[rel="manifest"]') ? '<a class="more-exams" href="index.html">'+L("All certificates →","Tất cả chứng chỉ →")+'</a>'
      : '<a class="more-exams" href="#" data-group="'+other.certs[0]+'">'+esc(T(other))+' →</a>';
    return '<div class="home">'+runningBanner()
      +'<section class="hero"><h1>'+L("Learn how "+group.topic+" works, then meet the exam","Hiểu "+group.topic+" chạy thế nào, rồi gặp đề thi")+'</h1>'
      +'<p>'+L(ready.length+" lessons mapped to the exam guide"+(certs.length>1?"s of "+certs.length+" certificates":"")+", with "+nq+" real practice questions. Each lesson takes about 10 minutes.",
              ready.length+" bài học bám theo exam guide"+(certs.length>1?" của "+certs.length+" chứng chỉ":"")+", kèm "+nq+" câu hỏi thật trong ngân hàng luyện đề. Mỗi bài khoảng 10 phút.")+'</p>'
      +'<ol class="how"><li><span class="n">1</span>'+L("Read the mechanism","Đọc cơ chế")+'</li><li><span class="n">2</span>'+L("Watch the diagram run","Xem sơ đồ chạy")+'</li><li><span class="n">3</span>'+L("Answer real exam items","Làm câu hỏi thật")+'</li></ol></section>'
      +resume
      +'<section><div class="list-h"><h2>'+esc(T(group))+'</h2><span>'+L("Progress is saved on this device","Tiến độ lưu trên máy này")+'</span></div>'
      +'<div class="panel">'+rows+'</div></section>'
      +more
      +'</div>';
  }

  // ── thanh trái: tiến độ, danh sách bài có dấu ✓ (đổi đề = về màn danh sách đề, không đổi ở đây) ──
  function renderRail(lab){
    var ls=labsFor(state.cert), cs=certStat(state.cert), pct=cs.labs?Math.round(cs.done/cs.labs*100):0;
    var info='<div class="rcert" style="--c:'+EXAM_COLOR[state.cert]+'"><div class="rname">'+esc(D.certs[state.cert].name)+'</div>'
      +'<div class="rprog"><span class="bar"><i style="width:'+pct+'%"></i></span><span>'+L("Done ","Đã học ")+cs.done+'/'+cs.labs+' '+L("lessons","bài")+'</span></div></div>';
    var toggle="";
    if(lab){
      var p=labPos(lab);
      toggle='<button type="button" class="rail-toggle" data-railtoggle aria-expanded="'+(railListOpen?"true":"false")+'" aria-controls="rail-list"><span class="rt-k">'+L("Lesson","Bài")+' '+(p.i+1)+'/'+p.n+'<span class="rt-domain"> · Domain '+lab.domain+'</span></span>'
        +'<span class="rt-t">'+esc(T(lab.title))+'</span><span class="chev">'+(railListOpen?L("Close ▴","Đóng ▴"):L("All lessons ▾","Danh sách ▾"))+'</span></button>';
    }
    var byDom={}; ls.forEach(function(l){ (byDom[l.domain]=byDom[l.domain]||[]).push(l); });
    var cur=lab?String(lab.domain):null, list="", doms=D.certs[state.cert].domains||{};
    var wMax=Math.max.apply(null, Object.keys(doms).map(function(k){ return +doms[k].w||0; }).concat(1));
    Object.keys(byDom).sort(function(a,b){return a-b;}).forEach(function(d){
      var g=byDom[d], dn=g.filter(function(l){ return labStat(l).done; }).length;
      var name='D'+d+' · '+esc(T(g[0].domainLabel)), w=doms[d]&&+doms[d].w;
      // trọng số domain trong đề thật: thanh ngắn tỉ lệ theo domain nặng nhất + số %
      if(w) name+='<span class="dw"><span class="dwt"><i style="width:'+Math.round(w/wMax*100)+'%;background:'+EXAM_COLOR[state.cert]+'"></i></span><b>'+w+'% '+L("of exam","đề thi")+'</b></span>';
      if(d!==cur && !railOpen[state.cert+d]){
        list+='<div class="rgroup"><button class="rdom" data-dom="'+d+'"><span class="dname">'+name+'</span><span class="dn">'+dn+'/'+g.length+'</span><span class="chev" aria-hidden="true">›</span></button></div>';
        return;
      }
      list+='<div class="rgroup open"><div class="dlabel"><span>'+name+'</span><span class="dn">'+dn+'/'+g.length+'</span></div>';
      g.forEach(function(l){
        var on=lab&&(l.slug===lab.slug), s=labStat(l), cls=s.done?"done":(s.a?"part":"");
        var tip=s.done?L("Done","Đã xong"):s.all?L("Needs review","Cần ôn lại"):(s.a?L("In progress","Đang làm"):L("Not started","Chưa học"));
        list+='<button class="rlab'+(on?" on":"")+'" data-slug="'+l.slug+'"'+(isReady(l)?"":" disabled")+(on?' aria-current="page"':'')+'>'
          +'<span class="st '+cls+'" title="'+tip+'">'+(s.done?"✓":"")+'</span><span>'+(l.task?'<span class="rtask">'+esc(l.task)+'</span> ':'')+esc(T(l.title))+'</span></button>';
      });
      list+='</div>';
    });
    var sec=lab?('<div class="secnav"><div class="h">'+L("In this lesson","Trong bài này")+'</div>'
      +snl("g-guide",1,L("Mechanism","Cơ chế"))+snl("g-demo",2,L("Diagram","Minh hoạ"))+(hasHands(lab)?snl("g-hands",3,L("Hands-on","Thực chiến")):'')+qNavHtml(lab)+'</div>'):'';
    return '<aside class="rail'+(lab?" has-lesson":"")+(railListOpen?" open":"")+'" id="rail">'+info+toggle+'<div class="rail-list" id="rail-list">'+list+'</div>'+sec+'</aside>';
  }
  function snl(id,n,label){ return '<button class="snl" data-sec="'+id+'"><span class="n">'+n+'</span><span>'+esc(label)+'</span></button>'; }
  // mục "③ Câu hỏi" trên thanh trái/thanh nhảy nhanh: bấm để xổ ra ô nhảy tới từng câu (không cuộn xuống hết mới thấy được)
  function qNavHtml(lab){
    var open=qJumpOpen;
    var head='<button class="snl qnl'+(open?" open":"")+'" data-qtoggle="1"><span class="n">'+(hasHands(lab)?4:3)+'</span><span>'+L("Questions","Câu hỏi")+'</span><span class="qchev" aria-hidden="true">'+(open?"▾":"▸")+'</span></button>';
    return head+(open?('<div class="qjump-grid">'+qJumpDots(lab)+'</div>'):'');
  }
  // thanh nhảy nhanh (màn hẹp): 2 mục đầu cuộn tới đoạn, mục "Câu hỏi" xổ ra ô nhảy số ngay tại chỗ
  function jumpNavHtml(lab){
    return '<div id="qjumpwrap"><nav class="jump" aria-label="'+L("In this lesson","Trong bài này")+'"><a href="#g-guide" data-sec="g-guide">1 · '+L("Mechanism","Cơ chế")+'</a><a href="#g-demo" data-sec="g-demo">2 · '+L("Diagram","Minh hoạ")+'</a>'+(hasHands(lab)?'<a href="#g-hands" data-sec="g-hands">3 · '+L("Hands-on","Thực chiến")+'</a>':'')+'<button type="button" class="jq'+(qJumpOpen?" on":"")+'" data-qtoggle="1" aria-expanded="'+qJumpOpen+'">'+(hasHands(lab)?4:3)+' · '+L("Questions","Câu hỏi")+' <span aria-hidden="true">'+(qJumpOpen?"▾":"▸")+'</span></button></nav>'
      +(qJumpOpen?('<div class="qjump-grid qjump-mob">'+qJumpDots(lab)+'</div>'):'')+'</div>';
  }
  function qJumpDots(lab){
    return labIds(lab).map(function(id,i){
      var r=answers[id], cls=r?(r.ok?" ok":" bad"):"";
      return '<button type="button" class="qdot'+cls+'" data-jump="'+id+'" title="'+L("Question","Câu")+' '+(i+1)+'">'+(i+1)+'</button>';
    }).join("");
  }

  // bài trước / bài tiếp theo trong cùng đề (theo thứ tự exam guide)
  function renderPager(lab){
    var ls=labsFor(state.cert).filter(isReady);
    var i=-1; ls.forEach(function(l,k){ if(l.slug===lab.slug) i=k; });
    var prev=ls[i-1], next=ls[i+1];
    function b(l,dir){
      if(!l) return '<span></span>';
      return '<button class="pgbtn '+dir+'" data-slug="'+l.slug+'"><span class="pgk">'+(dir==="prev"?L("← Previous lesson","← Bài trước"):L("Next lesson →","Bài tiếp →"))+'</span>'
        +'<span class="pgt">'+esc(T(l.title))+'</span></button>';
    }
    return '<nav class="pager" aria-label="'+L("Lesson navigation","Chuyển bài")+'">'+b(prev,"prev")+'<span class="pgpos">'+(i+1)+' / '+ls.length+'</span>'+b(next,"next")+'</nav>';
  }

  // scrollspy: sáng mục đang xem (thanh trái trên máy tính, thanh nhảy nhanh trên điện thoại)
  function setSecActive(id){
    Array.prototype.forEach.call(document.querySelectorAll(".snl,.jump a"),function(b){
      b.classList.toggle("on", (b.getAttribute("data-sec")||"")===id);
    });
  }
  function spy(){
    if(state.view!=="labs") return;
    var barH=parseInt(getComputedStyle(document.documentElement).getPropertyValue("--bar-h"),10)||0;
    var th=barH+140, best="g-guide", bestTop=-1e9;
    ["g-guide","g-demo","g-hands","g-ques"].forEach(function(id){
      var el=document.getElementById(id); if(!el) return;
      var top=el.getBoundingClientRect().top;
      if(top<=th && top>bestTop){ bestTop=top; best=id; }
    });
    setSecActive(best);
  }

  function renderExamScope(lab, c){
    var covMap={};
    (lab.coverage||[]).forEach(function(item){
      if(item && item.id) covMap[item.id]=item.where||[];
    });
    function scopeChips(id){
      var where=covMap[id]||[], seen={}, chips=[];
      where.forEach(function(path){
        var m=typeof path==="string" && path.match(/^mechanism\.(\d+)$/);
        if(m){
          var idx=parseInt(m[1],10), key="step-"+idx;
          if(!seen[key]){
            seen[key]=true;
            chips.push('<button type="button" class="es-chip" data-jump-step="'+idx+'">'+L("Step "+(idx+1),"Bước "+(idx+1))+'</button>');
          }
        } else if(typeof path==="string" && path.indexOf("demo.examples.")===0){
          if(!seen.examples){
            seen.examples=true;
            chips.push('<button type="button" class="es-chip" data-sec="g-demo">'+L("Examples","Ví dụ")+'</button>');
          }
        } else if(path==="demo.prompt" || (typeof path==="string" && path.indexOf("demo.extraPrompts.")===0)){
          if(!seen.demo){
            seen.demo=true;
            chips.push('<button type="button" class="es-chip" data-sec="g-demo">Demo</button>');
          }
        }
      });
      return chips.length?('<div class="es-chips">'+chips.join("")+'</div>'):"";
    }
    function scopeList(items, prefix, cls){
      return (items||[]).map(function(txt, i){
        var id=prefix+(i+1);
        return '<li class="es-item"><span class="es-id '+cls+'">'+id+'</span><div class="es-body"><span class="es-txt">'+esc(txt)+'</span>'+scopeChips(id)+'</div></li>';
      }).join("");
    }
    var es=lab.examScope;
    var kItems=(es.knowledge && (es.knowledge[state.lang]||es.knowledge.en))||[];
    var sItems=(es.skills && (es.skills[state.lang]||es.skills.en))||[];
    return '<details class="exam-scope" open>'
      +'<summary class="es-hd">'
        +'<span class="es-title">'+L("After this lesson, you will master","Sau bài học này, bạn sẽ nắm vững")+'</span>'
        +'<span class="es-meta">'+L("Exam Guide ","Đề cương ")+esc(c.code)+(lab.task?' · Task '+esc(lab.task):'')+'</span>'
        +'<span class="es-chev" aria-hidden="true">▾</span>'
      +'</summary>'
      +'<div class="es-grid">'
        +'<div class="es-col"><div class="es-col-h"><span>'+L("Knowledge","Kiến thức cần nắm")+'</span><span class="es-cnt">'+kItems.length+'</span></div><ul class="es-list">'+scopeList(kItems,"K","es-k")+'</ul></div>'
        +'<div class="es-col"><div class="es-col-h"><span>'+L("Skills","Kỹ năng thực hành")+'</span><span class="es-cnt">'+sItems.length+'</span></div><ul class="es-list">'+scopeList(sItems,"S","es-s")+'</ul></div>'
      +'</div>'
    +'</details>';
  }

  function renderGuide(lab){
    var c=D.certs[state.cert];
    var steps=(lab.mechanism&&lab.mechanism[state.lang])||(lab.mechanism&&lab.mechanism.en)||[];
    var mech=steps.map(function(st,i){
      var inlineCode=st.code?renderCodeBox(st.codeTitle?T(st.codeTitle):"", st.syntax, st.code, true):"";
      return '<div class="step" data-anchor="step-'+i+'"><div class="num">'+(i+1)+'</div><div><h3>'+rich(st.h)+'</h3><p>'+rich(st.p)+'</p>'+inlineCode+'</div></div>';
    }).join("");
    var scopeBlock=lab.examScope ? renderExamScope(lab, c)
      : (lab.guideQuote?('<blockquote class="quote"><p>“'+esc(lab.guideQuote)+'”</p><span class="src">Exam Guide '+esc(c.code)+' · '+L("source: ","nguồn: ")+esc(c.source)+'</span></blockquote>'):'');
    return '<section class="sec guide" id="g-guide">'
      +'<div class="crumbs"><span class="ccode"><span class="dot" style="--c:'+EXAM_COLOR[state.cert]+'"></span>'+esc(c.code)+'</span><span>Domain '+lab.domain+' · '+esc(T(lab.domainLabel))+'</span>'
      +(lab.weight?'<span class="w">'+L(esc(lab.weight)+" of the exam","chiếm "+esc(lab.weight)+" đề")+'</span>':'')+'</div>'
      +'<h1>'+esc(T(lab.title))+'</h1>'
      +'<p class="lead">'+rich(T(lab.lead))+'</p>'
      +scopeBlock
      +'<div class="sec-h"><h2>'+L("How it works","Cơ chế hoạt động")+'</h2></div>'
      +'<div class="mech">'+mech+'</div>'
      +'</section>';
  }

  // Sơ đồ demo có animation: mỗi hạt = MỘT quy trình đi từ đầu đến cuối.
  // Nối các mũi tên liền nhau (mũi này kết thúc ở ô nào thì mũi sau xuất phát từ ô đó) thành một con đường;
  // số hạt = số con đường, không phải số chặng. Ô nào hạt vừa đi tới thì loé sáng đúng lúc đó.
  var SPEED=90;     // tốc độ hạt (đơn vị SVG/giây), mọi đường như nhau
  var REST=0.18;    // phần cuối mỗi vòng hạt đứng ở đích trước khi chạy lại
  var MAX_ROUTES=6; // tránh sơ đồ nhiều nhánh sinh quá nhiều hạt
  function nums(d){ var m=d.match(/-?\d+\.?\d*/g); return m?m.map(parseFloat):[]; }
  function flowDemo(){
    var svg=document.querySelector("#g-demo figure svg"); if(!svg) return;
    var NS="http://www.w3.org/2000/svg";
    var rects=Array.prototype.slice.call(svg.querySelectorAll("rect.dg-node, rect.dg-em")).map(function(r){
      var x=parseFloat(r.getAttribute("x")), y=parseFloat(r.getAttribute("y"));
      var w=parseFloat(r.getAttribute("width")), h=parseFloat(r.getAttribute("height"));
      return { el:r, x:x, y:y, w:w, h:h, cx:x+w/2, cy:y+h/2 };
    });
    // ô chứa một điểm (nới 16 đơn vị vì mũi tên thường dừng sát mép ô)
    function nodeAt(px,py){
      var best=-1, bd=Infinity, m=16;
      rects.forEach(function(r,ri){
        if(px<r.x-m||px>r.x+r.w+m||py<r.y-m||py>r.y+r.h+m) return;
        var dd=Math.hypot(r.cx-px,r.cy-py); if(dd<bd){ bd=dd; best=ri; }
      });
      return best;
    }
    var arws=Array.prototype.slice.call(svg.querySelectorAll("path.dg-arw, path.dg-hl")).map(function(p){
      var d=(p.getAttribute("d")||"").trim(), n=nums(d);
      return { d:d, hl:p.classList.contains("dg-hl"),
        s: n.length>=2?nodeAt(n[0],n[1]):-1, e: n.length>=2?nodeAt(n[n.length-2],n[n.length-1]):-1 };
    }).filter(function(a){ return /^M/.test(a.d); });
    if(!arws.length){ applyAnimPaused(); return; }

    // dò các con đường: bắt đầu từ mũi tên mà ô xuất phát không có mũi nào đi vào,
    // đi tiếp qua các mũi nối liền, mỗi mũi dùng tối đa 1 lần trong một đường (đi được cả vòng lặp 1 lượt)
    // 1) liệt kê mọi đường đi tối đa (mỗi mũi tên dùng tối đa 1 lần/đường → đi được trọn 1 vòng lặp)
    var incoming={}; arws.forEach(function(a){ if(a.e>=0) incoming[a.e]=true; });
    var cands=[];
    function walk(path,used){
      if(cands.length>=300) return;
      var last=arws[path[path.length-1]], next=[];
      if(last.e>=0) arws.forEach(function(a,ai){ if(!used[ai] && a.s===last.e) next.push(ai); });
      if(!next.length || path.length>=14){ cands.push(path.slice()); return; }
      next.forEach(function(ai){ used[ai]=true; path.push(ai); walk(path,used); path.pop(); used[ai]=false; });
    }
    var starts=arws.map(function(a,ai){ return ai; }).filter(function(ai){ var a=arws[ai]; return a.s<0 || !incoming[a.s]; });
    if(!starts.length) starts=[0];
    starts.forEach(function(ai){ var u={}; u[ai]=true; walk([ai],u); });
    // 2) chọn ít đường nhất mà vẫn phủ hết mũi tên: mỗi lần lấy đường phủ thêm nhiều mũi chưa có nhất
    var routes=[], covered={};
    function gain(r){ var g=0; r.forEach(function(ai){ if(!covered[ai]) g++; }); return g; }
    while(routes.length<MAX_ROUTES){
      var best=null, bg=0;
      cands.forEach(function(r){ var g=gain(r); if(g>bg || (g===bg && g>0 && r.length<best.length)){ bg=g; best=r; } });
      if(!best){
        // mũi còn sót (vd vòng kín không có điểm vào) → tự làm điểm xuất phát
        var left=arws.map(function(a,ai){ return ai; }).filter(function(ai){ return !covered[ai]; });
        if(!left.length) break;
        var u={}; u[left[0]]=true; cands=[]; walk([left[0]],u); continue;
      }
      routes.push(best); best.forEach(function(ai){ covered[ai]=true; });
    }

    // vài sơ đồ có <g class="dg-shift"> đẩy nội dung xuống (né tiêu đề, xem build.mjs) — toạ độ thô đọc ở trên
    // là toạ độ CỤC BỘ trong g đó, nên lớp hạt phải thả vào đúng g đó thì mới khớp vị trí, không thì lệch.
    var host=svg.querySelector(".dg-shift")||svg;
    var probe=document.createElementNS(NS,"path");
    probe.setAttribute("fill","none"); probe.setAttribute("stroke","none"); host.appendChild(probe);
    var layer=document.createElementNS(NS,"g"); host.appendChild(layer);
    routes.forEach(function(route,ri){
      // nối d các chặng: chặng sau đổi "M" thành "L" để hạt trượt liền qua ô, không nhảy cóc
      var d="", marks=[];   // marks: {node, len} = hạt tới ô nào ở quãng đường bao nhiêu
      if(arws[route[0]].s>=0) marks.push({node:arws[route[0]].s, len:0});
      route.forEach(function(ai,k){
        d += (k? " L"+arws[ai].d.slice(1) : arws[ai].d);
        probe.setAttribute("d",d);
        if(arws[ai].e>=0) marks.push({node:arws[ai].e, len:probe.getTotalLength()});
      });
      probe.setAttribute("d",d);
      var total=probe.getTotalLength()||1;
      var run=Math.max(1.4,total/SPEED), dur=run/(1-REST);
      var begin=(ri*0.8).toFixed(2)+"s";
      var hl=route.some(function(ai){ return arws[ai].hl; });
      // ô loé sáng đúng lúc hạt tới (dùng chung đồng hồ SMIL nên nút Dừng dừng cả hai)
      marks.forEach(function(mk){
        var r=rects[mk.node], f=(mk.len/total)*(1-REST);
        var o=document.createElementNS(NS,"rect");
        ["x","y","width","height","rx","ry"].forEach(function(k){ var v=r.el.getAttribute(k); if(v!==null) o.setAttribute(k,v); });
        o.setAttribute("class","dg-pass"); o.setAttribute("opacity","0");
        var an=document.createElementNS(NS,"animate");
        var t0=Math.max(0,f-0.04), t2=Math.min(1,f+0.14);
        var kt=[0,t0,f,t2,1], vals=[0,0,1,0,0];
        if(f<=0){ kt=[0,t2,1]; vals=[1,0,0]; }
        else if(t2>=1){ kt=[0,t0,f,1]; vals=[0,0,1,0]; }
        an.setAttribute("attributeName","opacity");
        an.setAttribute("values",vals.join(";"));
        an.setAttribute("keyTimes",kt.map(function(x){ return x.toFixed(3); }).join(";"));
        an.setAttribute("dur",dur.toFixed(2)+"s"); an.setAttribute("begin",begin);
        an.setAttribute("repeatCount","indefinite");
        o.appendChild(an); layer.appendChild(o);
      });
      var c=document.createElementNS(NS,"circle");
      c.setAttribute("r", hl?"4":"3.6");
      c.setAttribute("class", hl?"dg-flow dg-flow-hl":"dg-flow");
      var am=document.createElementNS(NS,"animateMotion");
      am.setAttribute("path", d);
      am.setAttribute("dur", dur.toFixed(2)+"s"); am.setAttribute("begin", begin);
      am.setAttribute("keyPoints","0;1;1"); am.setAttribute("keyTimes","0;"+(1-REST).toFixed(3)+";1");
      am.setAttribute("calcMode","linear"); am.setAttribute("repeatCount","indefinite");
      // hạt đi sau (begin > 0) ẩn cho tới lượt, không thì nó nằm chờ ở góc (0,0) của sơ đồ
      c.setAttribute("visibility","hidden");
      var sv=document.createElementNS(NS,"set");
      sv.setAttribute("attributeName","visibility"); sv.setAttribute("to","visible"); sv.setAttribute("begin",begin); sv.setAttribute("fill","freeze");
      c.appendChild(am); c.appendChild(sv); layer.appendChild(c);
    });
    host.removeChild(probe);
    svg.setAttribute("data-routes", routes.length);
    applyAnimPaused();
  }
  // bật/tắt toàn bộ animation của sơ đồ đang hiển thị
  function applyAnimPaused(){
    var fig=document.querySelector("#g-demo figure"); if(!fig) return;
    var svg=fig.querySelector("svg");
    if(animPaused){ fig.classList.add("paused"); if(svg&&svg.pauseAnimations) svg.pauseAnimations(); }
    else{ fig.classList.remove("paused"); if(svg&&svg.unpauseAnimations) svg.unpauseAnimations(); }
    var btn=document.getElementById("animtoggle");
    if(btn){
      var en=state.lang==="en";
      btn.textContent=animPaused?("▶ "+(en?"Play":"Chạy")):("⏸ "+(en?"Pause":"Dừng"));
      btn.setAttribute("aria-pressed", animPaused?"false":"true");
    }
  }

  // sơ đồ giữ cỡ chữ đọc được (≥12px): không cho co nhỏ hơn bề rộng gốc; màn hẹp thì vuốt ngang, hoặc bấm "Xem toàn cảnh" để thu vừa khung
  function sizeDiagram(){
    var fig=document.querySelector("#g-demo figure"); if(!fig) return;
    var svg=fig.querySelector("svg"), wrap=fig.querySelector(".figwrap"); if(!svg||!wrap) return;
    var vb=(svg.getAttribute("viewBox")||"").trim().split(/[\s,]+/), w=parseFloat(vb[2])||0;
    if(w) svg.style.minWidth=(wrap.clientWidth>=w*.9?0:w)+"px";   // thiếu dưới 10% thì co vừa khung, không bắt vuốt ngang ở màn laptop
    fig.classList.toggle("fit", figFit);
    fig.classList.toggle("scrolls", !figFit && wrap.scrollWidth>wrap.clientWidth+2);
    var b=document.getElementById("figfit");
    if(b) b.textContent=figFit?L("Zoom to readable size","Phóng to cho dễ đọc"):L("Fit whole diagram","Xem toàn cảnh");
    var h=document.getElementById("fighint");
    if(h) h.textContent=figFit?L("Shrunk to fit — labels are small","Đang thu nhỏ vừa khung, chữ nhỏ"):L("Swipe sideways to see the whole diagram →","Vuốt ngang để xem hết sơ đồ →");
  }

  // sơ đồ vẽ bằng chữ tiếng Anh; ở VI thay từng dòng chữ theo lab.dgvi (build nạp từ data/vi/diagram-vi.json),
  // giữ bản gốc ở data-en để fitViLabels đo và co chữ nếu bản tiếng Việt dài hơn khung
  function viDiagram(svg, dv){
    var i=0;
    svg=svg.replace(/(<text\b[^>]*)>([^<]*)<\/text>/g, function(m, open, txt){
      var v=dv.t[i++];
      return (v && v!==txt) ? open+' data-en="'+txt.replace(/"/g,"&quot;")+'">'+v+'</text>' : m;
    });
    return dv.aria ? svg.replace(/aria-label="[^"]*"/, 'aria-label="'+dv.aria.replace(/"/g,"&quot;")+'"') : svg;
  }
  function fitViLabels(){
    var svg=document.querySelector("#g-demo figure svg"); if(!svg) return;
    var vb=svg.viewBox && svg.viewBox.baseVal;
    var rects=[].slice.call(svg.querySelectorAll("rect")).map(function(r){
      return {x:+r.getAttribute("x")||0, y:+r.getAttribute("y")||0, w:+r.getAttribute("width")||0, h:+r.getAttribute("height")||0};
    });
    [].forEach.call(svg.querySelectorAll("text[data-en]"), function(t){
      t.style.fontSize=""; t.removeAttribute("textLength"); t.removeAttribute("lengthAdjust");   // đo lại từ đầu (gọi lần 2 khi phông tải xong)
      var w=t.getComputedTextLength(); if(!w) return;
      var vi=t.textContent; t.textContent=t.getAttribute("data-en");
      var wEn=t.getComputedTextLength(); t.textContent=vi;
      // chỗ trống: khung chữ nhật nhỏ nhất chứa điểm đặt chữ; chữ đứng tự do thì cho dài hơn bản gốc một chút
      // chữ dưới một khung (chú thích theo cột) được rộng bằng cột đó; mọi chữ không vượt mép sơ đồ
      var x=+t.getAttribute("x")||0, y=+t.getAttribute("y")||0, a=t.getAttribute("text-anchor")||"start", box=null, col=null;
      var inner=function(r,pad){ return a==="middle" ? 2*Math.min(x-r.x, r.x+r.w-x)-2*pad : a==="end" ? x-r.x-pad : r.x+r.w-x-pad; };
      var isTitle=/\bdg-title\b/.test(t.getAttribute("class")||"");
      rects.forEach(function(r){
        if(isTitle || x<r.x || x>r.x+r.w) return;
        if(a==="middle" && y>r.y+r.h && Math.abs(x-(r.x+r.w/2))>r.w*0.2) return;   // chữ lệch khỏi giữa cột: không tính là chú thích của cột
        if(y>=r.y && y<=r.y+r.h){ if(!box || r.w*r.h<box.w*box.h) box=r; }
        else if(y>r.y+r.h && y-(r.y+r.h)<70 && (!col || r.y>col.y)) col=r;
      });
      var room=box ? inner(box,6) : col ? inner(col,6) : Math.max(wEn*1.2, wEn+30);
      room=Math.max(room, wEn);   // bản tiếng Anh đã vừa chỗ này (sơ đồ đã kiểm không đè) → tiếng Việt không bị ép hẹp hơn bản gốc
      if(vb && vb.width) room=Math.min(room, inner({x:vb.x, w:vb.width}, 2));
      if(w<=room) return;
      // giữ cỡ chữ đọc được (≥12px, như sizeDiagram) — co chữ tới đó, phần còn thiếu thì nén khoảng cách chữ (textLength)
      var fs=parseFloat(getComputedStyle(t).fontSize)||12;
      t.style.fontSize=(fs*Math.max(12/fs, room/w))+"px";
      if(t.getComputedTextLength()>room){ t.setAttribute("textLength", room); t.setAttribute("lengthAdjust","spacingAndGlyphs"); }
    });
  }

  // Highlight declared code blocks with self-hosted Highlight.js; keep plain esc() for "text" and legacy # tinting when syntax is omitted.
  function highlightCode(code, syntax){
    var raw=String(code==null?"":code);
    if(syntax && syntax!=="text" && window.hljs && window.hljs.getLanguage && window.hljs.getLanguage(syntax)){
      try{ return window.hljs.highlight(raw, {language:syntax, ignoreIllegals:true}).value; }catch(e){}
    }
    var safe=esc(raw);
    if(!syntax){
      return safe.split("\n").map(function(ln){ return ln.replace(/(#.*)$/,'<span class="cm">$1</span>'); }).join("\n");
    }
    return safe;
  }

  function renderCodeBox(title, syntax, rawCode, isInline){
    var syn=syntax?String(syntax).toLowerCase():"";
    var langCls=(syn && syn!=="text")?syn:"";
    var html=highlightCode(rawCode, syn);
    var badge=syn?('<span class="code-lang">'+esc(syn.toUpperCase())+'</span>'):'';
    var copyBtn='<button class="code-copy" type="button" data-ccopy>'+L("Copy","Sao chép")+'</button>';
    var titleHtml=title?('<span class="code-title">'+esc(title)+'</span>'):'<span class="code-title"></span>';
    return '<div class="code'+(isInline?' inline':'')+'"><div class="hd">'+titleHtml+'<span class="code-tools">'+badge+copyBtn+'</span></div><pre><code class="hljs'+(langCls?' language-'+esc(langCls):'')+'">'+html+'</code></pre></div>';
  }

  function renderDemo(lab){
    var dm=lab.demo||{}; var svg=lab.diagram||DIAGRAMS[lab.slug]||"";
    if(svg && !isEN() && lab.dgvi) svg=viDiagram(svg, lab.dgvi);
    var ex=(dm.examples||[]).map(function(e,i){
      var cls=(i%2)?"ag":"wf";
      var label=(e.kind||"").replace(/[_-]+/g," ");
      return '<div class="excase"><span class="tag '+cls+'">'+esc(label)+'</span><p>'+rich(T(e))+'</p></div>';
    }).join("");
    var docFigs=(dm.docFigures&&dm.docFigures.length)?('<div class="doc-figs">'+dm.docFigures.map(function(fg){
      return '<figure class="doc-fig"><div class="doc-fig-img"><img src="'+esc(fg.src)+'" alt="'+esc(fg.alt||"")+'" loading="lazy"></div><figcaption><span class="doc-fig-tag">'+L("Official Anthropic Diagram","Sơ đồ chính thức Anthropic")+'</span>'+rich(T(fg.caption))+(fg.doc?'<span class="docpath">'+esc(fg.doc)+'</span>':'')+'</figcaption></figure>';
    }).join("")+'</div>'):"";
    var code="";
    var prompts=(dm.prompt?[dm.prompt]:[]).concat(dm.extraPrompts||[]);
    prompts.forEach(function(pr){
      code+=renderCodeBox(T(pr.title), pr.syntax, pr.code, false);
    });
    var animBtn=svg?('<button class="animbtn" id="animtoggle" type="button" aria-pressed="false">▶ '+L("Play","Chạy")+'</button>'):'';
    return '<section class="sec demo" id="g-demo">'
      +'<div class="sec-h"><h2>'+L("See it","Xem minh hoạ")+'</h2>'+animBtn+'</div>'
      +'<p class="sub">'+L("The mechanism as a picture, then real cases.","Cơ chế thành hình, rồi các tình huống thật.")+'</p>'
      +(svg?('<figure><div class="figwrap">'+svg+'</div><div class="figtools"><span id="fighint"></span><button class="btn link sm" id="figfit" type="button"></button></div><figcaption>'+rich(T(dm.caption))+'</figcaption></figure>'):'')
      +docFigs
      +(ex?('<div class="ex">'+ex+'</div>'):'')
      +code
      +(lab.refs&&lab.refs.length?('<div class="lab-refs"><div class="hd">'+L("Official references","Tài liệu tham chiếu chính thức")+'</div><ul>'+lab.refs.map(function(r){ return '<li><a href="'+esc(r.u)+'" target="_blank" rel="noopener">'+esc(T(r.t))+' ↗</a>'+(r.doc?'<span class="docpath">'+esc(r.doc)+'</span>':'')+'</li>'; }).join("")+'</ul></div>'):'')
      +'</section>';
  }

  // ── thực chiến: lab trên AWS thật. Trạng thái chỉ lưu trong trình duyệt này, để nhắc xóa khi lab còn chạy ──
  var HLS="learn-handson-v1";
  var handsState=(function(){ try{ return JSON.parse(localStorage.getItem(HLS))||{}; }catch(e){ return {}; } })();
  function saveHands(){ try{ localStorage.setItem(HLS,JSON.stringify(handsState)); }catch(e){} }
  function hasHands(lab){ return !!(lab && (lab.handson || lab.handsonNone)); }
  function handsCost(h){ return state.lang==="vi" ? String(h.costPerHour).replace(".",",") : String(h.costPerHour); }
  function runningBanner(){
    var keys=Object.keys(handsState).filter(function(k){ return handsState[k]==="running" && (D.handson||{})[k]; });
    var inner=keys.map(function(k){
      var h=D.handson[k], first=D.labs.filter(function(l){ return l.handson===k; })[0];
      return '<div class="hrun-item"><span>'+L("Lab "+h.n+" is running at about "+handsCost(h)+" USD/hour. Destroy it when you finish.","Lab "+h.n+" đang chạy, khoảng "+handsCost(h)+" USD/giờ. Nhớ xóa khi xong.")+'</span>'
        +(first?'<button class="btn sm" data-open="'+first.cert+'|'+first.slug+'">'+L("Open lab","Mở lab")+'</button>':'')+'</div>';
    }).join("");
    return '<div id="hrun"'+(keys.length?' class="hrun" role="status"':'')+'>'+inner+'</div>';
  }
  function handsRow(key,idx,s,cls){
    return '<li class="hstep'+(cls?" "+cls:"")+'" data-anchor="hstep-'+key+'-'+idx+'"><div class="hs-h">'+esc(T(s.h))+'</div>'
      +'<div class="hs-cmd"><pre>'+esc(s.cmd)+'</pre><button class="btn sm" type="button" data-hcopy="'+key+'|'+idx+'">'+L("Copy","Sao chép")+'</button></div>'
      +'<div class="hs-exp"><b>'+L("Expected","Mong đợi")+'</b> '+esc(T(s.expect))+'</div></li>';
  }
  function handsCmds(h){ return [h.before].concat(h.steps,[h.cleanup]); }
  function renderHands(lab){
    if(!hasHands(lab)) return "";
    if(!lab.handson){
      var none=lab.handsonNone, planned=none.kind==="planned";
      return '<section class="sec hands" id="g-hands"><div class="sec-h"><h2>'+L("Hands-on","Thực chiến")+'</h2><span class="hchip">'+(planned?L("No lab yet","Chưa có lab"):L("Reading only","Chỉ đọc"))+'</span></div>'
        +'<p class="sub">'+rich(T(none.reason))+'</p></section>';
    }
    var key=lab.handson, h=D.handson[key], cur=handsState[key]||"todo";
    var seg=[["todo",L("Not started","Chưa làm")],["running",L("Running","Đang chạy")],["done",L("Destroyed","Đã xóa xong")]].map(function(o){
      return '<button type="button" class="hseg'+(cur===o[0]?" on":"")+'" aria-pressed="'+(cur===o[0])+'" data-hstate="'+key+'|'+o[0]+'">'+o[1]+'</button>';
    }).join("");
    var rows=handsRow(key,0,Object.assign({},h.before),"")+h.steps.map(function(s,i){ return handsRow(key,i+1,s,""); }).join("")
      +handsRow(key,h.steps.length+1,{h:{en:"Destroy when you finish",vi:"Xóa khi xong"},cmd:h.cleanup.cmd,expect:h.cleanup.expect},"warn");
    var objs=h.objectives.map(function(o){ return '<span class="hobj'+(o===lab.code?" on":"")+'">'+esc(o)+'</span>'; }).join("");
    return '<section class="sec hands" id="g-hands"><div class="sec-h"><h2>'+L("Hands-on","Thực chiến")+': Lab '+h.n+'</h2></div>'
      +'<p class="sub">'+esc(T(h.title))+'</p>'
      +(lab.handsonNote?'<p class="hnote">'+rich(T(lab.handsonNote))+'</p>':'')
      +'<div class="hmeta"><span><b>'+L("While running","Khi đang chạy")+'</b> '+L("about ","khoảng ")+handsCost(h)+' USD/'+L("hour","giờ")+'</span><span><b>'+L("Time","Thời gian")+'</b> '+h.minutes+' '+L("minutes","phút")+'</span><span><b>'+L("Folder","Thư mục")+'</b> <code>'+esc(h.path)+'</code></span></div>'
      +'<div class="hsegs" role="group" aria-label="'+L("Lab status on this device","Trạng thái lab trên máy này")+'">'+seg+'</div>'
      +'<ol class="hsteps">'+rows+'</ol>'
      +'<div class="hobjs"><span>'+L("Exam objectives in this lab","Mục tiêu thi trong lab")+'</span>'+objs+'</div>'
      +'</section>';
  }
  function copyText(txt,btn){
    var ok=function(){ var o=btn.textContent; btn.textContent=L("Copied","Đã sao chép"); setTimeout(function(){ btn.textContent=o; },1400); };
    if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(txt).then(ok,function(){ fallbackCopy(txt); ok(); }); }
    else { fallbackCopy(txt); ok(); }
  }
  function fallbackCopy(txt){ var a=document.createElement("textarea"); a.value=txt; document.body.appendChild(a); a.select(); try{ document.execCommand("copy"); }catch(e){} a.remove(); }

  // ── câu hỏi: lưu câu đã làm, điểm, làm lại câu sai ──
  function ratText(q){
    if(q.rationale) return T({en:q.rationale, vi:q.rationale_vi||q.rationale});
    if(isEN() && (q.concept_en||q.takeaway_en)) return [q.concept_en,q.takeaway_en].filter(Boolean).join("\n\n");
    return [q.concept,q.takeaway].filter(Boolean).join("\n\n");
  }
  // Vì sao từng phương án: q.why tiếng Việt, q.why_en tiếng Anh (CCDV/CCAO/CCAR-P ghép ở build từ data/en/<đề>-en.json).
  // Ngôn ngữ hiện tại không có bản khớp thì trả rỗng, để lùi về đoạn văn ratText() như cũ (không lộ tiếng Việt khi xem tiếng Anh).
  function whyHtml(q){
    var why=isEN() ? (Array.isArray(q.why_en)?q.why_en:null) : q.why;
    if(!Array.isArray(why) || why.length!==q.opts.length) return "";
    var ans=q.ans||[];
    var rows=q.opts.map(function(o,oi){
      var isC=ans.indexOf(oi)>-1;
      return '<div class="ana-row'+(isC?" t":"")+'"><span class="ak">'+String.fromCharCode(65+oi)+'</span><span class="av">'+rich(why[oi])+'</span>'+(isC?'<span class="mk">✓</span>':'')+'</div>';
    }).join("");
    return '<div class="ana">'+rows+'</div>';
  }
  // nghĩa thuật ngữ theo ngôn ngữ: [en, vi, nghĩa tiếng Anh] (build thêm phần tử thứ 3)
  function termDef(t){ return isEN() ? (t[2]||t[1]) : t[1]; }
  function qcardHtml(id,i){
    var q=QIDX[id], first=answers[id], att=attempt[id], ans=q.ans||[], multi=ans.length>1, vi=state.lang==="vi";
    // Đúng ngay từ đầu thì luôn coi là đã lộ đáp án, kể cả sau khi tải lại trang (attempt[]/revealed[] không lưu, chỉ answers[] lưu).
    var done=!!revealed[id] || !!(first && first.ok);
    var cur=att?att.p:(first?first.p:[]);   // lựa chọn của lần thử GẦN NHẤT (khác điểm số — điểm chỉ tính lần đầu ở answers[id])
    var stem='<div class="qstem">'+rich(q.q)+(vi&&q.q_vi?('<span class="vi">'+rich(q.q_vi)+'</span>'):'')+'</div>';
    var opts=q.opts.map(function(o,oi){
      var cls="opt", mk="", sel=cur.indexOf(oi)>-1;
      if(sel && !done) cls+=" sel";
      if(done){ cls+=" done"; if(ans.indexOf(oi)>-1){ cls+=" correct"; mk="✓"; } else if(sel){ cls+=" wrong"; mk="✕"; } }
      else if(att && sel){ cls+=" wrong"; mk="✕"; }
      var ov=(vi&&q.opts_vi&&q.opts_vi[oi])?('<span class="ovi">'+rich(q.opts_vi[oi])+'</span>'):'';
      return '<li><button class="opt'+cls.slice(3)+'" data-i="'+oi+'"'+(done?' aria-disabled="true"':'')+'><span class="k">'+String.fromCharCode(65+oi)+'</span><span class="otxt">'+rich(o)+ov+'</span><span class="mark">'+mk+'</span></button></li>';
    }).join("");
    var after="";
    if(done){
      var curOk=att?att.ok:(first?first.ok:false);
      var verdict=curOk ? '<div class="verdict ok">✓ '+L("Correct","Đúng")+'</div>'
        : '<div class="verdict bad">✕ '+L("Not quite","Chưa đúng")+' <span>· '+L("you picked ","bạn chọn ")+(cur.length?letters(cur):L("nothing","chưa chọn"))+', '+L("the answer is ","đáp án là ")+letters(ans)+'</span></div>';
      var terms=(q.terms||[]).map(function(t){return '<span class="term"><b>'+esc(t[0])+'</b> — '+esc(termDef(t))+'</span>';}).join("");
      var why=whyHtml(q);
      var body=why ? ('<span class="lbl">'+L("Why — each option","Vì sao từng phương án")+'</span>'+why)
                    : ('<span class="lbl">'+L("Why","Vì sao")+'</span><p>'+rich(ratText(q))+'</p>');
      after=verdict+'<div class="reveal">'+body+(terms?('<div class="terms">'+terms+'</div>'):'')+'</div>';
    } else if(att){
      after='<div class="verdict bad">✕ '+L("Not quite — try again","Chưa đúng — chọn lại")+'</div>'
        +'<button class="btn link sm" data-reveal="'+id+'">'+L("Show answer","Xem đáp án")+'</button>';
    }
    return '<div class="qcard" data-card="'+id+'" data-n="'+i+'" id="q-'+id+'">'
      +'<div class="qhead"><span>'+L("Question","Câu")+' '+(i+1)+'</span>'+(multi&&!done?'<span class="multi">'+L("Pick "+ans.length,"Chọn "+ans.length+" phương án")+'</span>':'')+'</div>'
      +stem+'<ul class="opts">'+opts+'</ul>'+after+'</div>';
  }
  function scorebarHtml(lab){
    var s=labStat(lab), ids=labIds(lab);
    var dots=ids.map(function(id,i){
      var r=answers[id], cls=r?(r.ok?" ok":" bad"):"";
      var tip=L("Question","Câu")+" "+(i+1)+(r?(r.ok?L(" · correct"," · đúng"):L(" · wrong"," · sai")):L(" · not answered"," · chưa làm"));
      return '<button class="qdot'+cls+'" data-jump="'+id+'" title="'+tip+'" aria-label="'+tip+'">'+(i+1)+'</button>';
    }).join("");
    var txt = s.done ? ('✓ '+L("Lesson done · ","Xong bài · ")+L(s.c+"/"+s.n+" correct","đúng "+s.c+"/"+s.n))
            : s.all ? ('↺ '+L("Needs review · ","Cần ôn lại · ")+L(s.c+"/"+s.n+" correct","đúng "+s.c+"/"+s.n)+' · '+L("redo the wrong ones to finish the lesson","làm lại câu sai để xong bài"))
            : s.a ? (L("Answered ","Đã làm ")+'<b>'+s.a+'/'+s.n+'</b> · '+L("correct ","đúng ")+'<b>'+s.c+'</b>')
            : L("Not started · "+s.n+" questions","Chưa làm · "+s.n+" câu");
    var acts=(s.w?'<button class="btn sm" data-retry="wrong">↺ '+L("Redo wrong ("+s.w+")","Làm lại câu sai ("+s.w+")")+'</button>':'')
      +(s.a?'<button class="btn link sm" data-retry="all">'+L("Reset lesson","Làm lại cả bài")+'</button>':'');
    return '<div class="scorebar'+(s.done?" done":"")+'"><div class="sc">'+txt+'</div><div class="qdots">'+dots+'</div>'+(acts?'<div class="acts">'+acts+'</div>':'')+'</div>';
  }
  function renderQuestions(lab){
    var ids=labIds(lab);
    return '<section class="sec ques" id="g-ques">'
      +'<div class="sec-h"><h2>'+L("Now the exam","Giờ đến đề thi")+'</h2></div>'
      +'<p class="sub">'+L("Real items from the practice bank that test this objective. Pick an answer to check it — your answers are saved.",
                          "Câu thật trong ngân hàng luyện đề, hỏi đúng mục này. Chọn phương án để xem đúng sai — câu đã làm được lưu lại.")+'</p>'
      +'<div id="scorebar">'+scorebarHtml(lab)+'</div>'
      +'<div class="qlist">'+ids.map(function(id,i){ return qcardHtml(id,i); }).join("")+'</div>'
      +renderPager(lab)
      +'</section>';
  }
  function pickOpt(b){
    var card=b.closest(".qcard"), id=card.getAttribute("data-card"); if(revealed[id]) return;
    var q=QIDX[id], need=(q.ans||[]).length||1, oi=+b.getAttribute("data-i");
    if(need===1){ tryPick(id,[oi]); return; }
    b.classList.toggle("sel");   // câu nhiều đáp án: chọn đủ số phương án thì mới chấm
    var sel=Array.prototype.map.call(card.querySelectorAll(".opt.sel"),function(o){ return +o.getAttribute("data-i"); });
    if(sel.length===need) tryPick(id,sel);
  }
  // Điểm chỉ tính LẦN THỬ ĐẦU TIÊN (answers[id], ghi 1 lần rồi không đổi nữa) — chọn lại sau khi sai chỉ để học.
  function tryPick(id,picks){
    var ans=QIDX[id].ans||[];
    var ok=picks.length===ans.length && picks.every(function(p){ return ans.indexOf(p)>-1; });
    if(!answers[id]){ answers[id]={p:picks, ok:ok}; saveAns(); }
    attempt[id]={p:picks, ok:ok};
    if(ok) revealed[id]=true;
    var card=document.getElementById("q-"+id);
    if(card) card.outerHTML=qcardHtml(id,+card.getAttribute("data-n"));
    refreshProgress();
  }
  function revealAnswer(id){
    revealed[id]=true;
    var card=document.getElementById("q-"+id);
    if(card) card.outerHTML=qcardHtml(id,+card.getAttribute("data-n"));
    refreshProgress();
  }
  function refreshProgress(){
    var lab=currentLab(); if(!lab) return;
    var sb=document.getElementById("scorebar"); if(sb) sb.innerHTML=scorebarHtml(lab);
    var r=document.getElementById("rail");
    if(r){ var st=r.scrollTop; r.outerHTML=renderRail(lab); document.getElementById("rail").scrollTop=st; }
    spy();
  }
  function retry(kind){
    var lab=currentLab(); if(!lab) return;
    var first=null;
    labIds(lab).forEach(function(id){ var r=answers[id]; if(r && (kind==="all" || !r.ok)){ delete answers[id]; delete attempt[id]; delete revealed[id]; if(!first) first=id; } });
    saveAns(); render();
    var el=first&&document.getElementById("q-"+first);
    if(el) el.scrollIntoView({block:"start"});
  }

  function renderPending(){
    var rl=D.labs.filter(isReady)[0];
    return '<section class="sec pending-panel"><h2>'+L("Lessons in progress","Bài đang soạn")+'</h2>'
      +'<p>'+L("Lessons for this certificate are being written.","Các bài của chứng chỉ này đang được soạn.")+'</p>'
      +(rl?('<button class="btn primary" data-open="'+rl.cert+'|'+rl.slug+'">'+L("Open a finished lesson →","Mở một bài đã xong →")+'</button>'):'')
      +'</section>';
  }

  // ── flashcards ──
  // Bộ thẻ lấy từ terms[] của ngân hàng đề (khử trùng theo từ viết thường).
  // "Theo từ": từ ↔ nghĩa. "Theo câu": câu ví dụ chứa đúng từ đó (D.fcs, build ghép từ data/fc-sentences.json) ↔ đọc theo cụm.
  // Hai chế độ dùng chung khoá từ (lk), nên đổi chế độ vẫn giữ được từ đang học.
  function termKey(s){ return String(s).toLowerCase().replace(/\s+/g," ").trim(); }
  // lọc "Cần luyện nói lại": gom thẻ (cả 4 đề) mà lần chấm gần nhất dưới 75 điểm
  function speakOnly(){ return state.fcSpeak && window.PronUI && PronUI.weakCount()>0; }
  function deckItems(scope){
    if(speakOnly()) return deckItemsRaw("all").filter(function(it){ return PronUI.isWeak(it.lk); });
    return deckItemsRaw(scope);
  }
  function deckItemsRaw(scope){
    var qs=D.questions.filter(function(q){ return scope==="all"||q.cert===scope; });
    var out=[], seen={}, sent=cardMode()==="sentence", FC=D.fcs||{};
    qs.forEach(function(q){
      (q.terms||[]).forEach(function(t){
        if(!t||!t[0]||!t[1]) return;
        var lk=termKey(t[0]);
        if(seen[lk]) return; seen[lk]=1;
        if(sent){ if(FC[lk]) out.push({key:"sent::"+lk, lk:lk, term:t[0], def:termDef(t), fc:FC[lk], cert:q.cert, kind:"sentence"}); }
        else out.push({key:"word::"+lk, lk:lk, front:t[0], back:termDef(t), fc:FC[lk]||null, cert:q.cert, kind:"word"});
      });
    });
    return out;
  }
  // tô đậm từ đang học trong câu (bỏ phần trong ngoặc: "job description (JD)" → "job description")
  function hlTerm(text, term){
    var core=String(term).replace(/\s*\([^)]*\)\s*/g," ").trim();
    var m=core ? new RegExp(core.replace(/[.*+?^${}()|[\]\\]/g,"\\$&").replace(/\s+/g,"\\s+"),"i").exec(text) : null;
    if(!m) return esc(text);
    return esc(text.slice(0,m.index))+'<mark class="tw">'+esc(m[0])+'</mark>'+esc(text.slice(m.index+m[0].length));
  }
  var ROLE={core:["Nòng cốt câu","Core"], subj:["Chủ ngữ","Subject"], verb:["Động từ","Verb"], obj:["Tân ngữ","Object"],
    comp:["Bổ ngữ","Complement"], mod:["Bổ nghĩa","Modifier"], prep:["Cụm giới từ","Prepositional phrase"], time:["Thời gian","Time"],
    cond:["Điều kiện","Condition"], purp:["Mục đích","Purpose"], reason:["Lý do","Reason"], contrast:["Tương phản","Contrast"],
    rel:["Mệnh đề quan hệ","Relative clause"], means:["Cách thức","Means"], result:["Kết quả","Result"], intro:["Mở đầu","Intro"], link:["Nối thêm","Linked phrase"]};
  function roleLabel(r){ var x=ROLE[r]; return x ? (isEN()?x[1]:x[0]) : r; }
  // mặt sau thẻ câu: câu có vạch chia cụm đánh số, rồi từng cụm → nghĩa (VI) / diễn giải dễ hơn (EN), nhãn ngữ pháp; cuối là câu dịch trọn (VI)
  function chunksHtml(it){
    var en=isEN(), fc=it.fc;
    var split='<p class="csplit">'+fc.c.map(function(c,i){ return '<span class="cseg"><sup>'+(i+1)+'</sup>'+hlTerm(c[0],it.term)+'</span>'; }).join('<span class="cbar" aria-hidden="true">/</span>')+'</p>';
    var rows=fc.c.map(function(c,i){
      return '<li class="crow"><span class="cn">'+(i+1)+'</span><div class="cbody"><div class="cen">'+hlTerm(c[0],it.term)+'</div>'
        +'<div class="cvi">'+esc(en?c[2]:c[1])+'</div></div><span class="crole">'+esc(roleLabel(c[3]))+'</span>'
        +'<button class="cplay" data-cplay="'+i+'" aria-label="'+(en?"Play phrase ":"Nghe cụm ")+(i+1)+'"><svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/><\/svg></button></li>';
    }).join("");
    return split+'<ol class="chunks">'+rows+'</ol>'
      +(en?'':'<div class="cfull"><span>Dịch trọn</span>'+esc(fc.vi)+'</div>')
      +'<div class="cterm"><b>'+esc(it.term)+'</b> — '+esc(it.def)+'</div>';
  }

  // a card is in today's round if it's new (no record) or its review day has arrived
  function dueDeck(items){ var t=dayNum(); return items.filter(function(it){ var p=known[it.key]; return !p || p.d<=t; }); }
  function statsOf(items){
    var m=0,l=0,n=0;
    items.forEach(function(it){ var p=known[it.key]; if(!p){ n++; } else if(p.b>=3){ m++; } else { l++; } });
    return {mastered:m, learning:l, neu:n, total:items.length};
  }
  function lg(color,label,n){ return '<div class="lg">'+(color?'<span class="d" style="background:'+color+'"></span>':'<span class="d" style="background:transparent"></span>')+'<span>'+esc(label)+'</span><b>'+n+'</b></div>'; }

  function renderCards(){
    var en=state.lang==="en";
    var scope=state.cert;   // mỗi đề một bộ thẻ riêng (UAT 26/09); tiến độ lưu theo từ nên từ chung 2 đề thuộc ở đâu cũng tính
    var items=deckItems(scope);
    var sig=cardMode()+"|"+scope+"|"+state.lang+(speakOnly()?"|sp":"");
    if(deck.sig!==sig){
      deck.sig=sig; deck.flip=false; deck.history=[]; deck.queue=shuffle(dueDeck(items));
      // vừa đổi Theo từ ↔ Theo câu: đưa đúng từ đang học lên đầu (kể cả khi thẻ đó chưa tới hạn ôn)
      if(deck.follow){
        var fi=null; items.forEach(function(it){ if(it.lk===deck.follow) fi=it; });
        if(fi){ deck.queue=deck.queue.filter(function(it){ return it.key!==fi.key; }); deck.queue.unshift(fi); }
        deck.follow=null;
      }
    }
    var st=statsOf(items);
    var mPct=st.total?Math.round(st.mastered/st.total*100):0;
    var lPct=st.total?Math.round(st.learning/st.total*100):0;

    // "Theo câu" có ở cả VI và EN: VI giải nghĩa từng cụm bằng tiếng Việt, EN diễn giải lại bằng tiếng Anh dễ hơn
    var modeSeg='<div class="seg" id="fc-mode">'
      +'<button data-m="word" class="'+(cardMode()==="word"?"on":"")+'">'+(en?"Terms":"Theo từ")+'</button>'
      +'<button data-m="sentence" class="'+(cardMode()==="sentence"?"on":"")+'">'+(en?"Sentences":"Theo câu")+'</button></div>';
    var pc=window.PronUI?PronUI.weakCount():0;
    var spk=pc?'<button class="fc-spk'+(speakOnly()?" on":"")+'" id="fc-spk" aria-pressed="'+(speakOnly()?"true":"false")+'">'
      +'<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/><\/svg>'
      +(en?"Retry speaking":"Cần luyện nói lại")+' <b>'+pc+'</b></button>':'';
    var tools='<div class="fc-tools">'+modeSeg+spk
      +'<div class="fc-count"><button class="fc-reset" id="fc-reset">'+(en?"Reset":"Làm lại")+'</button></div></div>';

    // vertical progress bar (đã thuộc = xanh lá dưới cùng, đang học = xanh dương phía trên) + số liệu
    var bar='<div class="vbar" aria-hidden="true"><div class="seg-m" style="height:'+mPct+'%"></div>'
      +'<div class="seg-l" style="height:'+lPct+'%;bottom:'+mPct+'%"></div></div>';
    var legend='<div class="fc-legend">'
      +lg("var(--ok)",(en?"Mastered":"Đã thuộc"),st.mastered)
      +lg("var(--acc)",(en?"Learning":"Đang học"),st.learning)
      +lg("var(--line-2)",(en?"New":"Chưa học"),st.neu)
      +'<div class="lg lg-div"><span class="d" style="background:transparent"></span><span>'+(en?"Left this round":"Còn lượt này")+'</span><b>'+deck.queue.length+'</b></div>'
      +'<div class="lg"><span class="d" style="background:transparent"></span><span>'+(en?"Total":"Tổng")+'</span><b>'+st.total+'</b></div>'
      +'</div>';
    var statsHtml='<div class="fc-stats">'+bar+legend+'</div>';

    var cur=deck.queue[0], mainHtml;
    if(!cur){
      var msg = st.total===0 ? (en?"No cards in this set yet.":"Bộ này chưa có thẻ nào.")
        : (st.mastered===st.total ? (en?"You've mastered every card here.":"Bạn đã thuộc toàn bộ bộ thẻ này.")
        : (en?"Nothing due right now — spaced repetition will bring cards back on their due day.":"Hiện không còn thẻ đến hạn. Cơ chế lặp lại ngắt quãng sẽ tự đưa thẻ quay lại đúng ngày cần ôn."));
      mainHtml='<div class="fc-done"><div class="big"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/><\/svg></div>'
        +'<h2>'+(en?"Done for now":"Xong lượt này")+'</h2>'
        +'<p>'+msg+'</p>'
        +(st.total?('<button class="btn primary" id="fc-restart">'+(en?"Reset progress":"Làm lại từ đầu")+'</button>'):'')+'</div>';
    } else {
      var isWord=cur.kind==="word";
      var hint='<div class="hint">'+(en?"Tap the card to flip":"Nhấn vào thẻ để lật")+'</div>';
      var chip='<span class="fchip">'+CERT_SHORT[cur.cert]+'</span>';
      var meta='<div class="meta">'+(en?"Did you get it right? Grade it below.":"Bạn nhớ đúng chưa? Chấm ở nút bên dưới.")+'</div>';
      var front, back;
      if(isWord){
        // mặt sau thẻ từ kèm câu ví dụ của chính từ đó (nếu có) — nối sang chế độ Theo câu
        var ex=cur.fc?('<div class="wex"><span>'+(en?"Example":"Ví dụ")+'</span>'+hlTerm(cur.fc.s,cur.front)+'</div>'):'';
        front='<div class="fin"><div class="klabel">'+(en?"Term":"Tiếng Anh")+'</div><div class="word">'+esc(cur.front)+'</div>'+hint+'</div>';
        back='<div class="fin"><div class="klabel">'+(en?"Definition":"Nghĩa tiếng Việt")+'</div><div class="orig">'+esc(cur.front)+'</div><div class="word">'+esc(cur.back)+'</div>'+ex+meta+'</div>';
      } else {
        front='<div class="fin"><div class="klabel">'+(en?"Example sentence · term: ":"Câu ví dụ · từ: ")+'<b>'+esc(cur.term)+'</b></div>'
          +'<div class="sent">'+hlTerm(cur.fc.s,cur.term)+'</div>'
          +'<div class="hint">'+(en?"Read it, then tap to see it phrase by phrase":"Tự đọc hiểu, rồi nhấn để xem phân tích theo cụm")+'</div></div>';
        back='<div class="fin wide"><div class="klabel">'+(en?"Read it phrase by phrase":"Đọc theo cụm")+'</div>'+chunksHtml(cur)+meta+'</div>';
      }
      var card='<div class="flash"><div class="card3d'+(deck.flip?" flip":"")+'" id="fc-card">'
        +'<div class="face'+(deck.flip?" off":"")+'">'+chip+front+'</div>'
        +'<div class="face fback'+(deck.flip?"":" off")+'">'+chip+back+'</div>'
        +'</div>';
      var acts='<div class="fc-actions">'
        +'<button class="prev" id="fc-prev"'+(deck.history.length?"":" disabled")+'>'+(en?"← Back":"← Trước")+'</button>'
        +'<button class="again" id="fc-again">'+(en?"Review again":"Ôn lại")+'</button>'
        +'<button class="known" id="fc-known">'+(en?"I know this":"Đã thuộc")+'</button></div>';
      mainHtml=card+(window.PronUI?PronUI.panel():"")+acts;   // luyện nói: nghe mẫu, ghi âm, chấm phát âm (pron.js)
    }
    return tools+'<div class="fc-body">'+statsHtml+'<div class="flash-col">'+mainHtml+'</div></div>';
  }

  // grade(true)="Đã thuộc" (giãn lịch ôn); grade(false)="Ôn lại" (về mốc gần + gặp lại trong lượt này)
  function grade(good){
    var c=deck.queue.shift(); if(!c) return;
    var prev=known[c.key]?{b:known[c.key].b,d:known[c.key].d}:null;
    var t=dayNum(), b=good?Math.min((prev?prev.b:0)+1,5):1, d=good?t+IV[b]:t+1;
    known[c.key]={b:b,d:d}; saveKnown();
    var requeued=false;
    if(!good){ deck.queue.splice(Math.min(deck.queue.length,6),0,c); requeued=true; }
    deck.history.push({card:c, prev:prev, requeued:requeued});
    deck.flip=false; render();
  }
  function undo(){
    var h=deck.history.pop(); if(!h) return;
    if(h.requeued){ var i=deck.queue.indexOf(h.card); if(i>-1) deck.queue.splice(i,1); }
    if(h.prev) known[h.card.key]=h.prev; else delete known[h.card.key];
    saveKnown(); deck.queue.unshift(h.card); deck.flip=false; render();
  }
  function resetKnown(){
    deckItems(state.cert).forEach(function(it){ delete known[it.key]; });
    saveKnown(); deck.sig=null; render();
  }
  function wireCards(){
    Array.prototype.forEach.call(document.querySelectorAll("#fc-mode button"),function(b){
      b.onclick=function(){ var m=b.getAttribute("data-m"); if(state.cardMode===m)return;
        deck.follow=deck.queue[0]?deck.queue[0].lk:null;   // giữ từ đang học khi đổi chế độ
        state.cardMode=m; deck.sig=null; save(); render(); };
    });
    var card=document.getElementById("fc-card");
    if(card) card.onclick=function(){ deck.flip=!deck.flip; card.classList.toggle("flip",deck.flip);
      card.children[0].classList.toggle("off",deck.flip); card.children[1].classList.toggle("off",!deck.flip); };
    var prev=document.getElementById("fc-prev"); if(prev) prev.onclick=function(){ if(!prev.disabled) undo(); };
    var again=document.getElementById("fc-again"); if(again) again.onclick=function(){ grade(false); };
    var kn=document.getElementById("fc-known"); if(kn) kn.onclick=function(){ grade(true); };
    var rs=document.getElementById("fc-reset"); if(rs) rs.onclick=resetKnown;
    var sp=document.getElementById("fc-spk"); if(sp) sp.onclick=function(){ state.fcSpeak=!speakOnly(); deck.sig=null; save(); render(); };
    var rst=document.getElementById("fc-restart"); if(rst) rst.onclick=resetKnown;
    if(window.PronUI) PronUI.wire(document.getElementById("speak")?deck.queue[0]:null, isEN());
  }
  function cardMode(){ return state.cardMode==="sentence" ? "sentence" : "word"; }
  if(window.PronUI) PronUI.onReady=function(){ if(state.view==="cards"){ deck.sig=null; render(); } };

  // ── Luyện đề: bộ máy luyện đề cũ (PRACTICE.tpl) chạy trong iframe srcdoc, dùng đúng key lưu cũ <đề>-console-v2 ──
  function effTheme(){ return state.theme || (matchMedia("(prefers-color-scheme:dark)").matches?"dark":"light"); }
  function practiceData(c){ try{ return JSON.parse(localStorage.getItem(c+"-console-v2"))||{}; }catch(e){ return {}; } }
  function practiceStat(c){
    var d=practiceData(c), h=d.hist||[], lv=d.live;
    if(lv && lv.list && lv.list.length){
      return {live:true, idx:(lv.idx||0)+1, n:lv.list.length, runs:h.length};
    }
    if(h.length){ var last=h[h.length-1]; return {live:false, pct:last.pct, c:last.c, n:last.n, runs:h.length}; }
    return null;
  }
  function practiceLine(c){
    var p=practiceStat(c);
    if(!p) return '<span class="pr-line">'+L("Practice: not tried yet","Luyện đề: chưa làm lần nào")+'</span>';
    if(p.live) return '<span class="pr-line live">'+L("Practice in progress: question "+p.idx+"/"+p.n,"Luyện đề đang dở: câu "+p.idx+"/"+p.n)+'</span>';
    return '<span class="pr-line">'+L("Practice: last ","Luyện đề: lần gần nhất ")+'<b>'+p.pct+'%</b> · '+p.runs+' '+L(p.runs>1?"runs":"run","lượt")+'</span>';
  }
  // dòng "Điểm yếu" trên màn danh sách đề — chỉ hiện khi đã nộp ít nhất 1 bảng điểm (của đề nào cũng được)
  function weakLine(c){
    var s=window.REVIEW && window.REVIEW.summary ? window.REVIEW.summary(rvCtx(), c) : null;
    if(!s) return '';
    if(!s.lessons) return '<span class="pr-line">'+L("Weak spots: nothing to review","Điểm yếu: không có bài cần ôn")+'</span>';
    return '<button class="pr-line weak" data-weak="'+c+'">'+L("Weak spots: "+s.lessons+" lessons · "+s.done+"/"+s.q+" done","Điểm yếu: "+s.lessons+" bài · "+s.done+"/"+s.q+" câu")+' →</button>';
  }
  function renderPractice(){
    return '<div class="pv"><iframe id="pv-frame" title="'+L("Practice","Luyện đề")+' '+esc(D.certs[state.cert].code)+'"></iframe></div>';
  }
  function mountPractice(){
    var f=document.getElementById("pv-frame"), P=window.PRACTICE, c=state.cert;
    if(!f||!P) return;
    var qs=D.questions.filter(function(q){ return q.cert===c; });
    var data=P.bp[c]+"\n;BANK.push.apply(BANK,"+JSON.stringify(qs).replace(/<\//g,"<\\/")+");\n";
    var lang=isEN()?"en":"vi";
    var tpl=(P.tpl[lang]||P.tpl.vi).split("__LANG__").join(lang).split("__CERT_CODE__").join(D.certs[c].code).split("__CERT_SLUG__").join(c)
      .split("__CERT_COLOR__").join(EXAM_COLOR[c]).split("__THEME__").join(effTheme());
    tpl=tpl.replace("/*__FONTS__*/","").replace("/*__DATA__*/",function(){ return data; });
    var bridge='\x3cscript>document.addEventListener("keydown",function(e){if((e.code==="Space"||e.key===" ")&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.shiftKey){var el=document.activeElement;if(el&&/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))return;e.preventDefault();if(!e.repeat&&window.parent)window.parent.postMessage({type:"ql-space-down"},"*");}},true);document.addEventListener("keyup",function(e){if(e.code==="Space"||e.key===" "){var el=document.activeElement;if(el&&/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))return;e.preventDefault();if(window.parent)window.parent.postMessage({type:"ql-space-up"},"*");}},true);<\/script>';
    f.srcdoc='<!doctype html><html lang="'+lang+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="assets/css/fonts.css"><\/head><body>'+tpl+bridge+'<\/body><\/html>';
  }

  // tab "Điểm yếu" (review.js): nộp score report → bài + câu nên ôn
  function rvCtx(){ return { D:D, state:state, L:L, esc:esc, order:CERT_ORDER, short:CERT_SHORT, color:EXAM_COLOR, openLab:openLab, rerender:render }; }

  function prepCtx(){ return { state:state, L:L, esc:esc, color:EXAM_COLOR, rerender:render }; }

  function archCtx(){ return { state:state, go:go,
    show:function(){ render(); window.scrollTo(0,0); },
    openLesson:function(task){
      var lab=D.labs.filter(function(l){ return l.cert===state.cert && l.task===task; })[0];
      if(lab) openLab(state.cert, lab.slug);
    } }; }

  function render(){
    renderId++;
    var v=document.getElementById("view");
    if(!_manifestLoaded){
      document.documentElement.lang=state.lang;
      renderLoading(v, ensureManifest());
      return;
    }
    applyChrome();
    document.body.classList.remove("top-hidden");
    document.body.classList.toggle("pv-on", state.view==="practice");
    document.body.classList.remove("al-bench"); document.documentElement.classList.remove("lb-noscroll");
    if(state.view==="archlab" && !window.ARCHLAB.available(state.cert)) state.view="labs";
    if(state.view==="practice"){
      if(!window.PRACTICE || !_qLoaded[state.cert]){
        renderLoading(v, ensurePractice(state.cert));
        return;
      }
      v.innerHTML=renderPractice();
      measureBar(); mountPractice(); return;
    } else if(state.view==="cards"){
      var cScope=cardScope();
      var needCerts=cScope==="all"?Object.keys(D.certs||{}):[state.cert];
      var missingQ=needCerts.some(function(c){ return !_qLoaded[c]; });
      var missingFc=needCerts.some(function(c){ return !_fcLoaded[c]; });
      if(missingQ || missingFc){
        renderLoading(v, Promise.all(needCerts.map(function(c){ return Promise.all([ensureQuestions(c), ensureFlashcards(c)]); })));
        return;
      }
      v.innerHTML='<div class="cards-wrap"><div class="cards-intro"><h1>'+L("Flashcards","Thẻ từ")+'</h1><p>'
        +L("Terms from the question bank, each with an example sentence you can read phrase by phrase. Flip, then mark it — cards you know come back later, the rest come back soon.",
           "Từ lấy từ ngân hàng đề, mỗi từ có một câu ví dụ đọc được theo từng cụm. Lật thẻ rồi chấm: thẻ đã thuộc sẽ quay lại sau vài ngày, thẻ chưa thuộc sẽ gặp lại sớm.")+'</p></div>'+renderCards()+'</div>';
      wireCards();
    } else if(state.view==="review" && window.REVIEW){
      var missingAllQ=Object.keys(D.certs||{}).some(function(c){ return !_qLoaded[c]; });
      if(missingAllQ){
        renderLoading(v, ensureAllQuestions());
        return;
      }
      var rc=rvCtx(); v.innerHTML=window.REVIEW.render(rc); window.REVIEW.mount(v.firstChild, rc);
    } else if(state.view==="prep" && window.PREPV && window.PREPV.available(state.cert)){
      var pc=prepCtx(); v.innerHTML=window.PREPV.render(pc); window.PREPV.mount(v.firstChild, pc);
    } else if(state.view==="archlab"){
      if(!window.ARCHLAB_DATA){
        renderLoading(v, ensureArchlab());
        return;
      }
      var ac=archCtx(); v.innerHTML=window.ARCHLAB.render(ac); window.ARCHLAB.mount(v.firstChild, ac);
    } else if(state.view==="home"){
      v.innerHTML=renderHome();
    } else {
      var lab=readyLab(state.cert,state.slugs[state.cert]);
      if(!lab){
        v.innerHTML='<div class="lab">'+renderRail(null)+'<div class="lab-main">'+renderPending()+'</div></div>';
      } else if(!lab._loaded || !_qLoaded[state.cert] || (window.ARCHLAB.available(lab.cert) && !window.ARCHLAB_DATA)){
        var tasks=[ensureLab(state.cert, lab.slug)];
        if(window.ARCHLAB.available(lab.cert)) tasks.push(ensureArchlab());
        renderLoading(v, Promise.all(tasks), lab);
        return;
      } else {
        state.slugs[state.cert]=lab.slug; save();
        v.innerHTML='<div class="lab">'+renderRail(lab)+'<div class="lab-main">'
          +jumpNavHtml(lab)+runningBanner()
          +renderGuide(lab)+renderDemo(lab)+renderHands(lab)+(window.ARCHLAB.available(lab.cert)?window.ARCHLAB.lessonCard(lab.task, archCtx()):"")+renderQuestions(lab)+'</div></div>';
        // lần đầu thấy chữ Việt trong sơ đồ, phông có thể chưa tải xong → đo bằng phông thay thế (hẹp hơn ~9%); đo lại khi phông về
        if(!isEN()){ fitViLabels(); if(document.fonts) document.fonts.ready.then(fitViLabels); }
        flowDemo();
        sizeDiagram();
      }
    }
    measureBar();
    spy();
  }

  // mọi nút trong trang dùng chung một bộ bắt sự kiện (trang vẽ lại nhiều lần)
  document.getElementById("view").addEventListener("click",function(e){
    var t=e.target;
    if(t.closest("[data-retry-load]")){ render(); return; }
    var al=t.closest('.archlab a[href^="#/"]');
    if(al){ e.preventDefault(); window.ARCHLAB.navigate(al.getAttribute("href"), archCtx()); return; }
    var el=t.closest("[data-open]");
    if(el){ var p=el.getAttribute("data-open").split("|"); openLab(p[0],p[1]); return; }
    el=t.closest("[data-go]"); if(el){ go(el.getAttribute("data-go")); return; }
    el=t.closest("[data-group]"); if(el){ e.preventDefault(); state.cert=el.getAttribute("data-group"); save(); render(); window.scrollTo(0,0); return; }
    el=t.closest("[data-practice]"); if(el){ state.cert=el.getAttribute("data-practice"); go("practice"); return; }
    el=t.closest("[data-weak]"); if(el){ state.cert=el.getAttribute("data-weak"); go("review"); return; }
    el=t.closest(".opt");
    if(el && el.closest(".qcard")){
      var selTxt=(window.getSelection&&window.getSelection().toString())||"";
      if(selTxt.trim()) return;   // đang bôi đen chữ để copy/search thì không tính là chọn đáp án
      pickOpt(el); return;
    }
    el=t.closest("[data-jump]");
    if(el){ var c=document.getElementById("q-"+el.getAttribute("data-jump")); if(c) c.scrollIntoView({behavior:"smooth",block:"start"}); return; }
    el=t.closest("[data-qtoggle]");
    if(el){
      qJumpOpen=!qJumpOpen;
      var lb2=currentLab();
      var r3=document.getElementById("rail"); if(r3){ var st3=r3.scrollTop; r3.outerHTML=renderRail(lb2); document.getElementById("rail").scrollTop=st3; }
      var jw=document.getElementById("qjumpwrap"); if(jw && lb2) jw.outerHTML=jumpNavHtml(lb2);
      return;
    }
    el=t.closest("[data-retry]"); if(el){ retry(el.getAttribute("data-retry")); return; }
    el=t.closest("[data-reveal]"); if(el){ revealAnswer(el.getAttribute("data-reveal")); return; }
    el=t.closest("[data-railtoggle]"); if(el){ railListOpen=!railListOpen; var lb=currentLab(); var r=document.getElementById("rail"); if(r) r.outerHTML=renderRail(lb); return; }
    el=t.closest("[data-dom]"); if(el){ railOpen[state.cert+el.getAttribute("data-dom")]=true; var r2=document.getElementById("rail"), st=r2?r2.scrollTop:0; if(r2){ r2.outerHTML=renderRail(currentLab()); document.getElementById("rail").scrollTop=st; } spy(); return; }
    el=t.closest("[data-slug]");
    if(el){ if(el.disabled) return; state.slugs[state.cert]=el.getAttribute("data-slug"); railListOpen=false; save(); render(); window.scrollTo(0,0); return; }
    el=t.closest("[data-hcopy]");
    if(el){ var hc=el.getAttribute("data-hcopy").split("|"), hd=D.handson[hc[0]]; copyText(handsCmds(hd)[+hc[1]].cmd,el); return; }
    el=t.closest("[data-ccopy]");
    if(el){ var cbox=el.closest(".code"), pre=cbox&&cbox.querySelector("pre"); if(pre) copyText(pre.textContent,el); return; }
    el=t.closest("[data-hstate]");
    if(el){
      var hv=el.getAttribute("data-hstate").split("|"); handsState[hv[0]]=hv[1]; saveHands();
      el.parentNode.querySelectorAll(".hseg").forEach(function(b){ var on=b===el; b.classList.toggle("on",on); b.setAttribute("aria-pressed",String(on)); });
      var hb=document.getElementById("hrun"); if(hb) hb.outerHTML=runningBanner();
      return;
    }
    el=t.closest("[data-jump-step]");
    if(el){ var stEl=document.querySelector('[data-anchor="step-'+el.getAttribute("data-jump-step")+'"]'); if(stEl){ stEl.scrollIntoView({behavior:"smooth",block:"start"}); stEl.classList.remove("es-flash"); void stEl.offsetWidth; stEl.classList.add("es-flash"); } return; }
    el=t.closest("[data-sec]");
    if(el){ e.preventDefault(); var s=document.getElementById(el.getAttribute("data-sec")); if(s) s.scrollIntoView({behavior:"smooth",block:"start"}); setSecActive(el.getAttribute("data-sec")); return; }
    if(t.closest("#animtoggle")){ animPaused=!animPaused; applyAnimPaused(); return; }
    if(t.closest("#figfit")){ figFit=!figFit; sizeDiagram(); return; }
  });

  // điện thoại: cuộn xuống thì giấu thanh trên cho rộng chỗ đọc, cuộn lên thì hiện lại
  var lastY=window.scrollY, mqPhone=window.matchMedia("(max-width:760px)");
  window.addEventListener("scroll", function(){
    var y=window.scrollY;
    if(mqPhone.matches){
      if(y>lastY+6 && y>120) document.body.classList.add("top-hidden");
      else if(y<lastY-6 || y<60) document.body.classList.remove("top-hidden");
    }
    lastY=y; spy();
  }, {passive:true});
  window.addEventListener("resize", function(){ measureBar(); sizeDiagram(); spy(); });

  var ql=window.QuickLang?window.QuickLang.init({
    getLang:function(){ return state.lang; },
    setLang:function(l,persist){ state.lang=l; if(persist!==false) save(); render(); },
    anchorRoot:"#view",
    peekControls:"#langsw button"
  }):null;

  measureBar();
  render();
})();

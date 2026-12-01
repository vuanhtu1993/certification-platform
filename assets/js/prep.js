/* Tab "Khóa prep" — 4 khóa prep chính thức (Skilljar) dựng lại theo giao diện Labs.
 * Dữ liệu KHÔNG nhúng trong learn.html: prep-index.js (danh mục) + prep-<track>.js (nội dung, tải khi mở khóa),
 * sinh bởi tools/prep-build.mjs. Bản công khai không có các file này → window.PREP rỗng → tab tự ẩn.
 * Mỗi lần hiện 1 màn: tóm tắt tiếng Việt + nguyên văn tiếng Anh + bài tập dựng lại (mcq / pick / write / reveal).
 * app.html gọi PREPV.render(ctx) rồi PREPV.mount(el, ctx). */
(function(root){
  "use strict";
  var LS="learn-prep-v1";
  var TRACK_OF={ccao:"associate",ccdv:"developer",ccarf:"architect-foundations",ccarp:"architect-professional"};
  var KIND={module:["Module","Mô-đun"],teaching:["Lesson","Bài giảng"],scenario:["Scenario","Tình huống"],checkpoint:["Checkpoint","Kiểm tra nhanh"],
    exercise:["Exercise","Bài tập"],quiz:["Quiz","Quiz"],summary:["Summary","Tổng kết"],failure:["Failure case","Ca thất bại"],
    cumulative:["Cumulative","Tổng hợp"],recap:["Recap","Ôn lại"],lesson:["Lesson","Bài học"]};
  var st=(function(){ try{ return JSON.parse(localStorage.getItem(LS))||{}; }catch(e){ return {}; } })();
  st.pos=st.pos||{}; st.done=st.done||{}; st.w=st.w||{};
  function save(){ try{ localStorage.setItem(LS,JSON.stringify(st)); }catch(e){} }
  var railOpen=false, loading={}, C=null;

  function L(en,vi){ return C.L(en,vi); }
  function esc(t){ return C.esc(t); }
  function vi(){ return C.state.lang!=="en"; }
  function track(){ return TRACK_OF[C.state.cert]; }
  function meta(){ return root.PREP && root.PREP.tracks[track()]; }
  function data(){ return root.PREP_T && root.PREP_T[track()]; }
  function pos(){ var p=st.pos[track()]||{m:0,s:0}; var d=data(); if(d){ p.m=Math.min(p.m,d.modules.length-1); p.s=Math.min(p.s,d.modules[p.m].screens.length-1); } return p; }
  function dkey(m,s){ return m.id+"/"+s.id; }
  function modDone(mi){ var M=meta().modules[mi], n=0, d=data(); if(!d) return 0; d.modules[mi].screens.forEach(function(s){ if(st.done[dkey(d.modules[mi],s)]) n++; }); return n; }
  function allDone(){ var d=data(), n=0, t=0; if(!d) return {n:0,t:meta().modules.reduce(function(a,m){return a+m.n;},0)}; d.modules.forEach(function(m){ m.screens.forEach(function(s){ t++; if(st.done[dkey(m,s)]) n++; }); }); return {n:n,t:t}; }
  function kindL(k){ var x=KIND[k]||[k,k]; return L(x[0],x[1]); }

  function available(cert){ return !!(root.PREP && root.PREP.tracks[TRACK_OF[cert]]); }

  function loadTrack(cb){
    var t=track();
    if(loading[t]) return;
    loading[t]=1;
    var s=document.createElement("script"); s.src="prep-"+t+".js";
    s.onload=cb; s.onerror=function(){ loading[t]="err"; cb(); };
    document.head.appendChild(s);
  }

  // ── khung trang ──
  function render(ctx){
    C=ctx;
    var M=meta();
    if(!M) return '<div class="kp-empty"><h1>'+L("Prep courses","Khóa prep")+'</h1><p>'+L("Not available in this build.","Bản này không có khóa prep.")+'</p></div>';
    var d=data();
    if(!d){
      var err=loading[track()]==="err";
      return '<div class="kp-empty"><h1>'+esc(M.title)+'</h1><p>'+(err?L("Course file is missing — run tools/prep-build.mjs.","Thiếu file khóa — chạy tools/prep-build.mjs."):L("Loading the course…","Đang tải khóa học…"))+'</p></div>';
    }
    var p=pos(), mod=d.modules[p.m], scr=mod.screens[p.s];
    return '<div class="lab kp" id="pv">'+rail(d,p)+'<div class="lab-main kp-main">'+head(d,p)+screen(mod,scr,p)+nav(d,p)+'</div></div>';
  }

  function rail(d,p){
    var a=allDone(), pct=a.t?Math.round(a.n/a.t*100):0, mod=d.modules[p.m];
    var info='<div class="rcert" style="--c:'+C.color[C.state.cert]+'"><div class="kp-rk">'+L("Official prep course","Khóa prep chính thức")+'</div><div class="rname">'+esc(meta().title)+'</div>'
      +'<div class="rprog"><span class="bar"><i style="width:'+pct+'%"></i></span><span>'+L("Done ","Đã học ")+a.n+'/'+a.t+' '+L("screens","màn")+'</span></div></div>';
    var toggle='<button class="rail-toggle" data-kp-rail aria-expanded="'+(railOpen?"true":"false")+'"><span class="rt-k">'+L("Module ","Mô-đun ")+(p.m+1)+'/'+d.modules.length+' · '+L("Screen ","Màn ")+(p.s+1)+'/'+mod.screens.length+'</span>'
      +'<span class="rt-t">'+esc(mod.screens[p.s].title)+'</span><span class="chev">'+(railOpen?L("Close ▴","Đóng ▴"):L("Contents ▾","Mục lục ▾"))+'</span></button>';
    var list="";
    d.modules.forEach(function(m,mi){
      var dn=modDone(mi), name='<b class="kp-mn">'+(m.eyebrow==="Anthropic Academy"?L("Course ","Khóa "):"M")+m.num+'</b> '+esc(m.title);
      if(mi!==p.m){
        list+='<div class="rgroup"><button class="rdom" data-kp-mod="'+mi+'"><span class="dname">'+name+'</span><span class="dn">'+dn+'/'+m.screens.length+'</span><span class="chev" aria-hidden="true">›</span></button></div>';
        return;
      }
      list+='<div class="rgroup open"><div class="dlabel"><span>'+name+'</span><span class="dn">'+dn+'/'+m.screens.length+'</span></div>';
      var lastSec=null;
      m.screens.forEach(function(s,si){
        var sec=s.sec||"";
        if(sec && sec!==lastSec && m.screens.length>6){ list+='<div class="kp-rsec">'+esc(sec)+'</div>'; }
        lastSec=sec;
        var on=si===p.s, done=!!st.done[dkey(m,s)];
        list+='<button class="rlab'+(on?" on":"")+'" data-kp-go="'+mi+'|'+si+'"'+(on?' aria-current="page"':'')+'><span class="st'+(done?" done":"")+'">'+(done?"✓":"")+'</span><span>'+esc(s.title)
          +(s.w&&s.w.length?' <span class="kp-tagdot" title="'+L("Has exercises","Có bài tập")+'">●</span>':'')+'</span></button>';
      });
      list+='</div>';
    });
    return '<aside class="rail kp-rail'+(railOpen?" open":"")+'" id="kp-rail">'+info+toggle+'<div class="rail-list">'+list+'</div></aside>';
  }

  function head(d,p){
    var m=d.modules[p.m], seg="";
    if(m.screens.length<=30){
      seg='<div class="kp-seg" role="list">'+m.screens.map(function(s,si){
        var c=(si===p.s?" on":"")+(st.done[dkey(m,s)]?" done":"");
        return '<button class="kp-sg'+c+'" data-kp-go="'+p.m+'|'+si+'" title="'+esc((si+1)+". "+s.title)+'" aria-label="'+esc((si+1)+". "+s.title)+'"></button>';
      }).join("")+'</div>';
    } else {
      var n=modDone(p.m); seg='<div class="kp-seg kp-seg-bar"><span class="bar"><i style="width:'+Math.round(n/m.screens.length*100)+'%"></i></span></div>';
    }
    var kick=(m.eyebrow==="Anthropic Academy"?L("Course ","Khóa ")+m.num:L("Module ","Mô-đun ")+m.num)+' / '+d.modules.length;
    return '<header class="kp-head"><div class="kp-kick">'+esc(meta().title.replace(/^Claude Certified /,""))+' · '+kick+'</div><h1 class="kp-h1">'+esc(m.title)+'</h1>'+seg+'</header>';
  }

  function screen(m,s,p){
    var meta2='<span class="kp-tag k-'+esc(s.kind)+'">'+esc(kindL(s.kind))+'</span>'
      +(s.section?'<span>'+esc(s.section)+'</span>':'')+(s.minutes?'<span>· '+s.minutes+' '+L("min","phút")+'</span>':'')
      +'<span class="kp-pos">'+L("Screen ","Màn ")+(p.s+1)+'/'+m.screens.length+'</span>';
    var sum="";
    // màn có bài tập: ý chính thường nêu đáp án → gập lại, tự mở khi đã làm xong mọi bài tập của màn
    if(vi() && s.vi && s.vi.length) sum=s.w.length
      ?'<details class="kp-vi kp-vi-ans"'+(tried()?' open':'')+'><summary class="kp-vi-h">Ý chính · có đáp án<span class="kp-vi-note"> — tự mở khi bạn làm xong bài tập, hoặc bấm để xem</span></summary><ul>'+s.vi.map(function(x){ return '<li>'+x+'</li>'; }).join("")+'</ul></details>'
      :'<section class="kp-vi"><div class="kp-vi-h">Ý chính</div><ul>'+s.vi.map(function(x){ return '<li>'+x+'</li>'; }).join("")+'</ul></section>';
    else if(vi() && !m.keyed) sum='<p class="kp-novi">Chưa có tóm tắt tiếng Việt cho mô-đun này.</p>';
    return '<article class="kp-screen" id="kp-screen"><div class="kp-meta">'+meta2+'</div><h2 class="kp-title">'+esc(s.title)+'</h2>'+sum
      +'<div class="kp-body" lang="en">'+s.html+'</div></article>';
  }

  function nav(d,p){
    var m=d.modules[p.m], last=p.s===m.screens.length-1, lastMod=p.m===d.modules.length-1;
    var first=p.s===0&&p.m===0;
    var nextL=last?(lastMod?L("Mark done — course finished","Đã học — hết khóa"):L("Done · Next module ›","Đã học · Mô-đun tiếp ›")):L("Done · Next ›","Đã học · Màn tiếp ›");
    return '<nav class="kp-nav"><button class="btn" data-kp-prev'+(first?" disabled":"")+'>‹ '+L("Back","Màn trước")+'</button>'
      +'<span class="kp-navmid">'+(p.s+1)+' / '+m.screens.length+'</span>'
      +'<button class="btn primary" data-kp-next>'+nextL+'</button></nav>'
      +'<p class="kp-src">'+L("Original English text: Anthropic prep course on Skilljar — local copy for personal review, not published.","Nguyên văn tiếng Anh: khóa prep của Anthropic trên Skilljar — bản lưu để tự ôn, không công khai.")
      +(m.src?' <a href="'+esc(m.src)+'" target="_blank" rel="noopener">'+L("Open original ↗","Mở bản gốc ↗")+'</a>':'')+'</p>';
  }

  // ── bài tập ──
  function wkey(i){ var d=data(), p=pos(), m=d.modules[p.m]; return dkey(m,m.screens[p.s])+"/"+i; }
  function ws(i){ var k=wkey(i); return st.w[k]||(st.w[k]={sel:{},chk:0}); }
  function LET(i){ return String.fromCharCode(65+i); }
  function whyHtml(it){ return (it.why?'<div class="pw-why-en" lang="en">'+it.why+'</div>':'')+(vi()&&it.why_vi?'<div class="pw-why-vi">'+it.why_vi+'</div>':''); }

  function widget(w,i){
    var s=ws(i), h="";
    if(w.type==="mcq"){
      var nOk=0, nAns=0;
      w.items.forEach(function(it,qi){
        var ans=[].concat(it.ans), multi=ans.length>1, sel=s.sel[qi], done=multi?!!(s.chk&&s.chk[qi]):sel!=null;
        var picked=[].concat(sel==null?[]:sel), ok=done&&picked.length===ans.length&&picked.every(function(x){ return ans.indexOf(x)>=0; });
        if(done){ nAns++; if(ok) nOk++; }
        h+='<div class="pw-q'+(done?(ok?" ok":" bad"):"")+'"><div class="pw-qn">'+L("Question ","Câu ")+(qi+1)+(multi?' <span class="pw-multi">'+L("choose "+ans.length,"chọn "+ans.length)+'</span>':'')+'</div><div class="pw-stem" lang="en">'+it.stem+'</div><div class="pw-opts">'
          +it.opts.map(function(o,oi){
            var c=picked.indexOf(oi)>=0?" sel":"";
            if(done){ if(ans.indexOf(oi)>=0) c+=" right"; else if(picked.indexOf(oi)>=0) c+=" wrong"; }
            return '<button class="pw-opt'+c+'" data-pw="'+i+'" data-pw-opt="'+qi+'|'+oi+'"'+(done?" disabled":"")+'><span class="pw-l">'+LET(oi)+'</span><span lang="en">'+o+'</span></button>';
          }).join("")+'</div>'
          +(multi&&!done?'<div class="pw-foot"><button class="btn sm" data-pw="'+i+'" data-pw-chk="'+qi+'"'+(picked.length?"":" disabled")+'>'+L("Check","Kiểm tra")+'</button></div>':'')
          +(done?'<div class="pw-why"><b>'+(ok?L("Correct","Đúng"):L("Not quite — answer ","Chưa đúng — đáp án ")+ans.map(LET).join(", "))+'</b>'+whyHtml(it)+'</div>':'')+'</div>';
      });
      var top='<div class="pw-h"><span class="pw-k">'+L("Quiz","Quiz")+' · '+w.items.length+' '+L("questions","câu")+'</span><span class="pw-score">'+(nAns?nOk+'/'+nAns+' '+L("correct","đúng"):L("Pick an answer — it is graded right away","Bấm chọn — chấm ngay"))+'</span>'
        +(nAns?'<button class="btn link sm" data-pw="'+i+'" data-pw-reset>'+L("Retry","Làm lại")+'</button>':'')+'</div>';
      return '<div class="pw pw-mcq" data-pw-box="'+i+'">'+top+h+'</div>';
    }
    if(w.type==="pick"){
      var chosen=0, right=0;
      w.items.forEach(function(it,ri){
        var sel=s.sel[ri]; if(sel!=null) chosen++;
        var ok=s.chk&&sel===it.ans; if(ok) right++;
        h+='<div class="pw-row'+(s.chk?(ok?" ok":" bad"):"")+'"><div class="pw-txt" lang="en"><span class="pw-rn">'+(ri+1)+'</span><span>'+it.text+'</span></div><div class="pw-chips">'
          +w.options.map(function(o){
            var c=sel===o.id?" sel":"";
            if(s.chk){ if(o.id===it.ans) c+=" right"; else if(sel===o.id) c+=" wrong"; }
            return '<button class="pw-chip'+c+'" data-pw="'+i+'" data-pw-pick="'+ri+'|'+esc(o.id)+'"'+(s.chk?" disabled":"")+' lang="en">'+esc(o.label)+'</button>';
          }).join("")+'</div>'
          +(s.chk?'<div class="pw-why">'+(ok?'':'<b>'+L("Answer: ","Đáp án: ")+esc(lab(w,it.ans))+'</b>')+whyHtml(it)+'</div>':'')+'</div>';
      });
      var foot=s.chk
        ?'<span class="pw-score">'+(s.peek?L("Answers shown","Đã xem đáp án"):right+'/'+w.items.length+' '+L("correct","đúng"))+'</span><button class="btn sm" data-pw="'+i+'" data-pw-reset>'+L("Retry","Làm lại")+'</button>'
        :'<span class="pw-score">'+L("Chosen ","Đã chọn ")+chosen+'/'+w.items.length+'</span><button class="btn link sm" data-pw="'+i+'" data-pw-peek>'+L("Show answers","Xem đáp án")+'</button><button class="btn primary sm" data-pw="'+i+'" data-pw-check'+(chosen===w.items.length?"":" disabled")+'>'+L("Check","Kiểm tra")+'</button>';
      return '<div class="pw pw-pick" data-pw-box="'+i+'"><div class="pw-h"><span class="pw-k">'+L("Exercise","Bài tập")+'</span>'+(w.prompt?'<span class="pw-prompt" lang="en">'+esc(w.prompt)+'</span>':'')+'</div>'+h+'<div class="pw-foot">'+foot+'</div></div>';
    }
    if(w.type==="write"){
      return '<div class="pw pw-write" data-pw-box="'+i+'"><div class="pw-h"><span class="pw-k">'+L("Your answer","Câu trả lời của bạn")+'</span><span class="pw-prompt">'+L("Write first, then compare with the model answer.","Viết trước, rồi so với đáp án mẫu.")+'</span></div>'
        +'<textarea class="pw-ta" data-pw="'+i+'" data-pw-txt rows="4" lang="en" placeholder="'+esc(w.placeholder||"")+'">'+esc(s.txt||"")+'</textarea>'
        +(s.chk?'<div class="pw-model"><div lang="en">'+w.model+'</div>'+(vi()&&w.model_vi?'<div class="pw-why-vi">'+w.model_vi+'</div>':'')+'</div>'
          :'<div class="pw-foot"><button class="btn sm" data-pw="'+i+'" data-pw-check>'+L("Show model answer","Xem đáp án mẫu")+'</button></div>')+'</div>';
    }
    if(w.type==="reveal"){
      return '<div class="pw pw-reveal" data-pw-box="'+i+'">'+(s.chk?'<div class="pw-model" lang="en">'+w.html+'</div>'+(vi()&&w.html_vi?'<div class="pw-why-vi">'+w.html_vi+'</div>':'')
        :'<button class="btn sm" data-pw="'+i+'" data-pw-check>'+esc(w.label||L("Show answer","Xem đáp án"))+'</button>')+'</div>';
    }
    return "";
  }
  function lab(w,id){ var o=w.options.filter(function(x){ return x.id===id; })[0]; return o?o.label:id; }
  function curScreen(){ var d=data(), p=pos(); return d.modules[p.m].screens[p.s]; }
  function tried(){
    return curScreen().w.every(function(w,i){
      var x=st.w[wkey(i)]; if(!x) return false;
      if(w.type!=="mcq") return !!x.chk;
      return w.items.every(function(it,qi){ return [].concat(it.ans).length>1 ? !!(x.chk&&x.chk[qi]) : x.sel[qi]!=null; });
    });
  }
  function paint(el,i){
    var w=curScreen().w[i], box=el.querySelector('[data-pw-box="'+i+'"]'); if(!box) return;
    var t=document.createElement("div"); t.innerHTML=widget(w,i); box.replaceWith(t.firstChild);
  }
  function fillSlots(el){
    var s=curScreen();
    Array.prototype.forEach.call(el.querySelectorAll(".pw-slot"),function(slot){
      var i=+slot.getAttribute("data-w"), w=s.w[i]; if(!w) return;
      var t=document.createElement("div"); t.innerHTML=widget(w,i); slot.replaceWith(t.firstChild);
    });
  }

  // ── điều hướng ──
  function goTo(mi,si){ var t=track(); st.pos[t]={m:mi,s:si}; railOpen=false; save(); C.rerender(); window.scrollTo(0,0); }
  function next(){
    var d=data(), p=pos(), m=d.modules[p.m];
    st.done[dkey(m,m.screens[p.s])]=1;
    if(p.s<m.screens.length-1) goTo(p.m,p.s+1);
    else if(p.m<d.modules.length-1) goTo(p.m+1,0);
    else { save(); C.rerender(); }
  }
  function prev(){ var d=data(), p=pos(); if(p.s>0) goTo(p.m,p.s-1); else if(p.m>0) goTo(p.m-1,d.modules[p.m-1].screens.length-1); }
  function firstUnread(mi){ var d=data(), m=d.modules[mi]; for(var i=0;i<m.screens.length;i++) if(!st.done[dkey(m,m.screens[i])]) return i; return 0; }

  function mount(el,ctx){
    C=ctx;
    if(!el) return;
    if(meta() && !data()){ loadTrack(function(){ C.rerender(); }); return; }
    if(!data()) return;
    fillSlots(el);
    el.addEventListener("click",function(e){
      var t=e.target, b;
      if((b=t.closest("[data-kp-next]"))){ next(); return; }
      if((b=t.closest("[data-kp-prev]"))){ prev(); return; }
      if((b=t.closest("[data-kp-go]"))){ var g=b.getAttribute("data-kp-go").split("|"); goTo(+g[0],+g[1]); return; }
      if((b=t.closest("[data-kp-mod]"))){ var mi=+b.getAttribute("data-kp-mod"); goTo(mi,firstUnread(mi)); return; }
      if((b=t.closest("[data-kp-rail]"))){ railOpen=!railOpen; var r=document.getElementById("kp-rail"); if(r){ r.classList.toggle("open",railOpen); var d=data(); r.outerHTML=rail(d,pos()); } return; }
      // bài tập
      if((b=t.closest("[data-pw]"))){
        var i=+b.getAttribute("data-pw"), w=curScreen().w[i], s=ws(i);
        if(b.hasAttribute("data-pw-opt")){
          var q=b.getAttribute("data-pw-opt").split("|"), qi=+q[0], oi=+q[1], ans=[].concat(w.items[qi].ans);
          if(ans.length>1){ var cur=[].concat(s.sel[qi]==null?[]:s.sel[qi]), k=cur.indexOf(oi); if(k>=0) cur.splice(k,1); else cur.push(oi); s.sel[qi]=cur; }
          else s.sel[qi]=oi;
        } else if(b.hasAttribute("data-pw-chk")){ s.chk=s.chk||{}; if(typeof s.chk!=="object") s.chk={}; s.chk[+b.getAttribute("data-pw-chk")]=1; }
        else if(b.hasAttribute("data-pw-pick")){ var pk=b.getAttribute("data-pw-pick").split("|"); s.sel[+pk[0]]=pk[1]; }
        else if(b.hasAttribute("data-pw-check")) s.chk=1;
        else if(b.hasAttribute("data-pw-peek")){ w.items.forEach(function(it,ri){ s.sel[ri]=it.ans; }); s.chk=1; s.peek=1; }
        else if(b.hasAttribute("data-pw-reset")){ st.w[wkey(i)]={sel:{},chk:0}; }
        else return;
        save(); paint(el,i);
        var dv=el.querySelector(".kp-vi-ans"); if(dv && !dv.open && tried()) dv.open=true;
        return;
      }
      // nội dung gốc: lật thẻ, tab
      if((b=t.closest(".x-flip-card"))){ b.classList.toggle("x-flipped"); return; }
      if((b=t.closest(".x-tab-btn"))){
        var box=b.closest(".x-tabs")||b.parentElement.parentElement, id=b.getAttribute("data-tab");
        Array.prototype.forEach.call(box.querySelectorAll(".x-tab-btn"),function(x){ x.classList.toggle("x-active",x===b); });
        Array.prototype.forEach.call(box.querySelectorAll(".x-tab-panel"),function(x){ x.classList.toggle("x-active",x.getAttribute("data-tab")===id); });
        return;
      }
    });
    el.addEventListener("input",function(e){
      var t=e.target; if(!t.hasAttribute("data-pw-txt")) return;
      ws(+t.getAttribute("data-pw")).txt=t.value; save();
    });
    var on=el.querySelector(".rlab.on"), r=document.getElementById("kp-rail");
    if(on && r && r.scrollHeight>r.clientHeight){ r.scrollTop=Math.max(0,on.offsetTop-r.clientHeight/2); }
  }

  root.PREPV={ render:render, mount:mount, available:available };
})(window);

;document.head.insertAdjacentHTML('beforeend','<style id="prep-css">'+"/* Tab \"Khóa prep\" (prep.js). Dùng lại token màu/chữ + khung .lab/.rail của Labs, không định nghĩa màu mới.\n   Lớp .x-* = lớp của nội dung gốc Skilljar (prep-build.mjs thêm tiền tố để khỏi trùng lớp của learn/). */\n.kp-empty{max-width:640px;margin:40px auto;display:flex;flex-direction:column;gap:10px;color:var(--ink-2)}\n.kp-rk{font-size:11.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--acc-text)}\n.kp-mn{font-family:var(--mono);font-size:11.5px;font-weight:600;color:var(--ink-3);margin-right:2px}\n.rgroup.open .dlabel .kp-mn{color:var(--acc-text)}\n.kp-rsec{font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--ink-3);padding:10px 8px 3px 35px}\n.kp-tagdot{color:var(--acc);font-size:8px;vertical-align:middle;margin-left:2px}\n.rlab.on .kp-tagdot{color:var(--acc-text)}\n\n.kp-main{gap:18px;max-width:820px}\n.kp-head{display:flex;flex-direction:column;gap:8px}\n.kp-kick{font-size:12.5px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--ink-3)}\n.kp-h1{font-size:clamp(26px,3.4vw,34px)}\n.kp-seg{display:flex;gap:4px;margin-top:6px}\n.kp-sg{flex:1;height:8px;min-width:8px;border:0;padding:0;border-radius:var(--r-pill);background:var(--line);transition:background var(--dur) var(--ease)}\n.kp-sg:hover{background:var(--line-strong)}\n.kp-sg.done{background:color-mix(in srgb,var(--ok) 55%,var(--line))}\n.kp-sg.on{background:var(--acc);transform:scaleY(1.5)}\n.kp-seg-bar .bar{flex:1}\n\n.kp-screen{background:var(--surface);border:1px solid var(--line);border-radius:var(--r-lg);padding:26px 30px 30px;display:flex;flex-direction:column;gap:14px;min-width:0}\n.kp-meta{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;font-size:13px;color:var(--ink-3)}\n.kp-pos{margin-left:auto;font-family:var(--mono);font-size:12px}\n.kp-tag{display:inline-flex;align-items:center;height:24px;padding:0 10px;border-radius:var(--r-pill);font-size:12px;font-weight:700;background:var(--surface-2);color:var(--ink-2)}\n.kp-tag.k-quiz,.kp-tag.k-checkpoint,.kp-tag.k-exercise,.kp-tag.k-cumulative{background:var(--acc-soft);color:var(--acc-text)}\n.kp-tag.k-scenario,.kp-tag.k-failure{background:var(--flag-soft);color:var(--flag)}\n.kp-tag.k-summary,.kp-tag.k-recap{background:var(--ok-soft);color:var(--ok)}\n.kp-title{font-size:clamp(22px,2.6vw,28px)}\n.kp-vi{border-left:3px solid var(--acc);background:var(--acc-soft);border-radius:0 var(--r-md) var(--r-md) 0;padding:12px 16px 12px 16px}\n.kp-vi-h{font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--acc-text);margin-bottom:4px}\n.kp-vi ul{margin:0;padding-left:18px;display:flex;flex-direction:column;gap:4px;font-size:14.5px;line-height:1.55}\n.kp-vi strong{color:var(--ink)}\n.kp-vi-ans>summary{cursor:pointer;margin-bottom:0;list-style-position:outside}\n.kp-vi-ans[open]>summary{margin-bottom:4px}\n.kp-vi-note{text-transform:none;letter-spacing:0;font-weight:500;color:var(--ink-3)}\n.kp-novi{font-size:13px;color:var(--ink-3)}\n\n/* nội dung gốc */\n.kp-body{display:flex;flex-direction:column;gap:12px;font-size:15.5px;line-height:1.68;color:var(--ink);min-width:0;overflow-wrap:anywhere}\n.kp-body>*{margin:0}\n.kp-body p,.kp-body ul,.kp-body ol,.kp-body h3,.kp-body h4{margin:0}\n.kp-body ul,.kp-body ol{padding-left:22px;display:flex;flex-direction:column;gap:6px}\n.kp-body h2,.kp-body .x-section-h{font-family:var(--head);font-size:20px;font-weight:600;margin-top:10px}\n.x-section-h span,.x-section-h div{display:block;font-family:var(--body);font-size:15.5px;font-weight:400;line-height:1.65;margin-top:6px;color:var(--ink)}\n.x-section-h div:empty,.x-section-h div:has(>br:only-child){display:none}\n.kp-body h3,.kp-body .x-sub-h{font-family:var(--head);font-size:17px;font-weight:600;margin-top:4px}\n.kp-body h4{font-size:15px;font-weight:700;margin:0 0 4px}\n.kp-body a{color:var(--acc-text)}\n.kp-body code{font-family:var(--mono);font-size:.88em;background:var(--surface-2);padding:1px 5px;border-radius:4px}\n.kp-body pre,.x-codeblock{font-family:var(--mono);font-size:13px;line-height:1.55;background:var(--surface-2);border:1px solid var(--line);border-radius:var(--r-md);padding:12px 14px;overflow-x:auto;white-space:pre}\n.kp-body pre code{background:none;padding:0}\n.kp :not(pre)>code{overflow-wrap:anywhere}\n.x-kw{color:var(--acc-text);font-weight:600}.x-str{color:var(--ok)}.x-fn{color:var(--dg-ink)}.x-cm{color:var(--ink-3);font-style:italic}\n.x-code-caption{font-size:12.5px;color:var(--ink-3)}\n.x-lede{font-size:17px;color:var(--ink-2);line-height:1.6}\n.x-term{border-bottom:1px dotted var(--ink-3);cursor:help}\n.x-callout,.x-scenario,.x-panel,.x-honor-block,.x-sources-block,.x-feedback-box,.x-prompt-card,.x-ccr-box,.x-box{border:1px solid var(--line);background:var(--ground);border-radius:var(--r-md);padding:12px 16px;display:flex;flex-direction:column;gap:8px}\n.x-callout{border-left:3px solid var(--dg)}\n.x-callout-neutral{border-left-color:var(--line-strong)}\n.x-callout-failure,.x-callout-danger{border-left-color:var(--bad);background:var(--bad-soft)}\n.x-callout-label,.x-scenario-label,.x-sources-label,.x-honor-q,.x-prompt-label,.x-ccr-label,.x-sig-label,.x-feedback-label,.x-callout-danger-label,.x-panel-title{font-size:12px;font-weight:700;letter-spacing:.07em;text-transform:uppercase;color:var(--ink-3)}\n.x-scenario{border-left:3px solid var(--flag)}\n.x-sources-block{font-size:13px;color:var(--ink-3)}\n.x-table-scroll,.x-dtable-wrap{overflow-x:auto}\n.x-dtable,.kp-body table{width:100%;border-collapse:collapse;font-size:14px;line-height:1.5}\n.x-dtable th,.x-dtable td,.kp-body table th,.kp-body table td{overflow-wrap:normal;border-bottom:1px solid var(--line);padding:8px 10px;text-align:left;vertical-align:top}\n.x-dtable th,.kp-body table th{font-size:12.5px;font-weight:700;color:var(--ink-2);background:var(--surface-2)}\n.kp-body table{display:block;overflow-x:auto}\n.x-objective-list{list-style:none;padding:0!important}\n.x-objective-list li{display:flex;gap:10px;align-items:flex-start}\n.x-lo-num,.x-rn,.x-recap-num,.x-dc-num,.x-decision-num,.x-stage-num,.x-diagram-node-num,.x-snum{flex:none;width:24px;height:24px;border-radius:50%;display:inline-grid;place-items:center;font-family:var(--head);font-weight:600;font-size:13.5px;background:var(--surface-2);border:1px solid var(--line-2);color:var(--ink)}\n.x-recap-item,.x-gloss-item,.x-signal-item,.x-callout-item,.x-exrow{display:flex;gap:12px;align-items:flex-start;padding:10px 0;border-bottom:1px solid var(--line)}\n.x-recap-item:last-of-type{border-bottom:0}\n/* thẻ lật: bấm để xem mặt sau (không xoay 3D — đọc được cả khi tắt chuyển động) */\n.x-flip-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px}\n.x-flip-card{border:1px solid var(--line-2);border-radius:var(--r-md);background:var(--ground);cursor:pointer;min-height:118px;transition:border-color var(--dur) var(--ease)}\n.x-flip-card:hover{border-color:var(--acc)}\n.x-flip-face{padding:14px 16px;display:flex;flex-direction:column;gap:6px;height:100%}\n.x-flip-back{display:none;font-size:14px;line-height:1.55}\n.x-flip-card.x-flipped{background:var(--surface);border-color:var(--acc)}\n.x-flip-card.x-flipped .x-flip-front{display:none}\n.x-flip-card.x-flipped .x-flip-back{display:flex}\n.x-flip-eyebrow{font-size:11.5px;font-weight:700;letter-spacing:.07em;text-transform:uppercase;color:var(--ink-3)}\n.x-flip-front h4{font-family:var(--head);font-size:17px;font-weight:600;line-height:1.3}\n.x-flip-hint{margin-top:auto;font-size:12.5px;font-weight:600;color:var(--acc-text)}\n/* tab của nội dung gốc */\n.x-tabs{display:flex;flex-direction:column;gap:0;border:1px solid var(--line);border-radius:var(--r-md);overflow:hidden}\n.x-tab-strip{display:flex;flex-wrap:wrap;gap:0;background:var(--surface-2);border-bottom:1px solid var(--line)}\n.x-tab-btn{border:0;background:none;padding:10px 14px;font-size:14px;font-weight:600;color:var(--ink-3);position:relative}\n.x-tab-btn:hover{color:var(--ink)}\n.x-tab-btn.x-active{color:var(--ink);background:var(--surface)}\n.x-tab-btn.x-active::after{content:\"\";position:absolute;left:10px;right:10px;bottom:-1px;height:2px;background:var(--acc)}\n.x-tab-panel{display:none;padding:14px 16px;flex-direction:column;gap:10px}\n.x-tab-panel.x-active{display:flex}\ndetails.x-clickdown,details.x-table-reveal,details.kp-tx{border:1px solid var(--line);border-radius:var(--r-md);background:var(--ground)}\ndetails.x-clickdown>summary,details.x-table-reveal>summary,details.kp-tx>summary{cursor:pointer;padding:10px 14px;font-weight:600;font-size:14.5px}\ndetails[open]>summary{border-bottom:1px solid var(--line)}\n.x-cd-body,details.x-table-reveal>table,details.kp-tx>p{padding:10px 14px}\ndetails.kp-tx{font-size:14.5px;color:var(--ink-2)}\ndetails.kp-tx>p{margin:0}\n.kp-vid{display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:600;color:var(--ink-3);background:var(--surface-2);border-radius:var(--r-pill);padding:2px 10px}\n.x-diagram-row,.x-diagram-flow{display:flex;flex-direction:column;gap:6px}\n.x-diagram-node{border:1px solid var(--line-2);border-radius:var(--r-md);padding:8px 12px;background:var(--ground);display:flex;gap:10px;align-items:center}\n.x-diagram-arrow{text-align:center;color:var(--ink-3)}\n.x-hotspot-strip{display:flex;flex-wrap:wrap;gap:8px}\n.x-hotspot-dot{display:flex;align-items:center;gap:8px;border:1px solid var(--line-2);border-radius:var(--r-pill);padding:4px 12px 4px 4px;background:var(--ground)}\n.x-hotspot-num{width:24px;height:24px;border-radius:50%;background:var(--acc);color:var(--acc-ink);display:grid;place-items:center;font-weight:700;font-size:13px}\n.x-hotspot-label{font-size:13.5px;font-weight:600}\n.x-hotspot-connector{display:none}\n.x-feedback:empty,.x-hotspot-detail:empty,.x-rationale,.x-opt-rationale:empty{display:none}\n.x-honor-input,.kp-body textarea{width:100%;min-height:96px;font:inherit;font-size:14.5px;border:1px solid var(--line-2);border-radius:var(--r-md);padding:10px 12px;background:var(--surface);color:var(--ink);resize:vertical}\n\n/* bài tập dựng lại */\n.pw{border:1px solid var(--line-2);border-radius:var(--r-lg);background:var(--ground);padding:16px 18px;display:flex;flex-direction:column;gap:14px;font-size:15px}\n.pw-h{display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 12px}\n.pw-k{font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--acc-text)}\n.pw-prompt{font-size:14px;color:var(--ink-2)}\n.pw-score{font-size:13.5px;font-weight:600;color:var(--ink-2);margin-left:auto}\n.pw-h .pw-score+.btn{margin-left:-4px}\n.pw-q{display:flex;flex-direction:column;gap:10px;padding-top:14px;border-top:1px solid var(--line)}\n.pw-qn{font-size:12.5px;font-weight:700;color:var(--ink-3)}\n.pw-multi{font-weight:600;color:var(--flag);margin-left:6px}\n.pw-stem{font-weight:500;line-height:1.55}\n.pw-opts{display:flex;flex-direction:column;gap:6px}\n.pw-opt{display:grid;grid-template-columns:26px minmax(0,1fr);gap:10px;align-items:start;text-align:left;width:100%;border:1px solid var(--line-2);background:var(--surface);border-radius:var(--r-md);padding:9px 12px;font-size:14.5px;line-height:1.5;transition:border-color var(--dur) var(--ease),background var(--dur) var(--ease)}\n.pw-opt:hover:not(:disabled){border-color:var(--acc)}\n.pw-opt:disabled{cursor:default}\n.pw-l{width:24px;height:24px;border-radius:50%;border:1px solid var(--line-2);display:grid;place-items:center;font-size:12.5px;font-weight:700;color:var(--ink-2)}\n.pw-opt.sel{border-color:var(--acc);background:var(--acc-soft)}\n.pw-opt.right{border-color:var(--ok);background:var(--ok-soft)}\n.pw-opt.right .pw-l{background:var(--ok);border-color:var(--ok);color:var(--surface)}\n.pw-opt.wrong{border-color:var(--bad);background:var(--bad-soft)}\n.pw-opt.wrong .pw-l{background:var(--bad);border-color:var(--bad);color:var(--surface)}\n.pw-opt:disabled:not(.right):not(.wrong){opacity:.62}\n.pw-why{display:flex;flex-direction:column;gap:6px;font-size:14px;line-height:1.55;border-left:3px solid var(--line-strong);padding:4px 0 4px 12px}\n.pw-q.ok .pw-why,.pw-row.ok .pw-why{border-left-color:var(--ok)}\n.pw-q.bad .pw-why,.pw-row.bad .pw-why{border-left-color:var(--bad)}\n.pw-q.ok .pw-why>b{color:var(--ok)}.pw-q.bad .pw-why>b,.pw-row.bad .pw-why>b{color:var(--bad)}\n.pw-why-en{color:var(--ink-2)}\n.pw-why-vi{color:var(--ink)}\n.pw-why-vi::before{content:\"VI · \";font-size:11.5px;font-weight:700;letter-spacing:.06em;color:var(--acc-text)}\n.pw-row{display:flex;flex-direction:column;gap:8px;padding-top:12px;border-top:1px solid var(--line)}\n.pw-txt{display:flex;gap:10px;align-items:flex-start;line-height:1.5}\n.pw-rn{flex:none;width:22px;height:22px;border-radius:50%;background:var(--surface-2);border:1px solid var(--line-2);display:grid;place-items:center;font-size:12px;font-weight:700;margin-top:1px}\n.pw-row.ok .pw-rn{background:var(--ok);border-color:var(--ok);color:var(--surface)}\n.pw-row.bad .pw-rn{background:var(--bad);border-color:var(--bad);color:var(--surface)}\n.pw-chips{display:flex;flex-wrap:wrap;gap:6px;padding-left:32px}\n.pw-chip{border:1px solid var(--line-2);background:var(--surface);border-radius:var(--r-pill);padding:5px 12px;font-size:13.5px;font-weight:600;color:var(--ink-2);min-height:32px}\n.pw-chip:hover:not(:disabled){border-color:var(--acc);color:var(--ink)}\n.pw-chip:disabled{cursor:default}\n.pw-chip.sel{border-color:var(--acc);background:var(--acc-soft);color:var(--acc-text)}\n.pw-chip.right{border-color:var(--ok);background:var(--ok-soft);color:var(--ok)}\n.pw-chip.wrong{border-color:var(--bad);background:var(--bad-soft);color:var(--bad);text-decoration:line-through}\n.pw-chip:disabled:not(.right):not(.wrong){opacity:.55}\n.pw-row .pw-why{margin-left:32px}\n.pw-foot{display:flex;flex-wrap:wrap;align-items:center;gap:8px 10px;justify-content:flex-end}\n.pw-foot .pw-score{margin-left:0;margin-right:auto}\n.pw-ta{width:100%;font:inherit;font-size:14.5px;border:1px solid var(--line-2);border-radius:var(--r-md);padding:10px 12px;background:var(--surface);color:var(--ink);resize:vertical}\n.pw-model table,.pw-why table{display:block;overflow-x:auto;max-width:100%}\n.pw-model{min-width:0;display:flex;flex-direction:column;gap:8px;border-left:3px solid var(--ok);background:var(--ok-soft);border-radius:0 var(--r-md) var(--r-md) 0;padding:10px 14px;font-size:14.5px;line-height:1.6}\n\n/* điều hướng dưới: luôn thấy nút \"tiếp\" */\n.kp-nav{position:sticky;bottom:0;z-index:5;display:flex;align-items:center;gap:12px;padding:12px 0 calc(12px + env(safe-area-inset-bottom,0px));background:linear-gradient(to top,var(--page) 75%,transparent)}\n.kp-nav .btn.primary{margin-left:auto}\n.kp-navmid{font-family:var(--mono);font-size:13px;color:var(--ink-3)}\n.kp-nav .btn:disabled{opacity:.45;cursor:default}\n.kp-src{font-size:12.5px;color:var(--ink-3);margin-top:-6px}\n.kp-src a{color:var(--acc-text)}\n\n@media (max-width:760px){\n  .kp-nav{bottom:calc(60px + env(safe-area-inset-bottom,0px));padding-bottom:12px}\n  .kp-screen{padding:18px 16px 22px;border-radius:var(--r-md)}\n  .kp-body{font-size:15px}\n  .kp-chips,.pw-chips{padding-left:0}\n  .pw-row .pw-why{margin-left:0}\n  .pw{padding:14px}\n  .kp-navmid{display:none}\n  .kp-pos{margin-left:0}\n}\n/* khối Trước/Sau của bài gốc: hiện cả hai cạnh nhau thay cho nút chuyển */\n.x-ba-block{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px}\n.x-ba-toggle{display:none}\n.x-ba-panel{border:1px solid var(--line);border-left:3px solid var(--bad);background:var(--bad-soft);border-radius:0 var(--r-md) var(--r-md) 0;padding:10px 14px;min-width:0}\n.x-ba-panel.x-after{border-left-color:var(--ok);background:var(--ok-soft)}\n.x-ba-label{font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--ink-2);margin-bottom:4px}\n.x-ba-panel p{margin:0}\n.pw .btn{white-space:normal;max-width:100%;text-align:left;height:auto}\n.x-selfgrade,.pw-model .selfgrade{display:none}\n"+'</style>');

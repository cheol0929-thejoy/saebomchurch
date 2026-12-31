/* 새봄교회 홈페이지 첫 화면 알림 카드(포스터 2장) — 오너 지시 2026-12-22(가정새벽교회 팝업 내림 · 성탄감사예배/송구영신예배 포스터).
   #pops 안의 .pop 하나가 카드 한 장. data-until(한국 시각) 까지만 보인다: YYYY-MM-DD 는 그 날짜까지, YYYY-MM-DDTHH:MM 은 그 분부터 안 뜬다 — 방문자 기기의 시간대와 무관하고, 지나면 저절로 안 뜬다.
   휴대폰(699px 이하)은 한 번에 한 장만 보이고(CSS) 첫 장을 닫으면 둘째 장이 같은 자리에 나온다. 넓은 화면은 두 장을 나란히 보인다.
   「오늘 하루 보지 않기」는 카드마다 따로, 이 기기 브라우저 저장소(localStorage)에 오늘 날짜 한 줄만 적는다(기기 밖으로 보내지 않는다).
   닫기: ✕ · ESC(보이는 첫 카드). 뒤 화면은 그대로 쓸 수 있다(가림막·스크롤 막기·초점 가두기 없음).
   네트워크·쿠키·외부 주소를 쓰지 않는다. audit_site.py 가 이 파일의 sha256 을 고정해 확인한다. */
(function(){
  var box=document.getElementById("pops");if(!box)return;
  var BASE="saebom-popup-hide-";
  function two(n){return(n<10?"0":"")+n;}
  var k=new Date(Date.now()+324e5),today=k.getUTCFullYear()+"-"+two(k.getUTCMonth()+1)+"-"+two(k.getUTCDate());
  function wanted(p){
    var until=p.getAttribute("data-until")||"",now=today+"T"+two(k.getUTCHours())+":"+two(k.getUTCMinutes());
    if(!/^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2})?$/.test(until)||(until.length>10?now>=until:today>until))return false;
    try{if(window.localStorage.getItem(BASE+p.getAttribute("data-key"))===today)return false;}catch(e){}
    return true;
  }
  var cards=Array.prototype.filter.call(box.querySelectorAll(".pop"),wanted);
  if(!cards.length)return;
  function shown(){return cards.filter(function(p){return !p.hidden&&getComputedStyle(p).display!=="none";});}
  function key(e){if(e.key==="Escape"||e.key==="Esc"){var v=shown();if(v.length)close(v[0]);}}
  function close(p){
    if(p.hidden)return;
    var had=p.contains(document.activeElement);
    p.hidden=true;
    var left=shown();
    if(had){
      if(left.length){left[0].querySelector("[data-pop-close]").focus({preventScroll:true});}
      else{var m=document.getElementById("main")||document.body;m.setAttribute("tabindex","-1");m.focus({preventScroll:true});m.removeAttribute("tabindex");}
    }
    if(!left.length)document.removeEventListener("keydown",key);
  }
  function place(){var h=document.querySelector(".hd");if(h)box.style.setProperty("--pop-top",Math.max(0,Math.round(h.getBoundingClientRect().bottom))+12+"px");}
  function open(){place();cards.forEach(function(p){p.hidden=false;});document.addEventListener("keydown",key);}
  cards.forEach(function(p){
    p.querySelector("[data-pop-close]").addEventListener("click",function(){close(p);});
    p.querySelector("[data-pop-today]").addEventListener("click",function(){try{window.localStorage.setItem(BASE+p.getAttribute("data-key"),today);}catch(e){}close(p);});
  });
  var started=false;
  function show(){requestAnimationFrame(function(){requestAnimationFrame(open);});}
  function go(){
    if(started)return;started=true;
    var f=document.fonts,t=cards[0].querySelector(".pop-today"),done=false;
    function fin(){if(done)return;done=true;show();}
    setTimeout(fin,1500);
    try{var s=getComputedStyle(t);f.load(s.fontWeight+" "+s.fontSize+" "+s.fontFamily,t.textContent).then(fin,fin);}catch(e){fin();}
  }
  var types=(window.PerformanceObserver&&PerformanceObserver.supportedEntryTypes)||[];
  if(types.indexOf("paint")>=0){
    try{var po=new PerformanceObserver(function(l){if(l.getEntriesByName("first-contentful-paint").length){po.disconnect();go();}});po.observe({type:"paint",buffered:true});}catch(e){}
    window.addEventListener("load",function(){setTimeout(go,500);});  /* safety net: a page without contentful paint entry still opens */
  }else if(document.readyState==="complete")go();else window.addEventListener("load",go);
})();

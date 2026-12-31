(function(){
  var now=Date.now();
  function kst(t){return new Date(t+324e5);}
  /* countdown to Sunday 11:00 Korea time */
  var cd=document.getElementById("cd"),cl=document.getElementById("cdl");
  function tick(){
    var t=Date.now(),k=kst(t),add=(7-k.getUTCDay())%7;
    var target=Date.UTC(k.getUTCFullYear(),k.getUTCMonth(),k.getUTCDate()+add,2,0,0);
    if(target+54e5<t)target+=7*864e5;
    var s=Math.floor((target-t)/1000);
    if(s<=0){cl.textContent="지금은";cd.textContent="주일예배 시간입니다";return;}
    var d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60),x=s%60;
    function two(n){return(n<10?"0":"")+n;}
    cl.textContent="다음 주일예배까지";cd.textContent=(d?d+"일 ":"")+two(h)+":"+two(m)+":"+two(x);
  }
  tick();setInterval(tick,1000);
  /* the year: next one large, a few after it, the rest folded, past ones folded away */
  var ev=document.querySelector(".cal .ev");
  if(ev){
    var k=kst(now),today=k.toISOString().slice(0,10);
    var gone=document.querySelector(".cal .gone"),more=document.querySelector(".cal .more"),shown=0;
    var live=Array.prototype.slice.call(ev.children).filter(function(li){
      if(li.getAttribute("data-end")>=today)return true;
      gone.querySelector("ol").appendChild(li);gone.hidden=false;return false;
    });
    var n=live.filter(function(li){return !li.hasAttribute("data-undated");})[0];   /* the next dated one is the large one */
    if(n){n.className="next";ev.insertBefore(n,ev.firstChild);}
    live.forEach(function(li){if(li===n)return;if(shown<2)shown++;else more.querySelector("ol").appendChild(li);});
    if(!more.querySelector("li"))more.hidden=true;
  }
  /* newest bulletin and sermon from the published pages themselves */
  function page(name,fn){fetch(name,{cache:"no-cache"}).then(function(r){if(!r.ok)throw 0;return r.text();}).then(function(t){fn(new DOMParser().parseFromString(t,"text/html"));}).catch(function(){});}
  function put(row,sel,text){var el=document.querySelector('[data-row="'+row+'"] '+sel);if(el&&text)el.textContent=text;}
  function rows(){
  page("news.html",function(d){
    var w=d.querySelector(".nw-week"),h=w&&w.querySelector("h2"),m=w&&w.querySelector(".nw-meta .nw");
    if(h&&m){put("news","b",h.textContent.trim());put("news","span",m.textContent.trim());}
  });
  page("sermons.html",function(d){
    var c=d.querySelectorAll("main tbody tr:first-child td");
    if(c.length>=3){put("sermon","small","이번 주 말씀 · "+c[0].textContent.trim()+" · 신철 목사");put("sermon","b",c[1].textContent.trim());put("sermon","span",c[2].textContent.trim());}
  });
  }
  var sec=document.querySelector(".word27");
  if(sec&&window.IntersectionObserver){var so=new IntersectionObserver(function(a){if(a[0].isIntersecting){so.disconnect();rows();}},{rootMargin:"200px"});so.observe(sec);}else rows();
  /* today's word (2027-01-01, no daily push): devotion = the app's published data read at visit time, day opens 05:00 Korea time as in the app;
     films = data/today.json (from = public time), shown from that time. The visitor's browser asks YouTube nothing before a tap (privacy page); our morning look runs tools/check_films.py. Nothing fresh = the plain link stays. */
  var APP="https://cheol0929-thejoy.github.io/saebom/app/data/";
  function json(u){return fetch(u,{cache:"no-cache"}).then(function(r){if(!r.ok)throw 0;return r.json();});}
  function fresh(ms){return Date.now()-ms<3*864e5;}
  var c=document.querySelector('[data-card="devotion"]');
  if(c)json(APP+"index.json").then(function(ix){
    var open=kst(Date.now()-5*36e5).toISOString().slice(0,10);
    var iso=ix.days.map(function(d){return d.iso;}).filter(function(d){return d<=open;}).sort().pop();
    if(!iso||!fresh(Date.parse(iso+"T05:00:00+09:00")))return;
    return json(APP+iso+".json").then(function(e){
      var p=(e.voices||[]).filter(function(x){return x.key==="p";})[0]||{};
      var own=e.audio?(e.audio_base||APP)+e.audio:null,a1=p.src||own,a2=p.fallback||own;
      c.querySelector(".when").textContent="· "+Number(iso.slice(5,7))+"월 "+Number(iso.slice(8))+"일";
      c.querySelector(".t").textContent=e.title;c.querySelector(".r").textContent=e.ref;
      var b=c.querySelector(".pbtn");b.hidden=false;
      b.addEventListener("click",function(){
        if(!a1){window.location.href=c.querySelector(".open").href;return;}
        var a=document.createElement("audio");a.controls=true;a.src=a1;var second=false;
        a.addEventListener("error",function(){if(!second&&a2&&a2!==a1){second=true;a.src=a2;a.play();}});
        c.appendChild(a);b.hidden=true;a.play();a.focus();
      });
    });
  }).catch(function(){});
  json("data/today.json").then(function(d){
    ["raised","question"].forEach(function(key){
      var card=document.querySelector('[data-card="'+key+'"]');
      var list=(d[key]||[]).filter(function(e){var t=Date.parse(e.from);return t<=Date.now()&&fresh(t);}).sort(function(a,b){return Date.parse(b.from)-Date.parse(a.from);});
      var e=list[0];if(!card||!e)return;
          card.querySelector("a").href=e.url;card.querySelector(".t").textContent=e.title;
          var img=new Image();img.alt="";img.width=360;img.height=640;
          img.onload=function(){card.querySelector(".ph").appendChild(img);};
          if(window.IntersectionObserver){var io=new IntersectionObserver(function(a){if(a[0].isIntersecting){io.disconnect();img.src=e.img;}},{rootMargin:"120px"});io.observe(card);}else img.src=e.img;
    });
  }).catch(function(){});
})();

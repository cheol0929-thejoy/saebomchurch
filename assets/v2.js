(function(){
  function kst(t){return new Date(t+324e5);}
  var cd=document.getElementById("cd"),cl=document.getElementById("cdl");
  function two(n){return(n<10?"0":"")+n;}
  function tick(){
    var t=Date.now(),k=kst(t),target=Date.UTC(k.getUTCFullYear(),k.getUTCMonth(),k.getUTCDate()+(7-k.getUTCDay())%7,2,0,0);
    if(target+54e5<t)target+=7*864e5;
    var s=Math.floor((target-t)/1000);
    if(s<=0){cl.textContent="지금은";cd.textContent="주일예배 시간입니다";return;}
    var d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60);
    cl.textContent="다음 주일예배까지";cd.textContent=(d?d+"일 ":"")+two(h)+":"+two(m)+":"+two(s%60);
  }
  tick();setInterval(tick,1000);
  /* today's devotion = the app's published data; a day opens 05:00 Korea time, as in the app; set again when the day changes on an open page */
  var APP="https://cheol0929-thejoy.github.io/saebom/app/data/",box=document.getElementById("devo"),btn=box.querySelector(".pbtn");
  var q=function(s){return box.querySelector(s);},plain={when:q(".when").textContent,t:q(".t b").textContent},now=null,shown=null,a1=null,a2=null;
  function json(u){return fetch(u,{cache:"no-cache"}).then(function(r){if(!r.ok)throw 0;return r.json();});}
  function clear(){var a=q("audio");if(a)a.remove();btn.hidden=true;q(".when").textContent=plain.when;q(".t b").textContent=plain.t;q(".r").textContent="";shown=null;}
  function load(){
    var open=kst(Date.now()-5*36e5).toISOString().slice(0,10),a=q("audio");
    if(shown===open||(a&&!a.paused))return;           /* up to date, or someone is listening */
    if(now===open&&shown)return; now=open;
    json(APP+"index.json").then(function(ix){
      var iso=ix.days.map(function(d){return d.iso;}).filter(function(d){return d<=open;}).sort().pop();
      if(!iso||Date.now()-Date.parse(iso+"T05:00:00+09:00")>=3*864e5){clear();return;}
      if(iso===shown)return;
      return json(APP+iso+".json").then(function(e){
        var p=(e.voices||[]).filter(function(x){return x.key==="p";})[0]||{},own=e.audio?(e.audio_base||APP)+e.audio:null;
        clear();shown=iso;a1=p.src||own;a2=p.fallback||own;
        q(".when").textContent="새봄묵상 · "+Number(iso.slice(5,7))+"월 "+Number(iso.slice(8))+"일";
        q(".t b").textContent=e.title;q(".r").textContent=e.ref;btn.hidden=!a1;
      });
    }).catch(function(){now=null;});
  }
  btn.addEventListener("click",function(){
    var a=document.createElement("audio"),second=false;a.controls=true;a.src=a1;
    a.addEventListener("error",function(){if(!second&&a2&&a2!==a1){second=true;a.src=a2;a.play();}});
    q(".act").after(a);btn.hidden=true;a.play();a.focus();
  });
  load();setInterval(load,6e4);document.addEventListener("visibilitychange",function(){if(!document.hidden)load();});
})();

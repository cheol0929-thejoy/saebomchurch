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
  var q=function(s){return box.querySelector(s);},plain={when:q(".when").textContent,t:q(".t b").textContent},busy=false,asked=0,shown=null,appYt=null,a1=null,a2=null;
  function json(u){return fetch(u,{cache:"no-cache"}).then(function(r){if(!r.ok)throw 0;return r.json();});}
  function clear(){var a=q("audio");if(a)a.remove();btn.hidden=true;q(".when").textContent=plain.when;q(".t b").textContent=plain.t;q(".r").textContent="";shown=null;appYt=null;films();}
  function load(){
    var open=kst(Date.now()-5*36e5).toISOString().slice(0,10),a=q("audio");
    if(shown===open||busy||Date.now()-asked<55e3||(a&&!a.paused)||(player&&opener===box.querySelector(".watch")))return;  /* up to date, looking, looked under a minute ago, or listening */
    busy=true;asked=Date.now();                                       /* while the shown day is not today: look again every minute and on return */
    json(APP+"index.json").then(function(ix){
      var iso=ix.days.map(function(d){return d.iso;}).filter(function(d){return d<=open;}).sort().pop();
      if(!iso||Date.now()-Date.parse(iso+"T05:00:00+09:00")>=3*864e5){clear();return;}
      if(iso===shown)return;
      return json(APP+iso+".json").then(function(e){
        var p=(e.voices||[]).filter(function(x){return x.key==="p";})[0]||{},own=e.audio?(e.audio_base||APP)+e.audio:null;
        clear();shown=iso;appYt=/^[A-Za-z0-9_-]{11}$/.test(e.yt||"")?e.yt:null;a1=p.src||own;a2=p.fallback||own;
        q(".when").textContent="새봄묵상 · "+Number(iso.slice(5,7))+"월 "+Number(iso.slice(8))+"일";
        q(".t b").textContent=e.title;q(".r").textContent=e.ref;btn.hidden=!a1;films();
      });
    }).catch(function(){}).then(function(){busy=false;});
  }
  btn.addEventListener("click",function(){
    closePlayer();
    var a=document.createElement("audio"),second=false;a.controls=true;a.src=a1;a.setAttribute("data-noswipe","");
    a.addEventListener("error",function(){if(!second&&a2&&a2!==a1){second=true;a.src=a2;a.play();}});
    q(".act").after(a);btn.hidden=true;a.play();a.focus();
  });
  /* films inside the page. data/today.json: ids with public times (KST). Nothing of YouTube is asked before a press. */
  var list=null,player=null,opener=null;
  function past(a){return (a||[]).filter(function(e){return Date.parse(e.from)<=Date.now();}).sort(function(a,b){return Date.parse(a.from)-Date.parse(b.from);}).pop();}
  function playing(el){return !!player&&opener===el;}   /* a line with its film open keeps title and word */
  function films(){
    /* devotion film: today's word only; our list first, else the id the app's day data carries (e.yt) */
    var w=q(".watch"),today=shown&&shown===kst(Date.now()-5*36e5).toISOString().slice(0,10),d=today&&list&&past((list.devotion||[]).filter(function(e){return e.from.slice(0,10)===shown;}));
    /* e.yt only from 05:55 Korea time of its day (the film is public then) */
    if(today&&!d&&appYt&&Date.now()>=Date.parse(shown+"T05:55:00+09:00"))d={id:appYt};
    if(!playing(w)){w.hidden=!d;if(d)w.setAttribute("data-id",d.id);}
    ["raised","question"].forEach(function(k){
      var row=q('[data-series="'+k+'"] .one'),e=list&&past(list[k]);
      if(playing(row.querySelector("button")))return;
      row.hidden=!e;if(!e)return;
      row.querySelector(".ft").textContent=e.title;row.querySelector("button").setAttribute("data-id",e.id);
    });
  }
  function closePlayer(back){
    if(!player)return;var o=opener;player.remove();player=null;films();
    asked=0;load();                                    /* a day that waited behind an open film comes now */
    if(!back||!o)return;
    if(o.offsetParent)o.focus();else{var h=q("h2");h.tabIndex=-1;h.focus();}   /* never to a hidden button */
  }
  function open(button,wide){
    var id=button.getAttribute("data-id");if(!/^[A-Za-z0-9_-]{11}$/.test(id))return;
    closePlayer();var au=q("audio");if(au)au.pause();
    var name=wide?q(".t b").textContent:button.parentNode.querySelector(".ft").textContent;
    player=document.createElement("div");player.className="player "+(wide?"wide":"tall");player.setAttribute("data-noswipe","");
    var f=document.createElement("iframe");f.title=name+" 영상";f.allow="autoplay; encrypted-media; fullscreen; picture-in-picture";f.setAttribute("allowfullscreen","");
    f.referrerPolicy="strict-origin-when-cross-origin";f.src="https://www.youtube-nocookie.com/embed/"+id+"?playsinline=1&rel=0&autoplay=1";
    var x=document.createElement("button");x.type="button";x.className="tl close";x.textContent="닫기";x.addEventListener("click",function(){closePlayer(true);});
    var out=document.createElement("a");out.href="https://www.youtube.com/watch?v="+id;out.target="_blank";out.rel="noopener";out.textContent="유튜브에서 보기";
    var bar=document.createElement("p");bar.appendChild(x);bar.appendChild(out);
    player.appendChild(f);player.appendChild(bar);
    (wide?q(".act"):button.closest("[data-series]")).after(player);
    opener=button;f.focus();player.scrollIntoView({block:"nearest"});
  }
  q(".watch").addEventListener("click",function(){open(this,true);});
  Array.prototype.forEach.call(box.querySelectorAll("[data-series] button"),function(b){b.addEventListener("click",function(){open(b,false);});});
  box.addEventListener("keydown",function(e){if(e.key==="Escape")closePlayer(true);});
  box.addEventListener("play",function(e){if(e.target.tagName==="AUDIO")closePlayer();},true);
  var listAsked=0;
  function getList(){listAsked=Date.now();json("data/today.json").then(function(d){list=d;films();}).catch(function(){});}
  getList();setInterval(function(){if(!list&&Date.now()-listAsked>=55e3)getList();films();},3e4);document.addEventListener("visibilitychange",function(){if(!document.hidden)getList();});
  load();setInterval(load,6e4);document.addEventListener("visibilitychange",function(){if(!document.hidden)load();});
})();

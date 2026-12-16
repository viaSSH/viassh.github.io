/* SSH's DEV — shared helpers for /games/ */
(function(){
  "use strict";
  var KEY="ssh-tools-theme";
  function apply(t){document.documentElement.setAttribute("data-theme",t);}
  function current(){return document.documentElement.getAttribute("data-theme")||"light";}
  // Initial theme is set by an inline head script to avoid FOUC; here we wire the toggle.
  document.addEventListener("DOMContentLoaded",function(){
    var btn=document.querySelector(".theme-toggle");
    if(btn){
      var sync=function(){btn.textContent=current()==="dark"?"☀️":"🌙";
        btn.setAttribute("aria-label",current()==="dark"?"Switch to light mode":"Switch to dark mode");};
      sync();
      btn.addEventListener("click",function(){
        var next=current()==="dark"?"light":"dark";
        apply(next);
        try{localStorage.setItem(KEY,next);}catch(e){}
        sync();
        document.dispatchEvent(new CustomEvent("themechange",{detail:{theme:next}}));
      });
    }
  });
  window.Games={
    /* Best-score helpers. mode "max" (higher is better) or "min" (lower is better). */
    getBest:function(key){
      try{var v=localStorage.getItem("games-best:"+key);
        return v===null?null:JSON.parse(v);}catch(e){return null;}
    },
    setBest:function(key,value,mode){
      var cur=window.Games.getBest(key);
      var better=cur===null||(mode==="min"?value<cur:value>cur);
      if(better){try{localStorage.setItem("games-best:"+key,JSON.stringify(value));}catch(e){}}
      return better;
    },
    fmtTime:function(sec){
      sec=Math.max(0,Math.floor(sec));
      var m=Math.floor(sec/60),s=sec%60;
      return m+":"+(s<10?"0":"")+s;
    },
    copyText:function(text,btn){
      function done(ok){
        if(!btn)return;
        var old=btn.textContent;
        btn.textContent=ok?"Copied!":"Copy failed";
        setTimeout(function(){btn.textContent=old;},1600);
      }
      if(navigator.clipboard&&navigator.clipboard.writeText){
        navigator.clipboard.writeText(text).then(function(){done(true);},function(){done(false);});
      }else{
        var ta=document.createElement("textarea");
        ta.value=text;ta.style.position="fixed";ta.style.opacity="0";
        document.body.appendChild(ta);ta.select();
        var ok=false;try{ok=document.execCommand("copy");}catch(e){}
        document.body.removeChild(ta);done(ok);
      }
    },
    /* Deterministic PRNG (mulberry32) for daily seeds. */
    rng:function(seed){
      var a=seed>>>0;
      return function(){
        a|=0;a=(a+0x6D2B79F5)|0;
        var t=Math.imul(a^(a>>>15),1|a);
        t=(t+Math.imul(t^(t>>>7),61|t))^t;
        return((t^(t>>>14))>>>0)/4294967296;
      };
    }
  };
})();

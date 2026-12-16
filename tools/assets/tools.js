/* SSH's DEV — Free Calculators shared interactions (vanilla JS, no libraries) */
(function(){
'use strict';
var cfg = window.TOOL_CONFIG || {};
var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function $(s,r){return (r||document).querySelector(s);}
function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));}
function cssVar(n){return getComputedStyle(document.documentElement).getPropertyValue(n).trim();}
function clamp(x,a,b){return Math.min(b,Math.max(a,x));}
function parseNum(s){var m=String(s).replace(/,/g,'').match(/-?\d+(?:\.\d+)?/);return m?parseFloat(m[0]):NaN;}

/* ---------- Theme toggle ---------- */
var toggle=$('.theme-toggle');
function syncToggleIcon(){
  if(!toggle)return;
  var dark=document.documentElement.getAttribute('data-theme')==='dark';
  toggle.textContent=dark?'☀':'☾';
  toggle.setAttribute('aria-label',dark?'Switch to light mode':'Switch to dark mode');
}
syncToggleIcon();
if(toggle)toggle.addEventListener('click',function(){
  var next=document.documentElement.getAttribute('data-theme')==='dark'?'light':'dark';
  document.documentElement.setAttribute('data-theme',next);
  try{localStorage.setItem('tools-theme',next);}catch(e){}
  syncToggleIcon(); redrawViz();
});

/* ---------- Toast ---------- */
var toastEl=null,toastTimer=null;
function toast(msg){
  if(!toastEl){toastEl=document.createElement('div');toastEl.className='toast';
    toastEl.setAttribute('role','status');document.body.appendChild(toastEl);}
  toastEl.textContent=msg;
  requestAnimationFrame(function(){toastEl.classList.add('show');});
  clearTimeout(toastTimer);
  toastTimer=setTimeout(function(){toastEl.classList.remove('show');},2400);
}
function copyText(text,msg){
  function done(){toast(msg);}
  function fallback(){
    var ta=document.createElement('textarea');ta.value=text;ta.style.position='fixed';ta.style.opacity='0';
    document.body.appendChild(ta);ta.select();
    try{document.execCommand('copy');done();}catch(e){toast('Copy failed — select the text manually.');}
    document.body.removeChild(ta);
  }
  if(navigator.clipboard&&navigator.clipboard.writeText){
    navigator.clipboard.writeText(text).then(done,fallback);
  }else fallback();
}

/* ---------- Hub: search filter ---------- */
var toolList=$('.tool-list');
if(toolList){
  var search=document.createElement('input');
  search.type='search';search.className='hub-search';
  search.placeholder='Search calculators… (e.g. loan, gravel, calories)';
  search.setAttribute('aria-label','Search calculators');
  toolList.parentNode.insertBefore(search,toolList);
  var empty=document.createElement('p');empty.className='hub-empty';empty.hidden=true;
  empty.textContent='No calculators match your search.';
  toolList.parentNode.insertBefore(empty,toolList.nextSibling);
  search.addEventListener('input',function(){
    var q=search.value.trim().toLowerCase(),shown=0;
    $$('li',toolList).forEach(function(li){
      var hit=!q||li.textContent.toLowerCase().indexOf(q)>-1;
      li.hidden=!hit;if(hit)shown++;
    });
    empty.hidden=shown>0;
  });
}

/* ---------- Calculator pages ---------- */
var calc=$('.calc');
if(!calc)return;
var fields=$$('input[id],select[id]',calc).filter(function(el){return el.type!=='range';});

/* URL params -> inputs (before the page script runs its first update) */
try{
  var params=new URLSearchParams(location.search);
  fields.forEach(function(el){
    if(params.has(el.id))el.value=params.get(el.id);
  });
}catch(e){}

var urlTimer=null;
function syncURL(){
  clearTimeout(urlTimer);
  urlTimer=setTimeout(function(){
    try{
      var p=new URLSearchParams();
      fields.forEach(function(el){p.set(el.id,el.value);});
      history.replaceState(null,'',location.pathname+'?'+p.toString());
    }catch(e){}
  },250);
}

/* Validation */
var ranges=cfg.ranges||{};
fields.forEach(function(el){
  if(el.tagName==='SELECT')return;
  var msg=document.createElement('div');msg.className='field-msg';msg.id=el.id+'-msg';
  el.parentNode.appendChild(msg);
  el.setAttribute('aria-describedby',msg.id);
});
function validate(el){
  if(el.tagName==='SELECT')return true;
  var r=ranges[el.id],wrap=el.closest('.field'),msg=$('#'+el.id+'-msg');
  var val=parseFloat(el.value),ok=true,text='';
  if(el.value===''||isNaN(val)){ok=false;text='Please enter a number.';}
  else if(r&&val<r[0]){ok=false;text=r[2]||('Must be at least '+r[0]+'.');}
  else if(r&&val>r[1]){ok=false;text=r[2]||('Must be at most '+r[1].toLocaleString()+'.');}
  if(wrap)wrap.classList.toggle('invalid',!ok);
  el.setAttribute('aria-invalid',ok?'false':'true');
  if(msg)msg.textContent=text;
  return ok;
}

/* Sliders synced with number inputs */
var sliders=cfg.sliders||{};
Object.keys(sliders).forEach(function(id){
  var input=document.getElementById(id);
  if(!input||input.tagName==='SELECT')return;
  var s=sliders[id];
  var range=document.createElement('input');
  range.type='range';range.min=s[0];range.max=s[1];range.step=s[2];
  range.setAttribute('aria-label',(input.labels&&input.labels[0]?input.labels[0].textContent:id)+' slider');
  input.parentNode.appendChild(range);
  function paint(){
    var pct=(parseFloat(range.value)-s[0])/(s[1]-s[0])*100;
    range.style.setProperty('--fill',clamp(pct,0,100)+'%');
  }
  function fromInput(){range.value=clamp(parseFloat(input.value)||s[0],s[0],s[1]);paint();}
  range.addEventListener('input',function(){
    input.value=range.value;paint();
    input.dispatchEvent(new Event('input',{bubbles:true}));
  });
  input.addEventListener('input',fromInput);
  fromInput();
});

/* Presets */
var presetBox=$('.presets',calc);
if(presetBox&&cfg.presets&&cfg.presets.length){
  var label=document.createElement('span');label.className='presets-label';label.textContent='Try an example';
  presetBox.appendChild(label);
  cfg.presets.forEach(function(p){
    var b=document.createElement('button');b.type='button';b.className='preset-btn';b.textContent=p.label;
    b.addEventListener('click',function(){
      Object.keys(p.values).forEach(function(id){
        var el=document.getElementById(id);if(el)el.value=p.values[id];
      });
      fields.forEach(function(el){el.dispatchEvent(new Event('input',{bubbles:true}));});
      if(typeof window.update==='function')window.update();
    });
    presetBox.appendChild(b);
  });
}

/* Action buttons */
var actions=$('.actions',calc);
var lastOut=null,lastValues=null;
if(actions){
  var copyBtn=document.createElement('button');copyBtn.type='button';copyBtn.className='action-btn';
  copyBtn.textContent='Copy results';
  copyBtn.addEventListener('click',function(){
    if(!lastOut)return;
    var title=(document.querySelector('h1')||{}).textContent||document.title;
    var lines=[title.trim()];
    lastOut.rows.forEach(function(r){lines.push(r[0]+': '+r[1]);});
    if(lastOut.note)lines.push(lastOut.note);
    lines.push(location.href);
    copyText(lines.join('\n'),'Results copied to clipboard.');
  });
  var shareBtn=document.createElement('button');shareBtn.type='button';
  shareBtn.className='action-btn secondary';shareBtn.textContent='Copy share link';
  shareBtn.addEventListener('click',function(){
    syncURL();
    setTimeout(function(){copyText(location.href,'Share link copied — it includes your inputs.');},280);
  });
  actions.appendChild(copyBtn);actions.appendChild(shareBtn);
}

fields.forEach(function(el){
  el.addEventListener('input',function(){validate(el);syncURL();});
  el.addEventListener('change',function(){validate(el);syncURL();});
  validate(el);
});

/* ---------- Count-up animation on result values ---------- */
var prevDisplay={},countTimer=null,rafId=null;
function animateValues(finals){
  var cells=$$('#results td:last-child');
  if(reduced||!cells.length)return;
  var start=performance.now(),dur=420;
  var from=cells.map(function(c,i){
    return prevDisplay[i]||finals[i].replace(/-?[\d,]+(?:\.\d+)?/g,'0');
  });
  cancelAnimationFrame(rafId);
  function frame(now){
    var t=clamp((now-start)/dur,0,1),ease=1-Math.pow(1-t,3);
    cells.forEach(function(cell,i){
      cell.textContent=finals[i].replace(/-?[\d,]+(?:\.\d+)?/g,function(m,offset){
        var target=parseFloat(m.replace(/,/g,''));
        var src=(from[i].match(/-?[\d,]+(?:\.\d+)?/g)||[]);
        var idx=(finals[i].slice(0,offset).match(/-?[\d,]+(?:\.\d+)?/g)||[]).length;
        var begin=src[idx]!=null?parseFloat(src[idx].replace(/,/g,'')):target;
        var val=begin+(target-begin)*ease;
        var dec=(m.split('.')[1]||'').length;
        return val.toLocaleString('en-US',{minimumFractionDigits:dec,maximumFractionDigits:dec});
      });
    });
    if(t<1)rafId=requestAnimationFrame(frame);
    else cells.forEach(function(cell,i){cell.textContent=finals[i];prevDisplay[i]=finals[i];});
  }
  rafId=requestAnimationFrame(frame);
}

/* ---------- Visualizations ---------- */
var vizBox=$('.viz',calc),vizBuilt=false,lastBagCount=-1;
function findRow(out,needle){
  for(var i=0;i<out.rows.length;i++)
    if(out.rows[i][0].toLowerCase().indexOf(needle)>-1)return out.rows[i];
  return null;
}
function simSeries(balance,ratePct,payment){
  var r=ratePct/100/12,bal=balance,series=[bal],guard=0;
  if(balance<=0||payment<=bal*r)return series;
  while(bal>0.005&&guard<1200){
    var i=bal*r;bal=bal+i-Math.min(payment,bal+i);series.push(Math.max(bal,0));guard++;
  }
  return series;
}
function simMinimum(balance,ratePct){
  var r=ratePct/100/12,bal=balance,series=[bal],guard=0;
  while(bal>0.005&&guard<1200){
    var i=bal*r,pay=Math.min(Math.max(25,bal*0.02,i+bal*0.01),bal+i);
    bal=bal+i-pay;series.push(Math.max(bal,0));guard++;
  }
  return series;
}
function drawBalance(v){
  var c=cfg.viz,balance=v[c.balance]||0,rate=v[c.rate]||0;
  var seriesList=c.series.map(function(s){
    var pay=(v[s.payment]||0)+(s.extra?(v[s.extra]||0):0);
    return{label:s.label,data:s.minimum?simMinimum(balance,rate):simSeries(balance,rate,pay)};
  });
  if(!vizBuilt){
    vizBox.innerHTML='<canvas width="680" height="300" role="img"></canvas><p class="viz-caption"></p>';
    vizBuilt=true;
  }
  var canvas=$('canvas',vizBox),ctx=canvas.getContext('2d');
  var W=canvas.width,H=canvas.height,padL=64,padR=16,padT=18,padB=36;
  ctx.clearRect(0,0,W,H);
  var maxX=Math.max.apply(null,seriesList.map(function(s){return s.data.length-1;}).concat([1]));
  var maxY=Math.max(balance,1);
  ctx.strokeStyle=cssVar('--border');ctx.fillStyle=cssVar('--muted');
  ctx.font='13px -apple-system,Segoe UI,Roboto,sans-serif';ctx.lineWidth=1;
  for(var g=0;g<=4;g++){
    var y=padT+(H-padT-padB)*g/4;
    ctx.beginPath();ctx.moveTo(padL,y);ctx.lineTo(W-padR,y);ctx.stroke();
    var val=maxY*(1-g/4);
    ctx.textAlign='right';ctx.fillText('$'+Math.round(val).toLocaleString(),padL-8,y+4);
  }
  ctx.textAlign='left';ctx.fillText('Month 0',padL,H-12);
  ctx.textAlign='right';ctx.fillText('Month '+maxX,W-padR,H-12);
  var colors=[cssVar('--accent'),'#db2777'];
  seriesList.forEach(function(s,si){
    if(s.data.length<2)return;
    ctx.beginPath();ctx.strokeStyle=colors[si%2];ctx.lineWidth=3;ctx.lineJoin='round';
    s.data.forEach(function(bal,m){
      var x=padL+(W-padL-padR)*(maxX?m/maxX:0);
      var y=padT+(H-padT-padB)*(1-bal/maxY);
      if(m===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
    });
    ctx.stroke();
    var lx=padL+(W-padL-padR)*((s.data.length-1)/maxX);
    ctx.fillStyle=colors[si%2];
    ctx.beginPath();ctx.arc(lx,H-padB,5,0,Math.PI*2);ctx.fill();
  });
  var cap=seriesList.map(function(s,i){
    return '<span style="color:'+colors[i%2]+'">●</span> '+s.label+
      (s.data.length>1?' — debt-free in '+(s.data.length-1)+' months':' — payment too low');
  }).join(' &nbsp;·&nbsp; ');
  $('.viz-caption',vizBox).innerHTML=cap;
  canvas.setAttribute('aria-label','Balance over time chart. '+seriesList.map(function(s){
    return s.label+': '+(s.data.length>1?(s.data.length-1)+' months to pay off':'does not pay off');
  }).join('. '));
}
function drawOvertime(v){
  var rate=v.rate||0,hours=v.hours||0;
  var regH=Math.min(hours,40),otH=Math.max(0,hours-40);
  var regPay=regH*rate,otPay=otH*rate*1.5,total=regPay+otPay;
  if(!vizBuilt){
    vizBox.innerHTML='<div class="viz-big"></div><div class="stack-bar" role="img">'+
      '<div class="seg seg-a"></div><div class="seg seg-b"></div></div><p class="viz-caption"></p>';
    vizBuilt=true;
  }
  $('.viz-big',vizBox).textContent='$'+total.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})+' this week';
  var a=$('.seg-a',vizBox),b=$('.seg-b',vizBox);
  a.style.width=(total?regPay/total*100:100)+'%';
  b.style.width=(total?otPay/total*100:0)+'%';
  a.textContent=regH+'h regular';
  b.textContent=otH>0?otH+'h overtime':'';
  $('.viz-caption',vizBox).textContent=otH>0
    ?'Regular pay $'+regPay.toFixed(2)+' · Overtime pay $'+otPay.toFixed(2)+' at 1.5× ($'+(rate*1.5).toFixed(2)+'/h)'
    :'No overtime yet — hours past 40 in a week are paid at 1.5×.';
  $('.stack-bar',vizBox).setAttribute('aria-label',
    'Pay split: '+regH+' regular hours, '+otH+' overtime hours.');
}
function drawBags(v,out){
  var c=cfg.viz,row=findRow(out,c.bagRow);
  var count=row?Math.round(parseNum(row[1])):0;
  if(!isFinite(count)||count<0)count=0;
  if(!vizBuilt){
    vizBox.innerHTML='<div class="viz-big"></div><div class="bag-grid" role="img"></div><p class="viz-caption"></p>';
    vizBuilt=true;
  }
  $('.viz-big',vizBox).textContent=count.toLocaleString()+' bags';
  if(count!==lastBagCount){
    lastBagCount=count;
    var show=Math.min(count,48),html='';
    for(var i=0;i<show;i++)html+='<span class="bag '+(c.bagClass||'')+'" style="animation-delay:'+(i*18)+'ms"></span>';
    $('.bag-grid',vizBox).innerHTML=html;
    $('.bag-grid',vizBox).setAttribute('aria-label',count+' bags needed');
  }
  var vol=findRow(out,c.volumeRow||'cubic yards');
  $('.viz-caption',vizBox).textContent=(vol?vol[0]+': '+vol[1]+' · ':'')+
    (count>48?'Showing 48 of '+count.toLocaleString()+' bags. ':'')+
    'Buying in bulk usually beats bag prices at this scale.';
}
function drawGauge(v,out){
  var row=findRow(out,'adjusted')||out.rows[0],btu=parseNum(row[1]);
  if(!vizBuilt){
    vizBox.innerHTML='<div class="viz-big"></div><div class="gauge"><div class="gauge-track" role="img">'+
      '<div class="gauge-marker"></div></div><div class="gauge-scale"><span>5,000</span><span>12,000</span>'+
      '<span>18,000</span><span>24,000+ BTU</span></div></div><p class="viz-caption"></p>';
    vizBuilt=true;
  }
  $('.viz-big',vizBox).textContent=isFinite(btu)?Math.round(btu).toLocaleString()+' BTU':'—';
  var pct=clamp((btu-5000)/(24000-5000)*100,0,100);
  $('.gauge-marker',vizBox).style.left=pct+'%';
  $('.gauge-track',vizBox).setAttribute('aria-label','Recommended cooling capacity '+(isFinite(btu)?Math.round(btu).toLocaleString():'unknown')+' BTU');
  var tons=findRow(out,'ton');
  $('.viz-caption',vizBox).textContent=tons?tons[0]+': '+tons[1]+'. Oversizing wastes energy and dehumidifies poorly.'
    :'Match the closest standard unit size.';
}
function drawRing(v,out){
  var c=cfg.viz,row=findRow(out,c.kcalRow||'kcal');
  var kcal=row?parseNum(row[1]):NaN;
  if(!vizBuilt){
    vizBox.innerHTML='<div class="ring-wrap"><svg width="170" height="170" viewBox="0 0 170 170" role="img">'+
      '<defs><linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">'+
      '<stop offset="0%" stop-color="#2563eb"/><stop offset="100%" stop-color="#db2777"/></linearGradient></defs>'+
      '<circle class="ring-bg" cx="85" cy="85" r="74" fill="none" stroke-width="15"/>'+
      '<circle class="ring-fg" cx="85" cy="85" r="74" fill="none" stroke-width="15"/></svg>'+
      '<div class="ring-center"><span class="ring-num"></span><span class="ring-unit">kcal</span></div></div>'+
      '<p class="viz-caption"></p>';
    vizBuilt=true;
  }
  var circ=2*Math.PI*74,frac=isFinite(kcal)?clamp(kcal/(c.max||1000),0,1):0;
  var fg=$('.ring-fg',vizBox);
  fg.style.strokeDasharray=circ;
  fg.style.strokeDashoffset=circ*(1-frac);
  $('.ring-num',vizBox).textContent=isFinite(kcal)?Math.round(kcal).toLocaleString():'—';
  $('svg',vizBox).setAttribute('aria-label',(row?row[0]:'Calories')+': '+(isFinite(kcal)?Math.round(kcal).toLocaleString():'unknown')+' kcal');
  $('.viz-caption',vizBox).textContent=c.caption||'';
}
function drawPool(v,out){
  var shape=v.shape||'rect',depth=v.depth||0;
  if(!vizBuilt){
    vizBox.innerHTML='<svg class="pool-svg" viewBox="0 0 420 190" role="img">'+
      '<defs><clipPath id="poolClip"><path class="pool-shape" d=""/></clipPath></defs>'+
      '<path class="pool-shape pool-outline" d="" fill="none" stroke-width="4"/>'+
      '<g clip-path="url(#poolClip)"><rect class="water" x="0" y="190" width="420" height="190" fill="#38bdf8" opacity="0.75"/></g>'+
      '</svg><div class="viz-big"></div><p class="viz-caption"></p>';
    vizBuilt=true;
  }
  var d;
  if(shape==='round')d='M210,18 a78,78 0 1,0 0.1,0 Z';
  else if(shape==='oval')d='M45,95 a165,72 0 1,0 330,0 a165,72 0 1,0 -330,0 Z';
  else d='M45,28 h330 v134 h-330 Z';
  $$('.pool-shape',vizBox).forEach(function(p){p.setAttribute('d',d);});
  $('.pool-outline',vizBox).setAttribute('stroke',cssVar('--accent'));
  var level=clamp(depth/8,0.04,1),top=190-190*level;
  var water=$('.water',vizBox);
  water.setAttribute('y',top);water.setAttribute('height',190-top);
  var row=findRow(out,'gallon');
  $('.viz-big',vizBox).textContent=row?row[1]:'—';
  $('.viz-caption',vizBox).textContent='Average depth '+depth+' ft · water level shown proportionally (8 ft = full).';
  $('.pool-svg',vizBox).setAttribute('aria-label','Pool shape '+shape+', volume '+(row?row[1]:'unknown'));
}
var vizRenderers={balance:drawBalance,overtime:drawOvertime,bags:drawBags,
  gauge:drawGauge,ring:drawRing,pool:drawPool};
function redrawViz(){
  if(vizBox&&cfg.viz&&lastValues&&lastOut&&vizRenderers[cfg.viz.type])
    vizRenderers[cfg.viz.type](lastValues,lastOut);
}
var resizeTimer=null;
window.addEventListener('resize',function(){
  clearTimeout(resizeTimer);resizeTimer=setTimeout(redrawViz,200);
});

/* ---------- Hook called by each page's update() ---------- */
var liveTimer=null;
window.__toolAfterUpdate=function(v,out){
  lastValues=v;lastOut=out;
  redrawViz();
  var finals=out.rows.map(function(r){return String(r[1]);});
  clearTimeout(countTimer);
  countTimer=setTimeout(function(){animateValues(finals);},90);
  clearTimeout(liveTimer);
  liveTimer=setTimeout(function(){
    var live=$('#live-summary');
    if(live)live.textContent=out.rows.map(function(r){return r[0]+': '+r[1];}).join('. ')+
      (out.note?' '+out.note:'');
  },650);
};
})();

(function(){
  'use strict';

  var LEVELS=[
    {id:'easy',am:'ቀላል',en:'Easy'},
    {id:'medium',am:'መካከለኛ',en:'Medium'},
    {id:'hard',am:'ከባድ',en:'Hard'},
    {id:'extreme',am:'በጣም ከባድ',en:'Really hard'},
    {id:'mine',am:'የራሴ',en:'My words'}
  ];

  var BANK=window.CHARADES_BANK||{easy:[],medium:[],hard:[],extreme:[]};

  /* Word source. Swap this for a fetch() to a dictionary API if you host the page yourself. */
  function poolFor(level){
    return level==='mine' ? custom : (BANK[level]||[]);
  }

  var store={
    get:function(k){try{return window.localStorage.getItem(k);}catch(e){return null;}},
    set:function(k,v){try{window.localStorage.setItem(k,v);}catch(e){}}
  };

  var saved={};
  try{saved=JSON.parse(store.get('amch.settings')||'{}')||{};}catch(e){saved={};}
  var custom=[];
  try{custom=JSON.parse(store.get('amch.custom')||'[]')||[];}catch(e){custom=[];}
  if(!Array.isArray(custom)) custom=[];

  var state={
    level:LEVELS.some(function(l){return l.id===saved.level;})?saved.level:'easy',
    count:Math.min(10,Math.max(1,parseInt(saved.count,10)||1)),
    hide:!!saved.hide,
    hint:saved.hint!==false,
    minutes:[1,2,3,5].indexOf(saved.minutes)>-1?saved.minutes:3
  };
  var results=[];
  var bags={};

  function persist(){
    store.set('amch.settings',JSON.stringify({level:state.level,count:state.count,hide:state.hide,hint:state.hint,minutes:state.minutes}));
  }

  var $=function(id){return document.getElementById(id);};
  var elLevels=$('levels'),elCount=$('count'),elOut=$('out');

  /* ---------- helpers ---------- */
  function shuffle(a){
    for(var i=a.length-1;i>0;i--){
      var j=Math.floor(Math.random()*(i+1));
      var t=a[i];a[i]=a[j];a[j]=t;
    }
    return a;
  }
  function ethiopicCount(s){
    var n=0;
    for(var i=0;i<s.length;i++){
      var c=s.charCodeAt(i);
      if(c>=0x1200&&c<=0x137F) n++;
    }
    return n;
  }
  function wordCount(s){return s.trim().split(/\s+/).filter(Boolean).length;}
  function el(tag,cls,text){
    var e=document.createElement(tag);
    if(cls) e.className=cls;
    if(text!=null) e.textContent=text;
    return e;
  }

  /* ---------- drawing words (no repeats until the pool is used up) ---------- */
  function draw(level,n){
    var pool=poolFor(level);
    if(!pool.length) return [];
    n=Math.min(n,pool.length);
    var out=[];
    for(var i=0;i<n;i++){
      var bag=bags[level];
      if(!bag||!bag.length){
        bag=shuffle(pool.map(function(_,idx){return idx;}));
        bag=bag.filter(function(idx){return out.indexOf(pool[idx])===-1;});
      }
      var idx=bag.pop();
      bags[level]=bag;
      out.push(pool[idx]);
    }
    return out;
  }

  /* ---------- level pills ---------- */
  function buildLevels(){
    elLevels.textContent='';
    LEVELS.forEach(function(l){
      var b=el('button','pill');
      b.type='button';
      b.setAttribute('aria-pressed',String(state.level===l.id));
      b.dataset.id=l.id;
      var dot=el('span','dot');
      dot.style.setProperty('--c','var(--'+l.id+')');
      var t=el('span','t');
      t.appendChild(el('span',null,l.am));
      t.appendChild(el('small',null,l.en));
      b.appendChild(dot);b.appendChild(t);
      b.addEventListener('click',function(){
        state.level=l.id;persist();
        Array.prototype.forEach.call(elLevels.children,function(c){
          c.setAttribute('aria-pressed',String(c.dataset.id===state.level));
        });
      });
      elLevels.appendChild(b);
    });
  }

  /* ---------- results ---------- */
  function renderResults(){
    elOut.textContent='';
    if(!results.length){
      var msg=(state.level==='mine'&&!custom.length)
        ? 'የራስዎን ቃላት ከታች ያጨምሩ።'
        : 'ክብደት ይምረጡና «ቃል አውጣ»ን ይንኩ።';
      elOut.appendChild(el('p','empty',msg));
      return;
    }
    var solo=results.length===1;
    results.forEach(function(w){
      var veiled=state.hide&&!w.shown;
      var card=el(state.hide?'button':'div','slip'+(solo?' solo':'')+(veiled?' veiled':''));
      if(state.hide){
        card.type='button';
        card.setAttribute('aria-label',veiled?'የተደበቀ ቃል፤ ለማየት ንካ':w.am+'፤ ለመደበቅ ንካ');
        card.addEventListener('click',function(){w.shown=!w.shown;renderResults();});
      }
      card.style.setProperty('--lvl','var(--'+w.level+')');

      var word=el('div','word',w.am);
      if(veiled) word.setAttribute('aria-hidden','true');
      card.appendChild(word);

      if(state.hint&&w.en){
        var en=el('div','en',w.en);
        if(veiled) en.setAttribute('aria-hidden','true');
        card.appendChild(en);
      }
      var chips=el('div','chips');
      chips.appendChild(el('span','chip',wordCount(w.am)+' ቃል'));
      chips.appendChild(el('span','chip',ethiopicCount(w.am)+' ፊደል'));
      card.appendChild(chips);

      if(veiled) card.appendChild(el('span','veil-msg','ለማየት ንካ'));
      elOut.appendChild(card);
    });
  }

  function generate(){
    var picked=draw(state.level,state.count);
    results=picked.map(function(p){return {am:p[0],en:p[1]||'',level:state.level,shown:false};});
    renderResults();
    if(results.length){
      var first=elOut.firstChild;
      if(first&&first.scrollIntoView&&first.getBoundingClientRect().top>window.innerHeight*0.7){
        first.scrollIntoView({block:'center',behavior:'smooth'});
      }
    }
  }

  /* ---------- controls ---------- */
  function setCount(n){
    state.count=Math.min(10,Math.max(1,n));
    elCount.textContent=state.count;persist();
  }
  $('minus').addEventListener('click',function(){setCount(state.count-1);});
  $('plus').addEventListener('click',function(){setCount(state.count+1);});
  $('go').addEventListener('click',generate);
  $('hide').checked=state.hide;
  $('hint').checked=state.hint;
  $('hide').addEventListener('change',function(e){
    state.hide=e.target.checked;
    results.forEach(function(r){r.shown=false;});
    persist();renderResults();
  });
  $('hint').addEventListener('change',function(e){state.hint=e.target.checked;persist();renderResults();});

  /* ---------- custom words ---------- */
  var elCustom=$('custom'),elCStatus=$('cstatus');
  function customToText(){
    return custom.map(function(c){return c[1]?c[0]+' | '+c[1]:c[0];}).join('\n');
  }
  elCustom.value=customToText();
  $('csave').addEventListener('click',function(){
    var parsed=[];
    elCustom.value.split('\n').forEach(function(line){
      var parts=line.split('|');
      var am=(parts[0]||'').trim();
      var en=(parts[1]||'').trim();
      if(am) parsed.push([am,en]);
    });
    custom=parsed;bags.mine=null;
    store.set('amch.custom',JSON.stringify(custom));
    elCStatus.textContent=custom.length+' ቃላት ተቀምጠዋል።';
    if(state.level==='mine'&&!results.length) renderResults();
  });
  $('cclear').addEventListener('click',function(){
    custom=[];bags.mine=null;elCustom.value='';
    store.set('amch.custom','[]');
    elCStatus.textContent='ተጠርጓል።';
  });

  /* ---------- timer ---------- */
  var tState='idle',tLeft=state.minutes*60000,tEnd=0,tick=null,actx=null;
  var elClock=$('clock'),elNote=$('clock-note'),elTimer=$('timer'),elTgo=$('tgo'),elMins=$('mins');

  function fmt(ms){
    var s=Math.max(0,Math.ceil(ms/1000));
    return Math.floor(s/60)+':'+('0'+(s%60)).slice(-2);
  }
  function paintTimer(){
    elClock.textContent=fmt(tLeft);
    elTimer.classList.toggle('done',tState==='done');
    elTgo.textContent=tState==='running'?'አቁም':(tState==='paused'?'ቀጥል':'ጀምር');
    elNote.textContent=tState==='done'?'ጊዜው አልቋል!':(tState==='paused'?'ቆሟል':'');
  }
  function prime(){
    try{
      var AC=window.AudioContext||window.webkitAudioContext;
      if(AC){actx=actx||new AC();if(actx.state==='suspended') actx.resume();}
    }catch(e){}
  }
  function beep(){
    if(!actx) return;
    try{
      [0,0.28,0.56].forEach(function(dt){
        var o=actx.createOscillator(),g=actx.createGain();
        o.frequency.value=880;o.connect(g);g.connect(actx.destination);
        var s=actx.currentTime+dt;
        g.gain.setValueAtTime(0.0001,s);
        g.gain.exponentialRampToValueAtTime(0.25,s+0.02);
        g.gain.exponentialRampToValueAtTime(0.0001,s+0.22);
        o.start(s);o.stop(s+0.25);
      });
    }catch(e){}
    try{if(navigator.vibrate) navigator.vibrate([200,100,200]);}catch(e){}
  }
  function onTick(){
    tLeft=tEnd-Date.now();
    if(tLeft<=0){
      tLeft=0;clearInterval(tick);tick=null;tState='done';beep();
    }
    paintTimer();
  }
  function timerToggle(){
    prime();
    if(tState==='running'){
      clearInterval(tick);tick=null;tLeft=Math.max(0,tEnd-Date.now());tState='paused';
    }else{
      if(tState==='idle'||tState==='done') tLeft=state.minutes*60000;
      tEnd=Date.now()+tLeft;tState='running';
      tick=setInterval(onTick,200);
    }
    paintTimer();
  }
  function timerReset(){
    clearInterval(tick);tick=null;tState='idle';tLeft=state.minutes*60000;paintTimer();
  }
  $('tgo').addEventListener('click',timerToggle);
  $('treset').addEventListener('click',timerReset);

  [1,2,3,5].forEach(function(m){
    var b=el('button','pill plain',m+' ደቂቃ');
    b.type='button';b.dataset.m=m;
    b.setAttribute('aria-pressed',String(state.minutes===m));
    b.addEventListener('click',function(){
      state.minutes=m;persist();
      Array.prototype.forEach.call(elMins.children,function(c){
        c.setAttribute('aria-pressed',String(parseInt(c.dataset.m,10)===m));
      });
      timerReset();
    });
    elMins.appendChild(b);
  });

  /* ---------- init ---------- */
  buildLevels();
  elCount.textContent=state.count;
  renderResults();
  paintTimer();
})();

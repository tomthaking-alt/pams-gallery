/* ---------- the price bar: the painting you are standing at, its price, and what you can do ---------- */
var abEl=$('artBar'),abK=null;
function artBarSet(k){if(k!=null&&!ART[k])k=null;var p=k!=null?ART[k]:null,au=p&&p.mode==='auction'&&p.auc&&!isSold(p)?aucOf(p):null,
  sig=p?[p.t,p.p,p.status,LIVE.likes[p.id]||0,!!LIKED[p.id],SITE.likes,SITE.share,au?au.top+'/'+au.n+'/'+Math.floor((au.ends-Date.now())/6e4):''].join('|'):'';
 if(k===abK&&abEl.dataset.v===sig)return;abK=k;var on=k!=null;abEl.classList.toggle('on',on);document.body.classList.toggle('abOn',on);if(!on)return;abEl.dataset.v=sig;
 var sold=isSold(p),pr=abEl.querySelector('.abp'),hasP=p.mode==='price'&&p.price,live=aucLive(p);
 abEl.querySelector('.abt').textContent=p.t;abEl.querySelector('.abi').setAttribute('aria-label','About '+p.t);var am=abEl.querySelector('.abm');am.textContent='';am.appendChild(el('span','abmt',[p.m,p.s&&!/request/i.test(p.s)?p.s:'',p.year].filter(Boolean).join(' · ')));
 if(au){pr.className='abp';pr.textContent=live?money(au.n?au.top:au.start):'Auction closed';if(live)pr.appendChild(el('small',null,(au.n?au.n+' bid'+(au.n>1?'s':''):'Starting bid')+' · closes in '+leftTxt(au.ends-Date.now())))}
 else{pr.className='abp'+(sold?' sold':hasP?'':' req');pr.textContent=sold?'Sold':hasP?p.p:'Price on request'}
 abEl.querySelector('.abg').textContent=sold?'Ask about similar work':live?'Place a bid':'Enquire to buy';
 if(teaser(p)){pr.className='abp req';pr.textContent='Members first';pr.appendChild(el('small',null,'Public '+earlyWhen(p.ea)));abEl.querySelector('.abg').textContent='Join to see it'}
 var lb=abEl.querySelector('.abl'),n=LIVE.likes[p.id]||0,mine=!!LIKED[p.id];lb.hidden=SITE.likes===false;lb.setAttribute('aria-pressed',mine?'true':'false');lb.querySelector('b').textContent=n?String(n):'';lb.setAttribute('aria-label',(mine?'You like this painting':'Like this painting')+(n?' — '+n+' like'+(n>1?'s':''):''));
 abEl.querySelector('.abs').hidden=SITE.share===false;
 abFit(); requestAnimationFrame(function(){document.documentElement.style.setProperty('--abh',abEl.offsetHeight+'px')})}
function abFit(){abEl.classList.remove('abWrap','abStack');var t=abEl.querySelector('.abt'),c=getComputedStyle(t),f=parseFloat(c.fontSize);if(abEl.scrollWidth>abEl.clientWidth+1||t.clientWidth<(c.whiteSpace=='nowrap'?4:3)*f){abEl.classList.add('abWrap');if(abEl.scrollWidth>abEl.clientWidth+1||t.clientWidth<3*f||t.scrollWidth>t.clientWidth+1)abEl.classList.add('abStack')}abLift()}   // the price bar: .abWrap when something would stick out of it or the title would show fewer than about 8 letters; .abStack (the price under the title) when even that is not enough, or a word of the title does not fit
function abLift(){document.body.classList.toggle('joyLift',STICK&&abK!=null&&innerWidth>700&&abEl.getBoundingClientRect().right>innerWidth-168);   // wider screens: the joystick steps up when the bar reaches its corner
 var on=abK!=null&&innerWidth>=1200;if(on){var L=abEl.offsetLeft,g=$('gTab'),r=g.getBoundingClientRect();if(!r.width){g.style.display='inline-flex';r=g.getBoundingClientRect();g.style.display=''}on=L<r.right+12||L<400&&abEl.offsetHeight>74}document.body.classList.toggle('abLift',on)}   // from 1200 px: .abLift when the bar reaches King George's corner (his tab, or the bubble over a taller bar), so he and his tab move up above it
function abFitNow(){if(abK!=null){abFit();document.documentElement.style.setProperty('--abh',abEl.offsetHeight+'px')}}   // after turning the phone, resizing the window or late fonts: refit, and keep King George's tab clear of the bar
addEventListener('resize',abFitNow);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(abFitNow);
window.abRefresh=function(){if(abK!=null){abEl.dataset.v='';artBarSet(abK)}};window.abOn=function(){return abK!=null};
setInterval(function(){if(abK!=null&&ART[abK]&&ART[abK].mode==='auction')abRefresh()},30000);
abEl.querySelector('.abi').addEventListener('click',function(){if(abK!=null)openArt(abK)});
abEl.querySelector('.abprev').addEventListener('click',function(){step(-1)});abEl.querySelector('.abnext').addEventListener('click',function(){step(1)});
abEl.querySelector('.abl').addEventListener('click',function(){if(abK!=null)likeArt(abK)});
abEl.querySelector('.abs').addEventListener('click',function(){if(abK!=null)shareArt(abK)});
abEl.querySelector('.abz').addEventListener('click',function(){if(abK!=null)openZoom(abK,null)});
abEl.querySelector('.abd').addEventListener('click',function(){if(abK!=null)openArt(abK)});
abEl.querySelector('.abg').addEventListener('click',function(){if(abK!=null)act(abK)});

/* ---------- the walk bar (previous / where you are / next), the room's title card, and the balcony's enquiries ---------- */
var nowEl=$('now'),pvEl=$('prev'),nxEl=$('next'),wzEl=$('wzoom'),hudKey='',lastNow='',enqF=0;
$('next').addEventListener('click',function(){step(1)});$('prev').addEventListener('click',function(){step(-1)});
$('pnow').addEventListener('click',function(){nowEl.click()});
nowEl.addEventListener('click',function(){var h=hereHang();if(h){openArt(h.k);return}var a=stopNear(),s=STOPS[a.i];if(a.d<3&&s.coll!=null)openCollectionAt(s.coll)});
wzEl.addEventListener('click',function(){var k=hereArt();if(k!=null)openZoom(k,null)});$('pzoom').addEventListener('click',function(){var k=hereArt();if(k!=null)openZoom(k,null)});
/* the Enquiries card fades in as you reach the end of the balcony. Its close button puts it away until you step back and
   return (or press the little 'Enquiries' pill, or Escape closes it again) */
var enqShut=false,enqBal=0;
function enqShow(bal){enqBal=bal;if(bal<.02)enqShut=false;var f=enqShut?0:bal;if(Math.abs(f-enqF)>.004||(!f&&enqF)){enqF=f;showEnq(f);document.body.classList.toggle('enqOn',f>.5)}$('enqOpen').hidden=!(enqShut&&bal>.5)}
$('enqX').addEventListener('click',function(){enqShut=true;enqShow(enqBal);try{canvas.focus({preventScroll:true})}catch(e){}});
$('enqOpen').addEventListener('click',function(){enqShut=false;enqShow(enqBal);try{$('enqX').focus({preventScroll:true})}catch(e){}});
$('enqPanel').addEventListener('keydown',function(e){if(e.key==='Escape'){e.stopPropagation();$('enqX').click()}});
function HUD(){if(!started)return;
 var S=SECS[curSec]||SECS[0],h=glide&&tgtStop!=null&&STOPS[tgtStop].art!=null?null:hereHang(),intro=document.body.classList.contains('gIntro'),at=!!h,a=stopNear(),phone=innerWidth<=700;
 artBarSet(at?h.k:null);
 var txt=glide&&tgtStop!=null?STOPS[tgtStop].label:at?STOPS[h.stop].label:a.d<2.6?STOPS[a.i].label:esc(S.name);if(txt!==lastNow){lastNow=txt;nowEl.innerHTML=txt;$('pnow').innerHTML=txt}
 var title=!at&&!glide&&S.title&&me.z>S.z0-7&&me.z<S.z0+.2,bal=S.kind==='balcony'?sm(S.z0-7,S.z0-9.5,me.z):0;
 enqShow(bal);
 var key=[at,curSec,title,intro,phone,planStep(1)==null,planStep(-1)==null].join('|');if(key===hudKey)return;hudKey=key;
 var pn=planStep(1),pp=planStep(-1),R=pn!=null?'On to '+STOPS[pn].label.replace(/<[^>]+>/g,''):'',Lb=pp!=null?'Back to '+STOPS[pp].label.replace(/<[^>]+>/g,''):'';
 nxEl.title=R;nxEl.setAttribute('aria-label',R||'Next');nxEl.classList.toggle('end',!R);pvEl.title=Lb;pvEl.setAttribute('aria-label',Lb||'Back');pvEl.classList.toggle('end',!Lb);
 abEl.querySelector('.abprev').classList.toggle('end',!Lb);abEl.querySelector('.abnext').classList.toggle('end',!R);$('pzoom').hidden=!at;wzEl.hidden=!at;
 var wt=$('wallText');if(title&&wt.dataset.c!==S.id){wt.dataset.c=S.id;var n=S.hangs.filter(function(q){return !q.soon}).length;
  wt.querySelector('.wk').textContent=S.name+(S.coll!=null?' · Collection '+roman(S.coll):'');wt.querySelector('.wt').textContent=S.title;wt.querySelector('.wd').textContent=S.desc||'';
  wt.querySelector('.wn').textContent=n?n+(n>1?' paintings':' painting')+(S.nsoon?' · more on the way':''):'Coming soon'}
 wt.classList.toggle('on',!!title);$('pnow').hidden=!!title||at}

/* ---------- King George the wood pigeon: keeper of the realm, a guide who welcomes visitors, teaches the controls, offers
   tours and tips, speaks aloud (66-voice.js) and, when Pam has switched it on, answers questions (the server's 'ask') ---------- */
var George=(function(){var root=$('george'),svg=$('gSvg'),bub=$('gBub'),txt=$('gTxt'),opts=$('gOpts'),tab=$('gTab'),typing=null,hideT=null,touring=false,tourI=0,tourT=null,seen={},started=false,present=false,leaveT=null,muted=false,bubAt=null,moving=false,introOn=false,iStep=0,STEPS=null,ringFn=null,ringOn=false;
 var askEl=$('gAsk'),qEl=$('gQ'),micEl=$('gMic'),aiEl=$('gAi'),vEl=$('gVoice'),hist=[],asking=false,askN=0,lastSaid='';
 function aiOn(){return !!(window.CFG&&CFG.ai)}
 function RV(){return{realm:'<b>'+esc(siteT('realm.name'))+'</b>',n:String(EYES.length)}}   // the words that fill themselves in
 function store(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
 function act(c,ms){svg.classList.add(c);setTimeout(function(){svg.classList.remove(c)},ms)}
 (function blink(){setTimeout(function(){act('blink',140);blink()},2200+Math.random()*3800)})();
 (function idle(){setTimeout(function(){if(!bub.classList.contains('on')){var r=Math.random();act(r<.4?'tilt':r<.7?'peck':'hop',r<.7?700:500)}idle()},3500+Math.random()*4000)})();
 function enter(cb){clearTimeout(leaveT);tab.classList.remove('on');if(present){cb();return}present=true;root.classList.add('in');act('hop',500);setTimeout(cb,reduce?0:700)}
 function leave(){if(touring||bub.classList.contains('on'))return;present=false;root.classList.remove('in');setTimeout(function(){if(!present&&started)tab.classList.add('on')},600)}
 /* o.ask = show the question box under his words; o.quiet = not read aloud; o.busy = he is thinking about a question */
 function say(html,buttons,stay,at,o){clearTimeout(hideT);clearInterval(typing);enter(function(){speak(html,buttons,stay,at,o)})}
 function speak(html,buttons,stay,at,o){o=o||{};clearTimeout(hideT);clearInterval(typing);bubAt={x:me.x,z:me.z};moving=false;bub.classList.add('on');opts.innerHTML='';if(!o.busy)askN++;askRow(o.ask);
  var tmp=document.createElement('div');tmp.innerHTML=html.replace(/<br>/g,' ');var full=tmp.textContent,n=0;txt.textContent='';bub.classList.toggle('think',!!o.busy);
  if(o.quiet)Voice.stop();else{lastSaid=full;Voice.say(full)}
  if(reduce){txt.innerHTML=html;done()}else{svg.classList.add('talk');typing=setInterval(function(){n+=2;txt.textContent=full.slice(0,n);if(n>=full.length){clearInterval(typing);txt.innerHTML=html;done()}},16)}
  function done(){svg.classList.remove('talk');(buttons||[]).forEach(function(b){var el=document.createElement(b.href?'a':'button');el.textContent=b.t;if(b.pri)el.className='pri';if(b.skip)el.className='skip';if(b.href){el.href=b.href}else{el.type='button';el.addEventListener('click',b.go)}opts.appendChild(el)});
   if(!stay)hideT=setTimeout(close,Math.max(4500,full.length*60)+(buttons&&buttons.length?8000:0))}}
 function close(){clearTimeout(hideT);clearInterval(typing);askN++;Voice.stop();micOff();svg.classList.remove('talk');bub.classList.remove('on');clearTimeout(leaveT);leaveT=setTimeout(leave,1500)}
 function hide(){muted=true;store('georgeAway','1');stopTour();close()}
 function show(){muted=false;store('georgeAway','0');menu()}
 function paintingLine(i){var v={painting:'<i>'+esc(ART[i].t)+'</i>'},L=['george.arta','george.artb','george.artc','george.artd'];
  return GL(L[i%L.length],v)+(TOUCH&&siteT('george.artwall')?' '+GL('george.artwall'):'')}
 function stopTour(){touring=false;clearTimeout(tourT)}
 function hush(){clearTimeout(hideT);clearInterval(typing);askN++;Voice.stop();micOff();svg.classList.remove('talk');bub.classList.remove('on')}
 /* a tour: he walks you to each stop in turn and says a word about it; "Onward" moves on */
 function tourAt(i){if(!touring)return;if(i>=STOPS.length){stopTour();close();return}tourI=i;moving=true;hush();
  goStop(i,{speed:4.2,then:function(){if(!touring)return;moving=false;speakStop(i,true)}})}
 function tourFrom(){stopAuto();touring=true;var h=hereHang(),a=stopNear();tourAt(h?h.stop:a.d<2.5&&a.i>0&&a.i<STOPS.length-1?a.i:1)}
 function collLine(ci){var c=COLLECTIONS[ci];return GL('george.coll',{number:roman(ci),collection:'<i>'+esc(c.t)+'</i>',description:esc(c.d||'')})}
 function roomLine(st){var S=SECS[st.sec];return GL('george.room',{room:'<b>'+esc(S.name)+'</b>',title:S.title?'<i>'+esc(S.title)+'</i>':''})}
 function speakStop(i,tour){var st=STOPS[i],last=!!st.end,next=tour?[{t:last?'Thank you, King George':'Onward',pri:1,go:function(){if(last){stopTour();close()}else tourAt(i+1)}},{t:'End the tour',go:function(){stopTour();close()}}]:null;
  if(st.art==null&&st.coll!=null){say(collLine(st.coll),next||[{t:'See the whole collection',pri:1,go:function(){close();openCollectionAt(st.coll)}},{t:'Thanks',go:close}],!!tour,i);return}
  if(st.art!=null){var b=next||[{t:'Show me details',pri:1,go:function(){close();openArt(st.art)}}];if(TOUCH&&!tour)b.push({t:'See it on my wall',go:function(){close();viewOnWall(st.art)}});say(paintingLine(st.art),b,!!tour,i)}
  else if(last){if(tour)stopTour();close()}   // the balcony: the enquiry panel takes over, so he bows out quietly
  else if(i===0)say(GL(STICK?'realm.walkp':'realm.walkc',RV()),next||[{t:'Got it',go:close}],!!tour,i)
  else if(SECS[st.sec].kind==='balcony')say(GL('george.balcony'),next||[{t:'Thanks',go:close}],!!tour,i)
  else say(roomLine(st),next||[{t:'Thanks',go:close}],!!tour,i)}
 /* Call him (his button, his tab, or T) and he offers two things only (Pam's choice, December 2026): a box to type a question
    in, and a tour. With the AI switched on he answers anything (ask); until then he recognises the commonest subjects and
    gives his prepared answers (prepared), and passes anything else to Pam. */
 function menu(){say(GL('george.askme'),[{t:'Take me on a tour',pri:1,go:tourFrom},{t:'No, thank you',go:close}],true,null,{ask:1})}
 function buy(){say(GL('george.buy'),[{t:'Delivery & returns',pri:1,go:function(){close();openPage('buying')}},{t:'Become a member',go:function(){close();window.openAcct()}}],true,null,{ask:1})}
 function prepared(q){var s=' '+q.toLowerCase().replace(/[’']/g,'')+' ',hh=hereHang(),A={ask:1},T={t:'Thanks',go:close},has=function(re){return re.test(s)};
  if(has(/\btours?\b|show me (a)?round|guide me|walk me|take me (a)?round/)){tourFrom();return}
  if(has(/\bprints?\b|poster|\bcop(y|ies)\b/)){if(PRINTS.length)say(GL('george.prints'),[{t:'See the prints',pri:1,go:function(){close();openPrints()}},T],true,null,A);else say(GL('george.noprints'),[{t:'Ask Pam',pri:1,go:function(){close();window.openMsg()}},T],true,null,A);return}
  if(has(/commission|custom|bespoke|made for me|paint (me|something|my|a|our)/)){say(GL('george.comm'),[{t:'Commission a painting',pri:1,go:function(){close();openPage('commission')}},T],true,null,A);return}
  if(has(/gallery owner|galleries|dealer|journalist|\bpress\b|exhibit|represent|stockist|wholesale/)){say(GL('george.trade'),[{t:'For galleries & press',pri:1,go:function(){close();openPage('press')}},T],true,null,A);return}
  if(has(/member|circle|\bjoin|sign ?(up|in)|account|log ?in|early access/)){say(GL('george.members'),[{t:'Join or sign in',pri:1,go:function(){close();window.openAcct()}},T],true,null,A);return}
  if(has(/my wall|on (a|the|my) wall|my (room|home|house)|\bar\b/)&&TOUCH){if(hh){close();viewOnWall(hh.k)}else say(GL('george.wall'),[T],true,null,A);return}
  var about=function(){say(paintingLine(hh.k),[{t:'Show me details',pri:1,go:function(){close();openArt(hh.k)}},{t:isSold(ART[hh.k])?'Ask about it':'Enquire to buy',go:function(){close();window.act(hh.k)}}],true,null,A)};
  if(has(/how (do|can|could|would|should) (i|we|you) (buy|pay|purchase|order)|\b(deliver|delivery|delivered|post|postage|ship|shipping|returns?|refund)\b/)){buy();return}   // how buying works
  if(hh&&has(/how much|\bprice|\bcost|for sale|\bsold\b|available/)){about();return}   // standing at a painting: its own details answer best
  if(has(/\b(buy|buying|bought|purchase|price|prices|priced|cost|costs|how much|pay|payment|deliver|delivery|post|postage|ship|shipping|returns?|refund|offer|auction|bid|for sale|sold)\b/)){buy();return}
  if(has(/contact|e-?mail|message|write to|speak to|talk to|phone|reach|get in touch/)){say(GL('george.contact'),[{t:'Send a message',pri:1,go:function(){close();window.openMsg()}},T],true,null,A);return}
  if(has(/\bmap\b|rooms?\b|halls?\b|collections?\b|where (is|are|am|can|do)|\bfind\b|\blost\b|way (out|round|around)/)){close();openMap();return}
  if(has(/walk|\bmove|controls?|\bkeys?\b|keyboard|joystick|look (a)?round|navigate|get (a)?round|how do i (go|get|look|turn|run)|\brun\b|inspect|zoom/)){say(GL(STICK?'realm.walkp':'realm.walkc',RV()),[{t:'Teach me the controls',pri:1,go:function(){intro(1)}},T],true,null,A);return}
  if(has(/who are you|your name|pigeon|king george|are you (real|a bot|a robot|an ai|ai|human|alive)|what are you/)){say(GL('george.who'),[{t:'Take me on a tour',pri:1,go:tourFrom},T],true,null,A);return}
  if(hh&&has(/\bthis\b|painting|picture|artefact|artifact|\bpiece\b|artwork|tell me (more|about)|what is it|about it/)){about();return}
  say(GL('george.unsure'),[{t:'Ask Pam',pri:1,go:function(){close();window.openMsg()}},{t:'Take me on a tour',go:tourFrom}],true,null,A)}
 $('gBtn').addEventListener('click',function(){if(introOn)return;if(bub.classList.contains('on')&&!touring){close()}else{stopTour();menu()}});
 $('gX').addEventListener('click',function(){if(introOn){endIntro('skip');return}stopTour();close()});tab.addEventListener('click',show);
 /* walked away while he was talking about something: he stops */
 setInterval(function(){if(!bub.classList.contains('on')||moving||introOn||touring||!bubAt)return;if(Math.hypot(me.x-bubAt.x,me.z-bubAt.z)>4.5)close()},400);
 /* ---- the welcome to the realm: King George greets the traveller and teaches the controls, a step at a time (skippable) ---- */
 var dimEl=$('gDim'),ringEl=$('gRing'),dotsEl=$('gDots');
 function seen3(el){if(el.checkVisibility)return el.checkVisibility({opacityProperty:true,visibilityProperty:true});for(var e=el;e&&e.nodeType===1;e=e.parentElement){var cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden'||+cs.opacity<.05)return false}return true}
 function rectOf(el){if(!el||!seen3(el))return null;var r=el.getBoundingClientRect(),x1=Math.max(0,r.left),y1=Math.max(0,r.top),x2=Math.min(innerWidth,r.right),y2=Math.min(innerHeight,r.bottom);return x2-x1>2&&y2-y1>2?{x:x1,y:y1,w:x2-x1,h:y2-y1}:null}   // hidden or off-screen things are never ringed
 function union(ids){var u=null;ids.forEach(function(id){var r=rectOf($(id));if(!r)return;if(!u)u={x:r.x,y:r.y,w:r.w,h:r.h};else{var x1=Math.min(u.x,r.x),y1=Math.min(u.y,r.y),x2=Math.max(u.x+u.w,r.x+r.w),y2=Math.max(u.y+u.h,r.y+r.h);u={x:x1,y:y1,w:x2-x1,h:y2-y1}}});return u}
 /* where a painting is on the screen (its frame's four corners), for the ring he draws round it */
 function paintRect(h){if(!h||!h.c)return null;var x1=1e9,y1=1e9,x2=-1e9,y2=-1e9,ok=true,p=new THREE.Vector3();
  [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(q){p.copy(h.c).addScaledVector(h.ax,q[0]*(h.hw+.06)).addScaledVector(h.ay,q[1]*(h.hh+.06));var v=p.clone().applyMatrix4(C3.matrixWorldInverse);if(v.z>-.05){ok=false;return}
   p.project(C3);var sx=(p.x*.5+.5)*innerWidth,sy=(1-(p.y*.5+.5))*innerHeight;x1=Math.min(x1,sx);y1=Math.min(y1,sy);x2=Math.max(x2,sx);y2=Math.max(y2,sy)});
  if(!ok||x2<0||y2<0||x1>innerWidth||y1>innerHeight)return null;return{x:x1,y:y1,w:x2-x1,h:y2-y1}}
 var ringEls=[ringEl];
 function ringLoop(){if(!ringOn)return;var r=ringFn&&ringFn(),rs=(r?(Array.isArray(r)?r:[r]):[]).filter(Boolean);
  while(ringEls.length<rs.length){var e=document.createElement('div');e.className='gRingX';e.setAttribute('aria-hidden','true');ringEl.parentNode.insertBefore(e,ringEl.nextSibling);ringEls.push(e)}
  ringEls.forEach(function(el,i){var q=rs[i],pd=8;if(!q){el.classList.remove('on');return}el.style.left=(q.x-pd)+'px';el.style.top=(q.y-pd)+'px';el.style.width=(q.w+2*pd)+'px';el.style.height=(q.h+2*pd)+'px';el.classList.add('on')});
  placeBub(rs);requestAnimationFrame(ringLoop)}
 function ring(fn){ringFn=fn;if(fn&&!ringOn){ringOn=true;requestAnimationFrame(ringLoop)}if(!fn){ringEls.forEach(function(e){e.classList.remove('on')});placeBub([]);setTimeout(function(){if(!ringFn)ringOn=false},400)}}
 /* his bubble goes right beside what he is pointing at (below it, or above it), with a little pointer towards it, never covering a ring */
 var plT=0,plKey='';
 function placeBub(rs){if(!introOn||!root.classList.contains('stage'))return;var now=performance.now(),vw=innerWidth,vh=innerHeight;
  var key=rs.map(function(q){return[q.x,q.y,q.w,q.h].map(function(v){return Math.round(v/24)}).join(',')}).join(';')+'|'+txt.textContent.length+'|'+opts.childElementCount+'|'+vw+'x'+vh;if(key===plKey&&now-plT<1200)return;if(now-plT<220)return;plKey=key;plT=now;
  root.classList.remove('tailUp','tailDown','tailR');if(!rs.length){root.style.left=root.style.top=root.style.bottom=root.style.width='';return}   // nothing ringed: back in his corner
  var ow=root.style.width;root.style.width='';var W=root.offsetWidth,H=root.offsetHeight;if(!W||!H){root.style.width=ow;return}
  var gb=$('gBtn'),gx=gb.offsetLeft,gy=gb.offsetTop,gw=gb.offsetWidth,gh=gb.offsetHeight,bx=bub.offsetLeft,gap=28,phone=vw<=700,c=[],bar=$('bar'),tb=bar?bar.getBoundingClientRect().bottom:0;
  var u=rs.reduce(function(a,q){var x1=Math.min(a.x,q.x),y1=Math.min(a.y,q.y),x2=Math.max(a.x+a.w,q.x+q.w),y2=Math.max(a.y+a.h,q.y+q.h);return{x:x1,y:y1,w:x2-x1,h:y2-y1}});
  function ext(h){var y=phone?gy:gy+h-H;return{t:Math.min(0,y),b:Math.max(h,y+gh),gy:y}}   // how far George reaches above and below a bubble h tall
  function hx(q){return phone?12:Math.round(Math.min(Math.max(q.x+q.w/2-bx-(W-bx)/2,Math.max(24,12-gx)),vw-W-16))}
  var e0=ext(H);(rs.length>1&&u.h<140?[u,rs[0]]:[rs[0],u]).forEach(function(q){c.push({L:hx(q),T:q.y+q.h+gap-e0.t,t:'tailUp',q:q});c.push({L:hx(q),T:q.y-gap-e0.b,t:'tailDown',q:q})});   // below it, or above it
  if(!phone){var q=rs[0],cy=q.y+q.h/2;   // beside it (a big painting): a narrower bubble to its right with George nearest the painting, or to its left
   var side=function(L,w,t){root.style.width=w+'px';var h=root.offsetHeight,e=ext(h);c.push({L:L,T:Math.min(Math.max(cy-h/2,tb+8-e.t),vh-8-e.b),w:w,h:h,t:t,q:q})};
   var Ll=Math.max(24,12-gx),wl=Math.min(W,q.x-14-gap-Ll);if(wl>=320)side(Ll,wl,'tailR');var Lr=q.x+q.w+14+gap-gx,wr=Math.min(W,vw-16-Lr);if(wr>=320)side(Lr,wr,'');root.style.width=''}
  c.push({L:0,T:vh-(phone?12:92)-H,t:'',home:1});   // or his usual corner
  function hit(a,b){var x=Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)),y=Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y));return x*y}
  function cost(k){var h=k.h||H,w=k.w||W,e=ext(h),L=k.home?(phone?12:Math.min(80,Math.max(16,vw-W-16))):k.L,s=(k.T+e.t<tb+4||k.T+e.b>vh-4)?1e7:0;
   [{x:L+bx,y:k.T,w:w-bx,h:h},{x:L+gx,y:k.T+e.gy,w:gw,h:gh}].forEach(function(b){rs.forEach(function(q){s+=hit(b,{x:q.x-14,y:q.y-14,w:q.w+28,h:q.h+28})})});return s}
  var best=null,bc=1e18;c.forEach(function(k){var v=cost(k);if(v<bc-1){bc=v;best=k}});
  if(best.home){root.style.left=root.style.top=root.style.bottom=root.style.width='';return}
  root.style.width=best.w?best.w+'px':'';root.style.left=Math.round(best.L)+'px';
  if(best.t==='tailDown'){root.style.top='auto';root.style.bottom=Math.round(vh-best.T-(best.h||H))+'px'}else{root.style.top=Math.round(best.T)+'px';root.style.bottom='auto'}   // anchored on the side facing the ring, so he can keep talking without covering it
  var q2=best.q;if(best.t==='tailR')root.style.setProperty('--gty',Math.round(Math.min(Math.max(q2.y+q2.h/2-best.T,30),(best.h||H)-30))+'px');
  else if(best.t){var tx=q2.x+q2.w/2-best.L,lo=best.t==='tailUp'&&phone?118:bx+26;root.style.setProperty('--gtx',Math.round(Math.min(Math.max(tx,lo),(best.w||W)-28))+'px')}
  if(best.t)root.classList.add(best.t);if(!root.classList.contains('gPlaced'))requestAnimationFrame(function(){if(introOn)root.classList.add('gPlaced')})}
 function unplace(){root.classList.remove('gPlaced','tailUp','tailDown','tailR');root.style.left=root.style.top=root.style.bottom=root.style.width='';root.style.removeProperty('--gtx');root.style.removeProperty('--gty');plKey=''}
 function dots(i,n){dotsEl.innerHTML='';dotsEl.classList.toggle('on',i>=0);for(var k=0;k<n&&i>=0;k++){var d=document.createElement('span');if(k<=i)d.className='on';dotsEl.appendChild(d)}}
 function firstHang(){for(var i=0;i<HANGS.length;i++)if(!HANGS[i].soon)return HANGS[i];return null}
 function toFirst(){var h=firstHang();if(h&&hereHang()!==h&&!(glide&&tgtStop===h.stop))goStop(h.stop,{speed:4.6})}
 function steps(){var s=[],T=TOUCH,R=RV();
  s.push({t:GL(STICK?'realm.walkp':'realm.walkc',R),ring:function(){return rectOf($('joy'))}});   // (the joystick is only there on phones and tablets)
  s.push({t:GL(T?'realm.artp':'realm.artc',R),ring:function(){return glide?null:paintRect(firstHang())},demo:toFirst});
  s.push({t:GL('realm.bar',R),bar:1,ring:function(){return rectOf($('artBar'))},demo:toFirst});
  s.push({t:GL('realm.ways',R),ring:function(){return['wfm','eyes','mapBtn'].map(function(id){return rectOf($(id))})}});
  s.push({t:GL('realm.ask',R),ring:function(){return null}});
  s.push({t:GL('george.toure'),ring:function(){return rectOf($('navAcct'))}});
  return s}
 function intro(from){if(introOn)return;introOn=true;stopTour();showEnd(true);STEPS=steps();hush();clearTimeout(leaveT);
  document.body.classList.add('gIntro');dimEl.classList.add('on');root.style.transition='none';root.classList.add('stage','in');present=true;void root.offsetWidth;root.style.transition='';
  setTimeout(function(){act('peck',700)},700);showStep(from||0)}
 function showStep(i){if(!introOn)return;iStep=i;var n=STEPS.length;ring(null);document.body.classList.remove('gBar');
  if(i===0){dots(-1,0);say(GL('realm.greet',RV()),[{t:'Teach me the ways',pri:1,go:function(){showStep(1)}},{t:'I’ll find my own way',go:function(){endIntro('alone')}}],true);return}
  if(i>n){dots(n-1,n);act('hop',500);say(GL('realm.end',RV()),[{t:'Take me on a tour',pri:1,go:function(){endIntro('lead')}},{t:'I’ll explore alone',go:function(){endIntro('alone')}}],true);return}
  var st=STEPS[i-1];dots(i-1,n);act(i%2?'tilt':'hop',600);document.body.classList.toggle('gBar',!!st.bar);
  say(st.t,[{t:i===n?'Finish':'Next',pri:1,go:function(){showStep(i+1)}},{t:'Skip the welcome',skip:1,go:function(){endIntro('skip')}}],true);
  if(st.demo)st.demo();ring(st.ring||null)}
 function endIntro(mode){if(!introOn)return;introOn=false;store('georgeIntro','done');ring(null);document.body.classList.remove('gBar');dimEl.classList.remove('on');hush();dots(-1,0);
  root.classList.add('fly');setTimeout(function(){root.style.transition='none';unplace();root.classList.remove('stage','fly','in');present=false;void root.offsetWidth;root.style.transition='';document.body.classList.remove('gIntro');
   setTimeout(function(){enter(function(){
     if(mode==='lead'){tourFrom()}
    else{say(GL(mode==='alone'?'george.alone':'george.skip'),[],false);ring(function(){return rectOf($('gBtn'))});setTimeout(function(){if(!introOn)ring(null)},2600)}})},120)},360)}
 function start(){if(started)return;started=true;if(store('georgeAway')==='1'){muted=true;tab.classList.add('on');return}
  if(/^#art-/.test(location.hash)||store('georgeIntro')==='done'){tab.classList.add('on');return}   // returning visitors and shared links: he waits quietly on his tab
  setTimeout(function(){store('georgeIntro','done');if(auto||covered()||Math.hypot(me.x-STOPS[0].x,me.z-STOPS[0].z)>14){tab.classList.add('on');return}   // already far off exploring: he waits on his tab
   intro(0)},reduce?300:1300)}
 function cheer(html){if(muted||introOn||touring)return;say(html,[{t:'Thank you',go:close}],false)}
 /* ---- questions: the visitor types (or speaks) one, the server asks the AI, and he gives the answer ---- */
 function askRow(v){var on=!!v&&!introOn;askEl.hidden=!on;aiEl.hidden=!(on&&aiOn());micEl.hidden=!Voice.hears;if(!on)micOff()}
 function micSet(v){micEl.setAttribute('aria-pressed',v?'true':'false');micEl.classList.toggle('on',!!v);qEl.placeholder=v?'Listening…':'Type your question…'}
 function micOff(){if(Voice.listening()){Voice.hush()}micSet(false)}
 function kOf(id){for(var i=0;i<ART.length;i++)if(ART[i].id===id)return i;return -1}
 function toArt(k){var h=null;HANGS.forEach(function(q){if(!q.soon&&q.k===k&&(!h||SECS[q.sec].kind!=='twist'&&SECS[h.sec].kind==='twist'))h=q});if(!h)return;stopTour();stopAuto();if(Math.abs(h.sec-curSec)<=1)goStop(h.stop);else jumpTo(STOPS[h.stop])}
 /* the buttons under an answer: only things the gallery already offers, and only when the visitor presses one */
 function actBtns(acts){var b=[],T=function(k){return '“'+ART[k].t+'”'};(acts||[]).slice(0,3).forEach(function(a){var k=a.id?kOf(a.id):-1;
   if(a.k==='go'&&k>=0){var hh=hereHang();if(!hh||hh.k!==k)b.push({t:'Take me to '+T(k),pri:!b.length,go:function(){close();toArt(k)}})}   // (not offered when you are already standing at it)
   else if(a.k==='details'&&k>=0)b.push({t:'Details of '+T(k),pri:!b.length,go:function(){close();openArt(k)}});
   else if(a.k==='enquire'&&k>=0)b.push({t:(isSold(ART[k])?'Ask about ':'Enquire about ')+T(k),pri:!b.length,go:function(){close();window.act(k)}});
   else if(a.k==='tour')b.push({t:'Take me on a tour',pri:!b.length,go:tourFrom});
   else if(a.k==='map')b.push({t:'Open the map',pri:!b.length,go:function(){close();openMap()}});
   else if(a.k==='prints')b.push({t:PRINTS.length?'See the prints':'Ask Pam about prints',pri:!b.length,go:function(){close();if(PRINTS.length)openPrints();else window.openMsg()}});
   else if(a.k==='commission')b.push({t:'Commission a painting',pri:!b.length,go:function(){close();openPage('commission')}});
   else if(a.k==='buying')b.push({t:'Delivery & returns',pri:!b.length,go:function(){close();openPage('buying')}});
   else if(a.k==='members')b.push({t:'Join or sign in',pri:!b.length,go:function(){close();window.openAcct()}});
   else if(a.k==='welcome')b.push({t:'Teach me the controls',pri:!b.length,go:function(){intro(1)}});
   else if(a.k==='press')b.push({t:'For galleries & press',pri:!b.length,go:function(){close();openPage('press')}});
   else if(a.k==='contact')b.push({t:'Ask Pam',pri:!b.length,go:function(){close();window.openMsg()}})});return b}
 function ask(q){q=String(q||'').replace(/\s+/g,' ').trim().slice(0,300);if(!q||asking)return;stopTour();stopAuto();qEl.value='';micOff();if(!aiOn()){prepared(q);return}asking=true;
  var hh=hereHang(),S=SECS[curSec],body={a:'ask',q:q,hist:hist.slice(-8),at:hh&&ART[hh.k]?ART[hh.k].id:'',room:S?S.name:''};
  say('<span class="gThink">'+GL('george.think')+'</span>',[],true,null,{ask:1,quiet:1,busy:1});var my=askN;
  api(body).then(function(j){asking=false;if(my!==askN)return;   // he was sent away, or asked something else, while he thought
   if(!j||j.error||!j.text){say(j&&j.error&&(j._s===429||j._s===503)?esc(j.error):GL('george.askfail'),[{t:'Ask Pam',pri:1,go:function(){close();window.openMsg()}},{t:'OK',go:close}],true,null,{ask:1});return}
   hist.push({r:'u',t:q},{r:'a',t:String(j.text).slice(0,700)});if(hist.length>12)hist=hist.slice(-12);
   say(esc(String(j.text)).replace(/\n+/g,'<br>'),actBtns(j.acts),true,null,{ask:1})})}
 askEl.addEventListener('submit',function(e){e.preventDefault();ask(qEl.value)});
 micEl.addEventListener('click',function(){if(Voice.listening()){micOff();return}clearTimeout(hideT);
  micSet(Voice.listen({text:function(t){qEl.value=t},done:function(t){micSet(false);if(t)ask(t)},err:function(k){micSet(false);if(k==='not-allowed'||k==='service-not-allowed')say(GL('george.nomic'),[],true,null,{ask:1,quiet:1})}}))});
 $('gAiPam').addEventListener('click',function(){close();window.openMsg()});
 function vShow(){vEl.hidden=!Voice.ok;vEl.setAttribute('aria-pressed',Voice.on()?'true':'false');vEl.classList.toggle('off',!Voice.on())}
 vEl.addEventListener('click',function(){Voice.set(!Voice.on());vShow();if(Voice.on()&&lastSaid&&bub.classList.contains('on'))Voice.say(lastSaid)});vShow();
 /* T (or his tab): call him over, ready for a question */
 function talk(){if(introOn)return;stopTour();muted=false;menu();setTimeout(function(){try{qEl.focus({preventScroll:true})}catch(e){}},reduce?60:820)}
 /* Enter or Space during the welcome = its main button */
 function next(){if(!introOn)return false;var b=opts.querySelector('.pri');if(!b)return false;b.click();return true}
 return{start:start,stopTour:stopTour,intro:intro,cheer:cheer,talk:talk,next:next,ask:ask,touring:function(){return touring},introOn:function(){return introOn}}})();window.__G=George;

/* ---------- the map: the whole walk on one card; tap a place to go there ---------- */
var mapD=$('mapD');
function entryStop(si){for(var i=0;i<STOPS.length;i++)if(STOPS[i].sec===si&&STOPS[i].place)return i;return 0}
function buildMap(){var box=$('mapBox'),W=300,H=Math.max(SECS.length*50+40,Math.min(520,innerHeight-250)),pad=26,n=160,xs=[],zs=[],i,mnx=1e9,mxx=-1e9,S0=-SECS[0].z0+2,S1=-SECS[SECS.length-1].z1-6;box.textContent='';box.style.height=H+'px';
 function at(s){var f=(s-PS0)/PDS,k=clamp(f|0,0,PN-2);return[PX[k],PZ[k]]}
 for(i=0;i<=n;i++){var p=at(S0+(S1-S0)*i/n);xs.push(p[0]);zs.push(p[1]);mnx=Math.min(mnx,p[0]);mxx=Math.max(mxx,p[0])}
 // the walk runs up the card; sideways wanderings are drawn larger than life (and a gentle sway is added) so the path reads as a path
 var kx=Math.min(5,(W*.3)/Math.max(6,mxx-mnx)),cx=W*.3-(mnx+mxx)/2*kx;function X(s,i){var p=at(s);return cx+p[0]*kx+Math.sin((s-S0)/(S1-S0)*Math.PI*5)*9}function Y(s){return H-pad-(s-S0)/(S1-S0)*(H-2*pad)}
 var d='';for(i=0;i<=n;i++){var s=S0+(S1-S0)*i/n;d+=(i?'L':'M')+X(s).toFixed(1)+' '+Y(s).toFixed(1)}
 var NS='http://www.w3.org/2000/svg',svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox','0 0 '+W+' '+H);svg.setAttribute('aria-hidden','true');
 [['mpg',8],['mpl',2.4]].forEach(function(q){var pa=document.createElementNS(NS,'path');pa.setAttribute('d',d);pa.setAttribute('class',q[0]);pa.setAttribute('fill','none');pa.setAttribute('stroke-width',q[1]);pa.setAttribute('stroke-linecap','round');svg.appendChild(pa)});
 box.appendChild(svg);
 var ys=SECS.map(function(S){return Y(-(S.z0+S.z1)/2)}),j;   // labels never overlap: each sits at least 46 px above the one before
 for(j=1;j<ys.length;j++)ys[j]=Math.min(ys[j],ys[j-1]-46);if(ys[ys.length-1]<24){var up=24-ys[ys.length-1];for(j=0;j<ys.length;j++)ys[j]+=up*(j/(ys.length-1))}
 function sAt(y){return S0+(H-pad-y)/(H-2*pad)*(S1-S0)}
 SECS.forEach(function(S){var s=sAt(ys[S.i]),b=el('button','mpb'+(S.i===curSec?' here':''));b.type='button';b.style.left=X(s)+'px';b.style.top=ys[S.i]+'px';
  b.appendChild(el('span','dot'));var lb=el('span','lb');lb.appendChild(el('b',null,S.kind==='court'?'Start':S.name));if(S.title)lb.appendChild(el('small',null,S.title));if(S.i===curSec)lb.appendChild(el('em',null,'you are here'));b.appendChild(lb);
  b.addEventListener('click',function(){mapD.close();stopAuto();if(window.__G)window.__G.stopTour();var st=STOPS[entryStop(S.i)];jumpTo(st)});box.appendChild(b)});
 var you=el('span','you');you.style.left=X(-me.z)+'px';you.style.top=Y(clamp(-me.z,S0,S1))+'px';box.appendChild(you)}
function openMap(){if(!started||mapD.open)return;userTook();buildMap();mapD.showModal();var h=mapD.querySelector('.mpb.here');if(h)h.focus()}
$('mapBtn').addEventListener('click',openMap);$('mapX').addEventListener('click',function(){mapD.close()});
mapD.addEventListener('click',function(e){if(e.target===mapD)mapD.close()});mapD.addEventListener('close',function(){lastT=0;dirty=3;touched()});
$('wfm').addEventListener('click',function(){touched();if(auto){stopAuto();stopGlide();tgtStop=null}else{if(glide)stopGlide();startAuto()}});

/* ---------- little hidden eyes: a few are tucked around the gallery for visitors to find ---------- */
var EYES=[],eyesFound=0;
function eyeCanvas(){return textCanvas(128,128,function(x){x.clearRect(0,0,128,128);x.translate(64,64);var g=x.createRadialGradient(0,0,4,0,0,60);g.addColorStop(0,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(-64,-64,128,128);
 x.fillStyle='#fff';x.beginPath();x.moveTo(-46,0);x.quadraticCurveTo(0,-38,46,0);x.quadraticCurveTo(0,38,-46,0);x.fill();x.globalCompositeOperation='destination-out';x.beginPath();x.arc(0,0,17,0,7);x.fill();
 x.globalCompositeOperation='source-over';x.fillStyle='rgba(255,255,255,.9)';x.beginPath();x.arc(0,0,7,0,7);x.fill()})}
function planEyes(){var T=canvasTex(eyeCanvas()),saved=0;try{saved=+sessionStorage.getItem('pgEyes')||0}catch(e){}
 SECS.forEach(function(S){var W=S.W,p=null;
  if(S.kind==='court')p=[-5.6,3.3,S.z0-10.2,.5];else if(S.kind==='twist')p=[0,S.H-.3,S.z1+.06,0];else if(S.kind==='cloud')p=[-(W-1.1),5.95,S.z1+5.5-3.6+.44,0];
  else if(S.kind==='doors')p=[0,S.H-.17,S.z0-.06,Math.PI];else if(S.kind==='stars')p=[-2.7,6.3,S.z0-.06,Math.PI];else if(S.kind==='stairs')p=[W-.06,5.7,(S.z0+S.z1)/2,-Math.PI/2];
  else if(S.kind==='ripple')p=[W-1.7,1.32,S.z1+3.2,.64];else if(S.kind==='balcony')p=[2.6,3.9,S.z1-9.5,-.25];
  if(!p||EYES.length>=8)return;var i=EYES.length,m=artMat(T,{add:1,col:'#c9a2ff',glow:2.4}),q=new THREE.Mesh(QUAD,m),sz=S.open?.5:.3;q.renderOrder=3;
  placeRigid(S.i,q,p[0],p[1],p[2],p[3],null,new THREE.Matrix4().makeScale(sz,sz,1));var e=q.matrix.elements,E={i:i,sec:S.i,x:p[0],y:p[1],z:p[2],m:m,c:new THREE.Vector3(e[12],e[13],e[14]),found:!!(saved>>i&1),r:sz*.75};EYES.push(E);if(E.found){eyesFound++;m.uniforms.uCol.value=c3('#ffd76a')}});
 eyeCount()}
function eyeCount(){var e=$('eyes');if(!e)return;e.hidden=!EYES.length;e.querySelector('b').textContent=eyesFound+' / '+EYES.length;e.setAttribute('aria-label','Hidden eyes found: '+eyesFound+' of '+EYES.length);e.title='Little eyes are hidden around the gallery. Tap one when you spot it.'}
function eyeFound(E){if(E.found)return;E.found=true;eyesFound++;E.m.uniforms.uCol.value=c3('#ffd76a');E.m.uniforms.uGlow.value=5;setTimeout(function(){E.m.uniforms.uGlow.value=2.4;dirty=3},900);eyeCount();dirty=3;
 var bits=0;EYES.forEach(function(q){if(q.found)bits|=1<<q.i});try{sessionStorage.setItem('pgEyes',String(bits))}catch(e){}
 var e=$('eyes');e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop');
 if(eyesFound===EYES.length)George.cheer(GL('george.eyes',{n:String(EYES.length)}))}
function eyeAt(cx,cy){rayAt(cx,cy);var best=null,bt=16;EYES.forEach(function(E){if(Math.abs(E.sec-curSec)>1)return;_p.copy(E.c).sub(_o);var t=_p.dot(_d);if(t<=0||t>=bt)return;if(_p.lengthSq()-t*t<E.r*E.r){bt=t;best=E}});return best}

/* ---------- the entrance: the gallery's name over the world, and Begin ---------- */
var titleEl=$('title');
function begin(quiet){if(started)return;started=true;document.documentElement.classList.add('in');titleEl.setAttribute('aria-hidden','true');$('begin').tabIndex=-1;canvas.style.cursor='grab';lastIn=performance.now();
 if(!quiet){goTo(STOPS[0],{dur:reduce?0:2.6});George.start()}else George.start()}
$('begin').addEventListener('click',function(){Voice.prime();begin(false);try{canvas.focus({preventScroll:true})}catch(e){}});
$('beginHow').textContent=STICK?'Push the joystick to walk · drag to look · tap a painting to inspect it · or choose “Walk for me”':'W A S D or the arrow keys to walk · Shift to hurry · drag to look · E to inspect a painting · or choose “Walk for me”';
/* a shared link to one painting: step straight to it */
window.goArt=function(k){var h=null;HANGS.forEach(function(q){if(!q.soon&&q.k===k&&(!h||SECS[q.sec].kind!=='twist'&&SECS[h.sec].kind==='twist'))h=q});if(!h)return false;begin(true);jumpTo(STOPS[h.stop]);return true};
window.goSide=function(){begin(true);var S=null;SECS.forEach(function(q){if(!S&&q.coll!=null)S=q});if(S)jumpTo(STOPS[entryStop(S.i)])};

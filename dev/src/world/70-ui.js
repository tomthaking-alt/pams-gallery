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
function abLift(){document.body.classList.toggle('joyLift',STICK&&abK!=null&&innerWidth>700&&abEl.getBoundingClientRect().right>innerWidth-168);}   // wider screens: the joystick steps up when the bar reaches its corner
function abFitNow(){if(abK!=null){abFit();document.documentElement.style.setProperty('--abh',abEl.offsetHeight+'px')}}   // after turning the phone, resizing the window or late fonts: refit (--abh: the bar's height, for whatever sits above it)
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

/* ---------- the short guide: on a first visit, just after Begin, a small card in the world's dark glass shows how to walk round
   and how to open a painting. It is shown once per device ('pgHelp'), never for a shared link to a painting, and not when the
   visitor is already busy (Walk for me, the Map, a painting's window). Its button, or Escape, puts it away.
   (King George the pigeon, who used to welcome visitors and teach the controls, was removed in December 2026.
   His tour is covered by Walk for me, the Map and previous / next.) ---------- */
var helpD=$('helpD');
try{['georgeIntro','georgeAway','georgeVoice'].forEach(function(k){localStorage.removeItem(k)})}catch(e){}   // what King George used to keep on visitors' devices
function helpShow(){var seen=null;try{seen=localStorage.getItem('pgHelp')}catch(e){}if(seen==='1'||/^#art-/.test(location.hash))return;
 setTimeout(function(){if(auto||covered())return;try{localStorage.setItem('pgHelp','1')}catch(e){}
  var L=STICK?['Push the <b>joystick</b> to walk, or <b>tap the floor</b> where you want to stand','<b>Drag</b> anywhere to look around','Walk past a painting and the view turns to it. <b>Tap</b> it for its details and price','<b>Walk for me</b>, the <b>Map</b> and the arrows at the foot of the screen take you anywhere']
   :['<b>W</b> and <b>S</b> (or the <b>up and down arrows</b>) walk forward and back; <b>A</b> and <b>D</b> (or <b>left and right</b>) turn','Hold <b>Shift</b> to hurry, <b>drag</b> to look around, or <b>click the floor</b> to walk there','Walk past a painting and the view turns to it. <b>E</b> opens it, with its price; <b>Z</b> shows its close-up','<b>Walk for me</b>, the <b>Map</b> and the arrows at the foot of the screen take you anywhere'];
  $('helpL').innerHTML=L.map(function(t){return'<li>'+t+'</li>'}).join('');helpD.showModal();try{$('helpX').focus({preventScroll:true})}catch(e){}},reduce?300:1300)}
$('helpX').addEventListener('click',function(){helpD.close()});
helpD.addEventListener('close',function(){try{canvas.focus({preventScroll:true})}catch(e){}});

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
  b.addEventListener('click',function(){mapD.close();stopAuto();var st=STOPS[entryStop(S.i)];jumpTo(st)});box.appendChild(b)});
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
 var e=$('eyes');e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop');}
function eyeAt(cx,cy){rayAt(cx,cy);var best=null,bt=16;EYES.forEach(function(E){if(Math.abs(E.sec-curSec)>1)return;_p.copy(E.c).sub(_o);var t=_p.dot(_d);if(t<=0||t>=bt)return;if(_p.lengthSq()-t*t<E.r*E.r){bt=t;best=E}});return best}

/* ---------- the entrance: the gallery's name over the world, and Begin ---------- */
var titleEl=$('title');
function begin(quiet){if(started)return;started=true;document.documentElement.classList.add('in');titleEl.setAttribute('aria-hidden','true');$('begin').tabIndex=-1;canvas.style.cursor='grab';lastIn=performance.now();
 if(!quiet){goTo(STOPS[0],{dur:reduce?0:2.6});helpShow()}}
$('begin').addEventListener('click',function(){begin(false);try{canvas.focus({preventScroll:true})}catch(e){}});
$('beginHow').textContent=STICK?'Push the joystick to walk · drag to look · tap a painting to inspect it · or choose “Walk for me”':'W A S D or the arrow keys to walk · Shift to hurry · drag to look · E to inspect a painting · or choose “Walk for me”';
/* a shared link to one painting: step straight to it */
window.goArt=function(k){var h=null;HANGS.forEach(function(q){if(!q.soon&&q.k===k&&(!h||SECS[q.sec].kind!=='twist'&&SECS[h.sec].kind==='twist'))h=q});if(!h)return false;begin(true);jumpTo(STOPS[h.stop]);return true};
window.goSide=function(){begin(true);var S=null;SECS.forEach(function(q){if(!S&&q.coll!=null)S=q});if(S)jumpTo(STOPS[entryStop(S.i)])};

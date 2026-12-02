/* ---------- the showcase: walk past a painting and the camera turns to it and holds, like a cut-scene ----------
   show = the painting being showcased (or null). Two ways in:
     - walking past one (keys or joystick): the camera takes over, turns briskly to the painting's viewing spot and holds
       there (show.auto). Every time you pass it (Pam's choice, December 2026): a painting is ready again once you are a
       few steps away from it.
     - arriving at a painting any other way (next/previous, Walk for me, a tour, a click, or simply walking up to it).
   While it shows: dark bars close in at the top and foot of the screen (html.cine), the view creeps slowly closer, and the
   painting is swapped for its sharpest picture (sharpen). Nothing is ever drawn over the painting or changes its colours.
   Ways out: any fresh press of a walking key or the joystick, a drag, Escape, or any button that walks you elsewhere. A key
   that was already held when it began (you were walking) does not count; if it is still held a few seconds later, the walk
   simply carries on. After a take-over the view turns back to the way you were heading.
   Visitors who ask their device for less motion are never taken over, and the view does not creep. */
var show=null,showMute=null,turnBack=null,showZ=0,showK=.075,HIQ=[];
function showLocked(){return !!(show&&NOWS<show.lock)}
/* the painting's sharpest picture, loaded when it is first showcased; only the most recent few are kept (fewer on phones) */
function sharpen(h){var T=h.T,p=ART[h.k];if(!T||T.hi||T.hiAsked||LITE||!p||!p.full)return;T.hiAsked=true;
 var cap=Math.min(mobile?2048:4096,R3.capabilities.maxTextureSize||2048),im=new Image();im.decoding='async';
 im.onload=function(){var s=Math.min(1,cap/Math.max(im.naturalWidth,im.naturalHeight)),had=T.tex.image?Math.max(T.tex.image.width||0,T.tex.image.naturalWidth||0,T.tex.image.height||0,T.tex.image.naturalHeight||0):0;
  if(Math.max(im.naturalWidth,im.naturalHeight)*s<=had*1.1){T.hiAsked=false;T.hi=T.tex;return}   // nothing sharper to be had
  var src=im;if(s<1){src=cnv(Math.round(im.naturalWidth*s),Math.round(im.naturalHeight*s));src.getContext('2d').drawImage(im,0,0,src.width,src.height)}
  var t=new THREE.Texture(src);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=R3.capabilities.getMaxAnisotropy();t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.needsUpdate=true;
  T.hi=t;T.users.forEach(function(m){m.uniforms.map.value=t});HIQ.push(T);dirty=3;
  while(HIQ.length>(mobile?2:3)){var o=HIQ.shift();o.users.forEach(function(m){m.uniforms.map.value=o.tex});if(o.hi&&o.hi!==o.tex)o.hi.dispose();o.hi=null;o.hiAsked=false}};
 im.onerror=function(){T.hiAsked=false};im.src=p.full}
function cineHint(){var e=$('cineHint');if(e)e.textContent=TOUCH?'Tap the painting to inspect it':'E  inspect  ·  Z  look closer  ·  walk on when you’re ready'}
function showStart(h,auto){if(show){if(show.h===h)return;showEnd(true)}
 h.seen=true;show={h:h,auto:!!auto,t0:NOWS,lock:auto?NOWS+1.0:0,held:{},joyHeld:joy.on,ret:auto?{yaw:me.yaw,pitch:me.pitch}:null};for(var c in keys)show.held[c]=1;
 /* how much of the screen the painting fills from its viewing spot: the view only creeps closer while there is room to spare,
    and a painting too big for its hall gets no bars (nothing may ever cover part of a painting) */
 var st=STOPS[h.stop],dist=Math.abs(h.x-st.x),th=Math.tan(FOV0*Math.PI/360),fh=h.oh/(2*dist*th),fw=h.ow/(2*dist*th*C3.aspect);
 showK=clamp(Math.min(1-fh/.7,1-fw/.94),0,.075);
 sharpen(h);if(h.am)h.am.uniforms.uBias.value=-.35;document.documentElement.classList.toggle('cine',fh<.74);cineHint();
 if(auto){vel.f=vel.s=0;turnBack=null;tgtStop=h.stop;goTo(STOPS[h.stop],{dur:.7,direct:true,keep:true,then:function(){tgtStop=null}})}
 dirty=3}
/* quiet = just let go (the visitor is being taken somewhere else, or is looking round for themselves) */
function showEnd(quiet){if(!show)return;var s=show;show=null;showMute=s.h;if(s.h.am)s.h.am.uniforms.uBias.value=0;document.documentElement.classList.remove('cine');
 if(!quiet&&s.ret&&!reduce){if(glide){stopGlide();tgtStop=null}turnBack={a:me.yaw,b:nearAng(s.ret.yaw,me.yaw),pa:me.pitch,pb:s.ret.pitch,t0:NOWS,dur:.38}}
 dirty=3}
function showTick(dt){var c;
 if(turnBack){var t=clamp((NOWS-turnBack.t0)/turnBack.dur,0,1),e=ease(t);me.yaw=mix(turnBack.a,turnBack.b,e);me.pitch=mix(turnBack.pa,turnBack.pb,e);dirty=Math.max(dirty,2);if(t>=1)turnBack=null}
 var quiet=document.body.classList.contains('gIntro'),hh=started&&!glide&&!quiet?hereHang():null;
 if(showMute&&hh!==showMute)showMute=null;
 if(show){
  if(quiet||(!glide&&!showLocked()&&hh!==show.h))showEnd(true);   // walked or turned away
  else if(!showLocked()){var fresh=joy.on&&!show.joyHeld;for(c in WALKKEYS)if(keys[c]&&!show.held[c])fresh=true;
   if(fresh){userTook();showEnd()}   // (in that order: userTook() also cancels a turn-back, and showEnd() starts one)
   else if(show.auto&&NOWS-show.t0>3.2){var held=joy.on&&show.joyHeld;for(c in WALKKEYS)if(keys[c]&&show.held[c])held=true;if(held)showEnd()}}}   // still holding 'forward' from before: the walk carries on
 else if(hh){if(hh!==showMute)showStart(hh,false)}
 else if(started&&!glide&&!quiet&&!reduce&&!auto&&!turnBack&&Math.hypot(vel.f,vel.s)>.9&&!(window.__G&&window.__G.touring())){   // walking past one not yet looked at
  var S=SECS[curSec],L=S?S.hangs:[];for(var i=0;i<L.length;i++){var h=L[i];if(!h.soon&&!h.seen&&h.stop!=null&&Math.abs(me.z-h.z)<1.25){showStart(h,true);break}}}
 /* a painting that has been shown is ready to be shown again once you are a few steps past it */
 var S2=SECS[curSec];if(S2&&!show)for(var j=0;j<S2.hangs.length;j++){var q=S2.hangs[j];if(q.seen&&Math.abs(me.z-q.z)>3)q.seen=false}
 /* the view creeps a little closer while a painting is showcased, and eases back afterwards */
 var tz=show&&!glide&&!reduce?1:0;
 if(showZ!==tz||Math.abs(C3.fov-FOV0*(1-showK*sm(0,1,showZ)))>.001){showZ=tz>showZ?Math.min(1,showZ+dt/3.5):Math.max(0,showZ-dt/.4);C3.fov=FOV0*(1-showK*sm(0,1,showZ));C3.updateProjectionMatrix();dirty=Math.max(dirty,2)}}

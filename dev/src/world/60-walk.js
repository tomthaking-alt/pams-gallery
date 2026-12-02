/* ---------- walking and looking ----------
   me = where the visitor stands on the ribbon (x across, z along) and where they look (yaw = turned left of straight ahead,
   pitch = up). Drag to look; W and S (or the up and down arrows) walk forward and back, A and D (or the left and right arrows)
   turn: Pam's choice, December 2026, so there is no sidestep; on phones, the joystick in the corner (62-stick.js); Shift to hurry; tap or
   click the floor to walk there, a painting to walk up to it. E opens the painting you are standing at (or walks you to the
   nearest one), Z its close-up. glide = a walk the gallery is doing for you (to a painting, on a tour, or the showcase in
   64-show.js). The mouse wheel does not walk (Pam's choice, December 2026). */
var me={x:0,z:-6,yaw:0,pitch:0},vel={f:0,s:0},dirty=3,NOWS=0,glide=null,keys={},lastIn=performance.now(),bobT=0,started=false;
var ZMAX=0,ZMIN=0;
function covered(){return !col.hidden||!prs.hidden||anyPage()||(window.INTRO&&INTRO.up)||!!document.querySelector('dialog[open]')||(window.wallEl&&!wallEl.hidden)||!$('lost').hidden}   // a page, a window, the wall view or the opening covers the 3D
/* how far from the middle line you may stand at z: the room's width, or just the doorway when you are in or beside a wall */
function limAt(z){var S=secAt(z),first=S.i===0,last=S.i===SECS.length-1;
 if(z>S.z0-.4&&!first)return S.dIn[0]-.38;if(z<S.z1+.4&&!last)return S.dOut[0]-.38;return S.W-.45}
function tryMove(dx,dz){var nx=me.x+dx,nz=clamp(me.z+dz,ZMIN,ZMAX),l=limAt(nz),i;
 if(Math.abs(nx)>l){if(Math.abs(me.x)<=l)nx=clamp(nx,-l,l);
  else{var over=Math.abs(me.x)-l;nz=me.z;nx=me.x-Math.sign(me.x)*Math.min(over,Math.abs(dz)*1.2+.002);var l0=limAt(nz);nx=clamp(nx,-l0,l0)}}   // walking into the wall beside a doorway slides you towards the door
 for(i=0;i<SOLIDS.length;i++){var s=SOLIDS[i],ex=nx-s.x,ez=nz-s.z,d=Math.hypot(ex,ez),r=s.r+.28;if(d<r&&d>1e-4){nx=s.x+ex/d*r;nz=s.z+ez/d*r}}
 var l2=limAt(nz);me.x=clamp(nx,-Math.max(l2,Math.abs(me.x)),Math.max(l2,Math.abs(me.x)));me.z=clamp(nz,ZMIN,ZMAX)}
/* the same, eased towards doorways, for walks the gallery does for you (so a straight line bends round the door frame) */
function limSoft(z){var l=limAt(z);for(var d=.25;d<=2;d+=.25)l=Math.min(l,limAt(z+d)+d*1.15,limAt(z-d)+d*1.15);return l}
function nearAng(a,ref){while(a-ref>Math.PI)a-=Math.PI*2;while(ref-a>Math.PI)a+=Math.PI*2;return a}
/* walk there for the visitor. b = {x,z,yaw,pitch}; o.then runs on arrival; o.turn=false keeps looking the way you already are */
/* (o.direct = turn straight to it, without first looking where you are going; o.keep = this walk belongs to the showcase) */
function goTo(b,o){o=o||{};if(!o.keep)showEnd(true);turnBack=null;var d=Math.hypot(b.x-me.x,b.z-me.z),ty=d>.4?Math.atan2(-(b.x-me.x),-(b.z-me.z)):me.yaw;
 var a={x:me.x,z:me.z,yaw:me.yaw,pitch:me.pitch},yb=b.yaw==null?ty:b.yaw,dur=reduce?0:o.dur||clamp(d/(o.speed||5.2)+.45,.7,6.5);
 glide={a:a,b:{x:b.x,z:b.z,yaw:yb,pitch:b.pitch||0},ty:nearAng(ty,a.yaw),far:!o.direct&&d>3.2,t0:NOWS,dur:dur,then:o.then||null};glide.b.yaw=nearAng(yb,glide.far?glide.ty:a.yaw);dirty=3}
function stopGlide(){glide=null}
function glideStep(){var g=glide,t=g.dur?clamp((NOWS-g.t0)/g.dur,0,1):1,e=ease(t),x=mix(g.a.x,g.b.x,e),z=mix(g.a.z,g.b.z,e),l=limSoft(z);
 x=t<1?clamp(x,-l,l):g.b.x;if(t<1)for(var i=0;i<SOLIDS.length;i++){var s=SOLIDS[i],ex=x-s.x,ez=z-s.z,d=Math.hypot(ex,ez),r=s.r+.3;if(d<r&&d>1e-4){x=s.x+ex/d*r;z=s.z+ez/d*r}}   // step round columns and piers
 me.x=x;me.z=z;
 if(g.far){var t1=sm(0,.22,t),t2=sm(.62,1,t);me.yaw=mix(mix(g.a.yaw,g.ty,t1),g.b.yaw,t2);me.pitch=mix(mix(g.a.pitch,0,t1),g.b.pitch,t2)}   // look where you are going, then turn to what you came for
 else{me.yaw=mix(g.a.yaw,g.b.yaw,e);me.pitch=mix(g.a.pitch,g.b.pitch,e)}
 if(t>=1){glide=null;me.yaw=nearAng(me.yaw,0);if(g.then)g.then()}}
/* jump there with a quick fade (the map) */
var fadeTo=null;
function jumpTo(b,then){showEnd(true);turnBack=null;if(reduce){me.x=b.x;me.z=b.z;me.yaw=b.yaw||0;me.pitch=b.pitch||0;glide=null;dirty=3;if(then)then();return}fadeTo={b:b,t0:NOWS,then:then||null,done:false};dirty=3}

/* ---------- the camera ---------- */
var _F=new THREE.Matrix4(),_L=new THREE.Matrix4(),_R=new THREE.Matrix4(),CAMP=new THREE.Vector3();
function camUpdate(){frameM(me.z,_F);var bob=reduce?0:Math.sin(bobT*7.2)*.022*clamp(Math.hypot(vel.f,vel.s)/2,0,1);
 _L.makeTranslation(me.x,EYE+bob,me.z).multiply(_R.makeRotationY(me.yaw)).multiply(_R.makeRotationX(me.pitch));
 C3.matrix.copy(_F).multiply(_L);C3.matrixWorldNeedsUpdate=true;C3.updateMatrixWorld(true);MOTE.matrix.copy(_F);MOTE.matrixWorldNeedsUpdate=true;MOTE.material.uniforms.uO.value.set(me.x,0,me.z);CAMP.setFromMatrixPosition(C3.matrixWorld);SKY.position.copy(CAMP);SKY.updateMatrixWorld(true)}

/* ---------- which rooms are drawn, and each room's air ---------- */
/* mote = the colour of the specks of light in the air, and how many show (0 = none) */
var AIR={court:{fog:[.2,.06,.19],d:.0045,tint:[.012,.012,.03],k:.1,mote:[1,.75,.95,1]},twist:{fog:[.02,.012,.05],d:.024,tint:[.01,.008,.02],k:.2,mote:[.6,.9,1,.7]},cloud:{fog:[.55,.74,.95],d:.007,tint:[.03,.1,.24],k:.035,mote:[1,1,1,0]},
 doors:{fog:[.05,.13,.09],d:.03,tint:[.01,.03,.02],k:.22,mote:[1,.9,.6,.5]},stars:{fog:[.012,.008,.04],d:.016,tint:[.008,.006,.02],k:.1,mote:[.8,.6,1,1]},stairs:{fog:[.03,.06,.3],d:.012,tint:[.01,.015,.06],k:.14,mote:[1,.8,.7,.45]},
 ripple:{fog:[.86,.82,.88],d:.01,tint:[.5,.46,.5],k:.17,mote:[1,1,1,0]}};AIR.balcony=AIR.court;
var curSec=-1,curTwin=null;
function showRooms(force){var S=secAt(me.z);if(S.i===curSec&&curTwin===Q.twin&&!force)return;curSec=S.i;curTwin=Q.twin;G.uSolid.value=Q.twin?0:1;
 SECM.forEach(function(L,i){var on=Math.abs(i-S.i)<=1;if(L)L.forEach(function(x){x.visible=on&&(Q.twin||!x.userData.twin)})});
 HANGS.forEach(function(h){if(h.T&&Math.abs(h.sec-S.i)<=1)h.T.load()});   // the paintings of this room and its neighbours
 SKY.visible=true;var lab=$('where');if(lab)lab.textContent=S.name}
function airUpdate(){var S=secAt(me.z),N=SECS[S.i+1],a=AIR[S.kind],t=0,b=a;
 if(N){t=sm(S.z1+3,S.z1-TH-3,me.z);b=AIR[N.kind]}var P=SECS[S.i-1];if(P&&me.z>S.z0-3){b=AIR[P.kind];t=1-sm(S.z0+TH+3,S.z0-3,me.z)}
 G.uFog.value.set(mix(a.fog[0],b.fog[0],t),mix(a.fog[1],b.fog[1],t),mix(a.fog[2],b.fog[2],t));G.uFogD.value=mix(a.d,b.d,t);
 G.uTint.value.set(mix(a.tint[0],b.tint[0],t),mix(a.tint[1],b.tint[1],t),mix(a.tint[2],b.tint[2],t));G.uTwinK.value=mix(a.k,b.k,t);
 var mu=MOTE.material.uniforms;mu.uCol.value.set(mix(a.mote[0],b.mote[0],t),mix(a.mote[1],b.mote[1],t),mix(a.mote[2],b.mote[2],t));mu.uK.value=reduce?0:mix(a.mote[3],b.mote[3],t);MOTE.visible=mu.uK.value>.01}

/* ---------- pointing: which painting (or its plaque) is under the pointer ---------- */
var _o=new THREE.Vector3(),_d=new THREE.Vector3(),_p=new THREE.Vector3();
function rayAt(cx,cy){var r=canvas.getBoundingClientRect();_d.set((cx-r.left)/r.width*2-1,1-(cy-r.top)/r.height*2,.5).unproject(C3);_o.copy(CAMP);_d.sub(_o).normalize()}
function pickAt(cx,cy){rayAt(cx,cy);var best=null,bt=18;
 HANGS.forEach(function(h){if(h.soon||Math.abs(h.sec-curSec)>1||!h.c)return;var dn=_d.dot(h.n);if(dn>-1e-3)return;var t=_p.copy(h.c).sub(_o).dot(h.n)/dn;if(t<=0||t>=bt)return;
  _p.copy(_d).multiplyScalar(t).add(_o).sub(h.c);if(Math.abs(_p.dot(h.ax))<=h.hw&&Math.abs(_p.dot(h.ay))<=h.hh){bt=t;best=h;return}
  if(h.pl){_p.copy(_d).multiplyScalar(t).add(_o).sub(h.pl.c);if(Math.abs(_p.dot(h.ax))<=h.pl.hw&&Math.abs(_p.dot(h.ay))<=h.pl.hh){bt=t;best=h}}});
 return best}
/* the spot on the floor under the pointer, worked out on the ribbon (close enough for a few steps, even where the hall bends) */
function floorAt(cx,cy){var r=canvas.getBoundingClientRect(),nx=(cx-r.left)/r.width*2-1,ny=1-(cy-r.top)/r.height*2,th=Math.tan(C3.fov*Math.PI/360),v=new THREE.Vector3(nx*th*C3.aspect,ny*th,-1).normalize();
 v.applyAxisAngle(new THREE.Vector3(1,0,0),me.pitch).applyAxisAngle(new THREE.Vector3(0,1,0),me.yaw);if(v.y>-.06)return null;var t=Math.min(13,EYE/-v.y);return{x:me.x+v.x*t,z:me.z+v.z*t}}
/* the painting you are standing at: near its viewing spot and facing it */
function hereHang(){var best=null,bd=1e9;HANGS.forEach(function(h){if(h.soon||h.sec!==curSec)return;var st=STOPS[h.stop],d=Math.hypot(st.x-me.x,st.z-me.z);
  var face=Math.cos(nearAng(me.yaw,st.yaw)-st.yaw);if(d<2.3&&face>.55&&d<bd){bd=d;best=h}});return best}
function hereArt(){var h=hereHang();return h&&!document.body.classList.contains('gIntro')?h.k:null}
function stopNear(){var bi=0,bd=1e9;STOPS.forEach(function(s,i){var d=Math.hypot(s.x-me.x,s.z-me.z);if(d<bd){bd=d;bi=i}});return{i:bi,d:bd}}
/* the stop a press of next (dir 1) or previous (dir -1) leads to: the next one along the walk from where you stand */
var tgtStop=null;
function planStep(dir){var h=hereHang(),i;if(glide&&tgtStop!=null)i=tgtStop+dir;else if(h)i=h.stop+dir;
 else{i=-1;var bz=dir>0?-1e9:1e9;STOPS.forEach(function(s,j){if(dir>0?(s.z<me.z-.6&&s.z>bz):(s.z>me.z+.6&&s.z<bz)){bz=s.z;i=j}});if(i<0)return null}
 return i<0||i>=STOPS.length?null:i}
function goStop(i,o){if(i==null||!STOPS[i])return;tgtStop=i;var s=STOPS[i];goTo(s,{then:function(){tgtStop=null;if(o&&o.then)o.then()},speed:o&&o.speed})}
function step(dir){if(window.__G)window.__G.stopTour();stopAuto();var i=planStep(dir);if(i!=null)goStop(i)}

/* ---------- hands on: mouse, touch, keys, wheel ---------- */
var drag=null;
function touched(){lastIn=performance.now();dirty=Math.max(dirty,2)}
function userTook(){if(window.__G)window.__G.stopTour();stopAuto();if(glide)stopGlide();tgtStop=null;turnBack=null}
canvas.style.touchAction='none';
canvas.addEventListener('pointerdown',function(e){if(e.button>0||!started)return;touched();try{canvas.setPointerCapture(e.pointerId)}catch(_){}
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:performance.now(),moved:false,touch:e.pointerType!=='mouse'}});
canvas.addEventListener('pointermove',function(e){touched();
 if(!drag||e.pointerId!==drag.id){if(e.pointerType==='mouse'&&started){var q=pickAt(e.clientX,e.clientY);canvas.style.cursor=q?'pointer':'grab';var tip=$('tip');if(q){tip.innerHTML='<i>'+esc(ART[q.k].t)+'</i> · '+esc(ART[q.k].p);tip.style.left=(e.clientX+16)+'px';tip.style.top=(e.clientY+16)+'px';tip.style.opacity=1}else tip.style.opacity=0}return}
 var dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;
 if(showLocked())return;
 if(!drag.moved&&Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0)>7){drag.moved=true;showEnd(true);userTook();canvas.style.cursor='grabbing'}
 if(drag.moved){var k=(C3.fov*Math.PI/180)/Math.max(1,innerHeight)*1.15;me.yaw+=dx*k;me.pitch=clamp(me.pitch+dy*k,-1.05,1.05)}});
function pointerEnd(e){if(!drag||e.pointerId!==drag.id)return;var d=drag;drag=null;canvas.style.cursor='grab';
 if(d.moved||e.type==='pointercancel'||performance.now()-d.t>600||showLocked())return;
 $('tip').style.opacity=0;var ey=eyeAt(e.clientX,e.clientY);if(ey&&!ey.found){eyeFound(ey);return}var q=pickAt(e.clientX,e.clientY);
 if(q){userTook();var st=STOPS[q.stop],at=Math.hypot(st.x-me.x,st.z-me.z)<1.3&&Math.cos(me.yaw-st.yaw)>.8;if(at)openArt(q.k);else goStop(q.stop);return}
 var f=floorAt(e.clientX,e.clientY);if(f){userTook();var l=limAt(clamp(f.z,ZMIN,ZMAX));goTo({x:clamp(f.x,-l,l),z:clamp(f.z,ZMIN,ZMAX)},{speed:5.6})}}
canvas.addEventListener('pointerup',pointerEnd);canvas.addEventListener('pointercancel',pointerEnd);
/* the wheel does not walk; a trackpad pinch at a painting still opens the close-up viewer */
canvas.addEventListener('wheel',function(e){if(!started)return;e.preventDefault();touched();
 if(e.ctrlKey){var k=hereArt();if(k!=null&&e.deltaY<0&&!zv.open)openZoom(k)}},{passive:false});
function typing(e){var t=e.target;return t&&(/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)||t.isContentEditable)}
var WALKKEYS={KeyW:1,KeyA:1,KeyS:1,KeyD:1,ArrowUp:1,ArrowDown:1,ArrowLeft:1,ArrowRight:1};
/* a walking key that is really down: one held since before a showcase began does not count until it is pressed afresh */
function K(c){return keys[c]&&!(show&&show.held[c])?1:0}
/* the painting nearest to where you stand in this room (for E) */
function nearHang(){var best=null,bd=14;HANGS.forEach(function(h){if(h.soon||h.sec!==curSec)return;var st=STOPS[h.stop],d=Math.hypot(st.x-me.x,st.z-me.z);if(d<bd){bd=d;best=h}});return best}
function inspect(){var h=hereHang();if(h&&!document.body.classList.contains('gIntro')){openArt(h.k);return}var n=nearHang();if(n){userTook();goStop(n.stop)}}
addEventListener('keydown',function(e){if(!started||covered()||typing(e)||e.metaKey||e.ctrlKey||e.altKey)return;touched();
 if(e.code==='ShiftLeft'||e.code==='ShiftRight'){keys[e.code]=1;return}
 if(WALKKEYS[e.code]){e.preventDefault();if(!keys[e.code]){keys[e.code]=1;if(!showLocked()){userTook();showEnd()}}return}   // (pressed while a showcase has the camera: it lets go as soon as it can)
 if(e.target!==document.body&&e.target!==canvas&&e.target!==document.documentElement)return;   // a focused button keeps its own keys
 if(e.key==='n'||e.key==='N'||e.key==='PageDown'||e.key===']'){e.preventDefault();step(1)}
 else if(e.key==='p'||e.key==='P'||e.key==='PageUp'||e.key==='['){e.preventDefault();step(-1)}
 else if(e.key==='m'||e.key==='M'){e.preventDefault();openMap()}
 else if(e.key==='e'||e.key==='E'){e.preventDefault();inspect()}
 else if(e.key==='z'||e.key==='Z'){var kz=hereArt();if(kz!=null){e.preventDefault();openZoom(kz,null)}}
 else if(e.key==='t'||e.key==='T'){if(window.__G){e.preventDefault();window.__G.talk()}}
 else if(e.key==='Escape'){if(show&&!showLocked())showEnd();else if(document.body.classList.contains('enqOn'))$('enqX').click()}
 else if(e.key==='Enter'||e.key===' '){if(window.__G&&window.__G.next()){e.preventDefault();return}var k=hereArt();if(k!=null){e.preventDefault();openArt(k)}}});
addEventListener('keyup',function(e){delete keys[e.code];if(show)delete show.held[e.code]});addEventListener('blur',function(){keys={};if(show)show.held={}});

/* ---------- walk for me: the gallery walks you from painting to painting, pausing at each ---------- */
var auto=null;
function autoBtn(){var b=$('wfm');if(b){b.setAttribute('aria-pressed',auto?'true':'false');b.querySelector('.tx').textContent=auto?'Stop the walk':'Walk for me'}}
function stopAuto(){if(!auto)return;clearTimeout(auto.t);auto=null;autoBtn()}
function startAuto(){if(window.__G)window.__G.stopTour();stopAuto();auto={t:0};autoBtn();
 (function next(){if(!auto)return;var i=planStep(1);if(i==null){stopAuto();return}var s=STOPS[i];
  goStop(i,{speed:3.3,then:function(){if(!auto)return;auto.t=setTimeout(next,s.art!=null?(reduce?7000:4800):s.end?0:1100);if(s.end)stopAuto()}})})()}

/* ---------- each frame ---------- */
var lastT=0,ema=16,slowN=0,frameN=0;
function update(dt){
 if(!started&&!reduce){me.yaw=Math.sin(NOWS*.13)*.07;me.pitch=.04+Math.sin(NOWS*.1)*.015}   // before Begin: the view breathes a little
 if(fadeTo){var ft=(NOWS-fadeTo.t0)/.22;if(!fadeTo.done){FADE=clamp(1-ft,0,1);if(ft>=1){var b=fadeTo.b;me.x=b.x;me.z=b.z;me.yaw=b.yaw||0;me.pitch=b.pitch||0;glide=null;vel.f=vel.s=0;fadeTo.done=true;fadeTo.t0=NOWS}}
  else{FADE=clamp(ft,0,1);if(ft>=1){var th=fadeTo.then;fadeTo=null;FADE=1;if(th)th()}}dirty=3}
 if(glide){glideStep();dirty=Math.max(dirty,2)}
 else{var jo=joy.on&&!(show&&show.joyHeld),f=(K('KeyW')||K('ArrowUp'))-(K('KeyS')||K('ArrowDown')),s=0,tu=(K('ArrowLeft')||K('KeyA'))-(K('ArrowRight')||K('KeyD'))-(jo?joy.x:0),sp=keys.ShiftLeft||keys.ShiftRight?6.4:3.5;
  var tf=f*sp-(jo?joy.y*5.4:0),ts=s*sp*.8;   // the joystick: up = forward (the further, the faster), sideways = turn
  if(tu){me.yaw+=tu*2.2*dt;dirty=Math.max(dirty,2)}
  var kk=1-Math.exp(-dt*(tf||ts?8:6));if(tf||ts){vel.f+=(tf-vel.f)*kk;vel.s+=(ts-vel.s)*kk}else{vel.f*=1-kk;vel.s*=1-kk}
  if(Math.abs(vel.f)>.02||Math.abs(vel.s)>.02){var sy=Math.sin(me.yaw),cy=Math.cos(me.yaw);tryMove((-sy*vel.f+cy*vel.s)*dt,(-cy*vel.f-sy*vel.s)*dt);bobT+=dt*clamp(Math.hypot(vel.f,vel.s)/2.8,.7,1.5);dirty=Math.max(dirty,2)}else{vel.f=vel.s=0}}
 showTick(dt);
 if(started)for(var i=0;i<EYES.length;i++){var E=EYES[i];if(!E.found&&E.y<2.3&&E.sec===curSec&&Math.hypot(E.x-me.x,E.z-me.z)<1.2)eyeFound(E)}   // walking right up to an eye at eye level finds it too
 showRooms();airUpdate();camUpdate()}
function frame(time){requestAnimationFrame(frame);
 if(covered()){lastT=0;return}
 var idle=time-lastIn,gap=idle>90000?(mobile?250:120):idle>20000?(mobile?66:33):0;   // nobody about for a while: draw less often (kinder to batteries)
 if(!dirty&&(reduce||(gap&&time-lastT<gap)))return;
 var dt=lastT?Math.min(.1,(time-lastT)/1000):.016;NOWS=time/1000;if(!reduce)G.uTime.value=NOWS;
 if(lastT){var ms=time-lastT;if(ms<400&&!gap){ema=ema*.9+ms*.1;if(++frameN>40&&ema>30){if(++slowN>20&&!window.__fixedQuality){slowN=0;frameN=0;if(degrade())ema=18}}else if(ema<=30)slowN=0}}
 lastT=time;update(dt);
 R3.setRenderTarget(RT);R3.clear();R3.render(S3,C3);finish();if(dirty>0)dirty--;
 if(HUD)HUD()}

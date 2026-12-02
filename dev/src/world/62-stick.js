/* ---------- the joystick: a round pad in the corner, on phones and tablets only ----------
   Drag its knob up to walk forward (the further, the faster), down to step back, and sideways to turn. joy.x and joy.y run
   from -1 to 1 and are read by update() in 60-walk.js. Computers do not show it (Pam's choice, December 2026): they have the
   keys and the mouse. STICK = this device's main pointer is a finger; the page's styles show the pad on the same rule
   ('pointer:coarse'). It is an extra for fingers: the buttons and the Map all still work without it, so it is hidden from
   screen readers. */
var joy={x:0,y:0,on:false},joyEl=$('joy'),STICK=!!(window.matchMedia&&matchMedia('(pointer:coarse)').matches);
(function(){if(!joyEl||!STICK)return;var knob=$('joyKnob'),id=null;
 function at(e){var r=joyEl.getBoundingClientRect(),R=r.width*.33,dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),d=Math.hypot(dx,dy)||1,k=Math.min(1,R/d);dx*=k;dy*=k;
  knob.style.transform='translate('+dx.toFixed(1)+'px,'+dy.toFixed(1)+'px)';
  var nx=dx/R,ny=dy/R,m=Math.hypot(nx,ny),dead=.16;
  if(m<dead){joy.x=joy.y=0}else{var g=Math.pow((m-dead)/(1-dead),1.3)/m;joy.x=nx*g;joy.y=ny*g}}   // a small dead spot in the middle, then gently at first
 function end(e){if(id==null||(e&&e.pointerId!==id))return;id=null;joy.on=false;joy.x=joy.y=0;joyEl.classList.remove('on');knob.style.transform='';if(show)show.joyHeld=false}
 joyEl.addEventListener('pointerdown',function(e){if(e.button>0||!started)return;e.preventDefault();id=e.pointerId;try{joyEl.setPointerCapture(id)}catch(_){}
  joyEl.classList.add('on');if(!showLocked()){userTook();showEnd()}joy.on=true;at(e);touched()});
 joyEl.addEventListener('pointermove',function(e){if(e.pointerId!==id)return;at(e);touched()});
 joyEl.addEventListener('pointerup',end);joyEl.addEventListener('pointercancel',end);joyEl.addEventListener('lostpointercapture',end);
 joyEl.addEventListener('contextmenu',function(e){e.preventDefault()});addEventListener('blur',function(){end(null)})})();

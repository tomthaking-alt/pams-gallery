/* ---------- start-up: plan the rooms, build them, hang the paintings, open the doors ---------- */
planWorld();buildWorld();meshWorld();planStops();hangAll();statuesAll();planEyes();
ZMAX=SECS[0].z0+2.2;ZMIN=SECS[SECS.length-1].z1+.75;me.x=0;me.z=SECS[0].z0-1.5;me.yaw=0;me.pitch=.04;
canvas.addEventListener('webglcontextlost',function(e){e.preventDefault();try{sessionStorage.setItem('pgLite','1')}catch(_){}var L=$('lost');if(L&&L.hidden){L.hidden=false;var b=$('lostGo');if(b)b.focus()}},false);
resize();addEventListener('resize',function(){mobile=Math.min(innerWidth,innerHeight)<700||/Android|iPhone|iPad|iPod/i.test(navigator.userAgent);resize();planStops();hudKey=''});
document.addEventListener('visibilitychange',function(){lastT=0;dirty=3});
var fontReady=document.fonts&&document.fonts.load?Promise.race([Promise.all([document.fonts.load('italic 500 118px "Cormorant Garamond"'),document.fonts.load('italic 600 72px "Cormorant Garamond"'),document.fonts.load('500 30px Jost'),document.fonts.load('600 44px Jost')]),new Promise(function(r){setTimeout(r,2500)})]).catch(function(){}):Promise.resolve();
fontReady.then(function(){labelAll()});
window.__world={me:me,Q:Q,scene:S3,twist:function(){var m=0;for(var i=0;i<PN;i++)m=Math.max(m,PT[i]);return m},SECS:SECS,HANGS:HANGS,STOPS:STOPS,EYES:EYES,state:function(){var h=hereHang();return{sec:curSec,kind:SECS[curSec]&&SECS[curSec].kind,x:+me.x.toFixed(2),z:+me.z.toFixed(2),yaw:+me.yaw.toFixed(2),at:h?h.k:null,gliding:!!glide,auto:!!auto,started:started,eyes:eyesFound,level:Q.level,show:show?(show.auto?'auto':'at'):null,fov:+C3.fov.toFixed(2),cine:document.documentElement.classList.contains('cine')}},joy:joy,
 go:function(i){begin(true);jumpTo(STOPS[i])},set:function(o){for(var k in o)me[k]=o[k];glide=null;dirty=3},begin:begin,step:step,draw:function(){lastT=0;dirty=3;update(.016);R3.setRenderTarget(RT);R3.clear();R3.render(S3,C3);finish()},info:function(){R3.info.autoReset=false;R3.info.reset();update(.016);R3.setRenderTarget(RT);R3.clear();R3.render(S3,C3);var o={calls:R3.info.render.calls,tris:R3.info.render.triangles,geoms:R3.info.memory.geometries,tex:R3.info.memory.textures,progs:R3.info.programs.length};R3.info.autoReset=true;finish();return o}};
try{S3.traverse(function(o){o.visible=true});R3.compile(S3,C3)}catch(e){}   // every material made ready now, so walking into a new room never stutters
showRooms(true);airUpdate();camUpdate();R3.setRenderTarget(RT);R3.clear();R3.render(S3,C3);finish();
openDoors(function(){lastIn=performance.now();if(/^#art-/.test(location.hash))begin(true);else{document.documentElement.classList.add('ready');try{$('begin').focus({preventScroll:true})}catch(e){}}});
requestAnimationFrame(frame);

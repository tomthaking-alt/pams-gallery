/* ====================================================================================================================
   THE SURREAL WORLD (December 2026)
   A walk-around world, like pamsaviary.com: a courtyard on a mirror lake, a hall that twists like a corkscrew, a room
   made of sky, a winding hall of doors, a starlit nave, and a balcony. Paintings hang as bare canvases (no frames).

   How it is built. The whole world is first laid out along one straight line ("the ribbon": x = sideways, y = up,
   z = along the walk, getting smaller as you go forward). Then every point is bent and twisted on to the real path
   (warp(), in 20-path.js), which is how a hall can snake or turn like a corkscrew while the code that builds it stays
   simple. Floors are a dark, slightly see-through gloss, and under each floor hangs an upside-down copy of the room
   ("the twin"): that is the faint mirror in the floor. Light is worked out once, when the room is built (bake()).

   Files (joined in this order by dev/build/mkworld.py, inside boot3D() in dev/src/House of Pam.html):
     00-core.js   maths, triangles, shapes          30-plan.js    which painting hangs where
     10-frames.js Pam's vintage frames (wall view)  40-build.js   the rooms themselves
     20-path.js   the path, bending and twisting    50-render.js  drawing: materials, glow, the sky, hanging
     60-walk.js   walking, looking, keys            62-stick.js   the joystick
     64-show.js   the showcase (cut-scene)          66-voice.js   King George's voice; the microphone
     70-ui.js     price bar, King George, map, eyes 90-start.js   start-up
   ==================================================================================================================== */
var THREE=window.THREE;if(!THREE){fallback();return}
var canvas=$('gl'),reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
var mobile=Math.min(innerWidth,innerHeight)<700||/Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
var LITE=false;try{LITE=sessionStorage.getItem('pgLite')==='1'}catch(e){}if(navigator.deviceMemory&&navigator.deviceMemory<=2)LITE=true;
function clamp(v,a,b){return v<a?a:v>b?b:v}
function mix(a,b,t){return a+(b-a)*t}
function sm(e0,e1,x){var t=clamp((x-e0)/(e1-e0),0,1);return t*t*(3-2*t)}
function ease(t){t=clamp(t,0,1);return t*t*t*(t*(6*t-15)+10)}

/* ---------- vectors and matrices (as in the old gallery, so the frame code below runs unchanged) ---------- */
var v3={add:function(a,b){return[a[0]+b[0],a[1]+b[1],a[2]+b[2]]},sub:function(a,b){return[a[0]-b[0],a[1]-b[1],a[2]-b[2]]},sc:function(a,s){return[a[0]*s,a[1]*s,a[2]*s]},dot:function(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]},cross:function(a,b){return[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]},norm:function(a){var l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]}};
var M4={
 mul:function(a,b){var o=new Float32Array(16);for(var c=0;c<4;c++)for(var r=0;r<4;r++){var s=0;for(var k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s}return o},
 persp:function(fy,as,n,f){var t=1/Math.tan(fy/2),o=new Float32Array(16);o[0]=t/as;o[5]=t;o[10]=(f+n)/(n-f);o[11]=-1;o[14]=2*f*n/(n-f);return o},
 ortho:function(l,r,b,t,n,f){var o=new Float32Array(16);o[0]=2/(r-l);o[5]=2/(t-b);o[10]=-2/(f-n);o[12]=-(r+l)/(r-l);o[13]=-(t+b)/(t-b);o[14]=-(f+n)/(f-n);o[15]=1;return o},
 look:function(e,c,up){var z=v3.norm(v3.sub(e,c)),x=v3.norm(v3.cross(up,z)),y=v3.cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-v3.dot(x,e),-v3.dot(y,e),-v3.dot(z,e),1])},
 scale:function(x,y,z){return new Float32Array([x,0,0,0,0,y,0,0,0,0,z,0,0,0,0,1])}
};
var IDM=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
function mT(x,y,z){var m=new Float32Array(IDM);m[12]=x;m[13]=y;m[14]=z;return m}
function mS(k){var m=new Float32Array(IDM);m[0]=m[5]=m[10]=k;return m}
function mRx(a){var c=Math.cos(a),s=Math.sin(a);return new Float32Array([1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1])}
function mRy(a){var c=Math.cos(a),s=Math.sin(a);return new Float32Array([c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1])}
function mRz(a){var c=Math.cos(a),s=Math.sin(a);return new Float32Array([c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1])}
function mm(){var r=arguments[0];for(var i=1;i<arguments.length;i++)r=M4.mul(r,arguments[i]);return r}
function mSx(sx,sy,sz){var m=new Float32Array(IDM);m[0]=sx;m[5]=sy;m[10]=sz;return m}

/* ---------- materials & geometry batching ---------- */
var MATS=[];
function mat(o){o.col=o.col?(typeof o.col==='string'?lin(o.col):o.col):[1,1,1];o.rough=o.rough==null?.8:o.rough;o.metal=o.metal||0;o.bump=o.bump||0;o.refl=o.refl||0;o.emis=o.emis||[0,0,0];o.uvs=o.uvs||[1,1];o.alpha=o.alpha==null?1:o.alpha;o.v=[];MATS.push(o);return o}
function push(m,p,n,u){m.v.push(p[0],p[1],p[2],n[0],n[1],n[2],u[0],u[1])}
function wuv(m,p,n){var ax=Math.abs(n[0]),ay=Math.abs(n[1]),az=Math.abs(n[2]),s=m.uvs;
 if(ax>=ay&&ax>=az)return[p[2]/s[0],p[1]/s[1]];if(ay>=az)return[p[0]/s[0],p[2]/s[1]];return[p[0]/s[0],p[1]/s[1]]}
function tri(m,a,b,c){[a,b,c].forEach(function(q){push(m,q.p,q.n,m.unit?q.u:wuv(m,q.p,q.n))})}
function B(o,ry){var c=Math.cos(ry||0),s=Math.sin(ry||0);return{o:o,x:[c,0,-s],y:[0,1,0],z:[s,0,c]}}
function bx(b,l){return[b.o[0]+b.x[0]*l[0]+b.y[0]*l[1]+b.z[0]*l[2],b.o[1]+b.x[1]*l[0]+b.y[1]*l[1]+b.z[1]*l[2],b.o[2]+b.x[2]*l[0]+b.y[2]*l[1]+b.z[2]*l[2]]}
function bn(b,l){return v3.norm([b.x[0]*l[0]+b.y[0]*l[1]+b.z[0]*l[2],b.x[1]*l[0]+b.y[1]*l[1]+b.z[1]*l[2],b.x[2]*l[0]+b.y[2]*l[1]+b.z[2]*l[2]])}
function quadL(m,b,c,ax,ay,hw,hh,n){
 var P=function(sx,sy){return{p:bx(b,v3.add(c,v3.add(v3.sc(ax,sx*hw),v3.sc(ay,sy*hh)))),n:bn(b,n),u:[(sx+1)/2,(1-sy)/2]}};
 var A=P(-1,-1),Bq=P(1,-1),C=P(1,1),D=P(-1,1);tri(m,A,Bq,C);tri(m,A,C,D)}
function box(m,b,c,s,skip){
 var h=v3.sc(s,.5),F=[[[1,0,0],[0,0,-1],[0,1,0],h[0],h[2],h[1]],[[-1,0,0],[0,0,1],[0,1,0],h[0],h[2],h[1]],[[0,1,0],[1,0,0],[0,0,-1],h[1],h[0],h[2]],[[0,-1,0],[1,0,0],[0,0,1],h[1],h[0],h[2]],[[0,0,1],[1,0,0],[0,1,0],h[2],h[0],h[1]],[[0,0,-1],[-1,0,0],[0,1,0],h[2],h[0],h[1]]];
 F.forEach(function(f,i){if(skip&&skip.indexOf(i)>=0)return;quadL(m,b,v3.add(c,v3.sc(f[0],f[3])),f[1],f[2],f[4],f[5],f[0])})}
function rbox(m,b,c,s,r){
 var h=v3.sc(s,.5),r0=Math.min(r,h[0],h[1],h[2]);
 function coords(hh){var a=[-hh,-hh+r0*.08,-hh+r0*.3,-hh+r0*.65,-(hh-r0),hh-r0,hh-r0*.65,hh-r0*.3,hh-r0*.08,hh];return a.filter(function(v,i){return i===0||v>a[i-1]+1e-6})}
 [[0,1,2,1],[0,1,2,-1],[1,0,2,1],[1,0,2,-1],[2,0,1,1],[2,0,1,-1]].forEach(function(f){var a=f[0],u=f[1],v=f[2],sg=f[3],cu=coords(h[u]),cv=coords(h[v]),g=[];
  for(var i=0;i<cu.length;i++){g[i]=[];for(var j=0;j<cv.length;j++){var p=[0,0,0];p[a]=sg*h[a];p[u]=cu[i];p[v]=cv[j];
   var q=[0,0,0];for(var k=0;k<3;k++){var inn=h[k]-r0;q[k]=Math.max(-inn,Math.min(inn,p[k]))}var d=v3.norm(v3.sub(p,q)),pp=v3.add(q,v3.sc(d,r0));
   g[i][j]={p:bx(b,v3.add(c,pp)),n:bn(b,d),u:[i/(cu.length-1),j/(cv.length-1)]}}}
  for(i=0;i<cu.length-1;i++)for(var j=0;j<cv.length-1;j++){var A=g[i][j],Bq=g[i+1][j],C=g[i+1][j+1],D=g[i][j+1];tri(m,A,Bq,C);tri(m,A,C,D)}})}
function lathe(m,b,c,prof,seg){
 var rows=prof.map(function(pr,i){var a=prof[Math.max(0,i-1)],z=prof[Math.min(prof.length-1,i+1)],dr=z[0]-a[0],dy=z[1]-a[1],l=Math.hypot(dr,dy)||1;return{r:pr[0],y:pr[1],nr:dy/l,ny:-dr/l}});
 for(var i=0;i<rows.length-1;i++)for(var k=0;k<seg;k++){var t0=k/seg*Math.PI*2,t1=(k+1)/seg*Math.PI*2;
  var P=function(R,t){return{p:bx(b,v3.add(c,[Math.cos(t)*R.r,R.y,Math.sin(t)*R.r])),n:bn(b,[Math.cos(t)*R.nr,R.ny,Math.sin(t)*R.nr]),u:[t/6.283,R.y]}};
  var A=P(rows[i],t0),Bq=P(rows[i],t1),C=P(rows[i+1],t1),D=P(rows[i+1],t0);tri(m,A,Bq,C);tri(m,A,C,D)}}
function cyl(m,b,c,r,h,seg,caps){lathe(m,b,c,caps?[[0,0],[r*.999,0],[r,0.0005],[r,h-.0005],[r*.999,h],[0,h]]:[[r,0],[r,h]],seg||24)}
function ell(m,b,c,s,seg){
 seg=seg||24;for(var i=0;i<seg;i++)for(var k=0;k<seg*2;k++){
  var P=function(I,K){var th=I/seg*Math.PI,ph=K/(seg*2)*Math.PI*2,u=[Math.sin(th)*Math.cos(ph),Math.cos(th),Math.sin(th)*Math.sin(ph)];return{p:bx(b,v3.add(c,[u[0]*s[0],u[1]*s[1],u[2]*s[2]])),n:bn(b,v3.norm([u[0]/s[0],u[1]/s[1],u[2]/s[2]])),u:[K/(seg*2),I/seg]}};
  var A=P(i,k),Bq=P(i,k+1),C=P(i+1,k+1),D=P(i+1,k);tri(m,A,C,Bq);tri(m,A,D,C)}}
function torus(m,b,c,R,r,seg){seg=seg||48;for(var i=0;i<seg;i++)for(var k=0;k<16;k++){
 var P=function(I,K){var a=I/seg*Math.PI*2,q=K/16*Math.PI*2,n=[Math.cos(a)*Math.cos(q),Math.sin(q),Math.sin(a)*Math.cos(q)];return{p:bx(b,v3.add(c,[Math.cos(a)*R+n[0]*r,n[1]*r,Math.sin(a)*R+n[2]*r])),n:bn(b,n),u:[I/seg,K/16]}};
 var A=P(i,k),Bq=P(i+1,k),C=P(i+1,k+1),D=P(i,k+1);tri(m,A,Bq,C);tri(m,A,C,D)}}
function aim(o,dir){var y=v3.norm(dir),t=Math.abs(y[1])<.9?[0,1,0]:[1,0,0],x=v3.norm(v3.cross(t,y)),z=v3.cross(x,y);return{o:o,x:x,y:y,z:z}}

function bake(src,M,dst){var v=src.v,a=M[0],b=M[4],c=M[8],d=M[1],e=M[5],f=M[9],g=M[2],h=M[6],k=M[10],   // normals use the inverse-transpose of the 3x3
  A=e*k-f*h,Bq=f*g-d*k,C=d*h-e*g,Nm=[A,Bq,C,c*h-b*k,a*k-c*g,b*g-a*h,b*f-c*e,c*d-a*f,a*e-b*d];
 for(var i=0;i<v.length;i+=8){var x=v[i],y=v[i+1],z=v[i+2],nx=v[i+3],ny=v[i+4],nz=v[i+5];
 var p=[M[0]*x+M[4]*y+M[8]*z+M[12],M[1]*x+M[5]*y+M[9]*z+M[13],M[2]*x+M[6]*y+M[10]*z+M[14]],n=v3.norm([Nm[0]*nx+Nm[1]*ny+Nm[2]*nz,Nm[3]*nx+Nm[4]*ny+Nm[5]*nz,Nm[6]*nx+Nm[7]*ny+Nm[8]*nz]);
 push(dst,p,n,dst.unit?[v[i+6],v[i+7]]:wuv(dst,p,n))}}
var B0=B([0,0,0]);

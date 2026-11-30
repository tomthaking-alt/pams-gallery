/* ---------- the path: the ribbon is bent (heading) and twisted (twist) on to the real world ----------
   Along the walk, s = how far you have come in metres (s = -z on the ribbon). headAt(s) is the compass direction of the path
   (0 = straight on, positive = bending right) and twistAt(s) is how far the hall has turned about its own middle line, like a
   corkscrew. Both are set per section in 30-plan.js. The tables below hold the path every 5 cm. */
var EYE=1.62,YC=2.0;          // eye height; the height of the line a twisting hall turns about (half its height)
var PDS=.05,PS0=-340,PN=0,PX=null,PZ=null,PH=null,PT=null,PLEN=0;
var HEADS=[],TWISTS=[];       // pieces: {s0,s1,f(u)} with u from 0 to 1 along the piece
function pieceAt(L,s){for(var i=0;i<L.length;i++){var q=L[i];if(s>=q.s0&&s<=q.s1)return q.f((s-q.s0)/(q.s1-q.s0))}return null}
function headAt(s){var v=pieceAt(HEADS,s);return v==null?0:v}
function twistAt(s){var v=pieceAt(TWISTS,s);if(v!=null)return v;var t=0;TWISTS.forEach(function(q){if(s>q.s1)t=q.f(1)});return t}   // after a twisting hall the world stays turned by whole turns (which look the same as none)
function buildPath(len){PLEN=len;PN=Math.ceil((len+680)/PDS)+2;PX=new Float32Array(PN);PZ=new Float32Array(PN);PH=new Float32Array(PN);PT=new Float32Array(PN);
 var i0=Math.round(-PS0/PDS),x=0,z=0,i;
 for(i=i0;i<PN;i++){var s=PS0+i*PDS,h=reduce?0:headAt(s);PH[i]=h;PT[i]=reduce?0:twistAt(s);PX[i]=x;PZ[i]=z;x+=Math.sin(h)*PDS;z-=Math.cos(h)*PDS}
 for(i=i0-1;i>=0;i--){PH[i]=0;PT[i]=0;PX[i]=0;PZ[i]=-(PS0+i*PDS)}}   // before the start the path runs straight back
/* a point of the ribbon -> the world. o = where to write in the array out */
function warp(x,y,z,out,o){var f=(-z-PS0)/PDS;f=f<0?0:f>PN-1.001?PN-1.001:f;var i=f|0,t=f-i,cx=PX[i]+(PX[i+1]-PX[i])*t,cz=PZ[i]+(PZ[i+1]-PZ[i])*t,h=PH[i]+(PH[i+1]-PH[i])*t,th=PT[i]+(PT[i+1]-PT[i])*t;
 if(h===0&&th===0){out[o]=cx+x;out[o+1]=y;out[o+2]=cz;return}
 var sh=Math.sin(h),ch=Math.cos(h),st=Math.sin(th),ct=Math.cos(th),yy=y-YC;
 out[o]=cx+ch*ct*x-ch*st*yy;out[o+1]=YC+st*x+ct*yy;out[o+2]=cz+sh*ct*x-sh*st*yy}
/* a direction on the ribbon at z -> the world */
function warpDir(nx,ny,nz,z,out,o){var f=(-z-PS0)/PDS;f=f<0?0:f>PN-1.001?PN-1.001:f;var i=f|0,t=f-i,h=PH[i]+(PH[i+1]-PH[i])*t,th=PT[i]+(PT[i+1]-PT[i])*t;
 if(h===0&&th===0){out[o]=nx;out[o+1]=ny;out[o+2]=nz;return}
 var sh=Math.sin(h),ch=Math.cos(h),st=Math.sin(th),ct=Math.cos(th);
 out[o]=ch*ct*nx-ch*st*ny-sh*nz;out[o+1]=st*nx+ct*ny;out[o+2]=sh*ct*nx-sh*st*ny+ch*nz}
/* for things that must stay rigid (a painting, a statue, the camera): the ribbon near z0 as one solid move, as a three.js matrix.
   world = frameM(z0) x ribbon point */
var _w3=[0,0,0],_wa=[0,0,0],_wb=[0,0,0],_wc=[0,0,0];
function frameM(z0,M){M=M||new THREE.Matrix4();warp(0,0,z0,_w3,0);warpDir(1,0,0,z0,_wa,0);warpDir(0,1,0,z0,_wb,0);warpDir(0,0,1,z0,_wc,0);
 // columns: where the ribbon's x, y and z directions point; then the place of the ribbon point (0,0,z0), moved back by z0 along z
 M.set(_wa[0],_wb[0],_wc[0],_w3[0]-_wc[0]*z0, _wa[1],_wb[1],_wc[1],_w3[1]-_wc[1]*z0, _wa[2],_wb[2],_wc[2],_w3[2]-_wc[2]*z0, 0,0,0,1);return M}

/* ---------- triangles: cut finely enough to bend smoothly and to hold soft light ----------
   Any side longer than maxLen is halved, again and again. A side is cut at its middle whichever triangle it belongs to, so
   neighbouring triangles always meet exactly. */
function subdivide(v,maxLen){var out=[],m2=maxLen*maxLen,st=[];
 function d2(a,b){var x=v2[a]-v2[b],y=v2[a+1]-v2[b+1],z=v2[a+2]-v2[b+2];return x*x+y*y+z*z}
 var v2=Array.prototype.slice.call(v),i;   // grows as new corners are added
 function mid(a,b){var o=v2.length;for(var k=0;k<8;k++)v2.push((v2[a+k]+v2[b+k])/2);var l=Math.hypot(v2[o+3],v2[o+4],v2[o+5])||1;v2[o+3]/=l;v2[o+4]/=l;v2[o+5]/=l;return o}
 for(i=0;i<v.length;i+=24)st.push(i,i+8,i+16);
 while(st.length){var c=st.pop(),b=st.pop(),a=st.pop(),ab=d2(a,b),bc=d2(b,c),ca=d2(c,a),mx=Math.max(ab,bc,ca);
  if(mx<=m2){for(var k=0;k<8;k++)out.push(v2[a+k]);for(k=0;k<8;k++)out.push(v2[b+k]);for(k=0;k<8;k++)out.push(v2[c+k]);continue}
  var m;if(mx===ab){m=mid(a,b);st.push(a,m,c,m,b,c)}else if(mx===bc){m=mid(b,c);st.push(a,b,m,a,m,c)}else{m=mid(c,a);st.push(a,b,m,m,b,c)}}
 return out}

/* ---------- light, worked out once per room ----------
   A room's lights: {p:[x,y,z], c:[r,g,b], r: reach in metres}. amb = [sky colour, ground colour]. Each corner of every triangle
   gets the light that reaches it; the picture then shades smoothly between corners. */
function lightAt(L,px,py,pz,nx,ny,nz,out,o){var up=ny*.5+.5,r=L.amb[1][0]+(L.amb[0][0]-L.amb[1][0])*up,g=L.amb[1][1]+(L.amb[0][1]-L.amb[1][1])*up,b=L.amb[1][2]+(L.amb[0][2]-L.amb[1][2])*up,P=L.pts;
 for(var i=0;i<P.length;i++){var q=P[i],dx=q.p[0]-px,dy=q.p[1]-py,dz=q.p[2]-pz,d2=dx*dx+dy*dy+dz*dz;if(d2>q.r2*16)continue;var d=Math.sqrt(d2)||1e-4,nl=(nx*dx+ny*dy+nz*dz)/d;
  var k=Math.max(0,nl*.75+.25)/(1+d2/q.r2);if(q.spot){var cs=-(dx*q.spot[0]+dy*q.spot[1]+dz*q.spot[2])/d;k*=sm(q.spot[3],q.spot[4],cs)}r+=q.c[0]*k;g+=q.c[1]*k;b+=q.c[2]*k}
 out[o]=knee(r);out[o+1]=knee(g);out[o+2]=knee(b)}
function knee(v){return v<.62?v:.62+.4*(1-Math.exp(-(v-.62)/.4))}   // light never quite reaches full white, so pale walls keep their shading and only real lamps glow
function Lset(amb){return{amb:amb,pts:[],add:function(p,c,r,spot){this.pts.push({p:p,c:c,r2:r*r,spot:spot||null});return this}}}

/* one material's triangles, as they lie on the ribbon -> bent world triangles ready to draw, plus their upside-down twin under the
   floor. Returns {pos,nor,uv,lit,dep} (and the same again in .twin). dep = how far under the floor a twin's point is (0 above it). */
function emit(v,L,o){o=o||{};var src=o.big?v:subdivide(v,o.maxLen||.7),n=src.length/8,pos=new Float32Array(n*3),nor=new Float32Array(n*3),uv=new Float32Array(n*2),lit=new Float32Array(n*3),dep=new Float32Array(n),T=null;
 if(o.twin!==false)T={pos:new Float32Array(n*3),nor:new Float32Array(n*3),uv:uv,lit:lit,dep:new Float32Array(n)};
 for(var i=0;i<n;i++){var q=i*8,x=src[q],y=src[q+1],z=src[q+2],nx=src[q+3],ny=src[q+4],nz=src[q+5];
  warp(x,y,z,pos,i*3);warpDir(nx,ny,nz,z,nor,i*3);uv[i*2]=src[q+6];uv[i*2+1]=src[q+7];
  if(o.lit===false){lit[i*3]=lit[i*3+1]=lit[i*3+2]=1}else lightAt(L,x,y,z,nx,ny,nz,lit,i*3);
  if(T){warp(x,-y,z,T.pos,i*3);warpDir(nx,-ny,nz,z,T.nor,i*3);T.dep[i]=Math.max(0,y)}}
 return{pos:pos,nor:nor,uv:uv,lit:lit,dep:dep,twin:T,n:n}}

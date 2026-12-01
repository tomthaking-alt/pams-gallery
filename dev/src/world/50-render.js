/* ---------- drawing ----------
   three.js draws the world into a picture with more brightness than a screen can show, so that lights can glow; then the
   glow is spread a little and the result is put on the screen (finish(), at the end). Paintings are drawn in their true
   colours, untouched by any of it. */
var R3;try{R3=new THREE.WebGLRenderer({canvas:canvas,antialias:false,alpha:false,depth:true,stencil:false,powerPreference:'high-performance'})}catch(e){fallback();return}
if(!R3.capabilities.isWebGL2||!(R3.getContext().getExtension('EXT_color_buffer_float')||R3.getContext().getExtension('EXT_color_buffer_half_float'))){fallback();return}
R3.outputColorSpace=THREE.LinearSRGBColorSpace;R3.toneMapping=THREE.NoToneMapping;R3.autoClear=true;R3.setClearColor(0x000000,1);R3.debug.checkShaderErrors=/[?&]debug/.test(location.search);
var GPU='';try{var dri=R3.getContext().getExtension('WEBGL_debug_renderer_info');GPU=dri?String(R3.getContext().getParameter(dri.UNMASKED_RENDERER_WEBGL)):''}catch(e){}
var LOWGPU=/[?&]q=high/.test(location.search)?false:/[?&]q=low/.test(location.search)||/Intel|Mali-(T\d+|G[1-6]\d\b)|Adreno[^\d]*[3-5]\d\d|PowerVR|SwiftShader|llvmpipe|Software/i.test(GPU)&&!/Iris\(R\) Xe|Arc/i.test(GPU);
/* quality adapts to the device: it starts as high as the device is likely to manage, then steps down if frames are slow */
var Q=LITE?{dpr:1,samples:0,bloom:false,twin:true,level:4}:LOWGPU?{dpr:mobile?1.25:1.2,samples:2,bloom:true,twin:true,level:2}:{dpr:mobile?1.7:Math.min(2,window.devicePixelRatio||1),samples:4,bloom:true,twin:true,level:0};
function degrade(){if(Q.level>=6)return false;Q.level++;
 if(Q.level===1)Q.dpr=Math.max(1,Q.dpr*.8);else if(Q.level===2)Q.samples=Math.min(Q.samples,2);else if(Q.level===3)Q.dpr=Math.max(1,Q.dpr*.8);else if(Q.level===4){Q.samples=0;Q.bloom=false}else if(Q.level===5)Q.dpr=Math.max(.8,Q.dpr*.85);else Q.twin=false;
 resize();return true}
var S3=new THREE.Scene(),C3=new THREE.PerspectiveCamera(50,1,.06,900);C3.matrixAutoUpdate=false;
var LIN=THREE.LinearSRGBColorSpace;function c3(h){var a=typeof h==='string'?lin(h):h;return new THREE.Vector3(a[0],a[1],a[2])}
/* shared by every material: time, mist, and how quickly a mirror image fades with depth */
var G={uSolid:{value:0},uTime:{value:0},uFog:{value:new THREE.Vector3(.05,.03,.12)},uFogD:{value:.012},uTint:{value:new THREE.Vector3(.02,.02,.05)},uTwinK:{value:.16}};

var NOISE='float hsh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\n'+
 'float nse(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hsh(i),hsh(i+vec2(1.,0.)),f.x),mix(hsh(i+vec2(0.,1.)),hsh(i+vec2(1.,1.)),f.x),f.y);}\n'+
 'float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<OCT;i++){s+=a*nse(p);p=p*2.03+vec2(17.,9.);a*=.5;}return s;}\n';
var SURFV='attribute vec3 aLit;attribute float aDep;varying vec2 vU;varying vec3 vL,vW,vN;varying float vD;\n'+
 'void main(){vU=uv;vL=aLit;vD=aDep;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}';
/* the patterns. Each is smoothed over the width of one screen dot (fwidth), so checks and stripes never shimmer in the distance */
var SURFF='uniform float uTime,uFogD,uTwinK,uGlow,uSheen,uSolid;uniform vec3 uFog,uTint,uA,uB;uniform vec2 uAl;varying vec2 vU;varying vec3 vL,vW,vN;varying float vD;\n'+NOISE+
 'float sq(float x){return floor(x)*.5+min(fract(x),.5);}\n'+
 'float stripe(float x){float w=max(fwidth(x),1e-4);return (sq(x+.5*w)-sq(x-.5*w))/w;}\n'+
 'float checker(vec2 p){vec2 w=max(fwidth(p),vec2(1e-4));vec2 i=2.*(abs(fract((p-.5*w)*.5)-.5)-abs(fract((p+.5*w)*.5)-.5))/w;return .5-.5*i.x*i.y;}\n'+
 'void main(){vec3 c=uA;float k=0.,em=0.;\n'+
 '#if PAT==1\n k=checker(vU);c=mix(uA,uB,k);\n'+
 '#elif PAT==2\n k=stripe(vU.x);c=mix(uB,uA,k);\n'+
 '#elif PAT==3\n k=stripe(vU.y);c=mix(uB,uA,k);\n'+
 '#elif PAT==4\n'+   // sky with drifting clouds
 ' float hgt=clamp(abs(vW.y)/7.,0.,1.);c=mix(uB,uA,smoothstep(0.,1.,hgt));vec2 q=vU*1.15+vec2(uTime*.012,0.);float n=fbm(q+fbm(q*1.7+3.)*.6);float cl=smoothstep(.48,.72,n);\n'+
 ' float sh=smoothstep(.5,.9,fbm(q+vec2(.06,.1)+fbm(q*1.7+3.)*.6));c=mix(c,mix(vec3(1.),vec3(.78,.84,.95),sh*.7),cl);\n'+
 '#elif PAT==5\n'+   // stars and a little coloured cloud
 ' vec2 q=vU*3.;float nb=fbm(q*.35+vec2(uTime*.004,0.));c=mix(uA,uB,smoothstep(.35,.8,nb))*(.6+.6*nb);vec2 g=floor(q*4.),f=fract(q*4.)-.5;float h=hsh(g);\n'+
 ' float st=step(.86,h)*smoothstep(.09+.07*h,0.,length(f-(vec2(hsh(g+3.1),hsh(g+7.7))-.5)*.6));c+=vec3(1.,.94,.86)*st*(.7+.5*sin(uTime*(.6+h*2.)+h*40.))*2.2;\n'+
 '#elif PAT==6\n'+   // lines of light on a dark floor
 ' vec2 d=abs(fract(vU)-.5),w=max(fwidth(vU),vec2(1e-4));float l2=smoothstep(.462-w.x,.49,d.x),l3=smoothstep(.462-w.y,.49,d.y);k=max(l2,l3)*clamp(.06/max(w.x,w.y),0.,1.);c=uA;em=k;\n'+
 '#elif PAT==7\n'+   // ripples
 ' float f=vU.x+.42*sin(vU.y*2.1+1.3*sin(vU.x*.9))+.28*sin(vU.y*.7+vU.x*1.7+uTime*.05);k=stripe(f*.9);c=mix(uA,uB,k);\n'+
 '#elif PAT==8\n'+   // marble: a pale stone with soft veins
 ' float n=fbm(vU*2.+fbm(vU*1.3)*2.2);k=smoothstep(.62,.95,abs(sin(n*9.)));c=mix(uA,uB,k*.38)*(.92+.16*nse(vU*7.));\n'+
 '#elif PAT==9\n'+   // a wall with a darker band along the foot and a pale rail above it
 ' c=mix(uB,uA,smoothstep(1.02,1.03,vU.y));c=mix(c,vec3(.93,.9,.8),smoothstep(.98,.99,vU.y)*(1.-smoothstep(1.05,1.06,vU.y)));\n'+
 '#endif\n'+
 '#ifdef UNLIT\n c*=uGlow;\n#else\n c*=vL;\n#endif\n'+
 '#if PAT==6\n c+=uB*em*2.6;\n#endif\n'+
 ' float dist=length(vW-cameraPosition),fg=1.-exp(-dist*uFogD);\n'+
 '#ifdef FLOOR\n vec3 V=normalize(cameraPosition-vW);float fr=pow(1.-abs(dot(normalize(vN),V)),2.2),al=mix(uAl.x,uAl.y,k);\n'+
 ' #if PAT==6\n al=mix(uAl.x,1.,em);\n #endif\n'+
 ' #ifdef WATER\n float rp=fbm(vW.xz*.55+vec2(uTime*.05,uTime*.03));al*=.9+.25*rp;c+=uFog*.25*fr*rp;\n #else\n al=mix(al,1.,uSolid);fr*=1.-uSolid;\n #endif\n'+
 ' al=mix(al,al*.42,fr);c+=uFog*uSheen*fr*.35;c=mix(c,uFog,fg);gl_FragColor=vec4(c,clamp(al+fg*.6,0.,1.));\n'+
 '#else\n if(vD>0.)c=mix(c,uTint,clamp(vD*uTwinK,0.,.92));c=mix(c,uFog,fg);gl_FragColor=vec4(c,1.);\n#endif\n}';
var PATS={flat:0,checker:1,stripeU:2,stripeV:3,clouds:4,stars:5,grid:6,squiggle:7,marble:8,dado:9};
function surfMat(m){var pat=PATS[m.pat||'flat']||0,glow=m.glow,un=!!(m.unlit||glow),a=m.a?c3(m.a):c3(m.col),b=m.b?c3(m.b):c3(m.col),D={PAT:pat,OCT:mobile||LOWGPU?3:5};
 if(un)D.UNLIT='';if(m.floor){D.FLOOR='';if(m.floor.water)D.WATER=''}
 var o={uniforms:{uSolid:G.uSolid,uTime:G.uTime,uFog:G.uFog,uFogD:G.uFogD,uTint:G.uTint,uTwinK:G.uTwinK,uA:{value:a},uB:{value:b},uGlow:{value:glow||1},uSheen:{value:m.floor?m.floor.sheen||0:0},uAl:{value:new THREE.Vector2(m.floor?m.floor.aA:1,m.floor?m.floor.aB:1)}},
  defines:D,vertexShader:SURFV,fragmentShader:SURFF,side:THREE.DoubleSide};
 if(m.floor){o.transparent=true;o.depthWrite=true}
 var mm3=new THREE.ShaderMaterial(o);mm3.extensions={derivatives:true};return mm3}

/* frames and statues: an antique sheen that needs no lamps (a "matcap": the frame is shaded by a small picture of a lit ball) */
function capCanvas(metal){var c=cnv(256,256),x=c.getContext('2d'),g;
 if(!metal){g=x.createRadialGradient(100,84,8,128,128,150);g.addColorStop(0,'#ffffff');g.addColorStop(.35,'#d9d4dc');g.addColorStop(.75,'#9a93a6');g.addColorStop(1,'#5d5670');x.fillStyle=g;x.fillRect(0,0,256,256)}
 else{g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'#fffdf6');g.addColorStop(.3,'#cfc6b4');g.addColorStop(.48,'#6e6558');g.addColorStop(.55,'#3b3440');g.addColorStop(.8,'#8a7f8f');g.addColorStop(1,'#cbbfd6');x.fillStyle=g;x.fillRect(0,0,256,256);
  g=x.createRadialGradient(92,70,2,92,70,58);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.3,'rgba(255,250,235,.6)');g.addColorStop(1,'rgba(255,250,235,0)');x.fillStyle=g;x.fillRect(0,0,256,256)}
 var t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
var CAPS=capCanvas(false),CAPM=capCanvas(true);
var RIGV='attribute vec3 color;attribute float aMetal;uniform float uTwin,uCY,uSY;varying vec3 vC,vNv,vW,vNo;varying float vM,vD;varying vec2 vU;\n'+
 'void main(){vU=uv;vNo=normal;\n#ifdef VCOL\n vC=color;vM=aMetal;\n#else\n vC=vec3(1.);vM=0.;\n#endif\n vNv=normalize(normalMatrix*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vD=uTwin*max(0.,uCY+position.y*uSY);gl_Position=projectionMatrix*viewMatrix*w;}';
var RIGF='uniform sampler2D uCapS,uCapM,map;uniform float uFogD,uTwinK,uLight;uniform vec3 uFog,uTint,uLd;varying vec3 vC,vNv,vW,vNo;varying float vM,vD;varying vec2 vU;\n'+
 'void main(){vec3 n=normalize(vNv);if(!gl_FrontFacing)n=-n;vec2 mc=n.xy*.48+.5;vec3 no=normalize(vNo);if(!gl_FrontFacing)no=-no;float tl=clamp(dot(no,uLd),0.,1.);vec3 c=vC*mix(texture2D(uCapS,mc).rgb*1.25,texture2D(uCapM,mc).rgb*1.5,vM)*uLight*(.46+.8*tl);\n'+
 '#ifdef MAP\n c*=texture2D(map,vU).rgb;\n#endif\n'+
 ' if(vD>0.)c=mix(c,uTint,clamp(vD*uTwinK,0.,.92));float fg=1.-exp(-length(vW-cameraPosition)*uFogD);gl_FragColor=vec4(mix(c,uFog,fg),1.);}';
function rigidMat(o){o=o||{};var D={};if(o.vcol)D.VCOL='';if(o.map)D.MAP='';
 return new THREE.ShaderMaterial({uniforms:{uCapS:{value:CAPS},uCapM:{value:CAPM},map:{value:o.map||null},uFog:G.uFog,uFogD:G.uFogD,uTint:G.uTint,uTwinK:G.uTwinK,uLight:{value:o.light||1},uLd:{value:new THREE.Vector3().fromArray(o.ld||[0,.64,.77]).normalize()},uTwin:{value:0},uCY:{value:0},uSY:{value:1}},defines:D,vertexShader:RIGV,fragmentShader:RIGF,side:THREE.DoubleSide})}
/* paintings, plaques and signs: a picture shown as it is. ADD = drawn as light (signs); the picture's own colours otherwise */
var ARTV='uniform float uTwin,uCY,uSY;varying vec2 vU;varying vec3 vW;varying float vD;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vD=uTwin*max(0.,uCY+position.y*uSY);gl_Position=projectionMatrix*viewMatrix*w;}';
var ARTF='uniform sampler2D map;uniform float uFogD,uTwinK,uGlow,uOn,uBias;uniform vec3 uFog,uTint,uCol;varying vec2 vU;varying vec3 vW;varying float vD;\n'+
 'void main(){vec4 t=texture2D(map,vU,uBias);float fg=1.-exp(-length(vW-cameraPosition)*uFogD);\n'+
 '#ifdef ADD\n float a=t.a*uOn*(1.-fg);if(vD>0.)a*=1.-clamp(vD*uTwinK,0.,.92);gl_FragColor=vec4(uCol*uGlow*a,a);\n'+
 '#elif defined(INK)\n float a=t.a*uOn*(1.-fg*.6);if(vD>0.)a*=1.-clamp(vD*uTwinK,0.,.92);gl_FragColor=vec4(uCol,a);\n'+
 '#else\n vec3 c=mix(uCol,t.rgb,uOn);if(vD>0.)c=mix(c,uTint,clamp(vD*uTwinK,0.,.92));gl_FragColor=vec4(mix(c,uFog,fg*.85),1.);\n#endif\n}';
function artMat(tex,o){o=o||{};var m=new THREE.ShaderMaterial({uniforms:{map:{value:tex},uFog:G.uFog,uFogD:G.uFogD,uTint:G.uTint,uTwinK:G.uTwinK,uGlow:{value:o.glow||1},uOn:{value:o.on==null?1:o.on},uBias:{value:0},uCol:{value:c3(o.col||'#cfc6d6')},uTwin:{value:0},uCY:{value:0},uSY:{value:1}},
  defines:o.add?{ADD:''}:o.ink?{INK:''}:{},vertexShader:ARTV,fragmentShader:ARTF,side:THREE.DoubleSide});
 if(o.ink){m.transparent=true;m.depthWrite=false}
 if(o.add){m.transparent=true;m.depthWrite=false;m.blending=THREE.CustomBlending;m.blendSrc=THREE.OneFactor;m.blendDst=THREE.OneFactor;m.blendSrcAlpha=THREE.ZeroFactor;m.blendDstAlpha=THREE.OneFactor}return m}
function canvasTex(c){var t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=Math.min(8,R3.capabilities.getMaxAnisotropy());t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;return t}

/* ---------- the sky: night violet over a glowing horizon, stars, a slow coloured cloud, a great moon; the lake mirrors it ---------- */
var SKY=new THREE.Mesh(new THREE.SphereGeometry(700,48,24),new THREE.ShaderMaterial({uniforms:{uTime:G.uTime},side:THREE.BackSide,depthWrite:false,defines:{OCT:mobile||LOWGPU?3:5},
 vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}',
 fragmentShader:'uniform float uTime;varying vec3 vP;\n'+NOISE+
 'vec3 pal(float t){return .5+.5*cos(6.2832*(t+vec3(0.,.33,.67)));}\n'+
 'void main(){vec3 d=normalize(vP);float low=step(d.y,0.);d.y=abs(d.y);\n'+
 ' if(low>.5){float rp=fbm(d.xz/(d.y+.05)*.9+uTime*.04)-.5;d=normalize(d+vec3(rp*.05,rp*.03,0.));d.y=abs(d.y);}\n'+   // the lake: the same sky, gently rippled
 ' float e=d.y;vec3 c=mix(vec3(.62,.16,.42),vec3(.085,.03,.2),smoothstep(0.,.22,e));c=mix(c,vec3(.012,.008,.045),smoothstep(.15,.7,e));c+=vec3(1.,.45,.25)*.35*exp(-e*14.);\n'+
 ' vec2 q=d.xz/(e+.35);float nb=fbm(q*1.1+vec2(uTime*.006,0.));c+=mix(vec3(.2,.08,.45),pal(nb*1.6+uTime*.004),.35)*smoothstep(.45,.85,nb)*.32*smoothstep(.05,.4,e);\n'+
 ' vec2 g=floor(q*60.),f=fract(q*60.)-.5;float h=hsh(g);c+=vec3(1.,.95,.88)*step(.88,h)*smoothstep(.05+.06*h,0.,length(f-(vec2(hsh(g+3.1),hsh(g+7.7))-.5)*.6))*(.6+.4*sin(uTime*(.5+h)+h*30.))*1.5*smoothstep(.02,.2,e);\n'+
 ' g=floor(q*150.);f=fract(q*150.)-.5;h=hsh(g+11.);c+=vec3(.9,.9,1.)*step(.9,h)*smoothstep(.09,0.,length(f))*.55*smoothstep(.03,.25,e);\n'+
 ' vec3 md=normalize(vec3(0.,.3,-1.));float ma=acos(clamp(dot(d,md),-1.,1.));float disc=smoothstep(.118,.112,ma);vec2 mp=(d.xy-md.xy)*9.;float mt=fbm(mp*2.+4.);\n'+
 ' c=mix(c,mix(vec3(1.25,1.12,.98),vec3(.86,.74,.9),smoothstep(.4,.7,mt))*1.35,disc);c+=vec3(1.,.8,.75)*(.22*exp(-ma*7.)+.5*exp(-ma*26.))*(1.-disc);\n'+
 ' if(low>.5)c*=.62;gl_FragColor=vec4(c,1.);}'}));
SKY.frustumCulled=false;SKY.renderOrder=-10;S3.add(SKY);

/* ---------- the rooms' triangles become three.js meshes: one per material per room, and one more for its mirror twin ---------- */
var SECM=[];   // per room: the meshes to show when you are near it
function geo(d){var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(d.pos,3));g.setAttribute('normal',new THREE.BufferAttribute(d.nor,3));g.setAttribute('uv',new THREE.BufferAttribute(d.uv,2));
 g.setAttribute('aLit',new THREE.BufferAttribute(d.lit,3));g.setAttribute('aDep',new THREE.BufferAttribute(d.dep,1));g.computeBoundingSphere();return g}
function addMesh(sec,x,twin){x.matrixAutoUpdate=false;x.matrixWorldNeedsUpdate=true;x.userData.twin=!!twin;(SECM[sec]=SECM[sec]||[]).push(x);S3.add(x);return x}
function meshWorld(){OUT.forEach(function(q){var m=q.m;m._3=m._3||surfMat(m);var x=new THREE.Mesh(geo(q.d),m._3);if(m.floor)x.renderOrder=2;addMesh(q.sec,x,false);
  if(q.d.twin){var t=new THREE.Mesh(geo(q.d.twin),m._3);t.renderOrder=-1;addMesh(q.sec,t,true)}q.d=null});OUT.length=0}

/* ---------- things that stay rigid: paintings (bare canvases: no frames in the world), signs, statues ---------- */
var _m4=new THREE.Matrix4(),_m4b=new THREE.Matrix4(),FLIP=new THREE.Matrix4().makeScale(1,-1,1);
/* place a rigid thing whose own origin sits at ribbon point (x,y,z), turned ry about the upright; its twin is the same thing
   mirrored in the floor */
function twinMatOf(m,cy,sy){var t=m.clone();for(var k in m.uniforms)t.uniforms[k]=m.uniforms[k];t.uniforms.uTwin={value:1};t.uniforms.uCY={value:cy||0};t.uniforms.uSY={value:sy||1};return t}
function placeRigid(sec,obj,x,y,z,ry,twinMat,L){var F=frameM(z),P=new THREE.Matrix4().makeTranslation(x,y,z).multiply(_m4.makeRotationY(ry||0));if(L)P.multiply(L);   // L = the thing's own size and offset
 obj.matrixAutoUpdate=false;obj.matrix.copy(F).multiply(P);addMesh(sec,obj,false);
 if(twinMat){var t=new THREE.Mesh(obj.geometry,twinMat);t.matrix.copy(F).multiply(FLIP).multiply(P);t.renderOrder=obj.renderOrder||-1;addMesh(sec,t,true);if(twinMat.transparent)t.renderOrder=-1;obj.userData.twinOf=t}
 return obj}
var QUAD=new THREE.PlaneGeometry(1,1);
/* a frame as one mesh: every part's triangles together, each corner carrying its part's colour and how metallic it is.
   slab = the plain panel behind it [width, height, colour] */
function frameGeo(P,slab){var n=0;P.parts.forEach(function(q){n+=q.v.length/8});var sv=null;
 if(slab){var keep=MATS.map(function(m){return m.v}),sm_=mat({col:slab[2]});MATS.forEach(function(m){m.v=[]});box(sm_,B0,[slab[3]||0,0,-.1],[slab[0],slab[1],.2]);sv=sm_.v;MATS.pop();MATS.forEach(function(m,i){m.v=keep[i]});n+=sv.length/8}
 var pos=new Float32Array(n*3),nor=new Float32Array(n*3),col=new Float32Array(n*3),met=new Float32Array(n),uv=new Float32Array(n*2),o=0;
 function put(v,c,mt){for(var i=0;i<v.length;i+=8,o++){pos[o*3]=v[i];pos[o*3+1]=v[i+1];pos[o*3+2]=v[i+2];nor[o*3]=v[i+3];nor[o*3+1]=v[i+4];nor[o*3+2]=v[i+5];col[o*3]=c[0];col[o*3+1]=c[1];col[o*3+2]=c[2];met[o]=mt}}
 P.parts.forEach(function(q){put(q.v,q.col,Math.min(1,q.metal*1.6))});if(sv)put(sv,lin(slab[2]),0);
 var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setAttribute('aMetal',new THREE.BufferAttribute(met,1));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.computeBoundingSphere();return g}
var FRAMEM=null,ARTTEX={},PLQ=[];
function artTex(k){if(ARTTEX[k])return ARTTEX[k];var p=ART[k],t=new THREE.Texture();t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=Math.min(8,R3.capabilities.getMaxAnisotropy());t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;
 var T={tex:t,ok:false,users:[]};ARTTEX[k]=T;
 function use(src){t.image=src;t.needsUpdate=true;T.ok=true;T.users.forEach(function(m){m.uniforms.uOn.value=1});dirty=3}
 T.load=function(){if(T.asked)return;T.asked=true;
  if(p.img){var im=new Image();im.decoding='async';im.onload=function(){var mx=mobile||LITE?1280:2048,s=Math.min(1,mx/Math.max(im.naturalWidth,im.naturalHeight));
    if(s<1){var c=cnv(Math.round(im.naturalWidth*s),Math.round(im.naturalHeight*s));c.getContext('2d').drawImage(im,0,0,c.width,c.height);use(c)}else use(im)};im.src=p.img}
  else use(paintFor(k))};
 return T}
/* the veil over a frame whose painting is still in the studio */
function soonCanvas(){return textCanvas(512,720,function(x,W,H){var g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,'#2a2140');g.addColorStop(1,'#120d22');x.fillStyle=g;x.fillRect(0,0,W,H);
 x.strokeStyle='rgba(255,255,255,.07)';for(var i=0;i<26;i++){x.beginPath();x.moveTo(i*22,0);x.bezierCurveTo(i*22+18,H*.3,i*22-18,H*.7,i*22+6,H);x.stroke()}
 x.fillStyle='#e9ddff';x.textAlign='center';x.font='italic 500 58px "Cormorant Garamond",Georgia,serif';x.fillText('In the studio',W/2,H/2-8);x.font='400 24px Jost,Helvetica,Arial,sans-serif';x.fillStyle='#bfb2dc';x.fillText('COMING SOON',W/2,H/2+38)})}
var SLABS={twist:'#17122b',cloud:'#f7f7fc',doors:'#f3ead2',stars:'#0f0b22',stairs:'#f4f1fa',ripple:null};
/* Paintings hang as bare canvases (Pam's choice, December 2026): a thin stretched canvas whose edges take the painting's own
   darkest colour, a soft shadow on the wall behind it, and the picture on its face. The vintage frames (10-frames.js) are
   still used by 'View on your wall'. */
var CANVD=.042;
function boxVerts(col,c,size){var keep=MATS.map(function(m){return m.v}),m_=mat({col:col});MATS.forEach(function(m){m.v=[]});box(m_,B0,c,size);var v=m_.v;MATS.pop();MATS.forEach(function(m,i){m.v=keep[i]});return v}
function edgeCol(hex){var a=lin(hex||'#cfc6d6');return[a[0]*.3+.012,a[1]*.3+.01,a[2]*.3+.014]}
/* a soft shadow: only the blurred shadow of a square is drawn (the square itself is kept off the picture), so it has no hard edge */
function shadowCanvas(){return textCanvas(256,256,function(x){x.clearRect(0,0,256,256);x.shadowColor='rgba(0,0,0,1)';x.shadowBlur=22;x.shadowOffsetX=600;x.fillStyle='#000';x.fillRect(52-600,52,152,152)})}
function hangAll(){FRAMEM=FRAMEM||rigidMat({vcol:1});var soonT=null,shT=canvasTex(shadowCanvas());
 HANGS.forEach(function(h){var S=SECS[h.sec],p=h.soon?null:ART[h.k],sc=SLABS[S.kind],pq=!h.soon&&!(mobile&&innerHeight>innerWidth),slab=sc?[h.ow+.56+(pq?.56:0),h.oh+.56,sc,pq?.28:0]:null;
  var P={z:CANVD,parts:[{v:boxVerts('#808080',[0,0,CANVD/2-.001],[h.w,h.h,CANVD]),col:edgeCol(p?p.bg:'#1a1430'),metal:0}]};
  var x=h.side*(S.W-(slab?.065:.004)),ry=h.side>0?-Math.PI/2:Math.PI/2;placeRigid(h.sec,new THREE.Mesh(frameGeo(P,slab),FRAMEM),x,h.y,h.z,ry,twinMatOf(FRAMEM,h.y,1));
  var sh=new THREE.Mesh(QUAD,artMat(shT,{ink:1,col:'#05030c'}));sh.material.uniforms.uOn.value=sc&&lin(sc)[1]<.05?0:.42;   // the shadow it casts on the wall (none is needed on a dark panel)
  if(sh.material.uniforms.uOn.value>0)placeRigid(h.sec,sh,x,h.y,h.z,ry,null,new THREE.Matrix4().makeTranslation(.03,-.055,.004).multiply(_m4b.makeScale(h.w*1.684,h.h*1.684,1)));
  var T=h.soon?null:artTex(h.k),am=artMat(h.soon?(soonT=soonT||canvasTex(soonCanvas())):T.tex,{on:h.soon||T.ok?1:0,col:p?p.bg:'#1a1430'});if(T)T.users.push(am);
  var L=new THREE.Matrix4().makeTranslation(0,0,CANVD+.0015).multiply(_m4b.makeScale(h.w,h.h,1)),q=placeRigid(h.sec,new THREE.Mesh(QUAD,am),x,h.y,h.z,ry,twinMatOf(am,h.y,h.h),L);
  // where it is in the world, for pointing at it and for King George
  var e=q.matrix.elements;h.c=new THREE.Vector3(e[12],e[13],e[14]);h.ax=new THREE.Vector3(e[0],e[1],e[2]).normalize();h.ay=new THREE.Vector3(e[4],e[5],e[6]).normalize();h.n=new THREE.Vector3(e[8],e[9],e[10]).normalize();
  h.hw=h.w/2;h.hh=h.h/2;h.x=x;h.ry=ry;h.T=T;h.am=am})}
function plaqueCanvas(p){var k=mobile||LITE?.4:.55;return textCanvas(Math.round(1280*k),Math.round(720*k),function(x){x.scale(2*k,2*k);var W=640,H=360;x.fillStyle='#17122b';x.fillRect(0,0,W,H);x.strokeStyle='rgba(217,191,144,.75)';x.lineWidth=3;x.strokeRect(9,9,W-18,H-18);x.fillStyle='#f6f0ff';
 x.font='italic 600 72px "Cormorant Garamond",Georgia,serif';wrapLines(x,p.t,W-70).slice(0,2).forEach(function(l,i){x.fillText(l,38,92+i*68)});
 x.font='400 40px Jost,Helvetica,Arial,sans-serif';x.fillStyle='#d6cbe8';x.fillText(p.m||'',40,H-104);
 x.font='600 44px Jost,Helvetica,Arial,sans-serif';x.fillStyle='#f6f0ff';x.fillText(isSold(p)?'Sold':aucLive(p)?'Auction · bidding open':teaser(p)?'Members first':p.p,40,H-48)})}
/* the things that need the site's typefaces (plaques, signs) are drawn once the fonts have arrived */
function labelAll(){
 HANGS.forEach(function(h){if(h.soon||(mobile&&innerHeight>innerWidth))return;var p=ART[h.k],am=artMat(canvasTex(plaqueCanvas(p))),w=.46,hh=.26;
  var q=placeRigid(h.sec,new THREE.Mesh(QUAD,am),h.x,h.y,h.z,h.ry,null,new THREE.Matrix4().makeTranslation(h.ow/2+.4,-.4,.012).multiply(_m4b.makeScale(w,hh,1)));PLQ.push({h:h,m:am});
  var e=q.matrix.elements;h.pl={c:new THREE.Vector3(e[12],e[13],e[14]),hw:w/2,hh:hh/2}});
 RIGID.forEach(function(r){if(r.kind!=='sign')return;var am=artMat(canvasTex(r.draw()),r.ink?{ink:1,col:r.col}:{add:1,col:r.col,glow:r.glow}),q=new THREE.Mesh(QUAD,am);q.renderOrder=3;
  placeRigid(r.sec,q,r.x,r.y,r.z,r.ry,twinMatOf(am,r.y,r.h),new THREE.Matrix4().makeScale(r.w,r.h,1));r.mesh=q});
 showRooms(true);dirty=3}
/* Pam's two clay figures (3D models made from her photos; the files are made by dev/build/statue.py) */
function loadModel(name){var im=new Image();return Promise.all([fetch('/lib/'+name+'.bin').then(function(r){if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}),new Promise(function(ok,no){im.onload=ok;im.onerror=no;im.src='/lib/'+name+'.webp'})]).then(function(rs){
  var buf=rs[0],d=new DataView(buf);if(d.getUint32(0,true)!==0x314d4750)throw new Error('bad model');
  var nv=d.getUint32(4,true),ni=d.getUint32(8,true),lo=[0,1,2].map(function(k){return d.getFloat32(12+4*k,true)}),hi=[0,1,2].map(function(k){return d.getFloat32(24+4*k,true)}),q0=36,P=new Int16Array(buf,q0,nv*3);q0+=nv*6;var N=new Int8Array(buf,q0,nv*3);q0+=nv*3;q0+=q0%2;var U=new Uint16Array(buf,q0,nv*2);q0+=nv*4;var I=new Uint16Array(buf,q0,ni);
  var pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),uv=new Float32Array(nv*2);for(var j=0;j<nv;j++){for(var k=0;k<3;k++){pos[j*3+k]=lo[k]+(P[j*3+k]+32768)/65535*(hi[k]-lo[k]);nor[j*3+k]=N[j*3+k]/127}uv[j*2]=U[j*2]/65535;uv[j*2+1]=U[j*2+1]/65535}
  var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(new THREE.BufferAttribute(new Uint16Array(I),1));
  var sm_=mobile||LITE?Math.min(1,1024/Math.max(im.naturalWidth,im.naturalHeight)):1,c=cnv(Math.round(im.naturalWidth*sm_),Math.round(im.naturalHeight*sm_));c.getContext('2d').drawImage(im,0,0,c.width,c.height);var t=canvasTex(c);t.flipY=false;
  return{g:g,lo:lo,hi:hi,tex:t}})}
function statuesAll(){RIGID.forEach(function(r){if(r.kind!=='statue')return;loadModel(r.name).then(function(G_){var k=r.tall/(G_.hi[1]-G_.lo[1]),m=rigidMat({map:G_.tex,light:1.2,ld:[.62,.7,.2]});
  // centre it, stand it on its pedestal, size it, and turn it to face the visitor (the model faces +x)
  var L=new THREE.Matrix4().makeScale(k,k,k).multiply(_m4.makeRotationY(-Math.PI/2)).multiply(_m4b.makeTranslation(-(G_.lo[0]+G_.hi[0])/2,-G_.lo[1],-(G_.lo[2]+G_.hi[2])/2));
  placeRigid(r.sec,new THREE.Mesh(G_.g,m),r.x,r.y,r.z,r.ry,twinMatOf(m,r.y,k),L);showRooms(true);dirty=3}).catch(function(){})})}

/* ---------- glow, and putting the picture on the screen ---------- */
var RT=null,BD=[],BU=[],FSQ=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),FSC=new THREE.Scene(),FCAM=new THREE.OrthographicCamera(-1,1,1,-1,0,1);FSQ.frustumCulled=false;FSC.add(FSQ);
var FSV='varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}';
function fsMat(fs,u){return new THREE.ShaderMaterial({uniforms:u,vertexShader:FSV,fragmentShader:fs,depthTest:false,depthWrite:false})}
var TAP='texture2D(t,vU+px*vec2(-1.,-1.)).rgb+texture2D(t,vU+px*vec2(1.,-1.)).rgb+texture2D(t,vU+px*vec2(-1.,1.)).rgb+texture2D(t,vU+px*vec2(1.,1.)).rgb';
var M_BRIGHT=fsMat('uniform sampler2D t;varying vec2 vU;void main(){vec3 c=min(texture2D(t,vU).rgb,vec3(12.));float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.02,1.9,l),1.);}',{t:{value:null}}),
 M_DOWN=fsMat('uniform sampler2D t;uniform vec2 px;varying vec2 vU;void main(){gl_FragColor=vec4(('+TAP+')*.25,1.);}',{t:{value:null},px:{value:new THREE.Vector2()}}),
 M_UP=fsMat('uniform sampler2D t,u;uniform vec2 px;varying vec2 vU;void main(){gl_FragColor=vec4(('+TAP+')*.25+texture2D(u,vU).rgb,1.);}',{t:{value:null},u:{value:null},px:{value:new THREE.Vector2()}}),
 M_OUT=fsMat('uniform sampler2D t,b;uniform float uB,uFade,uTime;varying vec2 vU;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}\n'+
  'void main(){vec3 c=texture2D(t,vU).rgb+texture2D(b,vU).rgb*uB;float l=max(c.r,max(c.g,c.b));c=mix(c,vec3(l),smoothstep(1.,5.,l)*.55);c=pow(clamp(c,0.,1.),vec3(1./2.2));\n'+
  ' c+=(h(vU*917.+fract(uTime))-.5)/255.;gl_FragColor=vec4(c*uFade,1.);}',{t:{value:null},b:{value:null},uB:{value:.25},uFade:{value:1},uTime:G.uTime});
function mkRT(w,h,samples,depth){var r=new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,format:THREE.RGBAFormat,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:!!depth,samples:samples||0});r.texture.colorSpace=LIN;return r}
function fs(mat_,target){FSQ.material=mat_;R3.setRenderTarget(target||null);R3.render(FSC,FCAM)}
/* (cap: never more dots than a large screen needs, however big the window) */
function resize(){var cap=Math.sqrt((mobile?2.4e6:4.4e6)/Math.max(1,innerWidth*innerHeight)),d=Math.min(Q.dpr,Math.max(.75,cap)),w=Math.max(2,Math.floor(innerWidth*d)),h=Math.max(2,Math.floor(innerHeight*d));R3.setPixelRatio(1);R3.setSize(w,h,false);
 if(RT)RT.dispose();BD.concat(BU).forEach(function(r){r.dispose()});BD=[];BU=[];RT=mkRT(w,h,Q.samples,true);
 if(Q.bloom){var bw=w>>1,bh=h>>1;for(var i=0;i<5&&bw>8&&bh>8;i++){BD.push(mkRT(bw,bh,0,false));if(i)BU.push(mkRT(bw<<1,bh<<1,0,false));bw>>=1;bh>>=1}}
 var as=innerWidth/Math.max(1,innerHeight);C3.fov=FOV0=fovFor(as)*180/Math.PI;C3.aspect=as;C3.updateProjectionMatrix();MOTE.material.uniforms.uPx.value=h/900*1.6;dirty=3}
var FADE=1,FOV0=50;
/* the bright parts of the picture are shrunk step by step (each step spreads them wider), then added back together: that is the glow */
function finish(){var n=BD.length,i;
 if(Q.bloom&&n){M_BRIGHT.uniforms.t.value=RT.texture;fs(M_BRIGHT,BD[0]);
  for(i=1;i<n;i++){M_DOWN.uniforms.t.value=BD[i-1].texture;M_DOWN.uniforms.px.value.set(.5/BD[i-1].width,.5/BD[i-1].height);fs(M_DOWN,BD[i])}
  var cur=BD[n-1];for(i=n-2;i>=0;i--){M_UP.uniforms.t.value=cur.texture;M_UP.uniforms.u.value=BD[i].texture;M_UP.uniforms.px.value.set(.5/cur.width,.5/cur.height);fs(M_UP,BU[i]);cur=BU[i]}
  M_OUT.uniforms.b.value=cur.texture;M_OUT.uniforms.uB.value=.25}
 else{M_OUT.uniforms.b.value=RT.texture;M_OUT.uniforms.uB.value=0}
 M_OUT.uniforms.t.value=RT.texture;M_OUT.uniforms.uFade.value=FADE;fs(M_OUT,null)}

/* ---------- motes: specks of light drifting in the air around you, like fireflies ----------
   A few hundred points that live in a box round the visitor and wrap round its edges, so there are always some near. They ride
   on the ribbon with you (so they stay level in the Twisting Hall). col and amount change with the room. */
var MOTE=(function(){var N=mobile||LOWGPU?140:320,p=new Float32Array(N*3),s=new Float32Array(N);for(var i=0;i<N;i++){p[i*3]=rnd();p[i*3+1]=rnd();p[i*3+2]=rnd();s[i]=rnd()}
 var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('aS',new THREE.BufferAttribute(s,1));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e5);
 var m=new THREE.ShaderMaterial({uniforms:{uTime:G.uTime,uO:{value:new THREE.Vector3()},uCol:{value:new THREE.Vector3(1,.8,1)},uK:{value:1},uPx:{value:1}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
  vertexShader:'attribute float aS;uniform float uTime,uPx;uniform vec3 uO;varying float vA;const vec3 B=vec3(14.,4.6,18.);\n'+
   'void main(){vec3 q=position*B+vec3(sin(uTime*.11+aS*40.)*.6,uTime*(.02+aS*.05),cos(uTime*.09+aS*31.)*.6);q=mod(q-uO,B)-B*.5+uO;q.y=mod(position.y*B.y+uTime*(.02+aS*.05),B.y)+.15;\n'+
   ' vec4 mv=viewMatrix*modelMatrix*vec4(q,1.);gl_Position=projectionMatrix*mv;float d=-mv.z;vA=smoothstep(.4,1.6,d)*(1.-smoothstep(6.,9.,d))*(.45+.55*sin(uTime*(.7+aS*2.)+aS*50.));gl_PointSize=uPx*(3.+aS*5.)/max(d,.5);}',
  fragmentShader:'uniform vec3 uCol;uniform float uK;varying float vA;void main(){vec2 c=gl_PointCoord-.5;float r=length(c);float a=smoothstep(.5,0.,r);gl_FragColor=vec4(uCol*uK*a*a*vA*1.6,1.);}'});
 var x=new THREE.Points(g,m);x.frustumCulled=false;x.matrixAutoUpdate=false;x.renderOrder=4;S3.add(x);return x})();

/* ---------- the rooms ----------
   Everything here is drawn on the straight ribbon (x sideways, y up, z along the walk; forward is towards smaller z) and bent
   later. A surface's look comes from its material: pat = its pattern (drawn by the graphics card, so it stays sharp at any
   distance), a and b = the pattern's two colours, uvs = the size of one pattern step in metres, glow = how brightly it shines
   by itself, floor = a glossy floor you can faintly see the room mirrored in. */
var OUT=[],RIGID=[],SOLIDS=[];          // drawn pieces; things that stay rigid (signs, statues); round things you can't walk through
function M(o){return mat(o)}
function flush(S,L,o){o=o||{};MATS.forEach(function(m){if(!m.v.length)return;var v=m.v;m.v=[];
 OUT.push({sec:S.i,m:m,d:emit(v,L,{big:!!m.big,dz:o.dz||1.5,dxy:m.unlit||m.glow?0:o.dxy||1,twin:!(m.floor||m.noTwin),lit:!(m.unlit||m.glow)})})})}

/* flat pieces */
function wallZ(m,z,x0,x1,y0,y1,nz){quadL(m,B0,[(x0+x1)/2,(y0+y1)/2,z],[1,0,0],[0,1,0],(x1-x0)/2,(y1-y0)/2,[0,0,nz])}
function wallX(m,x,z0,z1,y0,y1,nx){quadL(m,B0,[x,(y0+y1)/2,(z0+z1)/2],[0,0,1],[0,1,0],Math.abs(z1-z0)/2,(y1-y0)/2,[nx,0,0])}
function slabY(m,y,x0,x1,z0,z1,ny){quadL(m,B0,[(x0+x1)/2,y,(z0+z1)/2],[1,0,0],[0,0,1],(x1-x0)/2,Math.abs(z1-z0)/2,[0,ny,0])}
function endWall(m,z,nz,W,H,dw,dh){wallZ(m,z,-W,-dw,0,H,nz);wallZ(m,z,dw,W,0,H,nz);if(H>dh)wallZ(m,z,-dw,dw,dh,H,nz)}
/* the short passage through the wall after a room */
function doorway(mf,mw,z0,z1,dw,dh){slabY(mf,0,-dw,dw,z1,z0,1);wallX(mw,-dw,z1,z0,0,dh,1);wallX(mw,dw,z1,z0,0,dh,-1);slabY(mw,dh,-dw,dw,z1,z0,-1)}
/* a plain room: floor, ceiling, two long walls and the two end walls with their doorways */
function shell(S,F,Wm,Cm,o){o=o||{};var z0=S.z0,z1=S.z1,W=S.W,H=S.H;
 slabY(F,0,-W,W,z1,z0,1);if(Cm)slabY(Cm,H,-W,W,z1,z0,-1);
 if(Wm&&!o.noSides){wallX(Wm,-W,z1,z0,0,H,1);wallX(Wm,W,z1,z0,0,H,-1)}
 if(Wm){endWall(o.endM||Wm,z0,-1,W,H,S.dIn[0],S.dIn[1]);endWall(o.endM||Wm,z1,1,W,H,S.dOut[0],S.dOut[1])}}

/* a fluted column. y0 = how far its foot floats above the floor; turn = how far the flutes spiral on the way up */
function column(m,x,z,h,R,o){o=o||{};var y0=o.y0||0,b=B([x,y0,z]),PL=R*2.9,SEG=o.seg||72,ROWS=o.rows||8,FL=o.fl||18,FD=.07,turn=o.turn||0,cap=o.cap||m,i,k;
 box(cap,b,[0,.05,0],[PL,.1,PL]);lathe(cap,b,[0,.1,0],[[R*1.32,0],[R*1.36,.02],[R*1.36,.07],[R*1.22,.1],[R*1.16,.12],[R*1.2,.15],[R*1.2,.17],[R*1.08,.2],[R*1.02,.22],[0,.22]],32);
 var ya=.32,yb=h-.34;function rad(t){return R*(1-.13*t+.03*Math.sin(Math.PI*t))}
 for(i=0;i<ROWS;i++){var ta=i/ROWS,tb=(i+1)/ROWS;
  for(k=0;k<SEG;k++){var P=function(t,K){var th=K/SEG*Math.PI*2+t*turn,ph=(K*FL/SEG)%1,f=Math.sin(Math.PI*ph),df=Math.cos(Math.PI*ph)*FL/2,rr=rad(t)*(1-FD*f),dr=-rad(t)*FD*df,
    er=[Math.cos(th),0,Math.sin(th)],et=[-Math.sin(th),0,Math.cos(th)],n=v3.norm(v3.sub(v3.sc(er,rr),v3.sc(et,dr)));return{p:bx(b,[er[0]*rr,ya+(yb-ya)*t,er[2]*rr]),n:bn(b,n),u:[K/SEG,t]}};
   var A=P(ta,k),Bq=P(ta,k+1),C=P(tb,k+1),D=P(tb,k);tri(m,A,Bq,C);tri(m,A,C,D)}}
 var Rt=rad(1)*.98;lathe(cap,b,[0,yb,0],[[Rt,0],[Rt,.04],[Rt*1.04,.05],[Rt*1.04,.07],[Rt,.08],[Rt*1.06,.12],[Rt*1.3,.2],[Rt*1.42,.24],[0,.24]],32);
 box(cap,b,[0,h-.05,0],[R*3,.1,R*3]);if(o.ring)torus(o.ring,B([x,Math.max(.02,y0-.06),z]),[0,0,0],R*1.9,.022,40);
 if(!o.free)SOLIDS.push({x:x,z:z,r:PL*.62})}
/* an arch standing across the walk at z: two piers and a round head. w = clear width, h = height to the top of the opening, t = thickness of the stone, d = depth */
function arch(m,x,z,w,h,t,d,o){o=o||{};var r=w/2,ry=o.ry||r,hs=h-ry,n=o.seg||14,i;
 box(m,B0,[x-r-t/2,hs/2,z],[t,hs,d]);box(m,B0,[x+r+t/2,hs/2,z],[t,hs,d]);
 for(i=0;i<n;i++){var a0=Math.PI*i/n,a1=Math.PI*(i+1)/n,p0=[Math.cos(a0)*(r+t/2),Math.sin(a0)*(ry+t/2)],p1=[Math.cos(a1)*(r+t/2),Math.sin(a1)*(ry+t/2)],dx=p1[0]-p0[0],dy=p1[1]-p0[1],L=Math.hypot(dx,dy);
  box(m,{o:[x+(p0[0]+p1[0])/2,hs+(p0[1]+p1[1])/2,z],x:[dx/L,dy/L,0],y:[-dy/L,dx/L,0],z:[0,0,1]},[0,0,0],[L+t*.35,t,d])}}
/* a flat arch-shaped panel on a wall (a window or a blind arch). The wall faces nx (along x) at x; or nz (along z) at z if o.z is set */
function archPanel(m,x,y0,z,w,h,nx,o){o=o||{};var r=w/2,hs=h-r,n=12,i,ax=o.z?[1,0,0]:[0,0,1],nn=o.z?[0,0,nx]:[nx,0,0],P=function(u,y){return o.z?[x+u,y,z]:[x,y,z+u]};
 quadL(m,B0,P(0,y0+hs/2),ax,[0,1,0],r,hs/2,nn);
 for(i=0;i<n;i++){var a0=Math.PI*i/n,a1=Math.PI*(i+1)/n,q=function(a){return{p:P(Math.cos(a)*r,y0+hs+Math.sin(a)*r),n:nn,u:[.5+Math.cos(a)*.5,.5-Math.sin(a)*.5]}},c={p:P(0,y0+hs),n:nn,u:[.5,.5]};tri(m,c,q(a0),q(a1))}}
/* a flight of steps: n steps starting at o (the foot of the first), climbing along the direction ry (0 = towards -z) */
function steps(m,o,ry,n,w,rise,run,solid){var b=B(o,ry),i;for(i=0;i<n;i++){var h=solid?rise*(i+1):rise;box(m,b,[0,solid?h/2:rise*(i+.5),-(i+.5)*run],[w,h,run])}}
/* a line of light */
function tube(m,a,b,r){var c=v3.sc(v3.add(a,b),.5),d=v3.sub(b,a),l=Math.hypot(d[0],d[1],d[2]);var A=aim(c,d);box(m,A,[0,0,0],[r*2,l,r*2])}
/* a door on a long wall. side = -1 (left wall) or 1 (right); open = how far it stands ajar (0 = shut), with light behind it */
function door(Ms,S,side,z,o){o=o||{};var W=S.W,w=o.w||.95,h=o.h||2.15,nx=-side,fw=.11,xw=side*(W-.03);
 box(Ms.frame,B0,[xw,h+fw/2,z],[.06,fw,w+2*fw]);box(Ms.frame,B0,[xw,h/2,z-w/2-fw/2],[.06,h,fw]);box(Ms.frame,B0,[xw,h/2,z+w/2+fw/2],[.06,h,fw]);
 var a=(o.open||0)*1.1,c=Math.cos(a),s=Math.sin(a),hb={o:[side*(W-.06),0,z-w/2],x:[nx*s,0,c],y:[0,1,0],z:[nx*c,0,-s]};   // hinged on its far edge, swinging into the hall
 if(a)quadL(Ms.glow,B0,[side*(W-.012),h/2,z],[0,0,1],[0,1,0],w/2,h/2,[nx,0,0]);
 box(Ms.leaf,hb,[w/2,h/2,0],[w,h,.05]);[.62,1.5].forEach(function(py){box(Ms.frame,hb,[w/2,py,.03],[w*.62,py<1?.7:.8,.012])});
 ell(Ms.knob,{o:bx(hb,[w-.1,1.02,.07]),x:[1,0,0],y:[0,1,0],z:[0,0,1]},[0,0,0],[.035,.035,.035],8)}

/* ---------- words in the air: a room's name, a collection's title ---------- */
function textCanvas(W,H,draw){var c=cnv(W,H),x=c.getContext('2d');draw(x,W,H);return c}
function wrapLines(x,t,mw){var w=String(t).split(' '),L=[],line='';w.forEach(function(s){var tt=line?line+' '+s:s;if(x.measureText(tt).width>mw&&line){L.push(line);line=s}else line=tt});if(line)L.push(line);return L}
function signCanvas(kick,title,desc){return textCanvas(1024,512,function(x,W,H){x.clearRect(0,0,W,H);x.textAlign='center';x.fillStyle='#fff';
 x.font='500 30px Jost,Helvetica,Arial,sans-serif';if(x.letterSpacing!==undefined)x.letterSpacing='7px';x.fillText(String(kick).toUpperCase(),W/2,96);if(x.letterSpacing!==undefined)x.letterSpacing='0px';
 var fs=118;x.font='italic 500 '+fs+'px "Cormorant Garamond",Georgia,serif';var L=wrapLines(x,title,W-90);while(L.length>2&&fs>64){fs-=10;x.font='italic 500 '+fs+'px "Cormorant Garamond",Georgia,serif';L=wrapLines(x,title,W-90)}
 var y=118+fs*.92;L.slice(0,2).forEach(function(l){x.fillText(l,W/2,y);y+=fs*1.02});
 if(desc){x.font='italic 400 34px "Cormorant Garamond",Georgia,serif';wrapLines(x,desc,W-200).slice(0,2).forEach(function(l,i){x.fillText(l,W/2,y-fs*.3+16+i*42)})}})}
function sign(S,z,y,kick,title,desc,o){o=o||{};RIGID.push({kind:'sign',sec:S.i,x:o.x||0,y:y,z:z,ry:o.ry||0,w:o.w||4.4,h:(o.w||4.4)/2,draw:function(){return signCanvas(kick,title,desc)},col:o.col||'#ffffff',glow:o.glow==null?1.5:o.glow,ink:!!o.ink})}

/* ---------- the pieces every hall shares ---------- */
var CM=null;
function commonMats(){if(CM)return CM;
 CM={marble:M({col:'#efe9f5',pat:'marble',a:'#f4eefa',b:'#b9a9d6',uvs:[1.1,1.1]}),gold:M({col:'#d9b45c',metal:1,glow:.0}),
  neonC:M({a:'#35f2ff',glow:3.2}),neonM:M({a:'#ff3df0',glow:3.2}),goldL:M({a:'#ffcf6a',glow:2.2}),neonY:M({a:'#ffd84a',glow:2.6}),neonW:M({a:'#fff6e6',glow:2.4}),
  lamp:M({a:'#fff1d6',glow:1.7})};
 return CM}
/* the wall behind each painting: a plain panel, so nothing busy sits next to the picture. It is part of the rigid frame, so it
   stays flat even where the hall is turning. col = its colour. */
function hangLights(S,L,col,pow){S.hangs.forEach(function(h){var x=h.side*(S.W-1.25),y=Math.min(S.H-.25,CY+1.9);L.add([x,y,h.z],v3.sc(col||[1,.9,.74],pow||1.5),2.3,[h.side*.55,-.83,0,.25,.8])})}
function titleSign(S,o){o=o||{};var kick=S.name+(S.coll!=null?' · Collection '+roman(S.coll):''),t=S.title||S.name;sign(S,S.z0-(o.dz||9),o.y||Math.min(S.H-1.2,2.7),S.title?kick:'Pam’s Gallery',t,S.desc,{w:Math.min(o.w||4.4,S.W*2-1),col:o.col,glow:o.glow,ink:o.ink})}

/* ---------- the Courtyard: a checkered terrace on a mirror lake, floating columns, and the great door in royal purple and gold ---------- */
function facade(S,z,nz,o){   // a tall wall right across the world with a great arched door: rings of royal purple and gold, stepping in to the door (December 2026: Pam's entrance in regal colours, no rainbow)
 var dw=o.dw,dh=o.dh,Wd=170,Hh=7.2,wall=M({pat:'stripeU',a:'#35185e',b:'#22103f',uvs:[2.2,1]}),i;box(commonMats().gold,B0,[0,Hh+.1,z],[2*Wd,.2,.5]);tube(commonMats().goldL,[-Wd,Hh+.26,z],[Wd,Hh+.26,z],.04);
 wallZ(wall,z,-Wd,-dw,0,Hh,nz);wallZ(wall,z,dw,Wd,0,Hh,nz);wallZ(wall,z,-dw,dw,dh,Hh,nz);
 var rings=[M({a:'#ffd98a',glow:.9}),M({col:'#3b1670'}),commonMats().gold,M({col:'#4a1d8c'}),commonMats().gold,M({col:'#2c0f58'}),commonMats().goldL],r0=dw,hs=dh-dw;   // from the door outwards: a lit gold lining, purple, gold, purple, gold, deep purple, a glowing gold edge
 rings.forEach(function(m,k){var t=.42,r=r0+k*t;arch(m,0,z+nz*(.5-k*.07)/2,2*r,hs+r,t,.5-k*.07,{seg:22})})}
function buildCourt(S){var C=commonMats(),L=Lset([[.5,.46,.78],[.2,.16,.36]]),z0=S.z0,z1=S.z1,W=S.W;
 var floor=M({pat:'checker',a:'#0b0a14',b:'#e9e4f2',uvs:[1.5,1.5],floor:{aA:.5,aB:.9,sheen:.35}}),lake=M({a:'#070a1c',pat:'flat',floor:{aA:.34,aB:.34,sheen:.5,water:1},big:1});
 slabY(floor,0,-W,W,z1,z0+3,1);
 slabY(lake,0,-420,-W,z1,z0+420,1);slabY(lake,0,W,420,z1,z0+420,1);slabY(lake,0,-W,W,z0+3,z0+420,1);
 // an edge of gold light round the terrace
 tube(C.goldL,[-W,.03,z0+3],[-W,.03,z1],.03);tube(C.goldL,[W,.03,z0+3],[W,.03,z1],.03);tube(C.goldL,[-W,.03,z0+3],[W,.03,z0+3],.03);
 facade(S,z1,1,{dw:S.dOut[0],dh:S.dOut[1]});
 // two rows of columns that have come loose from the ground
 var cm=M({col:'#f1ecf8',pat:'marble',a:'#f6f1fb',b:'#a99bcf',uvs:[.9,.9]});
 [[-5.6,-5.5,.0,0],[5.6,-5.5,.28,.9],[-5.6,-11,.42,1.6],[5.6,-11,.0,0],[-5.6,-16.5,.16,-.8],[5.6,-16.5,.55,2.2]].forEach(function(q,i){column(cm,q[0],z0+q[1],5.2,.36,{y0:q[2],turn:q[3],ring:q[2]?C.goldL:null,cap:cm});
  L.add([q[0]*.7,3.2,z0+q[1]],[.5,.42,.9],5)});
 L.add([0,4.5,z1+2],[1.5,1.15,.75],9).add([0,2.2,z0-4],[.5,.5,.85],8);
 // pedestals for Pam's two figures, either side of the door
 [-3.3,3.3].forEach(function(px,i){lathe(cm,B([px,0,z1+3.2]),[0,0,0],[[.36,0],[.36,.06],[.3,.1],[.25,.16],[.25,.86],[.3,.92],[.36,.96],[.36,1],[0,1]],40);SOLIDS.push({x:px,z:z1+3.2,r:.55});
  RIGID.push({kind:'statue',sec:S.i,name:i?'statue-blue-v2':'statue-yellow-v2',x:px,y:1,z:z1+3.2,ry:i?-.5:.45,tall:i?1.15:.64})});
 doorway(floor,M({a:'#fff3d0',glow:1.6}),z1,z1-TH,S.dOut[0],S.dOut[1]);
 flush(S,L,{dz:2,dxy:1.2})}

/* ---------- the Twisting Hall: a striped hall that turns like a corkscrew between the paintings ---------- */
function buildTwist(S){var C=commonMats(),L=Lset([[.34,.3,.5],[.16,.13,.26]]),z0=S.z0,z1=S.z1,W=S.W,H=S.H,z;
 var floor=M({pat:'checker',a:'#08070f',b:'#efeaf6',uvs:[1.1,1.1],floor:{aA:.5,aB:.9,sheen:.3}}),wall=M({pat:'stripeU',a:'#f0ebf7',b:'#15102c',uvs:[1.1,1]}),ceil=M({pat:'stripeV',a:'#f0ebf7',b:'#15102c',uvs:[1,1.1]}),rib=M({col:'#d9b45c',metal:1});
 shell(S,floor,wall,ceil);
 // four lines of light along the corners: they show the hall turning
 [[-1,0,C.neonC],[1,0,C.neonC],[-1,1,C.neonM],[1,1,C.neonM]].forEach(function(q){tube(q[2],[q[0]*(W-.045),q[1]?H-.045:.045,z0],[q[0]*(W-.045),q[1]?H-.045:.045,z1],.04)});
 // gilded ribs and soft ceiling lights, in the stretches between paintings
 for(z=z0-2;z>z1+1;z-=2){var near=S.hangs.some(function(h){return Math.abs(h.z-z)<1.9});
  if(!near){box(rib,B0,[-W+.05,H/2,z],[.1,H,.16]);box(rib,B0,[W-.05,H/2,z],[.1,H,.16]);box(rib,B0,[0,H-.05,z],[2*W,.1,.16])}
  if(Math.round((z0-z)/2)%2===0){quadL(C.lamp,B0,[0,H-.012,z-1],[1,0,0],[0,0,1],.7,.28,[0,-1,0]);L.add([0,H-.5,z-1],[.75,.68,1.0],3.4)}}
 hangLights(S,L);titleSign(S,{dz:5.2,w:3.2,y:2.5});
 doorway(floor,rib,z1,z1-TH,S.dOut[0],S.dOut[1]);
 flush(S,L,{dz:.5,dxy:.8})}

/* ---------- the Cloud Room: walls and ceiling of drifting sky, a floor like still water, white arches and stairs to nowhere ---------- */
function buildCloud(S){var C=commonMats(),L=Lset([[1.02,1.04,1.1],[.62,.7,.86]]),z0=S.z0,z1=S.z1,W=S.W,H=S.H;
 var sky=M({pat:'clouds',a:'#2f7fd6',b:'#bfe3ff',uvs:[7,7],unlit:1}),floor=M({a:'#0a2a55',b:'#0a2a55',pat:'flat',floor:{aA:.3,aB:.3,sheen:.55,water:1}}),white=M({col:'#fbfbff',pat:'flat',a:'#fbfbff'});
 shell(S,floor,sky,sky);
 // white arches across the room, a white frame round each doorway, and steps that climb to a door in the sky
 var n=Math.max(2,Math.round(S.len/9)),i;for(i=1;i<n;i++){var az=z0-S.len*i/n;arch(white,0,az,5.2,4.9,.5,.6);SOLIDS.push({x:-2.85,z:az,r:.42},{x:2.85,z:az,r:.42})}
 arch(white,0,z0-.14,S.dIn[0]*2,S.dIn[1],.34,.28);arch(white,0,z1+.14,S.dOut[0]*2,S.dOut[1],.34,.28);
 var sz=z1+5.5,sx=-(W-1.1);steps(white,[sx,0,sz+3.3],0,11,1.7,.3,.6,true);box(white,B0,[sx,1.65,sz-3.6],[1.7,3.3,.8]);SOLIDS.push({x:sx,z:sz+2.2,r:1},{x:sx,z:sz,r:1.1},{x:sx,z:sz-2.2,r:1.1},{x:sx,z:sz-3.6,r:1});
 archPanel(M({a:'#fff8e0',glow:1.5}),sx,3.3,sz-3.6+.41,1.1,2.3,1,{z:1});
 ell(white,B([W-1.6,.55,z0-3.2]),[0,0,0],[.55,.55,.55],16);ell(white,B([W-2.4,.3,z0-2.2]),[0,0,0],[.3,.3,.3],12);SOLIDS.push({x:W-1.6,z:z0-3.2,r:.65});
 L.add([0,H-1,(z0+z1)/2],[.3,.3,.3],12);hangLights(S,L,[1,.95,.85],.5);titleSign(S,{col:'#1d3f86',ink:1,y:3.1});
 doorway(floor,white,z1,z1-TH,S.dOut[0],S.dOut[1]);
 flush(S,L,{dz:2,dxy:1.2})}

/* ---------- the Hall of Doors: a winding mint-green hall, a red door opposite every painting ---------- */
function buildDoors(S){var C=commonMats(),L=Lset([[.5,.62,.52],[.2,.3,.24]]),z0=S.z0,z1=S.z1,W=S.W,H=S.H,z,j=0;
 var floor=M({pat:'checker',a:'#0e2a1e',b:'#e8f3df',uvs:[.8,.8],floor:{aA:.55,aB:.9,sheen:.3}}),wall=M({col:'#8fcfae',pat:'dado',a:'#9ad6b6',b:'#4f9d7c',uvs:[1,1]}),ceil=M({col:'#b9e6cf'}),
  Ms={frame:M({col:'#f3ead2'}),leaf:M({col:'#d12b2b'}),knob:M({col:'#e2bd5a',metal:1}),glow:M({a:'#fff0b8',glow:2.2})},trim=M({col:'#f3ead2'});
 shell(S,floor,wall,ceil);
 // an arch across the hall between bays, a round lamp over each bay, and a red door facing every painting
 S.hangs.forEach(function(h,i){door(Ms,S,-h.side,h.z,{open:i%3===1?.5:0});
  ell(C.lamp,B([0,H-.02,h.z]),[0,0,0],[.34,.07,.34],12);L.add([0,H-.6,h.z],[1,.92,.74],3.3);
  var az=h.z+(S.hangs[i-1]?(S.hangs[i-1].z-h.z)/2:2.6);arch(trim,0,az,2*W-.5,H-.12,.25,.3,{seg:14,ry:1.05})});
 for(z=z0-1.5;z>z1;z-=3.2)L.add([0,H-.5,z],[.4,.5,.42],3);
 // the way out is the yellow door
 var yl=M({col:'#ffd23d',a:'#ffd23d',glow:.5});box(yl,B0,[-S.dOut[0]-.09,S.dOut[1]/2,z1+.05],[.18,S.dOut[1],.1]);box(yl,B0,[S.dOut[0]+.09,S.dOut[1]/2,z1+.05],[.18,S.dOut[1],.1]);box(yl,B0,[0,S.dOut[1]+.09,z1+.05],[2*S.dOut[0]+.36,.18,.1]);
 hangLights(S,L,[1,.9,.72],1.2);titleSign(S,{dz:7,y:2.4,w:2.7,col:'#0f3d2c',ink:1});
 doorway(floor,yl,z1,z1-TH,S.dOut[0],S.dOut[1]);
 flush(S,L,{dz:.55,dxy:.8})}

/* ---------- the Starlit Arches: a tall dark nave open to the stars, columns and arches, a floor of lit lines ---------- */
function buildStars(S){var C=commonMats(),L=Lset([[.22,.2,.4],[.1,.08,.2]]),z0=S.z0,z1=S.z1,W=S.W,H=S.H;
 var floor=M({pat:'grid',a:'#06040f',b:'#ff3df0',uvs:[1.2,1.2],floor:{aA:.46,aB:1,sheen:.4}}),wall=M({col:'#191233',pat:'flat',a:'#191233'}),stars=M({pat:'stars',a:'#050312',b:'#3a1a6a',uvs:[5,5],unlit:1}),
  cm=M({col:'#e9e3f6',pat:'marble',a:'#efe9fa',b:'#8f7fc0',uvs:[.9,.9]}),winG=M({a:'#b98cff',glow:2.4});
 shell(S,floor,wall,stars);
 // a tall arched window of stars opposite every painting, columns between the bays, and an arch of light over each pair of columns
 S.hangs.forEach(function(h,i){var x=-h.side*(W-.02);archPanel(stars,x,.7,h.z,2.2,5,h.side);
  var k,r=1.1,hs=.7+5-r;tube(winG,[x,.7,h.z-r],[x,hs,h.z-r],.025);tube(winG,[x,.7,h.z+r],[x,hs,h.z+r],.025);tube(winG,[x,.7,h.z-r],[x,.7,h.z+r],.025);
  for(k=0;k<12;k++){var a0=Math.PI*k/12,a1=Math.PI*(k+1)/12;tube(winG,[x,hs+Math.sin(a0)*r,h.z+Math.cos(a0)*r],[x,hs+Math.sin(a1)*r,h.z+Math.cos(a1)*r],.025)}
  L.add([x*.8,3,h.z],[.5,.34,.9],3.6);
  var cz=h.z+(S.hangs[i-1]?(S.hangs[i-1].z-h.z)/2:2.5);column(cm,-(W-.5),cz,5.4,.3,{cap:cm});column(cm,W-.5,cz,5.4,.3,{cap:cm});arch(C.neonW,0,cz,2*W-1.6,H-.3,.07,.07,{seg:20})});
 // a great eye over the way out
 RIGID.push({kind:'eye',sec:S.i,x:0,y:5.2,z:z1+.03,ry:0,w:3.6,h:3.6});
 L.add([0,5,z1+2.5],[.9,.5,1.2],6);L.add([0,3,z0-3],[.4,.3,.8],6);
 hangLights(S,L,[1,.9,.76],1.5);titleSign(S,{y:3.4});
 doorway(floor,winG,z1,z1-TH,S.dOut[0],S.dOut[1]);
 flush(S,L,{dz:2,dxy:.9})}

/* ---------- the Stair Room: ultramarine walls, red stairs that climb to red doorways high in the wall ---------- */
function buildStairs(S){var C=commonMats(),L=Lset([[.5,.52,.9],[.2,.2,.42]]),z0=S.z0,z1=S.z1,W=S.W,H=S.H;
 var floor=M({pat:'checker',a:'#0a1030',b:'#dfe6ff',uvs:[1.3,1.3],floor:{aA:.5,aB:.9,sheen:.3}}),wall=M({col:'#2440c8',pat:'flat',a:'#2440c8'}),ceil=M({pat:'clouds',a:'#2f7fd6',b:'#d6ecff',uvs:[8,8],unlit:1}),
  red=M({col:'#e2372b'}),glow=M({a:'#ffe9c2',glow:1.7});
 shell(S,floor,wall,ceil);
 S.hangs.forEach(function(h,i){var x=-h.side*(W-.55),top=3.0,n=10,run=.42,zs=h.z+n*run/2;   // opposite each painting: a flight along the wall, up to a red arch with light behind it
  steps(red,[x,0,zs],0,n,1.1,top/n,run,true);box(red,B0,[x,top/2,zs-n*run-.55],[1.1,top,1.1]);
  archPanel(glow,-h.side*(W-.015),top,zs-n*run-.55,.95,2.1,h.side);arch(red,-h.side*(W-.07),zs-n*run-.55,.95,2.1+top,.16,.14);
  for(var k=0;k<5;k++)SOLIDS.push({x:x,z:zs-k*1.2,r:.75});L.add([x*.6,4,h.z],[.55,.5,.9],4)});
 L.add([0,H-1.2,(z0+z1)/2],[.5,.5,.6],10);
 hangLights(S,L,[1,.9,.76],1.2);titleSign(S,{y:3.4});
 doorway(floor,red,z1,z1-TH,S.dOut[0],S.dOut[1]);
 flush(S,L,{dz:2,dxy:.9})}

/* ---------- the Ripple Room: a white room whose floor and ceiling run with red ripples ---------- */
function buildRipple(S){var C=commonMats(),L=Lset([[.96,.94,.98],[.6,.56,.62]]),z0=S.z0,z1=S.z1,W=S.W,H=S.H;
 var floor=M({pat:'squiggle',a:'#f7f4f9',b:'#e2242c',uvs:[1.5,1.5],floor:{aA:.9,aB:.72,sheen:.3}}),wall=M({col:'#f7f4f9',pat:'flat',a:'#f7f4f9'}),ceil=M({pat:'squiggle',a:'#f7f4f9',b:'#e2242c',uvs:[1.5,1.5]}),red=M({col:'#e2242c'});
 shell(S,floor,wall,ceil);
 box(red,{o:[W-1.7,.62,z1+3.2],x:[.8,0,.6],y:[0,1,0],z:[-.6,0,.8]},[0,0,0],[.9,.9,.9]);SOLIDS.push({x:W-1.7,z:z1+3.2,r:.8});
 for(var z=z0-2;z>z1;z-=4)L.add([0,H-.4,z],[.3,.28,.3],4);
 hangLights(S,L,[1,.94,.84],.45);titleSign(S,{col:'#c2141c',ink:1,y:2.8});
 doorway(floor,red,z1,z1-TH,S.dOut[0],S.dOut[1]);
 flush(S,L,{dz:2,dxy:1})}

/* ---------- the Balcony: a terrace over the lake under the moon, with a marble rail and stairs that climb into the sky ---------- */
function buildBalcony(S){var C=commonMats(),L=Lset([[.5,.46,.78],[.2,.16,.36]]),z0=S.z0,z1=S.z1,W=S.W,i;
 var floor=M({pat:'checker',a:'#0b0a14',b:'#e9e4f2',uvs:[1.5,1.5],floor:{aA:.5,aB:.9,sheen:.35}}),lake=M({a:'#070a1c',pat:'flat',floor:{aA:.34,aB:.34,sheen:.5,water:1},big:1}),
  cm=M({col:'#f1ecf8',pat:'marble',a:'#f6f1fb',b:'#a99bcf',uvs:[.9,.9]});
 slabY(floor,0,-W,W,z1,z0,1);slabY(lake,0,-420,-W,z1-420,z0,1);slabY(lake,0,W,420,z1-420,z0,1);slabY(lake,0,-W,W,z1-420,z1,1);
 facade(S,z0,-1,{dw:S.dIn[0],dh:S.dIn[1]});
 // the rail: little turned balusters under a marble handrail, round three sides
 function rail(a,b){var d=v3.sub(b,a),l=Math.hypot(d[0],d[2]),n=Math.max(2,Math.round(l/.36)),k;box(cm,aim(v3.add(v3.sc(v3.add(a,b),.5),[0,1.0,0]),d),[0,0,0],[.2,l,.11]);box(cm,aim(v3.add(v3.sc(v3.add(a,b),.5),[0,.05,0]),d),[0,0,0],[.22,l,.1]);
  for(k=0;k<=n;k++){var p=v3.add(a,v3.sc(d,k/n));lathe(cm,B([p[0],.1,p[2]]),[0,0,0],[[.05,0],[.075,.12],[.085,.26],[.05,.5],[.04,.62],[.055,.8],[.05,.85]],10)}}
 rail([-W,0,z0-.6],[-W,0,z1]);rail([W,0,z0-.6],[W,0,z1]);rail([-W,0,z1],[-2.2,0,z1]);rail([2.2,0,z1],[W,0,z1]);
 // out through the gap in the rail: stairs that climb away over the water, each step floating by itself
 var st=M({col:'#fbfbff',pat:'flat',a:'#fbfbff'});for(i=0;i<26;i++)box(st,B0,[Math.sin(i*.16)*1.2,.12+i*.3,z1-1-i*.72],[2.6-i*.03,.12,.5]);
 [[-5.6,-6],[5.6,-6],[-5.6,-13],[5.6,-13]].forEach(function(q,i){column(cm,q[0],z0+q[1],5,.34,{y0:i%2?.34:0,turn:i,ring:i%2?C.neonC:null,cap:cm});L.add([q[0]*.7,3,z0+q[1]],[.5,.42,.9],5)});
 tube(C.neonM,[-W,.03,z0],[-W,.03,z1],.03);tube(C.neonM,[W,.03,z0],[W,.03,z1],.03);
 L.add([0,4.5,z0-2],[1.4,.9,1.2],9).add([0,3,z1+3],[.5,.5,.9],9);
 flush(S,L,{dz:2,dxy:1.2})}

var BUILDERS={court:buildCourt,twist:buildTwist,cloud:buildCloud,doors:buildDoors,stars:buildStars,stairs:buildStairs,ripple:buildRipple,balcony:buildBalcony};
function buildWorld(){OUT.length=0;RIGID.length=0;SOLIDS.length=0;
 SECS.forEach(function(S,i){var P=SECS[i-1],N=SECS[i+1],big=function(a,b){return a&&b&&(a.kind==='twist'||b.kind==='twist'||a.open||b.open)};
  S.dIn=P?P.dOut:[1.6,3.2];S.dOut=N?(big(S,N)?[1.75,3.4]:[1.55,3.15]):[1.6,3.2]});
 SECS.forEach(function(S){BUILDERS[S.kind](S)})}

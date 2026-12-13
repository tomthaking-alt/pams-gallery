/* ---------- the plan: which rooms there are, and which painting hangs where ----------
   The walk: the Courtyard -> one room for each collection (the Twisting Hall first, then the Cloud Room, the Hall of Doors,
   the Starlit Arches, the Stair Room, the Ripple Room, then round again) -> the Balcony. Paintings that are in no collection
   hang together in a last room, 'New from the studio', so nothing Pam adds is ever left out. (There is no 'This Month's
   Favourites' any more: Pam's choice, December 2026. Each painting hangs once.)
   Rooms grow with the number of paintings, so Pam can add works and collections from her dashboard without touching this. */
var SCALE=1.7,CY=1.66,TH=.7;            // paintings are shown at 1.7 x their catalogue size; the height of their middle; wall thickness between rooms
var SECS=[],HANGS=[],STOPS=[];
/* each kind of room: W = half its width, H = height, bay = wall space per painting, lead = clear floor at each end */
var KINDS={
 twist:{name:'The Twisting Hall',W:2.2,H:4.0,bay:9.5,lead:9,min:46},
 cloud:{name:'The Cloud Room',W:6.2,H:6.4,bay:4.4,lead:5,min:24},
 doors:{name:'The Hall of Doors',W:2.3,H:3.5,bay:5.2,lead:5,min:30},
 stars:{name:'The Starlit Arches',W:4.2,H:7.6,bay:5.0,lead:5.5,min:28},
 stairs:{name:'The Stair Room',W:6.0,H:7.0,bay:4.6,lead:5,min:24},
 ripple:{name:'The Ripple Room',W:5.0,H:4.4,bay:4.2,lead:4.5,min:22}};
var ROOMS=['twist','cloud','doors','stars','stairs','ripple'];
/* a painting's size on the wall. Paintings hang as bare canvases (no frames in the world), so w,h = ow,oh; the two pairs are
   kept because the rest of the code speaks of a painting's 'outer' size */
function frameSize(k){var p=ART[k],w=Math.max(.2,p.w*SCALE),h=Math.max(.2,p.h*SCALE);return{w:w,h:h,ow:w,oh:h}}
function planWorld(){var z=0,i;SECS.length=0;HANGS.length=0;
 function add(o){o.i=SECS.length;o.z0=z;o.z1=z-o.len;z=o.z1-TH;o.hangs=[];SECS.push(o);return o}
 function hall(kind,o){var K=KINDS[kind],works=(o.works||[]).filter(function(k){return ART[k]}),soon=Math.min(o.soon||0,2),n=works.length+soon,len=Math.max(K.min,2*K.lead+K.bay*n);
  var S=add({id:o.id,kind:kind,name:K.name,title:o.title||'',desc:o.desc||'',coll:o.coll==null?null:o.coll,W:K.W,H:K.H,len:len,nsoon:o.soon||0}),bay=(len-2*K.lead)/Math.max(1,n);
  for(var j=0;j<n;j++){var k=j<works.length?works[j]:null,side=j%2?1:-1,zz=S.z0-K.lead-bay*(j+.5),sz=k==null?{w:.95,h:1.33,ow:.95,oh:1.33}:frameSize(k),fit=Math.min(1,(K.H-.8)/sz.oh,(2*bay-1)/sz.ow);   // a very large work is shown a little smaller, so it always fits its wall
   var h={k:k,soon:k==null,sec:S.i,side:side,z:zz,w:sz.w*fit,h:sz.h*fit,ow:sz.ow*fit,oh:sz.oh*fit,y:Math.max(CY,sz.oh*fit/2+.32),i:HANGS.length};HANGS.push(h);S.hangs.push(h)}
  return S}
 var inColl={};COLLECTIONS.forEach(function(c){c.works.forEach(function(k){inColl[k]=1})});
 var loose=ART.map(function(p,k){return k}).filter(function(k){return !inColl[k]});
 add({id:'court',kind:'court',name:'The Courtyard',W:9,H:0,len:22,open:true});
 var groups=[];COLLECTIONS.forEach(function(c,ci){if(c.works.some(function(k){return ART[k]})||c.soon>0)groups.push({id:'c'+ci,coll:ci,title:c.t,desc:c.d,works:c.works,soon:c.soon})});
 if(loose.length)groups.push({id:'new',title:siteT('newart.title')||'New from the studio',desc:'',works:loose});
 if(!groups.length)groups.push({id:'twist',title:'',desc:'',works:[]});   // a gallery with nothing in it yet still has its hall
 groups.forEach(function(g,gi){hall(ROOMS[gi%ROOMS.length],g)});
 add({id:'balcony',kind:'balcony',name:'The Balcony',W:9,H:0,len:20,open:true});
 /* the path's shape: the Twisting Hall turns one full turn about its own middle; the Hall of Doors winds from side to side.
    Paintings (and their panels and plaques) are rigid and flat, so wherever one hangs the hall must be level and straight:
    the Twisting Hall turns only between paintings, and the Hall of Doors' winding pauses along each one. */
 HEADS.length=0;TWISTS.length=0;
 SECS.forEach(function(S){var s0=-S.z0,s1=-S.z1;
  if(S.kind==='twist'){   // one whole turn, made between the paintings: the hall is level and still wherever a painting hangs
   var fl=[];S.hangs.map(function(h){var r=Math.max(1.35,h.ow/2+.89);return[-h.z-r,-h.z+r]}).sort(function(p,q){return p[0]-q[0]}).forEach(function(f){var l=fl[fl.length-1];if(l&&f[0]<=l[1]+2)l[1]=Math.max(l[1],f[1]);else fl.push(f)});   // level along the whole panel and plaque of each painting (two close together share one level stretch)
   var kn=[[s0+6,0]],nr=fl.length+1;   // (the first six metres stay level: the hall's name hangs there)
   fl.forEach(function(f,j){var a=Math.PI*2*(j+1)/nr;kn.push([f[0],a],[f[1],a])});kn.push([s1-2,Math.PI*2]);
   TWISTS.push({s0:s0+6,s1:s1-2,f:function(u){var s=s0+6+u*(s1-s0-8);for(var j=0;j<kn.length-1;j++)if(s<=kn[j+1][0])return kn[j][1]+(kn[j+1][1]-kn[j][1])*sm(kn[j][0],kn[j+1][0],s);return Math.PI*2}})}
  if(S.kind==='doors'){   // right, left, right, and straight again at both ends. The winding pauses along each painting (its panel and name plaque too), so the wall there is straight and the curve never cuts into them
   var a=s0+2,b=s1-2,run=[];S.hangs.map(function(h){var r=h.ow/2+.89;return[Math.max(a,-h.z-r),Math.min(b,-h.z+r)]}).sort(function(p,q){return p[0]-q[0]}).forEach(function(f){var l=run[run.length-1];if(l&&f[0]<=l[1]+1)l[1]=Math.max(l[1],f[1]);else run.push(f)});   // the straight stretches (two close together share one): the panel reaches .28 m past one side of the painting and .84 m past the other (the plaque's side)
   var moved=function(s){var m=s-a;run.forEach(function(f){if(s>f[0])m-=Math.min(s,f[1])-f[0]});return m},Lm=moved(b);   // how much of the winding has been walked by s: it stands still along each straight stretch
   var wind=function(s){var u=Lm>.5?moved(s)/Lm:0;return .62*Math.sin(u*Math.PI*3)*Math.sin(u*Math.PI)},bend=0,t;
   for(t=a;t<b;t+=.05)bend=Math.max(bend,Math.abs(wind(t+.05)-wind(t))/.05);var k=bend>.25?.25/bend:1;   // no bend tighter than 4 m across (the hall is 4.6 m wide): a hall crowded with large paintings winds more gently
   HEADS.push({s0:a,s1:b,f:function(u){return k*wind(a+u*(b-a))}})}});
 buildPath(-z+TH)}
/* where to stand to look at a painting, for this screen's shape: close enough that the painting fills most of the height
   of a wide screen (its little plaque still in view beside it), or most of the width of a phone held upright */
function fovFor(as){var deg=as>=1.2?50:as>=.8?58:68;return deg*Math.PI/180}
function standFor(h){var S=SECS[h.sec],as=innerWidth/Math.max(1,innerHeight),vf=fovFor(as),hf=2*Math.atan(Math.tan(vf/2)*as),wide=as>1.05;
 var need=Math.max((h.ow+(wide?1.5:.3))/2/Math.tan(hf/2),(wide?h.oh*1.52+.1:h.oh+1.7)/2/Math.tan(vf/2)),d=clamp(need,1.25,Math.min(5.6,2*S.W-.75));
 return{x:h.side*(S.W-.1-d),z:h.z,yaw:h.side>0?-Math.PI/2:Math.PI/2,pitch:as<.9?-.07:0}}
/* the stops along the walk, in order: places, collection titles and every painting */
function planStops(){STOPS.length=0;
 SECS.forEach(function(S){
  if(S.kind==='court')STOPS.push({sec:S.i,place:1,label:'Welcome',x:0,z:S.z0-6,yaw:0,pitch:0});
  else if(S.kind==='balcony'){STOPS.push({sec:S.i,place:1,label:'The Balcony',x:0,z:S.z0-4,yaw:0,pitch:.05});STOPS.push({sec:S.i,end:1,label:'The Balcony · Enquiries',x:0,z:S.z0-11,yaw:0,pitch:.05})}
  else{STOPS.push({sec:S.i,place:1,coll:S.coll,label:S.name+(S.title?' · <i>'+esc(S.title)+'</i>':''),x:0,z:S.z0-(S.kind==='twist'?1.3:2.2),yaw:0,pitch:0});
   S.hangs.forEach(function(h){if(h.soon)return;var st=standFor(h);st.sec=S.i;st.art=h.k;st.hang=h.i;st.coll=S.coll;st.label='<i>'+esc(ART[h.k].t)+'</i>'+(S.title?' · '+esc(S.title):'');h.stop=STOPS.length;STOPS.push(st)})}})}
function secAt(z){for(var i=0;i<SECS.length;i++)if(z>=SECS[i].z1-TH)return SECS[i];return SECS[SECS.length-1]}

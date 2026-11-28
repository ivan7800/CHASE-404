/** Fictionalized El Carmel district, Barcelona, in 1984. Terrain and streets are original meshes. */
import {Builder} from './geometry.js';
import {ART_PALETTE,ART_SCALE} from './art-direction.js';
import {DISCOVERIES} from './discoveries.js';
import {CONTACTS} from './contacts.js';

const streets=[
 [[-250,210],[-160,210],[-132,168],[-22,168],[5,132],[106,132],[132,96],[232,96]],
 [[-250,48],[-184,48],[-160,12],[-42,12],[-14,-22],[96,-22],[126,-58],[250,-58]],
 [[-232,-112],[-152,-112],[-128,-148],[-28,-148],[-4,-184],[112,-184],[142,-216],[232,-216]],
 [[-205,248],[-205,210],[-160,210],[-176,145],[-176,48],[-176,-64],[-146,-112],[-146,-246]],
 [[-22,168],[-46,88],[-24,12],[-24,-78],[-4,-148],[-4,-184],[-4,-245]],
 [[154,100],[154,8],[132,-58],[132,-118],[164,-184],[164,-215],[164,-216],[196,-150],[216,-120]],
 [[232,96],[240,-58],[216,-120],[216,-216]],
 [[-240,120],[-180,120],[-128,168]],
 [[-176,-64],[-90,-64],[-42,12]],
 [[-24,-78],[55,-78],[96,-22]],
 [[132,-118],[216,-120]],
 // Fase 4.1: corredor ficticio hacia el Guinardó, conectado a los viales del Carmel.
 [[-205,248],[-205,300],[-150,300],[-150,375],[-50,375],[45,375],[100,420]],
 [[-46,248],[-46,300],[-150,300]],
 [[-46,300],[45,300],[45,375]],
 [[154,100],[185,165],[185,300],[45,300]],
 // Fase 4.2: conexión oeste, recorrido ficticio de Gràcia por calles de pendiente menor.
 [[-250,48],[-335,48],[-410,80],[-480,80],[-535,115]],
 [[-250,210],[-335,210],[-410,165],[-480,165],[-535,115]],
 [[-410,80],[-410,165]],
 [[-335,48],[-335,210]],
 // Fase 4.3: Eixample condensado. Trama de avenidas al suroeste de Gràcia.
 [[-535,115],[-625,115],[-700,115],[-785,115],[-875,115]],
 [[-535,115],[-535,-5],[-625,-5],[-700,-5],[-785,-5],[-875,-5]],
 [[-625,115],[-625,-5],[-625,-125]],
 [[-700,115],[-700,-5],[-700,-125]],
 [[-785,115],[-785,-5],[-785,-125]],
 [[-875,115],[-875,-5],[-875,-125]],
 [[-625,-125],[-700,-125],[-785,-125],[-875,-125]],
 [[-535,-5],[-535,-125],[-625,-125]],
 // Fase 4.4: corredor hacia el puerto industrial, continuación sur del Eixample.
 [[-875,-125],[-875,-230],[-875,-340],[-875,-450],[-875,-555]],
 [[-785,-125],[-785,-230],[-785,-340],[-785,-450],[-785,-555]],
 [[-700,-125],[-700,-230],[-700,-340],[-700,-450],[-700,-555]],
 [[-875,-340],[-785,-340],[-700,-340]],
 [[-875,-450],[-785,-450],[-700,-450]],
 [[-875,-555],[-785,-555],[-700,-555]],
 [[-700,-230],[-625,-230],[-625,-125]],
 // Fase 4.5: acceso ficticio a Montjuïc desde los muelles, curvas y subida panorámica.
 [[-875,-450],[-990,-450],[-1090,-485],[-1190,-540],[-1285,-525],[-1360,-460]],
 [[-875,-555],[-975,-595],[-1075,-650],[-1200,-680],[-1300,-620],[-1285,-525]],
 [[-1360,-460],[-1425,-390],[-1390,-305],[-1305,-275],[-1220,-330],[-1190,-540]],
 [[-1090,-485],[-1075,-650]],
 [[-1300,-620],[-1420,-660],[-1510,-610]]
];
const streetProfiles=Object.freeze(streets.map((_,index)=>Object.freeze(index<3?{roadHalf:5.8,sidewalkHalf:8.1}:index<11?{roadHalf:4.6,sidewalkHalf:6.6}:index>=15&&index<=18?{roadHalf:5.2,sidewalkHalf:7.6}:null)));
export const CITY=Object.freeze({name:'EL CARMEL',year:1984,streets:Object.freeze(streets.map(s=>Object.freeze(s.map(p=>Object.freeze(p))))),streetProfiles,bounds:1750,roadHalf:10.2,sidewalkHalf:14.2,viewpoint:[214,-122]});
export const CARMEL_PILOT_BLOCKS=Object.freeze([
 Object.freeze({id:'carmel-pilot-1',minX:160,maxX:240,minZ:0,maxZ:80}),
 Object.freeze({id:'carmel-pilot-2',minX:160,maxX:240,minZ:80,maxZ:160}),
 Object.freeze({id:'carmel-pilot-3',minX:160,maxX:240,minZ:160,maxZ:240})
]);
export const CARMEL_PILOT_STAIRS=Object.freeze([
 Object.freeze({x1:170,z1:90,x2:170,z2:130}),
 Object.freeze({x1:170,z1:130,x2:170,z2:170}),
 Object.freeze({x1:170,z1:170,x2:170,z2:210})
]);
export const CARMEL_PILOT_IRON=Object.freeze([73,83,79]);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function streetProfile(index){return CITY.streetProfiles[index]||{roadHalf:CITY.roadHalf,sidewalkHalf:CITY.sidewalkHalf};}

export function cityElevation(x,z){
 const hill=(cx,cz,amp,spread)=>amp*Math.exp(-((x-cx)**2+(z-cz)**2)/(2*spread*spread));
 return hill(182,-138,46,195)+hill(-92,54,15,155)+hill(-1340,-420,58,245);
}
export function cityStartPose(){return {x:5,z:132,yaw:Math.PI/2};}

const streetSegments=CITY.streets.flatMap((path,street)=>path.slice(1).map((b,segment)=>{
 const [x,z]=path[segment],dx=b[0]-x,dz=b[1]-z,len2=dx*dx+dz*dz;
 const len=Math.sqrt(len2);
 return {x,z,dx,dz,len2,tx:dx/len,tz:dz/len,street,segment,...streetProfile(street)};
}));

export function nearestStreet(x,z){
 let best=null,bestX=0,bestZ=0,minSquared=Infinity;
 for(const segment of streetSegments){
  const {x:sx,z:sz,dx,dz,len2}=segment;
  const t=clamp(((x-sx)*dx+(z-sz)*dz)/len2,0,1);
  const px=sx+dx*t,pz=sz+dz*t,squared=(x-px)**2+(z-pz)**2;
  if(!best||squared<minSquared){
   best=segment;bestX=px;bestZ=pz;minSquared=squared;
  }
 }
 const {tx,tz,street,segment,roadHalf,sidewalkHalf}=best;
 return {distance:Math.sqrt(minSquared),x:bestX,z:bestZ,tx,tz,nx:tz,nz:-tx,street,segment,roadHalf,sidewalkHalf};
}


const palette=[
 {wall:[191,166,137],roof:[112,82,67]}, {wall:[175,181,171],roof:[93,103,101]},
 {wall:[202,188,154],roof:[151,89,65]}, {wall:[155,167,174],roof:[78,94,105]},
 {wall:[195,157,120],roof:[118,77,57]}
];
// Landmark plots shared by geometry and every facade detail pass.
const eixamplePlotX=i=>-660-i*77-(i===2?7:i===3?36:0);
const portWarehouseZ=i=>-265-Math.floor(i/2)*102+(i===4?-21:i===6?40:0);
const xyz=(x,z,y=cityElevation(x,z))=>[x,y,z];
// Road and terrain surfaces always face the sky, regardless of strip direction.
function surfaceQuad(g,a,b,c,d,color,offset=.17){
 const points=[a,b,c,d].map(([x,z])=>xyz(x,z,cityElevation(x,z)+offset));
 const winding=(b[1]-a[1])*(c[0]-a[0])-(b[0]-a[0])*(c[1]-a[1]);
 if(winding<0)g.quad(points[0],points[3],points[2],points[1],color);
 else g.quad(...points,color);
}
const ASPHALT_LEVEL=.32, WALK_LEVEL=.40;
function roadStrip(g,a,b,lo,hi,color,level){
 const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),nx=dz/len,nz=-dx/len,steps=Math.ceil(len/8);
 for(let i=0;i<steps;i++){
  const t0=i/steps,t1=(i+1)/steps,c0=[a[0]+dx*t0,a[1]+dz*t0],c1=[a[0]+dx*t1,a[1]+dz*t1];
  surfaceQuad(g,[c0[0]+nx*lo,c0[1]+nz*lo],[c1[0]+nx*lo,c1[1]+nz*lo],[c1[0]+nx*hi,c1[1]+nz*hi],[c0[0]+nx*hi,c0[1]+nz*hi],color,level);
 }
}
function boxAt(g,x,z,w,h,d,color,ground=cityElevation(x,z)){g.box(x,ground+h/2,z,w,h,d,color);}
// Glazing lies on an opaque wall. One outward-facing quad keeps the same
// street-facing silhouette and lighting normal without five hidden faces.
function facadePane(g,x,y,z,span,height,axis,side,color){
 const a=axis==='x'?[x,y-height/2,z+span/2]:[x-span/2,y-height/2,z];
 const b=axis==='x'?[x,y-height/2,z-span/2]:[x+span/2,y-height/2,z];
 const c=[b[0],y+height/2,b[2]],d=[a[0],y+height/2,a[2]];
 if(side<0)g.quad(b,a,d,c,color);else g.quad(a,b,c,d,color);
}

function buildHillside(g){
 const ground=[88,104,76],stone=[127,119,100];
 // A tessellated hillside gives the winding road sections a visible elevation profile.
 g.box(-675,-34,-135,2050,68,1250,[48,59,52]);
 // Preserve the 20 m silhouette under El Carmel while coarsening distant
 // ground to 40 m cells. Both grids meet exactly at x=-400 and z=-320.
 for(const [startX,endX,stepX] of [[-1600,-400,40],[-400,280,20]])
 for(const [startZ,endZ,stepZ] of [[-840,-320,40],[-320,460,20]])
 for(let x=startX;x<endX;x+=stepX)for(let z=startZ;z<endZ;z+=stepZ){
  const p=[[x,cityElevation(x,z),z],[x+stepX,cityElevation(x+stepX,z),z],[x+stepX,cityElevation(x+stepX,z+stepZ),z+stepZ],[x,cityElevation(x,z+stepZ),z+stepZ]];
  const avg=p.reduce((s,v)=>s+v[1],0)/4,col=avg>27?stone:ground;
  surfaceQuad(g,[x,z],[x+stepX,z],[x+stepX,z+stepZ],[x,z+stepZ],col,-.32);
 }
}

// The first bend enters the hillside. Boards face the approach from the workshop.
function buildCarmelBendSigns(g){
 for(const [x,z] of [[115,142],[121,139]]){
  const y=cityElevation(x,z);
  g.cylinder(x,y,z,.09,3,6,[77,79,76]);
  g.box(x,y+2.55,z,.16,1.12,2.55,[38,45,48]);
  const point=(dz,dy)=>[x-.085,y+2.55+dy,z+dz];
  for(const center of [-.52,.52]){
   const light=[244,225,167];
   g.quad(point(center-.39,0),point(center-.09,0),point(center+.48,.42),point(center+.27,.42),light);
   g.quad(point(center-.39,0),point(center+.27,-.42),point(center+.48,-.42),point(center-.09,0),light);
  }
 }
}

export function buildStreetSurfaces(g){
 const asphalt=[54,57,59],sidewalk=[157,150,133],curb=[202,187,157],paint=[217,203,175];
 const nodes=new Map();
 const segments=CITY.streets.flatMap((path,roadIndex)=>path.slice(1).map((b,i)=>{
  const a=path[i],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
  return {a,b,len,tx:dx/len,tz:dz/len,roadIndex,...streetProfile(roadIndex)};
 }));
 for(const segment of segments){
  const {a,b,len,tx,tz,roadHalf,sidewalkHalf,roadIndex}=segment;
  for(const point of [a,b]){
   const key=point.join(',');
   const node=nodes.get(key);
   if(!node||node.radius<roadHalf)nodes.set(key,{point,radius:roadHalf});
  }
  const position=(d,side)=>[a[0]+tx*d+tz*side,a[1]+tz*d-tx*side];
  // Omit individual sidewalk sections that fall inside another carriageway.
  const steps=Math.ceil(len/4);
  for(let i=0;i<steps;i++)for(const side of [-1,1]){
   const d0=i*len/steps,d1=(i+1)*len/steps;
   const edge=position((d0+d1)/2,side*(roadHalf+.25));
   const blocked=segments.some(other=>{
    if(other===segment)return false;
    const x=edge[0]-other.a[0],z=edge[1]-other.a[1];
    const t=clamp(x*other.tx+z*other.tz,0,other.len);
    return Math.hypot(x-other.tx*t,z-other.tz*t)<other.roadHalf+.45;
   });
   if(blocked)continue;
   const p0=position(d0,0),p1=position(d1,0);
   roadStrip(g,p0,p1,side*roadHalf,side*sidewalkHalf,sidewalk,WALK_LEVEL);
   roadStrip(g,p0,p1,side*(roadHalf-.035),side*(roadHalf+.15),curb,WALK_LEVEL+.018);
  }
  roadStrip(g,a,b,-roadHalf,roadHalf,asphalt,ASPHALT_LEVEL);
  if(roadIndex>=3&&roadIndex<=10||roadIndex===17||roadIndex===18)continue;
  for(let d=13;d<len-12;d+=19){
   const [x,z]=position(d,0);
   const junction=segments.some(other=>{
    if(other.roadIndex===roadIndex)return false;
    const dx=x-other.a[0],dz=z-other.a[1];
    const t=clamp(dx*other.tx+dz*other.tz,0,other.len);
    return Math.hypot(dx-other.tx*t,dz-other.tz*t)<other.roadHalf+3.5;
   });
   if(!junction)surfaceQuad(g,position(d-1.9,-.13),position(d+1.9,-.13),position(d+1.9,.13),position(d-1.9,.13),paint,.46);
  }
 }
 // Round caps match the distance used by the driving surface at bends and ends.
 for(const {point:[x,z],radius} of nodes.values()){
  const rim=Array.from({length:12},(_,i)=>{
   const a=i*Math.PI/6,px=x+Math.cos(a)*radius,pz=z+Math.sin(a)*radius;
   return xyz(px,pz,cityElevation(px,pz)+ASPHALT_LEVEL);
  });
  const center=xyz(x,z,cityElevation(x,z)+ASPHALT_LEVEL);
  for(let i=0;i<rim.length;i++)g.tri(center,rim[(i+1)%rim.length],rim[i],asphalt);
 }
}

// Fase 6.2: marcas pintadas y desgaste moderado, siempre sobre las calzadas originales.
// No modifican la colisión ni la topología de la red urbana.
export const ROAD_REMASTER_CROSSINGS=Object.freeze([
 [-205,273],[-410,123],[-700,53],[-785,-393],[-1300,-620]
].map(([x,z])=>Object.freeze({x,z})));
function buildRoadFinishes(g){
 const patched=[[44,47,49],[62,63,61]],joint=[120,115,102],mark=[201,195,172];
 for(const [roadIndex,path] of CITY.streets.entries())for(let i=0;i<path.length-1;i++){
  const a=path[i],b=path[i+1],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
  if(len<17)continue;
  const tx=dx/len,tz=dz/len,nx=tz,nz=-tx,{roadHalf,sidewalkHalf}=streetProfile(roadIndex);
  // Rectángulos de distinto tamaño simulan reasfaltados y juntas sin texturas externas.
  const count=Math.floor((len-9)/41);
  for(let j=0;j<count;j++){
   const mid=10+j*41+((roadIndex+i)%4)*3.2,half=Math.min(3.8+(j%3)*1.3,roadHalf*.38);
   const side=((roadIndex+j+i)%2?1:-1),offset=side*roadHalf*.53;
   const p=(t,n)=>[a[0]+tx*t+nx*n,a[1]+tz*t+nz*n];
   surfaceQuad(g,p(mid-half,offset-2.25),p(mid+half,offset-2.25),p(mid+half,offset+2.25),p(mid-half,offset+2.25),patched[(roadIndex+j)%2],.37);
  }
  // Ligeras juntas de hormigón transversal en la acera; pequeñas para respetar la escala.
  if(len>35&&sidewalkHalf-roadHalf>.5)for(const side of [-1,1])for(let d=21;d<len-5;d+=29){
   const p=(along,n)=>[a[0]+tx*along+nx*n,a[1]+tz*along+nz*n];
   const inner=roadHalf+.35,outer=sidewalkHalf-.3;
   surfaceQuad(g,p(d,side*inner),p(d+.1,side*inner),p(d+.1,side*outer),p(d,side*outer),joint,.43);
  }
 }
 // Paso de peatones: franjas cortas sucesivas cruzando la calzada, fuera de los nudos.
 for(const crossing of ROAD_REMASTER_CROSSINGS){
  const street=nearestStreet(crossing.x,crossing.z);
  if(street.distance>5)continue;
  const {x,z,tx,tz,nx,nz}=street, stripeLen=3.4;
  for(let i=-Math.floor((street.roadHalf-.7)/2.05);i<=Math.floor((street.roadHalf-.7)/2.05);i++){
   const offset=i*2.05, cx=x+nx*offset,cz=z+nz*offset;
   const p=(along,lateral)=>[cx+tx*along+nx*lateral,cz+tz*along+nz*lateral];
   surfaceQuad(g,p(-stripeLen/2,-.65),p(stripeLen/2,-.65),p(stripeLen/2,.65),p(-stripeLen/2,.65),i%3===0?[174,169,149]:mark,.48);
  }
 }
}

function parcelTouchesStreet(x,z,w,d){
 // Keep each parcel clear of the locally sized carriageway and a vehicle margin.
 for(const [roadIndex,path] of CITY.streets.entries())for(let i=1;i<path.length;i++){
  const margin=streetProfile(roadIndex).roadHalf+2.2,minX=x-w/2-margin,maxX=x+w/2+margin;
  const minZ=z-d/2-margin,maxZ=z+d/2+margin;
  const [ax,az]=path[i-1],[bx,bz]=path[i],dx=bx-ax,dz=bz-az;
  let lo=0,hi=1,miss=false;
  for(const [p,v,min,max] of [[ax,dx,minX,maxX],[az,dz,minZ,maxZ]]){
   if(Math.abs(v)<1e-9){if(p<min||p>max){miss=true;break;}continue;}
   const a=(min-p)/v,b=(max-p)/v;
   lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));
   if(lo>hi){miss=true;break;}
  }
  if(!miss)return true;
 }
 return false;
}
function safeParcel(x,z,w,d,occupied){
 const free=(px,pz)=>{
  if(Math.abs(px)>275||pz<-275||pz>300||nearestStreet(px,pz).distance>88)return false;
  if(parcelTouchesStreet(px,pz,w,d))return false;
  return !occupied.some(b=>Math.abs(px-b.x)<(w+b.w)/2+1.3&&Math.abs(pz-b.z)<(d+b.d)/2+1.3);
 };
 for(let radius=0;radius<=120;radius+=8){
  const steps=radius?24:1;
  for(let i=0;i<steps;i++){
   const a=i*Math.PI*2/steps,px=x+Math.cos(a)*radius,pz=z+Math.sin(a)*radius;
   if(free(px,pz)){occupied.push({x:px,z:pz,w,d});return [px,pz];}
  }
 }
 return null;
}

// The same residential footprint can present a shop, a gallery or a simple
// plaster facade. Street-facing windows use depth only where it reads at speed.
function buildCarmelHouseFront(g,x,z,w,d,h,y,index,windowLight){
 const street=nearestStreet(x,z),dx=street.x-x,dz=street.z-z;
 const frontAxis=Math.abs(dx)>Math.abs(dz)?'x':'z';
 const frontSide=Math.sign(frontAxis==='x'?dx:dz)||1;
 const lit=[207,166,92],glass=[55,75,80],frame=[203,185,152];
 const iron=[64,70,66],stone=[140,118,95];
 const style=index%4;
 const floors=Math.max(1,Math.floor((h-4.4)/3.25));
 for(const axis of ['x','z'])for(const side of [-1,1]){
  const width=axis==='x'?d:w,face=(axis==='x'?x:z)+side*(axis==='x'?w:d)/2;
  const front=axis===frontAxis&&side===frontSide&&street.distance<48;
  const center=axis==='x'?z:x;
  const pane=(offset,along,height,span,tall,color)=>{
   const fixed=face+side*offset;
   const moving=center+along;
   if(axis==='x')facadePane(g,fixed,y+height,moving,span,tall,axis,side,color);
   else facadePane(g,moving,y+height,fixed,span,tall,axis,side,color);
  };
  const volume=(offset,along,height,span,tall,depth,color)=>{
   const fixed=face+side*offset;
   const moving=center+along;
   if(axis==='x')g.box(fixed,y+height,moving,depth,tall,span,color);
   else g.box(moving,y+height,fixed,span,tall,depth,color);
  };
  const bays=width<25?3:4;
  if(front){
   pane(.035,0,1.95,width-.08,3.9,style===2?[170,134,101]:stone);
   pane(.055,width*.24,1.53,1.75,3.06,[52,59,57]);
   pane(.075,width*.24,2.87,1.55,.3,lit);
   pane(.06,0,3.9,width-.08,.28,frame);
   if(style<2){
    pane(.06,-width*.20,1.71,width*.35,2.8,style===0?[65,90,85]:[100,99,86]);
    volume(.51,-width*.20,3.5,width*.42,.22,.95,style===0?[144,73,56]:[67,104,96]);
    pane(.987,-width*.20,3.34,width*.42,.33,style===0?[166,100,70]:[92,131,118]);
   }
  }
  for(let floor=0;floor<floors;floor++){
   const height=5.2+floor*3.25;
   for(let bay=0;bay<bays;bay++){
    const along=width*((bay+.5)/bays-.5);
    const tall=style===1?2.3:1.6;
    if(front)pane(.038,along,height,2.16,tall+.25,frame);
    pane(.052,along,height,1.65,tall,windowLight[(bay+floor*bays+index)%windowLight.length]?lit:glass);
    if(front&&style!==3)pane(.075,along+.91,height,.36,tall,style===1?[101,77,65]:[90,112,101]);
   }
   if(front&&style===1){
    volume(.55,0,height-1.25,width*.8,.22,1.16,frame);
    pane(1.12,0,height-.77,width*.8,.72,iron);
   }
  }
 }
}

function buildPilotBalcony(g,x,z,w,d,h,y,index){
 const street=nearestStreet(x,z),dx=street.x-x,dz=street.z-z;
 const axis=Math.abs(dx)>Math.abs(dz)?'x':'z',sign=Math.sign(axis==='x'?dx:dz)||1;
 const width=axis==='x'?d:w,face=axis==='x'?w/2:d/2;
 const balconyY=Math.min(h-2.6,5.1+(index%2)*2.7),center=index%2?width*.18:-width*.18;
 const onFace=(along,height,span,tall,depth,out,color)=>{
  if(axis==='x')g.box(x+sign*(face+out),y+height,z+along,depth,tall,span,color);
  else g.box(x+along,y+height,z+sign*(face+out),span,tall,depth,color);
 };
 const stone=[117,101,82],iron=CARMEL_PILOT_IRON;
 onFace(center,balconyY,3.8,.18,1.05,.62,stone);
 onFace(center,balconyY+.66,3.8,.13,.14,1.08,iron);
 for(const side of [-1,1]){
  const post=center+side*1.78;
  onFace(post,balconyY+.37,.13,.72,.14,1.08,iron);
 }
 for(let rail=1;rail<=2;rail++)onFace(center,balconyY+rail*.22,3.55,.065,.08,1.08,iron);
}

function buildPilotShop(g,x,z,w,d,y){
 const street=nearestStreet(x,z),dx=street.x-x,dz=street.z-z;
 const axis=Math.abs(dx)>Math.abs(dz)?'x':'z',sign=Math.sign(axis==='x'?dx:dz)||1;
 const width=axis==='x'?d:w,face=axis==='x'?w/2:d/2;
 const onFace=(along,height,span,tall,depth,out,color)=>{
  if(axis==='x')g.box(x+sign*(face+out),y+height,z+along,depth,tall,span,color);
  else g.box(x+along,y+height,z+sign*(face+out),span,tall,depth,color);
 };
 const shopWidth=Math.min(width*.68,12.5),center=width*.16;
 onFace(center,4.55,shopWidth,.78,.22,.4,[55,65,62]);
 onFace(center,4.55,shopWidth-.32,.54,.09,.57,[153,102,66]);
 for(let stripe=0;stripe<7;stripe++){
  const along=center-shopWidth*.42+stripe*shopWidth*.14;
  onFace(along,3.75,shopWidth*.14,.16,1.05,.77,stripe%2?[205,187,146]:[119,139,126]);
 }
 onFace(center,3.47,shopWidth*.8,.24,1.12,1.12,[84,74,60]);
 const bar=[['110','101','110','101','110'],['010','101','111','101','101'],['110','101','110','101','101']];
 const pixel=.18,start=center-pixel*5.7;
 for(let letter=0;letter<bar.length;letter++)for(let row=0;row<5;row++)for(let col=0;col<3;col++)if(bar[letter][row][col]==='1')
  onFace(start+(letter*4+col)*pixel,4.38+(4-row)*pixel,pixel*.75,pixel*.75,.10,.71,[238,216,173]);
}

export function terrainHeightForFootprint(x,z,w,d){
 let highest=-Infinity;
 for(const [length,point] of [[w,t=>[x-w/2+t*w,z-d/2]],[w,t=>[x-w/2+t*w,z+d/2]],
  [d,t=>[x-w/2,z-d/2+t*d]],[d,t=>[x+w/2,z-d/2+t*d]]]){
  const steps=Math.max(2,Math.ceil(length/3));
  for(let i=0;i<=steps;i++)highest=Math.max(highest,cityElevation(...point(i/steps)));
 }
 return highest+.08;
}

function buildHouseFoundation(g,x,z,w,d,base,index){
 const edges=[
  {length:w,point:t=>[x-w/2+t*w,z+d/2+.15]},
  {length:w,point:t=>[x+w/2-t*w,z-d/2-.15]},
  {length:d,point:t=>[x+w/2+.15,z+d/2-t*d]},
  {length:d,point:t=>[x-w/2-.15,z-d/2+t*d]}
 ];
 const stones=[[133,119,99],[145,129,106],[121,111,96]];
 for(const [edgeIndex,edge] of edges.entries()){
  const steps=Math.max(1,Math.ceil(edge.length/3.5));
  for(let i=0;i<steps;i++){
   const [x1,z1]=edge.point(i/steps),[x2,z2]=edge.point((i+1)/steps);
   const y1=cityElevation(x1,z1)+.03,y2=cityElevation(x2,z2)+.03;
   if(base-Math.min(y1,y2)<.75)continue;
   const bottomA=[x1,y1,z1],bottomB=[x2,y2,z2],topB=[x2,base,z2],topA=[x1,base,z1];
   const color=stones[(index+edgeIndex+i)%stones.length];
   g.quad(bottomA,bottomB,topB,topA,color);
  }
 }
}

function buildHousing(g){
 let seed=1984;const rnd=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};
 const occupied=[
  {x:WORKSHOP_LOCATION[0],z:WORKSHOP_LOCATION[1]+19,w:19,d:12},
  {x:-22,z:192,w:23,d:13},
  ...[[-110,-225],[-84,-225],[-58,-225],[-110,229],[-83,229],[72,216],[104,216],[210,185]]
   .map(([x,z],i)=>({x,z,w:11+(i%3)*2,d:10}))
 ];
 for(let ix=0;ix<6;ix++)for(let iz=0;iz<6;iz++){
  const cx=-200+ix*80,cz=-200+iz*80,upper=cx>40&&cz<-55;
  const dense=Math.abs(cx)<90&&Math.abs(cz)<90,count=upper?(ix%2?3:2):dense?3:2;
  for(let k=0;k<count;k++){
   const cols=2,col=k%cols,row=Math.floor(k/cols);
   let x=cx+(col?17:-17)+(rnd()-.5)*4,z=cz+(count===3?(row?17:-17):0)+(rnd()-.5)*4;
   const selfBuilt=upper&&k===count-1&&iz%2===0;
   const w=selfBuilt?17:count===3?23:28,d=selfBuilt?18:count===3?25:31;
   const parcel=safeParcel(x,z,w,d,occupied);if(!parcel)continue;
   [x,z]=parcel;const ground=terrainHeightForFootprint(x,z,w,d);
   buildHouseFoundation(g,x,z,w,d,ground,ix*36+iz*3+k);
   const h=selfBuilt?3.8:dense?13+rnd()*13:9+rnd()*18;
   const pal=palette[Math.floor(rnd()*palette.length)];
   boxAt(g,x,z,w,h-.55,d,pal.wall,ground);boxAt(g,x, z,w+.7,.45,d+.7,selfBuilt?[91,80,68]:pal.roof,ground+h-.65);
   if(!selfBuilt){
    // Roof forms belong to the same footprint as the house. They distinguish
    // inhabited terraces from taller blocks, including in the chase camera.
    const type=(ix+iz+k)%3,roof=ground+h-.425;
    if(type===0){
     g.box(x,roof+.55,z,w+.35,1.1,.42,[126,107,87]);
     for(const side of [-1,1])g.box(x+side*(w/2),roof+.45,z,.34,.9,d+.28,[126,107,87]);
     g.box(x+w*.19,roof+1.14,z-d*.12,w*.34,2.2,d*.43,[160,146,122]);
    }else if(type===1){
     g.taperedBox(x,roof,z,[w+.8,d+.8],[w-.8,d-1.1],roof+1.2,pal.roof);
    }else{
     for(const side of [-1,1])g.box(x,roof+.46,z+side*d/2,w+.28,.92,.32,[157,138,110]);
     g.box(x-w*.18,roof+1.02,z+d*.17,2.1,1.75,1.8,[99,112,111]);
    }
   }
   if(!selfBuilt){
    // Keep the existing random sequence so later parcels and saved routes stay fixed.
    const samples=Math.max(2,Math.floor(h/4))*Math.max(2,Math.floor(w/9));
    const windowLight=Array.from({length:samples},()=>rnd()>.89);
    buildCarmelHouseFront(g,x,z,w,d,h,ground,ix*36+iz*3+k,windowLight);
   }else{
    boxAt(g,x,z,1.4,.3,d+.5,[125,104,83],ground+h-.7);
   }
   const pilotBlock=ix===5&&iz>=3&&iz<=5;
   if(pilotBlock&&!selfBuilt)buildPilotBalcony(g,x,z,w,d,h,ground,ix*36+iz*3+k);
   if(pilotBlock&&iz===4&&k===0)buildPilotShop(g,x,z,w,d,ground);
  }
 }
}

function buildNeighborhoodDetails(g){
 // A continuous hillside stair links three pilot blocks to walkable streets.
 for(const {x1,z1,x2,z2} of CARMEL_PILOT_STAIRS){
  const n=14;for(let i=0;i<n;i++){const t=i/n,x=x1+(x2-x1)*t,z=z1+(z2-z1)*t,y=cityElevation(x,z);g.box(x,y+.12+i*.035,z,4,.24,2.2,[133,127,110]);}
  const dx=x2-x1,dz=z2-z1,len=Math.hypot(dx,dz),nx=-dz/len,nz=dx/len,railSegments=8;
  const railColor=CARMEL_PILOT_IRON;
  const railBeam=(a,b)=>{
   const rx=-(b[2]-a[2])/Math.hypot(b[0]-a[0],b[2]-a[2]),rz=(b[0]-a[0])/Math.hypot(b[0]-a[0],b[2]-a[2]);
   const point=(p,side,up)=>[p[0]+rx*side*.07,p[1]+up*.07,p[2]+rz*side*.07];
   const al=point(a,-1,-1),ar=point(a,1,-1),at=point(a,-1,1),au=point(a,1,1);
   const bl=point(b,-1,-1),br=point(b,1,-1),bt=point(b,-1,1),bu=point(b,1,1);
   g.quad(al,bl,bt,at,railColor);g.quad(ar,au,bu,br,railColor);g.quad(at,bt,bu,au,railColor);g.quad(al,ar,br,bl,railColor);
  };
  for(const side of [-1,1]){
   const railPoint=t=>{const x=x1+dx*t+nx*side*2.35,z=z1+dz*t+nz*side*2.35;return [x,cityElevation(x,z)+1.15,z];};
   for(let i=0;i<railSegments;i++)railBeam(railPoint(i/railSegments),railPoint((i+1)/railSegments));
   for(let i=0;i<=railSegments;i+=3){const [px,py,pz]=railPoint(i/railSegments);g.cylinder(px,py-.72,pz,.075,1.45,6,railColor);}
  }
 }
 for(const path of CITY.streets)for(let i=1;i<path.length;i+=2){
  const [x,z]=path[i],side=(i%2?1:-1),lx=x+side*17,lz=z+side*8,y=cityElevation(lx,lz);
  g.cylinder(lx,y,.0+lz,.18,5.1,6,[58,61,57]);g.box(lx,y+5.15,lz,1.4,.18,1.4,[224,173,98]);
 }
 // A Telefónica-era booth and corner shop signs are simple local meshes, with no brand logos.
 const booth=[-34,35],by=cityElevation(...booth);g.box(booth[0],by+1.15,booth[1],1.6,2.3,1.5,[164,73,46]);g.box(booth[0],by+1.25,booth[1]+.79,.9,1.55,.04,[61,79,76]);
 g.box(-130,cityElevation(-130,174)+5,-130+174,8,.75,.55,[187,145,79]);
}

function buildCarmelWorkshop(g){
 // Small, original roadside mechanical workshop. The entrance faces the road and
 // uses a warm ochre canopy so it is recognizable without textures or logos.
 const x=WORKSHOP_LOCATION[0],z=WORKSHOP_LOCATION[1]+19,y=cityElevation(x,z);
 g.box(x,y+3.2,z,19,6.4,12,[132,119,102]);
 g.box(x,y+6.8,z,20.4,.65,13.2,[82,81,79]);
 g.box(x,y+2.8,z-6.08,11,4.8,.18,[58,73,78]);
 for(let i=0;i<10;i++)g.box(x,y+1.0+i*.42,z-6.22,10,.055,.1,[151,151,139]);
 g.box(x,y+5.85,z-6.9,13,.55,1.45,[191,134,71]);
 g.box(x+7.3,y+3.5,z-6.1,2.2,2.9,.14,[43,80,85]);
 g.box(x-6.5,y+.75,z-6.5,2.4,1.5,.9,[100,100,94]);
 for(let j=0;j<5;j++){
  const z0=z-11+j,z1=z0+1;
  surfaceQuad(g,[x-5.4,z0],[x+5.4,z0],[x+5.4,z1],[x-5.4,z1],[126,121,108],.42);
 }
 facadePane(g,x,y+5.65,z-7.66,9,.95,'z',-1,[51,58,60]);
 for(let i=0;i<3;i++)facadePane(g,x-2.9+i*2.9,y+5.65,z-7.70,2.28,.17,'z',-1,[224,173,98]);
}
// Fase 5.3: garaje independiente de los talleres, con persiana y señal reconocible.
function buildVerenneGarage(g){
 const x=-22,z=192,y=cityElevation(x,z),stone=[108,111,104],slate=[47,70,78],gold=[217,173,93];
 g.box(x,y+3.45,z,23,6.9,13,stone);g.box(x,y+7.2,z,24.5,.65,14.6,[56,67,70]);
 g.box(x,y+3.0,z-6.55,13.5,5.6,.2,slate);
 for(let i=0;i<10;i++)g.box(x,y+1+i*.47,z-6.7,12.9,.07,.12,[101,129,130]);
 g.box(x,y+6.1,z-7.1,15.1,.65,1.15,gold);
 for(const side of [-1,1]){g.box(x+side*9.2,y+3.6,z-6.6,2.1,3,.27,[180,185,167]);g.box(x+side*9.2,y+3.2,z-6.76,1.1,1.5,.2,[49,68,75]);}
 g.box(x,y+.2,z-9,15,.28,4,[95,95,85]);
}
const WORKSHOP_LOCATION=[106,132];
export const CARMEL_PROMENADE=Object.freeze({fromX:22,toX:84,minZ:140,maxZ:148});
function buildCarmelPromenade(g){
 const {fromX,toX,minZ,maxZ}=CARMEL_PROMENADE;
 const stone=[[162,147,128],[169,153,133],[155,142,125]];
 for(let x=fromX;x<toX;x+=2){
  for(let z=minZ;z<maxZ;z+=2){
   const nextX=Math.min(x+2,toX),gap=.045;
   surfaceQuad(g,[x+gap,z+gap],[nextX-gap,z+gap],[nextX-gap,z+2-gap],[x+gap,z+2-gap],
    stone[((x-fromX)/2+(z-minZ)/2)%stone.length],.42);
  }
 }
 // Planters and seating frame the walk from its outer edge, away from traffic.
 for(const [i,x] of [26,44,62,80].entries()){
  const z=150.7,y=cityElevation(x,z);
  boxAt(g,x,z,4.6,.63,2.4,[144,109,83],y-.08);
  boxAt(g,x,z,4.8,.17,2.57,[190,155,115],y+.45);
  streetTree(g,x,z,.86+i*.03,[81,110,72]);
 }
 for(const x of [35,53,71]){
  const z=150.25,y=cityElevation(x,z);
  for(const side of [-1,1])g.box(x+side*1.35,y+.34,z,.22,.68,.56,[68,66,63]);
  g.box(x,y+.71,z,3.42,.16,.85,[139,102,67]);
  g.box(x,y+1.18,z+.38,3.42,.37,.12,[151,108,71]);
 }
}

function buildViewpoint(g){
 const [x,z]=CITY.viewpoint,y=cityElevation(x,z);
 // Turó de la Rovira's former anti-aircraft battery, represented as weathered concrete remains.
 for(const [dx,dz,w,d,h] of [[0,0,38,22,1.1],[-19,-4,3,15,2.5],[19,-4,3,15,2.5],[0,10,25,2,1.7]])g.box(x+dx,y+h/2,z+dz,w,h,d,[132,127,112]);
 for(let i=0;i<3;i++)g.box(x-11+i*11,y+1.4,z-2,7,.28,1.2,[104,101,94]);
 // Open city vista beyond the hill; low Barcelona silhouettes and a pale Mediterranean horizon.
 for(let i=0;i<18;i++){
  const bx=x-610+i*31,bz=z+365+(i%4)*11,h=12+(i%5)*4;
  boxAt(g,bx,bz,22,h,17,[[174,158,138],[145,156,153],[188,174,148]][i%3],terrainHeightForFootprint(bx,bz,22,17)-3);
 }
}

// Fase 2: handcrafted period street furniture; deterministic, no external textures.
function buildPeriodStreetscape(g){
 const iron=[83,86,80],warm=[224,173,98],leaf=[76,103,68];
 const glass=[75,91,91],concrete=[142,136,120];
 const samples=[[-198,210],[-160,172],[-68,168],[57,132],[154,96],[-176,48],[-24,12],[95,-22],[135,-58],[-155,-112],[-28,-148],[70,-184],[164,-215]];
 for(let i=0;i<samples.length;i++){
  const [x,z]=samples[i],side=i%2===0?1:-1;
  // Streetlamps with a gracefully curved arm and warm low-pressure lamp.
  const road=nearestStreet(x,z),offset=(road.roadHalf+road.sidewalkHalf)/2;
  const lx=road.x+road.nx*side*offset,lz=road.z+road.nz*side*offset,ly=cityElevation(lx,lz);
  if(nearestStreet(lx,lz).distance<road.roadHalf+.6)continue;
  g.cylinder(lx,ly,lz,.13,6.4,7,iron);
  g.box(lx+side*.55,ly+6.45,lz,1.35,.12,.13,iron);
  g.box(lx+side*1.02,ly+6.22,lz,.76,.22,.65,warm);
  // Concrete planters and animated-looking Mediterranean silhouettes (static meshes).
  if(i%2===0){const tx=x-side*18,tz=z-22,ty=cityElevation(tx,tz);
   g.box(tx,ty+.36,tz,2,.72,2,concrete);
   g.cylinder(tx,ty+.6,tz,.18,2.6,6,[103,83,62]);
   for(const [dx,dz,r] of [[0,0,1.8],[-1,.2,1.2],[.6,-.5,1.15]]){
    g.cylinder(tx+dx,ty+2.35,tz+dz,r,1.15,7,leaf);
   }
  }
  // Parking sign: mounted on a post, readable silhouette, no modern branding.
  if(i%4===1){const px=x-15,pz=z+12,py=cityElevation(px,pz);
   g.cylinder(px,py,pz,.1,2.9,6,iron);g.box(px,py+2.7,pz,.8,.8,.08,[51,89,126]);
   g.box(px,py+2.7,pz+.06,.13,.52,.035,[227,222,199]);
  }
 }
 // Period telephone cabinets, small masonry kiosks and overhead aerials.
 for(const [x,z] of [[-136,73],[72,17],[-55,-174]]){
  const y=cityElevation(x,z);
  g.box(x,y+1.25,z,1.65,2.5,1.35,[154,63,48]);
  g.box(x,y+1.37,z+.69,1.12,1.58,.09,glass);
  g.box(x,y+2.55,z,1.95,.22,1.66,[104,51,40]);
 }

}

// Fase 4.1 — Guinardó: edificios de transición del barrio y pequeñas industrias.
// Se mantienen las geometrías nativas y los materiales de la fase anterior.
function buildGuinardoGateway(g){
 const fronts=[[-235,325],[-232,392],[-110,331],[-91,405],[-10,342],[15,408],[115,355],[214,247]];
 const plaster=[[190,167,139],[179,184,174],[201,179,153],[157,169,172]];
 for(let i=0;i<fronts.length;i++){
  const [x,z]=fronts[i],y=cityElevation(x,z),h=16+(i%3)*4,w=16+(i%2)*6;
  g.box(x,y+h/2,z,w,h,16,plaster[i%4]);
  g.box(x,y+h+.55,z,w+1.4,1.1,17.4,[125,105,91]);
  // Recessed rhythmic windows, balcony slabs and iron railings.
  for(let floor=0;floor<3;floor++)for(const dx of [-w*.28,w*.28]){
   const wy=y+3.4+floor*4.4;
   facadePane(g,x+dx,wy,z+8.07,2.2,2.5,'z',1,[67,90,97]);
   g.box(x+dx,wy-1.37,z+8.65,3.4,.2,1.5,[151,139,124]);
   g.box(x+dx,wy-.6,z+9.34,3.3,1.1,.09,[66,70,67]);
  }
  if(i%3===0){g.box(x,y+2,z+8.25,7,3.5,.2,[93,75,61]);g.box(x,y+3.8,z+8.9,8,.33,1.4,[139,75,55]);}
 }
 // A low industrial workshop and a bus stop signal a change in district character.
 const y=cityElevation(122,370);
 g.box(122,y+4,370,38,8,24,[135,133,123]);g.box(122,y+8.25,370,40,.5,26,[86,94,96]);
 for(let i=0;i<3;i++)g.box(108+i*13,y+2.8,382.15,8,4.5,.15,[67,76,76]);
 const sy=cityElevation(-47,351);
 g.cylinder(-47,sy,351,.11,3.9,7,[68,73,75]);g.box(-47,sy+3.6,351,3,.48,.12,[195,170,100]);
}

// Fase 4.2 — Gràcia: fachadas, comercios de barrio y patios interiores.
// Distrito interpretado a escala de juego; no pretende reproducir un plano histórico exacto.
function buildGraciaGateway(g){
 const facades=[[-346,8],[-394,24],[-473,36],[-500,58],[-352,250],[-423,224],[-489,210],[-560,165],[-446,118]];
 const paints=[[190,169,141],[210,195,166],[172,181,175],[199,160,136]];
 facades.forEach(([x,z],i)=>{
  const y=cityElevation(x,z),w=22+(i%3)*4,h=15+(i%4)*3,d=18;
  g.box(x,y+h/2,z,w,h,d,paints[i%paints.length]);
  g.box(x,y+h+.4,z,w+1,.8,d+1,[109,91,82]);
  for(let level=0;level<3;level++)for(const dx of [-w*.3,0,w*.3]){
   const wy=y+4+level*4;
   for(const side of [-1,1]){
    const face=z+side*(d/2+.075);
    facadePane(g,x+dx,wy,face,2.35,2.85,'z',side,[171,144,115]);
    facadePane(g,x+dx,wy,face+side*.017,1.8,2.5,'z',side,[56,77,83]);
   }
   g.box(x+dx,wy-1.4,z+d/2+.67,2.8,.18,1.2,[161,148,130]);
   g.box(x+dx,wy-.68,z+d/2+1.21,2.8,.95,.1,[72,75,73]);
  }
  if(i%2===0){g.box(x,y+1.8,z+d/2+.23,6,3.3,.14,[89,89,77]);g.box(x,y+3.58,z+d/2+.9,7,.22,1.35,[153,82,62]);}
 });
 // Plaza pequeña, banco y plátanos de sombra en una esquina alejada de la calzada.
 const plaza=[-455,257],py=cityElevation(...plaza);
 g.box(plaza[0],py+.15,plaza[1],27,.3,22,[164,150,127]);
 for(const [dx,dz] of [[-9,-7],[9,7]]){
  g.cylinder(plaza[0]+dx,py+.3,plaza[1]+dz,.43,5.8,7,[110,88,66]);
  g.cylinder(plaza[0]+dx,py+6,plaza[1]+dz,3.4,2.8,8,[75,101,71]);
 }
 g.box(-455,py+.7,257,6,.4,1,[103,81,64]);
}

// A row of narrow parcels frames Gràcia's square and closes its open lawn.
export const GRACIA_ROW=Object.freeze([
 Object.freeze({x:-393,z:104,w:15,d:13,h:13.5,wall:[205,173,133]}),
 Object.freeze({x:-393,z:121,w:15,d:18,h:17.5,wall:[187,144,119]}),
 Object.freeze({x:-393,z:141,w:15,d:17,h:14,wall:[180,182,158]})
]);
function buildGraciaRow(g){
 for(const [i,{x,z,w,d,h,wall}] of GRACIA_ROW.entries()){
  const y=terrainHeightForFootprint(x,z,w,d),front=x-w/2;
  buildHouseFoundation(g,x,z,w,d,y,i);
  boxAt(g,x,z,w,h,d,wall,y);
  boxAt(g,x,z,w+.75,.55,d+.75,[115,83,74],y+h);
  const stone=[186,159,128],ink=[51,70,72];
  facadePane(g,front-.05,y+1.8,z,d-.25,3.6,'x',-1,stone);
  facadePane(g,front-.08,y+1.57,z+d*.22,2,3.15,'x',-1,ink);
  facadePane(g,front-.08,y+1.68,z-d*.19,d*.36,2.7,'x',-1,i===1?[103,75,62]:ink);
  g.box(front-.53,y+3.48,z-d*.19,1.03,.24,d*.44,i===1?[85,116,109]:[147,73,58]);
  for(let level=0;level<Math.floor((h-4)/3);level++)for(const shift of [-.28,0,.28]){
   const wy=y+5.1+level*3,wz=z+d*shift;
   facadePane(g,front-.04,wy,wz,2.1,2.4,'x',-1,stone);
   facadePane(g,front-.075,wy,wz,1.65,2.12,'x',-1,ink);
   g.box(front-.37,wy-1.12,wz,.8,.16,2.45,stone);
   facadePane(g,front-.79,wy-.64,wz,2.36,.8,'x',-1,[70,73,71]);
  }
 }
}

function streetTree(g,x,z,scale,leaf){
 const y=cityElevation(x,z);
 g.cylinder(x,y,z,.29*scale,4.8*scale,8,[109,93,72]);
 for(const [dx,dz,r,h] of [[0,0,2.6,3.8],[-1.25,.8,2.1,2.7],[1.15,-.7,1.75,2.6]]){
  const cy=y+4.15*scale,cx=x+dx*scale,cz=z+dz*scale;
  const top=[cx,cy+h*scale,cz],bottom=[cx,cy-.85*scale,cz];
  const rim=Array.from({length:8},(_,i)=>{
   const angle=i*Math.PI/4,rr=r*scale*(i%2?.88:1);
   return [cx+Math.cos(angle)*rr,cy+(i%3)*.22*scale,cz+Math.sin(angle)*rr];
  });
  for(let i=0;i<rim.length;i++){
   const next=rim[(i+1)%rim.length];
   g.tri(top,next,rim[i],leaf.map(v=>v+(i%3-1)*5));
   g.tri(bottom,rim[i],next,leaf.map(v=>v-12));
  }
 }
}

// Enlarged pedestrian edges at existing streets, within walking reach.
export const STREET_SPACES=Object.freeze([
 Object.freeze({id:'placeta-gracia',minX:-426,maxX:-417,minZ:111,maxZ:139}),
 Object.freeze({id:'passeig-guinardo',minX:-166,maxX:-163,minZ:323,maxZ:366})
]);
function buildStreetSpaces(g){
 // Extend the footway to the shop thresholds on the opposite side of Gràcia.
 roadStrip(g,[-410,97],[-410,150],7.45,9.55,[154,145,130],.41);
 for(const [index,{minX,maxX,minZ,maxZ}] of STREET_SPACES.entries()){
  const paving=index===0?[[177,149,126],[167,137,117]]:[[152,155,132],[143,148,128]];
  for(let z=minZ;z<maxZ;z+=2){
   const end=Math.min(z+2,maxZ);
   surfaceQuad(g,[minX,z],[maxX,z],[maxX,end],[minX,end],paving[Math.floor((z-minZ)/2)%2],.41);
  }
  // The foliage frames the paved strip from the far side without occupying it.
  for(const z of [minZ+4,(minZ+maxZ)/2,maxZ-4]){
   streetTree(g,minX-2.7,z,1,index===0?[94,116,75]:[74,105,77]);
  }
 }
 const parkTrees=[[-195,374,1.3],[-185,388,1.5],[-174,407,1.45],[-154,409,1.35],[-137,407,1.2],[-121,393,1.1],[-103,388,1.2]];
 for(const [x,z,scale] of parkTrees)streetTree(g,x,z,scale,[79,109,78]);
}

// Fase 4.3: manzanas de chaflanes y grandes avenidas ficticias inspiradas en el Eixample.
function buildEixampleGateway(g){
 const stone=[[198,178,155],[187,185,172],[202,188,166],[173,178,170]];
 for(let i=0;i<4;i++)for(let j=0;j<3;j++){
  const x=eixamplePlotX(i),z=-79+j*115;
  // Edificios desplazados de los carriles y con patio central visible.
  const h=22+((i+j)%3)*5,y=cityElevation(x,z),color=stone[(i+j)%stone.length];
  g.box(x,y+h/2,z,39,h,38,color);
  g.box(x,y+h+.45,z,40,.9,39,[111,99,90]);
  for(const side of [-1,1])for(let floor=0;floor<4;floor++)for(let n=0;n<4;n++){
   const bx=x-14+n*9.1,by=y+4+floor*4.8;
   facadePane(g,bx,by,z+side*19.09,2.8,2.7,'z',side,[58,75,80]);
   g.box(bx,by-1.47,z+side*19.65,3.7,.2,1.25,[158,151,135]);
   g.box(bx,by-.79,z+side*20.22,3.7,1,.12,[73,78,77]);
  }
  if((i+j)%2===0){g.box(x,y+2,z+19.22,10,3.7,.2,[90,100,91]);g.box(x,y+4,z+20,11,.35,1.7,[139,91,68]);}
  // Patios y árboles entre manzanas, fuera de las carreteras.
  if(j<2){const tx=x+27,tz=z+35,ty=cityElevation(tx,tz);g.cylinder(tx,ty+2.1,tz,.4,4,7,[103,86,60]);g.cylinder(tx,ty+5.2,tz,3.2,3.8,9,[79,112,73]);}
 }
 // Señales de acceso y pequeñas marquesinas en el distrito.
 for(const [x,z] of [[-612,140],[-764,140],[-857,140]]){
  const y=cityElevation(x,z);g.cylinder(x,y+2.1,z,.12,4.2,7,[82,83,77]);g.box(x,y+4.2,z,5,.6,.35,[173,151,107]);
 }
}

// Fase 4.4 — distrito portuario ficticio, interpretado para conducción y no como plano histórico.
function buildPortGateway(g){
 const concrete=[111,117,113],brick=[139,113,99],metal=[83,104,111],roof=[68,79,84];
 // Nave industrial con portones y cubiertas de dientes de sierra simplificados.
 for(let i=0;i<7;i++){
  const x=-950+(i%2)*325,z=portWarehouseZ(i),y=cityElevation(x,z),w=52,h=10+(i%3)*2;
  g.box(x,y+h/2,z,w,h,39,i%2?concrete:brick);
  g.box(x,y+h+.3,z,w+2,.6,41,roof);
  for(let k=0;k<3;k++){
   const gx=x-15+k*15;
   g.box(gx,y+3,z+19.7,10,5,.22,metal);
   g.box(gx,y+5.6,z+19.95,11,.25,.34,[186,155,105]);
  }
  for(let k=0;k<4;k++)g.box(x-18+k*12,y+h-2,z+19.9,3,1.8,.15,[61,80,91]);
 }
 // Contenedores, grúas y bolardos en explanadas alejadas de las vías transitables.
 const palette=[[147,69,54],[71,105,112],[144,125,77],[91,105,85]];
 for(let i=0;i<14;i++){
  const x=-940+(i%4)*71,z=-310-Math.floor(i/4)*80,y=cityElevation(x,z),color=palette[i%4];
  g.box(x,y+1.6,z,19,3.2,8,color);
  for(let k=-8;k<=8;k+=4)g.box(x+k,y+1.6,z+4.09,.16,2.8,.12,[61,66,65]);
 }
 for(const [x,z] of [[-1000,-330],[-590,-460]]){
  const y=cityElevation(x,z);
  g.box(x,y+12,z,1.5,24,1.5,[181,159,105]);
  g.box(x+12,y+24,z,26,1.2,1.5,[181,159,105]);
  g.box(x+23,y+13,z,.2,21,.2,[57,61,61]);
  g.box(x+23,y+2,z,5,.5,3,metal);
 }
 for(const [x,z] of [[-910,-595],[-748,-595],[-645,-520]]){
  const y=cityElevation(x,z);
  g.cylinder(x,y+.9,z,.45,1.8,7,[99,103,99]);
 }
}

// Fase 4.5: Montjuïc estilizado, arbolado y estructuras históricas simplificadas.
function buildMontjuicGateway(g){
 const stone=[150,142,121],light=[185,167,132];
 // Explanada de mirador (fuera de la calzada) y parapetos de piedra.
 const mx=-1468,mz=-336,my=cityElevation(mx,mz);
 g.box(mx,my+.18,mz,34,.35,25,[150,142,122]);
 for(const side of [-1,1])g.box(mx,my+1,mz+side*12.4,35,1.7,.7,stone);
 // Silueta de fortificación original inspirada en la arquitectura defensiva.
 const fx=-1480,fz=-245,fy=cityElevation(fx,fz);
 g.box(fx,fy+7,fz,38,14,29,stone);g.box(fx,fy+14.2,fz,41,.8,32,light);
 for(const dx of [-17,17])for(const dz of [-12,12]){
  g.box(fx+dx,fy+17,fz+dz,6,6,6,stone);
 }
 for(const [x,z] of [[-1110,-710],[-1180,-735],[-1375,-730],[-1480,-700],[-1500,-520],[-1450,-445],[-1315,-380],[-1170,-410],[-1110,-560],[-1355,-250]]){
  const y=cityElevation(x,z);g.cylinder(x,y+3.8,z,.65,7.6,8,[97,78,58]);
  g.cylinder(x,y+9,z,4.3,7,9,[64,89,65]);g.cylinder(x+1.7,y+7.5,z-1.2,3,5.4,8,[73,101,70]);
 }
 // Farolas bajas que hacen legible la carretera de montaña.
 for(const [x,z] of [[-1020,-450],[-1200,-560],[-1300,-525],[-1390,-390],[-1300,-620]]){
  const y=cityElevation(x,z);g.cylinder(x,y+3,z,.18,6,8,[89,87,78]);
  g.box(x,y+6.2,z,1.4,.42,1.1,[230,196,121]);
 }
}


// Tratamiento de relieve para fachadas ya existentes. No se generan edificios
// ni interiores nuevos: se enriquecen las caras que miran a la calle (+Z).
export const FACADE_REMASTER_COUNT=29;
function buildFacadeFinishes(g){
 const eixample=[];
 for(let i=0;i<4;i++)for(let j=0;j<3;j++)eixample.push({x:eixamplePlotX(i),z:-79+j*115,w:39,d:38,h:22+((i+j)%3)*5,kind:'eixample'});
 const gracia=[[-346,8],[-394,24],[-473,36],[-500,58],[-352,250],[-423,224],[-489,210],[-560,165],[-446,118]].map(([x,z],i)=>({x,z,w:22+(i%3)*4,d:18,h:15+(i%4)*3,kind:'gracia'}));
 const guinardo=[[-235,325],[-232,392],[-110,331],[-91,405],[-10,342],[15,408],[115,355],[214,247]].map(([x,z],i)=>({x,z,w:16+(i%2)*6,d:16,h:16+(i%3)*4,kind:'guinardo'}));
 const tiles=[[162,147,125],[184,171,146],[143,145,137]];
 for(const [index,front] of [...eixample,...gracia,...guinardo].entries()){
  const {x,z,w,d,h,kind}=front,y=cityElevation(x,z),fz=z+d/2,trim=tiles[index%tiles.length];
  // Pilastras discretas, cornisa y faja entre plantas; volumen real, no filtro 2D.
  for(const side of [-1,1])g.box(x+side*(w/2-.5),y+h*.50,fz+.12,.55,h-.5,.5,trim);
  g.box(x,y+h-.37,fz+.38,w+.8,.42,.9,[117,111,102]);
  for(let floor=1;floor<=2;floor++)g.box(x,y+floor*(h/3),fz+.15,w-.8,.14,.48,trim);
  const number=kind==='eixample'?4:kind==='gracia'?3:2;
  const span=(w-7)/number;
  for(let n=0;n<number;n++){
   const wx=x+(n-(number-1)/2)*span;
   // Dinteles de piedra y jambas verticales para leer huecos incluso desde cámara alta.
   const windowY=y+(kind==='guinardo'?7.25:8.1);
   g.box(wx,windowY+1.45,fz+.24,2.65,.17,.50,trim);
   for(const side of [-1,1])g.box(wx+side*1.24,windowY+.10,fz+.26,.19,2.45,.44,trim);
   // Persiana de lamas parcialmente bajada con variación fija según inmueble.
   if((n+index)%3!==0){
    const panel=[122,104,82];
    g.box(wx,windowY+.86,fz+.41,1.98,.36,.12,panel);
    for(let slat=0;slat<3;slat++)g.box(wx,windowY+.72+slat*.15,fz+.485,1.94,.035,.04,[153,136,109]);
   }
  }
  // Portal en planta baja, zócalo cerámico y pequeña placa de numeración ficticia.
  g.box(x,y+1.85,fz+.29,2.65,3.5,.16,[63,67,67]);
  g.box(x,y+3.7,fz+.38,3.3,.27,.55,trim);
  g.box(x+1.9,y+2.45,fz+.45,.58,.42,.11,[196,184,146]);
  for(const side of [-1,1])g.box(x+side*(w*.32),y+.68,fz+.22,w*.28,1.2,.17,[125,120,109]);
 }
}

// Fase 11.2 — A hand-authored, deterministic 1984 streetscape pass.
// These decorations attach to existing buildings and roadside sidewalks;
// they never change physics, navigation, mission triggers or collisions.
export const VISUAL_REMASTER_112=Object.freeze({carmelHouses:8,graciaFacades:9,streetCorners:6});
// Fase 11.6: depth accents are visual only, independent from navigation/colliders.
export const FACADE_DEPTH_116=Object.freeze({graciaPortals:9,carmelEntrances:8,graciaRoofEdges:9});
function buildCarmelGraciaArtPass(g){
 const iron=ART_PALETTE.iron,oldGold=[165,137,89],shade=[102,76,66],ceramic=ART_PALETTE.ceramic;
 const grace=[[-346,8],[-394,24],[-473,36],[-500,58],[-352,250],[-423,224],[-489,210],[-560,165],[-446,118]];
 grace.forEach(([x,z],i)=>{
  const w=22+(i%3)*4,d=18,h=15+(i%4)*3,y=cityElevation(x,z),front=z+d/2;
  // Continuous ground-floor ceramic plinth and differently weathered upper band.
  g.box(x,y+.46,front+.28,w-.6,.86,.24,i%3===0?ceramic:[132,118,101]);
  g.box(x,y+h-1.05,front+.2,w-.85,.16,.36,[151,134,112]);
  // Steel balcony uprights: independent vertical balusters rather than solid dark slabs.
  for(let floor=0;floor<Math.min(3,Math.floor((h-3)/4));floor++){
   const by=y+4+floor*4-1.38;
   for(const dx of [-w*.3,0,w*.3]){
    const bx=x+dx,bz=front+1.24;
    for(let k=-2;k<=2;k++)g.box(bx+k*.53,by+.46,bz,.075,.88,.075,iron);
    g.box(bx,by+.91,bz,2.8,.085,.13,iron);
    if((i+floor)%3===0){
     // A few hanging flower boxes provide non-repeating facade silhouettes.
     g.box(bx,by+.10,bz+.26,1.15,.32,.46,[137,78,59]);
     for(const v of [-.33,.28])g.cylinder(bx+v,by+.26,bz+.22,.22,.43,5,[71,102,65]);
    }
   }
  }
  // Individual ochre/green striped fabric awnings above selected shop windows.
  if(i%2===0){
   for(let k=0;k<5;k++)g.box(x-3.4+k*1.7,y+3.73,front+1.32,1.68,.14,1.65,k%2?[197,169,108]:[101,117,100]);
   g.box(x,y+3.33,front+2.13,8.5,.61,.13,shade);
  }
  // Recessed, shaded doorway and a compact threshold step.
  g.box(x,y+ART_SCALE.doorHeight/2,front+.51,ART_SCALE.doorWidth,ART_SCALE.doorHeight,.14,ART_PALETTE.darkDoor);
  g.box(x,y+ART_SCALE.doorThreshold/2,front+1.05,ART_SCALE.doorWidth+.55,ART_SCALE.doorThreshold,1.28,ART_PALETTE.stone);
  // Layered 1980s portal: recessed dark opening, frame, stone sill and lintel.
  // The silhouette reads as an entrance rather than a painted rectangle.
  g.box(x-ART_SCALE.doorWidth*.55,y+ART_SCALE.doorHeight*.5,front+.72,.17,ART_SCALE.doorHeight+.35,.42,ART_PALETTE.agedStone);
  g.box(x+ART_SCALE.doorWidth*.55,y+ART_SCALE.doorHeight*.5,front+.72,.17,ART_SCALE.doorHeight+.35,.42,ART_PALETTE.agedStone);
  g.box(x,y+ART_SCALE.doorHeight+.20,front+.72,ART_SCALE.doorWidth+.36,.32,.5,ART_PALETTE.stone);
  g.box(x,y+ART_SCALE.doorHeight*.5,front+.76,ART_SCALE.doorWidth*.66,ART_SCALE.doorHeight*.77,.055,[37,42,43]);
  g.box(x+.43,y+1.15,front+.82,.085,.16,.065,oldGold);
  // Roof cornice with a narrow underside shadow, breaking flat building silhouettes.
  g.box(x,y+h-.10,front+.48,w+.36,.20,.92,ART_PALETTE.windowLedge);
  g.box(x,y+h-.29,front+.37,w+.19,.12,.55,[102,98,87]);
 });
 // Upper Carmel: small stepped residences with individually legible openings,
 // roof terraces and water tanks; deliberately placed clear of navigation lanes.
 const carmel=[[-110,-225],[-84,-225],[-58,-225],[-110,229],[-83,229],[72,216],[104,216],[210,185]];
 carmel.forEach(([x,z],i)=>{
  const y=cityElevation(x,z),w=11+(i%3)*2,d=10,h=6+(i%3)*1.2;
  const wall=[[180,151,125],[162,170,156],[196,177,140]][i%3];
  g.box(x,y+h/2,z,w,h,d,wall);
  g.box(x,y+h+.20,z,w+.75,.35,d+.7,[115,100,88]);
  // Painted courtyard fronts face +Z, but all elements belong to the facade.
  g.box(x-2.6,y+ART_SCALE.doorHeight/2,z+d/2+.11,ART_SCALE.doorWidth,ART_SCALE.doorHeight,.16,ART_PALETTE.carmelDoor);
  // The Carmel entrances use deep jambs and a projecting rain-hood.
  for(const side of [-1,1])g.box(x-2.6+side*(ART_SCALE.doorWidth/2+.10),y+ART_SCALE.doorHeight/2,z+d/2+.36,.16,ART_SCALE.doorHeight+.2,.55,ART_PALETTE.agedStone);
  g.box(x-2.6,y+ART_SCALE.doorHeight+.12,z+d/2+.48,ART_SCALE.doorWidth+.45,.23,.82,ART_PALETTE.stone);
  g.box(x-2.6,y+ART_SCALE.doorThreshold/2,z+d/2+.71,ART_SCALE.doorWidth+.36,ART_SCALE.doorThreshold,1.05,ART_PALETTE.stone);
  for(const dx of [.0,3.15]){
   g.box(x+dx,y+3.3,z+d/2+.11,1.65,1.85,.12,[57,77,82]);
   g.box(x+dx-.92,y+3.3,z+d/2+.2,.37,2.02,.12,ART_PALETTE.windowFrame);
   g.box(x+dx+.92,y+3.3,z+d/2+.2,.37,2.02,.12,ART_PALETTE.windowFrame);
   g.box(x+dx,y+4.35,z+d/2+.18,2.1,.15,.4,[206,195,162]);
  }
  for(const dx of [-w/2+.36,w/2-.36])g.box(x+dx,y+h+.8,z,.24,1.7,d+.25,[91,92,83]);
  g.box(x,y+h+1.72,z-d/2+.28,w,.14,.15,iron);
  if(i%2===0){g.cylinder(x+w*.26,y+h+.3,z-d*.2,.8,1.5,8,[92,103,108]);}
  // Terrace planters punctuate the skyline without adding collidable bodies.
  g.box(x-w*.3,y+h+.35,z+d*.19,1.6,.65,.65,[153,90,65]);
  g.cylinder(x-w*.3,y+h+.7,z+d*.19,.43,.85,6,[76,105,67]);
 });
 // Six carefully spaced sidewalk details near the approach to Gracia and
 // hillside stairs. Their distance from the driving lane is verified in tests.
 const corners=[[-335,185],[-410,192],[-480,192],[-160,240],[-128,196],[110,167]];
 corners.forEach(([x,z],i)=>{
  const near=nearestStreet(x,z),offset=18.5;
  const bx=near.x+near.nx*offset,bz=near.z+near.nz*offset,y=cityElevation(bx,bz);
  g.cylinder(bx,y,bz,.52,1.02,8,[151,105,77]);
  g.cylinder(bx,y+.75,bz,.32,1.2,7,[74,108,70]);
  if(i%2===0){
   const tx=bx+near.tx*2.8,tz=bz+near.tz*2.8,ty=cityElevation(tx,tz);
   g.box(tx,ty+.35,tz,3.4,.26,.9,[113,92,69]);
   for(const side of [-1,1])g.box(tx+side*1.35,ty+.2,tz,.22,.54,.6,[69,73,69]);
  }
 });
}

// Fase 11.3: street-level hillside character, deliberately beyond the driving lane.
// Decorative meshes only; original collision and nav meshes remain unchanged.
export const STREET_REMASTER_113=Object.freeze({retainingWalls:10,stairFlights:4,streetSigns:8});
export const STREET_REMASTER_113_ANCHORS=Object.freeze([
 [-205,335],[-150,348],[-46,272],[45,330],[154,220],
 [-335,123],[-410,123],[-480,122],[-250,126],[-176,8]
].map(([x,z])=>Object.freeze({x,z})));
export function streetArt113Position(anchor){
 const near=nearestStreet(anchor.x,anchor.z);let best=null;
 for(const side of [-1,1])for(const offset of [18.5,22,26]){
  const x=near.x+near.nx*side*offset,z=near.z+near.nz*side*offset;
  const distance=nearestStreet(x,z).distance;
  if(!best||distance>best.clearance)best={x,z,clearance:distance,near};
 }
 return best;
}
function buildStreetArt113(g){
 const masonry=[[123,119,104],[143,132,113],[112,111,102]],metal=[74,80,79],ceramic=[184,168,135];
 const anchors=STREET_REMASTER_113_ANCHORS;
 anchors.forEach((anchor,i)=>{
  const {x,z,near}=streetArt113Position(anchor);
  // Choose the clear side of intersections, away from all nearby streets.
  const span=9.5+(i%3)*2,parts=5;
  for(let j=0;j<parts;j++){
   const along=(j-(parts-1)/2)*span/parts;
   const cx=x+near.tx*along,cz=z+near.tz*along,y=cityElevation(cx,cz);
   const horizontal= Math.abs(near.tx)>Math.abs(near.tz);
   g.box(cx,y+1.05+(j%2)*.12,cz,horizontal?span/parts+.16:.54,2.1+(j%2)*.24,horizontal?.54:span/parts+.16,masonry[(i+j)%3]);
   g.box(cx,y+2.18+(j%2)*.12,cz,horizontal?span/parts+.22:.78,.22,horizontal?.78:span/parts+.22,ceramic);
  }
  // A small, recessed warning plaque at each retaining wall.
  const px=x+near.tx*span*.38,pz=z+near.tz*span*.38,py=cityElevation(px,pz);
  g.box(px,py+1.55,pz,1.1,.55,.14,[85,101,104]);
 });
 const climbs=[[-104,84,-104,126],[-78,-106,-42,-106],[48,44,48,87],[184,-5,220,-5]];
 climbs.forEach(([ax,az,bx,bz],i)=>{
  const dx=bx-ax,dz=bz-az,length=Math.hypot(dx,dz),tx=dx/length,tz=dz/length,nx=tz,nz=-tx;
  // Narrow steps and handrails placed alongside existing neighborhood stairways.
  const stepCount=9;
  for(let k=0;k<stepCount;k++){
   const t=(k+.5)/stepCount,cx=ax+dx*t,cz=az+dz*t,y=cityElevation(cx,cz);
   g.box(cx,y+.10,cz,2.9,.18,2.9,k%3===0?[144,133,113]:[127,123,110]);
   if(k%3===0)for(const side of [-1,1]){
    const rx=cx+nx*2.15*side,rz=cz+nz*2.15*side,ry=cityElevation(rx,rz);
    g.box(rx,ry+.95,rz,.14,1.9,.14,metal);
   }
  }
  const midx=(ax+bx)/2,midz=(az+bz)/2;
  for(const side of [-1,1]){
   const rx=midx+nx*2.15*side,rz=midz+nz*2.15*side,ry=cityElevation(rx,rz);
   g.box(rx,ry+1.92,rz,Math.abs(tx)>.7?length*.85:.13,.12,Math.abs(tz)>.7?length*.85:.13,metal);
  }
 });
 // Eight modest period-correct unbranded wayfinding signs beside, not on, the streets.
 anchors.slice(0,8).forEach((anchor,i)=>{
  const pos=streetArt113Position(anchor),n=pos.near,x=pos.x,z=pos.z,y=cityElevation(x,z);
  g.box(x,y+1.85,z,.15,3.7,.15,metal);
  g.box(x,y+3.65,z,2.5,.68,.13,i%2?[66,100,115]:[95,112,104]);
  g.box(x,y+3.68,z+.09,2.08,.1,.07,[212,205,172]);
 });
}

// Fase 11.4: district-specific ambient street life. These are deliberately
// non-interactive details outside the carriageways, not new NPCs or colliders.
export const ATMOSPHERE_114=Object.freeze({carmelCorners:6,graciaShops:6,litWindows:18});
export const ATMOSPHERE_114_ANCHORS=Object.freeze([
 [-205,340],[-150,350],[-46,270],[45,328],[154,230],[-176,15],
 [-335,122],[-410,123],[-480,120],[-410,195],[-335,175],[-480,190]
].map(([x,z])=>Object.freeze({x,z})));
export function ambient114Placement(anchor){
 const road=nearestStreet(anchor.x,anchor.z);
 let best=null;
 for(const side of [-1,1])for(const offset of [20,24,28,32]){
  const x=road.x+road.nx*side*offset,z=road.z+road.nz*side*offset;
  const clearance=nearestStreet(x,z).distance;
  if(!best||clearance>best.clearance)best={x,z,clearance};
 }
 return best;
}
function buildAmbient114(g){
 const dark=[64,69,69],iron=[83,88,82],terracotta=[153,103,72],leaf=[69,103,73],gold=[207,166,92];
 ATMOSPHERE_114_ANCHORS.forEach((anchor,i)=>{
  const {x,z}=ambient114Placement(anchor),y=cityElevation(x,z);
  if(i<ATMOSPHERE_114.carmelCorners){
   // Hilltop corner: masonry bench, weathered planter and a community notice board.
   g.box(x,y+.43,z,3.8,.86,1.0,[133,121,103]);
   g.box(x,y+1.08,z-.4,3.8,.9,.2,[115,104,90]);
   g.box(x+3,y+.52,z,1.28,1.05,1.18,terracotta);
   g.cylinder(x+3,y+1.39,z,.58,1.05,6,leaf);
   g.box(x-3.2,y+1.58,z,.18,3.1,.18,iron);
   g.box(x-3.2,y+2.71,z,2.25,1.13,.20,[111,107,89]);
   g.box(x-3.2,y+2.73,z+.12,1.66,.45,.06,[197,186,149]);
  }else{
   // Gràcia: shuttered shopfront, period pavement cafe table and warm lantern.
   g.box(x,y+1.2,z,3.5,2.4,.38,[119,106,86]);
   for(let slat=0;slat<5;slat++)g.box(x,y+.38+slat*.34,z+.23,3.0,.08,.08,[76,88,87]);
   g.cylinder(x+3.15,y+.88,z,.65,.10,8,[132,107,81]);
   g.cylinder(x+3.15,y+.43,z,.10,.86,7,dark);
   g.box(x-2.6,y+1.52,z,.13,3.04,.13,iron);
   g.box(x-2.6,y+3.1,z,.95,.55,.78,gold);
   g.box(x-2.6,y+3.41,z,1.10,.13,.95,dark);
  }
 });
 // Warm window accents are built directly onto the established Gràcia facades.
 // Their calibrated color is recognized by the existing night shader.
 const grace=[[-346,8],[-394,24],[-473,36],[-500,58],[-352,250],[-423,224]];
 for(const [i,[x,z]] of grace.entries()){
  const w=22+(i%3)*4,d=18,h=15+(i%4)*3,y=cityElevation(x,z);
  for(let j=0;j<3;j++){
   const wx=x+(j-1)*w*.25,wy=y+7.1+(j%2)*3.3;
   g.box(wx,wy,z+d/2+.44,1.45,1.5,.10,gold);
   g.box(wx,wy+.78,z+d/2+.54,1.72,.12,.15,[97,83,65]);
  }
 }
}

// Fase 11.7 — architecture silhouettes, not extra roadside clutter. All features
// attach to established facade footprints; physics and road bounds are untouched.
export const ARCHITECTURAL_PASS_117=Object.freeze({graciaGalleries:9,carmelRooflines:8});
function buildArchitecturalPass117(g){
 const gracia=[[-346,8],[-394,24],[-473,36],[-500,58],[-352,250],[-423,224],[-489,210],[-560,165],[-446,118]];
 for(const [i,[x,z]] of gracia.entries()){
  const w=22+(i%3)*4,d=18,h=15+(i%4)*3,y=cityElevation(x,z),face=z+d/2;
  // Continuous projecting upper gallery instead of a flat front painted with windows.
  g.box(x,y+8.4,face+1.02,w*.73,.31,2.15,[157,143,120]);
  g.box(x,y+9.83,face+2.06,w*.73,.15,.18,[91,86,78]);
  for(const side of [-1,1])g.box(x+side*w*.365,y+9.08,face+1.97,.14,1.52,.18,[91,86,78]);
  // Layered roof profile breaks the repetitive rectangular skyline.
  g.taperedBox(x,y+h-.11,z,[w+.54,d+.64],[w-.92,d-.85],y+h+.84,[128,101,83]);
 }
 const carmel=[[-110,-225],[-84,-225],[-58,-225],[-110,229],[-83,229],[72,216],[104,216],[210,185]];
 for(const [i,[x,z]] of carmel.entries()){
  const w=11+(i%3)*2,d=10,h=6+(i%3)*1.2,y=cityElevation(x,z);
  // Sloping small roof cap and rain gutter give each hillside house a distinct profile.
  g.taperedBox(x,y+h+.39,z,[w+.85,d+.8],[w-1.5,d-1.2],y+h+1.65,i%2?[134,90,74]:[114,104,91]);
  g.box(x,y+h+.42,z+d/2+.48,w+.8,.17,.28,[82,86,81]);
 }
}


// Fase 11.8 — a material and window rhythm pass attached to existing footprints.
// No roadway objects, no external textures, no changes to physics or collisions.
export const FACADE_MATERIAL_PASS_118=Object.freeze({gracia:9,carmel:8,nightWindows:18});
export const FACADE_MATERIALS_118=Object.freeze({
  plaster:Object.freeze([[173,150,124],[197,171,140],[170,175,164]]),
  base:Object.freeze([109,104,94]),
  frame:Object.freeze([89,79,68]),
  shutter:Object.freeze([94,110,99]),
  darkGlass:Object.freeze([46,69,80]),
  litGlass:Object.freeze([207,166,92]),
  tile:Object.freeze([126,148,139])
});
function buildFacadeMaterials118(g){
 const gracia=[[-346,8],[-394,24],[-473,36],[-500,58],[-352,250],[-423,224],[-489,210],[-560,165],[-446,118]];
 for(const [i,[x,z]] of gracia.entries()){
  const w=22+(i%3)*4,d=18,h=15+(i%4)*3,y=cityElevation(x,z),front=z+d/2;
  const plaster=FACADE_MATERIALS_118.plaster[i%3];
  // A narrow band of raised plaster and a ceramic shopfront base adds surface rhythm.
  g.box(x,y+4.98,front+.19,w-.9,.14,.22,plaster);
  g.box(x,y+1.17,front+.28,w-.95,.56,.20,FACADE_MATERIALS_118.tile);
  for(let j=-1;j<=1;j++){
   const xx=x+j*w*.245,lit=(i+j+9)%3===0;
   // Recessed dark glazing, iron surrounds, and shutter slats have separate depth.
   g.box(xx,y+6.85,front+.26,2.12,2.30,.13,FACADE_MATERIALS_118.frame);
   g.box(xx,y+6.85,front+.35,1.72,1.88,.08,lit?FACADE_MATERIALS_118.litGlass:FACADE_MATERIALS_118.darkGlass);
   for(const side of [-1,1])g.box(xx+side*1.20,y+6.84,front+.35,.28,2.21,.10,FACADE_MATERIALS_118.shutter);
   g.box(xx,y+5.59,front+.46,2.54,.15,.34,ART_PALETTE.windowLedge);
  }
 }
 const carmel=[[-110,-225],[-84,-225],[-58,-225],[-110,229],[-83,229],[72,216],[104,216],[210,185]];
 for(const [i,[x,z]] of carmel.entries()){
  const w=11+(i%3)*2,d=10,h=6+(i%3)*1.2,y=cityElevation(x,z),front=z+d/2;
  const plaster=FACADE_MATERIALS_118.plaster[(i+1)%3];
  g.box(x,y+2.16,front+.22,w-.48,.13,.27,plaster);
  g.box(x,y+.61,front+.29,w-.56,.35,.16,FACADE_MATERIALS_118.base);
  for(const side of [-1,1]){
   const xx=x+side*w*.27;
   g.box(xx,y+3.74,front+.33,1.6,1.72,.10,FACADE_MATERIALS_118.frame);
   g.box(xx,y+3.74,front+.40,1.35,1.43,.07,(i+side+5)%3===0?FACADE_MATERIALS_118.litGlass:FACADE_MATERIALS_118.darkGlass);
   g.box(xx,y+2.85,front+.47,1.94,.12,.24,ART_PALETTE.windowLedge);
  }
 }
}

function buildSecretMarkers(g){
 // Eight permanent brass micro-plaques, left visible after discovery: clues, not pickups.
 // Short pillars at street level; the archive distinguishes discovered vs undiscovered.
 for(const secret of DISCOVERIES){
  const near=nearestStreet(secret.x,secret.z);
  const x=secret.x+near.nx*11,z=secret.z+near.nz*11,y=cityElevation(x,z);
  g.box(x,y+.18,z,3.2,.36,3.2,[89,100,98]);
  g.box(x,y+.86,z,1.6,1.2,1.2,[94,108,103]);
  g.box(x,y+1.55,z,2.2,.22,1.6,[205,166,96]);
  g.box(x,y+1.67,z,1.35,.04,.65,[60,78,78]);
 }
}

// Secondary characters have distinct 1984 silhouettes, clothing and props.
// Characters are separate dynamic meshes. City geometry retains only ground plaques and evidence.
export const CONTACT_VISUAL_PROFILES=Object.freeze([
 Object.freeze({id:'manel',coat:[65,112,102],trousers:[46,54,51],hair:[66,59,48],accessory:'toolbox'}),
 Object.freeze({id:'clara',coat:[117,87,121],trousers:[54,48,65],hair:[64,40,30],accessory:'satchel'}),
 Object.freeze({id:'nuria',coat:[151,118,79],trousers:[46,52,66],hair:[43,36,32],accessory:'camera'})
]);
function buildContactFigures(g){
 for(const [i,c] of CONTACTS.entries()){
  const near=nearestStreet(c.x,c.z),x=c.x+near.nx*12,z=c.z+near.nz*12,y=cityElevation(x,z),v=CONTACT_VISUAL_PROFILES[i];
  g.cylinder(x,y+.12,z,2.5,.24,10,[78,116,103]);
  // Adjacent distinct conversation signage and an evidence marker.
  g.box(x+2.5,y+1,z,1.2,2,1.2,[77,125,105]);
  g.box(x+2.5,y+2.17,z,2.4,.23,1.5,[189,212,166]);
  const item=nearestStreet(c.location.x,c.location.z),px=c.location.x+item.nx*12,pz=c.location.z+item.nz*12,py=cityElevation(px,pz);
  g.box(px,py+.32,pz,2.8,.65,2.4,[102,111,111]);
  g.box(px,py+.72,pz,1.5,.15,1.1,[225,160,89]);
  g.box(px,py+.81,pz,.8,.05,.45,[249,220,155]);
 }
}

export function contactPlacement(contact){
 const near=nearestStreet(contact.x,contact.z);
 const x=contact.x+near.nx*12,z=contact.z+near.nz*12;
 return {x,y:cityElevation(x,z),z};
}

// Fase 11.9: compact street-level assets. Only decorative geometry;
// the nearest-road test keeps all objects beyond the drivable surface.
export const STREET_DETAIL_119=Object.freeze([
 {x:-205,z:325,kind:'stop'}, {x:-150,z:344,kind:'planter'},
 {x:-410,z:124,kind:'stop'}, {x:-480,z:132,kind:'planter'},
 {x:-335,z:142,kind:'utility'}, {x:-46,z:333,kind:'utility'},
 {x:-700,z:45,kind:'stop'}, {x:-785,z:-400,kind:'utility'},
 {x:-875,z:-480,kind:'stop'}, {x:154,z:44,kind:'planter'}
].map(o=>Object.freeze(o)));
export function streetDetailPlacement(entry){
 const q=nearestStreet(entry.x,entry.z);
 const side=((entry.x-q.x)*q.nx+(entry.z-q.z)*q.nz)>=0?1:-1;
 // Search both sides and a short distance along the street to avoid junctions.
 let chosen=null;
 for(const along of [0,9,-9,18,-18,28,-28])for(const sign of [side,-side]){
  const x=q.x+q.nx*sign*(CITY.sidewalkHalf+5)+q.tx*along;
  const z=q.z+q.nz*sign*(CITY.sidewalkHalf+5)+q.tz*along;
  if(nearestStreet(x,z).distance>=CITY.sidewalkHalf+3){chosen={x,z};break;}
  if(chosen)break;
 }
 if(!chosen)throw Error('No safe street detail placement: '+entry.x+','+entry.z);
 return {...chosen,y:cityElevation(chosen.x,chosen.z),kind:entry.kind};
}
function buildStreetDetails119(g){
 for(const entry of STREET_DETAIL_119){
  const p=streetDetailPlacement(entry),y=p.y,{x,z}=p;
  if(nearestStreet(x,z).distance<CITY.roadHalf+2)continue;
  if(p.kind==='stop'){
   // Two-post 1980s-style neighbourhood bus-stop shelter, without advertising.
   const metal=[71,85,88],roof=[92,101,98],glass=[103,136,144];
   for(const ox of [-1.7,1.7])g.box(x+ox,y+1.55,z,.16,3.1,.16,metal);
   g.box(x,y+3.16,z,4.3,.22,2.2,roof);
   g.box(x,y+1.65,z+.92,3.7,2.55,.11,glass);
   g.box(x,y+.61,z-.45,3.1,.17,.9,[106,92,72]);
   for(const ox of [-1.2,1.2])g.box(x+ox,y+.34,z-.45,.17,.55,.78,metal);
  }else if(p.kind==='utility'){
   g.box(x,y+.94,z,1.08,1.88,.83,[100,116,115]);
   g.box(x,y+1.68,z-.43,.75,.22,.055,[64,76,75]);
   g.box(x,y+.75,z-.43,.74,.08,.06,[191,186,159]);
   g.box(x,y+.24,z-.43,.68,.07,.06,[191,186,159]);
  }else{
   g.box(x,y+.3,z,1.65,.6,1.48,[153,124,95]);
   g.box(x,y+.66,z,1.38,.13,1.24,[83,103,71]);
   for(const ox of [-.36,.29]){
    g.box(x+ox,y+1.12,z,.10,.88,.10,[72,91,62]);
    g.box(x+ox,y+1.48,z,.60,.34,.57,[63,111,71]);
   }
  }
 }
}


// Fase 11.19 — rooftop silhouettes, visible from uphill roads and chase camera.
// Everything is above existing roofs: no collision, street width or waypoint changes.
export const ROOFTOP_SILHOUETTES_1119=Object.freeze({gracia:9,carmel:8});
export const ROOFTOP_SILHOUETTE_SITES_1119=Object.freeze({
 gracia:Object.freeze([[-346,8],[-394,24],[-473,36],[-500,58],[-352,250],[-423,224],[-489,210],[-560,165],[-446,118]]),
 carmel:Object.freeze([[-110,-225],[-84,-225],[-58,-225],[-110,229],[-83,229],[72,216],[104,216],[210,185]])
});
function buildRooftopSilhouettes1119(g){
 const {gracia,carmel}=ROOFTOP_SILHOUETTE_SITES_1119;
 for(const [i,[x,z]] of gracia.entries()){
  const h=15+(i%4)*3,y=cityElevation(x,z)+h+.86;
  const dx=(i%2?4:-4),dz=(i%3-1)*2;
  // Small chimney stacks and copper caps break repeated flat rooflines.
  g.box(x+dx,y+.95,z+dz,1.6,1.9,1.45,[136,117,99]);
  g.box(x+dx,y+1.96,z+dz,1.96,.22,1.78,[98,92,86]);
  if(i%3===0){
   // Radio aerial: period detail, narrow and above the roofline.
   g.box(x-dx,y+2.0,z-dz,.14,3.9,.14,[73,78,80]);
   g.box(x-dx,y+3.63,z-dz,2.6,.10,.12,[73,78,80]);
  }
 }
 for(const [i,[x,z]] of carmel.entries()){
  const h=6+(i%3)*1.2,y=cityElevation(x,z)+h+1.7;
  // Roof tank, vent and shade: hillside house profile in near and medium distance.
  g.box(x+1.8,y+.65,z-.7,2.15,1.2,1.8,[92,103,100]);
  g.box(x+1.8,y+1.32,z-.7,2.35,.15,2,[72,79,75]);
  g.box(x-2.1,y+.59,z+1.2,.75,1.1,.75,[160,135,110]);
 }
}

// Fase 11.20 — curated hillside panorama, an original fictionalized terrace.
// All meshes are decorative: existing streets, collision logic and objective sites stay unchanged.
export const CARMEL_PANORAMA_1120=Object.freeze({x:270,z:-163,terraces:3,arches:4,lamps:3});
function buildCarmelPanorama1120(g){
 const {x,z}=CARMEL_PANORAMA_1120;
 const y=cityElevation(x,z),stone=[153,137,110],pale=[193,173,140],iron=[73,79,78],tile=[126,80,65];
 // Layered viewing terrace on the outside of the road bend; weathered masonry makes the hill legible.
 for(let level=0;level<3;level++){
  const dz=level*7,dy=level*.58;
  g.box(x,y+.32+dy,z+dz,31-level*3,.65,9,level===1?pale:stone);
  g.box(x,y+1.2+dy,z+dz+4.35,30-level*3,1.3,.65,stone);
 }
 for(let i=0;i<7;i++){
  const sx=x-10+i*3.1,sy=cityElevation(sx,z-5);
  g.box(sx,sy+.15+i*.075,z-4.8,2.8,.3,3.2,[159,149,129]);
 }
 // Four arched alcoves on a restrained neighborhood pavilion (not an interior).
 const px=x+4,pz=z+17,py=cityElevation(px,pz);
 g.box(px,py+4,pz,23,8,5,[181,160,128]);
 g.box(px,py+8.4,pz,25,1.15,6.2,tile);
 for(let i=0;i<4;i++){
  const ax=px-8.1+i*5.4;
  g.box(ax,py+2.6,pz-2.57,3.6,4.6,.20,[75,84,85]);
  g.box(ax,py+5.03,pz-2.67,4.15,.57,.24,pale);
  g.box(ax-1.9,py+2.55,pz-2.72,.35,4.5,.35,pale);
  g.box(ax+1.9,py+2.55,pz-2.72,.35,4.5,.35,pale);
 }
 // Framed skyline and period streetlight silhouettes visible in the approach.
 for(const [lx,lz] of [[x-12,z-1],[x+12,z+1],[x+10,z+14]]){
  const ly=cityElevation(lx,lz);
  g.cylinder(lx,ly,lz,.14,5.6,7,iron);
  g.box(lx,ly+5.6,lz,1.25,.35,1.25,[217,181,111]);
 }
 for(const [dx,dz] of [[-15,15],[14,15]]){
  const ax=x+dx,az=z+dz,ay=cityElevation(ax,az);
  g.box(ax,ay+.55,az,2.5,1.1,2.2,tile);
  g.cylinder(ax,ay+1.7,az,.18,2.4,7,[88,92,69]);
  g.cylinder(ax,ay+3.1,az,1.3,2.2,9,[75,101,65]);
 }
}

// Fase 11.21 — identidad de los distritos menos remasterizados.
// Ornamentos sobre cubiertas existentes: sin nuevos obstáculos ni cambios de colisión.
export const DISTRICT_IDENTITY_1121=Object.freeze({eixample:12,port:7,montjuic:8});
function buildDistrictIdentity1121(g){
 // Eixample: coronaciones, patios de luces y pequeños torreones sobre edificios existentes.
 for(let i=0;i<4;i++)for(let j=0;j<3;j++){
  const x=eixamplePlotX(i),z=-79+j*115,h=22+((i+j)%3)*5,y=cityElevation(x,z);
  const stone=(i+j)%2?[153,140,121]:[176,163,144];
  g.box(x,y+h+1.2,z-11,18,1.45,1.1,stone);
  for(const dx of [-7,7])g.box(x+dx,y+h+2.1,z-11,1.1,2.2,1.4,[109,106,100]);
  g.box(x+10,y+h+1.6,z+9,5,2.4,5,[105,112,107]);
  g.box(x+10,y+h+2.95,z+9,6,.36,6,[76,85,82]);
 }
 // Puerto: luminarias altas y conductos sobre siete cubiertas industriales existentes.
 for(let i=0;i<7;i++){
  const x=-950+(i%2)*325,z=portWarehouseZ(i),y=cityElevation(x,z),h=10+(i%3)*2;
  for(const dx of [-13,13]){
   g.box(x+dx,y+h+2.15,z,2.5,3.4,3.2,[92,104,105]);
   g.box(x+dx,y+h+4,z,3.2,.35,3.7,[174,158,118]);
  }
  g.cylinder(x,y+h+3.5,z-12,.22,6.2,7,[107,111,105]);
  g.box(x,y+h+6.7,z-12,2,.55,1,[228,191,124]);
 }
 // Montjuïc: almenas y una atalaya sobre la fortificación ya existente.
 const fx=-1480,fz=-245,fy=cityElevation(fx,fz);
 for(let i=0;i<8;i++){
  const bx=fx-17.5+i*5;
  g.box(bx,fy+15.5,fz-14.5,2.5,2.6,2.5,[156,146,124]);
 }
 g.cylinder(fx,fy+18.5,fz,3.8,7.5,9,[160,151,131]);
 g.cylinder(fx,fy+22.65,fz,4.6,.8,9,[190,169,137]);
}

// Fase 11.22 — lectura de material a la altura de la cámara, sin tocar calzadas.
// Las molduras se apoyan en fachadas existentes (z +/- 19) y nunca generan colisiones.
export const STREET_LEVEL_ART_1122=Object.freeze({eixampleEntrances:12,portBays:7});
function buildStreetLevelArt1122(g){
 // Portales del Eixample: zócalos de piedra, jambas, dinteles y marcos con sombras.
 for(let i=0;i<4;i++)for(let j=0;j<3;j++){
  const x=eixamplePlotX(i),z=-79+j*115,y=cityElevation(x,z),front=z+19.15;
  const stone=(i+j)%2?[138,127,113]:[167,149,125];
  g.box(x,y+2.05,front+.16,8,4.1,.28,[59,68,68]);
  for(const side of [-1,1]){
   g.box(x+side*4.1,y+2.45,front+.32,.62,4.9,.7,stone);
   g.box(x+side*3.28,y+1.15,front+.38,.18,2.2,.18,[188,169,138]);
  }
  g.box(x,y+4.92,front+.38,9,.62,.85,stone);
  g.box(x,y+.25,front+.53,9,.5,1.1,[114,103,93]);
  g.box(x,y+2.25,front+.36,.14,3.15,.2,[173,152,113]);
 }
 // Puerto: portones segmentados y nervaduras de metal; anclados al frente de cada nave.
 for(let i=0;i<7;i++){
  const x=-950+(i%2)*325,z=portWarehouseZ(i),y=cityElevation(x,z),front=z+19.88;
  for(let bay=0;bay<3;bay++){
   const bx=x-15+bay*15;
   for(let line=0;line<4;line++)g.box(bx,y+1.15+line*1.05,front+.09,9.7,.1,.2,[137,147,141]);
   g.box(bx-5.12,y+3,front+.2,.32,6.1,.42,[66,77,81]);
   g.box(bx+5.12,y+3,front+.2,.32,6.1,.42,[66,77,81]);
   g.box(bx,y+6.18,front+.22,11,.28,.45,[174,143,96]);
  }
 }
}

// Fase 11.23 — ocho fachadas piloto de El Carmel, con identidad de barrio.
// El conjunto es geometría estática de bajo coste; no toca calzada ni colisiones.
export const CARMEL_VISUAL_PASS_1123=Object.freeze({houses:8,shopSigns:3,street:'El Carmel · 1984'});
const SHOP_GLYPHS_1123=Object.freeze({
 A:['010','101','111','101','101'],B:['110','101','110','101','110'],E:['111','100','110','100','111'],
 G:['011','100','101','101','011'],I:['111','010','010','010','111'],J:['001','001','001','101','010'],L:['100','100','100','100','111'],Q:['010','101','101','111','011'],
 R:['110','101','110','101','101'],S:['011','100','010','001','110'],T:['111','010','010','010','010'],U:['101','101','101','101','111']
});
function pixelShopName1123(g,label,x,y,z,pixel,color,mirror=false){
 let cursor=mirror?x+label.length*pixel*4:x;
 const letters=mirror?[...label].reverse():[...label];
 for(const letter of letters){
  const glyph=SHOP_GLYPHS_1123[letter];if(!glyph){cursor+=pixel*4;continue;}
  for(let row=0;row<glyph.length;row++)for(let col=0;col<glyph[row].length;col++)if(glyph[row][col]==='1')
   g.box(cursor+(mirror?-col:col)*pixel,y+(glyph.length-1-row)*pixel,z,pixel*.76,pixel*.76,.10,color);
  cursor+=mirror?-pixel*4:pixel*4;
 }
}
function buildCarmelVisualPass1123(g){
 const homes=[[-110,-225,11,10,6],[-84,-225,13,10,7.2],[-58,-225,15,10,8.4],[-110,229,11,10,6],[-83,229,13,10,7.2],[72,216,15,10,8.4],[104,216,11,10,6],[210,185,15,10,8.4]];
 const plaster=[[189,160,128],[163,174,158],[198,180,145],[176,157,139]],stone=[119,106,91],iron=[61,69,67];
 homes.forEach(([x,z,w,d,h],i)=>{
  const y=cityElevation(x,z),front=z+d/2+.14,wall=plaster[i%plaster.length];
  // A distinct two-tone street-facing elevation breaks the repeated plain cube.
  g.box(x,y+.62,front+.05,w-.34,1.12,.16,i%3===0?[133,81,62]:stone);
  g.box(x,y+h*.48,front+.02,w-.7,.16,.20,[211,196,164]);
  for(const side of [-1,1]){
   g.box(x+side*(w/2-.32),y+h*.49,front+.08,.40,h-.65,.24,wall.map(v=>Math.max(0,v-24)));
   g.box(x+side*(w/2-.48),y+h+.08,z,.22,.55,d+.34,iron);
  }
  // Deep window reveals, stone sills and shutter leaves sized for a hillside home.
  for(const [windowIndex,dx] of [-1,1].entries()){
   const wx=x+dx*w*.23,wy=y+3.22,ww=1.74;
   g.box(wx,wy,front+.12,ww,1.72,.12,[49,70,76]);
   g.box(wx,wy,front+.22,.12,1.84,.20,[205,190,157]);
   for(const side of [-1,1]){
    g.box(wx+side*(ww/2+.16),wy,front+.30,.28,1.62,.28,[112,91,68]);
   }
   g.box(wx,wy-.96,front+.29,ww+.72,.18,.48,[213,197,165]);
   // Half-height flower railings alternate with a compact projecting balcony.
   if((i+windowIndex)%2===0){
    const by=wy-1.02;
    g.box(wx,by+.53,front+.82,ww+1.0,.10,.10,iron);
    for(let post=0;post<6;post++)g.box(wx-(ww+.72)/2+post*(ww+.72)/5,by+.27,front+.82,.055,.52,.055,iron);
    g.box(wx,by+.08,front+.87,1.18,.27,.42,[143,86,61]);
    g.cylinder(wx-.30,by+.22,front+.88,.19,.36,5,[75,105,67]);
    g.cylinder(wx+.25,by+.22,front+.88,.19,.36,5,[83,116,72]);
   }
  }
  // Simple panelled entrance and meter cabinet, both attached to the facade.
  const doorX=x+(i%2?-.23:.23)*w,doorY=y+1.65;
  g.box(doorX,doorY,front+.15,1.30,3.30,.18,[61,75,73]);
  g.box(doorX,doorY,front+.27,1.02,2.98,.08,i%2?[115,78,53]:[91,102,83]);
  g.box(doorX+.31,doorY,front+.33,.055,2.62,.06,[194,168,123]);
  g.box(x+w*.39,y+1.12,front+.23,.48,.86,.32,[104,116,108]);
  // Low parapet and roof service pieces define the silhouette from the road below.
  g.box(x,y+h+.39,z,w+.38,.25,d+.36,[123,108,90]);
  g.box(x+w*.28,y+h+1.12,z-d*.15,1.24,1.18,1.05,[104,112,105]);
  if(i%2===0){
   g.box(x-w*.25,y+h+1.46,z-d*.19,.12,3.1,.12,iron);
   g.box(x-w*.25,y+h+2.72,z-d*.19,2.1,.10,.12,iron);
   g.box(x-w*.25,y+h+1.95,z-d*.19,1.25,.10,.12,iron);
  }
  // Three small storefronts establish a readable human scale and 1984 street life.
  if(i===0||i===4||i===7){
   const name=i===0?'BAR':i===4?'TALLER':'QUEVIURES';
   const signW=name.length*4*.17+.55,signX=x-signW/2,signY=y+4.63;
   g.box(x,signY,front+.35,signW,.94,.20,[56,63,61]);
   g.box(x,signY,front+.48,signW-.16,.72,.08,i===4?[145,91,58]:[113,82,59]);
   pixelShopName1123(g,name,signX+.30,signY-.27,front+.55,.17,[238,215,168],true);
   for(let stripe=0;stripe<6;stripe++)g.box(x-signW*.42+stripe*signW*.168,y+3.85,front+.86,signW*.164,.14,1.03,stripe%2?[198,177,135]:[104,122,101]);
   g.box(x,y+3.48,front+1.34,signW*.84,.35,.12,[88,76,62]);
  }
  // Narrow downpipe and two clothesline panels; a little irregularity humanizes the block.
  g.box(x-w*.41,y+h*.45,front+.12,.11,h*.76,.12,[93,103,94]);
  if(i===1||i===2||i===5||i===6){
   g.box(x+.1,y+5.1,front+1.68,2.8,.055,.055,[90,89,79]);
   g.box(x-.55,y+4.58,front+1.73,.82,1.02,.08,[190,177,147]);
   g.box(x+.52,y+4.72,front+1.73,.86,.76,.08,[119,145,151]);
   g.box(x+1.12,y+4.83,front+1.73,.48,.62,.08,[173,126,91]);
  }
 });
}

// Two short street-facing sequences distinguish Gràcia's tiled shopfronts
// from Guinardó's workshop bases. All details sit on existing walls.
export const DISTRICT_CORRIDORS_019=Object.freeze({
 gracia:Object.freeze([[-346,8],[-394,24],[-473,36]].map(p=>Object.freeze(p))),
 guinardo:Object.freeze([[-110,331,2],[-10,342,4],[15,408,5]].map(p=>Object.freeze(p)))
});
function buildDistrictCorridors019(g){
 for(const [i,[x,z]] of DISTRICT_CORRIDORS_019.gracia.entries()){
  const y=cityElevation(x,z),w=22+(i%3)*4,front=z+9;
  g.box(x,y+.63,front+.22,w-2,1.2,.30,[137,110,89]);
  for(const side of [-1,1]){
   g.box(x+side*(w/2-1.3),y+2.55,front+.27,.30,3.8,.35,[171,142,112]);
   g.box(x+side*(w*.30),y+8,front+.23,1.05,2.4,.15,[122,91,71]);
  }
  if(i===1){
   g.box(x,y+2,front+.22,7.1,3.2,.18,[72,88,83]);
   g.box(x,y+3.85,front+.38,8.4,.55,.24,[171,123,87]);
   for(let stripe=0;stripe<5;stripe++)
    g.box(x-3.36+stripe*1.68,y+3.45,1.02+front,1.6,.13,1.15,stripe%2?[191,173,136]:[112,132,115]);
  }
  // Compact recessed shopfront and period awning on each Gràcia block.
  if(i!==2)g.box(x,y+1.55,front+.34,7.1,2.55,.16,[54,69,70]);
  g.box(x,y+3.02,front+.83,8.2,.30,.94,i===1?[161,104,70]:[115,121,91]);
 }
 for(const [i,[x,z,source]] of DISTRICT_CORRIDORS_019.guinardo.entries()){
  const y=cityElevation(x,z),w=16+(source%2)*6,front=z+8;
  g.box(x,y+.68,front+.19,w-1.9,1.3,.27,[116,96,82]);
  for(const side of [-1,1]){
   g.box(x+side*(w/2-1),y+2.9,front+.25,.38,4.6,.34,[99,105,101]);
   g.box(x+side*(w*.28),y+8.1,front+.20,1,2.05,.14,[128,113,94]);
  }
  if(i===1){
   g.box(x,y+2.2,front+.22,6.6,3.6,.16,[82,97,101]);
   g.box(x,y+4.24,front+.30,7.4,.4,.24,[178,139,94]);
  }
  // Guinardó receives a small workshop or grocery window and a deep canopy.
  g.box(x,y+1.52,front+.34,6.4,2.45,.16,[52,68,70]);
  g.box(x,y+3.04,front+.82,8.4,.30,1.02,source%2?[156,101,65]:[135,124,82]);
 }
}

// The first journey and the main destinations have a common architectural
// language. Every piece is attached to an existing facade or roof: these are
// landmarks seen from the road, not new buildings or invisible obstacles.
export const CITY_LANDMARKS_026=Object.freeze({carmel:2,gracia:3,eixample:4,port:3});
function buildCityLandmarks026(g){
 const iron=[67,75,72],cream=[211,192,156],terracotta=[157,91,67];
 // The two useful Carmel destinations are readable at driving distance.
 for(const {x,z,w,d,h,label,color} of [
  {x:WORKSHOP_LOCATION[0],z:WORKSHOP_LOCATION[1]+19,w:19,d:12,h:6.4,label:'TALLER',color:terracotta},
  {x:-22,z:192,w:23,d:13,h:6.9,label:'GARAJE',color:[89,110,105]}
 ]){
  const y=cityElevation(x,z),front=z-d/2;
  g.box(x,y+h+.34,z,w+1,.46,d+1,[105,93,79]);
  g.box(x,y+h+.65,front-.35,w*.74,.91,.21,iron);
  g.box(x,y+h+.65,front-.48,w*.71,.71,.08,color);
  pixelShopName1123(g,label,x-label.length*.46,y+h+.42,front-.55,.23,cream,true);
  for(const side of [-1,1]){
   g.box(x+side*(w/2-.48),y+3.1,front-.19,.48,5.7,.47,cream);
   g.box(x+side*(w/2-.48),y+6.05,front-.4,.84,.25,.75,terracotta);
  }
 }
 // Gràcia: three distinct ground-floor ceramic bands and shallow awnings.
 for(const [i,[x,z]] of DISTRICT_CORRIDORS_019.gracia.entries()){
  const y=cityElevation(x,z),w=22+(i%3)*4,front=z+9;
  const tile=i===0?[79,125,123]:i===1?[122,93,77]:[93,115,94];
  for(let j=0;j<9;j++)g.box(x-w*.37+j*w*.092,y+.72,front+.38,w*.088,1.18,.12,j%3===0?cream:tile);
  g.box(x,y+4.28,front+1.05,w*.64,.18,1.52,[178,145,105]);
  g.box(x,y+4.19,front+1.88,w*.65,.14,.16,iron);
  for(const side of [-1,1])g.box(x+side*w*.33,y+2.72,front+.35,.34,3.3,.35,cream);
 }
 // Eixample: repeated arcades and roof corners form a continuous avenue rhythm.
 for(let i=0;i<4;i++){
  const x=eixamplePlotX(i),z=36,y=cityElevation(x,z),front=z+19;
  for(const side of [-1,1]){
   g.box(x+side*18.3,y+12,front+.25,.9,23,.76,[182,164,135]);
   g.box(x+side*18.3,y+23.8,front+.55,1.7,.85,1.15,terracotta);
  }
  for(const bay of [-1,0,1]){
   const bx=x+bay*10.6;
   g.box(bx,y+4.4,front+.18,7.1,.53,.55,cream);
   g.box(bx,y+2.13,front+.31,.45,3.9,.42,iron);
   for(const side of [-1,1])g.box(bx+side*3.65,y+2.2,front+.27,.43,4.0,.46,cream);
  }
 }
 // Port: a compact repeated sawtooth silhouette above three existing sheds.
 for(const i of [0,2,4]){
  const x=-950+(i%2)*325,z=portWarehouseZ(i),y=cityElevation(x,z),h=10+(i%3)*2;
  for(let bay=-2;bay<=2;bay++){
   const bx=x+bay*9;
   g.taperedBox(bx,y+h+.04,z-3,[8.7,12],[6.4,9.4],y+h+2.15,[108,117,113]);
   g.box(bx,y+h+2.16,z-3,6.5,.26,9.5,[154,133,105]);
  }
 }
}

export function buildCity(){
 const g=new Builder();buildHillside(g);buildStreetSurfaces(g);buildCarmelBendSigns(g);buildRoadFinishes(g);buildHousing(g);buildNeighborhoodDetails(g);buildCarmelWorkshop(g);buildVerenneGarage(g);buildPeriodStreetscape(g);buildViewpoint(g);buildGuinardoGateway(g);buildGraciaGateway(g);buildGraciaRow(g);buildStreetSpaces(g);buildCarmelPromenade(g);buildEixampleGateway(g);buildPortGateway(g);buildMontjuicGateway(g);buildFacadeFinishes(g);buildCarmelGraciaArtPass(g);buildStreetArt113(g);buildAmbient114(g);buildArchitecturalPass117(g);buildFacadeMaterials118(g);buildRooftopSilhouettes1119(g);buildCarmelPanorama1120(g);buildDistrictIdentity1121(g);buildStreetLevelArt1122(g);buildCarmelVisualPass1123(g);buildDistrictCorridors019(g);buildCityLandmarks026(g);buildStreetDetails119(g);buildSecretMarkers(g);buildContactFigures(g);return g.finish();
}

// Capture the structural boxes through the same authored builders that draw
// them. Decorative doors, windows and roof trim never become invisible walls.
// This keeps building footprints in step with future changes to the city mesh.
function collectBuildingColliders(){
 const boxes=[];
 const collector={
  box(x,y,z,w,h,d){
   if(w<9||d<9||h<3.5)return;
   boxes.push(Object.freeze({
    id:`building-${boxes.length}`,x,z,
    minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2
   }));
  },
  quad(){},tri(){},cylinder(){},ring(){},taperedBox(){}
 };
 for(const draw of [
  buildHousing,buildCarmelWorkshop,buildVerenneGarage,
  buildGuinardoGateway,buildGraciaGateway,buildEixampleGateway,
  buildPortGateway,buildMontjuicGateway,buildCarmelGraciaArtPass,buildGraciaRow
 ])draw(collector);
 return Object.freeze(boxes);
}
export const CITY_BUILDING_COLLIDERS=collectBuildingColliders();

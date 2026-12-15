
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js';
const el=document.querySelector('#aa-viewport'),canvas=document.querySelector('#aa-canvas');
if(el&&canvas) init();
function init(){
let renderer;
try{renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});}catch(e){document.querySelector('#aa-fallback').hidden=false;document.querySelector('#aa-engine').textContent='3D unavailable';return}
renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<650?1.25:1.6));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(36,1,.05,70),room=new T.Group();scene.add(room);
scene.add(new T.HemisphereLight(0xfff8ed,0xb1a18c,1.55));
const key=new T.DirectionalLight(0xfff4e1,2.3);key.position.set(-4,8,6);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:.1,far:22});key.shadow.bias=-.0005;key.shadow.normalBias=.025;scene.add(key);
const fill=new T.DirectionalLight(0xe0e7ed,.8);fill.position.set(4,4,-3);scene.add(fill);
const studio=new T.Scene();studio.background=new T.Color(0x97958c);for(const [w,h,x,y,z,c,v] of [[6,5,-3,5,4,0xfff5e6,2.2],[4,5,4,3,1,0xe7efff,1.5],[6,4,0,6,-2,0xfff8e8,1.5]]){const panel=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(v),side:T.DoubleSide}));panel.position.set(x,y,z);panel.lookAt(0,1,0);studio.add(panel)}const pmrem=new T.PMREMGenerator(renderer);scene.environment=pmrem.fromScene(studio,.045,.1,30).texture;pmrem.dispose();studio.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});let seed=235;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
function texture(kind){
const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');const img=g.createImageData(512,512);
for(let y=0;y<512;y++)for(let x=0;x<512;x++){const i=(y*512+x)*4;let r,b,gr;
if(kind==='oak'){const a=8*Math.sin(x*.12+2*Math.sin(y*.012))+5*Math.sin(x*.45+.7*Math.sin(y*.02))+3*(rand()-.5);r=144+a;gr=111+a;b=77+a;}
else if(kind==='stone'){const a=10*Math.sin(x*.025+y*.035+1.8*Math.sin(x*.014-y*.019))+6*Math.sin(y*.16+x*.08)+5*(rand()-.5);r=224+a;gr=220+a;b=209+a;}
else{const a=4*Math.sin(x*.029+y*.035)+6*(rand()-.5);r=174+a;gr=171+a;b=165+a;}
img.data[i]=r;img.data[i+1]=gr;img.data[i+2]=b;img.data[i+3]=255;}
g.putImageData(img,0,0);
if(kind==='stone'){for(let i=0;i<23;i++){let a=rand()*512,b=rand()*512;g.strokeStyle=i%3?'#f1e9d8':'#82776a';g.globalAlpha=.12+rand()*.32;g.lineWidth=.6+rand()*3;g.beginPath();g.moveTo(a-160,b+80);for(let j=0;j<8;j++){a+=47;b-=18+rand()*33;g.lineTo(a,b+Math.sin(j)*20)}g.stroke();}g.globalAlpha=1}
const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());t.wrapS=t.wrapT=T.RepeatWrapping;return t;
}
const M=(color,roughness=.75,metalness=0,map=null)=>new T.MeshStandardMaterial({color,roughness,metalness,map});
const oak=M(0xffffff,.68,0,texture('oak')),stone=M(0xffffff,.47,0,texture('stone')),floorMat=M(0xffffff,.85,0,texture('floor')),pale=M(0xc7c1b5,.72),plaster=M(0xe9e5dc,.94),dark=M(0x292724,.56),black=M(0x151716,.35,.38),metal=M(0xa5a5a0,.28,.75),white=M(0xe8e2d5,.63),inside=M(0xd7c9b6,.85),linen=M(0xb5a28e,.96),paper=M(0xe9e4d9,.98),blue=M(0x75848a,.9),glow=new T.MeshStandardMaterial({color:0xffe3ad,emissive:0xffc47d,emissiveIntensity:2.2,roughness:.4}),glass=new T.MeshPhysicalMaterial({color:0xb5a28d,transparent:true,opacity:.12,roughness:.12,metalness:.05,depthWrite:false});
oak.roughness=.49;oak.envMapIntensity=.65;stone.roughness=.3;stone.envMapIntensity=.85;metal.envMapIntensity=1.25;floorMat.roughness=.51;floorMat.envMapIntensity=.5;pale.envMapIntensity=.35;glass.envMapIntensity=1.1;

// Original procedural material swatches for this illustrative Livane model.
let photoRenderDirty=false;
const boxGeo=new T.BoxGeometry(1,1,1);
function box(parent,x,y,z,w,h,d,mat){const o=new T.Mesh(boxGeo,mat);o.position.set(x,y,z);o.scale.set(w,h,d);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
function cyl(parent,x,y,z,r,h,mat,rt=r){const o=new T.Mesh(new T.CylinderGeometry(rt,r,h,20),mat);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
const parts=[];
function group(name,x,y,z,start,end,dx=0,dy=0,dz=0,rz=0){const g=new T.Group();g.name=name;room.add(g);parts.push({g,pos:new T.Vector3(x,y,z),off:new T.Vector3(dx,dy,dz),start,end,rz});return g}
const joinery=[],drivers=[],pivots=[];
function piece(parent,x,y,z,w,h,d,mat,start,end,ox=0,oy=0,oz=0,rx=0,ry=0,rz=0){const m=box(parent,x,y,z,w,h,d,mat);joinery.push({m,home:new T.Vector3(x,y,z),off:new T.Vector3(ox,oy,oz),start,end,rx,ry,rz});return m}
function screw(parent,x,y,z,start,end,side=1){const g=new T.Group();parent.add(g);const sh=cyl(g,0,0,0,.009,.11,metal),head=cyl(g,0,.055,0,.019,.012,metal);box(g,0,.062,0,.026,.002,.004,dark);box(g,0,.062,0,.004,.002,.026,dark);const helix=new T.Curve();helix.getPoint=t=>new T.Vector3(Math.cos(t*Math.PI*10)*.011,-.048+t*.10,Math.sin(t*Math.PI*10)*.011);const th=new T.Mesh(new T.TubeGeometry(helix,32,.003,5,false),metal);g.add(th);g.position.set(x,y,z);g.rotation.z=side*Math.PI/2;drivers.push({g,home:new T.Vector3(x,y,z),start,end,side});}
function drill(parent,x,y,z,start,end,side=1){const g=new T.Group();parent.add(g);cyl(g,0,0,0,.008,.17,metal);cyl(g,0,.13,0,.032,.12,metal);box(g,0,.24,0,.12,.20,.10,M(0xc0a052,.68));box(g,0,.25,.075,.09,.15,.15,dark);box(g,0,.31,.11,.12,.045,.16,dark);g.rotation.z=side*Math.PI/2;g.position.set(x,y,z);drivers.push({g,home:new T.Vector3(x,y,z),start,end,side,tool:true});}

const shell=group('prepared substrate',0,0,0,.15,.23,0,-.55,0);
box(shell,0,-.08,0,4.65,.16,5.9,dark);
const bed=group('setting bed',0,0,0,.19,.24,0,.16,0);
const mortar=M(0x888581,.99);
box(bed,0,.005,0,4.61,.015,5.85,mortar);
for(let i=0;i<22;i++)box(bed,-2.2+i*.21,.016,0,.023,.018,5.82,mortar);
const tiled=group('large-format porcelain installation',0,0,0,.23,.39,0,0,0);
for(let x=0;x<4;x++)for(let z=0;z<5;z++){
const k=z*4+x;piece(tiled,-1.737+x*1.158,.04,-2.345+z*1.17,1.148,.046,1.16,floorMat,.23+k*.006,.28+k*.006,0,.48,0,.13);
}
const rear=group('rear wall',0,0,0,.17,.29,0,.8,-1.3);
box(rear,0,1.46,-2.96,4.65,2.92,.12,plaster);
const right=group('right wall',0,0,0,.19,.32,1.2,.65,0);
box(right,2.32,1.46,-.1,.12,2.92,5.7,plaster);
const entry=group('architectural door frame and leaf',.58,0,-2.84,.25,.52,0,0,-.35);
box(entry,-.88,1.48,0,.08,2.85,.12,oak);box(entry,.88,1.48,0,.08,2.85,.12,oak);
piece(entry,-.50,1.15,.08,.84,2.25,.068,oak,.34,.46,-.45,.28,.55,0,.35);
piece(entry,-.94,1.2,.09,.09,2.49,.12,oak,.28,.35,-.24,.32,.3);
piece(entry,-.055,1.2,.09,.09,2.49,.12,oak,.28,.35,.24,.32,.3);
piece(entry,-.50,2.47,.09,.975,.095,.12,oak,.32,.38,0,.48,.3);
for(const y of [.33,1.12,1.98])piece(entry,-.924,y,.139,.025,.09,.035,metal,.43,.49,-.15,0,.15);
piece(entry,-.17,1.04,.15,.038,.16,.035,black,.47,.52,0,0,.3);
piece(entry,-.25,1.06,.18,.17,.027,.04,black,.48,.53,0,0,.25);
box(entry,.37,1.48,.04,.91,2.85,.09,oak);
const tall=group('pale pantry and coffee station carcass',-1.24,0,-2.54,.24,.43,-1,.7,-.6);
box(tall,-.43,1.4,0,.82,2.7,.65,inside);
box(tall,.41,1.4,-.30,.85,2.7,.055,oak);box(tall,-.03,1.4,0,.045,2.7,.65,oak);box(tall,.85,1.4,0,.045,2.7,.65,oak);box(tall,.41,.45,0,.85,.8,.65,inside);box(tall,.41,2.72,0,.85,.05,.65,oak);
const pantry=group('pantry fronts',-1.24,0,-2.17,.39,.52,0,0,1.05);
for(let i=0;i<2;i++)box(pantry,-.635+i*.405,1.40,0,.396,2.62,.048,pale);
for(let i=0;i<3;i++)box(pantry,.41,.22+i*.225,0,.81,.213,.048,pale);
const coffee=group('coffee niche and glazed display',-1.24,0,-2.54,.47,.68,0,.8,1);
box(coffee,.41,.89,.02,.81,.07,.66,stone);box(coffee,.41,1.22,-.28,.82,.6,.05,stone);box(coffee,.41,1.57,0,.82,.042,.61,oak);
for(let i=0;i<3;i++){const y=1.63+i*.34;box(coffee,.41,y,0,.82,.035,.60,oak);for(let j=0;j<4;j++){cyl(coffee,.12+j*.19,y+.085,.02,.04,.13,glass,.055);cyl(coffee,.12+j*.19,y+.017,.02,.048,.015,metal);}}
for(let i=0;i<2;i++){const x=.205+i*.405;box(coffee,x,2.12,.34,.385,1.05,.009,glass);for(const s of [-1,1]){box(coffee,x+s*.191,2.12,.352,.022,1.07,.028,black);box(coffee,x,2.12+s*.525,.352,.40,.022,.028,black)}}
box(coffee,.39,1.0,.02,.34,.20,.27,black);box(coffee,.39,1.12,.045,.29,.045,.28,metal);box(coffee,.39,.96,.174,.10,.09,.08,white);box(coffee,.41,2.64,.20,.78,.018,.035,glow);
const rz0=-1.94,rz1=1.83,run=rz1-rz0,N=6,dz=run/N;
function carcass(parent,w,h,d,mat,at=.26,span=.18,upper=false){
const t=.028, f=(a,b)=>at+span*a, l=-w/2+t/2,r=w/2-t/2;
piece(parent,0,t/2,0,w,t,d,mat,f(0),f(.16),0,-.22,.22);
piece(parent,0,h/2,-d/2+.012,w,h,.024,mat,f(.12),f(.38),0,.1,-.52,-Math.PI*.38);
piece(parent,l,h/2,0,t,h,d,mat,f(.26),f(.56),-.35,-.08,0,0,0,Math.PI*.42);
piece(parent,r,h/2,0,t,h,d,mat,f(.38),f(.68),.35,-.08,0,0,0,-Math.PI*.42);
for(const x of [-1,1]){for(const z of [-1,1])screw(parent,x*(w/2-.009),.055,z*d*.35,f(.56+(x+1)*.035),f(.74+(x+1)*.035),-x);screw(parent,x*(w/2-.009),h-.055,d*.34,f(.68),f(.86),-x);}
piece(parent,0,h-t/2,0,w-t*2,t,d,mat,f(.63),f(.88),0,.44,0,.1);
if(upper){piece(parent,0,h*.48,0,w-t*2,t,d-.045,mat,f(.72),f(.96),0,0,.56);}else{
for(const y of [h*.20,h*.45,h*.70]){for(const x of [-1,1])piece(parent,x*(w/2-.047),y,0,.024,.027,d*.83,metal,f(.76),f(.98),0,0,.39);}
}
}
for(let i=0;i<N;i++){
const z=rz0+(i+.5)*dz;const g=group('base cabinet '+(i+1),1.91,.09,z,.27+i*.019,.44+i*.015,1.45,.28,0,.2);g.rotation.y=-Math.PI/2;carcass(g,dz-.012,.76,.61,inside,.265+i*.026,.20);
const f=group('oak drawer fronts '+(i+1),1.565,0,z,.44+i*.012,.57+i*.015,-.9,0,.2);for(let j=0;j<(i===3?2:3);j++){const n=i===3?2:3;const h=.75/n;piece(f,0,.11+h*(j+.5),0,.049,h-.013,dz-.022,oak,.49+i*.018+j*.025,.57+i*.018+j*.025,-.55,0,0,0,.15);piece(f,-.031,.11+h*(j+.85),0,.016,.013,dz*.66,dark,.56+i*.018+j*.025,.60+i*.018+j*.025,-.18,0,0);}
}
const toe=group('recessed plinth',1.98,0,(rz0+rz1)/2,.33,.49,1,0,0);box(toe,0,.055,0,.48,.105,run,dark);
const work=group('stone countertop with sink cutout',1.87,0,0,.58,.74,0,1.4,.2);
const sinkZ=.23,sinkD=.54,sinkW=.40,topW=.68,topY=.91;
box(work,0,topY,(rz0+sinkZ-sinkD/2)/2,topW,.09,sinkZ-sinkD/2-rz0,stone);box(work,0,topY,(sinkZ+sinkD/2+rz1)/2,topW,.09,rz1-sinkZ-sinkD/2,stone);for(const s of [-1,1])box(work,s*(sinkW/2+(topW-sinkW)/4),topY,sinkZ,(topW-sinkW)/2,.09,sinkD,stone);
box(work,0,.78,sinkZ,sinkW,.025,sinkD,black);for(const s of [-1,1]){box(work,s*sinkW/2,.84,sinkZ,.025,.13,sinkD,metal);box(work,0,.84,sinkZ+s*sinkD/2,sinkW,.13,.025,metal)}
const backsp=group('stone backsplash and floating ledge',2.21,0,(rz0+rz1)/2,.55,.72,.9,.5,0);box(backsp,0,1.30,0,.045,.70,run,stone);box(backsp,-.10,1.47,0,.235,.065,run,stone);
for(let i=0;i<7;i++){const w=run/7,z=rz0+(i+.5)*w;const u=group('pale upper cabinet '+(i+1),2.02,1.68,z,.40+i*.016,.63+i*.013,1.15,1.2,0,.13);u.rotation.y=-Math.PI/2;carcass(u,w-.013,1.16,.47,inside,.43+i*.017,.18,true);const f=group('upper door '+(i+1),1.763,0,z,.56+i*.012,.73+i*.014,-.9,.65,0);const hinge=new T.Group();hinge.position.set(0,2.25,-(w-.012)/2);f.add(hinge);box(hinge,0,0,(w-.012)/2,.047,1.155,w-.012,pale);for(const y of [-.42,.42]){const h=box(f,0,2.25+y,-(w-.012)/2,.04,.08,.045,metal);joinery.push({m:h,home:h.position.clone(),off:new T.Vector3(-.2,0,0),start:.65+i*.015,end:.71+i*.015,rx:0,ry:0,rz:0});}pivots.push({hinge,start:.69+i*.015,end:.77+i*.015,angle:-Math.PI*.47});}
const fridge=group('tall integrated cabinet',1.94,0,2.38,.37,.61,1.7,.6,.8);box(fridge,0,1.42,0,.69,2.81,.97,pale);box(fridge,-.355,1.42,0,.045,2.75,.955,pale);box(fridge,-.39,1.80,.36,.035,.82,.038,metal);box(fridge,-.39,.52,0,.037,.035,.68,metal);
const iz=.10,ix=-.62,il=2.35,iw=1.10;
for(let i=0;i<3;i++){const g=group('island cabinet '+(i+1),ix,.09,iz-il/2+(i+.5)*il/3,.31+i*.045,.51+i*.035,-1.2,.5,-.3);g.rotation.y=Math.PI/2;carcass(g,il/3-.012,.77,iw-.04,inside,.33+i*.039,.21);}
const islandToe=group('island plinth',ix,0,iz,.36,.51,-1,0,0);box(islandToe,0,.05,0,iw-.12,.10,il-.1,dark);
const islandFronts=group('oak island fronts',ix,0,iz,.48,.66,1.0,.1,0);
for(let i=0;i<3;i++){const z=-il/2+(i+.5)*il/3;for(let j=0;j<2;j++){box(islandFronts,iw/2,.29+j*.38,z,.045,.363,il/3-.012,oak);box(islandFronts,iw/2+.028,.43+j*.38,z,.018,.015,il/3*.63,dark)}}box(islandFronts,-iw/2,.48,0,.052,.75,il,oak);box(islandFronts,0,.48,-il/2,iw,.75,.045,oak);
const islandStone=group('thick veined stone island',ix,0,iz,.64,.79,0,1.6,0);box(islandStone,0,.93,0,iw+.15,.15,il+.14,stone);box(islandStone,0,.48,-il/2-.045,iw+.15,.91,.075,stone);box(islandStone,0,.48,il/2+.04,iw+.15,.91,.075,stone);
const cook=group('flush induction cooktop',ix+.02,1.014,iz-.38,.76,.84,0,.65,0);box(cook,0,0,0,.62,.025,.75,black);for(const x of [-.16,.16])for(const z of [-.20,.20]){const ring=new T.Mesh(new T.RingGeometry(.094,.101,32),new T.MeshBasicMaterial({color:0x6a6965,side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.set(x,.015,z);cook.add(ring);}
// Freestanding island with twin stone waterfalls, a clear walkway and two stools.
function stool(x,z,i){
const g=group('counter stool '+i,x,0,z,.83+i*.025,.95+i*.02,-.7,.2,.75);
for(const a of [-1,1])for(const b of [-1,1])box(g,a*.17,.31,b*.16,.035,.62,.035,black);
box(g,0,.62,0,.43,.11,.42,linen);
box(g,0,.26,0,.36,.035,.035,metal);
}
stool(ix-.94,iz-.44,0);stool(ix-.94,iz+.45,1);
const faucet=group('black faucet',2.06,0,sinkZ,.77,.88,0,.85,0);cyl(faucet,0,.965,.08,.05,.03,black);const curve=new T.CatmullRomCurve3([new T.Vector3(0,.98,.08),new T.Vector3(0,1.26,.08),new T.Vector3(-.12,1.35,.08),new T.Vector3(-.25,1.29,.08),new T.Vector3(-.28,1.17,.08)]);const tube=new T.Mesh(new T.TubeGeometry(curve,32,.019,10,false),black);tube.castShadow=true;faucet.add(tube);cyl(faucet,.03,1.04,.19,.025,.14,black);
const lights=group('integrated lighting',0,0,0,.79,.91,0,.6,0);box(lights,1.80,1.66,(rz0+rz1)/2,.04,.023,run-.05,glow);
box(lights,.54,2.88,-.55,.025,.026,3.65,glow);box(lights,-.50,2.88,-2.36,2.1,.026,.025,glow);box(lights,-.49,2.88,-.55,.025,.026,3.65,glow);
const task=new T.PointLight(0xffd6a5,3.5,3.2,2);task.position.set(1.65,1.55,-.2);scene.add(task);
const styling=group('finishing details',0,0,0,.86,1,0,.45,0);
cyl(styling,-.85,1.065,-.04,.15,.075,M(0xb7814c,.6),.18);cyl(styling,-1.02,1.08,.35,.045,.17,M(0xc99a60,.65),.035);
const green=M(0x637a38,.7);for(let j=0;j<6;j++){const o=new T.Mesh(new T.SphereGeometry(.044,12,8),green);o.position.set(1.82+Math.sin(j*2)*.09,1.015+rand()*.03,-.70+Math.cos(j*2)*.11);styling.add(o)}
box(styling,2.08,1.13,1.22,.036,.34,.25,oak).rotation.z=.12;

const canopy=group('ceiling and entry architecture',0,0,0,.80,.92,0,.75,0);box(canopy,0,2.98,0,4.65,.11,5.92,plaster);
const trim=group('lighting fittings',0,0,0,.86,.96,0,.3,0);for(const x of [-.49,.54]){piece(trim,x,2.917,-.55,.045,.013,3.65,black,.86,.92,0,.24,0);piece(trim,x,2.907,-.55,.015,.013,3.62,glow,.92,.97,0,.16,0);}
const workLights=new T.PointLight(0xffe5bd,3.5,7,2);workLights.position.set(0,2.65,1);scene.add(workLights);
// Real tools on the same working surface as the first cabinet. Saw follows a straight cut,
// then the drill and screws are shown on the first cabinet during joinery.
const bench=new T.Group();scene.add(bench);box(bench,0,.08,0,2.9,.13,1.55,dark);
for(const x of [-1.22,1.22])for(const z of [-.60,.60])box(bench,x,-.30,z,.08,.68,.08,metal);
const blank=box(bench,-.25,.17,0,1.64,.044,1.28,inside),scrap=box(bench,.79,.17,0,.44,.044,1.28,inside);box(bench,.56,.202,0,.014,.025,1.30,metal);
const saw=new T.Group();bench.add(saw);box(saw,0,.06,0,.29,.075,.30,dark);box(saw,.02,.13,0,.21,.14,.19,M(0xc3a04c,.55));const blade=cyl(saw,.10,.009,0,.108,.012,metal);blade.rotation.z=Math.PI/2;for(let k=0;k<16;k++){const tooth=box(saw,.10,.009+Math.cos(k*Math.PI/8)*.108,Math.sin(k*Math.PI/8)*.108,.012,.025,.016,metal);tooth.rotation.x=k*Math.PI/8;}
const sawHandle=box(saw,.02,.22,-.04,.12,.07,.17,black);
const bitTool=new T.Group();bench.add(bitTool);cyl(bitTool,0,.07,0,.014,.14,metal);cyl(bitTool,0,.17,0,.045,.09,metal);box(bitTool,0,.29,0,.13,.19,.13,M(0xc0a052,.65));box(bitTool,0,.28,.1,.10,.14,.19,black);
const holes=[];for(const x of [-.87,.38])for(const z of [-.47,.47]){const h=cyl(bench,x,.195,z,.018,.003,dark);holes.push(h);}
const board=new T.Group();scene.add(board);
box(board,0,-.02,0,3.8,.08,2.7,oak);box(board,0,.025,0,3.48,.016,2.36,paper);
const planLines=new T.Group();board.add(planLines);
function line(x1,z1,x2,z2,y=.036,mat=blue,w=.012){const l=Math.hypot(x2-x1,z2-z1);const m=box(planLines,(x1+x2)/2,y,(z1+z2)/2,l,.004,w,mat);m.rotation.y=-Math.atan2(z2-z1,x2-x1);return m}
const outlines=[[-1.4,-.95,1.4,-.95],[1.4,-.95,1.4,.95],[1.4,.95,-1.4,.95],[-1.4,.95,-1.4,-.95],[.88,-.84,1.3,-.84],[1.3,-.84,1.3,.84],[1.3,.84,.88,.84],[.88,.84,.88,-.84],[-.69,-.52,-.12,-.52],[-.12,-.52,-.12,.51],[-.12,.51,-.69,.51],[-.69,.51,-.69,-.52],[-1.2,-.84,-.46,-.84],[-.46,-.84,-.46,-.60],[-.46,-.60,-1.2,-.60],[-1.2,-.60,-1.2,-.84]];
const lns=outlines.map(a=>line(...a));
for(let j=0;j<7;j++)line(.88,-.84+j*.24,1.3,-.84+j*.24,.035,blue,.006);
const pencil=new T.Group();board.add(pencil);const pbody=cyl(pencil,0,0,0,.028,.37,M(0xc29a4f,.6));pbody.rotation.z=Math.PI/2;const tip=new T.Mesh(new T.ConeGeometry(.028,.075,10),M(0xe0c49a,.9));tip.rotation.z=-Math.PI/2;tip.position.x=.22;pencil.add(tip);const graphite=new T.Mesh(new T.ConeGeometry(.009,.025,8),dark);graphite.rotation.z=-Math.PI/2;graphite.position.x=.265;pencil.add(graphite);
const hammer=new T.Group();board.add(hammer);box(hammer,0,.02,0,.09,.09,.52,oak);box(hammer,0,.035,-.25,.29,.12,.13,metal);box(hammer,-.16,.035,-.25,.04,.12,.14,metal);hammer.position.set(1.34,.13,.65);hammer.rotation.y=-.5;
const nail=cyl(board,1.46,.12,.22,.012,.19,metal);cyl(board,1.46,.215,.22,.032,.014,metal);
for(let i=0;i<3;i++)box(board,-1.62,.07,-.55+i*.42,.28,.065,.34,[oak,stone,pale][i]);
const grid=new T.GridHelper(14,28,0x5e584b,0x474338);grid.position.y=-.23;scene.add(grid);const ground=new T.Mesh(new T.PlaneGeometry(100,100),new T.ShadowMaterial({opacity:.24}));ground.rotation.x=-Math.PI/2;ground.position.y=-.24;ground.receiveShadow=true;scene.add(ground);
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=v=>{v=clamp(v);return v*v*(3-2*v)},mix=(a,b,t)=>a+(b-a)*t;let progress=0,pending=false,visible=true,last=-1;
const chapters=[[0,'01 / CONCEPT','The drawing.','The plan, materials and tools establish the geometry.'],[.16,'02 / ARCHITECTURE','The structure.','The floor, wall planes and oak entry take shape.'],[.32,'03 / MILLWORK','The craft.','Cabinet carcasses, drawer fronts and the coffee station assemble in three dimensions.'],[.57,'04 / SURFACES','The material.','Veined stone worktops, the island and column come into position.'],[.81,'05 / FINISH','The experience.','Integrated lighting and the final details complete the room.']];
const title=document.querySelector('#aa-title'),step=document.querySelector('#aa-step'),detail=document.querySelector('#aa-detail'),meter=document.querySelector('#aa-progress'),engine=document.querySelector('#aa-engine');
function resize(){const w=el.clientWidth,h=el.clientHeight;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let target=0,current=0,active=false,raf=0,lastPaint=-1;const rail=document.querySelector('#pr-page-strip'),range=document.querySelector('#aa-scrub'),replay=document.querySelector('#aa-play'),timeEl=document.querySelector('#aa-time');let manual=false,playing=false,playStart=0;
const chapterList=[[0,'01 / PLAN','Measure & plan.','Establish dimensions, levels and material alignment.'],[.055,'02 / FABRICATION','Cut & prepare.','Prepare cabinet panels, pilot holes and fastening details.'],[.18,'03 / SURFACES','Build the foundation.','Prepare the substrate and install individual large-format porcelain tiles.'],[.31,'04 / ARCHITECTURE','Frame & assemble.','Fit the door frame, leaf and hardware; assemble cabinetry, panels and rails.'],[.54,'05 / MATERIALS','Fit stone & joinery.','Install cabinet fronts, countertops, backsplash and the waterfall island.'],[.76,'06 / DETAIL','Resolve the finish.','Fit hardware, fixtures and coordinated lighting.'],[.96,'07 / COMPLETE','From plan to reality.','The illustrative interior is complete. Explore the services behind the finish.']];
function setTarget(){const r=el.getBoundingClientRect(),vh=innerHeight;const pageY=Math.max(0,scrollY);if(rail)rail.style.height=Math.min(document.documentElement.scrollHeight-27,Math.max(0,pageY+vh*.82-21))+'px';if(!manual&&!playing&&visible)target=reduced.matches?1:clamp((vh*.94-r.top)/(vh*.88));}
function tick(now){raf=0;if(playing){target=clamp((now-playStart)/22000);if(target===1){playing=false;replay.textContent='Replay assembly';}}const delta=target-current;current=Math.abs(delta)<.0006?target:current+delta*.17;if(Math.abs(current-lastPaint)>.00035||lastPaint<0||photoRenderDirty){photoRenderDirty=false;render(current);lastPaint=current;}if(Math.abs(target-current)>.0006||playing)raf=requestAnimationFrame(tick);}
function drawAt(p){target=current=p;render(p);lastPaint=p;}
function render(rawProgress){
const p=clamp(rawProgress);
const small=innerWidth<650,make=ease((p-.14)/.08);
board.visible=p<.085;board.position.set(0,-ease((p-.055)/.03)*.35,0);for(let i=0;i<lns.length;i++)lns[i].visible=p>.002+i*.0035;
const a=outlines[Math.min(outlines.length-1,Math.floor(p/.0047))],v=(p/.0047)%1;pencil.position.set(mix(a[0],a[2],v)-.24,.075,mix(a[1],a[3],v));pencil.rotation.y=.3;hammer.rotation.z=-.15+Math.sin(clamp(p/.07)*Math.PI*6)*.28;
bench.visible=p>=.055&&p<.19;bench.position.set(0,0,mix(0,1.8,ease((p-.155)/.035)));saw.visible=p<.115;saw.position.set(.56,.20,mix(-.66,.66,ease((p-.06)/.055)));scrap.position.x=.79+.47*ease((p-.105)/.025);
const drillT=clamp((p-.115)/.045)*4,di=Math.min(3,Math.floor(drillT)),dp=drillT-di,xy=[[-.87,-.47],[-.87,.47],[.38,-.47],[.38,.47]][di];bitTool.visible=p>=.115&&p<.16;bitTool.position.set(xy[0],.18+.13*(1-Math.sin(dp*Math.PI)),xy[1]);holes.forEach((h,i)=>h.visible=drillT>=i+.5);
room.visible=p>=.15;
for(const part of parts){const t=ease((p-part.start)/(part.end-part.start)),individual=/^(base cabinet|pale upper cabinet|island cabinet|oak drawer fronts|upper door)/.test(part.g.name);part.g.visible=p>=part.start;part.g.position.copy(part.pos).addScaledVector(part.off,individual?0:1-t);part.g.rotation.z=individual?0:part.rz*(1-t);part.g.scale.setScalar(1);}
for(const x of joinery){const t=ease((p-x.start)/(x.end-x.start));x.m.visible=p>=x.start;x.m.position.copy(x.home).addScaledVector(x.off,1-t);x.m.rotation.set(x.rx*(1-t),x.ry*(1-t),x.rz*(1-t));}
for(const x of drivers){const t=ease((p-x.start)/(x.end-x.start));x.g.visible=p>=x.start&&(!x.tool||p<x.end+.025);x.g.position.copy(x.home);x.g.position.x+=x.side*-.14*(1-t);x.g.rotation.y=t*Math.PI*8;}
for(const x of pivots)x.hinge.rotation.y=x.angle*(1-ease((p-x.start)/(x.end-x.start)));
task.intensity=3.5*ease((p-.85)/.12);workLights.intensity=3.4*ease((p-.89)/.10);
const angle=mix(-.71,-.14,ease(p)),radius=small?9.3:8.2,focus=mix(.15,1.18,ease((p-.12)/.35)),py=mix(6.2,3.1,ease((p-.12)/.88)),zoom=ease((p-.89)/.11);
cam.position.set(mix(Math.sin(angle)*radius,-.06,zoom),mix(py,1.67,zoom),mix(Math.cos(angle)*radius,3.6,zoom));cam.lookAt(0,mix(focus,1.48,zoom),mix(.05,-1.75,zoom));cam.fov=mix(small?43:36,small?68:52,zoom);cam.updateProjectionMatrix();canopy.visible=p>.97&&zoom>.92;grid.visible=p<.89;ground.visible=p<.96;
let idx=0;for(let i=0;i<chapterList.length;i++)if(p>=chapterList[i][0])idx=i;if(idx!==last){last=idx;const c=chapterList[idx];step.textContent=c[1];title.textContent=c[2];detail.textContent=c[3];}meter.style.width=Math.round(rawProgress*100)+'%';if(range)range.value=Math.round(rawProgress*1000);if(timeEl)timeEl.textContent=Math.round(rawProgress*100)+'%';if(idx===last){const c=chapterList[idx];step.textContent=c[1];title.textContent=c[2];detail.textContent=c[3];}renderer.render(scene,cam);
}
function paint(){setTarget();if(!raf)raf=requestAnimationFrame(tick);}
if(range)range.addEventListener('input',()=>{manual=true;playing=false;replay.textContent='Play assembly';drawAt(Number(range.value)/1000);});
if(replay)replay.addEventListener('click',()=>{manual=true;playing=!playing;if(playing){if(current>=.999)drawAt(0);playStart=performance.now()-current*22000;replay.textContent='Pause';}else replay.textContent='Resume assembly';if(!raf)raf=requestAnimationFrame(tick);});
for(const btn of document.querySelectorAll('[data-assembly-step]'))btn.addEventListener('click',()=>{manual=true;playing=false;replay.textContent='Play assembly';drawAt(Number(btn.dataset.assemblyStep));});
function request(){if(visible||playing)paint()}
new ResizeObserver(()=>{resize();request()}).observe(el);
new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)request();else if(playing){playing=false;replay.textContent='Resume assembly';}},{rootMargin:'150px'}).observe(el);
addEventListener('scroll',request,{passive:true});addEventListener('resize',()=>{resize();request()},{passive:true});
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();playing=false;document.querySelector('#aa-fallback').hidden=false;engine.textContent='3D unavailable'});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing){playing=false;replay.textContent='Resume assembly';}});
resize();engine.textContent='LIVE 3D / LIVANE FINISH STUDY';document.querySelector('#aa-fallback').hidden=true;document.querySelector('#aa-controls').hidden=false;paint();
}

/* Photographic stage. All transforms are functions of the page's vertical position. */
const sourceNames=['r147','r444','r175','r358','r97','n19','n20','n23']
const clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,x)=>a+(b-a)*x
function ease(a,b,x){let u=clamp((x-a)/(b-a));return u*u*(3-2*u)}
function prepare(images,buf){
 const K=images.r147
 // rectified coordinates in the front elevation
 const sheet=(w,h)=>{let cn=buf(Math.round(w*1.54),Math.round(h*1.54)),c=cn.getContext('2d');c.scale(cn.width/w,cn.height/h);return [cn,c]}
 const raw=c=>c.drawImage(K,0,0,1100,821)
 const sample=(c,x,y,w,h,a,b,d,e)=>c.drawImage(K,x*K.width/1100,y*K.height/821,w*K.width/1100,h*K.height/821,a,b,d,e)
 // Split the original foreground into independently movable objects.
 for(let i=0;i<2;i++){
 let [cn,c]=sheet(440,270)
 c.save();c.scale(.5,.5);c.strokeStyle=c.fillStyle='#000';c.lineJoin='round';c.lineCap='round'
 function shape(p,width=0){let path=new Path2D(p);if(width){c.lineWidth=width;c.stroke(path)}else c.fill(path)}
 if(!i){
 shape('M62 40 Q68 16 102 38 C126 51 187 47 210 52 Q231 65 211 90 Q136 97 82 76 Z')
 shape('M126 129 C135 97 252 77 325 100 Q356 107 343 143 C311 174 167 179 128 157 Z')
 shape('M82 55 L82 140 Q83 153 94 151 L157 147 M210 70 Q237 66 237 83 L232 212 M132 155 L93 512 M340 145 L380 488 M230 160 L226 548 M244 162 L247 436',7.3)
 shape('M106 425 C121 352 352 344 362 395 C370 461 124 511 106 425Z',5.2)
 }else{
 shape('M569 113 Q563 78 578 77 C637 72 715 74 762 57 Q786 55 781 94 Q751 115 583 121 Z')
 shape('M504 149 C519 113 670 100 724 142 Q739 155 724 177 C703 218 516 216 505 177Z')
 shape('M571 96 Q546 91 547 108 L547 217 L577 192 M779 87 L776 179 Q776 198 754 192 L714 186 M513 172 L479 528 M577 194 L565 541 M650 196 L662 486 M721 185 L756 541',8)
 shape('M484 467 C500 388 731 392 747 462 C750 534 507 577 484 476Z',6)
 }
 c.restore();c.globalCompositeOperation='source-in';c.drawImage(K,-238,-551,1100,821);images['seat'+i]=cn
 }
 let [cn,c]=sheet(1100,821)
 raw(c)
 // Clear the projecting items from the rear plane, using adjacent grain and plaster from this room.
 sample(c,680,385,74,88,624,385,48,88)
 sample(c,690,471,58,34,624,471,58,34)
 sample(c,685,486,207,18,80,504,939,148)
 sample(c,686,486,207,18,0,504,81,148)
 sample(c,686,486,207,18,1018,504,83,148)
 sample(c,678,789,286,30,0,651,1100,171)
 c.fillStyle='#130a0570';c.fillRect(0,505,1100,146)
 images.wall=cn
 let [panel,bc]=sheet(588,206)
 for(let i=0;i<3;i++){bc.save();bc.translate(i*196+(i%2?196:0),0);if(i%2)bc.scale(-1,1);sample(bc,641,552,196,202,0,0,197,206);bc.restore()}
 images.back=panel
 let [fr,fc]=sheet(1100,821)
 fc.beginPath();fc.moveTo(45,537);fc.lineTo(163,505);fc.lineTo(937,505);fc.lineTo(1059,537);fc.lineTo(870,537);fc.lineTo(869,550.5);fc.lineTo(233,550.5);fc.lineTo(233,537);fc.closePath()
 fc.clip();raw(fc);images.slab=fr
 let [tap,tc]=sheet(70,120)
 tc.translate(-620,-410)
 tc.clip(new Path2D('M630 457 C632 398 665 399 665 451 L665 483 L676 483 L676 490 L681 490 L681 499 L667 499 L667 525 L654 525 L654 501 L639 501 L639 490 L654 490 L654 447 C653 406 641 418 639 457Z'))
 raw(tc);images.tap=tap
 return images
}
function draw(ctx,W,H,p,I){
 const m=W/H<.89,b=I.wall,E=(a,d)=>ease(a,d,p),ink='#090705',vw=W/1100,vh=H/821
 function R(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
 function clip(x,y,w,h,cb){if(w<.01||h<.01)return;ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();cb();ctx.restore()}
 function fade(a,cb){if(a<=0)return;ctx.save();ctx.globalAlpha*=clamp(a);cb();ctx.restore()}
 function shade(x,y,u,v,stops,a=0,d=0,w=W,h=H){let g=ctx.createLinearGradient(x,y,u,v);for(let [t,c] of stops)g.addColorStop(t,c);R(a,d,w,h,g)}
 function full(im,z,fx=.5,fy=.5,tx=0,ty=0){
 let k=Math.max(W/im.width,H/im.height)*z,w=im.width*k,h=im.height*k
 ctx.drawImage(im,(W-w)*fx+tx,(H-h)*fy+ty,w,h)
 }
 ctx.save();R(0,0,W,H,'#15100c')
 const passage=E(3.82,5.48),reveal=E(4.02,5.32),turn=E(5.72,7.22)
 if(p>3.96){
 // Walk through the wood opening toward the windows.
 let fly=E(4.04,6.48)
 full(I.r444,1+.19*fly+.14*turn,.54+.21*fly,.57-.08*fly)
 fade(.52*(1-reveal),()=>R(0,0,W,H,ink))
 if(p>5.7){
 // Rotate the timber screen around the vertical axis of each louver.
 let count=m?13:23,span=W/count
 if(p>=7.22)full(I.r358,1+.08*E(7.22,8.55),.478,.81)
 else{
 for(let i=0;i<count;i++){
 let t=i/(count-1),q=E(5.72+(1-t)*.63,6.58+(1-t)*.63),a=Math.sin(q*Math.PI),x=span*(i+.5)
 let wid=(1-Math.cos(q*Math.PI))*.5*span
 if(q<=0)continue
 clip(x-wid/2-.4,0,wid+.8,H,()=>full(I.r358,1,.478,.81))
 if(a>.002){
 let w=.55*a*span
 ctx.save()
 ctx.drawImage(I.n23,40+t*400,5,36,730,x+wid/2-w/2,0,w,H)
 shade(x+wid/2-w/2,0,x+wid/2+w/2,0,[[0,'#0009'],[.82,'#1a110238'],[1,'#eccf995e']],x+wid/2-w/2,0,w,H)
 ctx.restore()
 }
 }
 }
 }
 }
 if(p<5.32){
 const open=E(0,1.66),pan=E(.64,2.62),land=E(1.93,3.78),over=E(3.7,5.32)
 let z=m?Math.max(1.013*vw,vh*.36)*(2.05-.80*open-.242*E(1.24,2.27)+.23*E(2.65,3.8)+1.32*passage):Math.max(vw,vh)*(1.075+.14*(1-open)-.064*land+.34*over)
 let cx=550+(m?115:72)*(1-open)+(m?127:50)*Math.sin(2*Math.PI*pan)*(1-over)+105*passage
 let cy=408-74*(1-pan)+28*land-54*over
 let originX=Math.min(0,Math.max(W-1100*z,W*.5-z*cx)),originY=H*(m?.392:.485)-z*cy
 ctx.save();ctx.translate(originX,originY);ctx.scale(z,z)
 let l=-originX/z,t=-originY/z,w=W/z,h=H/z
 function showWall(){
 R(-1,t-1,1102,h+2,'#15120e')
 // Vertical bleed from the real ceiling and floor, for portrait screens.
 ctx.drawImage(I.r147,65,7,210,143,0,t-2,1100,Math.max(0.2,-t+3))
 ctx.drawImage(I.r147,1030,1221,385,43,0,819,1100,Math.max(.1,t+h-816))
 ctx.drawImage(b,0,0,1100,821)
 if(t<0)shade(0,t,0,74,[[0,'#0b0807f0'],[.86,'#20181052'],[1,'#20181000']],0,t-2,1100,77-t)
 if(t+h>819)shade(0,750,0,t+h,[[0,'#0a080700'],[.28,'#0c080678'],[1,'#100a06f8']],0,750,1100,t+h-747)
 // The tall fronts glide onto the wall. The upper rails meet the center afterwards.
 let fronts=[[81,144,170,362,-313,0,.08,1.16],[251,144,99,362,-226,0,.24,1.28],[350,144,105,362,-145,0,.38,1.41],[910,144,108,362,240,0,.17,1.36],[455,144,455,95,0,-275,.38,1.47],[455,239,210,104,0,-248,.50,1.54],[825,239,85,104,0,-165,.52,1.58],[665,239,160,142,0,-275,.56,1.72]]
 if(p<1.72){
 for(let [x,y,u,v,dx,dy,a,d] of fronts){if(p<d){R(x-.1,y-.1,u+.2,v+.2,'#1c1510');ctx.drawImage(I.n23,0,3,320,735,x,y,u,v);R(x,y,u,v,'#0d0907d9')}}
 for(let [x,y,u,v,dx,dy,a,d] of fronts){
 let q=1-E(a,d)
 ctx.save();ctx.translate(dx*q,dy*q)
 if(q>.001){ctx.shadowColor='#110905df';ctx.shadowOffsetY=10*z;ctx.shadowBlur=14*z;R(x,y,u,v,'#21150e')}
 clip(x-.26,y-.26,u+.52,v+.52,()=>ctx.drawImage(b,0,0,1100,821));ctx.restore()
 }
 }
 fade(.35*(1-open),()=>R(l-1,t-2,w+2,h+4,'#0a0806'))
 }
 if(reveal<.0001)showWall()
 else{
 // The grain opens on a real joint, carrying both halves of the room out of the frame.
 let cut=665,gap=Math.max(w*.68,cut-l,l+w-cut)*reveal
 for(let dir of [-1,1]){
 let x=cut+gap*dir
 ctx.save();ctx.translate(dir*gap,0)
 clip(dir<0?-100:cut,t-1,dir<0?cut+100:1200-cut,h+3,showWall)
 ctx.restore()
 let strip=16*Math.sin(Math.PI*reveal)
 if(strip>.1){
 ctx.drawImage(I.n23,40,0,42,720,x-(dir>0?strip:0),t-3,strip,h+6)
 R(x-(dir>0?strip:0),t-3,strip,h+6,'#1b100aa3')
 }
 }
 }
 let leg=E(1.28,2.19),top=E(1.98,2.85),lift=E(2.44,3.04),sit=E(2.77,3.56)
 if(p>1.22&&p<5.2){
 const fwd=E(3.72,5.08),viewer=1+.41*fwd
 ctx.save();ctx.translate(552,541+fwd*(h*.87+240));ctx.scale(viewer,viewer);ctx.translate(-552,-541)
 function shadow(x,y,w,h,v){
 ctx.save();ctx.translate(x,y);ctx.scale(w,h);let r=ctx.createRadialGradient(0,0,0,0,0,1);r.addColorStop(0,'rgba(0,0,0,'+v+')');r.addColorStop(1,'#0000');R(-1,-1,2,2,r);ctx.restore()
 }
 shadow(552,772,560,58,.58*leg)
 let back=E(1.26,2.02)
 ctx.drawImage(I.back,256,550+(1-back)*680,589,206)
 function legPart(right,q){
 ctx.save()
 ctx.translate((1-q)*(right?365:-365),126*(1-q))
 let P=right?'M841 550L870 550L870 536L1058 536L1058 787L870 787L841 754Z':'M46 536L234 536L234 550L261 550L261 754L233 787L46 787Z'
 ctx.clip(new Path2D(P));ctx.drawImage(I.r147,0,0,1100,821);ctx.restore()
 }
 legPart(false,leg);legPart(true,E(1.45,2.33))
 if(p>1.97){
 let y=-153*(1-top)
 fade(E(1.98,2.27),()=>{
 shadow(546,550,536,16,.8*top)
 ctx.drawImage(I.slab,0,y,1100,821)
 clip(617,385+y,89,139,()=>ctx.drawImage(I.tap,620,410+y+(1-lift)*119,70,120))
 })
 }
 for(let i=0;i<2;i++){
 let u=i?E(2.98,3.69):sit
 if(!u)continue
 ctx.save();let x=i?553:354,sc=1+.25*(1-u)
 ctx.translate(x+(1-u)*(i?760:-610),718+145*(1-u))
 ctx.scale(sc,sc);ctx.translate(-x,-718)
 shadow(x,796,98,17,.5)
 ctx.drawImage(I['seat'+i],238,551,440,270)
 ctx.restore()
 }
 ctx.restore()
 }
 ctx.restore()
 }
 // The opening material board separates at different depths.
 if(p<1.15){
 const f=W/1100
 function layer(im,x,y,w,h,u,v,dir,zoom,fx,fy,seed=8){
 let q=E(u,v)
 if(q>=.999)return
 let dx=(dir<0?-(x+w):1-x)*q,dy=(seed%2?-.17:.14)*q
 ctx.save();ctx.translate((x+dx)*W,(y+dy)*H)
 let ww=w*W,hh=h*H
 ctx.beginPath()
 let x1=dir<0?ww:0,x2=dir<0?0:ww
 ctx.moveTo(x2,-1);ctx.lineTo(x1,-1)
 for(let i=0;i<=99;i++){
 let off=seed===0?0:W*(Math.sin(seed+i*.145)*.005+Math.sin(i*.034+seed)*.006+Math.cos(i*i)*.0017)
 ctx.lineTo(x1+off,hh*i/99)
 }
 ctx.lineTo(x2,hh);ctx.closePath()
 ctx.shadowColor='#000a';ctx.shadowBlur=18*f;ctx.fillStyle='#1c1713';ctx.fill();ctx.shadowBlur=0;ctx.clip()
 let k=Math.max((ww+.03*W)/im.width,hh/im.height)*zoom
 ctx.drawImage(im,(ww-k*im.width)*fx,(hh-k*im.height)*fy,k*im.width,k*im.height)
 R(-30,0,ww+60,hh,'#150c0727');ctx.restore()
 }
 let lm=m?.17:.236,rm=m?.826:.754
 // Face of the material book lifts away to expose the rear elevation.
 let rise=E(0,.84)
 let side=.14*rise
 if(rise<1){
 ctx.save()
 ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(W,0)
 for(let i=0;i<=112;i++){
 let u=i/112,edge=1-rise*(1.07-.065*u)+Math.sin(i*1.73)*.0014+Math.sin(i*.26)*.0038
 ctx.lineTo((1-u)*W,H*edge)
 }
 ctx.closePath();ctx.clip()
 full(I.r175,1.12+.14*rise,.58,.738,0,-rise*H*.66)
 R(0,0,W,H,'#100c0850')
 ctx.restore()
 }
 layer(I.r97,-.09,-.16,lm+.09,1.42,0,.92,-1,1.16,.52,.42,3)
 layer(I.n20,-.12,-.18,lm+.078,.539,.04,.68,-1,2.52,.27,.13,7)
 layer(I.r175,-.02,.31,lm-.019,.466,0,.50,-1,1.1,.64,.42,0)
 layer(I.n23,-.1,.726,lm+.114,.556,.05,.79,-1,1.32,.2,.15,11)
 layer(I.r358,rm,-.19,.39,1.41,.01,1.03,1,1.75,.29,.47,6)
 layer(I.n19,rm+.059,-.16,.41,.64,.02,.70,1,1.28,.8,.4,0)
 layer(I.n20,rm-.014,.19,m?.14:.166,.21,0,.53,1,2.81,.186,.07,0)
 layer(I.r444,rm+.03,.62,.326,.56,.05,.83,1,1.19,.74,.42,2)
 fade(1-E(0,.83),()=>{
 R(0,0,W,H,'#0b080640')
 R(.07*W,0,1,H,'#e9c9a326');R(W*.917,0,1,H,'#ebd1ab24');R(0,H*.19,W,1,'#e7cfb126')
 })
 }
 ctx.restore()
}

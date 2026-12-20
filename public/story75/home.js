'use strict'
const el=q=>document.querySelector(q), all=q=>Array.from(document.querySelectorAll(q))
const stage=el('#stage'),cn=el('#space'),ctx=cn.getContext('2d',{alpha:false}),room=el('#journey')
const anchors=all('.target'),buttons=all('[data-detail]'),panel=el('#panel'),inside=el('#inside')
const mast=el('#mast'),hero=el('.opening'),rail=el('.progress i'),footer=el('.rubric'),shade=el('#scrim'),lastImage=el('.finish img')
const travel=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--travel'))
const captions=all('[data-show]').map(node=>({node,range:node.dataset.show.split(',').map(Number)}))
let range=1,unit=1,pos=0,goal=0,media={},paintable=false,dirty=true,task=0,lastTime=0,scene=-1,wasAway=false
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
function go(){if(!task)task=requestAnimationFrame(tick)}
function resize(){
 const rect=stage.getBoundingClientRect(),w=rect.width,h=rect.height
 const ratio=Math.min(devicePixelRatio||1,1.85,1880/Math.max(w,h))
 cn.width=Math.round(w*ratio);cn.height=Math.round(h*ratio)
 range=room.offsetHeight-h;unit=range/travel
 for(let a of anchors)a.style.top=(unit*Number(a.dataset.mark))+'px'
 dirty=true;onScroll()
}
function onScroll(){
 goal=Math.max(0,scrollY/unit)
 const away=goal>travel+.28
 if(away!==wasAway){mast.classList.toggle('gone',away);mast.inert=away;wasAway=away}
 go()
}
function tick(now){
 task=0
 let delta=goal-pos
 const dt=Math.max(5,Math.min(45,(now-lastTime)||16));lastTime=now
 if(Math.abs(delta)<.0015||reduced.matches||Math.abs(delta)>3.8)pos=goal
 else pos+=delta*(1-Math.exp(-dt/89))
 let p=Math.min(pos,travel)
 if(scene!==p||dirty){
 const E=(a,b)=>ease(a,b,p)
 if(paintable)draw(ctx,cn.width,cn.height,p,media)
 let intro=E(.09,.35)
 hero.style.opacity=1-intro
 hero.style.transform='translate3d(0,'+(-intro*26)+'%,0) scale('+(1-intro*.19)+')'
 hero.inert=intro>.6
 footer.style.opacity=E(.29,.49);footer.inert=p<.41
 mast.classList.toggle('past',p>.32)
 rail.style.transform='scaleY('+(p/travel)+')'
 let weight=0
 for(let {node,range:[a,b]} of captions){
 let opacity=p>=a && p<b ? 1 : 0
 let isOn=opacity>.005
 node.inert=opacity<.33
 node.classList.toggle('active',isOn)
 if(isOn){
 let progress=(p-a)/(b-a)
 node.style.transform='translate3d(0,'+(13*(.5-progress))+'%,0)'
 node.style.opacity=opacity
 weight=Math.max(weight,opacity)
 }
 }
 let high=E(1.58,1.92)*(1-E(3.91,4.23));shade.style.setProperty('--high',high);shade.style.setProperty('--low',.44-.38*high);shade.style.setProperty('--shade',(.23+.55*weight)*(1-high))
 shade.style.setProperty('--mob',.44+.41*weight)

 scene=p;dirty=false
 }
 if(pos>travel){
 let r=lastImage.parentElement.getBoundingClientRect()
 if(r.bottom>=0&&r.top<=innerHeight)lastImage.style.transform='translateY('+(-12*clamp((innerHeight-r.top)/(innerHeight+r.height)))+'%)'
 }
 if(pos!==goal)go()
}
const measures=[
 ['Custom cabinetry','The oven sets the line.','Before ordering the cabinets, compare the appliance drawing with the actual opening. The face of the oven and the door handle can project different distances beyond the cabinet fronts.','Open the oven and the closest drawer together. Check where the handles travel, then set the filler widths and door swings.'],
 ['Stone fabrication','Where the veining turns.','The top and the side panels are separate cuts. On a slab photograph, mark the top, then the two ends. Fold the layout at the corners to see where the veins land.','Confirm the seams and overhang before fabrication. The fabricator can take final dimensions once the cabinet bases are secured and level.'],
 ['Island seating','Try it with the chairs out.','Mark the proposed edge on the floor and pull up the stools you plan to keep. Ask someone to walk behind a seated guest while the dishwasher is open.','If the route is tight, compare a shallower counter with seating on the short end. Both change how the room works at dinner.'],
 ['Interior renovation','Meet at the threshold.','Look across both rooms from the island. Which floor stays, and which one changes? The answer determines where to measure the height difference.','Include the tile, setting material and underlayment in the new height. Check nearby doors and baseboards before deciding where to end the flooring.'],
 ['Bathroom renovation','Light and privacy.','Check the view from outside as well as from the tub. Spacing that works in daylight can feel very different after dark when the bathroom lights are on.','In the vanity area, coordinate the mirror, faucet and basin before ordering the stone. A drawer can also need extra room behind it for plumbing.']
]
function show(html){inside.innerHTML=html;if(!panel.open)panel.showModal();panel.scrollTop=0}
for(let b of buttons)b.onclick=()=>{
 let [name,title,a,d]=measures[+b.dataset.detail]
 show('<span class="label">'+name+'</span><h2>'+title+'</h2><p>'+a+'</p><p>'+d+'</p><button class="action" data-ask="'+b.dataset.detail+'">Request an estimate</button><a class="direct" href="tel:+14074595565">Call Onur &nbsp; 407 459 5565</a>')
}
el('.menu').onclick=()=>show('<span class="label">Livane Renovation</span>'+[['start','Home'],['wall','Cabinetry'],['stone','Natural stone'],['kitchen','The kitchen island'],['living','Living spaces'],['bath','Bathrooms'],['services','Our services'],['contact','Contact Onur']].map(([key,title])=>'<a class="jump" href="#'+key+'">'+title+'</a>').join('')+'<div class="sitemap">'+ "<a href=\"/projects\">Projects</a> <a href=\"/materials\">Materials</a> <a href=\"/references\">References</a> <a href=\"/blog\">Guides</a> <a href=\"/about\">About</a> <a href=\"/quote\">Request a quote</a>" +'</div>')
el('.close').onclick=()=>panel.close()
panel.addEventListener('click',e=>{if(e.target===panel&&e.clientX<panel.getBoundingClientRect().left)panel.close()})
document.addEventListener('click',e=>{
 let link=e.target.closest('a[href^="#"]')
 if(!link)return
 const dest=el(link.hash)
 if(!dest)return
 e.preventDefault()
 if(panel.open)panel.close()
 const destY=dest.getBoundingClientRect().top+scrollY
 window.scrollTo({top:destY,behavior:reduced.matches?'instant':'smooth'})
})
addEventListener('scroll',onScroll,{passive:true})
addEventListener('resize',resize,{passive:true})
resize();pos=goal
;(async()=>{
 await Promise.all(sourceNames.map(async key=>{let x=new Image();x.src='/story75/'+key+'.jpg';await x.decode();media[key]=x}))
 prepare(media,(w,h)=>{let a=document.createElement('canvas');a.width=w;a.height=h;return a})
 cn.classList.add("ready");paintable=true;dirty=true;go()
 requestAnimationFrame(()=>window.dispatchEvent(new Event('livane:painted')))
})().catch(()=>{document.body.classList.add('still')})
const topics=[
 ['Custom cabinetry','custom cabinetry','I need storage for small appliances and pantry items.'],
 ['Stone countertops','stone countertops','I’m considering a waterfall edge on my island.'],
 ['Kitchen remodeling','a kitchen remodel','I’d like more prep space and seating for two.'],
 ['Flooring & interior finishes','flooring and interior finishes','I’d like the kitchen and living room floors to meet evenly.'],
 ['Bathroom renovation','a bathroom renovation','I’d like to replace my vanity and shower tile.'],
 ['Whole home or condo','a home or condo renovation','We want to update the kitchen, bathrooms and floors.'],
 ['Other / still deciding','a renovation','Tell us which part of your space isn’t working.']
]
let draftCity='',ideas={}
function estimate(topic){
 if(topic==='current')topic=captions.findIndex(({node})=>node.classList.contains('active'))
 if(!topics[topic])topic=2
 show(el('#estimate').innerHTML)
 const select=el('#inside select'),city=el('#inside input'),idea=el('#inside textarea')
 topics.forEach(([name],n)=>select.add(new Option(name,n)))
 select.value=topic
 city.value=draftCity
 const refresh=()=>{
  draftCity=city.value;ideas[select.value]=idea.value
  const [label,subject]=topics[select.value]
  const body='Hi Onur, I’d like an estimate for '+subject+(city.value.trim()?' in '+city.value.trim():'')+'.'+(idea.value.trim()?'\n\n'+idea.value.trim():'')+'\n\nWhat would you need to review the project?'
  el('#sendwa').href='https://wa.me/14074595565?text='+encodeURIComponent(body)
  el('#sendmail').href='mailto:onur@livanerenovation.com?subject='+encodeURIComponent('Estimate request | '+label)+'&body='+encodeURIComponent(body)
 }
 select.onchange=()=>{idea.value=ideas[select.value]||'';idea.placeholder=topics[select.value][2];refresh()}
 select.onchange();city.oninput=idea.oninput=refresh
}
document.addEventListener('click',e=>{const button=e.target.closest('[data-ask]');if(button)estimate(button.dataset.ask)})

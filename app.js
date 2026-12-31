import {lamps,slices,shiftPart,cisternCenter,graze,stride,openField,meadow,level} from './model.js?v=home16'
import {compat} from './compat.js?v=home16'
import {camera,interiorCamera,renderer} from './render.js?v=home16'
const $=q=>document.querySelector(q),canvas=$('canvas'),notes=$('#detail'),pins=$('#pins')
const icons={
layers:'<path d="M2 7 12 2l10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"/>',
night:'<path d="M20.6 14A9 9 0 0 1 10 3.4 9 9 0 1 0 20.6 14Z"/>',
hand:'<path d="M7 12V5a1.5 1.5 0 0 1 3 0v6-3a1.5 1.5 0 0 1 3 0v3-2a1.5 1.5 0 0 1 3 0v3-1a1.5 1.5 0 0 1 3 0v5a6 6 0 0 1-6 6h-1a7 7 0 0 1-5-3l-4-6q0-3 4 0Z"/>',
book:'<path d="M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1v14"/>',
full:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
close:'<path d="m6 6 12 12M6 18 18 6"/>',plus:'<path d="M5 12h14M12 5v14"/>',minus:'<path d="M5 12h14"/>',
tag:'<path d="M3 3h8l10 10-8 8L3 11Z"/><circle cx="7.7" cy="7.7" r="1.2"/>',
reset:'<path d="M3 10a9 9 0 1 1 1.7 7M3 4v6h6"/>',
cube:'<path d="m12 2 9 5v10l-9 5-9-5V7l9-5ZM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5"/>',
floor:'<path d="M3 3h18v18h-6M9 21H3V3m0 6h10m5 0h3M9 9v7m6-4v9"/>',
up:'<path d="m2 8 10-5 10 5-10 5L2 8Zm0 4 10 5 10-5M2 16l10 5 10-5"/>',
manger:'<path d="M2 8h20l-4 8H6L2 8ZM7 16l-2 4m12-4 2 4M6 8 4 5m6 3-1-4m5 4 2-4m2 4 3-3"/>',
house:'<path d="M3 21V6h18v15H3Zm0-11h18M9 21v-7h6v7M3 6V3m18 3V3M6 6V4m12 2V4"/>',
orbit:'<path d="M4 9c-5 4 0 9 8 9s13-5 8-9M4 5v5h5"/><circle cx="12" cy="10" r="4"/>',
mouse:'<rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 6v4"/>',
pan:'<path d="M3 12h18M12 3v18m-3-15 3-3 3 3m-6 12 3 3 3-3M6 9l-3 3 3 3m12-6 3 3-3 3"/>'}
for(let el of document.querySelectorAll('[data-i]'))el.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[el.dataset.i]+'</svg>')
if(matchMedia('(pointer:coarse)').matches)$('.hint').innerHTML='<span>Drag to rotate</span> · <span>Pinch to zoom</span> · <span>Tap objects</span>'
const views={
 plan:[-Math.PI/2,Math.PI/2,0,.42,.04,11.8,11.6],
 inside:[-.41,.25,-.055,1.52,3.72,3.72,4.2],
 oven:[.23,1.006,-2.275,.325,.72,2.24,3.09],
 hearth:[.19,1.047,-.241,.295,.48,2.29,3.3],
 grinding:[.14,1.112,.04,.163,1.382,2.52,3.29],
 overview:[-.323,.273,-.21,2.32,.25,11.99,14.0],
 lower:[.128,1.267,-.24,.97,.18,12.63,13.6],
 guest:[.15,.524,0,3.744,-.575,9.84,12.45],
 upper:[.23,.805,0,3.822,-.39,11.3,12.8],
 eating:[-.32,1.107,0,3.12,.26,4.89,5.6],
 sleeping:[-.32,1.054,2.44,3.28,.012,6.93,7.82],
 oil:[.645,.5,.63,3.084,1.05,2.02,2.89],
 roof:[.34,1.225,-3.055,5.56,-2.6,3.95,3.85],
 wash:[.49,.807,-3.1,.42,3.64,2.83,3.04],
 cistern:[.18,1.057,cisternCenter[0]+.42,.345,cisternCenter[1],2.99,4.34],
 manger:[1.098,.52,.664,1.01,.36,3.23,4.04],
 crowd:[.036,1.21,0,3.42,-.377,10.82,12.51],
 shepherds:[.972,.949,.184,.845,1.05,6.24,7.05],
 outside:[-.565,.27,-.12,2.42,.35,13.8,14.1],
 center:[-.209,.795,-.05,.58,.3,6.6,7.5],
 work:[.493,.59,-2.52,.91,1.05,6.52,7.5],
 pen:[-.42,.819,2.43,.75,.35,6.73,7.7],
 store:[.15,1.363,0,1,-2.52,6.65,10.55],
 ladder:[-.05,.3,-2.2,1.95,-.6,7.1,7.6],
 loom:[.155,.23,0,3.89,-2.44,4.97,5.3],
 entry:[-.252,.286,.055,1.075,2.72,3.97,4.54],
 fields:[-.40,.055,meadow[0]+.9,meadow[1]+2.15,meadow[2]-1.6,6.6,9.2],
 watch:[2.55,.06,meadow[0]-.1,meadow[1]+1.05,meadow[2]+.1,3.1,4.8]
}
// Field of view in radians. A wide lens outdoors brings the hills and sky into the frame.
const lenses={plan:.16,fields:.78,watch:.6,manger:.24,center:.4,overview:.92,outside:.92,entry:.8,wash:.7,roof:.75,ladder:.7,loom:.7,upper:.62,guest:.7,crowd:.55}
// The views and labels are written for the original heights.
for(let key in views)if(key!=='fields'&&key!=='watch')views[key][3]=level(views[key][3])
for(let key in views)views[key].push(lenses[key]||.55)
const info={
 fields:['Shepherds in the field','Luke places the shepherds in the same region, keeping watch over their flock at night. The house stands across the valley beneath the star. The angel and the company with him are shown only as white light. The fire, the flock and the number of shepherds are imagined details.','Luke 2:9','glory','glory'],
 watch:['The shepherds look up','These are the five shepherds who later stand at the house, each in the same clothes.','Luke 2:9','glory','glory'],
 oven:['Tabun oven','Lift the clay lid to see flatbread baking above the embers. This oven is inspired by a traditional Palestinian tabun. Its shape and location are illustrative.',null,null,'ovenLid'],
 hearth:['Cooking hearth','Open the pot to see the stew. Here a few stones support it above the coals. This scene imagines the middle room during the day, before the household clears a space to sleep.',null,null,'potLid'],
 grinding:['Mortar and quern','The round mortar stands on three feet. A pestle crushes food inside it. At the saddle quern, a handstone rubs grain against the curved lower stone to grind flour.'],
 inside:['Walk inside','Use + and − or scroll to move along the passage. Drag to look around. Reset returns you to the doorway.'],
 guest:['Upper guest room','The ESV translates κατάλυμα (kataluma) as “inn” at the birth and “guest room” on the night Jesus was betrayed. LeFebvre suggests the family ate and slept upstairs. In this reconstruction, 14 people share that space.','Luke 22:11','guest'],
 eating:['Eating area','At 2:20 in the video, bread, bowls, and a jug crowd a reed mat. A meal like this can take up the middle of the room and then be cleared for sleep. On the night Jesus was betrayed, he sent disciples to ask for a kataluma to share the Passover.','Luke 22:11','guest','dome','2:20'],
 sleeping:['Sleeping area','The sleeping mats lie around the shared meal. At night the family could move the dishes and spread more bedding. In LeFebvre’s reading, there was too little space left together for Mary, Joseph, and a newborn. Luke gives no headcount.','Luke 2:7','space'],
 crowd:['How many could fit?','The 14 people upstairs illustrate a group of 10 adults and 4 children. The room measures about 7.6 × 5.7 m inside. Allowing 15 m² for the ladder, posts, loom, household goods, and paths leaves about 28 m². At roughly 1.75–2.25 m² per sleeper, that suggests 12–16 people. A couple needing space for a birth could run out of suitable room sooner.','Luke 2:7','space'],
 manger:['The manger','At 3:52, LeFebvre points to troughs built into the divider between stone pillars. Animals could eat from one side while someone in the middle room reached over the other. Here Mary and Joseph kneel beside the swaddled Jesus.','Luke 2:7','manger',null,'3:52'],
 center:['Middle room','From the entrance you can look straight through to the storeroom. LeFebvre places Mary and Joseph in this passage, between the workroom and the pen. The mat beside the trough shows why Mary would have been able to reach her child without stepping into the pen.','Luke 2:7','manger',null,'4:24'],
 shepherds:['The shepherds','The shepherds hurried to Bethlehem after the angels left them. Here one kneels beside the mat, cradling a lamb. Two stand just inside the front door and two at the back of the middle room, each holding a staff. Luke tells us whom the shepherds found but gives no headcount or mention of a lamb.','Luke 2:16','shepherds'],
 work:['Workroom','Look to the left of the middle passage. The clay oven sits beside the ladder, with the cistern behind it. Lift its cover to see the flatbread. The oven and the cooking arrangement in the next room illustrate how a household might prepare a meal.',null,null,'ovenLid'],
 pen:['Animal pen','In the video a sheep stands behind a gate of tied branches. The gate is set back from the front wall, so the animals can walk along the open strip to the front door. LeFebvre distinguishes a household’s few animals from the larger flocks that shepherds tended outside town. Two sheep and two goats here show how animals could feed beside the family’s living space.','Luke 2:7','manger','gate','3:29'],
 store:['Storeroom','Look down from above and trace the shape of an E. The three long bays run toward this fourth room, which stretches across their ends. The jars seen through the middle doorway in the video suggest how the family might have kept supplies within reach.','Luke 2:7','space',null,'4:24'],
 ladder:['Ladder','At the left of the cutaway, the lower ladder comes up through a small opening. A second ladder continues toward the roof. LeFebvre uses the first climb to explain how the family’s lodging space could be separate from the activity downstairs.',null,null,null,'4:24'],
 loom:['The loom','Notice the colored cloth on the rear wall and the weights pulling the loose threads taut. In the video the loom stands just behind the eating mat. It gives a sense of how the family shared one room for meals, work, and sleep.',null,null,null,'4:24'],
 entry:['Front door','LeFebvre suggests that Joseph sought hospitality from relatives in Bethlehem. Swing the wooden door out into the courtyard to see how the entrance leads straight into the middle room. The planks and pivot are details of this reconstruction.','Luke 2:7','space','door','4:24'],
 cistern:['Workroom cistern','Lift the stone cover to see the water below. A cistern here would keep water within reach of the hearth. The covered opening at the back of the workroom is an imagined detail of this house.',null,null,'lid'],
 oil:['Oil lamp','The meal and loom share one room in the video. A small clay lamp by the dishes shows how a single wick could illuminate the meal while the sleeping mats stayed dim. Try the night setting and switch off this lamp to see the difference.',null,null,'lamp2','2:20'],
 wash:['Water for washing feet','In this reconstruction, the large clay pot to the left of the entrance holds water for washing guests’ feet. A host could offer a traveler water here to rinse off the road dust before stepping inside.'],
 roof:['Flat roof and hatch','Open the wooden cover to look down the second ladder into the upper room. The video shows the ladder and ceiling from below. The flat roof, waist-high wall around its edge, and hinged cover show one way the family could have reached the roof.',null,null,'hatch','4:24']
}
const esv={glory:'the glory of the Lord shone around them, and they were filled with great fear.',shepherds:'And they went with haste and found Mary and Joseph, and the baby lying in a manger.',space:'because there was no place for them in the inn.',manger:'wrapped him in swaddling cloths and laid him in a manger',guest:'Where is the guest room, where I may eat the Passover with my disciples?'}
const washPin=(offset=-.052)=>['Foot washing','wash',[-3.38,.51,3.71],-1,offset]
let labels={
 overview:[['Upper guest room','guest',[-1.49,3.73,1.18],-1,-.075],['Manger','manger',[1.26,.716,.72],1,-.085],['Middle room','center',[.19,.15,2.08],-1,.069],washPin()],
 lower:[['Shepherds','shepherds',[-.98,1.33,1.98],-1,.099],['Storeroom','store',[-.21,.58,-2.83],1,-.054],['Workroom','work',[-2.29,.61,.39],-1,.015],['Animal pen','pen',[2.83,.32,.19],1,-.074],['Manger','manger',[1.299,.696,.69],1,.005],['Middle room','center',[.02,.14,1.3],1,.062],['Cistern','cistern',[cisternCenter[0],.52,cisternCenter[1]],-1,-.048],washPin(.013)],
 upper:[['14 upstairs','crowd',[-1.88,3.98,-.883],-1,-.135],['Eating area','eating',[-.28,3.084,.35],-1,-.081],['Sleeping area','sleeping',[2.42,3,1.18],1,-.018],['Ladder','ladder',[-3.12,3.21,.06],-1,.103],['Loom','loom',[0,4.265,-2.91],1,-.032],['Oil lamp','oil',[.715,3.065,1.084],1,.128]],
 outside:[['Front door','entry',[.52,1.32,2.71],-1,-.084],['Roof hatch','roof',[-4,6.55,-2.5],-1,-.061],washPin(.06)]
}
for(let list of Object.values(labels))for(let pin of list)pin[2][1]=level(pin[2][1])
const actions={ovenLid:['Open oven','Close oven'],potLid:['Lift pot lid','Cover the stew'],door:['Open front door','Close front door'],hatch:['Open roof hatch','Close roof hatch'],lid:['Uncover cistern','Replace stone cover'],gate:['Open pen gate','Close pen gate'],dome:['Reveal bread','Cover bread']}
const objects={oven:'ovenLid',ovenLid:'ovenLid',hearth:'potLid',potLid:'potLid',mill:'grinding',door:'door',wash:'wash',hatch:'hatch',hatchFrame:'hatch',cistern:'lid',lid:'lid',gate:'gate',dome:'dome',bread:'dome'}
const poses=Object.fromEntries(Object.keys(actions).map(key=>[key,0]))
const opened=Object.fromEntries(Object.keys(actions).map(key=>[key,false]))
const switches=[true,true,true,true,true]
// The field scene. Set angel and host from 0 to 1. Set leaving to show the shepherds on their way, with walk in seconds.
const field={angel:0,host:0,leaving:false,walk:0}
const afield=()=>mode==='fields'||mode==='watch'
let populated=true,night=false,drawn=[],down=null,timer,noticeTime,software=false
function lightLevel(i){
 let t=performance.now()*.001+i*12.31
 return (i===4?.78:1)*(reduced()?1:1+.037*Math.sin(4.7*t)+.018*Math.sin(13*t))
}
function reduced(){return matchMedia('(prefers-reduced-motion: reduce)').matches}
function updateAction(){
 const button=$('#act'),key=info[mode]?.[4]
 if(mode==='guest'){
 button.hidden=false;button.textContent='Explore upper room'
 button.onclick=()=>change('upper');return
 }
 button.hidden=!key
 if(!key)return
 button.textContent=key.startsWith('lamp')?(night&&switches[+key.at(-1)]?'Extinguish lamp':'Light lamp'):actions[key]?.[Number(opened[key])]
 if(key==='glory')button.textContent=field.host>.5?'Return to the quiet night':field.angel>.5?'Fill the sky with light':'Show the light'
 button.onclick=()=>operate(key)
}
function describe(key){
 const data=info[key]
 notes.hidden=!data
 if(!data)return
 let [title,body,verse,excerpt,,minute]=data
 notes.scrollTop=0
 notes.querySelector('h2').textContent=title
 notes.querySelector('p').textContent=body
 const quote=notes.querySelector('blockquote'),a=notes.querySelector('a')
 quote.hidden=a.hidden=!verse
 quote.textContent=verse?'“'+esv[excerpt]+'”':''
 a.textContent=verse?verse+' · ESV':''
 if(verse)a.href='https://www.esv.org/'+verse.replace(' ','+')+'/'
 else a.removeAttribute('href')
 const video=$('#sceneLink')
 video.hidden=!minute
 if(minute){
 video.href='https://vimeo.com/195010092#t='+minute.replace(':','m')+'s'
 video.textContent='Video · '+minute
 }
 updateAction()
}
function toast(msg){
 let el=$('#toast');el.textContent=msg;el.hidden=false
 clearTimeout(noticeTime);noticeTime=setTimeout(()=>el.hidden=true,2300)
}
function lights(value){
 night=value
 if(night)switches.fill(true)
 document.body.classList.toggle('night',night)
 $('#night').setAttribute('aria-pressed',night)
 updateAction();draw();refreshClock()
}
// The animals run on a steady clock. Lamps and stew keep their slower flicker when no animals are in view.
let herdTime=0,ticking=0,lastFrame=0,lastTick=0,pace=40,slow=0,still=false
const alive=()=>(afield()||present('flock')&&drawn.includes('flock'))&&!software&&!still&&!reduced()
function tick(now){
 ticking=0
 if(!alive())return refreshClock()
 // Ease off on slow machines: aim to keep each frame under half of the interval.
 const gap=now-lastTick;lastTick=now
 if(gap<1000)pace=gap>90?Math.min(200,pace+12):Math.max(40,pace-1)
 // Where drawing takes most of a second, leave the animals at rest so the controls respond.
 slow=gap>400?slow+1:0
 if(slow>4){still=true;return refreshClock()}
 if(!document.hidden&&!busy&&!dirty&&!drag.size&&now-lastFrame>=pace-4){
  lastFrame=now;herdTime=now*.001;graze(herdTime,[afield()?'fold':'flock']);draw()
 }
 ticking=requestAnimationFrame(tick)
}
function refreshClock(){
 clearInterval(timer)
 if(alive()){if(!ticking)ticking=requestAnimationFrame(tick);return}
 if((night||opened.potLid&&chores)&&!software&&!reduced())timer=setInterval(()=>{if(!document.hidden&&!drag.size&&!dirty&&!busy)draw()},155)
}
let busy=false
// Bring the figures of light in one step at a time.
let dawn=0
function shine(){
 const from=[field.angel,field.host],to=field.host>.5?[0,0]:field.angel>.5?[1,1]:[1,0],begin=performance.now(),turn=++dawn
 function step(now){
  if(turn!==dawn)return
  let k=reduced()?1:Math.min(1,(now-begin)/2200),t=k*k*(3-2*k)
  field.angel=from[0]+(to[0]-from[0])*t;field.host=from[1]+(to[1]-from[1])*t
  if(k===1)updateAction()
  draw()
  if(k<1)requestAnimationFrame(step)
 }
 requestAnimationFrame(step)
}
function operate(key){
 if(key==='glory'){shine();return}
 if(key==='grinding'){change(key);return}
 if(key==='wash'){change('wash');return}
 if(key.startsWith('lamp')){
 let i=+key.at(-1)
 if(!night)lights(true)
 else switches[i]=!switches[i]
 toast(switches[i]?'Oil lamp lit':'Oil lamp extinguished')
 updateAction();draw();return
 }
 const target=opened[key]=!opened[key],first=poses[key],begin=performance.now()
 if(key==='potLid')refreshClock()
 let messages={ovenLid:['Oven closed','Flatbread in the tabun'],potLid:['Pot covered','Stew on the hearth'],door:['Front door closed','Front door open'],hatch:['Roof hatch closed','Roof hatch open'],lid:['Cistern covered','Cistern open · stored water'],gate:['Pen gate closed','Pen gate open'],dome:['Bread covered','Flatbread uncovered']}
 toast(messages[key][Number(target)]);updateAction()
 function step(now){
 if(opened[key]!==target)return
 let k=reduced()?1:Math.min(1,(now-begin)/535)
 poses[key]=first+(Number(target)-first)*k*k*(3-2*k)
 shiftPart(key,poses[key]);draw(k<1)
 if(k<1)requestAnimationFrame(step)
 }
 requestAnimationFrame(step)
}
// Test the actual projected triangles. A nearer wall blocks the selection.
function pickPart(x,y){
 if(afield())return null
 const m=cam.matrix,px=x/w*2-1,py=1-y/h*2
 let best=140,hit=null,pts=new Float32Array(9)
 const keys=drawn.filter(k=>objects[k]||/^(lamp|fire)/.test(k))
 for(let key of [...keys,...drawn.filter(k=>!keys.includes(k)&&!['ground','landscape','pasture','angel','host'].includes(k))]){
 if(!hit&&!keys.includes(key))break
 let a=slices[key]
 for(let i=0;i<a.length;i+=30){
 for(let l=0;l<3;l++){
 let j=i+l*10
 for(let d=0;d<3;d++)pts[l*3+d]=a[j]*m[d]+a[j+1]*m[d+4]+a[j+2]*m[d+8]+m[d+12]
 {
  // Solve the hit in homogeneous coordinates so walls behind the eye cannot mask it.
  const w=pts[l*3+2]=a[j]*m[3]+a[j+1]*m[7]+a[j+2]*m[11]+m[15]
  pts[l*3]+=px*(1-w);pts[l*3+1]+=py*(1-w)
 }
 }
 let [x0,y0,z0,x1,y1,z1,x2,y2,z2]=pts
 let a1=x1-x0,a2=x2-x0,b1=y1-y0,b2=y2-y0,D=a1*b2-b1*a2
 if(Math.abs(D)<1e-12)continue
 let u=((px-x0)*b2-(py-y0)*a2)/D,b=((py-y0)*a1-(px-x0)*b1)/D
 if(u<0||b<0||u+b>1)continue
 let depth=z0+u*(z1-z0)+b*(z2-z0)
 if(depth<cam.near)continue
 if(depth<best){
 best=depth;hit=objects[key]||(/^(lamp|fire)/.test(key)?'lamp'+key.at(-1):null)
 if(!hit)return null
 }
 }
 }
 return hit
}
let mode='overview',v=views.overview.slice(),render,show=true,dirty=0,anim=0,delay,w,h,cam,size,start,drag=new Map()
const active=()=>['plan','inside','oven','hearth','grinding','center','work','pen','store','lower','cistern','shepherds'].includes(mode)?'lower':['loom','eating','sleeping','oil','guest','crowd'].includes(mode)?'upper':['entry','roof','wash'].includes(mode)?'outside':mode==='ladder'?'overview':afield()?'fields':mode
// Keep user choices when the main switch hides the people and animals.
let chores=false
const cast={family:true,lodgers:true,shepherds:true,flock:true,baker:false,attendant:false}
const present=k=>populated&&cast[k]&&!(chores&&['family','shepherds','attendant'].includes(k))
const workViews=['oven','hearth','grinding','work']
const homeViews=['inside','manger','center','shepherds']
function updateTour(){
 refreshClock()
 $('#chores').setAttribute('aria-pressed',String(chores))
 $('#birth').setAttribute('aria-pressed',String(!chores))
 $('#arrangement').textContent=chores?'The cooking tools take the place of the sleeping mat. Selecting the Holy Family, attendant or shepherds restores the Nativity.':'The family has cleared the hearth and laid a mat beside the manger. Choose Daily work to see the cooking tools.'
 for(let el of document.querySelectorAll('[data-group]'))el.checked=present(el.dataset.group)
 $('#population').setAttribute('aria-pressed',String(populated))
 $('#population').title=populated?'Hide people and animals':'Show people and animals'
}
function setCast(k,on){
 let returnToRoom=on&&chores&&['family','attendant','shepherds'].includes(k)&&workViews.includes(mode)
 if(on){
  if(['family','attendant','shepherds'].includes(k))chores=false
  if(!populated)for(let key in cast)cast[key]=false
  populated=true
 }
 cast[k]=on
 if(!Object.values(cast).some(Boolean))populated=false
 updateTour()
 if(returnToRoom||mode==='shepherds'&&!present('shepherds'))change('lower')
 else {updatePins();draw()}
}
function selectLayout(work){
 chores=work
 if(work&&homeViews.includes(mode)||!work&&workViews.includes(mode))change('lower')
 else {updateTour();updatePins();draw()}
}
function tracePlan(){
 const svg=$('#trace'),on=mode==='plan'&&show&&!busy
 if(on!==svg.classList.contains('shown'))svg.classList.toggle('shown',on)
 if(!on)return
 const map=(x,z)=>{
  let [u,v]=cam.project([x,.42,z])
  return [(u+1)*w/2,(1-v)*h/2]
 }
 const root=map(0,-2.62),end=map(0,2.12)
 let paths=['M'+map(2.61,-2.62)+' L'+map(-2.61,-2.62)]
 for(let x of [2.61,0,-2.61])paths.push('M'+map(x,-2.62)+' L'+map(x,2.12))
 $('#traceLine').setAttribute('d',paths.join(' '))
 const pts=[root,map(2.61,.58),map(0,.58),map(-2.61,.58)]
 document.querySelectorAll('#traceWords text').forEach((label,j)=>{
  const [x,y]=pts[j],angle=Math.atan2(end[1]-root[1],end[0]-root[0])*180/Math.PI
  label.setAttribute('transform','translate('+x+' '+y+') rotate('+(j===0?angle-90:angle)+')')
 })
}
const rooms=$('#rooms')
$('#explore').onclick=()=>{updateTour();rooms.showModal()}
$('#doneRooms').onclick=$('#closeRooms').onclick=()=>rooms.close()
$('#chores').onclick=()=>selectLayout(true)
$('#birth').onclick=()=>selectLayout(false)
for(let el of document.querySelectorAll('[data-group]'))el.onchange=()=>setCast(el.dataset.group,el.checked)
for(let el of document.querySelectorAll('[data-stop]'))el.onclick=()=>{
 rooms.close()
 change(el.dataset.stop)
}

function updatePins(){
 pins.replaceChildren()
 for(let [name,key,p,sign,off] of labels[mode]||[]){
 if(key==='shepherds'&&!present('shepherds'))continue
 if(chores&&key==='center'){name='Cooking hearth';key='hearth';p=[-.43,.55,.46]}
 if(chores&&key==='hearth')off=.144
 if(key==='crowd'&&!present('lodgers'))name='Room capacity'

 let el=document.createElement('button');el.className='pin';el.textContent=name;el.insertAdjacentHTML('beforeend','<i><em></em></i>');el.onclick=()=>change(key);el.dataset.focus=key;el.anchor=[p,sign,off];pins.append(el)
 }
}
function place(){
 tracePlan()
 let mobile=w<661,used=[]
 pins.hidden=!show
 for(let el of pins.children){
 let [p,s,off]=el.anchor,[ax,ay]=cam.project(p),x=(ax+1)*w/2,y=(1-ay)*h/2
 let b=el.offsetWidth,f=el.offsetHeight
 let dist=mobile?w*.245:Math.min(h*.362,w*.237)
 let left=Math.max(9,Math.min(w-b-(mobile?9:93),x+s*dist-(s<0?b:0)))
 let min=mobile&&h>w?150:h<620?85:106,max=h-(mobile&&h>w?198:h<620?78:127)
 let top=Math.min(max,Math.max(min,y+off*Math.min(h,w*1.27)))
 if(mobile&&h>w){
 left=s<0?9:w-b-9
 let offsets={outside:{roof:-.194,entry:.05,wash:.238},overview:{guest:-.18,manger:.025,center:.066,wash:.226},lower:{shepherds:.27,wash:.191,store:-.195,work:-.045,center:.154,hearth:.154,pen:-.07,manger:.036,cistern:-.163},upper:{crowd:-.194,loom:-.18,eating:-.038,sleeping:-.008,ladder:.095,oil:.13}}
 let shift=offsets[mode]?.[el.dataset.focus]
 if(shift!=null)top=Math.min(max,Math.max(min,h*.47+Math.min(w,h*.54)*shift*1.68))
 }
 for(let attempt=1;attempt<6&&used.some(([l,t,r])=>left<r+4&&left+b>l-4&&Math.abs(top-t)<f+7);attempt++){
 let closest=used.find(([l,t,r])=>left<r+4&&left+b>l-4&&Math.abs(top-t)<f+7)[1]
 top=closest+f+8>max?closest-f-8:closest+f+8
 }
 let dx=x-left-(s<0?b:0),dy=y-top
 let bad=Math.cos(v[0]-views[mode][0])<.28||x<4||x>w-4||y<45||y>h-65||used.some(([l,t,r])=>left<r+4&&left+b>l-4&&Math.abs(top-t)<f+7)
 el.style.visibility=bad?'hidden':'visible'
 if(bad)continue
 used.push([left,top,left+b]);el.style.left=left+'px';el.style.top=top+'px'
 let line=el.firstElementChild.style
 line.left=(s<0?'100%':'0');line.width=Math.hypot(dx,dy)+'px';line.transform='rotate('+Math.atan2(dy,dx)+'rad)'
 }
}
function draw(moving=false){
 let aspect=w/h
 let factor=h<620&&aspect>1.2?1.059:1
 size=Math.max(v[5]*factor,v[6]/aspect)
 let portrait=w<=660&&h>w
 const panel=!notes.hidden
 const wideScene=['overview','outside','upper','lower','crowd','guest'].includes(mode)
 const nightFrame=night&&wideScene&&!portrait
 if(nightFrame)size*=1.12
 else if(['overview','outside'].includes(mode)&&!portrait)size*=1.09
 let cv=v.slice();cv[5]=size
 if(panel&&!portrait){
 let room=Math.min(.34,(notes.offsetWidth+24)/w)*size*aspect*.48
 cv[2]-=Math.cos(v[0])*room;cv[4]+=Math.sin(v[0])*room
 }
 cam=mode==='inside'?interiorCamera(v,aspect):camera(cv,aspect,v[7],portrait?(panel?-.156:.06):['overview','outside'].includes(mode)?-.085:.014)
 let section=active()
 let pieces=['oven','ovenLid','ground','landscape','setting','olive','base','wash','gate','cistern','lid','lamp0','lamp1','lamp4']
 if(['overview','outside','upper'].includes(section))pieces.push('joists','upper','bread','dome','lamp2','lamp3')
 if(['overview','outside'].includes(section))pieces.push('rafters')
 if(section=='outside')pieces.push('shell','door','hatchFrame','hatch')
 if(mode!=='manger'&&mode!=='pen')pieces.push('rightWall')
 if(mode==='inside')pieces.push('joists','upper')
 if(!afield()){
 if(chores)pieces.push('hearth','potLid','mill')
 else pieces.push('mat')
 }else{
 openField()
 // Across the valley only the outside of the house can be seen.
 pieces=['ground','landscape','setting','olive','base','rightWall','upper','rafters','shell','door','hatchFrame','hatch','lamp0','lamp1','lamp2','lamp3','lamp4','pasture','camp','campfire','fold',field.leaving?'departing':'watchers']
 if(field.angel>0)pieces.push('angel')
 if(field.host>0)pieces.push('host')
 if(field.leaving)stride(field.walk)
 }
 if(populated&&!afield()){
 for(let key of ['family','flock','shepherds','attendant','baker'])if(present(key))pieces.push(key)
 if(present('lodgers')&&pieces.includes('upper')&&mode!=='inside')pieces.push('lodgers')
 }
 if(night)for(let i=0;i<5;i++)if(switches[i]&&pieces.includes('lamp'+i))pieces.push('fire'+i)
 drawn=pieces
 if(!ticking&&alive())refreshClock()
 render(cam,pieces,size,moving,{night,portrait,simmer:!reduced()&&opened.potLid?performance.now()*.001:0,compact:w<=990&&w>660,power:lamps.map((p,i)=>lightLevel(i)),pose:Object.values(poses).join(','),herd:herdTime+(afield()?'/'+field.leaving+field.walk:''),clock:herdTime,field:afield()?{angel:field.angel,host:field.host,fire:reduced()?1:1+.07*Math.sin(herdTime*9.1)+.05*Math.sin(herdTime*23+1)}:null})
 place()
}
function resize(){
 w=innerWidth;h=innerHeight
 let dpr=Math.min(devicePixelRatio,2,2600/Math.max(w,h));canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)
 // Show a quick, softer picture at once, then sharpen it.
 if(sharp){draw();return}
 sharp=true;lastFrame=performance.now()+120
 draw(true);delay=setTimeout(()=>draw(),130)
}
let sharp=false
function change(key){
 const wasInside=mode==='inside'
 cancelAnimationFrame(anim);clearTimeout(delay)
 const wasAfield=afield()
 mode=key
 // The pasture lies across the valley, so cut there instead of flying.
 const jump=wasInside||key==='inside'||wasAfield!==afield()
 if(afield()&&!wasAfield&&!night){night=true;switches.fill(true);document.body.classList.add('night');$('#night').setAttribute('aria-pressed',true)}
 if(workViews.includes(key))chores=true
 if(homeViews.includes(key))chores=false
 if(key==='shepherds'){cast.shepherds=true;populated=true}
 updateTour()
 for(let el of document.querySelectorAll('[data-view]'))el.setAttribute('aria-pressed',el.dataset.view===active())
 describe(key)
 busy=true
 updatePins()
 let a=v.slice(),b=views[key].slice()
 if(jump){v=b;busy=false;draw();return}
 a[0]=b[0]+Math.atan2(Math.sin(a[0]-b[0]),Math.cos(a[0]-b[0]))
 let then=performance.now()
 function loop(time){
 let k=reduced()?1:Math.min(1,Math.max(0,(time-then)/515))
 let t=k*k*(3-2*k)
 v=a.map((x,i)=>x*(1-t)+b[i]*t)
 busy=k<1;draw(busy);if(busy)anim=requestAnimationFrame(loop)
 }
 anim=requestAnimationFrame(loop)
}
function redraw(){
 busy=false
 cancelAnimationFrame(anim);clearTimeout(delay)
 if(!dirty)dirty=requestAnimationFrame(()=>{dirty=0;draw(true)})
 delay=setTimeout(()=>draw(),130)
}
function zoom(r){
 if(mode==='inside'){
  const z=Math.max(1.35,Math.min(3.95,v[4]+Math.log(r)*1.64))
  const look=Math.atan2(-1.345,z-.65)
  v[0]+=look-Math.atan2(-1.345,v[4]-.65)
  v[1]=Math.max(-.65,Math.min(1.25,v[1]+(v[4]-z)*.137))
  v[4]=z;redraw();return
 }
 r=Math.max(1.45/v[5],Math.min(33/v[5],r));v[5]*=r;v[6]*=r;redraw()}
function orbit(dx,dy){
 if(mode==='inside'){v[0]-=dx*.005;v[1]=Math.max(-.6,Math.min(1.34,v[1]+dy*.004));redraw();return}
 v[0]-=dx*.007;v[1]=Math.min(1.568,Math.max(.039,v[1]+dy*.006));redraw()}
function pan(dx,dy){if(mode==='inside'){orbit(dx,dy);return}for(let i=0;i<3;i++)v[i+2]+=size/h*(-dx*cam.rows[0][i]+dy*cam.rows[1][i]);redraw()}
canvas.onpointerdown=e=>{down=!drag.size&&e.button===0?[e.clientX,e.clientY]:null;canvas.setPointerCapture(e.pointerId);drag.set(e.pointerId,[e.clientX,e.clientY])}
canvas.onpointerup=e=>{
 drag.delete(e.pointerId)
 if(down&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<6){
 let key=pickPart(e.clientX,e.clientY)
 if(key)operate(key)
 }
 down=null
}
canvas.onpointercancel=canvas.onlostpointercapture=e=>{drag.delete(e.pointerId);down=null}
canvas.onpointermove=e=>{
 let last=drag.get(e.pointerId)
 if(!last){
 if(e.pointerType==='mouse'&&!busy){
 const on=drawn.some(key=>{
 if(!objects[key]&&!/^(lamp|fire)/.test(key))return false
 const a=slices[key]
 for(let i=0;i<a.length;i+=60){
 const [u,b]=cam.project([a[i],a[i+1],a[i+2]])
 if(Math.abs((1+u)*w/2-e.clientX)<22&&Math.abs((1-b)*h/2-e.clientY)<22)return true
 }
 return false
 })
 canvas.style.cursor=on?'pointer':'grab'
 }
 return
 }
 if(down&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<5)return
 down=null
 let dx=e.clientX-last[0],dy=e.clientY-last[1]
 if(drag.size==2){
 let o=[...drag.values()].find(p=>p!==last)
 zoom(Math.hypot(o[0]-last[0],o[1]-last[1])/Math.max(1,Math.hypot(o[0]-e.clientX,o[1]-e.clientY)))
 pan(dx/2,dy/2)
 }else if(e.shiftKey||e.buttons==2)pan(dx,dy);else orbit(dx,dy)
 drag.set(e.pointerId,[e.clientX,e.clientY])
}
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(Math.max(-.27,Math.min(.27,e.deltaY*(e.deltaMode?.044:.0014)))))}
canvas.onkeydown=e=>{
 let action={ArrowLeft:()=>orbit(16,0),ArrowRight:()=>orbit(-16,0),ArrowUp:()=>orbit(0,15),ArrowDown:()=>orbit(0,-15),Home:()=>change(mode),'+':()=>zoom(.84),'=':()=>zoom(.84),'-':()=>zoom(1.18)}[e.key]
 if(action){action();e.preventDefault()}
}
for(let el of document.querySelectorAll('[data-view]'))el.onclick=()=>change(el.dataset.view)
$('#closer').onclick=()=>zoom(.82);$('#farther').onclick=()=>zoom(1/.82);$('#reset').onclick=()=>change(mode)
$('#population').onclick=()=>{
 if(!populated&&!Object.values(cast).some(Boolean))Object.assign(cast,{family:true,flock:true,lodgers:true,shepherds:true})
 populated=!populated
 $('#population').setAttribute('aria-pressed',String(populated))
 $('#population').title=populated?'Hide people and animals':'Show people and animals'
 if(!populated&&mode==='shepherds'){change('lower');return}
 updatePins();draw()
}
$('#night').onclick=()=>lights(!night)
$('#labels').onclick=e=>{show=!show;e.currentTarget.setAttribute('aria-pressed',show);e.currentTarget.title=show?'Hide labels':'Show labels';if(!show)notes.hidden=true;draw()}
$('#sources').onclick=()=>$('dialog').showModal()
$('#close').onclick=()=>$('dialog').close()
$('dialog').onclick=e=>{if(e.target===e.currentTarget){let b=e.target.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)e.target.close()}}
$('#dismiss').onclick=()=>{notes.hidden=true;draw()}
if(!document.fullscreenEnabled)$('#full').style.display='none'
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
document.onfullscreenchange=()=>{$('#full').title=document.fullscreenElement?'Exit full screen':'Full screen';$('#full').setAttribute('aria-label',$('#full').title)}
updatePins()
try{
 render=renderer(canvas);resize()
 canvas.addEventListener('webglcontextrestored',()=>{render=renderer(canvas);resize()})
}catch(e){
 software=true
 const buffer=document.createElement('canvas'),soft=compat(buffer)
 canvas.style.opacity='0'
 buffer.style.cssText='position:absolute;top:0;left:0;pointer-events:none'
 canvas.after(buffer)
 render=(...args)=>{if(buffer.width!==canvas.width)buffer.width=canvas.width;if(buffer.height!==canvas.height)buffer.height=canvas.height;soft(...args)}
 resize()
}
window.addEventListener('resize',resize)

// A direct link can open the lamplit cutaway.
function followSceneLink(){
 if(window.location?.hash==='#night')lights(true)
 else if(window.location?.hash==='#day')lights(false)
 else if(window.location?.hash==='#cistern')change('cistern')
 else if(['#plan','#inside','#oven','#hearth','#grinding','#shepherds','#work','#pen','#eating','#lower','#fields','#watch'].includes(window.location?.hash))change(window.location.hash.slice(1))
 else if(window.location?.hash==='#door')change('entry')
 else if(window.location?.hash==='#manger')change('manger')
 else if(window.location?.hash==='#roof'){lights(false);change('roof')}
}
window.addEventListener('hashchange',followSceneLink)
followSceneLink()

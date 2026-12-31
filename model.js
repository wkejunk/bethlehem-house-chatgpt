// Metres. The entrance faces +Z. The ground, gallery and roof are separate cut planes.
// Almost every list here has three numbers, so that case skips the general loop.
export const add=(a,b)=>a.length===3?[a[0]+b[0],a[1]+b[1],a[2]+b[2]]:a.map((v,i)=>v+b[i]), mul=(a,t)=>a.length===3?[a[0]*t,a[1]*t,a[2]*t]:a.map(v=>v*t), sub=(a,b)=>a.length===3?[a[0]-b[0],a[1]-b[1],a[2]-b[2]]:add(a,mul(b,-1)),dot=(a,b)=>a.length===3?a[0]*b[0]+a[1]*b[1]+a[2]*b[2]:a.reduce((s,v,i)=>s+v*b[i],0),unit=a=>mul(a,1/(Math.sqrt(dot(a,a))||1)),cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
export const slices={}
// Ceiling heights as a share of the original house. Doors, people and furniture keep their size.
const lower=.8,upper=.8
// How far each ceiling comes down from its original clear height, then the level of the upper floor.
export const fall1=2.676*(1-lower),fall2=2.486*(1-upper),drop=fall1+fall2,U=2.84-fall1
// Move a height measured in the original house to the same place in this one.
export const level=y=>y>5?y-drop:y>2.7?y-fall1:y
let seed=1193749, rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),rr=(a,b)=>a+(b-a)*rand(),pick=a=>a[Math.floor(rand()*a.length)]
const sin=Math.sin,cos=Math.cos,pi=Math.PI,tau=2*pi,Y=[0,1,0],X=[1,0,0],Z=[0,0,1]
const palette={}
let out, group=name=>out=slices[name]??=[],code=c=>typeof c=='string'?palette[c]??=[0,2,4].map(i=>parseInt(c.slice(i,i+2),16)/255):c,tint=(c,k)=>mul(code(c),k)
// One corner of a triangle: place, direction, colour and surface number.
function put(p,n,c,m){out.push(p[0],p[1],p[2],n[0],n[1],n[2],c[0],c[1],c[2],m)}
function corner(v){out.push(v[0],v[1],v[2],v[3],v[4],v[5],v[6],v[7],v[8],v[9])}
function tri(a,b,c,col,mat=0,norm){
 let n=norm||unit(cross(sub(b,a),sub(c,a))),rgb=code(col)
 put(a,n,rgb,mat);put(b,n,rgb,mat);put(c,n,rgb,mat)
}
function quad(a,b,c,d,col,m,n){tri(a,b,c,col,m,n);tri(a,c,d,col,m,n)}
// Timber carries the direction of its grain in the fraction of its surface number.
const grain=(m,size)=>m===2?2+[.1,.4,.7][size.indexOf(Math.max(...size))]:m
function box(x,y,z,w,h,d,col,m=0,angle=0){
 m=grain(m,[w,h,d])
 let u=[cos(angle)*w/2,0,-sin(angle)*w/2],v=[sin(angle)*d/2,0,cos(angle)*d/2],p=[x,y-h/2,z]
 let a=[add(sub(p,u),v),add(add(p,u),v),sub(add(p,u),v),sub(sub(p,u),v)],b=a.map(q=>add(q,[0,h,0]))
 for(let i=0;i<4;i++){let j=(i+1)%4;quad(a[i],a[j],b[j],b[i],col,m)}
 quad(...b,col,m,Y);quad(...a,col,m,[0,-1,0])
}
// Irregular stones built from bevelled, independently weathered rings
function block(x,y,z,w,h,d,col,b=.038,m=0,rot=0){
 b=Math.min(b,h*.35,w*.25,d*.25)
 let rings=[],offset=Array.from({length:8},()=>[rr(-.5,.5)*b,rr(-.35,.35)*b,rr(-.5,.5)*b])
 for(let [dy,t] of [[0,1],[b,0],[h-b,0],[h,1]]){
 let a=w/2-t*b*.7,f=d/2-t*b*.7,k=b*1.1
 let r=[[-a+k,f],[a-k,f],[a,f-k],[a,k-f],[a-k,-f],[k-a,-f],[-a,k-f],[-a,f-k]].map(([i,j],l)=>add([x+i*cos(rot)+j*sin(rot),y+dy,z+j*cos(rot)-i*sin(rot)],offset[l]))
 let prev=rings.at(-1)
 if(prev)for(let i=0;i<8;i++){let j=(i+1)%8;quad(prev[i],prev[j],r[j],r[i],col,m)}
 rings.push(r)
 }
 for(let r of [rings[0],rings[3]])for(let i=1;i<7;i++)tri(r[0],r[i],r[i+1],col,m,r===rings[0]?[0,-1,0]:Y)
}
function rod(a,b,r,c,m=2,r2=r,n=9){
 m=grain(m,sub(b,a).map(Math.abs))
 let v=unit(sub(b,a)),u=unit(cross(v,Math.abs(v[1])<.94?Y:X)),w=cross(v,u),pre
 for(let i=0;i<=n;i++){
 let ang=tau*i/n,dir=add(mul(u,cos(ang)),mul(w,sin(ang))),p=add(a,mul(dir,r)),q=add(b,mul(dir,r2))
 if(i){
  const rgb=code(c)
  for(let [k,e] of [[pre[0],pre[2]],[p,dir],[q,dir],[pre[0],pre[2]],[q,dir],[pre[1],pre[2]]])put(k,e,rgb,m)
  tri(a,p,pre[0],c,m,mul(v,-1));tri(b,pre[1],q,c,m,v)
 }
 pre=[p,q,dir]
 }
}
const timber=['8d755c','7a624b','99826a','715a46','a38b6e'],wood=()=>pick(timber),
rocks=['c9ad89','d6b996','ddc4a2','bc9f7c','ccb392','ead1ae','ceb38b','dbc5a5'],stone=()=>pick(rocks),
plaster='cd9d6d',dark='563627',brick='ad4d31',blue='45606a',reed='cfa05b'
// Repeatable value noise. It never touches the seeded sequence that furnishes the rooms.
function lattice(i,j,k){
 let n=Math.imul(i,374761393)+Math.imul(j,668265263)+Math.imul(k,1274126177)
 n=Math.imul(n^n>>>13,1274126177)
 return ((n^n>>>16)>>>0)/4294967296
}
const smooth=(a,b,v)=>{let t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t
function noise(x,y,z=0){
 const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z)
 let u=x-i,v=y-j,w=z-k
 u=u*u*(3-2*u);v=v*v*(3-2*v)
 const edge=(b,c)=>{const a=lattice(i,b,c);return a+(lattice(i+1,b,c)-a)*u}
 let a=edge(j,k);a+=(edge(j+1,k)-a)*v
 // On a flat field the second layer has no weight.
 if(w===0)return a
 w=w*w*(3-2*w)
 let b=edge(j,k+1);b+=(edge(j+1,k+1)-b)*v
 return a+(b-a)*w
}
// Hand-built walls lean and swell. One shared field moves every piece, so the joints stay closed.
function settle([x,y,z]){
 let f=(o,s)=>noise(x*s+o,y*s-o,z*s+o*.7)-.5
 let crest=smooth(5.42,5.8,y+drop),amount=.062+.05*crest
 let X=x+f(17,.9)*amount+f(5,2.7)*.028,Y2=y+f(31,1.1)*.03-crest*(.02+.17*noise(x*.8+3,z*.8+9)),Z2=z+f(47,.9)*amount+f(71,2.7)*.028
 // Mud piles thicker toward the foot of the outer walls.
 let foot=Math.max(0,1-y/2.6),front=z>2.6
 X+=Math.sign(x)*.13*foot*smooth(4.05,4.2,Math.abs(x))
 if(z<-3.6)Z2-=.13*foot*smooth(-3.62,-3.74,z)
 if(front)Z2+=.045*foot
 const R=.24,ix=4.22+.13*foot*.8-R,iz=z<0?-3.765-.1*foot+R:front&&z<2.8?2.71-R:null
 if(iz!==null&&Math.abs(X)>ix&&(z<0?Z2<iz:Z2>iz)){
  let dx=Math.abs(X)-ix,dz=Z2-iz,d=Math.hypot(dx,dz)
  if(d>R){X=Math.sign(X)*(ix+dx*R/d);Z2=iz+dz*R/d}
 }
 return [X,Y2,Z2]
}
// How far the plaster has broken away. Damp ground and outside corners suffer most.
function decay(x,y,z,outside){
 let n=noise(x*1.25+40,y*1.25,z*1.25+12)*.72+noise(x*3.7,y*3.7+8,z*3.7)*.34
 let low=outside?.5*(1-smooth(.1,1.55,y)):.16*(1-smooth(0,.9,y))
 return Math.max(0,Math.min(.98,(n-.55)*1.35+low+(outside?.05:-.12)))
}
function mud(x0,x1,y0,y1,z0,z1,color=plaster,{along=x1-x0<z1-z0,round=.035,mat=1,step=.2}={}){
 const lo=[x0,y0,z0],hi=[x1,y1,z1],T=along?0:2,base=code(color)
 round=Math.min(round,(hi[T]-lo[T])*.42)
 const place=p=>{
  p=p.slice()
  let q=Math.max(lo[T]+round,Math.min(hi[T]-round,p[T])),dy=p[1]-(y1-round)
  if(dy>0){let d=p[T]-q,l=Math.hypot(d,dy);if(l>round){p[T]=q+d*round/l;p[1]=y1-round+dy*round/l}}
  return settle(p)
 }
 const ticks=(a)=>{
  let n=Math.max(1,Math.ceil((hi[a]-lo[a])/step)),r=Array.from({length:n+1},(_,i)=>mix(lo[a],hi[a],i/n))
  if(a===T)r.push(lo[a]+round*.3,lo[a]+round,hi[a]-round,hi[a]-round*.3)
  if(a===1)r.push(y1-round,y1-round*.3)
  return [...new Set(r.map(v=>+v.toFixed(4)))].sort((a,b)=>a-b)
 }
 const grid=[0,1,2].map(ticks)
 for(let axis=0;axis<3;axis++)for(let side of [0,1]){
  const u=(axis+1)%3,v=(axis+2)%3,sheet=[]
  for(let a of grid[u]){
   let row=[]
   for(let b of grid[v]){
    let p=[0,0,0];p[axis]=side?hi[axis]:lo[axis];p[u]=a;p[v]=b
    let q=place(p),du=p.slice(),dv=p.slice(),e=.012
    du[u]+=a>(lo[u]+hi[u])/2?-e:e;dv[v]+=b>(lo[v]+hi[v])/2?-e:e
    let n=cross(mul(sub(place(du),q),Math.sign(du[u]-a)),mul(sub(place(dv),q),Math.sign(dv[v]-b)))
    n=unit(mul(n,side?1:-1))
    let outside=Math.abs(q[0])>4.1&&n[0]*q[0]>0||q[2]<-3.68&&n[2]<0||q[2]>2.64&&n[2]>0
    // Broad damp and sun-bleached areas, with rain runs beneath the parapet.
    let tone=.80+.34*noise(q[0]*.7+5,q[1]*.7,q[2]*.7)+.12*(noise(q[0]*3,q[1]*.6+4,q[2]*3)-.5)
    let foot=1-.15*(1-smooth(.05,.75,q[1]>U-.04&&!outside?q[1]-U:q[1]))
    let warm=noise(q[0]*.5+60,q[1]*.9,q[2]*.5)-.5
    let c=[base[0]*tone*foot*(1+.05*warm),base[1]*tone*foot*(1-.08*warm),base[2]*tone*foot*(1-.24*warm)]
    row.push([...q,...n,...c,mat+decay(...q,outside)])
   }
   sheet.push(row)
  }
  for(let i=1;i<sheet.length;i++)for(let j=1;j<sheet[0].length;j++){
   let a=sheet[i-1][j-1],b=sheet[i][j-1],c=sheet[i][j],d=sheet[i-1][j]
   for(let p of side?[a,b,c,a,c,d]:[a,c,b,a,d,c])corner(p)
  }
 }
}
function wall(x,z,start,end,y,h,t,along=false,color=plaster){
 // Keep the random sequence in step with the arrangement of the rooms.
 for(let i=0;i<24;i++)rand()
 const round=y>5-drop?.15:.035
 if(along)mud(x-t/2,x+t/2,y,y+h,z+start,z+end,color,{along,round})
 else mud(x+start,x+end,y,y+h,z-t/2,z+t/2,color,{along,round})
}
// A thin coat over the foundation. Broken patches open onto the real stones behind it.
function skirt(x0,x1,z0,z1,y1=.68){mud(x0,x1,-.12,y1,z0,z1,plaster,{mat:13,round:.01,step:.13})}
// Hewn trunks are never quite straight or evenly thick.
function log(a,b,r,c,m=2,r2=r,n=9){
 let len=Math.hypot(...sub(b,a)),parts=Math.max(2,Math.min(9,Math.round(len/.8))),dir=unit(sub(b,a))
 let s=unit(cross(dir,Math.abs(dir[1])<.94?Y:X)),t=cross(dir,s),key=a[0]*3.1+a[1]*7.7+a[2]*5.3
 let at=i=>{
  let k=i/parts,w=Math.min(.034,len*.009)*sin(pi*k)
  return [add(add(mix3(a,b,k),mul(s,w*sin(key+k*7))),mul(t,w*cos(key*1.7+k*6))),mix(r,r2,k)*(.93+.15*noise(key+i*1.7,i))]
 }
 for(let i=0;i<parts;i++){let [p,u]=at(i),[q,v]=at(i+1);rod(p,q,u,c,m,v,n)}
}
const mix3=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]
function courses(x,z,start,end,y,h,t,rows,along=false){
 let rh=h/rows
 for(let j=0;j<rows;j++){
 let a=start
 while(a<end-.01){
 let w=Math.min(end-a,rr(1.25,2.85)*rh)
 if(end-a-w<rh*.92)w=end-a
 let k=t+rr(-.028,.028)
 block(x+(along?0:a+w/2),y+j*rh,z+(along?a+w/2:0),along?k:w,rh,along?w:k,stone(),.039)
 a+=w
 }
 }
}
function pillar(x,y,z,h){
 block(x,y,z,.54,.17,.56,stone(),.03)
 block(x,y+.15,z,.373,h-.29,.42,pick(['c4b496','bda98a','b8a78c']),.055)
 block(x,y+h-.17,z,.47,.17,.49,stone(),.024)
}
function pot(x,y,z,h,style=0,c=pick(['bb633d','ca7952','b96944','e4b27e','a55736','c98855'])){
 const shapes=[[[.19,0],[.23,.07],[.365,.53],[.36,.64],[.32,.73],[.154,.84],[.15,.94],[.19,.96],[.19,1],[.13,1],[.115,.91],[0,.84]],[[.19,0],[.31,.1],[.41,.41],[.42,.52],[.37,.65],[.13,.81],[.12,.95],[.16,.96],[.16,1],[.10,1],[.10,.85],[0,.8]],[[.38,0],[.6,.08],[.96,.72],[1,.98],[.92,1],[.78,.63],[.47,.22],[0,.22]],[[.36,0],[.47,.22],[.51,.65],[.47,.91],[.54,.94],[.54,1],[.46,.99],[.4,.72],[0,.62]]]
 let levels=shapes[style],n=20,nick=Math.floor(noise(x*9,z*9)*n),worn=noise(x*5+2,z*5)>.46
 c=mul(code(c),.8+.2*noise(x*3,z*3+4))
 for(let j=1;j<levels.length;j++){
 let [r1,y1]=levels[j-1],[r2,y2]=levels[j]
 let p=(i,r,v)=>[x+sin(i*tau/n)*h*r,y+(v-(worn&&j>levels.length-4&&v>.9&&(i%n===nick||(i+1)%n===nick)?.05:0))*h,z+cos(i*tau/n)*h*r]
 for(let i=0;i<n;i++)quad(p(i,r1,y1),p(i+1,r1,y1),p(i+1,r2,y2),p(i,r2,y2),tint(c,j===levels.length-1?.35:j>=levels.length-2?.66:1),3.5)
 }
 if(style<2)for(let s of [-1,1]){
 let prev
 for(let i=0;i<=6;i++){let a=pi*i/6,p=[x+s*h*(.23+.17*sin(a)-.08*cos(a)),y+h*(.76+.16*cos(a)),z];if(prev)rod(prev,p,h*.033,c,3,undefined,7);prev=p}
 }
}
function basket(x,y,z,r){
 rod([x,y,z],[x,y+r,z],r*.71,'946133',3,r,16)
 for(let i=0;i<8;i++)rod([x,y+i*r/8,z],[x,y+(i+.7)*r/8,z],r*(.74+.038*i),i%2?'bf8d4c':'d7a659',3,r*(.76+.038*i),16)
 rod([x,y+r+.001,z],[x,y+r+.005,z],.9*r,'704225',3,.92*r,16)
}
function rug(x,y,z,w,d,c,c2,style=0){
 box(x,y+.014,z,w,.028,d,c,4)
 let s=Math.min(d,w)/1.4
 for(let j of [-1,1]){
 for(let [a,b,k] of [[.04,.04,c2],[.137,.09,'eac791'],[.205,.02,c2],[.27,.04,c2]]){
 box(x,y+.031,z+j*(d/2-a*s),w,.008,b*s,k,4)
 if(style)box(x+j*(w/2-a*s),y+.037,z,b*s,.008,d-.1*s,k,4)
 }
 for(let i=0;i<18;i++)box(x+(i-8.5)*w/18,y+.036,z+j*(d/2-.14*s),.064*s,.01,.064*s,c,4,.785)
 for(let i=0;i<38;i++)box(x+(i-18.5)*w/38,y+.012,z+j*(d/2+.032),.018,.015,rr(.065,.125),'e8c99b',4)
 }
}
function bed(x,y,z,c){
 rug(x,y,z,1.12,1.98,'c2945c','855533')
 block(x,y+.033,z-.27,1.08,.08,1.34,c,.028,4)
 for(let i of [0,1,2,3])box(x,y+.12,z+.26-i*.088,1.06,.012,i==1?.078:.024,i==2?'50342c':'f3d6ae',4)
 block(x,y+.05,z+.76,.85,.155,.36,'e8cda4',.055,4)
}
function ladder(x,y,z,h,slope,fall=0){
 h-=fall
 let at=(xx,t)=>[x+xx,y+t,z-t*slope]
 for(let j of [-1,1])log(at(j*.327,0),at(j*.318,h),.052,wood(),2,.043)
 for(let a=.265;a<h-.1;a+=.304){
 rod(at(-.394,a),at(.394,a),.037,wood())
 for(let j of [-1,1])rod(at(j*.326,a-.045),at(j*.326,a+.045),.06,'c19759',3)
 }
 // Keep the random sequence in step when the ladder loses rungs.
 const rungs=t=>Math.ceil((t-.1-.265)/.304)
 for(let i=rungs(h);i<rungs(h+fall);i++)wood()
}
group('base')
// Earthen bank and threshold
block(0,-.28,.32,8.8,.27,8.28,'bf996e',.086,5)
box(0,-.12,.28,8.45,.19,8.1,'cca87a',5)
for(let i=-3;i<=3;i++)for(let j=0;j<3;j++)block(i*.59+rr(-.03,.03),-.065,3.13+j*.448,.575,.078,.44,stone(),.034,0,rr(-.04,.04))
for(let s of [-1,1]){
 courses(s*4,0,-3.61,2.72,0,.65,.45,3,true)
 courses(s*4,0,2.72,4.31,0,.55,.43,2,true)
 courses(0,4.21,s<0?-3.81:.99,s<0?-.99:3.81,0,.47,.43,2)
 wall(0,4.21,s<0?-3.81:.99,s<0?-.99:3.81,.46,.085,.46,false,'dcc09b')
}
courses(0,-3.54,-3.8,3.8,0,.67,.45,3)
for(let s of [-1,1])skirt(s*4.21-.01,s*4.21+.01,-3.765,2.71)
skirt(-4.22,4.22,-3.775,-3.755)
for(let s of [-1,1])skirt(s*4.17-.01,s*4.17+.01,2.71,4.42,.5)
for(let s of [-1,1])skirt(s<0?-4.25:1.02,s<0?-1.02:4.25,4.42,4.44,.44)
wall(0,-3.54,-3.83,3.83,.64,2.18-fall1,.45)
for(let s of [-1,1]){
 if(s===1)group('rightWall')
 for(let [a,b] of [[-.01,2.71],[-3.55,-.66]])wall(s*4,0,a,b,.62,2.2-fall1,.44,true)
 wall(s*4,0,-.71,.02,.63,1.45*lower-.63,.44,true)
 wall(s*4,0,-.71,.02,2.15*lower,2.82-fall1-2.15*lower,.44,true)
 box(s*4,2.18*lower,-.35,.52+.12*(2.18-2.18*lower>.1),.12,1.06,wood(),2)
}
group('base')
// Rear transverse storeroom
for(let [a,b] of [[-3.79,-.66],[.66,3.79]]){
 courses(0,-1.79,a,b,0,.5,.32,2)
 wall(0,-1.79,a,b,.48,2.18-fall1,.33)
}
box(0,2,-1.79,1.78,.19,.39,wood(),2)
wall(0,-1.79,-.67,.67,2.07,.59-fall1,.34)
for(let i=0;i<11;i++)pot(-3.36+i*.66,0,rr(-2.99,-2.75),rr(.51,.84),0)
// The front pillars and the gate stand back from the front wall. The clear strip between them
// lets people and animals walk between the side rooms and the front door.
const gateZ=1.36,posts=[-1.47,(gateZ-1.47)/2,gateZ],bays=[(posts[1]+gateZ)/2,(posts[0]+posts[1])/2]
const half=(gateZ-posts[1])/2-.21
for(let s of [-1,1])for(let z of posts)pillar(s*1.32,0,z,2.38-fall1)
for(let z of bays)courses(-1.32,0,z-half,z+half,0,.42,.34,2,true)
courses(1.32,0,-1.55,gateZ+.03,0,.405,.433,2,true)
// Restart the sequence here so that the rest of the house keeps its furnishing.
seed=3082836609
function trough(z,full){
 const x=1.32,rows=[],trim=.80-half
 // One limestone block, hollowed by hand: up the outside, over the worn rim and down into the basin.
 for(let [y,a,b,r] of [[.393,.300,.780,.05],[.406,.322,.802,.055],[.45,.327,.807,.055],[.50,.328,.808,.055],[.55,.328,.808,.055],[.60,.327,.807,.055],[.65,.326,.806,.055],[.69,.324,.804,.055],
  [.711,.317,.797,.055],[.722,.302,.782,.055],[.725,.278,.758,.06],[.721,.252,.732,.065],[.707,.234,.714,.07],[.67,.224,.703,.075],[.62,.215,.692,.08],[.57,.203,.678,.09],[.535,.186,.658,.10],[.514,.155,.62,.10],[.506,.10,.54,.08],[.505,.04,.44,.03],[.505,.001,.36,.0005]]){
  b-=trim
  const ring=[]
  // Walk round a rectangle with rounded corners.
  for(let [sx,sz,turn,n] of [[1,1,0,8],[-1,1,1,22],[-1,-1,2,8],[1,-1,3,22]]){
   for(let i=0;i<6;i++){let q=(turn+i/5)*pi/2;ring.push([sx*(a-r)+r*cos(q),y,sz*(b-r)+r*sin(q)])}
   const from=ring.at(-1),to=turn%2?[from[0],y,-sz*(b-r)]:[-sx*(a-r),y,from[2]]
   for(let i=1;i<n;i++)ring.push(mix3(from,to,i/n))
  }
  // Tool marks and wear, without disturbing the seeded sequence.
  rows.push(ring.map(([u,h,w])=>[0,1,2].map(k=>[x+u,h,z+w][k]+(noise(u*6+k*19,h*6,(z+w)*6)-.5)*[.016,.016,.014][k]+(noise(u*21+k*7,h*21,(z+w)*21)-.5)*.007)))
 }
 sheet(rows,([u,h,w])=>mul(code('e4d5b8'),(.86+.24*noise(u*5,h*5,w*5))*(1-.22*smooth(.68,.52,h)*(Math.abs(u-x)<.23&&Math.abs(w-z)<.71-trim))*(full||Math.abs(u-x)>.245||Math.abs(w-z)>.725-trim?1:1-.3*smooth(.695,.668,h))),0,true)
 for(let i=0;i<120;i++)rand()
 if(full)for(let i=0;i<135;i++){
 let p=[x+rr(-.154,.154),rr(.544,.643),z+rr(-.61,.61)*half/.8]
 rod(p,add(p,[rr(-.085,.085),rr(-.07,.076),rr(-.2,.2)]),.007,pick(['e0b351','fae3a0','b18039']),3,.003,4)
 }
}
// A nearly level sheet cannot tell its top from its underside, so turn its normals to the sky.
function upturned(rows,color,mat){
 const first=out.length
 sheet(rows,color,mat,true)
 for(let i=first;i<out.length;i+=10){
  if(out[i+4]<0)for(let j=3;j<6;j++)out[i+j]*=-1
  // The middle point has no slope of its own.
  if(out[i+4]<.5){out[i+3]=out[i+5]=0;out[i+4]=1}
 }
}
// A deep bed of straw. It dips under the child, banks up around the cloth and spills over the rim.
function strawBed(x,z){
 const kept=seed,trim=.80-half;seed=52711
 const straw=['e0b351','f3d886','b18039','d9ae58','c69546','ecc76e']
 const height=(u,w)=>{
  const e=Math.hypot(u/.19,(w-.04)/.37)
  return .612+.115*smooth(.82,1.4,e)+.045*(noise(u*13+3,w*13)-.5)*smooth(.7,1.1,e)
 }
 const rows=[]
 for(let i=0;i<=16;i++){
  const t=i/16
  rows.push(Array.from({length:72},(_,j)=>{
   const a=j*tau/72,k=(Math.abs(cos(a))**9+Math.abs(sin(a))**9)**(-1/9),u=.236*t*k*cos(a),w=(.712-trim)*t*k*sin(a)
   return [x+u,height(u,w)-.012,z+w]
  }))
 }
 upturned(rows,([u,h,w])=>mul(code('c0914a'),.55+.75*noise(u*45,w*14)),3)
 for(let i=0;i<900;i++){
  const u=rr(-.222,.222),w=rr(trim-.69,.69-trim),a=rand()<.5?rr(-.5,.5):rr(0,pi),l=rr(.05,.15)
  const end=k=>{
   const U1=Math.max(-.27,Math.min(.27,u+k*l*sin(a))),W1=Math.max(trim-.74,Math.min(.74-trim,w+k*l*cos(a)))
   // Strands stay below the cloth where the child lies.
   const free=smooth(.95,1.3,Math.hypot(U1/.19,(W1-.04)/.37)),over=Math.abs(U1)>.225||Math.abs(W1)>.70-trim
   return [x+U1,Math.max(over?.735:0,height(U1,W1)+rr(-.004,.006)+free*rr(0,.035)),z+W1]
  }
  rod(end(-1),end(1),rr(.0028,.0045),pick(straw),3,.0025,4)
 }
 // Loose ends hang over the sides.
 for(let i=0;i<120;i++){
  const s=rand()<.5?-1:1,w=rr(trim-.70,.70-trim),d=rr(-.09,.09),h=rr(.733,.752),c=pick(straw)
  const p=[x+s*rr(.17,.22),h,z+w],q=[x+s*rr(.31,.335),h+rr(-.006,.006),z+w+d],e=[x+s*rr(.345,.385),h-rr(.03,.12),z+w+d*1.4]
  rod(p,q,.0035,c,3,.0035,4);rod(q,e,.0035,c,3,.0022,4)
 }
 seed=kept
}
// Drinking water stands a hand's breadth deep. Its edge meets the stone all the way round.
function water(x,z,y=.655){
 const rows=[],trim=.80-half
 for(let i=0;i<=8;i++)rows.push(Array.from({length:64},(_,j)=>{
  const a=j*tau/64,t=i/8,k=(Math.abs(cos(a))**7+Math.abs(sin(a))**7)**(-1/7)
  return [x+.238*t*k*cos(a),y,z+(.718-trim)*t*k*sin(a)]
 }))
 upturned(rows,([u,,w])=>{
  // Shallower, paler water shows the stone near the sides.
  const e=Math.max(Math.abs(u-x)/.23,Math.abs(w-z)/(.71-trim))
  return [mix(.20,.40,smooth(.55,1,e)),mix(.28,.42,smooth(.55,1,e)),mix(.28,.36,smooth(.55,1,e))]
 },8)
}
trough(bays[0],true);trough(bays[1],false)
strawBed(1.32,bays[0]);water(1.32,bays[1])
group('gate')
// Pen gate lashed with rushes
for(let i=0;i<16;i++){
 let x=1.59+.14*i,h=rr(.77,.949)
 rod([x,0,gateZ],[x+rr(-.031,.033),h,gateZ],rr(.018,.034),wood(),2,.021,6)
 for(let y of [.23,.673])rod([x,y-.022,gateZ],[x,y+.022,gateZ],.04,reed)
}
for(let y of [.23,.673])rod([1.48,y,gateZ-.05],[3.82,y,gateZ-.05],.039,wood())
group('base')
for(let i=0;i<680;i++){
 let p=[rr(1.69,3.68),rr(.008,.04),-1.49+rr(0,3.72)*.72]
 rod(p,add(p,[rr(-.112,.119),rr(-.015,.055),rr(-.177,.177)]),.006,pick(['edcc82','c69546','a07436','d0ad5e']),3,.008,3)
}
basket(3.36,0,-1.25,.38);pot(2.9,0,1.02,.19,2)
// The ladder leans on the timber edge at the back of the opening above it.
// It climbs in the middle of the workroom, well clear of the front wall.
const climbBack=3*.513
ladder(-3.11,0,2.264-climbBack,3.39,(2.264-1.164)/(U+.06),fall1)
for(let [x,z,h,k] of [[-2.3,2.09,.67,0],[-2.05,2.93,.394,1],[-1.5,2.96,.46,1],[-3.42,-.05,.56,3],[-.79,-1.19,.575,1],[.74,-1.187,.33,1],[3.49,3.53,.67,0],[3.026,3.71,.41,1]])pot(x,0,z,h,k)
group('wash')
pot(-3.38,0,3.71,.58,3)
rod([-3.38,.38,3.71],[-3.38,.493,3.71],.22,'46656a',8,.255,28)
for(let [x,z,w] of [[-.11,-.105,.12],[-.02,-.078,.075],[.077,.127,.104]]){
 rod([-3.38+x-w/2,.495,3.71+z],[-3.38+x+w/2,.495,3.712+z],.003,'9db4a9',8,.001,5)
}
group('base')
basket(-2.93,0,2.06,.323);basket(-.88,0,-.62,.255)
for(let i=0;i<3;i++)block(-3.58,.06+i*.152,1.6,.35,.148,1.4,wood(),.036,2)
group('mat')
rug(.262,0,.62,1.31,1.98,'be8d54','885433')
group('joists')
for(let s of [-1,1])log([s*1.32,2.488-fall1,2.825],[s*1.32,2.488-fall1,-3.73],.139,wood(),2,.136,13)
for(let j=0;j<13;j++){
 let z=2.55-j*.513
 if(z+climbBack>1.1&&z+climbBack<2.51)log([-2.51,2.608-fall1,z],[4.27,2.608-fall1,z],.089,wood())
 else log([-4.27,2.608-fall1,z],[4.27,2.608-fall1,z],.089,wood())
}
group('upper')
for(let [x,z,w,d] of [[.83,-.54,6.76,6.42],[-3.382,(1.09-climbBack-3.75)/2,1.68,4.84-climbBack],[-3.38,2.501-climbBack/2,1.68,.338+climbBack],[-3.94,1.727-climbBack,.558,1.29]]){
 box(x,2.758-fall1,z,w,.164,d,'d5ad7d',1)
}
for(let z of [1.078,2.32])box(-3.08,U+.036,z-climbBack,1.2,.075,.08,wood(),2)
box(-2.56,U+.036,1.68-climbBack,.09,.07,1.32,wood(),2)
for(let s of [-1,1]){
 for(let [a,b] of [[-3.75,-1.88],[-1.09,.484],[1.25,2.677]])wall(s*4,0,a,b,U,2.63-fall2,.443,true)
 for(let z of [-1.49,.868]){
 wall(s*4,0,z-.42,z+.42,U,.932*upper,.442,true)
 wall(s*4,0,z-.42,z+.42,U+1.862*upper,2.63-fall2-1.862*upper,.442,true)
 box(s*4,U+1.863*upper,z,.49,.139,1.119,wood(),2)
 block(s*4,U+.904*upper,z,.506,.078,.944,stone(),.02)
 }
 for(let z of [-2.47,-.29,1.93])log([s*1.32,U,z],[s*1.32,U+2.28-fall2,z],.087,wood(),2,.104)
}
for(let [a,b] of [[-3.82,-2.97],[-2.03,2.03],[2.97,3.82]])wall(0,-3.54,a,b,U,2.63-fall2,.44)
for(let x of [-2.5,2.5]){
 wall(0,-3.54,x-.49,x+.49,U,.98*upper,.44)
 wall(0,-3.54,x-.49,x+.49,U+1.84*upper,2.63-fall2-1.84*upper,.44)
 box(x,U+1.84*upper,-3.54,1.25,.147,.52,wood(),2)
}
rug(0,U,.162,2.23,2.64,'a2432c','452c2b',1)
for(let [x,z,c] of [[2.31,1.25,'536874'],[3.32,-1.51,'a44b34'],[2.052,-1.48,'b98a4e'],[-2.76,1.66,'8b4935']])figure(x,U,z,x<-2?pi/2:0,1,()=>bed(0,0,0,c))
for(let [x,z,h,k] of [[-3.5,-.92,.626,0],[-3.52,-1.42,.39,1],[3.328,1.94,.59,1],[-.68,.19,.438,1],[.29,.37,.165,2],[.61,-.42,.286,1],[-.36,-.43,.217,3],[.07,-.22,.116,2],[1.03,-2.81,.59,0]])pot(x,U+(Math.abs(z)<1?.04:0),z,h,k)
basket(-1.89,U,.735,.301);basket(3.26,U,.562,.318)
// The upper ladder rests on the hatch frame and stops just short of the closed cover.
const climb=5.527-drop-U,hatchBack=1.9
ladder(-3.17,U,-.043-hatchBack,2.58,.98/climb,2.58-climb)
// Warp-weighted loom and hanging fabrics
for(let x of [-.832,.832])rod([x,U,-2.618],[x,U+2.131*upper,-3.08],.056,wood())
for(let y of [.95,2.028])rod([-.976,U+y*upper,-2.683-y*.22],[.994,U+y*upper,-2.683-y*.22],.061,wood())
for(let i=0;i<36;i++){
 let x=-.7+i*.04
 rod([x,U+.242*upper,-2.69],[x,U+2*upper,-3.11],.009,'f0ce89',4,.009,4)
 if(i%3===0)rod([x,U+.193*upper,-2.69],[x,U+.307*upper,-2.69],.053,'9e7451',3,.022)
}
for(let i=0;i<17;i++)box(0,U+(1.148+i*.052)*upper,-2.894-i*.012,1.42,.055*upper,.06,['963925','d4984f','d4984f','f7d393','9d3f29','513433','9d3f29'][i%7],4)
for(let [x,c] of [[-1.752,blue],[1.603,brick]]){
 rod([x-.36,U+1.858*upper,-3.159],[x+.36,U+1.858*upper,-3.159],.049,wood())
 for(let i=0;i<9;i++)block(x-.27+i*.067,U+(.553+rr(0,.097))*upper,-3.15+sin(i*2)*.024,.08,1.295*upper,.082,tint(c,rr(.9,1.11)),.021,4)
}
group('rafters')
for(let s of [-1,1])log([s*1.32,5.077-drop,2.81],[s*1.32,5.077-drop,-3.73],.111,wood())
for(let z of [-3.375,-2.908,-2.421,-1.943])log([z<-2.02&&z>-3.02?-2.48:-4.312,5.225-drop,z],[4.343,5.225-drop,z],.103,wood())
for(let i=0;i<99;i++){
 const x=-4.19+i*.085,y=5.317-drop,end=-1.805+rr(-.08,.08),c=pick(['b0834b','996737','c48d4d'])
 // The reeds stop at the edges of the roof opening.
 for(let [a,b] of x>-3.71&&x<-2.44?[[-3.73,-3.0],[-2.025,end]]:[[-3.73,end]])rod([x,y,a],[x,y,b],.042,c,2,.036,6)
}
const kept=seed
for(let [a,b,c,d] of [[-2.485,4.228,-3.766,-1.804],[-4.228,-3.665,-3.766,-1.804],[-3.665,-2.485,-3.766,-3.0],[-3.665,-2.485,-2.025,-1.804]])box((a+b)/2,5.4085-drop,(c+d)/2,b-a,.133,d-c,plaster,1)
seed=kept
for(let i=0;i<24;i++)rand()
group('shell')
log([-4.312,5.225-drop,2.468],[4.343,5.225-drop,2.468],.103,wood())
for(let [a,b] of [[-3.83,-.646],[.646,3.83]]){
 courses(0,2.53,a,b,0,.62,.36,3)
 wall(0,2.53,a,b,.61,2.21-fall1,.36)
 skirt(a-(a<-1?.38:0),b+(b>1?.38:0),2.7,2.72)
}
box(0,2,2.53,1.714,.177,.46,wood(),2)
wall(0,2.53,-.66,.66,2.075,.745-fall1,.37)
for(let [a,b] of [[-3.84,-2.64],[-1.74,1.74],[2.64,3.84]])wall(0,2.53,a,b,U,2.63-fall2,.373)
for(let x of [-2.19,2.19]){
 wall(0,2.53,x-.47,x+.47,U,.988*upper,.38)
 wall(0,2.53,x-.47,x+.47,U+1.853*upper,2.63-fall2-1.853*upper,.38)
 box(x,U+1.87*upper,2.53,1.33,.152,.453,wood(),2)
}
for(let z=-1.426;z<=2.22;z+=.466)log([-4.312,5.225-drop,z],[4.343,5.225-drop,z],.098,wood())
box(0,5.401-drop,.478,8.46,.149,4.64,plaster,1)
// Right-hand pivot on the courtyard side of the entrance.
const doorX=.548,doorZ=2.716
for(let side of [-1,1]){
 box(.606*side,.958,2.58,.091,1.89,.268,'6a543f',2)
 box(.605*side,1.854,2.644,.115,.094,.155,'69422a',2)
}
box(0,.016,2.54,1.28,.05,.403,'bb936d')
for(let y of [.317,1.565]){
 box(.598,y,doorZ,.102,.14,.04,'55331f',2)
 rod([doorX,y-.093,doorZ],[doorX,y+.093,doorZ],.026,'382b21',3)
}
group('door')
// Planks, pegged rails on each face and a ring pull.
for(let i=0;i<7;i++){
 const x=(i-3)*.155
 box(x,.978,2.646,.152,1.845,.074,['7f6850','90785c','77604a','897156','6f5943','85705a','7b644d'][i],2)
}
for(let side of [-1,1]){
 const z=2.646+side*.057
 for(let y of [.317,1.565]){
  box(0,y,z,1.064,.127,.046,'5b4632',2)
  for(let x of [-.466,-.156,.156,.466]){
   rod([x,y,z+side*.021],[x,y,z+side*.034],.017,'492d1b',2,.013,8)
  }
 }
 const x=-.371
 box(x,1.019,z,.109,.158,.043,'603b23',2)
 rod([x,1.046,z],[x,1.046,z+.065*side],.026,'473123',3)
 const loop=a=>[x+.07*sin(a),.987+.074*cos(a),z+side*(.07-.018*cos(a))]
 for(let i=0;i<16;i++)rod(loop(i*tau/16),loop((i+1)*tau/16),.011,'80562c',3,.011,7)
}
for(let y of [.317,1.565]){
 box(.454,y,doorZ+.017,.199,.049,.018,'493124',3)
 rod([doorX,y-.047,doorZ],[doorX,y+.047,doorZ],.037,'65482a',3)
}
group('hatchFrame')
for(let z of [-1.12,-.136])box(-3.08,5.52-drop,z-hatchBack,1.31,.095,.11,'78634c',2)
for(let x of [-3.68,-2.49])box(x,5.52-drop,-.635-hatchBack,.11,.095,1.034,'78634c',2)
// The cover swings up and away from the top of the ladder.
const hingeY=5.61-drop,hingeZ=-1.12-hatchBack
for(let x of [-3.48,-2.68]){
 rod([x-.14,hingeY,hingeZ],[x+.14,hingeY,hingeZ],.036,'553922',2)
}
group('hatch')
for(let i=0;i<7;i++){
 const x=-3.08+(i-3)*.171
 box(x,hingeY,-.616-hatchBack,.167,.076,1.003,['86705a','958067','7a644e','9c876c'][i%4],2)
}
for(let z of [-.933,-.292]){
 box(-3.08,5.675-drop,z-hatchBack,1.146,.055,.094,'5d4834',2)
 for(let x of [-3.59,-3.25,-2.91,-2.57])rod([x,5.701-drop,z-hatchBack],[x,5.71-drop,z-hatchBack],.014,'472f21',2)
}
for(let x of [-3.48,-2.68]){
 box(x,5.66-drop,-1.036-hatchBack,.07,.024,.167,'503927',2)
 rod([x-.05,hingeY,hingeZ],[x+.05,hingeY,hingeZ],.045,'805533',2)
}
for(let x of [-3.2,-2.96])rod([x,5.69-drop,-.292-hatchBack],[x,5.794-drop,-.292-hatchBack],.022,'563621')
rod([-3.235,5.79-drop,-.292-hatchBack],[-2.925,5.79-drop,-.292-hatchBack],.026,'98623b')
group('shell')
// A waist-high parapet keeps people from falling off the roof (Deuteronomy 22:8).
for(let s of [-1,1]){
 wall(s*4,0,-3.75,2.743,5.45-drop,1.18,.39,true)
 wall(0,s<0?-3.55:2.54,-3.85,3.85,5.45-drop,1.188,.384)
}
// Hill country around the house. The land dips into a valley before the terraced slopes rise.
export const meadow=[-54,2.2,113]
export function terrain(x,z){
 const r=Math.hypot(x,z)
 let swell=smooth(9,34,r)*(noise(x*.06+7,z*.06+3)-.62)*1.7
 let valley=-10*smooth(34,85,r)*(1-smooth(95,170,r))
 let hills=smooth(90,235,r)*(9+42*(noise(x*.0105+30,z*.0105+11)*.72+noise(x*.031,z*.031+5)*.28))
 const level=-.18+swell+valley+hills
 // The shepherds' pasture is a gentle shelf on the far slope, looking back across the valley.
 return mix(meadow[1],level,smooth(15,34,Math.hypot(x-meadow[0],z-meadow[2])))
}

const lane=z=>.2+3.4*sin(Math.max(0,z-5)*.085)+1.1*sin(Math.max(0,z-5)*.21)
function onPath(x,z){
 let front=z>3.6?Math.abs(x-lane(z))-(.5+.012*z):9
 let side=Math.abs(z-6.6-1.4*sin(x*.13))-.4
 return Math.min(front,side)
}
const groves=[]
for(let i=0;i<620&&groves.length<230;i++){
 let a=lattice(i,3,9)*tau,r=40+165*lattice(i,8,2)**.8,x=r*sin(a),z=r*cos(a)
 const near=Math.hypot(x-meadow[0],z-meadow[2]),along=(x*meadow[0]+z*meadow[2])/125.2,off=Math.abs(x*meadow[2]-z*meadow[0])/125.2
 if(near>21&&!(along>0&&along<160&&off<9+along*.05)&&onPath(x,z)>2&&groves.every(([u,v])=>Math.hypot(u-x,v-z)>4.4))groves.push([x,z,1.5+1.5*lattice(i,5,5)])
}
group('ground')
{
 const ring=[],segments=168
 let radius=[3.4]
 while(radius.at(-1)<330)radius.push(radius.at(-1)+Math.max(.32,radius.at(-1)*.052))
 for(let r of radius){
  // Only the groves that this ring passes through can shade it.
  let row=[],close=groves.filter(([u,v])=>Math.abs(Math.hypot(u,v)-r)<6)
  for(let i=0;i<=segments;i++){
   let a=i%segments*tau/segments,x=r*sin(a),z=r*cos(a),y=terrain(x,z),e=.15+r*.012
   let n=unit([terrain(x-e,z)-terrain(x+e,z),2*e,terrain(x,z-e)-terrain(x,z+e)])
   let dry=noise(x*.09+4,z*.09),green=smooth(.30,.66,noise(x*.05+20,z*.05+9)*.7+noise(x*.17,z*.17+6)*.3)*smooth(10,60,r)
   let c=[.655+.10*dry,.545+.075*dry,.375+.05*dry]
   c=c.map((v,j)=>mix(v,[.42,.45,.25][j],green*.85))
   let path=1-smooth(-.25,.55,onPath(x,z)+.5*(noise(x*1.3,z*1.3)-.5))
   c=c.map((v,j)=>mix(v,[.87,.77,.61][j],path*.9*(1-smooth(60,120,r))))
   // Soft shade beneath trees that lie outside the reach of the shadow map.
   for(let [u,v,s] of close){let d=Math.hypot(x-u+.5,z-v+.4)/s;if(d<1.6)c=c.map(k=>k*(1-.42*(1-smooth(.4,1.6,d))))}
   row.push([x,y,z,...n,...c,12+.9*path])
  }
  ring.push(row)
 }
 for(let i=1;i<ring.length;i++)for(let j=1;j<=segments;j++){
  let a=ring[i-1][j-1],b=ring[i][j-1],c=ring[i][j],d=ring[i-1][j]
  for(let p of [a,b,c,a,c,d])corner(p)
 }
}
group('landscape')
{
 // A separate sequence leaves the courtyard stones and furnishings where they were.
 const kept=seed;seed=640311
 const spot=(near,far,bias=1)=>{let a=rr(0,tau),r=near+(far-near)*rand()**bias;return [r*sin(a),r*cos(a),r]}
 for(let i=0;i<330;i++){
  let [x,z,r]=spot(7,75,1.5)
  if(onPath(x,z)<.25||z>0&&z<6&&Math.abs(x)<5.4)continue
  let h=rr(.05,.21)*(1+r*.017)*(i%9===0?2:1)
  block(x,terrain(x,z)-h*.35,z,h*rr(1.5,2.6),h*1.25,h*rr(1.3,2),tint(stone(),rr(.72,.94)),h*.42,0,rr(0,6))
 }
 for(let i=0;i<430;i++){
  let [x,z,r]=spot(6.6,62,1.35)
  if(onPath(x,z)<.35||Math.abs(x)<5.4&&z>-4.6&&z<5.6)continue
  let y=terrain(x,z)-.04,size=rr(.6,1.5),shrub=i%7===0,palette=shrub?['6b7046','59623c','7f8150']:['a48a4d','b99c5d','8c803e','c4a967']
  for(let j=0;j<(shrub?46:22);j++){
   let a=rr(0,tau),h=rr(.12,.42)*size,b=[x+rr(-.16,.16)*size,y,z+rr(-.16,.16)*size]
   if(shrub)b[1]+=rr(0,.24)*size
   let e=add(b,[sin(a)*h*.8,h*rr(.5,1.2),cos(a)*h*.8]),v=mul([cos(a),0,-sin(a)],shrub?.05:.018+.0007*r)
   tri(sub(b,v),add(b,v),e,pick(palette),7)
  }
 }
 for(let [x,z,s] of groves){
  let y=terrain(x,z)-.1,lean=rr(-.25,.25),top=[x+lean,y+s*.75,z+rr(-.2,.2)]
  rod([x,y,z],top,.13*s,'6b5542',2,.08*s,6)
  for(let j=0;j<(x*x+z*z<6400?5:3);j++){
   let a=j*2.4+lean,o=j?add(top,[sin(a)*s*.5,rr(0,.35)*s,cos(a)*s*.5]):add(top,[0,s*.4,0]),k=s*rr(.4,.55)
   rod(top,o,.05*s,'6b5542',2,.02*s,5)
   oval(...o,k*.8,k*.62,k*.8,pick(['4c5733','55603a','49532f']),7,7)
   for(let l=0;l<(x*x+z*z<6400?34:9);l++){
    let u=unit([rr(-1,1),rr(-.7,1),rr(-1,1)]),p=add(o,[u[0]*k*.82,u[1]*k*.66,u[2]*k*.82]),q=add(p,mul(u,k*rr(.15,.34))),w=mul(unit(cross(u,Y)),k*.13)
    tri(sub(p,w),add(p,w),q,pick(['747c46','66713e','8a8f58','59653a','949765']),7)
   }
  }
 }
 seed=kept
}
group('setting')
function twig(p,q,r,depth){
 rod(p,q,r,pick(['70513a','604530','71543b','887058']),2,r*.72,8)
 let dir=unit(sub(q,p))
 if(depth>0)for(let i=0;i<(depth==3?4:3);i++){
 let a=rr(0,tau),v=unit(add(mul(dir,.67),[sin(a),rr(-.37,.81),cos(a)]))
 twig(q,add(q,mul(v,rr(.39,.63)*(.62+depth*.26))),r*.56,depth-1)
 }else for(let i=0;i<45;i++){
 let a=rr(0,tau),f=rr(0,1),u=[cos(a),rr(-.87,1.37),sin(a)],o=add(q,mul(u,f*.32)),v=mul([-sin(a),.2,cos(a)],rr(.023,.052)),e=add(o,mul(u,rr(.101,.194))),k=mul(add(o,e),.5)
 let c=pick(['747c46','556032','a2a362','4b572e','80884a','9b9559','b2af77','67723d'])
 tri(o,sub(k,v),e,c,7);tri(o,e,add(k,v),tint(c,1.12),7)
 }
}
group('olive')
rod([-5.21,-.32,1.79],[-5, .64,1.72],.224,'634734',2,.164)
for(let i=0;i<3;i++)twig([-5,.606,1.72],[-5.18+.435*sin(i*2.1),1.49+i*.232,1.64+.641*cos(i*2.1)],.119,3)
// Keep branches and leaves outside the masonry, including on the wall side.
let tree=slices.olive,edge=-Infinity
for(let i=0;i<tree.length;i+=10)edge=Math.max(edge,tree[i])
for(let i=0;i<tree.length;i+=10)tree[i]=tree[i]>-5.06?-5.06+(tree[i]+5.06)*.70/(edge+5.06):tree[i]
group('setting')
for(let i=0;i<235;i++){
 let side=rand()<.5?-1:1,x=side*rr(4.24,5.73),z=rr(-3.92,4.69)
 if(i%2===0){x=side*rr(1.43,4.65);z=rr(4.39,5.105)}
 let h=rr(.031,.168)*(i%4==0?1:.41)
 block(x,-.305,z,h*2,h*1.31,h*1.51,stone(),h*.37,0,rr(0,6))
}
for(let [x,z] of [[-4.83,3.4],[-5.61,2.822],[-5.11,1.85],[4.53,2.06],[4.77,1.87],[4.71,2.41],[4.76,-1.75],[4.51,-2.23],[3.97,4.56],[3.62,4.63],[-3.31,4.658],[-3.56,4.531],[-4.62,-1.41]]){
 for(let j=0;j<93;j++){
 let a=rr(0,tau),h=rr(.12,.51),b=[x+rr(-.22,.22),-.29,z+rr(-.22,.22)],e=add(b,[sin(a)*h,h*rr(.48,1.22),cos(a)*h]),v=mul([cos(a),0,-sin(a)],.027)
 tri(sub(b,v),add(b,v),e,pick(['a48a4d','8c803e','bba35e','83773d','64642f']),7)
 }
}
// A shallow cut through the neck of the covered cistern at the back of the workroom.
group('cistern')
export const cisternCenter=[-3.17,-.96]
const [cx,cz]=cisternCenter
for(let level=0;level<2;level++)for(let j=0;j<14;j++){
 const a=tau*(j+level*.5)/14
 block(cx+sin(a)*.456,level*.213,cz+cos(a)*.456,.214,.217,.164,stone(),.019,0,a)
}
rod([cx,0,cz],[cx,.088,cz],.393,'213b42',8,.39,44)
for(let j=0;j<11;j++){
 let z=cz+rr(-.24,.24)
 rod([cx-.172,.09,z],[cx+rr(-.12,.228),.09,z+.007],.004,'719a9c',8,.003,4)
}
group('lid')
rod([cx,.433,cz],[cx,.516,cz],.503,'b99871',0,.479,24)
rod([cx,.511,cz],[cx,.552,cz],.478,'ccb18c',0,.444,24)
for(let x of [-.117,.117])rod([cx+x,.531,cz],[cx+x,.629,cz],.028,wood())
rod([cx-.15,.618,cz],[cx+.15,.618,cz],.036,wood())
// Food from the common dish is set out beneath its cover.
group('bread')
pot(-.22,U+.044,.46,.153,2,'bd7b49')
for(let i=0;i<4;i++){
 let a=[-.22+rr(-.012,.012),U+.179+.041*i,.46]
 rod(a,add(a,[0,.043,0]),.157,'d7954a',3,.148,17)
 for(let j=0;j<6;j++){
 let b=add(a,[rr(-.098,.098),.043,rr(-.104,.104)])
 rod(b,add(b,[0,.003,0]),.015,'a56734',3,.016,6)
 }
}
group('dome')
for(let j=0;j<7;j++)rod([-.22,U+.17+j*.032,.46],[-.22,U+.202+j*.032,.46],.242-j*j*.0038,j%2?'bd8953':'d8a56a',3,.242-(j+1)*(j+1)*.0038,20)
rod([-.22,U+.39,.46],[-.22,U+.449,.46],.049,'8c502b',2,.066)
export const lamps=[]
function lamp(x,y,z,h){
 let i=lamps.length
 group('lamp'+i)
 if(h>.04){
 block(x,y,z,.32,.093,.32,'b6926f',.019)
 rod([x,y+.086,z],[x,y+h-.06,z],.088,'98633f',2,.064)
 block(x,y+h-.074,z,.359,.078,.335,'a87b52',.023)
 }
 let b=y+h
 rod([x,b,z],[x,b+.064,z],.101,'a3542b',3,.15,24)
 rod([x,b+.064,z],[x,b+.104,z],.15,'cb7544',3,.098,24)
 rod([x,b+.104,z],[x,b+.108,z],.051,'382419',3,.05,20)
 rod([x,b+.069,z+.054],[x,b+.088,z+.21],.073,'b86a39',3,.042)
 rod([x,b+.092,z+.195],[x,b+.143,z+.211],.014,'2d1b12')
 group('fire'+i)
 const t=[x,b+.185,z+.211];lamps.push(t)
 rod([x,b+.131,z+.211],t,.012,'ffaf27',9,.04)
 rod(t,[x+.013,b+.296,z+.21],.04,'fff4b6',9,.003)
}
lamp(.74,0,-.55,.762)
lamp(-2.42,0,1.34,.524)
lamp(.704,U,.873,.04)
lamp(-1.854,U,-1.71,.71)
lamp(-1.463,.54,4.20,0)
export const movable={door:[0,0,0],hatch:[0,0,0],lid:[1.09,0,0],ovenLid:[.15,.435,-.765],potLid:[.647,.52,-.268],dome:[-.46,0,.394],gate:[0,0,0]}
// Figurines are built in local coordinates, facing +Z. Angles are in radians.
function figure(x,y,z,yaw,s,make){
 const first=out.length
 make()
 for(let i=first;i<out.length;i+=10){
 const u=out[i],v=out[i+2],nx=out[i+3],nz=out[i+5]
 out[i]=x+s*(cos(yaw)*u+sin(yaw)*v);out[i+1]=y+s*out[i+1];out[i+2]=z+s*(-sin(yaw)*u+cos(yaw)*v)
 out[i+3]=nx*cos(yaw)+nz*sin(yaw);out[i+5]=-nx*sin(yaw)+nz*cos(yaw)
 }
}
// Profiles specify height, width, depth, forward offset and side offset.
function loft(rows,c,n=12,fold=0,m=4){
 const rings=rows.map(([y,w,d,z=0,x=0])=>Array.from({length:n},(_,j)=>{
  let a=j*tau/n,r=1+fold*(cos(7*a+y*.85)+.22*sin(4*a))
  return [x+sin(a)*w*r,y,z+cos(a)*d*r]
 }))
 const rgb=code(c),bands=[]
 for(let i=1;i<rings.length;i++)bands.push(rings[i].map((p,j)=>{
  let q=rings[i-1],k=(j+1)%n,l=(j+n-1)%n
  let round=add(sub(rings[i][k],rings[i][l]),sub(q[k],q[l]))
  return unit(cross(round,sub(p,q[j])))
 }))
 // Soften the surface along its length, but keep rims and hems crisp.
 const blend=(a,b)=>b&&dot(a,b)>.35?unit(add(a,b)):a
 bands.forEach((band,i)=>{
  for(let j=0;j<n;j++){
   let k=(j+1)%n,lo=t=>blend(band[t],bands[i-1]?.[t]),hi=t=>blend(band[t],bands[i+1]?.[t])
   for(let [p,e] of [[rings[i][j],lo(j)],[rings[i][k],lo(k)],[rings[i+1][k],hi(k)],[rings[i][j],lo(j)],[rings[i+1][k],hi(k)],[rings[i+1][j],hi(j)]])put(p,e,rgb,m)
  }
 })
}
function oval(x,y,z,w,h,d,c,n=10,m=3){
 let rows=[]
 let rings=n>10?8:n>7?6:4
 for(let j=0;j<=rings;j++){
 let a=pi*(j/rings-.5)
 rows.push([y+h*sin(a),w*cos(a),d*cos(a),z,x])
 }
 loft(rows,c,n,0,m)
}
const skins=['c08056','d49c70','b1734b','bb7e58','d4976b','a06a48']
const bell=(v,c,w)=>Math.exp(-(((v-c)/w)**2)),lerp3=mix3
// A smoothly shaded grid. Its colour may vary from point to point.
function sheet(rows,color,mat=4,closed=false){
 const count=rows[0].length,normals=[]
 // A cloth that is open in front may still close over the crown.
 const met=rows.map(r=>!closed&&Math.hypot(...sub(r[0],r[count-1]))<1e-6)
 let sense=0
 for(let i=0;i<rows.length;i++){
  let row=rows[i],up=rows[Math.min(rows.length-1,i+1)],down=rows[Math.max(0,i-1)]
  let mid=mul(row.reduce(add),1/count)
  normals.push(row.map((p,j)=>{
   let a=closed?row[(j+1)%count]:row[j<count-1?j+1:met[i]?1:j],b=closed?row[(j+count-1)%count]:row[j?j-1:met[i]?count-2:0]
   let n=cross(sub(a,b),sub(up[j],down[j])),l=Math.sqrt(dot(n,n))
   if(l<1e-10){let next=i?down:up;return [0,0,0,...unit(sub(mid,mul(next.reduce(add),1/count)))]}
   n=mul(n,1/l);sense+=dot(n,sub(p,mid));return n
  }))
 }
 const sign=sense<0?-1:1,shade=typeof color==='function'?color:()=>code(color)
 const verts=rows.map((row,i)=>row.map((p,j)=>{
  let n=normals[i][j];n=n.length>3?n.slice(3):mul(n,sign)
  return [...p,...n,...shade(p,i,j),mat]
 }))
 for(let i=1;i<rows.length;i++)for(let j=0;j<count-(closed?0:1);j++){
  let k=(j+1)%count,a=verts[i-1][j],b=verts[i-1][k],c=verts[i][k],d=verts[i][j]
  if(rows.keep&&!rows.keep(i,j,k))continue
  for(let p of [a,b,c,a,c,d])corner(p)
 }
}
// Pass a smooth curve through a list of measurements.
function flow(rows,parts){
 const width=Math.max(...rows.map(r=>r.length)),full=rows.map(r=>Array.from({length:width},(_,i)=>r[i]??0)),list=[]
 for(let i=0;i<full.length-1;i++){
  let a=full[Math.max(0,i-1)],b=full[i],c=full[i+1],d=full[Math.min(full.length-1,i+2)]
  for(let k=0;k<parts;k++){
   let t=k/parts,u=t*t,v=u*t
   list.push(b.map((q,j)=>{
    let m1=(c[j]-a[j])*.38,m2=(d[j]-b[j])*.38
    return (2*v-3*u+1)*q+(v-2*u+t)*m1+(3*u-2*v)*c[j]+(v-u)*m2
   }))
  }
 }
 list.push(full.at(-1));return list
}
// Draped cloth. Each row gives height, width, depth, forward and side offsets, fold depth and front opening.
function cloth(rows,color,{n=40,parts=3,pleats=11,key=0,mat=4,bend}={}){
 const list=flow(rows,parts),open=rows.some(r=>r[6]),shade=[],base=code(color)
 const grid=list.map(([y,w,d,z,x,fold=0,gap=0])=>{
  let tone=[]
  let line=Array.from({length:open?n+1:n},(_,j)=>{
   let a=open?gap+(tau-2*gap)*j/n:j*tau/n,sx=sin(a),cz=cos(a)
   let drift=3.4*(noise(sx*1.7+key,y*2.1,cz*1.7)-.5),s=.5+.5*cos(pleats*a+drift)
   let r=1+fold*(1.5*(s**.7-.58)+1.5*(noise(sx*3.1+key,y*1.3+5,cz*3.1)-.5))
   tone.push(1-Math.min(.34,fold*3.6)*(1-s)+.10*(noise(sx*2+key,y*3,cz*2+3)-.5))
   let p=[x+sx*w*r,y,z+cz*d*r]
   return bend?bend(p):p
  })
  shade.push(tone);return line
 })
 sheet(grid,(p,i,j)=>mul(base,shade[i][j]),mat,!open)
}
// A sleeve or limb that follows a bent path.
function tube(path,color,{n=14,parts=4,fold=0,key=0,mat=4}={}){
 const list=flow(path,parts),base=code(color),shade=[]
 let side
 const grid=list.map(([x,y,z,r],i)=>{
  let a=list[Math.max(0,i-1)],b=list[Math.min(list.length-1,i+1)],dir=unit(sub(b.slice(0,3),a.slice(0,3)))
  let u=side?unit(sub(side,mul(dir,dot(side,dir)))):unit(cross(dir,Math.abs(dir[1])<.9?Y:X)),v=cross(dir,u),tone=[]
  side=u
  let ring=Array.from({length:n},(_,j)=>{
   let q=j*tau/n,crease=noise(cos(q)*1.6+key,i*.62,sin(q)*1.6)-.5
   tone.push(1+fold*2.6*Math.min(0,crease))
   return add([x,y,z],add(mul(u,cos(q)*r*(1+fold*crease)),mul(v,sin(q)*r*(1+fold*crease))))
  })
  shade.push(tone);return ring
 })
 sheet(grid,(p,i,j)=>mul(base,shade[i][j]),mat,true)
}
// One continuous head. The features are gentle swellings and hollows in the same skin.
function headPoint(u,v,k){
 let sv=sin(v),cv=cos(v),cu=cos(u),x=.103*k.wide*cv*sin(u),y=.145*sv,z=cv*cu*(cu>0?.108:.124)
 if(y<0){let t=-y/.145;x*=1-k.jaw*t**1.7;z*=1-.05*t}
 x*=1-.045*bell(y,.028,.03)
 const f=smooth(.01,.06,z),t=Math.max(0,Math.min(1,(.026-y)/.062)),ax=Math.abs(x)
 let d=k.nose*(.0045+.0215*t**1.25)*bell(x,0,.0068+.0062*t)*smooth(-.0465,-.0365,y)*(1-smooth(.02,.045,y))
 d+=.0085*k.nose*bell(ax,.0125,.0062)*bell(y,-.0355,.0085)
 d-=.0135*bell(ax,.037,.0195)*bell(y,.0065,.0145)
 d+=.0060*bell(ax,.034,.027)*bell(y,.0285,.0105)
 d+=.0055*bell(ax,.053,.021)*bell(y,-.026,.022)
 d-=.0045*bell(ax,.033,.010)*bell(y,-.05,.018)
 d+=k.lips*(.0072*bell(y,-.0632,.0056)*bell(x,0,.0195)-.0022*bell(x,0,.004)*bell(y,-.0575,.007))
 d+=k.lips*.0082*bell(y,-.0768,.0062)*bell(x,0,.0165)
 d-=.0062*bell(y,-.0697,.0024)*bell(x,0,.0235)
 d-=.0045*bell(y,-.0895,.007)*bell(x,0,.022)
 d+=.0085*k.chin*bell(y,-.113,.0165)*bell(x,0,.024)
 return [x,y,z+d*f]
}
const across=s=>pi*(.40*s+.60*s**3),upward=t=>pi/2*(.60*t+.40*t**3)
function face(y,z,skin,hair,scarf,male,tilt,child,hero,key=0,look='down'){
 const start=out.length,vary=j=>lattice(j,Math.round(key*977),41)-.5
 const k=child?{wide:1.03,jaw:.20,nose:.62,lips:.9,chin:.55}:male?{wide:1+.06*vary(1),jaw:.27+.07*vary(2),nose:1.03+.28*vary(3),lips:.92,chin:1.1}:{wide:.965+.05*vary(1),jaw:.33+.05*vary(2),nose:.80+.2*vary(3),lips:1.12,chin:.8}
 const cols=hero>1?68:hero?54:34,rows=hero>1?60:hero?48:30,tone=code(skin),lip=lerp3(tone,[.55,.23,.19],male?.42:.55)
 const grid=(n,m,f)=>Array.from({length:m+1},(_,i)=>Array.from({length:n+1},(_,j)=>f(across(j/n*2-1),upward(i/m*2-1))))
 sheet(grid(cols,rows,(u,v)=>headPoint(u,v,k)),([x,y,z])=>{
  if(z<.03)return tone
  let ax=Math.abs(x),c=mul(tone,1-.17*bell(ax,.037,.021)*bell(y,.008,.013)-.10*bell(y,-.0445,.004)*bell(x,0,.014))
  c=lerp3(c,[tone[0]*1.05,tone[1]*.84,tone[2]*.80],.55*bell(ax,.052,.022)*bell(y,-.028,.02)+.35*bell(x,0,.012)*bell(y,-.031,.01))
  let mouth=Math.min(1,bell(x,0,.021)**.6*(bell(y,-.0638,.0052)+bell(y,-.0762,.0062)))
  c=lerp3(c,lip,smooth(.25,.7,mouth))
  return mul(c,1-.5*bell(y,-.0697,.0020)*bell(x,0,.021))
 },14)
 const on=(x,y)=>{let v=Math.asin(y/.145),u=Math.asin(Math.max(-1,Math.min(1,x/(.103*k.wide*cos(v)))));return headPoint(u,v,k)}
 for(let side of [-1,1]){
  // Eyeball, iris and lids.
  const p=on(.037*side,.0065),r=child?.0150:.0142,c=[p[0]*.985,p[1],p[2]-.0065],raise=look==='up'?.0038:look==='down'?-.0045:-.0008
  oval(...c,r,r*.93,r,'e6dccb',hero?16:10,14)
  const at=[c[0]-side*.0012,c[1]+raise],depth=q=>Math.sqrt(Math.max(0,r*r-(q[0]-c[0])**2-(q[1]-c[1])**2))
  oval(at[0],at[1],c[2]+depth(at)-.0006,.0062,.0062,.0017,'4b2f1c',hero?14:8,14)
  oval(at[0],at[1],c[2]+depth(at)+.0006,.0029,.0029,.0010,'140d0a',8,14)
  const lid=(from,to,q,tint)=>{
   let m=hero?16:9,list=[]
   for(let i=0;i<=5;i++)list.push(Array.from({length:m+1},(_,j)=>{
    let a=(j/m*2-1)*1.42,e=mix(from*(1-.45*(j/m*2-1)**2),to,i/5)
    return [c[0]+q*cos(e)*sin(a)*1.13,c[1]+q*sin(e),c[2]+q*cos(e)*cos(a)]
   }))
   sheet(list,()=>mul(tone,tint),14);return list[0]
  }
  const edge=lid(look==='up'?.52:look==='down'?-.20:.30,1.45,r*1.10,.90)
  lid(look==='down'?-.62:-.50,-1.45,r*1.07,.93)
  for(let j=1;j<edge.length;j++)rod(edge[j-1],edge[j],.0011,'2a1a14',14,.0011,4)
  let brow=[.0165,.027,.039,.051,.061].map((x,i)=>{let q=on(x*side,.0265+[.0005,.004,.0058,.0042,-.0005][i]);return [q[0],q[1],q[2]+.0004,[.0030,.0044,.0043,.0033,.0012][i]*(male?1:.5)]})
  tube(brow,hair,{n:6,parts:2,mat:3})
  if(!scarf){
   oval(.1045*side*k.wide,-.012,-.012,.012,.031,.019,skin,14,14)
   oval(.1125*side*k.wide,-.010,-.008,.006,.019,.010,tint(skin,.72),10,14)
  }
 }
 const strand=(u,y)=>.5+.5*sin(u*47+7*noise(u*5+key,y*28,2))
 const fibre=(u,y)=>mul(code(hair),.72+.42*strand(u,y)+.22*(noise(u*9,y*55,key)-.5))
 // A shell of hair rises out of the skin wherever the mask allows it.
 function growth(n,m,range,mask,shape){
  let weights=[],angles=[],list=[]
  for(let i=0;i<=m;i++){
   let w=[],q=[],line=[]
   for(let j=0;j<=n;j++){
    let u=(j/n*2-1)*range[0],v=mix(range[1],range[2],i/m),p=headPoint(u,v,k),g=mask(p,Math.abs(u)),d=unit([p[0]*1.1,p[1]*.7,p[2]])
    w.push(g);q.push(u);line.push(shape(add(p,mul(d,g*(.75+.5*strand(u,p[1]))*shape.depth-.0016)),g,p))
   }
   weights.push(w);angles.push(q);list.push(line)
  }
  list.keep=(i,j,l)=>weights[i][j]+weights[i][l]+weights[i-1][j]+weights[i-1][l]>.35
  sheet(list,(p,i,j)=>fibre(angles[i][j],p[1]),3)
 }
 if(male&&!child){
  const long=.036+.040*(vary(5)+.5),beard=(p,g,o)=>[p[0]*(1+.05*g*smooth(-.05,-.11,o[1])),p[1]-g*long*bell(o[0],0,.066)*smooth(-.082,-.135,o[1]),p[2]+g*.008*bell(o[0],0,.04)]
  beard.depth=.0125
  growth(hero>1?68:hero?54:30,hero>1?36:hero?28:16,[1.72,-1.42,.16],([x,y],u)=>{
   let top=u<.42?-.0475-.012*(u/.42)**2:u<1.05?mix(-.0595,-.034,(u-.42)/.63):mix(-.034,.03,Math.min(1,(u-1.05)/.45))
   let hole=(x/.0225)**2+((y+.0705)/.0088)**2
   return smooth(top+.004,top-.013,y)*smooth(.75,1.45,hole)*(1-smooth(1.45,1.68,u))
  },beard)
 }
 if(!scarf){
  const crop=(p,g,o)=>add(p,mul([o[0]*.09,.008,o[2]*.05],g*noise(o[0]*60+key,o[1]*60,o[2]*60)));crop.depth=child?.012:.0155
  growth(hero>1?72:hero?60:36,hero?30:18,[pi,-.95,pi/2],([x,y],u)=>{
   let line=u<.75?.088-.010*(u/.75)**2:u<1.25?mix(.078,.018,(u-.75)/.5):u<1.6?mix(.018,-.030,(u-1.25)/.35):mix(-.030,-.098,Math.min(1,(u-1.6)/.7))
   return smooth(line-.004,line+.013,y)
  },crop)
 }
 const turn=(p,o=0)=>{let a=tilt,b=p[1]-o,c=p[2];return [p[0],o+b*cos(a)-c*sin(a),b*sin(a)+c*cos(a)]}
 if(tilt)for(let i=start;i<out.length;i+=10){
  let p=turn([out[i],out[i+1],out[i+2]]),n=turn([out[i+3],out[i+4],out[i+5]])
  for(let j=0;j<3;j++){out[i+j]=p[j];out[i+3+j]=n[j]}
 }
 for(let i=start;i<out.length;i+=10){out[i+1]+=y;out[i+2]+=z}
 if(scarf){
  // One length of cloth covers the crown, frames the face and falls over the shoulders.
  const follow=p=>{let q=turn(p),w=smooth(-.30,-.07,p[1]);return add(lerp3(p,q,w),[0,y,z])}
  const veil=[[-.47,.272,.170,-.120,0,.045,1.52],[-.36,.274,.170,-.080,0,.045,1.42],[-.25,.232,.158,-.044,0,.050,1.28],[-.15,.168,.148,-.022,0,.050,1.10],
   [-.07,.139,.146,-.014,0,.045,.99],[.0,.132,.146,-.012,0,.034,.94],[.045,.130,.146,-.010,0,.028,.84],[.074,.128,.143,-.008,0,.022,.58],[.092,.125,.140,-.008,0,.020,0],
   [.116,.114,.129,-.011,0,.024,0],[.141,.090,.104,-.015,0,.026,0],[.157,.054,.064,-.019,0,.016,0],[.163,.001,.001,-.021,0,0,0]]
  cloth(veil,scarf,{n:hero>1?60:hero?46:28,parts:hero>1?3:hero?2:1,pleats:male?9:12,key:key*3,bend:follow})
  // Men tie the cloth with a cord. Women wear a plain turned edge.
  if(male)for(let h of [.091,.101]){
   let ring=Array.from({length:33},(_,i)=>{let a=i*tau/32;return [...follow([sin(a)*(.1255-(h-.091)*.4),h-.007*cos(a),-.009+cos(a)*(.1405-(h-.091)*.4)]),.0062]})
   tube(ring,'4a3324',{n:7,parts:1,mat:3})
  }
 }
}
// A relaxed hand with a palm, four fingers and a thumb. A closed hand wraps an upright staff.
// "back" is the way the back of the hand faces. The thumb follows from it: with the palms down,
// both thumbs point toward the middle of the body.
function hand(H,from,skin,j,grip,hero,back=Y){
 const fine=hero?2:1,sides=hero?7:5
 if(grip){
  // The palm lies along the outer side of the staff. Fingers close around the front, the thumb around the back.
  oval(H[0]+j*.017,H[1]-.002,H[2]-.016,.023,.043,.030,skin,hero?14:9,14)
  for(let i=0;i<4;i++){
   let h=H[1]+.030-.0195*i,arc=[-1.9,-.9,.2,1.3,2.2].map(a=>[H[0]+j*.031*sin(a),h,H[2]+.029*cos(a),.0098])
   tube(arc,skin,{n:sides,parts:fine,mat:14})
  }
  tube([[H[0]+j*.012,H[1]+.024,H[2]-.034,.0135],[H[0]-j*.018,H[1]+.040,H[2]-.027,.0115],[H[0]-j*.031,H[1]+.047,H[2]-.002,.0100],[H[0]-j*.020,H[1]+.049,H[2]+.024,.0070]],skin,{n:8,parts:2,mat:14})
  return
 }
 const d=unit(sub(H,from)),s=unit(cross(d,back)),u=cross(s,d),at=(a,b,c)=>add(add(add(H,mul(d,a)),mul(s,b)),mul(u,c))
 for(let q of [-1,0,1])tube([[...at(-.026,q*.010,0),.021],[...at(.012,q*.0135,.002),.0175],[...at(.044,q*.0145,-.001),.0125]],skin,{n:sides+1,parts:fine,mat:14})
 for(let i=0;i<4;i++){
  let b=(i-1.5)*.0135,l=[.046,.056,.053,.040][i]
  tube([[...at(.038,b,0),.0092],[...at(.038+l*.5,b*1.08,-.004),.0083],[...at(.038+l*.85,b*1.05,-.016),.0074],[...at(.038+l,b,-.027),.0045]],skin,{n:sides,parts:fine,mat:14})
 }
 tube([[...at(-.012,j*.018,-.002),.0135],[...at(.016,j*.038,-.004),.0112],[...at(.036,j*.047,-.008),.0096],[...at(.054,j*.048,-.013),.0062]],skin,{n:7,parts:2,mat:14})
}
// A lamb lying across the shepherd's forearms, with its legs tucked under it.
function cradledLamb(){
 const fleece='fff4d9',faceColor='b48158',hoof='493226'
 oval(.016,.696,.388,.257,.13,.127,fleece,14,4)
 for(let j=0;j<28;j++){
  let u=j/27*2-1,a=j*2.4,r=Math.sqrt(1-u*u)
  oval(.016+.224*u,.698+.105*r*cos(a),.388+.101*r*sin(a),.056,.047,.047,j%3?'f7e8cc':fleece,7,4)
 }
 for(let side of [-1,1]){
  let joint=[side*.209,.578,.45],ankle=[side*.098,.529,.492]
  rod([side*.174,.678,.404],joint,.047,fleece,4,.036)
  rod(joint,ankle,.036,faceColor,3,.022)
  oval(...ankle,.035,.021,.024,hoof,8)
 }
 rod([.215,.736,.394],[.302,.663,.423],.034,fleece,4,.018)
 // Turn the muzzle out toward the visitor.
 figure(-.211,.849,.412,-.65,1,()=>{
  rod([.03,-.18,-.07],[0,-.014,0],.096,fleece,4,.077)
  oval(0,0,0,.098,.101,.107,faceColor,12)
  oval(0,-.048,.087,.062,.059,.075,'c69871',10)
  oval(0,-.044,.152,.037,.024,.019,hoof,8)
  for(let side of [-1,1]){
   oval(side*.069,.009,.074,.016,.018,.015,'261e1b',8)
   oval(side*.071,.014,.086,.004,.005,.004,'fff5dd',6)
   rod([side*.066,.038,0],[side*.171,-.02,-.023],.032,faceColor,3,.014)
  }
  oval(0,.068,-.01,.098,.053,.081,fleece,16,4)
 })
}
// "gaze" tips the head and opens the eyes for people who look up.
function person(x,y,z,yaw,s,pose,robe,shawl,scarf,male,skinIndex,hero=false,staffSide=-1,gaze=null){
 figure(x,y,z,yaw,s,()=>{
 let stand=['stand','staff','shield'].includes(pose),kneel=pose==='mary'||pose==='kneel'||pose==='lamb',child=s<.8,skin=skins[skinIndex],hair=skinIndex===5?'4b392c':'30211c'
 let hips=stand?.91:kneel?.464:.29,belt=hips+.136,shoulder=hips+.501,head=shoulder+.216,lean=pose==='mary'?.123:stand?.011:.086
 let base=stand?.101:.016,key=((x*3.7+z*5.3)%7+7)%7,n=hero>1?52:hero?42:28,parts=hero>1?4:hero?2:1
 if(stand)for(let j of [-1,1]){
 let a=j*.118,b=j*.065
 oval(a,.027,b+.04,.067,.028,.148,'593523',12)
 oval(a,.063,b+.04,.056,.040,.125,skin,14,14)
 rod([a,.054,b],[a,.38,b],.048,skin,14,.059,12)
 for(let p of [.031,.092])rod([a-.055,.088,b+p],[a+.055,.088,b+p],.013,'714328',3)
 }
 const hem=stand?.255:.343,mary=pose==='mary',belly=.13
 if(mary){
 // Carry the curve of the abdomen through the tunic from the raised sash to the lap.
 cloth([[base,.350,.410,.025,0,.075],[.09,.348,.402,.023,0,.07],[.204,.309,.325,.067,0,.05],[.296,.270,.27,.093,0,.035],[.411,.236,.253,.121,0,.022],
  [.536,.240,.284,.148,0,.016],[.644,.233,.266,.144,0,.018],[.752,.204,.21,.111,0,.026],[.802,.198,.174,.092,0,.034],[.875,.216,.160,.085,0,.028],
  [.945,.208,.122,lean,0,.014],[.992,.135,.098,lean,0,.008],[1.015,.066,.066,lean]],robe,{n:64,parts:3,pleats:15,key})
 }else cloth(stand?[[base,hem*1.02,.200,0,0,.105],[base+.13,hem*.97,.194,0,0,.095],[.52,.214,.168,0,0,.070],[.74,.200,.158,0,0,.045],[hips,.192,.150,0,0,.035],[belt,.171,.143,lean*.24,0,.045],[belt+.12,.196,.150,lean*.5,0,.040],[shoulder-.12,.216,.144,lean*.78,0,.028],[shoulder-.02,.206,.112,lean,0,.015],[shoulder+.030,.128,.092,lean,0,.008],[shoulder+.054,.066,.066,lean]]:
  [[base,.352,.414,.025,0,.075],[base+.07,.349,.404,.023,0,.07],[.206,.304,.325,.067,0,.055],[mix(.206,hips+.06,.55),.246,.236,.05,0,.045],[hips+.06,.196,.156,.02,0,.040],[belt+.02,.171,.143,lean*.3,0,.045],[belt+.13,.198,.150,lean*.55,0,.040],[shoulder-.11,.216,.144,lean*.78,0,.028],[shoulder-.02,.206,.112,lean,0,.015],[shoulder+.030,.128,.092,lean,0,.008],[shoulder+.054,.066,.066,lean]],robe,{n,parts,pleats:13,key})
 // Thighs and knees press outward through the cloth of a seated or kneeling figure.
 if(!stand)for(let j of [-1,1])tube([[j*.118,.225,.02,.118],[j*.142,.190,.16,.128],[j*.146,.150,.285,.120],[j*.140,.105,.375,.080],[j*.135,.085,.415,.022]],robe,{n:hero?22:14,parts:3,fold:.13,key:key+j})
 if(mary)cloth([[.780,.207,.196,.102,0,.02],[.799,.210,.188,.097,0,.03],[.818,.207,.179,.095,0,.02]],'754632',{n:48,parts:2,pleats:15,key})
 else cloth([[belt-.034,.186,.160,lean*.2,0,.02],[belt-.004,.190,.162,lean*.25,0,.04],[belt+.030,.184,.155,lean*.29,0,.02]],'6a4530',{n,parts:2,pleats:10,key})
 tube([[0,shoulder-.01,lean-.004,.066],[0,shoulder+.06,lean+.002,.058],[0,shoulder+.12,lean+.012,.056],[0,head-.03,lean+.018,.060]],skin,{n:16,parts:2,mat:14})
 // Mantle over the shoulders and down the back.
 if(mary)cloth([[.040,.345,.115,-.300,0,.075],[.224,.294,.118,-.191,0,.06],[.482,.259,.130,-.106,0,.045],[.736,.236,.130,-.054,0,.035],[shoulder,.245,.116,.030,0,.02],[shoulder+.040,.150,.098,lean-.01,0,.01],[shoulder+.062,.080,.084,lean]],shawl,{n:52,parts:4,pleats:12,key:key+3})
 else cloth([[base+.048,hem*.95,stand?.085:.095,stand?-.140:-.290,0,.10],[mix(base,hips,.5),.236,.082,stand?-.125:-.21,0,.075],[hips,.222,.078,-.116,0,.055],[belt+.18,.232,.090,-.075,0,.040],[shoulder,.240,.100,lean-.040,0,.02],[shoulder+.040,.150,.092,lean-.01,0,.01],[shoulder+.062,.080,.082,lean]],shawl,{n:hero?40:26,parts,pleats:10,key:key+3})
 for(let j of [-1,1]){
 let P=[.190*j,shoulder-.050,lean],E=[.266*j,shoulder-.288,lean+.119],H=[.146*j,belt+.032,lean+.244]
 if(stand){E=[j*.242,shoulder-.30,.036];H=[j*.138,belt-.002,.186]}
 if(mary){E=[.258*j,.777,.344];H=[j*.150,.752,.560]}
 if(pose==='kneel'){E=[.249*j,shoulder-.248,.175];H=[j*.100,.480,.353]}
 if(pose==='lamb'){E=[j*.269,.631,.251];H=[j*.128,.58,.452]}
 const grip=pose==='staff'&&j===staffSide
 if(grip){E=[j*.315,shoulder-.235,.126];H=[j*.351,shoulder-.091,.368]}
 // One arm lifted against the brightness.
 if(pose==='shield'&&j===staffSide){E=[j*.335,shoulder-.050,.205];H=[j*.150,shoulder+.325,.270]}
 // Palms rest downward on the lap, turn in toward the body when standing, and turn up under the lamb.
 let back=stand?[j*.85,.45,.25]:pose==='lamb'?[0,-1,0]:Y
 if(pose==='shield'&&j===staffSide)back=[0,.2,-1]
 let cuff=lerp3(E,H,.50),drop=[0,-.022,0]
 const wrist=grip?add(H,[j*.017,-.014,-.036]):H
 oval(P[0]*.93,P[1]+.004,P[2],.090,.082,.096,robe,hero?18:12,4)
 tube([[...lerp3(P,E,.02),.086],[...lerp3(P,E,.35),.084],[...lerp3(P,E,.75),.077],[...E,.076],[...add(lerp3(E,cuff,.55),mul(drop,.6)),.078],[...add(cuff,drop),.082]],robe,{n:hero?22:13,parts:hero?4:3,fold:.26,key:key+j*2})
 tube([[...add(cuff,mul(drop,1.02)),.081],[...add(lerp3(E,cuff,.7),drop),.060],[...lerp3(E,cuff,.5),.02]],tint(robe,.42),{n:hero?22:13,parts:1})
 tube([[...lerp3(E,cuff,.7),.040],[...lerp3(cuff,wrist,.45),.033],[...lerp3(cuff,wrist,.88),.0245],[...wrist,.022]],skin,{n:hero?14:10,parts:2,mat:14})
 hand(H,cuff,skin,j,grip,hero,back)
 let b=shoulder
 if(mary){
  // The blue mantle falls to either side of her lap.
  cloth([[.206,.043,.027,.236,j*.269,.12],[.356,.047,.029,.201,j*.221,.12],
        [.535,.048,.033,.241,j*.23,.10],[.656,.048,.034,.235,j*.216,.10],
        [.756,.048,.037,.217,j*.175,.10],[.876,.059,.04,.213,j*.148,.08],
        [.94,.076,.048,lean+.074,j*.162,.05],[b+.030,.091,.070,lean,j*.140,.03],
        [b+.052,.037,.029,lean,j*.105]],shawl,{n:18,parts:3,pleats:4,key:key+j})
 }else cloth([[hips-.129,.051,.024,.146,j*.167,.12],[belt,.056,.026,lean*.25+.160,j*.121,.12],[b-.187,.060,.032,lean*.75+.135,j*.121,.10],[b-.032,.076,.048,lean+.070,j*.158,.06],[b+.030,.091,.070,lean,j*.140,.03],[b+.052,.037,.029,lean,j*.105]],shawl,{n:hero?18:12,parts,pleats:4,key:key+j})
 }
 if(pose==='lamb')cradledLamb()
 if(pose==='staff'){
 let p=[staffSide*.352,0,.37],q=[staffSide*.352,1.697,.37]
 rod(p,q,.017,'69412b',2,.016,10)
 for(let i=1;i<=9;i++){
 let a=i*pi/8,b=[staffSide*(.448-.096*cos(a)),1.697+.105*sin(a),.37]
 rod(q,b,.016,'69412b',2,.016,9);q=b
 }
 }
 face(head,lean+.039,skin,hair,scarf,male,gaze??(mary?.30:hero?.22:pose==='staff'?.2:.08),child,hero,key,gaze!==null?'up':hero?'down':'level')
 })
}
group('family')
// Joseph, Mary and the child along the western edge of the trough.
person(-.205,.035,-.327,.767,1.025,'kneel','c99151','754531','dcc6a0',true,2,2)
person(.438,.042,.415,1.227,.952,'mary','a94d3e','315670','e9ce9d',false,1,2)
figure(1.316,.704,bays[0]+.018,0,1,()=>{
 // Linen bands wind around the child on a folded cloth.
 cloth([[-.085,.150,.300,.02,0,.05],[-.055,.180,.340,.02,0,.06],[-.030,.166,.322,.02,0,.05],[-.022,.09,.24,.02,0,.03],[-.020,.004,.01,.02]],'d2b78c',{n:48,pleats:14,key:2})
 const wrap=[]
 for(let i=0;i<=74;i++){
  let t=i/74,z=mix(-.118,.318,t),r=(.050+.056*sin(pi*Math.min(1,t*1.25+.13))**.8)*(t>.86?Math.sqrt(Math.max(0,1-((t-.86)/.14)**2)):1)*(t<.08?.72+3.5*t:1)
  wrap.push(Array.from({length:40},(_,j)=>{
   let a=j*tau/40,band=((t*8.4+a/tau)%1+1)%1,edge=.0065*(1-band)+.0015*sin(a*5+t*31)
   return [cos(a)*(r+edge)*1.08,.045+sin(a)*(r+edge)*.90,z]
  }))
 }
 sheet(wrap,([x,y,z],i,j)=>mul(code('f4e6c8'),.80+.20*(1-((i/74*8.4+j/40)%1))),4,true)
 // Seat the small head in a hood of cloth, face upward and turned a little toward the room.
 const first=out.length
 face(0,0,'cf8f62','4a2c22',null,false,0,true,2,3)
 const hood=[[-.150,.088,.098,-.022,0,.03,1.25],[-.08,.116,.128,-.018,0,.03,1.12],[0,.124,.139,-.012,0,.02,1.0],[.060,.122,.137,-.010,0,.015,.82],[.092,.116,.130,-.010,0,.012,0],[.135,.089,.101,-.012,0,.01,0],[.162,.001,.001,-.013,0,0,0]]
 cloth(hood,'f7ead0',{n:44,parts:3,pleats:9,key:1})
 const roll=-.30,k=.60
 for(let i=first;i<out.length;i+=10)for(let o of [0,3]){
  let [x,y,z]=[out[i+o],out[i+o+1],out[i+o+2]],p=[x,z*.985+y*.17,-y*.985+z*.17]
  p=[p[0]*cos(roll)+p[1]*sin(roll),-p[0]*sin(roll)+p[1]*cos(roll),p[2]]
  if(!o)p=add(mul(p,k),[-.004,.082,-.172])
  for(let j=0;j<3;j++)out[i+o+j]=p[j]
 }
})
group('shepherds')
person(-.53,.003,1.42,1.964,1.028,'lamb','a88557','654432',null,true,3,true)
person(-.98,.002,1.98,2.09,.998,'staff','8e7656','514538','bc9b70',true,5,true)
// Two more stand on either side of the way in, clear of the doorway.
person(.94,.002,1.96,2.85,.921,'staff','88533c','493932','d8bf91',true,1,true,1)
// The two at the back hold their crooks on opposite sides of the aisle.
person(-.27,.002,-1.38,.54,1.016,'staff','637879','543d2d','c39760',true,4,true)
person(.40,.002,-1.05,.362,.927,'staff','b48a5d','674033',null,true,2,true,1)
const herds={flock:[],fold:[]}
let keeping='flock'
group('flock')
// A resting animal tucks its legs beneath it.
function livestock(x,z,angle,s,goat,wool,mask,{y=.015,dip=0,lift=0,rest=false}={}){
 const first=out.length,part=[]
 const mark=name=>part.push([out.length,name])
 const ground=y-(rest?.27*s:0)
 figure(x,ground,z,angle,s,()=>{
 if(rest)for(let j of [-1,1]){
  rod([j*.13,.36,.25],[j*.15,.30,.46],.052,wool,4,.036,9);rod([j*.15,.30,.46],[j*.11,.30,.27],.033,mask,3,.026,9)
  rod([j*.20,.38,-.26],[j*.25,.31,-.02],.075,wool,4,.040,10);rod([j*.25,.31,-.02],[j*.24,.30,-.24],.032,mask,3,.025,9)
 }else for(let j of [-1,1])for(let k of [-1,1]){
 let toe=[j*.148,.055,k*.249+.024],joint=[j*.146,.253,k*.263-.047]
 rod([toe[0],0,toe[2]],toe,.042,'413126',3,.036,7)
 rod(toe,joint,.028,mask,3,.039,7)
 rod(joint,[j*.136,.52,k*.26],.045,wool,4,.086,8)
 }
 oval(0,.497,0,.226,.236,.448,wool,14,4)
 if(!goat)for(let j=0;j<42;j++){
 let a=tau*j*.618,r=1-j/21,b=Math.sqrt(1-r*r)
 oval(.194*b*cos(a),.501+.19*b*sin(a),.351*r,.074,.075,.098,tint(wool,rr(.928,1.066)),7,4)
 }
 mark('head')
 rod([0,.451,.246],[0,.766,.424],.142,wool,4,.102)
 oval(0,.773,.463,.126,.148,.151,mask,12)
 oval(0,.707,.578,.096,.096,.114,mask,10)
 oval(0,.692,.667,.071,.048,.039,'4a352c',8)
 mark('jaw')
 oval(0,.641,.604,.061,.041,.079,mask,8)
 mark('head')
 for(let j of [-1,1]){
 oval(j*.093,.787,.547,.024,.021,.021,'271e19',7)
 oval(j*.103,.792,.561,.007,.006,.007,'f5dfb7',6)
 mark(j<0?'left':'right')
 rod([j*.073,.838,.449],[j*.228,goat?.855:.783,.423],.042,mask,3,.017)
 mark('head')
 if(goat){
 let pre=[j*.065,.874,.454]
 for(let i=1;i<=6;i++){
 let t=i/6,q=[j*(.063+.068*t),.872+.205*sin(t*1.77),.457-.192*t*t]
 rod(pre,q,.042*(1-(i-1)/6),'a48b6c',3,.042*(1-t)+.003,7);pre=q
 }
 }
 }
 if(!goat)oval(0,.873,.46,.125,.065,.102,wool,18,4)
 else rod([0,.65,.576],[0,.512,.549],.059,mask,4,.008)
 mark('tail')
 rod([0,.58,-.31],[0,goat?.709:.426,-.5],.061,wool,4,.018)
 })
 herds[keeping].push({x,z,y:ground,angle,s,goat,first,end:out.length,part,dip,lift,rest})
}
// The ewe at the manger stands clear of the stone and looks over the rim.
livestock(2.365,.598,-1.41,.97,false,'eadabb','79563b',{dip:.10,lift:.20})
livestock(3.215,.30,-.19,.804,true,'976849','4d3529',{dip:1.12})
livestock(2.36,-.30,-.785,.716,false,'f8ecd4','ae906c',{dip:.62})
livestock(2.55,-1.02,-.762,.89,true,'d8ba8e','6b4933',{dip:.78})
group('lodgers')
// Household and visitors, with younger children at a smaller scale.
let visitors=[
 [-3.27,1.62,2.0,.97,'sit','b67f51','693c2a','d5aa7b',true,2],
 [-2.42,1.66,1.95,.72,'sit','678282','c6ac76',null,false,1],
 [-2.119,-.66,1.48,.97,'stand','92543c','b78149','e4c290',false,0],
 [-1.895,.074,1.26,.66,'sit','d0a468','95563b',null,true,4],
 [-.847,-1.657,.34,.955,'kneel','748173','634b33','ceb087',false,3],
 [.079,-1.759,.1,.95,'sit','b88750','75472c',null,true,5],
 [.888,-1.573,-.657,.72,'sit','ad6042','814934','ecd6a3',false,4],
 [2.134,-1.812,-.36,.976,'sit','996047','49372c','b3976b',true,2],
 [3.207,-1.778,-.756,.9,'kneel','5f7472','82412f','eee1bd',false,0],
 [2.148,-.806,-1.667,.65,'sit','bd8150','e1c388',null,true,3],
 [3.181,-.564,-1.139,.71,'sit','c2966c','955e39','d7aa68',false,2],
 [2.489,.637,-1.981,.968,'sit','996c3f','595238','d9c7a1',true,1],
 [2.031,1.534,-2.171,.899,'sit','657974','92482c','c3996a',false,5],
 [-.431,1.87,2.898,.938,'kneel','836440','6c3828','dfb575',true,0]
]
for(let [x,z,a,s,pose,...clothes] of visitors){
 const onMat=(x>1.55&&z<-.48)||(x>1.7&&x<2.94&&z>.22)||(x< -2.2&&z>1.2)
 person(x,U+(onMat?.127:.012),z,a,s,pose,...clothes)
}

// The workroom oven remains in place when the central bay is cleared for bedding.
const ovenCenter=[-2.05,0,.6],potCenter=[-.432,0,.46]
function vessel(rows,col,mat=3){
 loft(rows.map(([y,r])=>[y,r,r]),col,32,0,mat)
}
function coals(r,y){
 rod([0,y-.03,0],[0,y,0],r,'442a22',0,r,26)
 for(let i=0;i<25;i++){
  const a=i*2.4,d=r*Math.sqrt((i+.5)/26)
  oval(d*cos(a),y+.009,d*sin(a),.047,.025,.04,i%3?'763926':'362625',7)
  if(i%3)oval(d*cos(a)+.005,y+.029,d*sin(a),.024,.007,.017,i%2?'ff9634':'e95016',6,10)
 }
}
function clayCover(r,y){
 vessel([[y,.001],[y,r],[y+.036,r],[y+.065,r*.72],[y+.076,.001]],'b85934')
 vessel([[y+.021,r+.003],[y+.029,r+.003]],'f7aa63')
 rod([0,y+.07,0],[0,y+.114,0],.042,'90412a',3,.033,14)
 oval(0,y+.12,0,.069,.026,.069,'c16c42',14)
}
group('oven')
figure(...ovenCenter,0,1,()=>{
 vessel([[0,.464],[.144,.457],[.26,.413],[.362,.341],[.41,.286],[.433,.286],[.435,.246]],'bd6542')
 vessel([[.435,.246],[.384,.235],[.326,.296],[.185,.335],[.09,.348]],'763a2a')
 for(let y of [.028,.055,.372,.401]){
  let r=y<.06?.468:y<.39?.337:.301
  vessel([[y,r],[y+.009,r-.003]],'e99b68')
 }
 coals(.313,.19)
 for(let j=0;j<17;j++){
  let a=j*tau/17
  oval(.235*cos(a),.216,.235*sin(a),.046,.035,.05,j%2?'67433a':'9c6748',7)
 }
 oval(.007,.258,.007,.204,.027,.183,'e7a553',20)
 for(let j=0;j<32;j++){
  let a=j*2.4,d=Math.sqrt(j/32)
  oval(d*cos(a)*.182,.259+.026*Math.sqrt(1-.74*d*d),d*sin(a)*.156,.009+j%4*.004,.004,.009,j%3?'a65327':'ffe0a0',6)
 }
})
group('ovenLid')
figure(...ovenCenter,0,1,()=>clayCover(.303,.435))
group('hearth')
figure(...potCenter,0,1,()=>{
 coals(.296,.048)
 for(let j=0;j<11;j++){
  let a=j*tau/11
  oval(.336*cos(a),.07,.336*sin(a),.099,.085+.014*cos(j*2),.099,j%2?'98745b':'b39373',8,0)
 }
 for(let j=0;j<3;j++){
  let a=j*tau/3
  oval(.163*cos(a),.124,.163*sin(a),.081,.093,.071,'604537',8,0)
 }
 vessel([[.159,.001],[.163,.13],[.236,.217],[.352,.249],[.438,.221],[.48,.19],[.509,.209],[.52,.205],[.52,.177],[.46,.169],[.352,.22],[.212,.122],[.21,.001]],'934125')
 for(let j of [-1,1]){
  let prev=[j*.18,.452,0]
  for(let k=1;k<=10;k++){
   let a=k*pi/10,p=[j*(.228+.081*sin(a)),.397+.062*cos(a),0]
   rod(prev,p,.023,'ae5733',3,.024,8);prev=p
  }
 }
 for(let y of [.282,.322,.483])vessel([[y,y>.45?.204:.25],[y+.009,y>.45?.205:.251]],'d88953')
 rod([0,.406,0],[0,.425,0],.203,'914123',11,.197,24)
 for(let i=0;i<35;i++){
  let a=2.4*i,d=.163*Math.sqrt(i/35)
  oval(d*cos(a),.424,d*sin(a),.019,.012,.015,['c48739','cd6732','e2b361','6e6b36'][i%4],6)
 }
})
group('potLid')
figure(...potCenter,0,1,()=>clayCover(.223,.52))
group('mill')
// A concave saddle quern with a handstone and scattered grain.
figure(.48,0,1.19,-.34,1,()=>{
 // Join continuous cross sections to form a single worn stone.
 let prev
 for(let j=-12;j<=12;j++){
  let z=j*.032,r=.219-.32*z*z-.021*Math.max(0,Math.abs(j)-10)
  let h=.128+.59*z*z
  let cur=[[-r+.026,0],[-r,.024],[-r,h-.015],[-r+.018,h+.009],[0,h],[r-.018,h+.009],[r,h-.015],[r,.024],[r-.026,0]].map(([x,y])=>[x,y,z])
  if(prev)for(let i=0;i<cur.length;i++){
   let k=(i+1)%cur.length
   quad(prev[i],cur[i],cur[k],prev[k],'b8a48c',0)
  }
  if(Math.abs(j)===12)for(let i=1;i<cur.length-1;i++)tri(cur[0],cur[i],cur[i+1],'a5937d',0,[0,0,Math.sign(j)])
  prev=cur
 }
 oval(.01,.204,-.096,.228,.068,.074,'79685b',12,0)
 for(let j=0;j<43;j++){
  let a=j*2.4,r=.138*Math.sqrt(j/43),z=.131+r*sin(a)
  oval(.01+r*cos(a),.137+.59*z*z,z,.009,.005,.015,j%2?'d0a15c':'f3d299',6)
 }
})
figure(-.43,0,1.68,.42,1,()=>{
 for(let j=0;j<3;j++){
  let a=j*tau/3
  rod([.173*sin(a),0,.173*cos(a)],[.121*sin(a),.168,.121*cos(a)],.046,'96816a',0,.061,9)
 }
 vessel([[.115,.001],[.12,.142],[.191,.197],[.33,.219],[.335,.179],[.206,.126],[.188,.001]],'bca285',0)
 rod([0,.19,0],[.205,.536,.092],.046,'79634e',0,.035,10)
})
group('baker')
person(-1.93,.002,1.56,-2.74,.913,'stand','98603d','65766c','eed4a5',false,3)
group('attendant')
person(-.70,.005,.40,1.502,.936,'kneel','57706b','a67849','ede0c5',false,1)

// The pasture at night. Every group stands on the same shelf of ground.
const [mx,my,mz]=meadow
const hump=(x,z)=>.42*(noise(x*.21+3,z*.21)-.42)*smooth(3.2,8,Math.hypot(x,z))
const pasture=(x,z)=>my+hump(x,z)
export const embers=[mx,my+.34,mz]
// Toward the town, and to its right as seen from the pasture.
const ahead=unit([-mx,0,-mz]),aside=cross(ahead,Y),place=(f,s)=>[ahead[0]*f+aside[0]*s,ahead[2]*f+aside[2]*s]
export const angelAt=(()=>{let [x,z]=place(6.4,3.9);return [mx+x,my+1.15,mz+z]})()
const facing=(x,z)=>Math.atan2(angelAt[0]-mx-x,angelAt[2]-mz-z)
// Where each figure of light stands, for the glow around it.
export const spirits={angel:[],host:[]}
const walkers=[],standing={}
let sown=false
// The pasture is modelled the first time it is needed, so the house opens without waiting for it.
export function openField(){
if(sown)return
sown=true
group('pasture')
{
 const kept=seed;seed=90417
 const rows=[]
 for(let i=0;i<=46;i++){
  let r=.05+17*(i/46)**1.35
  rows.push(Array.from({length:84},(_,j)=>{
   let a=j*tau/84,x=r*sin(a),z=r*cos(a)
   return [mx+x,pasture(x,z)*1+.05-.55*smooth(12.5,17,r),mz+z]
  }))
 }
 sheet(rows,([x,y,z])=>{
  let u=x-mx,v=z-mz,d=Math.hypot(u,v),g=noise(u*.5+8,v*.5),c=lerp3([.50,.45,.29],[.40,.43,.24],g)
  return lerp3([.36,.29,.21],c,smooth(.7,2.6,d+1.2*(noise(u*1.7,v*1.7)-.5)))
 },12,true)
 for(let i=0;i<1150;i++){
  let a=rr(0,tau),r=1.7+13*Math.sqrt(rand()),x=r*sin(a),z=r*cos(a),y=pasture(x,z)+.03,size=rr(.45,1.15)
  for(let j=0;j<11;j++){
   let q=rr(0,tau),h=rr(.08,.27)*size,b=[mx+x+rr(-.09,.09),y,mz+z+rr(-.09,.09)],e=add(b,[sin(q)*h*.55,h,cos(q)*h*.55]),w=mul([cos(q),0,-sin(q)],.011)
   tri(sub(b,w),add(b,w),e,pick(['8f8a4d','7a7c42','a39a5c','6b7040','99854a']),7,unit([sin(q)*.4,1,cos(q)*.4]))
  }
 }
 for(let i=0;i<64;i++){
  let a=rr(0,tau),r=rr(3.2,13),x=r*sin(a),z=r*cos(a),h=rr(.05,.20)
  block(mx+x,pasture(x,z)-h*.25,mz+z,h*2.2,h*1.3,h*1.8,tint(stone(),.85),h*.4,0,rr(0,6))
 }
 seed=kept
}
group('camp')
for(let i=0;i<11;i++){let a=i*tau/11,k=.10+.03*lattice(i,2,8);oval(mx+.40*sin(a),my+.09,mz+.40*cos(a),k,k*.72,k*.9,tint('8f8272',.75+.4*lattice(i,1,1)),10,0)}
for(let i=0;i<6;i++){let a=i*tau/6+.3;rod([mx+.31*sin(a),my+.07,mz+.31*cos(a)],[mx-.06*sin(a),my+.27,mz-.06*cos(a)],.035,i%2?'3a2a20':'584030',2,.028,8)}
oval(mx,my+.07,mz,.27,.05,.27,'2a1d18',12,0)
group('campfire')
for(let i=0;i<7;i++){
 let a=i*2.4,r=i?.09:0,h=i?rr(.18,.31):.44,p=[mx+r*sin(a),my+.12,mz+r*cos(a)]
 rod(p,add(p,[0,h*.42,0]),.028,'ffae38',9,i?.050:.066,9)
 rod(add(p,[0,h*.42,0]),add(p,[rr(-.03,.03),h,rr(-.03,.03)]),i?.050:.066,'ffdf82',9,.002,9)
}
function watcher(f,s,...rest){
 let [x,z]=place(f,s),[turn,size,pose,...clothes]=rest
 person(mx+x,pasture(x,z)+.055,mz+z,facing(x,z)+turn,size,pose,...clothes)
}
group('watchers')
// The same five shepherds, dressed as they are when they reach the house.
watcher(-.35,-1.75,.05,.998,'staff','8e7656','514538','bc9b70',true,5,true,-1,-.40)
watcher(-1.55,-.55,-.05,1.028,'lamb','a88557','654432',null,true,3,true,-1,-.44)
watcher(.55,1.75,.10,.921,'shield','88533c','493932','d8bf91',true,1,true,1,-.36)
watcher(-1.05,1.15,0,1.016,'kneel','637879','543d2d','c39760',true,4,true,-1,-.46)
watcher(1.25,-1.55,.08,.927,'staff','b48a5d','674033',null,true,2,true,1,-.40)
group('departing')
for(let [f,s,turn,size,...rest] of [[2.6,-.15,.03,.998,'staff','8e7656','514538','bc9b70',true,5,true,-1,.02],[1.5,1.0,-.05,.921,'staff','88533c','493932','d8bf91',true,1,true,1,.02],[1.0,-1.15,.05,1.016,'staff','637879','543d2d','c39760',true,4,true,-1,.02],[-.1,.15,0,.927,'staff','b48a5d','674033',null,true,2,true,1,.02],[-.8,-1.7,.04,1.0,'stand','a88557','654432',null,true,3,true,-1,.02]]){
 let [x,z]=place(f,s),first=out.length
 person(mx+x,pasture(x,z)+.055,mz+z,Math.atan2(ahead[0],ahead[2])+turn,size,...rest)
 walkers.push({x,z,first,end:out.length})
}
group('fold');keeping='fold'
for(let [f,s,turn,size,rest,wool,mask,dip] of [[-3.1,-2.2,.7,.92,true,'e6d6b8','79563b'],[-3.9,-.7,1.5,.88,true,'f0e2c6','8b6848'],[-3.5,1.7,-.6,.95,false,'e2d0ae','6f4f38',1.0],[-2.2,3.1,-1.2,.86,true,'f3e8d2','9a7a58'],[-.7,4.2,-1.9,.93,true,'e8d9bb','79563b'],[1.1,4.6,2.6,.80,false,'f4ead6','ae906c',.9],[2.9,-3.6,1.1,.90,true,'eadcc0','80603f'],[1.5,-4.4,.4,.97,true,'ddcba8','6b4c36'],[-.6,-4.3,.9,.84,false,'efe2c8','8b6848',1.05],[-1.9,-4.6,-.5,.62,true,'fbf3e2','b89a76'],[4.6,-1.6,.2,.94,true,'e9dabb','79563b'],[5.4,-4.3,-.8,.90,false,'e4d4b4','6f4f38',1.0],[-5.4,2.9,.3,.91,true,'eee0c4','80603f'],[-5.7,-2.5,1.9,.89,true,'e6d7b9','8b6848'],[3.6,5.6,-2.4,.92,true,'f0e4cc','9a7a58'],[-1.5,4.9,.8,.60,true,'fcf5e6','b89a76']]){
 let [x,z]=place(f,s)
 livestock(mx+x,mz+z,turn+facing(x,z),size,false,wool,mask,{y:pasture(x,z)+.055,dip:dip||0,rest})
}
// Figures of light have only a human outline: no face, no wings and no detail.
function radiant(name,x,y,z,yaw,s,arms){
 spirits[name].push([x,y,z,s])
 const first=out.length
 figure(x,y,z,yaw,s,()=>{
  const glow='ffffff',m=16
  cloth([[0,.13,.09,-.02,0,.10],[.20,.225,.165,-.01,0,.09],[.55,.215,.160,0,0,.06],[.92,.182,.135,0,0,.035],[1.10,.160,.122,0,0,.02],[1.28,.198,.128,0,0,.01],[1.40,.198,.108,0],[1.465,.110,.080,0],[1.51,.054,.054,0],[1.56,.050,.052,0]],glow,{n:36,parts:4,pleats:9,key:x,mat:m})
  oval(0,1.675,.005,.092,.128,.106,glow,22,m)
  for(let j of [-1,1]){
   let P=[j*.165,1.375,0],E=arms?[j*.36,1.33,.10]:[j*.285,1.13,.05],H=arms?[j*.50,1.56,.20]:[j*.36,.97,.24]
   tube([[...P,.078],[...lerp3(P,E,.5),.072],[...E,.070],[...lerp3(E,H,.5),.066],[...H,.038],[...lerp3(E,H,1.28),.008]],glow,{n:16,parts:4,mat:m})
  }
 })
 // The fraction holds the height, so the light can melt away below the knees.
 for(let i=first;i<out.length;i+=10)out[i+9]=16+Math.max(0,Math.min(.99,(out[i+1]-y)/(1.85*s)))
}
group('angel')
radiant('angel',...angelAt,Math.atan2(mx-angelAt[0],mz-angelAt[2]),1.12,false)
group('host')
for(let [f,s,h,size,arms] of [[9.5,-3.4,1.6,1.05,1],[10.4,-.8,2.7,1.05,0],[10.2,5.9,2.5,1.05,1],[8.8,8.2,1.5,1.05,0],[14,-6.6,3.0,1.1,0],[14.5,-3.1,4.6,1.1,1],[15,1.1,5.5,1.1,0],[15,5.0,5.2,1.1,1],[14.2,9.6,4.0,1.1,0],[19,-1.4,7.7,1.15,0],[19.5,3.6,8.2,1.15,1],[19,8.0,7.3,1.15,0]]){
 let [x,z]=place(f,s);radiant('host',mx+x,my+h,mz+z,facing(x,z)+pi,size,arms)
}

for(let k of ['pasture','camp','campfire','watchers','departing','fold','angel','host'])slices[k]=new Float32Array(slices[k])
resting.fold=slices.fold.slice();standing.departing=slices.departing.slice()
}

for(let [k,v] of Object.entries(slices))slices[k]=new Float32Array(v)
const original=Object.fromEntries(Object.keys(movable).map(k=>[k,slices[k].slice()]))
export function shiftPart(key,t){
 const a=original[key],b=slices[key],angle=Math.max(0,Math.min(1,(t-.144)/.712))*1.477
 for(let i=0;i<a.length;i+=10){
 if(key==='door'){
 const c=cos(t*2.09),s=sin(t*2.09),x=a[i]-doorX,z=a[i+2]-doorZ
 b[i]=doorX+x*c+z*s;b[i+2]=doorZ-x*s+z*c
 b[i+3]=a[i+3]*c+a[i+5]*s;b[i+5]=-a[i+3]*s+a[i+5]*c
 }else if(key==='hatch'){
 // Opened, the cover leans back without reaching the wall behind it.
 const c=cos(t*1.66),s=sin(t*1.66),y=a[i+1]-hingeY,z=a[i+2]-hingeZ
 b[i+1]=hingeY+c*y+s*z;b[i+2]=hingeZ-s*y+c*z
 b[i+4]=c*a[i+4]+s*a[i+5];b[i+5]=c*a[i+5]-s*a[i+4]
 }else if(key==='gate'){
 b[i+1]=a[i+1]+Math.min(1,Math.sin(t*pi)*2.45)*Math.min(1.14,1.57-fall1)
 let x=a[i]-3.693,z=a[i+2]-gateZ+.014
 b[i]=3.693+x*cos(angle)-z*sin(angle);b[i+2]=gateZ-.014+x*sin(angle)+z*cos(angle)
 b[i+3]=a[i+3]*cos(angle)-a[i+5]*sin(angle);b[i+5]=a[i+3]*sin(angle)+a[i+5]*cos(angle)
 }else if(key==='ovenLid'||key==='potLid'){
 const [dx,height,dz]=movable[key],travel=Math.min(1,t/.68),drop=Math.max(0,(t-.68)/.32)
 const slide=travel*travel*(3-2*travel)
 b[i]=a[i]+dx*slide;b[i+2]=a[i+2]+dz*slide
 b[i+1]=a[i+1]+.219*sin(t*pi)-height*drop*drop*(3-2*drop)
 }else if(key==='lid'){
 // Move clear of the rim before lowering the slab beside it.
 const slide=Math.min(1,t/.70),drop=Math.max(0,(t-.7)/.3)
 b[i]=a[i]+movable.lid[0]*slide*slide*(3-2*slide)
 b[i+1]=a[i+1]+.25*sin(pi*t)-.431*drop*drop*(3-2*drop)
 }else{
 b[i]=a[i]+movable[key][0]*t;b[i+1]=a[i+1]+sin(t*pi)*.31-.129*t*t*t;b[i+2]=a[i+2]+movable[key][2]*t
 }
 }
}
// Quiet animal movement. Every joint is a function of time, so a frame can be drawn at any moment.
const resting={flock:slices.flock.slice(),fold:null}
// A short, eased gesture that repeats at an uneven pace.
function gesture(t,period,length,key){
 const beat=Math.floor(t/period),start=lattice(beat,key,7)*(period-length),k=(t-beat*period-start)/length
 return k<=0||k>=1?0:sin(pi*k)**2
}
export function graze(t,groups=['flock','fold']){
 for(let group of groups)herds[group].forEach((animal,n)=>{
  const a=resting[group],b=slices[group]
  if(!a)return
  const {x,y,z,angle,s,first,end,part,dip,lift,rest}=animal,c=cos(angle),d=sin(angle),phase=n*2.7
  const cycle=15+n%7*2.6,k=((t+phase*2)%cycle)/cycle
  const down=smooth(.16,.30,k)*(1-smooth(.66,.80,k))
  const pitch=dip*down-lift+.03*sin(t*1.1+phase),turn=(1-down)*(lift?.16:.30)*sin(t*.31+phase)*smooth(.2,.9,Math.abs(sin(t*.19+phase)))
  const chewing=.35+.65*Math.max(down,smooth(-.2,.5,sin(t*.4+phase))),chew=sin(t*7.4+phase)*chewing
  const flick=[gesture(t+phase,5.3,.5,n*2),gesture(t+phase,6.1,.45,n*2+1)],wag=gesture(t+phase,7.7,1.5,n+20)*sin(t*17)
  const cp=cos(pitch),sp=sin(pitch),ct=cos(turn),st=sin(turn),breath=.011*sin(t*1.7+phase)
  let index=-1,name='body'
  for(let i=first;i<end;i+=10){
   while(index+1<part.length&&part[index+1][0]<=i)name=part[++index][1]
   let dx=(a[i]-x)/s,dz=(a[i+2]-z)/s,p=[c*dx-d*dz,(a[i+1]-y)/s,d*dx+c*dz]
   let q=[c*a[i+3]-d*a[i+5],a[i+4],d*a[i+3]+c*a[i+5]]
   if(name==='body'){if(p[1]>.3)p[0]*=1+breath}
   else if(name==='tail'){
    let w=.5*wag,u=p[0],v=p[2]+.31;p[0]=u*cos(w)+v*sin(w);p[2]=-.31-u*sin(w)+v*cos(w)
   }else{
    if(name==='jaw'){p[1]-=.011*(1+chew);p[0]+=.009*sin(t*7.4+phase+1.2)*chewing}
    else if(name!=='head'){
     let j=name==='left'?-1:1,w=.75*flick[j<0?0:1]*j,u=p[0]-.073*j,v=p[1]-.838
     p[0]=.073*j+u*cos(w)-v*sin(w);p[1]=.838+u*sin(w)+v*cos(w)
    }
    // Neck joint: turn first, then lower the head.
    for(let [r,o,l] of [[p,.5,.25],[q,0,0]]){
     let u=r[0],v=r[1]-o,w=r[2]-l
     let y=v*cp-w*sp,f=v*sp+w*cp
     r[0]=u*ct+f*st;r[1]=o+y;r[2]=l-u*st+f*ct
    }
   }
   b[i]=x+s*(c*p[0]+d*p[2]);b[i+1]=y+s*p[1];b[i+2]=z+s*(-d*p[0]+c*p[2])
   b[i+3]=c*q[0]+d*q[2];b[i+4]=q[1];b[i+5]=-d*q[0]+c*q[2]
  }
 })
}
// The shepherds set out for Bethlehem. Time zero is the first step.
export function stride(t){
 const a=standing.departing,b=slices.departing
 if(!a)return
 walkers.forEach(({x,z,first,end},n)=>{
  let step=t*5.2+n*1.9,go=.95*Math.max(0,t)*(1+.05*sin(n*2.3)),moving=smooth(0,.6,t),sway=.028*sin(step)*moving
  let u=x+ahead[0]*go,v=z+ahead[2]*go,rise=pasture(u,v)-pasture(x,z)+.022*Math.abs(cos(step))*moving
  for(let i=first;i<end;i+=10){
   // The hem and feet swing against the shoulders.
   let h=a[i+1]-my,low=1-smooth(.1,.95,h),side=(a[i]-mx-x)*aside[0]+(a[i+2]-mz-z)*aside[2]
   let swing=low*.13*sin(step)*Math.max(-1,Math.min(1,side*7))*moving
   b[i]=a[i]+ahead[0]*(go+swing)+aside[0]*sway
   b[i+1]=a[i+1]+rise
   b[i+2]=a[i+2]+ahead[2]*(go+swing)+aside[2]*sway
  }
 })
}
graze(0,['flock'])

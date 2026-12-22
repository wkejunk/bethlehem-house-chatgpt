// Metres. The entrance faces +Z. The ground, gallery and roof are separate cut planes.
export const add=(a,b)=>a.map((v,i)=>v+b[i]), mul=(a,t)=>a.map(v=>v*t), sub=(a,b)=>add(a,mul(b,-1)),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),unit=a=>mul(a,1/(Math.hypot(...a)||1)),cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
export const slices={}
let seed=1193749, rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),rr=(a,b)=>a+(b-a)*rand(),pick=a=>a[Math.floor(rand()*a.length)]
const sin=Math.sin,cos=Math.cos,pi=Math.PI,tau=2*pi,Y=[0,1,0],X=[1,0,0],Z=[0,0,1]
let out, group=name=>out=slices[name]??=[],code=c=>typeof c=='string'? [0,2,4].map(i=>parseInt(c.slice(i,i+2),16)/255):c,tint=(c,k)=>mul(code(c),k)
function tri(a,b,c,col,mat=0,norm){
 let n=norm||unit(cross(sub(b,a),sub(c,a))),rgb=code(col)
 for(let p of [a,b,c]) out.push(...p,...n,...rgb,mat)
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
 if(i){quad(pre[0],p,q,pre[1],c,m);tri(a,p,pre[0],c,m,mul(v,-1));tri(b,pre[1],q,c,m,v)}
 pre=[p,q]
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
 let i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),u=smooth(0,1,x-i),v=smooth(0,1,y-j),w=smooth(0,1,z-k)
 let edge=(b,c)=>mix(lattice(i,b,c),lattice(i+1,b,c),u)
 return mix(mix(edge(j,k),edge(j+1,k),v),mix(edge(j,k+1),edge(j+1,k+1),v),w)
}
// Hand-built walls lean and swell. One shared field moves every piece, so the joints stay closed.
function settle([x,y,z]){
 let f=(o,s)=>noise(x*s+o,y*s-o,z*s+o*.7)-.5
 let crest=smooth(5.42,5.8,y),amount=.062+.05*crest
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
    let foot=1-.15*(1-smooth(.05,.75,q[1]>2.8&&!outside?q[1]-2.84:q[1]))
    let warm=noise(q[0]*.5+60,q[1]*.9,q[2]*.5)-.5
    let c=[base[0]*tone*foot*(1+.05*warm),base[1]*tone*foot*(1-.08*warm),base[2]*tone*foot*(1-.24*warm)]
    row.push([...q,...n,...c,mat+decay(...q,outside)])
   }
   sheet.push(row)
  }
  for(let i=1;i<sheet.length;i++)for(let j=1;j<sheet[0].length;j++){
   let a=sheet[i-1][j-1],b=sheet[i][j-1],c=sheet[i][j],d=sheet[i-1][j]
   for(let p of side?[a,b,c,a,c,d]:[a,c,b,a,d,c])out.push(...p)
  }
 }
}
function wall(x,z,start,end,y,h,t,along=false,color=plaster){
 // Keep the random sequence in step with the arrangement of the rooms.
 for(let i=0;i<24;i++)rand()
 const round=y>5?.15:.035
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
const mix3=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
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
function ladder(x,y,z,h,slope){
 let at=(xx,t)=>[x+xx,y+t,z-t*slope]
 for(let j of [-1,1])log(at(j*.327,0),at(j*.318,h),.052,wood(),2,.043)
 for(let a=.265;a<h-.1;a+=.304){
 rod(at(-.394,a),at(.394,a),.037,wood())
 for(let j of [-1,1])rod(at(j*.326,a-.045),at(j*.326,a+.045),.06,'c19759',3)
 }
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
wall(0,-3.54,-3.83,3.83,.64,2.18,.45)
for(let s of [-1,1]){
 if(s===1)group('rightWall')
 for(let [a,b] of [[-.01,2.71],[-3.55,-.66]])wall(s*4,0,a,b,.62,2.2,.44,true)
 wall(s*4,0,-.71,.02,.63,.82,.44,true)
 wall(s*4,0,-.71,.02,2.15,.67,.44,true)
 box(s*4,2.18,-.35,.52,.12,1.06,wood(),2)
}
group('base')
// Rear transverse storeroom
for(let [a,b] of [[-3.79,-.66],[.66,3.79]]){
 courses(0,-1.79,a,b,0,.5,.32,2)
 wall(0,-1.79,a,b,.48,2.18,.33)
}
box(0,2,-1.79,1.78,.19,.39,wood(),2)
wall(0,-1.79,-.67,.67,2.07,.59,.34)
for(let i=0;i<11;i++)pot(-3.36+i*.66,0,rr(-2.99,-2.75),rr(.51,.84),0)
for(let s of [-1,1])for(let z of [-1.47,.44,2.46])pillar(s*1.32,0,z,2.38)
for(let z of [-.52,1.47])courses(-1.32,0,z-.8,z+.8,0,.42,.34,2,true)
courses(1.32,0,-1.55,2.49,0,.405,.433,2,true)
function trough(z,full){
 let x=1.32
 block(x,.393,z,.652,.105,1.615,'b99b72',.027)
 for(let s of [-1,1]){
 block(x+s*.273,.461,z,.111,.263,1.618,'e2c89e',.027)
 block(x,.456,z+s*.751,.465,.266,.116,'d7bc96',.025)
 }
 box(x,.5,z,.443,.014,1.407,'80603c',5)
 if(full)for(let i=0;i<135;i++){
 let p=[x+rr(-.154,.154),rr(.544,.643),z+rr(-.61,.61)]
 rod(p,add(p,[rr(-.085,.085),rr(-.07,.076),rr(-.2,.2)]),.007,pick(['e0b351','fae3a0','b18039']),3,.003,4)
 }
}
trough(1.452,true);trough(-.516,false)
group('gate')
// Pen gate lashed with rushes
for(let i=0;i<16;i++){
 let x=1.59+.14*i,h=rr(.77,.949)
 rod([x,0,2.39],[x+rr(-.031,.033),h,2.39],rr(.018,.034),wood(),2,.021,6)
 for(let y of [.23,.673])rod([x,y-.022,2.39],[x,y+.022,2.39],.04,reed)
}
for(let y of [.23,.673])rod([1.48,y,2.34],[3.82,y,2.34],.039,wood())
group('base')
for(let i=0;i<680;i++){
 let p=[rr(1.69,3.68),rr(.008,.04),rr(-1.49,2.23)]
 rod(p,add(p,[rr(-.112,.119),rr(-.015,.055),rr(-.177,.177)]),.006,pick(['edcc82','c69546','a07436','d0ad5e']),3,.008,3)
}
basket(3.23,0,-.91,.38);pot(2.96,0,1.7,.19,2)
ladder(-3.11,0,2.264,3.39,.207)
for(let [x,z,h,k] of [[-2.02,2.11,.67,0],[-1.85,2.64,.394,1],[-.94,2.79,.46,1],[-3.46,.11,.56,3],[-.79,-1.19,.575,1],[.74,-1.187,.33,1],[3.49,3.53,.67,0],[3.026,3.71,.41,1]])pot(x,0,z,h,k)
group('wash')
pot(-3.38,0,3.71,.58,3)
rod([-3.38,.38,3.71],[-3.38,.493,3.71],.22,'46656a',8,.255,28)
for(let [x,z,w] of [[-.11,-.105,.12],[-.02,-.078,.075],[.077,.127,.104]]){
 rod([-3.38+x-w/2,.495,3.71+z],[-3.38+x+w/2,.495,3.712+z],.003,'9db4a9',8,.001,5)
}
group('base')
basket(-2.53,0,1.8,.323);basket(-.72,0,-.52,.255)
for(let i=0;i<3;i++)block(-3.58,.06+i*.152,.85,.35,.148,1.4,wood(),.036,2)
group('mat')
rug(.262,0,1.416,1.31,1.98,'be8d54','885433')
group('joists')
for(let s of [-1,1])log([s*1.32,2.488,2.825],[s*1.32,2.488,-3.73],.139,wood(),2,.136,13)
for(let j=0;j<13;j++){
 let z=2.55-j*.513
 if(z>1.1&&z<2.51)log([-2.51,2.608,z],[4.27,2.608,z],.089,wood())
 else log([-4.27,2.608,z],[4.27,2.608,z],.089,wood())
}
group('upper')
let U=2.84
for(let [x,z,w,d] of [[.83,-.54,6.76,6.42],[-3.382,-1.33,1.68,4.84],[-3.38,2.501,1.68,.338],[-3.94,1.727,.558,1.29]]){
 box(x,2.758,z,w,.164,d,'d5ad7d',1)
}
for(let z of [1.078,2.32])box(-3.08,U+.036,z,1.2,.075,.08,wood(),2)
box(-2.56,U+.036,1.68,.09,.07,1.32,wood(),2)
for(let s of [-1,1]){
 for(let [a,b] of [[-3.75,-1.88],[-1.09,.484],[1.25,2.677]])wall(s*4,0,a,b,U,2.63,.443,true)
 for(let z of [-1.49,.868]){
 wall(s*4,0,z-.42,z+.42,U,.932,.442,true)
 wall(s*4,0,z-.42,z+.42,U+1.862,.768,.442,true)
 box(s*4,U+1.863,z,.49,.139,1.119,wood(),2)
 block(s*4,U+.904,z,.506,.078,.944,stone(),.02)
 }
 for(let z of [-2.47,-.29,1.93])log([s*1.32,U,z],[s*1.32,U+2.28,z],.087,wood(),2,.104)
}
for(let [a,b] of [[-3.82,-2.97],[-2.03,2.03],[2.97,3.82]])wall(0,-3.54,a,b,U,2.63,.44)
for(let x of [-2.5,2.5]){
 wall(0,-3.54,x-.49,x+.49,U,.98,.44)
 wall(0,-3.54,x-.49,x+.49,U+1.84,.79,.44)
 box(x,U+1.84,-3.54,1.25,.147,.52,wood(),2)
}
rug(0,U,.162,2.23,2.64,'a2432c','452c2b',1)
for(let [x,z,c] of [[2.31,1.25,'536874'],[3.32,-1.51,'a44b34'],[2.052,-1.48,'b98a4e'],[-2.99,-1.65,'8b4935']])bed(x,U,z,c)
for(let [x,z,h,k] of [[-1.84,1.82,.626,0],[-2.2,2.17,.39,1],[3.328,1.94,.59,1],[-.68,.19,.438,1],[.29,.37,.165,2],[.61,-.42,.286,1],[-.36,-.43,.217,3],[.07,-.22,.116,2],[1.03,-2.81,.59,0]])pot(x,U+(Math.abs(z)<1?.04:0),z,h,k)
basket(-1.89,U,.735,.301);basket(3.26,U,.562,.318)
ladder(-3.17,U,-.043,2.58,.324)
// Warp-weighted loom and hanging fabrics
for(let x of [-.832,.832])rod([x,U,-2.618],[x,U+2.131,-3.08],.056,wood())
for(let y of [.95,2.028])rod([-.976,U+y,-2.683-y*.22],[.994,U+y,-2.683-y*.22],.061,wood())
for(let i=0;i<36;i++){
 let x=-.7+i*.04
 rod([x,U+.242,-2.69],[x,U+2,-3.11],.009,'f0ce89',4,.009,4)
 if(i%3===0)rod([x,U+.193,-2.69],[x,U+.307,-2.69],.053,'9e7451',3,.022)
}
for(let i=0;i<17;i++)box(0,U+1.148+i*.052,-2.894-i*.012,1.42,.055,.06,['963925','d4984f','d4984f','f7d393','9d3f29','513433','9d3f29'][i%7],4)
for(let [x,c] of [[-1.752,blue],[1.603,brick]]){
 rod([x-.36,U+1.858,-3.159],[x+.36,U+1.858,-3.159],.049,wood())
 for(let i=0;i<9;i++)block(x-.27+i*.067,U+.553+rr(0,.097),-3.15+sin(i*2)*.024,.08,1.295,.082,tint(c,rr(.9,1.11)),.021,4)
}
group('rafters')
for(let s of [-1,1])log([s*1.32,5.077,2.81],[s*1.32,5.077,-3.73],.111,wood())
for(let z of [-3.375,-2.908,-2.421,-1.943])log([-4.312,5.225,z],[4.343,5.225,z],.103,wood())
for(let i=0;i<99;i++)rod([-4.19+i*.085,5.317,-3.73],[-4.19+i*.085,5.317,-1.805+rr(-.08,.08)],.042,pick(['b0834b','996737','c48d4d']),2,.036,6)
block(0,5.342,-2.785,8.456,.133,1.962,plaster,.037,1)
group('shell')
log([-4.312,5.225,2.468],[4.343,5.225,2.468],.103,wood())
for(let [a,b] of [[-3.83,-.646],[.646,3.83]]){
 courses(0,2.53,a,b,0,.62,.36,3)
 wall(0,2.53,a,b,.61,2.21,.36)
 skirt(a-(a<-1?.38:0),b+(b>1?.38:0),2.7,2.72)
}
box(0,2,2.53,1.714,.177,.46,wood(),2)
wall(0,2.53,-.66,.66,2.075,.745,.37)
for(let [a,b] of [[-3.84,-2.64],[-1.74,1.74],[2.64,3.84]])wall(0,2.53,a,b,U,2.63,.373)
for(let x of [-2.19,2.19]){
 wall(0,2.53,x-.47,x+.47,U,.988,.38)
 wall(0,2.53,x-.47,x+.47,U+1.853,.777,.38)
 box(x,U+1.87,2.53,1.33,.152,.453,wood(),2)
}
for(let z=-1.426;z<=2.22;z+=.466)log([z<-.12&&z>-1.12?-2.48:-4.312,5.225,z],[4.343,5.225,z],.098,wood())
for(let [x,z,w,d] of [[.87,.478,6.72,4.64],[-3.36,-1.47,1.75,.74],[-3.36,1.335,1.75,2.92],[-3.95,-.607,.57,.985]]){
 box(x,5.401,z,w,.149,d,plaster,1)
}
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
for(let z of [-1.12,-.136])box(-3.08,5.52,z,1.31,.095,.11,'78634c',2)
for(let x of [-3.68,-2.49])box(x,5.52,-.635,.11,.095,1.034,'78634c',2)
// The cover swings up and away from the top of the ladder.
const hingeY=5.61,hingeZ=-1.12
for(let x of [-3.48,-2.68]){
 rod([x-.14,hingeY,hingeZ],[x+.14,hingeY,hingeZ],.036,'553922',2)
}
group('hatch')
for(let i=0;i<7;i++){
 const x=-3.08+(i-3)*.171
 box(x,hingeY,-.616,.167,.076,1.003,['86705a','958067','7a644e','9c876c'][i%4],2)
}
for(let z of [-.933,-.292]){
 box(-3.08,5.675,z,1.146,.055,.094,'5d4834',2)
 for(let x of [-3.59,-3.25,-2.91,-2.57])rod([x,5.701,z],[x,5.71,z],.014,'472f21',2)
}
for(let x of [-3.48,-2.68]){
 box(x,5.66,-1.036,.07,.024,.167,'503927',2)
 rod([x-.05,hingeY,hingeZ],[x+.05,hingeY,hingeZ],.045,'805533',2)
}
for(let x of [-3.2,-2.96])rod([x,5.69,-.292],[x,5.794,-.292],.022,'563621')
rod([-3.235,5.79,-.292],[-2.925,5.79,-.292],.026,'98623b')
group('shell')
for(let s of [-1,1]){
 wall(s*4,0,-3.75,2.743,5.45,.339,.39,true)
 wall(0,s<0?-3.55:2.54,-3.85,3.85,5.45,.347,.384)
}
// Hill country around the house. The land dips into a valley before the terraced slopes rise.
export function terrain(x,z){
 const r=Math.hypot(x,z)
 let swell=smooth(9,34,r)*(noise(x*.06+7,z*.06+3)-.62)*1.7
 let valley=-10*smooth(34,85,r)*(1-smooth(95,170,r))
 let hills=smooth(90,235,r)*(9+42*(noise(x*.0105+30,z*.0105+11)*.72+noise(x*.031,z*.031+5)*.28))
 return -.18+swell+valley+hills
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
 if(onPath(x,z)>2&&groves.every(([u,v])=>Math.hypot(u-x,v-z)>4.4))groves.push([x,z,1.5+1.5*lattice(i,5,5)])
}
group('ground')
{
 const ring=[],segments=168
 let radius=[3.4]
 while(radius.at(-1)<330)radius.push(radius.at(-1)+Math.max(.32,radius.at(-1)*.052))
 for(let r of radius){
  let row=[]
  for(let i=0;i<=segments;i++){
   let a=i%segments*tau/segments,x=r*sin(a),z=r*cos(a),y=terrain(x,z),e=.15+r*.012
   let n=unit([terrain(x-e,z)-terrain(x+e,z),2*e,terrain(x,z-e)-terrain(x,z+e)])
   let dry=noise(x*.09+4,z*.09),green=smooth(.30,.66,noise(x*.05+20,z*.05+9)*.7+noise(x*.17,z*.17+6)*.3)*smooth(10,60,r)
   let c=[.655+.10*dry,.545+.075*dry,.375+.05*dry]
   c=c.map((v,j)=>mix(v,[.42,.45,.25][j],green*.85))
   let path=1-smooth(-.25,.55,onPath(x,z)+.5*(noise(x*1.3,z*1.3)-.5))
   c=c.map((v,j)=>mix(v,[.87,.77,.61][j],path*.9*(1-smooth(60,120,r))))
   // Soft shade beneath trees that lie outside the reach of the shadow map.
   for(let [u,v,s] of groves){let d=Math.hypot(x-u+.5,z-v+.4)/s;if(d<1.6)c=c.map(k=>k*(1-.42*(1-smooth(.4,1.6,d))))}
   row.push([x,y,z,...n,...c,12+.9*path])
  }
  ring.push(row)
 }
 for(let i=1;i<ring.length;i++)for(let j=1;j<=segments;j++){
  let a=ring[i-1][j-1],b=ring[i][j-1],c=ring[i][j],d=ring[i-1][j]
  for(let p of [a,b,c,a,c,d])out.push(...p)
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
lamp(.764,0,.19,.762)
lamp(-2.57,0,1.116,.524)
lamp(.704,U,.873,.04)
lamp(-1.854,U,-1.71,.71)
lamp(-1.463,.54,4.20,0)
export const movable={door:[0,0,0],hatch:[0,0,0],lid:[1.09,0,0],ovenLid:[-.798,.435,.285],potLid:[.647,.52,-.268],dome:[-.46,0,.394],gate:[0,0,0]}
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
 let prev
 for(let [y,w,d,z=0,x=0] of rows){
 let ring=[]
 for(let j=0;j<n;j++){
 let a=j*tau/n,r=1+fold*(cos(7*a+y*.85)+.22*sin(4*a))
 ring.push([x+sin(a)*w*r,y,z+cos(a)*d*r])
 }
 if(prev)for(let j=0;j<n;j++){
 let k=(j+1)%n
 quad(prev[j],prev[k],ring[k],ring[j],c,m)
 }
 prev=ring
 }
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
const skins=['b57147','c78a5a','a56540','af704c','cc895e','935b3b']
function face(y,z,skin,hair,scarf,male,tilt,child,hero){
 const start=out.length,n=hero?16:10
 oval(0,0,0,.111,.145,.119,skin,n)
 oval(0,.046,-.022,.12,.117,.126,hair,n)
 oval(0,.084,.033,.106,.055,.075,hair,n)
 for(let side of [-1,1]){
 oval(.106*side,-.022,-.004,.022,.033,.018,skin,7)
 oval(.091*side,.02,.044,.021,.058,.032,hair,7)
 let a=[.021*side,.006,.117],b=[.064*side,.009,.095]
 rod(a,b,.006,hair,3,.004,5)
 rod([.025*side,-.018,.117],[.058*side,-.016,.103],.004,'3b2219',3,.005,5)
 if(!tilt)oval(side*.041,-.018,.111,.006,.007,.006,'271811',6)
 }
 oval(0,-.039,.114,.018,.029,.022,tint(skin,.91),8)
 if(male&&!child){
 loft([[-.187,.016,.018,.066],[-.151,.069,.067,.052],[-.084,.097,.084,.035],[-.055,.098,.076,.015]],hair,12,.05,3)
 for(let side of [-1,1]){
 rod([.086*side,.009,.036],[.069*side,-.108,.05],.02,hair,3,.04,7)
 rod([.002*side,-.057,.119],[.051*side,-.078,.104],.011,hair,3,.015,7)
 }
 }
 rod([-.022,-.077,.107],[.022,-.077,.107],.004,'894637',3,.004,5)
 if(scarf){
 loft([[.061,.132,.139,-.01],[.105,.133,.129,-.011],[.159,.106,.099,-.014],[.18,.044,.049,-.011],[.184,0,0]],scarf,16,.025)
 loft([[.055,.133,.147,-.01],[.065,.139,.15,-.01],[.078,.137,.145,-.01]],tint(scarf,.78),16,.014)
 }
 if(tilt)for(let i=start;i<out.length;i+=10){
 for(let k of [i,i+3]){
 const a=out[k+1],b=out[k+2];out[k+1]=a*cos(tilt)-b*sin(tilt);out[k+2]=a*sin(tilt)+b*cos(tilt)
 }
 }
 for(let i=start;i<out.length;i+=10){out[i+1]+=y;out[i+2]+=z}
 if(scarf){
 // The veil falls behind the head and folds over each shoulder.
 let last
 for(let [dy,w,r,f] of [[-.45,.238,.162,-.113],[-.32,.256,.152,-.048],[-.21,.174,.135,-.021],[-.055,.131,.143,.014],[.057,.128,.143,.047],[.097,.121,.126,.051]]){
 let cur=[]
 for(let j=0;j<=16;j++){
 let a=1.14+j*(tau-2.28)/16
 cur.push([w*sin(a)*(1+.048*cos(10*a)),y+dy,z+f+r*cos(a)])
 }
 if(last)for(let j=0;j<16;j++)quad(last[j],last[j+1],cur[j+1],cur[j],scarf,4)
 last=cur
 }
 }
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
  oval(0,.068,-.01,.098,.053,.081,fleece,10,4)
 })
}
function person(x,y,z,yaw,s,pose,robe,shawl,scarf,male,skinIndex,hero=false,staffSide=-1){
 figure(x,y,z,yaw,s,()=>{
 let stand=pose==='stand'||pose==='staff',kneel=pose==='mary'||pose==='kneel'||pose==='lamb',child=s<.8,skin=skins[skinIndex],hair=skinIndex===5?'4b392c':'30211c'
 let hips=stand?.91:kneel?.464:.29,belt=hips+.136,shoulder=hips+.501,head=shoulder+.216,lean=pose==='mary'?.123:stand?.011:.086
 let base=stand?.101:.016
 if(stand)for(let j of [-1,1]){
 let a=j*.118,b=j*.065
 oval(a,.027,b+.04,.067,.028,.148,'593523',8)
 oval(a,.063,b+.04,.062,.043,.125,skin,8)
 rod([a,.054,b],[a,.38,b],.048,skin,3,.059,7)
 for(let p of [.031,.092])rod([a-.055,.088,b+p],[a+.055,.088,b+p],.013,'714328',2)
 }
 const hem=stand?.255:.343
 const mary=pose==='mary'
 if(mary){
 // Carry the curve of the abdomen through the tunic from the raised sash to the lap.
 loft([[base,.001,.001],[base,hem,.408,.025],[.09,.344,.402,.023],
       [.204,.307,.325,.067],[.296,.269,.27,.093],[.36,.24,.241,.104],
       [.411,.234,.253,.121],[.469,.236,.275,.14],[.536,.24,.288,.151],
       [.586,.239,.286,.152],[.644,.233,.271,.146],[.702,.219,.246,.131],
       [.752,.204,.21,.111],[.802,.198,.174,.092],[.86,.218,.163,.1],
       [.951,.214,.117,lean],[1.009,.111,.093,lean],[1.015,.05,.055,lean]],robe,32,.021)
 }else loft([[base,.001,.001],[base,hem,stand?.194:.408,stand?0:.025],[base+.07,hem,stand?.201:.402,stand?0:.023],[stand?.52:.206,stand?.213:.301,stand?.167:.322,stand?0:.067],[hips,.193,.151],[belt,.169,.144,lean*.24],[shoulder-.105,.218,.144,lean*.78],[shoulder-.014,.214,.116,lean],[shoulder+.044,.111,.093,lean],[shoulder+.05,.05,.055,lean]],robe,hero?28:18,.055)
 if(!stand)for(let j of [-1,1])oval(j*.137,.152,.237,.136,.137,.192,robe,10,4)
 loft([[base+.04,hem+.01,stand?.209:.414,stand?0:.025],[base+.066,hem+.008,stand?.209:.412,stand?0:.025]],tint(robe,.695),18,.047)
 if(mary)loft([[.782,.206,.194,.102],[.799,.205,.182,.097],[.814,.208,.178,.095]],'754632',32,.022)
 else loft([[belt-.03,.184,.159,lean*.2],[belt+.022,.183,.154,lean*.29]],'724732',16,.027)
 rod([0,shoulder,lean],[0,head,lean+.018],.078,skin,3,.069)
 // Mantle, edged shoulder band and folds down the back.
 if(mary)loft([[.053,.34,.105,-.305],[.224,.292,.114,-.191],[.482,.258,.128,-.106],[.736,.234,.128,-.054],[shoulder,.246,.116,.039],[shoulder+.058,.085,.087,lean]],shawl,28,.039)
 else loft([[base+.048,hem*.96,.078,stand?-.148:-.302],[hips,.223,.074,-.12],[shoulder,.239,.092,lean-.056],[shoulder+.058,.085,.087,lean]],shawl,18,.071)
 for(let j of [-1,1]){
 let P=[.203*j,shoulder-.044,lean],E=[.266*j,shoulder-.288,lean+.119],H=[.146*j,belt+.032,lean+.244]
 if(stand){E=[j*.242,shoulder-.30,.036];H=[j*.138,belt-.002,.186]}
 if(mary){E=[.258*j,.777,.344];H=[j*.169,.747,.591]}
 if(pose==='kneel'){E=[.249*j,shoulder-.248,.175];H=[j*.116,.472,.353]}
 if(pose==='lamb'){E=[j*.269,.631,.251];H=[j*.128,.58,.452]}
 if(pose==='staff'&&j===staffSide){E=[j*.315,shoulder-.235,.126];H=[j*.351,shoulder-.091,.368]}
 let cuff=add(mul(E,.61),mul(H,.39))
 oval(...P,.09,.094,.105,robe,8,4)
 rod(P,E,.091,robe,4,.085,10)
 oval(...E,.087,.081,.085,robe,8,4)
 rod(E,cuff,.085,robe,4,.079,10)
 rod(cuff,H,.053,skin,3,.034,8)
 oval(...H,.043,.04,.064,skin,8)
 oval(H[0]-.036*j,H[1]+.011,H[2]+.008,.015,.019,.034,skin,6)
 let b=shoulder
 if(mary){
  // The blue mantle falls to either side of her lap.
  loft([[.206,.043,.027,.236,j*.269],[.356,.047,.029,.201,j*.221],
        [.535,.048,.033,.241,j*.23],[.656,.048,.034,.235,j*.216],
        [.756,.048,.037,.217,j*.175],[.876,.059,.04,.213,j*.148],
        [.94,.076,.048,lean+.074,j*.162],[b+.036,.091,.075,lean,j*.144],
        [b+.049,.037,.029,lean,j*.117]],shawl,12,.045)
 }else loft([[hips-.129,.051,.029,.143,j*.167],[belt,.058,.027,lean*.25+.16,j*.121],[b-.187,.059,.033,lean*.75+.135,j*.121],[b-.032,.076,.048,lean+.074,j*.162],[b+.036,.091,.075,lean,j*.144],[b+.049,.037,.029,lean,j*.117]],shawl,9,.05)
 }
 if(pose==='lamb')cradledLamb()
 if(pose==='staff'){
 let p=[staffSide*.352,0,.37],q=[staffSide*.352,1.697,.37]
 rod(p,q,.022,'69412b',2,.021,8)
 for(let i=1;i<=9;i++){
 let a=i*pi/8,b=[staffSide*(.448-.096*cos(a)),1.697+.105*sin(a),.37]
 rod(q,b,.021,'69412b',2,.021,7);q=b
 }
 }
 face(head,lean+.039,skin,hair,scarf,male,pose==='mary'?.52:hero?.33:pose==='staff'?.221:.08,child,hero)
 })
}
group('family')
// Joseph, Mary and the child along the western edge of the trough.
person(-.205,.035,.47,.767,1.025,'kneel','c99151','754531','dcc6a0',true,2,true)
person(.438,.042,1.212,1.227,.952,'mary','a94d3e','315670','e9ce9d',false,1,true)
figure(1.316,.704,1.47,0,1,()=>{
 // Swaddling cloths, with the baby's face turned slightly toward the room.
 oval(0,-.026,0,.151,.077,.344,'d8bd91',16,4)
 oval(0,.041,.043,.108,.087,.239,'f3e1bf',16,4)
 for(let i=0;i<4;i++){
 let z=-.049+i*.065,r=.104-.007*i
 rod([0,.042,z],[-.006,.04,z+.052],r,i%2?'efe0be':'fff1d3',4,r-.002,18)
 }
 oval(0,.056,-.172,.111,.091,.114,'fff0ce',16,4)
 oval(-.012,.109,-.167,.078,.067,.086,'d69665',16)
 oval(-.012,.131,-.228,.063,.033,.033,'4a2c22',12)
 for(let j of [-1,1])rod([j*.025-.042,.171,-.178],[j*.024-.022,.172,-.174],.003,'633b25',3,.003,6)
 oval(-.03,.177,-.155,.009,.01,.012,'c37a51',8)
 rod([-.043,.168,-.135],[-.023,.17,-.132],.003,'874333',3)
})
group('shepherds')
person(-.604,.003,2.136,1.964,1.028,'lamb','a88557','654432',null,true,3,true)
person(-1.158,.002,3.62,2.407,.998,'staff','8e7656','514538','bc9b70',true,5,true)
// Leave the threshold and the outward swing of the front door clear.
person(1.525,.002,3.68,-2.08,.921,'staff','88533c','493932','d8bf91',true,1,true,1)
// The two at the back hold their crooks on opposite sides of the aisle.
person(-.205,.002,-.976,.54,1.016,'staff','637879','543d2d','c39760',true,4,true)
person(.424,.002,-.489,.362,.927,'staff','b48a5d','674033',null,true,2,true,1)
group('flock')
const herd=[]
function livestock(x,z,angle,s,goat,wool,mask){
 const first=out.length,part=[]
 const mark=name=>part.push([out.length,name])
 figure(x,.015,z,angle,s,()=>{
 for(let j of [-1,1])for(let k of [-1,1]){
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
 if(!goat)oval(0,.873,.46,.125,.065,.102,wool,10,4)
 else rod([0,.65,.576],[0,.512,.549],.059,mask,4,.008)
 mark('tail')
 rod([0,.58,-.31],[0,goat?.709:.426,-.5],.061,wool,4,.018)
 })
 herd.push({x,z,angle,s,goat,first,end:out.length,part})
}
livestock(2.227,1.402,-1.41,.97,false,'eadabb','79563b')
livestock(3.026,.854,-.19,.804,true,'976849','4d3529')
livestock(2.272,.169,-.785,.716,false,'f8ecd4','ae906c')
livestock(2.554,-.906,-.762,.89,true,'d8ba8e','6b4933')
group('lodgers')
// Household and visitors, with younger children at a smaller scale.
let visitors=[
 [-2.994,-2.175,.45,.97,'sit','b67f51','693c2a','d5aa7b',true,2],
 [-2.827,-1.29,1.2,.72,'sit','678282','c6ac76',null,false,1],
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
 const onMat=(x>1.55&&z<-.48)||(x>1.7&&x<2.94&&z>.22)||(x< -2.43&&z<-.65)
 person(x,U+(onMat?.127:.012),z,a,s,pose,...clothes)
}

// The workroom oven remains in place when the central bay is cleared for bedding.
const ovenCenter=[-2.285,0,.302],potCenter=[-.432,0,.46]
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
person(-1.982,.002,1.225,-2.74,.913,'stand','98603d','65766c','eed4a5',false,3)
group('attendant')
person(-.751,.005,1.123,1.502,.936,'kneel','57706b','a67849','ede0c5',false,1)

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
 const c=cos(t*1.91),s=sin(t*1.91),y=a[i+1]-hingeY,z=a[i+2]-hingeZ
 b[i+1]=hingeY+c*y+s*z;b[i+2]=hingeZ-s*y+c*z
 b[i+4]=c*a[i+4]+s*a[i+5];b[i+5]=c*a[i+5]-s*a[i+4]
 }else if(key==='gate'){
 b[i+1]=a[i+1]+Math.min(1,Math.sin(t*pi)*2.45)*1.14
 let x=a[i]-3.693,z=a[i+2]-2.376
 b[i]=3.693+x*cos(angle)-z*sin(angle);b[i+2]=2.376+x*sin(angle)+z*cos(angle)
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
const resting=slices.flock.slice()
// A short, eased gesture that repeats at an uneven pace.
function gesture(t,period,length,key){
 const beat=Math.floor(t/period),start=lattice(beat,key,7)*(period-length),k=(t-beat*period-start)/length
 return k<=0||k>=1?0:sin(pi*k)**2
}
export function graze(t){
 const a=resting,b=slices.flock
 herd.forEach((animal,n)=>{
  const {x,z,angle,s,goat,first,end,part}=animal,c=cos(angle),d=sin(angle),phase=n*2.7
  // The ewe at the manger only nods, which keeps her clear of the stone rim.
  const dip=[.13,1.12,.62,.78][n],cycle=15+n*2.6,k=((t+phase*2)%cycle)/cycle
  const down=smooth(.16,.30,k)*(1-smooth(.66,.80,k))
  const pitch=dip*down+.03*sin(t*1.1+phase),turn=(1-down)*.30*sin(t*.31+phase)*smooth(.2,.9,Math.abs(sin(t*.19+phase)))
  const chewing=.35+.65*Math.max(down,smooth(-.2,.5,sin(t*.4+phase))),chew=sin(t*7.4+phase)*chewing
  const flick=[gesture(t+phase,5.3,.5,n*2),gesture(t+phase,6.1,.45,n*2+1)],wag=gesture(t+phase,7.7,1.5,n+20)*sin(t*17)
  const cp=cos(pitch),sp=sin(pitch),ct=cos(turn),st=sin(turn),breath=.011*sin(t*1.7+phase)
  let index=-1,name='body'
  for(let i=first;i<end;i+=10){
   while(index+1<part.length&&part[index+1][0]<=i)name=part[++index][1]
   let dx=(a[i]-x)/s,dz=(a[i+2]-z)/s,p=[c*dx-d*dz,(a[i+1]-.015)/s,d*dx+c*dz]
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
   b[i]=x+s*(c*p[0]+d*p[2]);b[i+1]=.015+s*p[1];b[i+2]=z+s*(-d*p[0]+c*p[2])
   b[i+3]=c*q[0]+d*q[2];b[i+4]=q[1];b[i+5]=-d*q[0]+c*q[2]
  }
 })
}

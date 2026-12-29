import {skyAt,stars,haze} from './sky.js?v=home13'
import {slices,lamps,embers,angelAt,spirits,U} from './model.js?v=home13'
// Depth-buffer renderer for devices without WebGL 2.
export function compat(canvas){
 const ctx=canvas.getContext('2d'),scratch=document.createElement('canvas'),s=scratch.getContext('2d')
 const t=new Float32Array(9)
 return function(cam,visible,size,moving,state={}){
 const fire=lamps.map((p,i)=>[...p,state.power?.[i]||0,...cam.project(p)]).filter((p,i)=>visible.includes('fire'+i))
 const night=state.night
 let scale=Math.min(1,(moving?600:1600)/Math.max(canvas.width,canvas.height))
 let w=scratch.width=Math.max(1,Math.round(canvas.width*scale)),h=scratch.height=Math.max(1,Math.round(canvas.height*scale))
 let normals=night?new Float32Array(w*h*4):null,mat=cam.matrix,z=new Float32Array(w*h).fill(-100),image=s.createImageData(w,h),data=image.data
 // Clip the few triangles crossing the near plane before dividing by depth.
 const clipped=new Float32Array(12)
 function clip(){
  let n=0
  for(let j=0,i=6;j<9;i=j,j+=3){
   const w=t[i+2],v=t[j+2]
   if((w>=cam.near)!==(v>=cam.near)){
    const f=(cam.near-w)/(v-w)
    clipped[n++]=t[i]+f*(t[j]-t[i])
    clipped[n++]=t[i+1]+f*(t[j+1]-t[i+1])
    clipped[n++]=cam.near
   }
   if(v>=cam.near){clipped[n++]=t[j];clipped[n++]=t[j+1];clipped[n++]=v}
  }
  for(let j=0;j<n;j+=3){
   let w=clipped[j+2]
   clipped[j]/=w;clipped[j+1]/=w;clipped[j+2]=cam.A+cam.B/w
  }
  return n
 }
 const field=state.field,radiant=k=>k==='angel'||k==='host'
 for(let key of visible){
 if(radiant(key))continue
 let a=slices[key]
 for(let i=0;i<a.length;i+=30){
 for(let l=0;l<3;l++){
 let j=i+l*10
 for(let q=0;q<3;q++){
 let m=cam.eye&&q===2?3:q
 t[l*3+q]=mat[m]*a[j]+mat[4+m]*a[j+1]+mat[8+m]*a[j+2]+mat[12+m]
 }
 }
 let count=cam.eye?clip():9
 for(let v=3;v+3<count;v+=3){
 if(cam.eye){
  t.set(clipped.subarray(0,3));t.set(clipped.subarray(v,v+6),3)
 }
 let x0=(t[0]+1)*w*.5,y0=(1-t[1])*h*.5,x1=(t[3]+1)*w*.5,y1=(1-t[4])*h*.5,x2=(t[6]+1)*w*.5,y2=(1-t[7])*h*.5
 let minx=Math.max(0,Math.ceil(Math.min(x0,x1,x2))),maxx=Math.min(w-1,Math.max(x0,x1,x2)),miny=Math.max(0,Math.ceil(Math.min(y0,y1,y2))),maxy=Math.min(h-1,Math.max(y0,y1,y2))
 let ax=x1-x0,ay=y1-y0,bx=x2-x0,by=y2-y0,d=ax*by-ay*bx
 if(Math.abs(d)<1e-6||maxx<minx||maxy<miny)continue
 let wear=a[i+9]%1,m=Math.floor(a[i+9]),ny=a[i+4],lum=Math.max(0,-.42*a[i+3]+.76*ny+.51*a[i+5])
 if(m===13&&wear>.5)continue
 let light=m===6||m===10?1:(.55+.175*ny+.404*lum)*(m==7?1.18:1)
 for(let y=miny;y<=maxy;y++)for(let x=minx;x<=maxx;x++){
 let u=((x-x0)*by-(y-y0)*bx)/d,b=((y-y0)*ax-(x-x0)*ay)/d,c=1-u-b
 if(u<0||b<0||c<0)continue
 let idx=y*w+x,dep=-(t[2]*c+t[5]*u+t[8]*b)
 if(dep< -1||dep<=z[idx])continue
 z[idx]=dep
 if(night){
 normals[4*idx]=a[i+3];normals[4*idx+1]=ny;normals[4*idx+2]=a[i+5];normals[4*idx+3]=m
 }
 let f=255*((night?1:light)+(moving?0:(Math.random()-.5)*(m===6?.01:.052)))
 data[idx*4]=a[i+6]*f;data[idx*4+1]=a[i+7]*f;data[idx*4+2]=a[i+8]*f;data[idx*4+3]=255
 }
 }
 }
 }
 if(night){
 const lightColor=[1.69,.94,.365]
 const glowColor=[1,.56,.168],sky=[.16,.218,.346],groundTint=[.085,.121,.193]
 for(let l of fire){
 let i=Math.round((1-l[5])*h/2)*w+Math.round((l[4]+1)*w/2)
 l.push(z[i]+l[6]<.004&&Math.abs(l[4])<1&&Math.abs(l[5])<1)
 }
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 let i=y*w+x,k=4*i,m=normals[k+3],u=((2*x/w-1)-mat[12])*(size*w/h)**2*.25,v=(1-2*y/h-mat[13])*size*size*.25,r=(-z[i]-mat[14])*1600
 if(m===10||z[i]===-100)continue
 let px=u*mat[0]+v*mat[1]+r*mat[2],py=u*mat[4]+v*mat[5]+r*mat[6],pz=u*mat[8]+v*mat[9]+r*mat[10],power=0,halo=0
 if(cam.eye){
  const d=cam.distance(-z[i]),dx=(2*x/w-1)*w/h/cam.f,dy=(1-2*y/h-cam.shift)/cam.f
  const [right,up,ahead]=cam.rows
  // Undo the vertical shift of the lens.
  px=cam.eye[0]+d*(dx*right[0]+dy*up[0]+ahead[0])
  py=cam.eye[1]+d*(dx*right[1]+dy*up[1]+ahead[1])
  pz=cam.eye[2]+d*(dx*right[2]+dy*up[2]+ahead[2])
 }
 for(let l of fire){
 let d1=(x/w-.5-l[4]*.5)*size*w/h,d2=(y/h-.5+l[5]*.5)*size
 if(l[7]&&d1*d1+d2*d2<.64){
 let d=Math.sqrt(d1*d1+d2*d2);halo+=l[3]*(.55*Math.exp(-7.4*d)+1.6*Math.exp(-32*d))
 }
 if((py>(U-.16))!=(l[1]>(U-.16))||Math.abs(px)>4.23&&Math.abs(l[0])<3.8||pz<-1.8&&l[1]<(U-.16))continue
 if(visible.includes('shell')&&(pz>2.65)!=(l[2]>2.65)&&Math.abs(px)>.65)continue
 let a=l[0]-px,b=l[1]-py,c=l[2]-pz,dd=a*a+b*b+c*c
 if(dd>25)continue
 let diffuse=Math.max(0,(a*normals[k]+b*normals[k+1]+c*normals[k+2])/Math.sqrt(dd+.001))
 power+=l[3]*(.31+1.03*diffuse)/(.39+dd)*Math.min(1,(25-dd)/14)
 }
 for(let j=0;j<3;j++){
 let val=data[k+j]/255
 data[k+j]=255*((m===9?1:val*(m==6?groundTint[j]:sky[j]*(.86+normals[k+1]*.23))+1.1*(1-Math.exp(-lightColor[j]*power*val*1.16)))+halo*glowColor[j])
 }
 }
 }
 // In the pasture, the fire and the bright figures light the scene by distance.
 if(field)for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=y*w+x
  if(z[i]===-100)continue
  const d=cam.distance(-z[i]),dx=(2*x/w-1)*cam.aspect/cam.f,dy=(1-2*y/h-cam.shift)/cam.f,p=cam.eye.map((v,k)=>v+d*(cam.rows[2][k]+dx*cam.rows[0][k]+dy*cam.rows[1][k]))
  const from=(q,k)=>{let l=q.map((v,j)=>v-p[j]),r=Math.hypot(...l);return k*Math.max(.1,(l[0]*normals[4*i]+l[1]*normals[4*i+1]+l[2]*normals[4*i+2])/r)/(r*r)}
  const warm=1+14*from(embers,field.fire),pale=140*from(angelAt.map((v,k)=>v+(k===1)*1.1),field.angel)/6+3*field.host
  for(let j=0;j<3;j++)data[i*4+j]*=Math.min(9,1+(warm-1)*[1,.55,.25][j]+pale)
 }
 if(!moving)for(let i=0;i<z.length;i++){
 let oc=0
 for(let j=1;j<19;j*=2){
 let r=w*j,d=j*size/h/40
 if(z[i+j]+z[i-j]-z[i]*2>d)oc++
 if(z[i+r]+z[i-r]-z[i]*2>d)oc++
 }
 for(let k=0;k<3;k++)data[i*4+k]*=1-oc*.047
 }
 // Distant slopes fade toward the horizon.
 const mist=night?haze.night:haze.day
 for(let i=0;i<z.length;i++)if(z[i]!==-100){
 const amount=.93*(1-Math.exp(-Math.max(0,cam.distance(-z[i])-Math.max(26,(cam.reach||0)+12))/(night?150:190)))
 if(amount>.01)for(let j=0;j<3;j++)data[i*4+j]+=(255*mist[j]-data[i*4+j])*amount
 }
 const [right,up,ahead]=cam.rows,bright=night?[36,44,62]:[0,0,0]
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 const i=y*w+x
 if(z[i]!==-100)continue
 let dx=(2*x/w-1)*cam.aspect/cam.f,dy=(1-2*y/h-cam.shift)/cam.f,d=ahead.map((v,k)=>v+dx*right[k]+dy*up[k]),l=Math.hypot(...d)
 let c=skyAt(d.map(v=>v/l),night)
 for(let j=0;j<3;j++)data[i*4+j]=255*c[j]
 data[i*4+3]=255
 }
 if(night)for(let [a,b,c,mag] of stars){
 let q=[a,b,c],f=q.reduce((v,k,i)=>v+k*ahead[i],0)
 if(f<.1)continue
 let x=Math.round((q.reduce((v,k,i)=>v+k*right[i],0)/f*cam.f/cam.aspect+1)*w/2),y=Math.round((1-q.reduce((v,k,i)=>v+k*up[i],0)/f*cam.f-cam.shift)*h/2)
 if(x<0||y<0||x>=w||y>=h||z[y*w+x]!==-100)continue
 for(let j=0;j<3;j++)data[(y*w+x)*4+j]+=190*mag+bright[j]
 }
 s.putImageData(image,0,0)
 ctx.drawImage(scratch,0,0,canvas.width,canvas.height)
 if(field)for(let k of ['angel','host'])if(field[k]>0)for(let [x,y,z,s] of spirits[k]){
  const [a,b]=cam.project([x,y+.9*s,z]),[,top]=cam.project([x,y+1.8*s,z])
  if(a===4)continue
  const r=(top-b)*canvas.height/2,glow=ctx.createRadialGradient(0,0,0,0,0,1)
  glow.addColorStop(0,'#fff');glow.addColorStop(.35,'#f4f8ffcc');glow.addColorStop(1,'#dfe9ff00')
  ctx.save();ctx.globalAlpha=field[k];ctx.translate((a+1)*canvas.width/2,(1-b)*canvas.height/2);ctx.scale(r*.62,r*1.45);ctx.fillStyle=glow;ctx.fillRect(-1,-1,2,2);ctx.restore()
 }
 }
}

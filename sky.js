// A deterministic night backdrop shared by the GPU and software renderers.
// The alpha channel fades the distant hills into the actual 3D ground.
let cachedSky
export function nightSky(width,height,portrait,compact){
 const key=[width,height,portrait,compact].join('/')
 if(cachedSky?.key===key)return cachedSky
 const data=new Uint8ClampedArray(width*height*4)
 let seed=72441
 const next=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 const clamp=x=>Math.min(1,Math.max(0,x))
 const smooth=x=>clamp(x)**2*(3-2*clamp(x))
 const field=new Float32Array(65536)
 for(let i=0;i<field.length;i++)field[i]=next()
 function terrain(u){
 let a=Math.floor(u),b=smooth(u-a)
 return field[a&65535]*(1-b)+field[(a+1)&65535]*b-.5
 }
 const horizons=[new Float32Array(width),new Float32Array(width),new Float32Array(width)]
 for(let x=0;x<width;x++){
 let u=x/width
 for(let i=0;i<3;i++){
 let a=47*i,sc=width/height
 horizons[i][x]=.425+i*.049+.034*Math.sin(u*6.283+1.3+i*.38)*-1+
 terrain(a+u*5*sc)*.057+terrain(a+u*14*sc)*.022+terrain(a+u*60*sc)*.008
 }
 }
 for(let y=0;y<height*.665;y++){
 let v=y/height,t=smooth(v/.52),dusk=t**3
 for(let x=0;x<width;x++){
 let u=x/width,k=(x+y*width)*4
 let grain=(next()-.5)*2.3
 let mist=Math.max(0,1-Math.abs(u+.5*v-.87+terrain(v*11)*.065)*3.15)
 let haze=mist*mist*(5+8*terrain(u*13+v*17)+5*terrain(u*31-v*39))
 let r=6+28*t+52*dusk+haze,g=13+47*t+18*dusk+haze,b=35+64*t+5*dusk+1.8*haze
 for(let j=0;j<3;j++){
 let level=horizons[j][x],q=smooth((v-level)*height*.76+.5)
 r+=(32-j*5-r)*q;g+=(48-j*8-g)*q;b+=(76-j*13-b)*q
 }
 data[k]=r+grain;data[k+1]=g+grain;data[k+2]=b+grain
 data[k+3]=255*(1-smooth((v-.52)/.14))
 }
 }
 const sx=width*(portrait?.506:compact?.517:.50)
 const sy=height*(portrait?.228:compact?.069:.098)
 const unitPx=Math.min(height*.00136,width*.00245)
 function starlight(cx,cy,r,bright,tone,main=false){
 let limit=Math.ceil((main?92:r*5+1)*(main?unitPx:1))
 for(let y=Math.max(0,Math.floor(cy-limit));y<=Math.min(height-1,cy+limit);y++)
 for(let x=Math.max(0,Math.floor(cx-limit));x<=Math.min(width-1,cx+limit);x++){
 let dx=(x+.5-cx)/r,dy=(y+.5-cy)/r,q=dx*dx+dy*dy
 let flux=Math.exp(-1.6*q)+.086*Math.exp(-.13*q)
 if(main){
 const a=Math.abs(dx),b=Math.abs(dy),radius=Math.sqrt(q)
 const spike=(l,d,w)=>Math.exp(-l/w-d*(1.55+l*.043))
 flux=1.68*Math.exp(-q*.102)+.47*Math.exp(-radius*.116)+.161*Math.exp(-radius*.028)
 flux+=1.48*spike(b,a,dy>0?20:12)+1.05*spike(a,b,10)
 flux+=.63*spike(radius,Math.abs(a-b),7.2)
 flux*=1-smooth((radius-62)/28)
 }
 let k=(y*width+x)*4
 for(let j=0;j<3;j++)data[k+j]+=flux*bright*tone[j]
 }
 }
 const count=Math.max(260,Math.round(.00087*width*height/(.42+unitPx*.58)))
 for(let i=0;i<count;i++){
 let x=next()*width,y=next()*height*.455
 if(y/height>horizons[0][Math.floor(x)]-.009||Math.hypot(x-sx,y-sy)<unitPx*29)continue
 const mag=next()**4
 let r=Math.max(.6,(.46+mag*.97)*unitPx)
 let t=next(),tone=t<.21?[1,.87,.66]:t>.64?[.66,.81,1]:[.89,.95,1]
 starlight(x,y,r,(64+161*mag)*(.96-.52*smooth(y/(height*.45))),tone)
 }
 starlight(sx,sy,unitPx,255,[1,.916,.697],true)
 cachedSky={key,data,width,height}
 return cachedSky
}

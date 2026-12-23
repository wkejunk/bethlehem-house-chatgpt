// One sky for both renderers. Every colour depends on a direction in the world,
// so the stars, the hills' haze and the clouds stay in place as the view turns.
const unit=a=>{let l=Math.hypot(...a);return a.map(v=>v/l)}
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a]
// The bright star stands beyond the back of the house, low enough to share the frame with it.
export const starDirection=unit([.43,.178,-.9])
const right=unit(cross([0,1,0],starDirection)),above=cross(starDirection,right)
export const haze={day:[.86,.80,.70],night:[.118,.158,.262]}
const vec=a=>'vec3('+a.map(v=>v.toFixed(5)).join(',')+')'
export const skyShader=`
const vec3 STAR=${vec(starDirection)},STAR_X=${vec(right)},STAR_Y=${vec(above)};
float skyHash(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float skyNoise(vec3 p){
 vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 vec2 e=vec2(0,1);
 return mix(mix(mix(skyHash(i),skyHash(i+e.yxx),f.x),mix(skyHash(i+e.xyx),skyHash(i+e.yyx),f.x),f.y),
 mix(mix(skyHash(i+e.xxy),skyHash(i+e.yxy),f.x),mix(skyHash(i+e.xyy),skyHash(i+1.),f.x),f.y),f.z);
}
float skyCloud(vec3 p){return skyNoise(p)*.52+skyNoise(p*2.1)*.27+skyNoise(p*4.3)*.14+skyNoise(p*9.)*.07;}
vec3 skyColor(vec3 d,bool night,float pixel){
 float h=max(d.y,0.);
 if(!night){
  vec3 c=mix(${vec(haze.day)},vec3(.63,.735,.80),smoothstep(0.,.24,h));
  c=mix(c,vec3(.36,.535,.70),smoothstep(.16,.9,h));
  float cloud=smoothstep(.50,.78,skyCloud(vec3(d.x,d.y*3.6,d.z)*3.1+4.));
  return mix(c,vec3(.965,.93,.875),cloud*.62*smoothstep(.015,.12,h));
 }
 vec3 c=mix(${vec(haze.night)},vec3(.060,.098,.215),smoothstep(0.,.23,h));
 c=mix(c,vec3(.021,.043,.125),smoothstep(.12,.75,h));
 c+=vec3(.115,.045,.030)*exp(-h*17.);
 // A faint band of the Milky Way crosses behind the house.
 float band=dot(d,normalize(vec3(.75,.42,.51)));
 c+=vec3(.040,.048,.078)*exp(-band*band*17.)*(.35+1.1*skyCloud(d*5.))*smoothstep(.02,.3,h);
 float veil=smoothstep(.015,.16,h);
 vec3 a=abs(d);
 float side=a.x>a.y&&a.x>a.z?0.:(a.y>a.z?1.:2.);
 vec3 q=side==0.?d.yzx:(side==1.?d.xzy:d.xyz);
 vec2 face=q.xy/abs(q.z);
 for(int layer=0;layer<2;layer++){
  float n=layer==0?34.:71.;
  vec2 grid=face*n,cell=floor(grid);
  vec3 key=vec3(cell+300.,side*7.+(q.z>0.?3.:0.)+float(layer)*31.);
  float pick=skyHash(key);
  if(pick<.45)continue;
  vec2 at=vec2(skyHash(key+11.),skyHash(key+23.))*.7+.15;
  float mag=pow(skyHash(key+37.),6.),tone=skyHash(key+51.);
  float spread=max(.00072*(1.+1.4*mag),pixel*.72);
  float r=length(grid-cell-at)/n/spread;
  float amount=(layer==0?.34+1.15*mag:.27)*min(1.,.0011/spread+.3);
  c+=mix(vec3(1.,.87,.69),vec3(.70,.83,1.),tone)*amount*exp(-r*r*1.5)*veil;
 }
 if(dot(d,STAR)>.9){
  vec2 s=abs(vec2(dot(d,STAR_X),dot(d,STAR_Y)));
  float r=length(s),lower=dot(d,STAR_Y)<0.?.030:.018;
  float glow=1.7*exp(-r*r*90000.)+.42*exp(-r*105.)+.13*exp(-r*25.);
  glow+=1.15*exp(-s.y/lower-s.x*(620.))+.85*exp(-s.x/.016-s.y*620.);
  glow+=.42*exp(-r/.009-abs(s.x-s.y)*620.);
  c+=vec3(1.,.916,.70)*glow;
 }
 return c;
}`
// The software renderer draws the same gradient and the bright star.
const step=(a,b,v)=>{let t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
export function skyAt(d,night){
 const h=Math.max(0,d[1])
 if(!night)return haze.day.map((v,i)=>mix(mix(v,[.63,.735,.80][i],step(0,.24,h)),[.36,.535,.70][i],step(.16,.9,h)))
 let glow=0
 if(dot(d,starDirection)>.97){
  let x=Math.abs(dot(d,right)),y=Math.abs(dot(d,above)),r=Math.hypot(x,y)
  glow=1.7*Math.exp(-r*r*90000)+.42*Math.exp(-r*105)+.13*Math.exp(-r*25)+Math.exp(-y/.024-x*620)+.8*Math.exp(-x/.016-y*620)
 }
 return haze.night.map((v,i)=>mix(mix(v,[.060,.098,.215][i],step(0,.23,h)),[.021,.043,.125][i],step(.12,.75,h))+[.115,.045,.030][i]*Math.exp(-h*17)+[1,.916,.70][i]*glow)
}
// Scattered stars, evenly spread over the upper sky, for renderers that plot points.
export const stars=Array.from({length:1500},(_,i)=>{
 let y=.03+.97*((i*.7548+.31)%1)**1.25,a=i*2.39996+1.7*Math.sin(i*12.9),r=Math.sqrt(Math.max(0,1-y*y))
 return [r*Math.sin(a),y,r*Math.cos(a),.25+.75*((i*.5698)%1)**5]
})

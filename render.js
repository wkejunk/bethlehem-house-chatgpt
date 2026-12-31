import {skyShader,haze} from './sky.js?v=home16'
import {slices,lamps,movable,dot,add,mul,sub,meadow,angelAt,embers,spirits,U,drop} from './model.js?v=home16'
function basis(az,el){
 const a=Math.sin(az),b=Math.cos(az),c=Math.sin(el),d=Math.cos(el)
 return {right:[b,0,-a],up:[-a*c,d,-b*c],front:[a*d,c,b*d]}
}
function perspective(eye,{right,up,front},f,aspect,near,far,shift=0){
 const A=(far+near)/(far-near),B=-2*near*far/(far-near),ahead=mul(front,-1),rows=[right,up,ahead]
 const axes=[mul(right,f/aspect),mul(up,f).map((v,i)=>v+shift*ahead[i]),mul(ahead,A),ahead]
 const matrix=new Float32Array([0,1,2,3].flatMap(i=>axes.map((r,j)=>i<3?r[i]:-dot(eye,r)+(j===2?B:0))))
 const distance=d=>B/(d-A)
 function project(p){
  const rel=sub(p,eye),w=dot(ahead,rel)
  if(w<near)return [4,4,2]
  return [dot(axes[0],rel)/w,dot(axes[1],rel)/w,A+B/w]
 }
 return {rows,front,eye,near,far,A,B,distance,project,matrix,f,aspect,shift}
}
// Parallel rays for the sun's shadow map.
function parallel([az,el,x,y,z,size],depth){
 const {right,up,front}=basis(az,el),rows=[mul(right,2/size),mul(up,2/size),mul(front,-1/depth)]
 return {front,matrix:new Float32Array([0,1,2,3].flatMap(i=>[...rows.map(r=>i<3?r[i]:-dot(r,[x,y,z])),i===3?1:0]))}
}
// The orbit camera stands back far enough for "size" metres to fill the height at the focus.
export function camera([az,el,x,y,z,size],aspect,lens=.5,shift=0){
 const axes=basis(az,el),f=1/Math.tan(lens/2),reach=size/2*f
 return {...perspective(add([x,y,z],mul(axes.front,reach)),axes,f,aspect,Math.min(.6,reach*.1),700,shift),reach}
}
// The interior camera moves along the aisle. Its eye stays at standing height.
export function interiorCamera([az,el,x,y,z],aspect){
 return perspective([x,y,z],basis(az,el),Math.min(1.56,1.75*aspect),aspect,.12,700)
}
// The shepherds' field is lit from the place where the bright figure stands.
const toAngel=sub(angelAt,meadow),angelLight=parallel([Math.atan2(toAngel[0],toAngel[2]),.36,...meadow,25],40)
const crowd=add(meadow,[toAngel[0]*2.1,8,toAngel[2]*2.1])
const vert=`#version 300 es
layout(location=0) in vec3 pos;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 albedo;
layout(location=3) in float surface;
uniform mat4 cam;
out vec3 p,n,c;
invariant gl_Position;
flat out int m;
out float wear;
void main(){
 p=pos;n=normal;c=albedo;m=int(surface);wear=fract(surface);
 gl_Position=cam*vec4(p,1.);
}`
// Six perspective depth views per flame in a single texture atlas.
const casting=`#version 300 es
precision highp float;
precision highp int;
flat in int m;
in float wear;
void main(){if(m==13&&wear>.5)discard;}`
// The broken plaster coat decides its own holes in the main shader, so it stays out of the depth pass.
const depthOnly=casting.replace('m==13&&wear>.5','m==13')
const radial=`#version 300 es
layout(location=0) in vec3 pos;
uniform vec3 origin;
uniform int face;
void main(){
 vec3 v=pos-origin;
 vec3 d=face<2?v.zyx:(face<4?v.xzy:v.xyz);
 float w=(face%2==0)?d.z:-d.z;
 gl_Position=vec4(d.xy,1.014*w-.11076,w);
}`
const glsl=a=>a.map(v=>v.toFixed(4)).join(',')
const frag=`#version 300 es
precision highp float;
precision highp int;
precision highp sampler2DShadow;
in vec3 p,n,c;
flat in int m;
in float wear;
uniform vec3 eye;
uniform float haze;
uniform sampler2DShadow shadow;
uniform sampler2D noiseTex;
uniform mat4 light;
uniform vec3 sun;
uniform bool night;
uniform sampler2DShadow depths;
uniform vec4 flames[5];
uniform float simmer;
uniform vec4 fireside,radiance1,radiance2;
uniform bool field;
float exposed(vec3 v,int row){
 vec3 a=abs(v);
 int axis=a.x>a.y&&a.x>a.z?0:(a.y>a.z?2:4);
 vec3 d=axis==0?v.zyx:(axis==2?v.xzy:v.xyz);
 float q=max(.001,abs(d.z));
 if(q<.12)return 1.;
 vec2 cell=vec2(float(axis+(d.z>=0.?0:1)),float(row));
 vec2 t=d.xy/q*.5+.5;
 float sampleZ=1.007-.05538/max(.01,q-.019-.006*q);
 float val=0.;
 for(int j=0;j<4;j++){
 vec2 jitter=vec2(float(j%2),float(j/2))-.5;
 vec2 st=clamp(t+jitter*.005,vec2(.002),vec2(.998));
 val+=texture(depths,vec3((cell+st)/vec2(6.,5.),sampleZ));
 }
 return val*.25;
}
out vec4 color;
const float FLOOR=${U.toFixed(4)};
const vec3 HAZE_DAY=vec3(${glsl(haze.day)}),HAZE_NIGHT=vec3(${glsl(haze.night)});
// Smooth interpolation keeps the relief free of facets when the camera is close.
float surfaceNoise(vec2 u){
 vec2 t=u-.5,i=floor(t),f=t-i;
 return textureGrad(noiseTex,(i+.5+f*f*(3.-2.*f))/256.,dFdx(u)/256.,dFdy(u)/256.).r-.5;
}
float shade(vec3 norm){
 vec3 uv=(light*vec4(p+norm*.006,1.)).xyz*.5+.5;
 if(any(greaterThan(abs(uv.xy-.5),vec2(.496))))return 1.;
 float s=0.;
 vec2 d=vec2(.00061,0);
 for(int i=0;i<12;i++){
 s+=texture(shadow,vec3(uv.xy+d*sqrt(float(i)+.12),uv.z-.00024));
 d=mat2(-.737,.675,-.675,-.737)*d;
 }
 return s/12.;
}
float cellHash(vec2 q){return fract(sin(dot(q,vec2(41.3,289.1)))*4758.5);}
// Fieldstones laid in mud, seen where the plaster has fallen away.
vec2 fieldstone(vec2 u){
 u*=vec2(3.1,4.6);
 vec2 cell=floor(u),q=u-cell;
 float near=9.,next=9.,id=0.;
 for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){
  vec2 k=vec2(i,j),o=vec2(cellHash(cell+k),cellHash(cell+k+17.))*.62+.19;
  float d=length((k+o-q)*vec2(.86,1.));
  if(d<near){next=near;near=d;id=cellHash(cell+k+5.);}else if(d<next)next=d;
 }
 return vec2(smoothstep(.03,.17,next-near),id);
}
// Lamp smoke and cooking fires blacken whatever stands above them.
float soot(vec3 q){
 float s=0.;
 for(int i=0;i<4;i++){
  vec3 d=q-flames[i].xyz;
  if((q.y>FLOOR-.04)!=(flames[i].y>FLOOR-.04))continue;
  s+=.50*exp(-dot(d.xz,d.xz)*1.7)*smoothstep(.08,.75,d.y);
 }
 if(q.y<FLOOR-.08){
  vec2 wallward=(q.xz-vec2(-3.78,.6))/vec2(.55,.62);
  s+=.72*exp(-dot(wallward,wallward))*smoothstep(.35,1.15,q.y)*(1.-.35*smoothstep(FLOOR-1.14,FLOOR-.14,q.y));
  vec2 above=q.xz-vec2(-.43,.46);
  s+=.6*exp(-dot(above,above)*.8)*smoothstep(FLOOR-1.14,FLOOR-.34,q.y);
 }
 return min(s,.8);
}
vec3 relief(vec3 norm,float height){
 vec3 px=dFdx(p),py=dFdy(p);
 vec3 r1=cross(py,norm),r2=cross(norm,px);
 float det=dot(px,r1);
 vec3 g=sign(det)*(dFdx(height)*r1+dFdy(height)*r2);
 return normalize(abs(det)*norm-g+norm*1e-9);
}
void main(){
 if(m==10){color=vec4(c,1.);return;}
 vec3 norm=normalize(n);
 // Small rings break the surface of the stew. The clock stops in reduced motion.
 float ring=0.;
 if(m==11&&norm.y>.75){
  for(int j=0;j<8;j++){
   float k=float(j),age=fract(simmer*.75+k*.382);
   vec2 seed=vec2(-.432,.46)+.115*vec2(cos(k*2.4),sin(k*2.4));
   float r=distance(seed,p.xz);
   ring+=max(0.,1.-abs(r-.035*age)*280.)*(1.-age);
  }
 }
 if(m==7&&norm.y<0.)norm=-norm;
 vec2 u=abs(norm.y)>.68?p.xz:(abs(norm.x)>.7?p.zy:p.xy);
 vec2 v=u+vec2(p.y+p.z,p.x-p.y)*.019;
 float fine=surfaceNoise(v*187.);
 float rough=surfaceNoise(v*17.)*.14+surfaceNoise(v*59.)*.129+fine*.18;
 float mottling=surfaceNoise(v*2.4)*.12+surfaceNoise(v*5.4)*.11;
 float tex=mottling+rough;
 if(m==1)tex*=.64;
 vec2 plank=abs(n.y)>.72?u:(abs(n.x)>.75?p.yz:p.xy);
 if(m==2&&wear>.05){
  // Run the figure of the wood along the trunk or board.
  vec3 s=abs(n);
  plank=wear<.25?vec2(p.x,s.y>s.z?p.z:p.y):(wear<.55?vec2(p.y,s.x>s.z?p.z:p.x):vec2(p.z,s.x>s.y?p.y:p.x));
 }
 if(m==2){
 vec2 t=plank;
 float k=surfaceNoise(t*vec2(3,35)+surfaceNoise(4.*v)*1.9);
 tex=surfaceNoise(t*vec2(2,112))*.34+k*.47+fine*.27;
 }
 if(m==3)tex=rough*.53+surfaceNoise(u*vec2(3,130))*.124;
 if(m==4)tex=rough*.55+surfaceNoise(v*vec2(4,155))*.11+surfaceNoise(v*vec2(129,3))*.09;
 if(m==5)tex=mottling*.8+rough*.85;
 if(m==14)tex=rough*.05+mottling*.10;
 vec3 albedo=c;
 float height=0.;
 bool clay=m==1||m==13;
 if(clay){
  // Sweeps of the hand, hairline cracks and rain runs in the mud plaster.
  float sweep=surfaceNoise(v*vec2(3.1,9.)+2.5*surfaceNoise(v*1.7));
  float broken=wear+surfaceNoise(v*15.)*.30+surfaceNoise(v*47.)*.13;
  if(m==13&&broken>.55)discard;
  height=sweep*.030+surfaceNoise(v*24.)*.011+surfaceNoise(v*5.)*.030;
  tex=tex*.75+sweep*.17;
  float crack=(1.-smoothstep(.004,.024,abs(surfaceNoise(v*4.3+surfaceNoise(v*19.)*.25))))*smoothstep(.05,.13,surfaceNoise(v*1.3+31.));
  tex-=crack*.33;
  if(abs(norm.y)<.5)tex-=.20*smoothstep(.04,.26,surfaceNoise(vec2((u.x)*11.,p.y*.55)))*smoothstep(.0,.2,surfaceNoise(u*1.1+9.)+.12);
  if(m==1&&abs(norm.y)<.7){
   float bare=smoothstep(.55,.585,broken);
   vec2 stone=fieldstone(u+surfaceNoise(u*3.)*.07);
   vec3 rubble=mix(vec3(.34,.25,.17),mix(vec3(.62,.51,.38),vec3(.78,.68,.53),stone.y),stone.x);
   albedo=mix(albedo,rubble,bare);
   height=mix(height,stone.x*.035-.03,bare);
  }
  // The broken lip of the plaster is raw and catches the light.
  albedo*=1.-.30*smoothstep(.47,.545,broken)*(1.-smoothstep(.55,.60,broken));
  albedo=mix(albedo,albedo*vec3(1.16,1.13,1.08),smoothstep(.38,.46,broken)*(1.-smoothstep(.46,.52,broken)));
 }
 if(m==0){
  height=surfaceNoise(v*13.)*.022+surfaceNoise(v*41.)*.008;
  albedo*=mix(vec3(1.),vec3(.80,.76,.68),smoothstep(-.02,.22,surfaceNoise(v*2.1+7.)));
 }
 if(m==2){
  // Dry timber turns grey and splits along the grain.
  vec2 g=plank;
  float grey=smoothstep(-.12,.2,surfaceNoise(g*2.3+3.));
  albedo=mix(albedo,vec3(dot(albedo,vec3(.36,.42,.22)))*vec3(1.09,1.03,.95),.55*grey);
  tex=tex*1.1-.27*smoothstep(.17,.27,surfaceNoise(vec2(g.x*2.2,g.y*47.)));
 }
 if(m==3&&wear>.2)albedo*=mix(vec3(1.),vec3(.70,.65,.60),smoothstep(-.03,.24,surfaceNoise(v*6.)));
 if(m==4)albedo*=1.-.13*smoothstep(.0,.25,surfaceNoise(v*2.7));
 if(clay||m==0||m==2){
  // Dust and trodden dirt gather near each floor.
  float floorAt=p.y>FLOOR+.02&&abs(p.x)<3.95&&p.z>-3.6&&p.z<2.55?FLOOR+.08:0.;
  albedo*=mix(vec3(1.),vec3(.70,.62,.52),.55*(1.-smoothstep(0.,.42,p.y-floorAt+surfaceNoise(u*5.)*.25))*step(abs(norm.y),.7));
 }
 if(m!=6&&m!=7&&m!=9&&m!=12&&p.y<${(5.35-drop).toFixed(3)}&&length(p.xz)<6.)albedo*=mix(vec3(1.),vec3(.20,.165,.14),soot(p)*(.75+surfaceNoise(v*3.)*.9));
 float far=length(p-eye);
 if(m==12){
  // Bare earth close by. Farther out, low stone walls hold up the terraces.
  float slope=1.-norm.y;
  tex=mottling*1.1+rough*.75*(1.-smoothstep(20.,70.,far));
  tex+=surfaceNoise(p.xz*.23)*.30+surfaceNoise(p.xz*.9)*.13;
  float steps=(p.y+surfaceNoise(p.xz*.037)*7.+surfaceNoise(p.xz*.13)*2.)/2.3,band=fract(steps),edge=max(fwidth(steps),.02);
  float reach=smoothstep(55.,95.,length(p.xz))*smoothstep(45.,95.,far)*smoothstep(-.09,.07,surfaceNoise(p.xz*.029+13.))*(1.-smoothstep(.35,.8,edge))*smoothstep(.012,.06,slope);
  float riser=smoothstep(0.,edge+.02,band)*(1.-smoothstep(.15,.15+edge*1.5,band));
  albedo=mix(albedo,vec3(.45,.39,.30)*(1.+surfaceNoise(vec2(p.x+p.z,p.y*2.))*.5),riser*reach*.62);
  albedo=mix(albedo,albedo*1.13,smoothstep(.5,.95,band)*reach);
  height=(surfaceNoise(p.xz*3.1)*.09+surfaceNoise(p.xz*13.)*.024)*(1.-smoothstep(12.,45.,far));
 }
 if(m==8&&norm.y>.7){
  // Still water: faint ripples, and more sky the flatter you look across it.
  norm=relief(norm,(surfaceNoise(p.xz*9.)+.5*surfaceNoise(p.xz*21.+7.))*.012);
  float glance=pow(1.-max(0.,dot(normalize(eye-p),norm)),2.5);
  albedo=mix(albedo,vec3(.80,.86,.88),.07+.65*glance);
  tex*=.25;
 }
 if(height!=0.)norm=relief(norm,height*(1.-smoothstep(16.,40.,far)));
 float a=max(dot(norm,sun),0.);
 float shadowVal=shade(norm);
 float sky=norm.y*.5+.5;
 // Light softens as it passes through skin.
 if(m==14)a=max(0.,(dot(norm,sun)+.28)/1.28);
 vec3 ambient=mix(vec3(.41,.30,.225),vec3(.77,.746,.737),sky);
 float lightness=(m==7?.59+a*.47:a);
 vec3 radiance=ambient+vec3(.448,.395,.312)*shadowVal*lightness;
 if(m==7)tex*=.35;
 if(night){
 vec3 base=vec3(.205,.268,.405)*(.62+.38*sky+(field?.55:.48*shadowVal*a));
 vec3 bounce=vec3(0.);
 for(int i=0;i<5;i++){
 if(flames[i].w==0.)continue;
 vec3 d=flames[i].xyz-p;
 float r2=dot(d,d);
 if(r2>30.)continue;
 float diff=dot(norm,normalize(d));
 diff=m==14?max(0.,(diff+.28)/1.28):max(0.,diff);
 float lit=exposed(-d+norm*.012,i);
 float power=flames[i].w*(.09+lit*(.22+diff*1.03))/(.39+r2);
 bounce+=vec3(1.69,.94,.365)*power*(1.-smoothstep(12.,30.,r2));
 }
 // Lamplight thrown back by the stone brings out the faces bent over the manger.
 // It fades with distance and stays indoors, so it leaves no edge on the front wall.
 float glow=field||p.y>FLOOR-.24?0.:(1.-smoothstep(.9,1.6,length(p-vec3(1.,.9,.6))))*(1.-smoothstep(2.15,2.45,p.z));
 if(glow>0.){
  vec3 d=vec3(1.75,1.35,2.05)-p;
  bounce+=glow*vec3(1.5,.92,.46)*(flames[0].w+flames[1].w)*.105*(.25+max(0.,dot(norm,normalize(d))))/(.35+dot(d,d));
 }
 vec3 white=vec3(0.);
 if(field){
  vec3 d=fireside.xyz-p;
  float r2=dot(d,d),diff=dot(norm,normalize(d));
  diff=m==14?max(0.,(diff+.28)/1.28):max(0.,diff);
  bounce+=vec3(1.69,.80,.27)*fireside.w*(.10+diff)*3.1/(.9+r2)*(1.-smoothstep(40.,90.,r2));
  // The bright figure casts shadows. The company behind it gives a broad, softer light.
  d=radiance1.xyz-p;r2=dot(d,d);diff=dot(norm,normalize(d));
  diff=m==14?max(0.,(diff+.2)/1.2):max(0.,diff);
  white+=vec3(.94,.97,1.)*radiance1.w*(.10+.90*diff*shadowVal)*30./(12.+r2);
  d=radiance2.xyz-p;r2=dot(d,d);diff=max(0.,dot(norm,normalize(d)));
  white+=vec3(.90,.95,1.)*radiance2.w*(.12+.62*diff)*190./(150.+r2);
 }
 vec3 value=albedo*(1.+tex);
 vec3 warm=1.1*(1.-exp(-bounce*value*1.16));
 color=vec4(min(vec3(1.),value*base+warm+1.12*(1.-exp(-white*value*1.25))),1.);
 if(m==9)color=vec4(1.,.92,.55,1.);
 }else color=vec4(albedo*radiance*(1.+tex),1.);
 color.rgb+=vec3(.86,.48,.13)*ring;
 // Distance softens the hills toward the colour of the horizon.
 float air=1.-exp(-max(0.,far-haze)/(field?330.:night?150.:190.));
 color.rgb=mix(color.rgb,night?HAZE_NIGHT:HAZE_DAY,air*.93);
 // Local ember light on the bread and the inner wall of the tabun.
 if(p.y<.43&&p.y>.18&&distance(p.xz,vec2(-2.285,.302))<.34){
  color.rgb+=vec3(.48,.24,.075)*c*(1.-smoothstep(.24,.43,p.y));
 }
}`
// Pure light: dense at the heart, dissolving toward the outline.
const spirit=`#version 300 es
precision highp float;
precision highp int;
in vec3 p,n,c;
flat in int m;
in float wear;
uniform vec3 eye;
uniform float power,clock;
out vec4 color;
void main(){
 float face=abs(dot(normalize(n),normalize(eye-p)));
 float shimmer=.94+.06*sin(p.y*7.-clock*2.1+sin(p.x*5.+clock));
 color=vec4(vec3(.98,.99,1.)*power*shimmer*(.03+.60*pow(face,2.3))*smoothstep(.0,.42,wear),0.);
}`
const screen=`#version 300 es
out vec2 uv;
void main(){
 uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
 gl_Position=vec4(uv*2.-1.,0,1);
}`
const finish=`#version 300 es
precision highp float;
precision highp sampler2D;
uniform sampler2D pic,depth;
uniform bool night;
uniform vec3 right,up,ahead;
uniform vec3 lens;
uniform float reach;
uniform vec2 span,depthAB;
uniform vec4 glow[6];
uniform vec4 halo[13],haloBase[13];
uniform int halos;
in vec2 uv;
out vec4 result;
${skyShader}
float hash(vec2 p){return fract(52.982*fract(.06711056*p.x+.00583715*p.y));}
float ht(vec2 v){
 float d=texture(depth,v).r*2.-1.;
 return -depthAB.y/(d-depthAB.x);
}
vec3 normal(vec2 v,float z,vec2 span){
 vec2 e=1./vec2(textureSize(depth,0));
 float l=z-ht(v-vec2(e.x,0)),r=ht(v+vec2(e.x,0))-z,b=z-ht(v-vec2(0,e.y)),t=ht(v+vec2(0,e.y))-z;
 return normalize(vec3(-vec2(abs(l)<abs(r)?l:r,abs(b)<abs(t)?b:t)/(span*e),1.));
}
void main(){
 // Work from texel centres, so sloping ground does not shade itself in stripes.
 vec2 texels=vec2(textureSize(depth,0)),here=(floor(uv*texels)+.5)/texels;
 float z=ht(here),rng=hash(gl_FragCoord.xy);
 vec2 ndc=uv*2.-1.;
 vec3 ray=ahead+right*ndc.x*lens.x+up*(ndc.y-lens.z)*lens.y;
 bool open=texture(depth,uv).r>=1.;
 // Keep the contact shading the same size in metres at every distance.
 vec2 local=reach>0.?span*max(.15,-z/reach):span;
 vec3 n=normal(here,z,local);
 float oc=0.;
 float f=rng*6.283;
 vec2 d=vec2(cos(f),sin(f));
 for(int j=0;j<28;j++){
 float r=(float(j)+rng)/28.;
 vec2 off=d*(.009+.62*r*r);
 vec2 samp=(floor((here+off/local)*texels)+.5)/texels;
 vec3 delta=vec3((samp-here)*local,ht(samp)-z);float L=length(delta);
 oc+=max(dot(n,delta)-.004,0.)/(L+.002)*(1.-smoothstep(.01,1.15,L));
 d=mat2(-.737,.675,-.675,-.737)*d;
 }
 vec4 seen=texture(pic,uv);
 vec3 c=seen.rgb;
 oc*=1.-smoothstep(30.,70.,-z);
 if(open)oc=0.;
 if(seen.a<.999)c+=(1.-seen.a)*skyColor(normalize(ray),night,2.*lens.y/float(textureSize(depth,0).y));
 c*=1.-vec3(.84,.92,1.)*min(.62,oc*.091);
 c+=.014*(rng-.5);
 c*=1.016-.077*dot(uv-.5,uv-.5);
 for(int i=0;i<6;i++){
 if(glow[i].w==0.)continue;
 vec2 center=glow[i].xy;
 float dist=length((uv-center)*span)*(reach>0.?clamp(-glow[i].z/reach,.5,4.):1.);
 if(dist>.88||any(greaterThan(abs(center-.5),vec2(.5))))continue;
 float visible=1.-smoothstep(.08,.19,ht(center)-glow[i].z);
 float g=exp(-dist*7.4)*.57+exp(-dist*32.)*1.8;
 c+=vec3(1.,.56,.168)*g*visible*glow[i].w;
 }
 // A soft bloom follows the upright line of each bright figure.
 vec3 shine=vec3(0.);
 for(int i=0;i<halos;i++){
  if(halo[i].w<=0.||halo[i].z<=0.)continue;
  vec2 a=haloBase[i].xy,b=halo[i].xy,s=span*halo[i].z/max(.01,reach);
  vec2 q=(uv-a)*s,l=(b-a)*s;
  float d=length(q-l*clamp(dot(q,l)/max(1e-5,dot(l,l)),0.,1.));
  shine+=vec3(.90,.95,1.)*halo[i].w*(.85*exp(-d*d*20.)+.42*exp(-d*3.0)+.085*exp(-d*.6));
 }
 c=1.-(1.-min(c,vec3(1.)))*exp(-shine*1.35);
 result=vec4(c,1.);
}`
export function renderer(canvas){
 const g=canvas.getContext('webgl2',{alpha:false,preserveDrawingBuffer:true,antialias:false})
 if(!g)throw Error('This model needs WebGL 2. Please enable hardware acceleration or open it in a recent version of Safari or Chrome.')
 function prog(v,f){
 let pr=g.createProgram()
 for(let [s,type] of [[v,g.VERTEX_SHADER],[f,g.FRAGMENT_SHADER]]){
 let sh=g.createShader(type);g.shaderSource(sh,s);g.compileShader(sh)
 if(!g.getShaderParameter(sh,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(sh))
 g.attachShader(pr,sh)
 }
 g.linkProgram(pr);if(!g.getProgramParameter(pr,g.LINK_STATUS))throw Error(g.getProgramInfoLog(pr))
 return pr
 }
 const main=prog(vert,frag),sunProg=prog(vert,casting),post=prog(screen,finish),depthProg=prog(vert,depthOnly)
 const attr=(pr,key)=>g.getUniformLocation(pr,key),mat=(pr,key,value)=>g.uniformMatrix4fv(attr(pr,key),false,value)
 const spiritProg=prog(vert,spirit)
 const candleProg=prog(radial,'#version 300 es\nprecision highp float;void main(){}')
 const vaos={},buffers={}
 function load(k){
 const data=slices[k],vao=vaos[k]=g.createVertexArray();g.bindVertexArray(vao)
 let buffer=buffers[k]=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,buffer);g.bufferData(g.ARRAY_BUFFER,data,g.STATIC_DRAW)
 for(let i=0;i<4;i++){g.enableVertexAttribArray(i);g.vertexAttribPointer(i,i==3?1:3,g.FLOAT,false,40,12*i)}
 }
 // Each part is sent to the graphics chip when it is first drawn.
 g.bindVertexArray(null)
 const T=g.TEXTURE_2D,F=g.FRAMEBUFFER
 function texture(linear=false,wrap=false){
 let t=g.createTexture();g.bindTexture(T,t)
 for(let a of [g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(T,a,linear?g.LINEAR:g.NEAREST)
 for(let a of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(T,a,wrap?g.REPEAT:g.CLAMP_TO_EDGE)
 return t
 }
 let noise=texture(true,true),values=new Uint8Array(65536)
 for(let i=0;i<values.length;i++)values[i]=Math.floor(Math.random()*256)
 g.texImage2D(T,0,g.R8,256,256,0,g.RED,g.UNSIGNED_BYTE,values)
 g.generateMipmap(T);g.texParameteri(T,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR)
 function target(shadow=false){
 let f=g.createFramebuffer();g.bindFramebuffer(F,f)
 let z=texture(shadow)
 if(shadow)g.texParameteri(T,g.TEXTURE_COMPARE_MODE,g.COMPARE_REF_TO_TEXTURE)
 g.framebufferTexture2D(F,g.DEPTH_ATTACHMENT,T,z,0)
 let c
 if(!shadow){c=texture(true);g.framebufferTexture2D(F,g.COLOR_ATTACHMENT0,T,c,0)}
 else {g.drawBuffers([g.NONE]);g.readBuffer(g.NONE)}
 let w,h
 return {z,c,use(W,H){
 g.bindFramebuffer(F,f)
 if(W!=w||H!=h){
 w=W;h=H;g.bindTexture(T,z);g.texImage2D(T,0,g.DEPTH_COMPONENT24,w,h,0,g.DEPTH_COMPONENT,g.UNSIGNED_INT,null)
 if(c){g.bindTexture(T,c);g.texImage2D(T,0,g.RGBA8,w,h,0,g.RGBA,g.UNSIGNED_BYTE,null)}
 if(g.checkFramebufferStatus(F)!=g.FRAMEBUFFER_COMPLETE)throw Error('Render buffer unavailable')
 }
 g.viewport(0,0,w,h);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT)
 }}
 }
 let points=target(true),geometry='',atlas=target(true),scene=target(),prev='',sun=parallel([-.68,.855,0,1.5,0,19],21)
 function bind(pr,k,t,i){
 g.activeTexture(g.TEXTURE0+i);g.bindTexture(T,t);g.uniform1i(attr(pr,k),i)
 }
 function draw(visible){
 for(let k of visible){if(!vaos[k])load(k);g.bindVertexArray(vaos[k]);g.drawArrays(g.TRIANGLES,0,slices[k].length/10)}
 g.bindVertexArray(null)
 }
 points.use(6,5)
 return function render(cam,visible,size,moving,state={}){
 const {night=false,power=[],pose='',herd='',field=null,clock=0}=state
 let lit=lamps.map((p,i)=>[...p,night&&visible.includes('fire'+i)?power[i]:0])
 let lightUV=lit.map(([x,y,z,k])=>{let [a,b,d]=cam.project([x,y,z]);return [(a+1)/2,(b+1)/2,-cam.distance(d),k]})
 for(let key of [...Object.keys(movable),...['flock','fold','departing'].filter(k=>visible.includes(k))]){
 if(!buffers[key])load(key)
 g.bindBuffer(g.ARRAY_BUFFER,buffers[key])
 g.bufferSubData(g.ARRAY_BUFFER,0,slices[key])
 }
 let solid=visible.filter(k=>k!=='ground'&&k!=='landscape'&&!k.startsWith('fire')&&!['pasture','campfire','angel','host'].includes(k))
 const lamp=field?angelLight:sun,casters=field?solid.filter(k=>['camp','watchers','departing','fold'].includes(k)):solid
 let stamp=solid.join()+pose,cast=stamp+herd+!!field
 let w=canvas.width,h=canvas.height,scale=moving?.76:Math.min(1.5,2650/Math.max(w,h))
 g.clearColor(0,0,0,0)
 g.enable(g.DEPTH_TEST)
 if(cast!==prev){
 atlas.use(2048,2048);g.useProgram(sunProg);mat(sunProg,'cam',lamp.matrix)
 draw(casters);prev=cast
 }
 if(night&&geometry!==stamp){
 const res=256
 points.use(6*res,5*res)
 g.useProgram(candleProg)
 for(let i=0;i<5;i++){
 if(!visible.includes('lamp'+i))continue
 g.uniform3fv(attr(candleProg,'origin'),lamps[i])
 for(let side=0;side<6;side++){
 g.viewport(side*res,i*res,res,res)
 g.uniform1i(attr(candleProg,'face'),side)
 // The animals move all the time, so they receive lamplight without casting it.
 draw(solid.filter(k=>k!='olive'&&!['setting','flock','camp','watchers','departing','fold'].includes(k)))
 }
 }
 geometry=stamp
 }
 scene.use(Math.round(w*scale),Math.round(h*scale))
 g.useProgram(main);mat(main,'cam',cam.matrix);mat(main,'light',lamp.matrix);g.uniform3fv(attr(main,'sun'),sun.front)
 g.uniform1i(attr(main,'night'),night?1:0);g.uniform3fv(attr(main,'eye'),cam.eye)
 // Long lenses stand far back. Start the haze beyond the house itself.
 g.uniform1f(attr(main,'haze'),Math.max(26,(cam.reach||0)+12))
 g.uniform4fv(attr(main,'flames[0]'),lit.flat())
 g.uniform1f(attr(main,'simmer'),state.simmer||0)
 g.uniform1i(attr(main,'field'),field?1:0)
 if(field){
  g.uniform4f(attr(main,'fireside'),...embers,field.fire)
  g.uniform4f(attr(main,'radiance1'),angelAt[0],angelAt[1]+1.1,angelAt[2],field.angel)
  g.uniform4f(attr(main,'radiance2'),...crowd,field.host)
 }
 bind(main,'depths',points.z,2)
 bind(main,'shadow',atlas.z,0);bind(main,'noiseTex',noise,1)
 // Lay down the depth of the scene first. The costly surface shading then runs once for each point on screen.
 const shown=visible.filter(k=>k!=='angel'&&k!=='host')
 g.useProgram(depthProg);mat(depthProg,'cam',cam.matrix);g.colorMask(false,false,false,false);draw(shown);g.colorMask(true,true,true,true)
 g.useProgram(main);g.depthFunc(g.LEQUAL);draw(shown);g.depthFunc(g.LESS)
 if(field&&field.angel+field.host>0){
 g.useProgram(spiritProg);mat(spiritProg,'cam',cam.matrix);g.uniform3fv(attr(spiritProg,'eye'),cam.eye);g.uniform1f(attr(spiritProg,'clock'),clock)
 g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE);g.depthMask(false)
 for(let k of ['angel','host'])if(field[k]>0){g.uniform1f(attr(spiritProg,'power'),field[k]);draw([k])}
 g.depthMask(true);g.disable(g.BLEND)
 }
 g.disable(g.DEPTH_TEST);g.bindFramebuffer(F,null);g.viewport(0,0,w,h)
 g.useProgram(post);bind(post,'pic',scene.c,0);bind(post,'depth',scene.z,1)
 g.uniform1i(attr(post,'night'),night?1:0)
 for(let [i,k] of ['right','up','ahead'].entries())g.uniform3fv(attr(post,k),cam.rows[i])
 g.uniform3f(attr(post,'lens'),cam.aspect/cam.f,1/cam.f,cam.shift)
 g.uniform1f(attr(post,'reach'),cam.reach||0)
 // Fire and figures of light glow through the lens.
 const onScreen=(q,k)=>{let [a,b,d]=cam.project(q);return [(a+1)/2,(b+1)/2,a===4&&b===4?0:cam.distance(d),k]}
 const blaze=onScreen(embers,field?.fire||0);blaze[2]*=-1;if(!blaze[2])blaze[3]=0
 g.uniform4fv(attr(post,'glow[0]'),[...lightUV.flat(),...blaze])
 const shining=field?['angel','host'].flatMap(k=>field[k]>0?spirits[k].map(q=>[...q,field[k]]):[]):[]
 g.uniform1i(attr(post,'halos'),shining.length)
 if(shining.length){
 g.uniform4fv(attr(post,'halo[0]'),shining.flatMap(([x,y,z,s,k])=>onScreen([x,y+1.55*s,z],k)))
 g.uniform4fv(attr(post,'haloBase[0]'),shining.flatMap(([x,y,z,s,k])=>onScreen([x,y+.35*s,z],k)))
 }
 g.uniform2f(attr(post,'depthAB'),cam.A,cam.B)
 g.uniform2f(attr(post,'span'),size*w/h,size)
 g.drawArrays(g.TRIANGLES,0,3)
 }
}

import {nightSky} from './sky.js'
import {slices,lamps,movable,dot,cross,unit,mul,sub} from './model.js?v=home4'
export function camera([az,el,x,y,z,size],aspect,depth=40,dy=0){
 let a=Math.sin(az),b=Math.cos(az),c=Math.sin(el),d=Math.cos(el)
 let right=[b,0,-a],up=[-a*c,d,-b*c],front=[a*d,c,b*d],focus=[x,y,z]
 let rows=[mul(right,2/(size*aspect)),mul(up,2/size),mul(front,-1/depth)]
 let matrix=new Float32Array([0,1,2,3].flatMap(i=>[...rows.map((row,j)=>i<3?row[i]:-dot(row,focus)+(j===1?dy:0)),i===3?1:0]))
 function project(p){return rows.map((r,i)=>dot(r,sub(p,focus))+(i===1?dy:0))}
 return {matrix,project,front,rows}
}
// The interior camera moves along the aisle. Its eye stays at standing height.
export function interiorCamera([az,el,x,y,z],aspect){
 const {rows,front}=camera([az,el,0,0,0,2],1,1)
 const eye=[x,y,z],near=.12,far=40,f=Math.min(1.56,1.75*aspect)
 const A=(far+near)/(far-near),B=-2*near*far/(far-near)
 const axes=[mul(rows[0],f/aspect),mul(rows[1],f),mul(rows[2],A),rows[2]]
 const matrix=new Float32Array([0,1,2,3].flatMap(i=>axes.map((r,j)=>i<3?r[i]:-dot(eye,r)+(j===2?B:0))))
 const distance=d=>B/(d-A)
 function project(p){
  const rel=sub(p,eye),w=dot(rows[2],rel)
  if(w<near)return [4,4,2]
  return [dot(axes[0],rel)/w,dot(axes[1],rel)/w,A+B/w]
 }
 return {rows,front,eye,near,A,B,distance,project,matrix,f}
}
const vert=`#version 300 es
layout(location=0) in vec3 pos;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 albedo;
layout(location=3) in float surface;
uniform mat4 cam;
out vec3 p,n,c;
flat out int m;
void main(){
 p=pos;n=normal;c=albedo;m=int(surface);
 gl_Position=cam*vec4(p,1.);
}`
// Six perspective depth views per flame in a single texture atlas.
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
const frag=`#version 300 es
precision highp float;
precision highp int;
precision highp sampler2DShadow;
in vec3 p,n,c;
flat in int m;
uniform sampler2DShadow shadow;
uniform sampler2D noiseTex;
uniform mat4 light;
uniform vec3 sun;
uniform bool night;
uniform sampler2DShadow depths;
uniform vec4 flames[5];
uniform float simmer;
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
float surfaceNoise(vec2 u){return texture(noiseTex,u/256.).r-.5;}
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
 if(m==2){
 vec2 t=abs(n.y)>.72?u:(abs(n.x)>.75?p.yz:p.xy);
 float k=surfaceNoise(t*vec2(3,35)+surfaceNoise(4.*v)*1.9);
 tex=surfaceNoise(t*vec2(2,112))*.34+k*.47+fine*.27;
 }
 if(m==3)tex=rough*.53+surfaceNoise(u*vec2(3,130))*.124;
 if(m==4)tex=rough*.68+surfaceNoise(v*vec2(4,155))*.23+surfaceNoise(v*vec2(129,3))*.18;
 if(m==5)tex=mottling*.8+rough*.85;
 float a=max(dot(norm,sun),0.);
 float shadowVal=shade(norm);
 float sky=norm.y*.5+.5;
 vec3 ambient=mix(vec3(.41,.30,.225),vec3(.77,.746,.737),sky);
 float lightness=(m==7?.59+a*.47:a);
 vec3 radiance=ambient+vec3(.448,.395,.312)*shadowVal*lightness;
 if(m==6){
 float rad=length(max(abs(p.xz-vec2(0,.4))-vec2(4.35,4.13),vec2(0)));
 float mask=1.-smoothstep(0.,2.3,rad);
 radiance=mix(vec3(1.),vec3(.70,.65,.58),.88*(1.-shadowVal));
 radiance*=1.-.225*exp(-rad*2.9);
 tex=tex*(.07+mask*.58);
 }
 if(m==7)tex*=.35;
 if(night){
 vec3 base=m==6?vec3(.085,.121,.193)*(1.-.30*(1.-shadowVal)):vec3(.16,.218,.346)*(.62+.38*sky+.48*shadowVal*a);
 vec3 bounce=vec3(0.);
 for(int i=0;i<5;i++){
 if(flames[i].w==0.)continue;
 vec3 d=flames[i].xyz-p;
 float r2=dot(d,d);
 if(r2>30.)continue;
 float diff=max(0.,dot(norm,normalize(d)));
 float lit=exposed(-d+norm*.012,i);
 float power=flames[i].w*(.09+lit*(.22+diff*1.03))/(.39+r2);
 bounce+=vec3(1.69,.94,.365)*power*(1.-smoothstep(12.,30.,r2));
 }
 vec3 value=c*(1.+tex);
 vec3 warm=1.1*(1.-exp(-bounce*value*1.16));
 color=vec4(min(vec3(1.),value*base+warm),m==6?0.:1.);
 if(m==9)color=vec4(1.,.92,.55,1.);
 }else color=vec4(c*radiance*(1.+tex),1.);
 color.rgb+=vec3(.86,.48,.13)*ring;
 // Local ember light on the bread and the inner wall of the tabun.
 if(p.y<.43&&p.y>.18&&distance(p.xz,vec2(-2.285,.302))<.34){
  color.rgb+=vec3(.48,.24,.075)*c*(1.-smoothstep(.24,.43,p.y));
 }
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
uniform sampler2D pic,depth,backdrop;
uniform bool useSky;
uniform vec2 span,depthAB;
uniform vec4 glow[5];
in vec2 uv;
out vec4 result;
float hash(vec2 p){return fract(52.982*fract(.06711056*p.x+.00583715*p.y));}
float ht(vec2 v){
 float d=texture(depth,v).r*2.-1.;
 return depthAB.y==0.?-40.*d:-depthAB.y/(d-depthAB.x);
}
vec3 normal(vec2 v,float z){
 vec2 e=1./vec2(textureSize(depth,0));
 float l=z-ht(v-vec2(e.x,0)),r=ht(v+vec2(e.x,0))-z,b=z-ht(v-vec2(0,e.y)),t=ht(v+vec2(0,e.y))-z;
 return normalize(vec3(-vec2(abs(l)<abs(r)?l:r,abs(b)<abs(t)?b:t)/(span*e),1.));
}
void main(){
 float z=ht(uv),rng=hash(gl_FragCoord.xy);
 vec3 n=normal(uv,z);
 float oc=0.;
 float f=rng*6.283;
 vec2 d=vec2(cos(f),sin(f));
 for(int j=0;j<28;j++){
 float r=(float(j)+rng)/28.;
 vec2 off=d*(.009+.62*r*r);
 vec2 samp=uv+off/span;
 vec3 delta=vec3(off,ht(samp)-z);float L=length(delta);
 oc+=max(dot(n,delta)-.004,0.)/(L+.002)*(1.-smoothstep(.01,1.15,L));
 d=mat2(-.737,.675,-.675,-.737)*d;
 }
 vec3 c=texture(pic,uv).rgb;
 c*=1.-vec3(.84,.92,1.)*min(.62,oc*.091);
 c+=.014*(rng-.5);
 c*=1.016-.077*dot(uv-.5,uv-.5);
 for(int i=0;i<5;i++){
 if(glow[i].w==0.)continue;
 vec2 center=glow[i].xy;
 float dist=length((uv-center)*span);
 if(dist>.88||any(greaterThan(abs(center-.5),vec2(.5))))continue;
 float visible=1.-smoothstep(.08,.19,ht(center)-glow[i].z);
 float g=exp(-dist*7.4)*.57+exp(-dist*32.)*1.8;
 c+=vec3(1.,.56,.168)*g*visible*glow[i].w;
 }
 if(useSky){
 vec4 skyColor=texture(backdrop,vec2(uv.x,1.-uv.y));
 c=mix(c,skyColor.rgb,skyColor.a*(1.-texture(pic,uv).a));
 }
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
 const main=prog(vert,frag),sunProg=prog(vert,'#version 300 es\nprecision highp float;void main(){}'),post=prog(screen,finish)
 const attr=(pr,key)=>g.getUniformLocation(pr,key),mat=(pr,key,value)=>g.uniformMatrix4fv(attr(pr,key),false,value)
 const candleProg=prog(radial,'#version 300 es\nprecision highp float;void main(){}')
 const vaos={},buffers={}
 for(let [k,data] of Object.entries(slices)){
 const vao=vaos[k]=g.createVertexArray();g.bindVertexArray(vao)
 let buffer=buffers[k]=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,buffer);g.bufferData(g.ARRAY_BUFFER,data,g.STATIC_DRAW)
 for(let i=0;i<4;i++){g.enableVertexAttribArray(i);g.vertexAttribPointer(i,i==3?1:3,g.FLOAT,false,40,12*i)}
 }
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
 let points=target(true),geometry='',atlas=target(true),scene=target(),prev='',sun=camera([-.68,.855,0,1.5,0,19],1,21)
 function bind(pr,k,t,i){
 g.activeTexture(g.TEXTURE0+i);g.bindTexture(T,t);g.uniform1i(attr(pr,k),i)
 }
 function draw(visible){
 for(let k of visible){g.bindVertexArray(vaos[k]);g.drawArrays(g.TRIANGLES,0,slices[k].length/10)}
 g.bindVertexArray(null)
 }
 g.clearColor(.93,.89,.84,1)
 let skyMap=texture(true),skyKey=''
 g.texImage2D(T,0,g.RGBA8,1,1,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(4))
 points.use(6,5)
 return function render(cam,visible,size,moving,state={}){
 const {night=false,power=[],pose=''}=state
 let lit=lamps.map((p,i)=>[...p,night&&visible.includes('fire'+i)?power[i]:0])
 let lightUV=lit.map(([x,y,z,k])=>{let [a,b,d]=cam.project([x,y,z]);return [(a+1)/2,(b+1)/2,cam.eye?-cam.distance(d):-40*d,k]})
 for(let key in movable){
 g.bindBuffer(g.ARRAY_BUFFER,buffers[key])
 g.bufferSubData(g.ARRAY_BUFFER,0,slices[key])
 }
 let solid=visible.filter(k=>k!=='ground'&&!k.startsWith('fire'))
 let stamp=solid.join()+pose
 let w=canvas.width,h=canvas.height,scale=moving?.76:Math.min(1.5,2650/Math.max(w,h))
 if(night){
 const map=nightSky(w,h,state.portrait,state.compact)
 if(map.key!==skyKey){
 g.activeTexture(g.TEXTURE3);g.bindTexture(T,skyMap)
 g.texImage2D(T,0,g.RGBA8,w,h,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(map.data.buffer))
 skyKey=map.key
 }
 g.clearColor(.078,.111,.167,0)
 }else g.clearColor(.93,.89,.84,1)
 g.enable(g.DEPTH_TEST)
 if(stamp!==prev){
 atlas.use(2048,2048);g.useProgram(sunProg);mat(sunProg,'cam',sun.matrix)
 draw(solid);prev=stamp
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
 draw(solid.filter(k=>k!='olive'&&k!='setting'))
 }
 }
 geometry=stamp
 }
 scene.use(Math.round(w*scale),Math.round(h*scale))
 g.useProgram(main);mat(main,'cam',cam.matrix);mat(main,'light',sun.matrix);g.uniform3fv(attr(main,'sun'),sun.front)
 g.uniform1i(attr(main,'night'),night?1:0)
 g.uniform4fv(attr(main,'flames[0]'),lit.flat())
 g.uniform1f(attr(main,'simmer'),state.simmer||0)
 bind(main,'depths',points.z,2)
 bind(main,'shadow',atlas.z,0);bind(main,'noiseTex',noise,1);draw(visible)
 g.disable(g.DEPTH_TEST);g.bindFramebuffer(F,null);g.viewport(0,0,w,h)
 g.useProgram(post);bind(post,'pic',scene.c,0);bind(post,'depth',scene.z,1)
 bind(post,'backdrop',skyMap,3);g.uniform1i(attr(post,'useSky'),night?1:0)
 g.uniform4fv(attr(post,'glow[0]'),lightUV.flat())
 g.uniform2f(attr(post,'depthAB'),cam.A||0,cam.B||0)
 g.uniform2f(attr(post,'span'),size*w/h,size)
 g.drawArrays(g.TRIANGLES,0,3)
 }
}

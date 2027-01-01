// The world uses the original Blender axes in metres. +Y is north, +Z is up.
const T=THREE,$=s=>document.getElementById(s),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),
 PI=Math.PI,{sin,cos,abs,hypot,atan2,max,min}=Math,limit=(a,l=0,h=1)=>min(h,max(l,a)),
 ease=t=>(t=limit(t),t*t*(3-2*t)),delta=(u,v)=>atan2(sin(v-u),cos(v-u)),wait=ms=>new Promise(r=>setTimeout(r,ms));
const data={},asset=(name,str)=>data[name]=str,unpack=asset;
function script(name){return new Promise((res,rej)=>{let s=document.createElement('script');s.src=name+'.js';s.onload=res;s.onerror=()=>rej(Error('Missing '+name+'.js'));document.head.append(s)})}
async function inflate(text){
 let zip;
 if(Uint8Array.fromBase64)zip=Uint8Array.fromBase64(text);
 else{const b=atob(text);zip=new Uint8Array(b.length);for(let i=0;i<b.length;i++)zip[i]=b.charCodeAt(i)}
 return new Response(new Blob([zip]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
}
async function bytes(k){if(!data[k])await script(k);let buf=await inflate(data[k]);delete data[k];return buf}
const gfx=new T.WebGLRenderer({canvas:$('screen'),alpha:true,antialias:true,powerPreference:'high-performance'});
gfx.outputColorSpace=T.SRGBColorSpace;
const stage=new T.Scene(),world=new T.Scene(),camera=new T.PerspectiveCamera(63,1,.045,380),studio=new T.PerspectiveCamera(31,1,.05,25);
camera.up.set(0,0,1);studio.up.set(0,0,1);
const halo=new T.HemisphereLight(0xfff7ef,0xb0aece,1.7);halo.position.set(0,0,1);stage.add(halo);
function light(scene,c,n,x,y,z){const s=new T.DirectionalLight(c,n);s.position.set(x,y,z);scene.add(s);return s}
light(stage,0xffe8da,2.55,3,-4,4);light(stage,0x99bdff,4.6,-2,2,2);light(stage,0xffcb90,3,2,3,3);
const sun=light(world,0xffe5c4,2.05,30,-32,54),skyLight=new T.HemisphereLight(0xfffaff,0xa2a6c1,1.85);
skyLight.position.set(0,0,1);world.add(skyLight,sun.target);
gfx.shadowMap.enabled=true;gfx.shadowMap.type=T.PCFShadowMap;gfx.shadowMap.autoUpdate=false;
sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);sun.shadow.normalBias=.034;sun.shadow.bias=-.00025;
Object.assign(sun.shadow.camera,{left:-33,right:33,top:33,bottom:-33,near:.5,far:165});sun.shadow.camera.updateProjectionMatrix();
world.fog=new T.FogExp2(0xdce8f5,.006);
const sky=new T.Mesh(new T.SphereGeometry(300,32,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,
 vertexShader:'varying vec3 d; void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 d;void main(){vec3 v=normalize(d);float a=clamp(v.z*1.65,0.,1.);float b=max(0.,dot(v,normalize(vec3(30.,-32.,54.))));
 gl_FragColor=vec4(mix(vec3(.86,.91,.98),vec3(.21,.55,.88),pow(a,.68))+vec3(.5,.34,.12)*pow(b,16.)+pow(b,1000.),1.);}`}));
world.add(sky);
const packs={},avatars={},groups={},store={tex:new Map(),materials:new Map(),objects:new Map(),geometry:new Set(),triangles:0,images:[]};
function put(parent,obj){parent.add(obj);return obj}
function group(parent){return put(parent,new T.Group())}
function shadowDisc(){
 let c=document.createElement('canvas');c.width=c.height=64;let ctx=c.getContext('2d'),grad=ctx.createRadialGradient(32,32,1,32,32,32);
 grad.addColorStop(0,'#000a');grad.addColorStop(.55,'#0005');grad.addColorStop(1,'#0000');ctx.fillStyle=grad;ctx.fillRect(0,0,64,64);
 return new T.Mesh(new T.PlaneGeometry(1.42,.97),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}))
}
const stamp=shadowDisc();
function actor(name,color,parent){
 const root=group(parent),skin=put(root,clone(avatars[name])),bones={},tops=[];
 skin.rotation.x=PI/2;skin.traverse(m=>{if(m.isBone)bones[m.name]=m;
 if(m.isMesh){m.frustumCulled=false;
 if(m.material.name.startsWith('Shirt')){m.material=m.material.clone();m.material.color.set(color);tops.push(m.material)}
 if(name==='ai')m.material.metalness=.48;
 }});
 const foot=put(root,stamp.clone());foot.position.z=.035;
 return {root,skin,b:bones,base:bones.Hips.position.y,tops,foot,phase:0,name}
}
function pose(a,t,velocity=0,seated=false,shot=0,dribble=false,air=0){
 const b=a.b,w=min(1,velocity/2),run=limit((velocity-2.8)/3.2),u=sin(a.phase),breath=sin(t*2.5);
 b.Hips.position.y=a.base+.005*breath+w*(.023+.029*run)*(-cos(a.phase*2))-(seated?.45:0);
 b.Hips.rotation.y=.1*w*u;b.Spine.rotation.y=-.17*w*u;
 b.Spine.rotation.x=.014*breath+.13*run-.1*shot+(seated?.1:0);
 b.Head.rotation.y=.065*sin(t*.89)*(1-w);b.Head.rotation.x=-.1*run-.12*shot;
 for(const [s,k] of [['L',1],['R',-1]]){
  const sw=w*k*u,q=max(0,-k*cos(a.phase))*w;
  const arm=b[s+'Arm'],fore=b[s+'Fore'];
  arm.rotation.z=k*(-.43+.045*breath+.18*shot);
  arm.rotation.x=seated?-1.06:shot?-.94-1.34*shot:dribble&&k<0?-.54+.33*sin(t*9):.09+(.52+.24*run)*sw;
  fore.rotation.x=seated?-.43:shot?-.98+.38*shot:dribble&&k<0?-.5:-.22-.48*run-.12*sw;
  fore.rotation.z=-k*(.04+.36*shot);
  b[s+'Thigh'].rotation.x=seated?-1.48:-(.48+.40*run)*sw-.11*w-air*(k>0?.72:.2);
  b[s+'Shin'].rotation.x=seated?1.4:q*(.66+.66*run)+air*.65;
  b[s+'Foot'].rotation.x=-.19*q+.08*sw
 }
}
function material(a,m=['',[.65,.65,.65],'',1,0,.5,0,0],flat){
 const [name,rgb,img,alpha,metal,rough,transmission,emission]=m,key=JSON.stringify([m,flat]);
 if(a.materials.has(key))return a.materials.get(key);
 let map=null;
 if(img){
  if(!a.tex.has(img)){
   const image=new Image(),texture=new T.Texture(image);
   texture.colorSpace=T.SRGBColorSpace;texture.wrapS=texture.wrapT=T.RepeatWrapping;
   texture.anisotropy=2;
   a.images.push(new Promise(done=>{
    image.onload=()=>{texture.needsUpdate=true;done()};
    image.onerror=()=>{console.warn('Missing image',img);done()};
    image.src=pictures[img];
   }));
   a.tex.set(img,texture);
  }
  map=a.tex.get(img);
 }
 const glass=name!=="Material.402"&&(transmission>.4||/^(windows|glass)(\.|$)/i.test(name));
 const opacity=glass?Math.min(alpha,.24):alpha;
 const color=map?new T.Color(0xffffff):new T.Color().setRGB(...rgb);
 const mat=new T.MeshPhongMaterial({name,color,map,side:T.DoubleSide,flatShading:flat,
   specular:new T.Color().setScalar(.035+metal*.26),shininess:8+Math.pow(1-rough,2)*95,
   transparent:opacity<.98,depthWrite:opacity>=.98,opacity,alphaTest:map?.04:0});
 mat.forceSinglePass=true;
 a.materials.set(key,mat);return mat;
}
function model(a,o,buffer,base){
 const [n,t]=o.count,[off,len,ilen]=o.range,indices=new Uint32Array(3*t);
 const v=new Int16Array(n*8);
 MeshoptDecoder.decodeVertexBuffer(new Uint8Array(v.buffer),n,16,new Uint8Array(buffer,base+off,len));
 MeshoptDecoder.decodeIndexBuffer(new Uint8Array(indices.buffer),3*t,4,new Uint8Array(buffer,base+off+len,ilen));
 const pos=new Float32Array(n*3),uv=new Float32Array(n*2),norm=new Int16Array(n*3);
 const {lo,span}=o;
 for(let j=0,k=0;j<n;j++,k+=8){
  for(let c=0;c<3;c++){
   pos[3*j+c]=lo[c]+(v[k+c]&65535)*span[c]/65535;
   norm[3*j+c]=v[k+c+5]*16;
  }
  uv[2*j]=lo[3]+(v[k+3]&65535)*span[3]/65535;
  uv[2*j+1]=lo[4]+(v[k+4]&65535)*span[4]/65535;
 }
 let start=0;
 for(const part of new Set(o.groups.map(([g])=>g>>10))){
  const geo=new T.BufferGeometry();a.geometry.add(geo);
  geo.setAttribute('position',new T.BufferAttribute(pos,3));
  geo.setAttribute('normal',new T.BufferAttribute(norm,3,true));
  geo.setAttribute('uv',new T.BufferAttribute(uv,2));
  let total=0;
  for(const [group,size] of o.groups)if((group>>10)===part){
   geo.addGroup(total,size,group%1024);total+=size;
  }
  geo.setIndex(new T.BufferAttribute(indices.subarray(start,start+total),1));start+=total;
  for(const inst of o.ins){
   const {id,name,m,mat}=inst;
   const flat=t<190||[1700,6287,6267,6262,6257,5275,319,5152,2684,6245,6261,6270,3388].includes(id);
   const mats=mat.map(x=>material(a,x,flat));
   for(const g of geo.groups)if(!mats[g.materialIndex])mats[g.materialIndex]=material(a,undefined,flat);
   if(inst.group==='car4')for(const mat of mats){
    const n=mat.name.toLowerCase();
    if(/glass|windows/.test(n)){mat.opacity=n==='windows1'?.65:.38;mat.transparent=true;mat.depthWrite=false;mat.color.set(0x314158)}
    if(/red|orange/.test(n))mat.color.set(n.includes('red')?0xcd2d26:0xed7523);
    if(n==='carpaint'||n==='sensor_carp'){mat.color.set(0x24517a);mat.shininess=66}
    if(/tire|blackpaint|carpet|leather1|seatb|roof|plastic|sensor_pl|pl_df/.test(n)){mat.color.set(n==='tire'?0x171822:0x262630);mat.specular.setScalar(.032)}
    if(n==='leather_tan')mat.color.set(0x935c35);
    if(/alum|chrome|metal|brushed/.test(n))mat.color.set(0x95a0ad);
    if(n==='gold')mat.color.set(0xeabd4c)
   }
   if(id===4419)mats[0].color.set(0x999691);
   if(id===2089)mats[0].color.set(0x3689bd);
   if(id===2104||id===6061)for(const mat of mats){
    if(/^floor(\.|$)/i.test(mat.name))mat.color.set(0x245863);
    if(/^black metal/i.test(mat.name))mat.color.set(0xff5512);
    if(/material.086/i.test(mat.name)){mat.transparent=true;mat.opacity=.38;mat.depthWrite=false}
   }
   const mesh=new T.Mesh(geo,mats.length===1?mats[0]:mats);
   mesh.name=name;mesh.matrix.set(...m);
   if(id===5823)for(const mat of mats){mat.polygonOffset=true;mat.polygonOffsetFactor=-1;mat.polygonOffsetUnits=-3}
   mesh.matrixAutoUpdate=false;mesh.matrixWorldNeedsUpdate=true;
   mesh.userData={id,zone:inst.zone,original:mesh.matrix.clone()};
   const objid=part?id+'.'+part:id;
   a.objects.set(objid,mesh);
   mesh.receiveShadow=inst.zone==='land'||t<15000;
   mesh.castShadow=!inst.group&&['city','church','gas','broadway','yard','shell'].includes(inst.zone)&&![6236,4053].includes(id)&&t>6;
   if(inst.group&&inst.group!=='boat'){
    (groups[inst.group]??=[]).push(mesh);
   }else a.world.add(mesh);
   if([1047,1046,6054].includes(id))mesh.visible=false;
   if(id===2104||id===6061)adaptCourt(mesh,id===2104);
   if([4243,4244,274,6225].includes(id))mesh.matrix.elements[14]+=1.28;
   if([1690,1691,4086,4087,273,6224].includes(id)){
    const isPole=id===1691||id===4087;
    if(isPole)raiseBasket(mesh,1.29,()=>true);else mesh.matrix.elements[14]+=1.29;
   }
   a.triangles+=total/3;
  }
 }
}
// Lift the backboards, rims and nets on the existing supports. Leave each base in place.
function raiseBasket(mesh,d,inside){
 const pos=mesh.geometry.attributes.position,inv=mesh.matrix.clone().invert(),p=V();
 for(let j=0;j<pos.count;j++){
  p.fromBufferAttribute(pos,j).applyMatrix4(mesh.matrix);
  if(inside(p.x,p.y)&&p.z>-1.36){
   p.z+=d*ease((p.z+1.36)/.83);p.applyMatrix4(inv);pos.setXYZ(j,p.x,p.y,p.z)
  }
 }
 pos.needsUpdate=true;mesh.geometry.computeBoundingSphere()
}
function adaptCourt(m,east){
 if(east)raiseBasket(m,1.28,(x,y)=>abs(y+31.88)<.68&&abs(x-37)>6.8);
 // Lower each sideline fence at the centre of the near side to leave an entrance.
 const p=m.geometry.attributes.position,w=V(),inv=m.matrix.clone().invert();
 for(let j=0;j<p.count;j++){
  w.fromBufferAttribute(p,j).applyMatrix4(m.matrix);
  if(east?w.x<27.85&&abs(w.y+31.88)<4.9:w.y>1.47&&abs(w.x+89.13)<5.6){
   w.z=min(w.z,east?-1.48:-1.77);w.applyMatrix4(inv);p.setXYZ(j,w.x,w.y,w.z)
  }
 }
 p.needsUpdate=true
}
async function loadPack(k){
 const buf=await bytes(k);const len=new DataView(buf).getUint32(0,true);
 const list=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,len)));
 store.world=packs[k]=group(world);let last=performance.now();
 for(const o of list){model(store,o,buf,4+len);if(performance.now()-last>44){await wait(1);last=performance.now()}}
}
const nav={};
async function prepareNav(){
 store.heights=new Uint8Array(await inflate(heights));
 for(const [key,[x,y,s,w,h,z,bytes]] of Object.entries(grids)){
  const mask=new Uint8Array(await inflate(bytes));
  const area=(x0,y0,x1,y1,set=0)=>{
   for(let j=Math.floor((y0-y)*s);j<Math.ceil((y1-y)*s);j++)mask.fill(set,j*w+Math.floor((x0-x)*s),j*w+Math.ceil((x1-x)*s))
  };
  if(key==='street'){
   // Clear a path up the existing northeast steps.
   for(let j=0;j<=60;j++){
    const t=j/60,u=-103.38-2.78*t,v=-3.94-3.92*t;
    area(u-.66,v-.62,u+.66,v+.62)
   }
   area(26.9,-33.7,28.1,-30.3);area(-91,1.24,-87.1,2.45);
   area(-6.2,-8.78,5.18,8.9,255);area(-129.42,-18,-109.8,7,255);
   area(-109.2,-8.85,-107.8,-4,255)
  }
  if(key==='upstairs'||key==='main')area(-121.55,.02,-118.63,5.8,255);
  if(key==='downstairs')area(-132.7,-17.65,-126.53,-6.4,255);
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d'),im=ctx.createImageData(w,h),rgba=new Uint32Array(im.data.buffer);
  for(let k=0;k<mask.length;k++)if(mask[k])rgba[k]=0xffe3cdb7;
  ctx.putImageData(im,0,0);nav[key]={mask,w,h,s,x,y,z,canvas}
 }
}
// Circle against solid cells. Boundary also prevents walking into deep water.
function solid(key,x,y,r){
 if(key==='street'&&!(x>-80+r&&x<105-r&&y>-75+r&&y<100-r||x>-157+r&&x<-37-r&&y>-56+r&&y<17-r||x>-158+r&&x<104-r&&y>11+r&&y<27-r))return true;
 const g=nav[key],u=(x-g.x)*g.s,v=(y-g.y)*g.s,R=r*g.s;
 if(u<R||v<R||u>=g.w-R||v>=g.h-R)return true;
 for(let j=Math.floor(v-R);j<=v+R;j++){
  const i=Math.sqrt(max(0,R*R-(j+.5-v)**2))+.5,base=j*g.w;
  for(let k=base+Math.floor(u-i);k<=base+u+i;k++)if(g.mask[k])return true
 }
 return false
}

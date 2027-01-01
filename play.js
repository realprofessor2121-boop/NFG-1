// NFG 1 • Notes For Goats
const roster=[
 ['notes','The Hustler',682,'#6541cc'],['notas','The Global Connector',683,'#167d98'],
 ['mentor','The Advisor',684,'#16785e'],['ai','The Strategist',936,'#375eaf']
],colors={Onyx:'#22222c',Ivory:'#fff9ed',Crimson:'#df304b',Gold:'#ffbf27',Jade:'#18a06f',Cobalt:'#2763ee',Violet:'#9653ee',Rose:'#ff70ad'};
let economy=false;
let selected=0,color='Onyx',step=0,points=0,book=[],free=false,sound=true,continueAt=null;
try{Object.assign(window,{saved:JSON.parse(localStorage.getItem('nfg-1.2'))||{}});selected=saved.selected||0;color=saved.color||color;step=saved.step||0;book=saved.book||[];points=saved.points||0;sound=saved.sound!==false;economy=!!saved.economy;continueAt=saved.checkpoint}catch{}
function save(){try{localStorage.setItem('nfg-1.2',JSON.stringify({selected,color,step,points,book,sound,economy,checkpoint:continueAt}))}catch{}}
let audioCtx,engine;
function fx(freq=460,time=.09,vol=.06,end=freq/2,shape='sine'){
 if(!sound)return;
 try{const a=audioCtx??=new AudioContext();if(a.state==='suspended')a.resume();
 const osc=a.createOscillator(),g=a.createGain();osc.type=shape;osc.frequency.value=freq;osc.frequency.exponentialRampToValueAtTime(end,a.currentTime+time);
 g.gain.value=vol;g.gain.exponentialRampToValueAtTime(.0001,a.currentTime+time);osc.connect(g);g.connect(a.destination);osc.start();osc.stop(a.currentTime+time)
 }catch{}
}
function toggle(){sound=!sound;$('sound').textContent=sound?'Sound on':'Sound off';fx();save()}
$('sound').onclick=toggle;$('sound').textContent=sound?'Sound on':'Sound off';
let menu=true,ready=false,preview,spin=0,now=0,angle=0,pitch=.19,eye=false,fade=false,level='street',action,driving,player,friend;
const keys={},pos=V(),cars=[],doors=[],clock=new T.Clock();
function fit(){
 const w=innerWidth,h=innerHeight;
 gfx.setPixelRatio(min(devicePixelRatio,menu?1.7:economy?.85:1.25,Math.sqrt((economy&&!menu?790000:2250000)/(w*h))));gfx.setSize(w,h,false);
 camera.aspect=studio.aspect=w/h;camera.updateProjectionMatrix();studio.clearViewOffset();
 let tall=w/h<.9;
 studio.position.set(0,tall?-8.45:-4.31,tall?1.4:1.19);studio.lookAt(0,0,tall?.99:.99);
 studio.setViewOffset(w,h,-w*(tall?.17:.164),tall?h*.18:0,w,h);studio.updateProjectionMatrix();
 const canvas=$('stars');canvas.width=w;canvas.height=h;const c=canvas.getContext('2d');
 for(let j=0;j<w*h/660;j++){const x=Math.random()*w,y=Math.random()*h,r=Math.random()**6*1.3+.3;c.fillStyle='rgba(245,235,255,'+Math.random()*.85+')';c.beginPath();c.arc(x,y,r,0,PI*2);c.fill()}
 c.save();c.translate(w*(tall?.67:.7),h*(tall?.38:.49));c.rotate(-.41);
 for(const [r,op] of [[.38,.31],[.39,.17],[.47,.21]]){c.strokeStyle='rgba(244,223,255,'+op+')';c.beginPath();c.ellipse(0,0,h*r,h*r*.82,0,0,PI*2);c.stroke()}c.restore()
}
addEventListener('resize',fit);fit();
function choose(i=selected,c=color){
 if(i!==selected)spin=0;selected=i;color=c;const [name,role,_,light]=roster[i];
 if(avatars[name]){
  if(preview?.name!==name){if(preview)stage.remove(preview.root);preview=actor(name,colors[c],stage);preview.foot.visible=false}
  preview.tops.forEach(m=>m.color.set(colors[c]))
 }
 $('heroName').textContent=name;$('heroRole').textContent=role;$('colorName').textContent=c;
 document.documentElement.style.setProperty('--glow',light);
 for(const [j,b] of Array.from($('faces').children).entries())selectedButton(b,j===i);
 for(const b of $('swatches').children)selectedButton(b,b.title===c);
 save()
}
function selectedButton(b,s){b.classList.toggle('selected',s);b.setAttribute('aria-pressed',s)}
roster.forEach(([name,role,num,col],i)=>{
 const b=document.createElement('button');b.innerHTML='<img draggable="false" alt="" src="'+num+'.webp"><span>'+(i===3?'AI':name[0].toUpperCase()+name.slice(1))+'</span>';
 b.style.setProperty('--lit',col);b.onclick=()=>{fx();choose(i)};$('faces').append(b)
});
for(const [name,c] of Object.entries(colors)){
 const b=document.createElement('button');b.style.setProperty('--c',c);b.title=name;b.setAttribute('aria-label',name);b.onclick=()=>{fx();choose(selected,name)};$('swatches').append(b)
}
choose();
function status(s){$('status').textContent=s}
function label(){ $('story').textContent=step||continueAt?'Continue':'Start story';status('Your progress saves on this device.')}
async function boot(){
 if(innerWidth<750&&window.saved?.economy===undefined)economy=true;
 await Promise.all([prepareNav(),MeshoptDecoder.ready,...roster.map(async ([name])=>{
  const g=await new GLTFLoader().parseAsync(await bytes(name),'');avatars[name]=g.scene;if(name===roster[selected][0])choose()
 })]);
 status('Loading Broadway and the house…');await script('textures');
 for(const [j,k] of ['home','outside','main','upstairs','downstairs'].entries()){
  status('Building the world   ·   '+(j+1)+' / 5');await loadPack(k)
 }
 await Promise.all(store.images);prepareWorld();ready=true;
 $('story').disabled=$('roam').disabled=false;label()
}
function animate(){
 requestAnimationFrame(animate);const dt=min(.067,clock.getDelta());now+=dt;
 if(menu){
  if(preview){preview.root.rotation.z=spin+.13*sin(now*.55);pose(preview,now);gfx.render(stage,studio)}
 }else if($('modal').hidden&&!fade) tick(dt)
}
function fail(e){console.error(e);status('Loading failed. Extract the complete folder and open index.html in an updated browser. '+e.message)}
// Each moving part is attached to a real pivot in the supplied scene.
const move=(...p)=>new T.Matrix4().makeTranslation(...p),turn=(a)=>new T.Matrix4().makeRotationZ(a);
const hinge=(ids,x,y,end,start=0)=>({ids,x,y,end,start}),slide=(ids,dx)=>({ids,dx});
function door(floor,title,x,y,vertical,width,...panels){
 const d={floor,title,x,y,vertical,width,panels,open:false,t:0};
 for(const p of panels)p.objects=p.ids.map(id=>store.objects.get(id)).filter(Boolean);
 doors.push(d);paintDoor(d);return d
}
function paintDoor(d){
 for(const p of d.panels){
  const v=ease(d.t),m=p.dx?move(v*p.dx,0,0):move(p.x,p.y,0).multiply(turn((p.start+v*(p.end-p.start))*PI/180)).multiply(move(-p.x,-p.y,0));
  if(!p.dx&&d.floor!=='street'){
   const length=d.width/d.panels.length;
   const dx=d.vertical?0:Math.sign(d.x-p.x)*length,dy=d.vertical?Math.sign(d.y-p.y)*length:0;
   const a=(p.end-p.start)*PI/180*v;
   p.line=[dx*cos(a)-dy*sin(a),dx*sin(a)+dy*cos(a)]
  }
  for(const piece of p.objects){piece.matrix.multiplyMatrices(m,piece.userData.original);piece.matrixWorldNeedsUpdate=true}
 }
}
let entry,stairsDoor,gate,liftA,liftB,ball,ballFlight,charge=null,shotPose=0,air=0,vy=0,facing=0,vel=0,steer=0,stick=[0,0],automove=null,throwDir=0,sceneTime=0;
const distant=[];
function prepareWorld(){
 entry=door('street','House',-108.58,-9.64,true,1.6,hinge([136,138,275,6248,6285],-108.01,-9.18,-95));
 stairsDoor=door('street','Broadway',1.94,-8.78,false,1,hinge([5265,4310],2.25,-8.8,17,72));
 gate=door('street','Garage',-12.84,8.16,false,13.7,slide([4475],6.86),slide([4476],-6.86));
 liftA=door('street','Lift',-121.58,12,false,3,slide([2399,2730],1.52),slide([3227,2649],-1.52));
 liftB=door('downstairs','Lift',-121.58,9.5,false,3,slide([2398,2731],-1.52),slide([3226,2647],1.52));
 door('main','White Room',-117.52,1.7,true,1.42,hinge([3385,3386,3388],-117.52,2.41,94));
 door('main','Yellow Room',-123.24,-15.68,true,1.42,hinge([6260],-123.24,-15.01,0,83));
 door('upstairs','Green Room',-121.75,-9.99,false,1.4,hinge([980],-121.08,-9.98,93));
 door('upstairs','Blue Room',-121.9,-3.13,false,1.4,hinge([2145,3421],-121.24,-3.13,-91));
 door('upstairs','Purple Room',-124.34,-3.07,false,1.4,hinge([2142,3420],-123.66,-3.07,92));
 door('upstairs','Pink Room',-117.52,-1.54,true,1.4,hinge([2140,3419],-117.52,-.88,91));
 door('downstairs','Black Room',-121.82,-19.49,false,1.65,hinge([3372,5709,6091],-122.62,-19.49,-29,69));
 door('downstairs','Movie Room',-118.54,7.33,true,2.5,hinge(['156.1'],-118.45,6.1,-92),hinge(['156.2'],-118.45,8.57,92));
 door('downstairs','Bedroom',-119.23,1.18,true,2.15,hinge([4823,3607,3953,4308],-119.23,2.24,90));
 door('downstairs','Store Room',-124.31,7.63,true,3.4,hinge(['3840.1'],-124.31,5.98,91),hinge(['3840.2'],-124.31,9.29,-91));
 door('downstairs','Pool',-124.29,-14.38,true,2.9,hinge([4810,4294,4296],-124.29,-12.96,-92),hinge([4808,4290,4292],-124.29,-15.81,92));
 door('downstairs','Laundry',-135,-16.5,true,2.9,hinge([4809,4293,4295],-135,-15.08,-92),hinge([4807,4289,4291],-135,-17.94,92));
 for(const d of doors)for(const q of d.panels)if(q.objects.length!==q.ids.length)console.warn('Pivot missing',q.ids.join(','));
 for(const args of [
  ['car4','Broadway SUV',13.19,-9.73,-1.61,.035,5.7,2.32,19],
  ['car3','Garage 03',-9.74,6.03,-1.71,PI/2,6.52,2.85,21],
  ['car2','Garage 02',-9.54,-1.91,-1.70,PI/2,5.78,2.58,22],
  ['car1','Garage 01',-10.06,-6.17,-1.69,PI/2,7.58,2.75,19],
  ['truck1','Silver truck',-103.41,4.36,-1.59,PI/2,4.80,1.8,20],
  ['truck2','Estate truck',-103.41,7.78,-1.59,PI/2,4.80,1.8,20],
  ['Tractor','Tractor',-87.62,-45.52,-1.89,0,6,2.8,8],
  ['Lawnmover','Mower',-90.86,-45.26,-1.9,0,2.15,1.14,4]
 ])buildCar(...args);
 // Hide distant interior details at street level. Keep architectural silhouettes.
 for(const parent of [packs.home,packs.main,packs.outside]){
  for(const m of parent.children){
   if(!m.visible||!m.isMesh)continue;
   const geo=m.geometry;if(!geo.boundingSphere)geo.computeBoundingSphere();
   const bound=geo.boundingSphere.clone().applyMatrix4(m.matrix);
   if(bound.radius<8||geo.index.count>250000)distant.push([m,bound.center,bound.radius,geo.index.count])
  }
 }
 ball=group(world);const m=groups.ball[0];ball.add(m);const center=new T.Box3().setFromObject(m).getCenter(V());
 m.matrix.premultiply(move(-center.x,-center.y,-center.z));m.matrixWorldNeedsUpdate=true;ball.visible=false
}
// The wheels on both trucks and the black sedan were exported inside joined meshes.
// Retain their original triangles and separate indices by material and axle.
function bindAxles(c,m){
 const source=m.geometry,parts=new Map(),P=source.attributes.position,I=source.index.array,truck=c.id.startsWith('truck');
 const tmp=V(),materials=Array.isArray(m.material)?m.material:[m.material];
 for(const g of source.groups){
  const mat=materials[g.materialIndex],isWheel=truck?/^(Wheels|Disks)$/.test(mat.name):true;
  for(let j=g.start;j<g.start+g.count;j+=3){
   tmp.fromBufferAttribute(P,I[j]).applyMatrix4(m.matrix);
   const axle=isWheel?(tmp.x>0?2:0)+(tmp.y>0?1:0):-1,key=axle+'_'+g.materialIndex;
   if(!parts.has(key))parts.set(key,{axle,mat,indices:[]});parts.get(key).indices.push(I[j],I[j+1],I[j+2])
  }
 }
 m.visible=false;
 for(const {axle,mat,indices} of parts.values()){
  const geo=new T.BufferGeometry();geo.attributes={...source.attributes};geo.setIndex(indices);
  const part=new T.Mesh(geo,mat);part.matrixAutoUpdate=false;part.matrix.copy(m.matrix);part.matrixWorldNeedsUpdate=true;
  part.userData.rest=m.matrix.clone();c.root.add(part);
  if(axle<0)continue;
  const box=new T.Box3();for(const ix of indices)box.expandByPoint(tmp.fromBufferAttribute(P,ix).applyMatrix4(m.matrix));
  const pt=box.getCenter(V());c.wheels.push([part,pt,true]);
 }
}

function buildCar(id,name,x,y,z,yaw,length,width,top){
 const root=group(world),c={id,name,root,x,y,z,yaw,init:yaw,length,width,top,velocity:0,wheels:[],driver:[],swing:0,roll:0,parked:x<0&&x>-20};
 c.spawn=[x,y,z,yaw];cars.push(c);root.position.set(x,y,z);
 for(const m of groups[id]){
  m.matrix.premultiply(move(-x,-y,-z));m.matrixWorldNeedsUpdate=true;m.userData.rest=m.matrix.clone();root.add(m);
  if(id.startsWith('truck')||id==='car2'&&[2720,2739,2760,2780,2808].includes(m.userData.id))bindAxles(c,m);
  if(id==='Lawnmover'&&/Wheel/.test(m.name)){
   const geo=m.geometry;geo.computeBoundingBox();let pt=geo.boundingBox.getCenter(V()).applyMatrix4(m.matrix);
   c.wheels.push([m,pt])
  }
  if(id==='car1'||id==='car3'){
   const geo=m.geometry;geo.computeBoundingBox();const bb=geo.boundingBox.clone().applyMatrix4(m.matrix),pt=bb.getCenter(V());
   const xx=id==='car1'?(pt.x>0?2.03:-2.12):(pt.x>0?1.965:-1.755);
   if(abs(pt.x-xx)<.06&&abs(pt.z-.51)<.055&&abs(pt.y)>.8&&bb.max.x-bb.min.x<1.1)c.wheels.push([m,V(xx,pt.y,.51),true])
  }
  if(id==='car4'&&/Door_FL/i.test(m.name))c.driver.push(m);
  if(id==='car4'&&/wheel|tyre/i.test(m.name)||id==='Tractor'&&/wheel/i.test(m.name)){
   const b=m.geometry;b.computeBoundingBox();const pt=b.boundingBox.getCenter(V()).applyMatrix4(m.matrix);
   if(id==='car4'){let l=pt.x<0,f=pt.y>0;pt.set((l?-1:1)*.89+(f?.055:-.055),f?1.69:-1.60,.44)}
   c.wheels.push([m,pt])
  }
 }
 const shade=put(root,stamp.clone());shade.scale.set(width*1.4,length*1.43,1);shade.rotation.z=-yaw;shade.position.z=.06
}
function drawCar(c){
 c.root.position.set(c.x,c.y,c.z);c.root.rotation.z=c.init-c.yaw;
 for(const [m,p,sideways] of c.wheels){
  const rot=sideways?new T.Matrix4().makeRotationY(c.roll/(p.z||.45)):new T.Matrix4().makeRotationX(-c.roll/(p.z||.45));
  if(sideways?p.x>0:p.y>0)rot.premultiply(turn(-steer*.34));
  m.matrix.copy(move(p.x,p.y,p.z)).multiply(rot).multiply(move(-p.x,-p.y,-p.z)).multiply(m.userData.rest);m.matrixWorldNeedsUpdate=true
 }
 for(const m of c.driver){
  m.matrix.copy(move(-.96,1.17,0)).multiply(turn(-1.1*c.swing)).multiply(move(.96,-1.17,0)).multiply(m.userData.rest);m.matrixWorldNeedsUpdate=true
 }
}
function carAt(x,y,pad=0,ignore=null){
 return cars.find(c=>{
  if(c===ignore)return false;const a=x-c.x,b=y-c.y;
  return abs(a*cos(c.yaw)-b*sin(c.yaw))<c.width/2+pad&&abs(a*sin(c.yaw)+b*cos(c.yaw))<c.length/2+pad
 })
}
function doorAt(l,x,y,r){
 return doors.find(d=>d.floor===l&&d.t<.85&&abs(x-d.x)<r+(d.vertical?.07:d.width/2)&&abs(y-d.y)<r+(d.vertical?d.width/2:.07))
}
function blocked(l,x,y,r=.235,cam=false){
 if(solid(l,x,y,r)||doorAt(l,x,y,r))return true;
 if(l!=='street')for(const d of doors)if(d.floor===l&&d.t>.1&&abs(x-d.x)<3&&abs(y-d.y)<3){
  for(const p of d.panels)if(p.line){
   const [u,v]=p.line,a=x-p.x,b=y-p.y,k=limit((u*a+v*b)/(u*u+v*v));
   if((a-k*u)**2+(b-k*v)**2<(r+.038)**2)return true
  }
 }
 if(l==='street'&&carAt(x,y,r,driving))return true;
 return !cam&&l==='street'&&friend&&hypot(x-friend.root.position.x,y-friend.root.position.y)<.52
}
function safe(l,x,y,r=.26){
 for(let d=0;d<9;d+=.18)for(let a=0;a<6.28;a+=.18/max(.18,d)){
  const xx=x+d*cos(a),yy=y+d*sin(a);if(!blocked(l,xx,yy,r))return [xx,yy]
 }
 return [x,y]
}
function carFits(c,x,y,angle){
 const r=c.width*.465;
 for(const n of [-1,-.5,0,.5,1]){
  const p=x+sin(angle)*n*(c.length*.5-r),q=y+cos(angle)*n*(c.length*.5-r);
  if(solid('street',p,q,r)||carAt(p,q,r,c)||doorAt('street',p,q,r)||hypot(p-friend.root.position.x,q-friend.root.position.y)<r+.42)return false
 }
 return true
}
function height(l,x,y){
 if(l!=='street')return nav[l].z;
 if(x>-107&&x<-102.6&&y>-8&&y<-3.47&&abs((x+103.38)-(y+3.94)*.71)<1.25)
  return -1.406+1.13*ease((-y-4.53)/2.16);
 const k=Math.round((y+82)*10)*2700+Math.round((x+161)*10);
 const h=store.heights[k];
 return h?h*.01-1.977:-1.65
}
const dist=(x,y)=>hypot(pos.x-x,pos.y-y);
let lock=false;
async function board(c){
 lock=true;clearKeys();fx(145,.3,.12,65);
 if(c.parked){
  if(!carFits(c,-13,19,PI/2)){lock=false;return toast('Move the vehicle outside the garage first.')}
  gate.open=true;await wait(570);c.x=-13;c.y=19;c.yaw=PI/2;c.parked=false
 }
 if(c.driver.length){await carSwing(c,1)}
 driving=c;c.z=height('street',c.x,c.y);c.velocity=0;steer=0;pos.set(c.x,c.y,c.z);facing=angle=c.yaw;eye=false;pitch=.24;air=vy=0;
 if(c.driver.length)await carSwing(c,0);
 lock=false;advance('drive');fx(80,.5,.09,128,'triangle')
}
async function carSwing(c,target){
 for(let i=0;i<12;i++){c.swing=target?ease((i+1)/12):1-ease((i+1)/12);drawCar(c);await wait(21)}
}
async function leaveCar(){
 const c=driving;if(!c||lock)return;if(abs(c.velocity)>1.6){toast('Brake before getting out');return}
 lock=true;c.velocity=0;steer=0;clearKeys();
 if(c.driver.length)await carSwing(c,1);
 driving=null;const d=c.width/2+.72;
 let [x,y]=safe('street',c.x-d*cos(c.yaw),c.y+d*sin(c.yaw));
 pos.set(x,y,height('street',x,y));pitch=.16;facing=angle=c.yaw-.45;
 if(c.driver.length)await carSwing(c,0);fx(90,.22,.13);lock=false
}
const held=(...names)=>names.some(k=>keys[k]);
function drive(dt,c){
 let v=c.velocity,acc=+held('KeyW','ArrowUp')-held('KeyS','ArrowDown')+stick[1];
 const side=+held('KeyD','ArrowRight')-held('KeyA','ArrowLeft')+stick[0];
 steer+=(limit(side,-1,1)-steer)*(1-Math.exp(-7*dt));
 if(held('Space'))v=Math.sign(v)*max(0,abs(v)-dt*21);
 else if(abs(acc)>.09)v=limit(v+dt*acc*(acc*v<0?15:7),-c.top*.45,c.top);
 else v=Math.sign(v)*max(0,abs(v)-dt*4.6);
 let yaw=c.yaw+steer*Math.sign(v)*min(1,abs(v)/2.3)*1.28*dt;
 for(let j=0,n=Math.ceil(abs(v)*dt/.24);j<n;j++){
  const step=v*dt/n,x=c.x+sin(yaw)*step,y=c.y+cos(yaw)*step;
  if(carFits(c,x,y,yaw)){c.x=x;c.y=y;c.yaw=yaw;c.roll+=step}
  else{if(abs(v)>3)fx(110,.22,.11,40);v=0;break}
 }
 c.z+=(height('street',c.x,c.y)-c.z)*min(1,dt*9);c.velocity=v;drawCar(c);
 pos.set(c.x,c.y,c.z);facing=c.yaw;
 if(!drag&&abs(v)>.5)angle+=delta(angle,c.yaw)*(1-Math.exp(-4*dt));
 if(sound&&audioCtx&&now>(c.noise||0)){c.noise=now+.09;fx(49+abs(v)*3,.25,.032,48+abs(v)*3,'triangle')}
 if(c.x<-96&&c.y>10&&c.y<27)advance('arrive')
}
// World stops. Each record specifies a safe landing and the direction of view.
const locations={
 Broadway:['street',8.8,-13.6,-.11], 'Black Room · Broadway':['street',5.8,-9.84,-1.57],
 'Street court':['street',34,-31.88,PI/2],'Garage':['street',-14,10.3,PI],'Gas station':['street',-23,33,.02],
 Church:['street',-8,26,0],Teepee:['street',-56,27.6,0],'House entrance':['street',-105.96,-12.76,-.65],
 Lift:['street',-121.55,15.5,PI],'Home court':['street',-89.13,-6.5,PI],'Trucks':['street',-100,6,-PI/2],
 'Tractor & shed':['street',-84.6,-46,-1.67],'Waterfront':['street',-145,25,-.1],
 'Ground floor':['main',-119.7,-5.8,-1.47],'Top floor':['upstairs',-119.88,-5.6,-1.43],Basement:['downstairs',-121.74,6.8,PI]
};
const notes=[
 ['Black','downstairs',-121.9,-22.2,'Mindset','Write one sentence about why you make music. Keep it where you record.'],
 ['Red','main',-124,-1,'Self development','Record a short take today. Save it, practise one skill for a week and compare the next take.'],
 ['Orange','main',-116.3,-13.75,'Foundations','Pick a song. Who wrote it, who performed it and who made the recording? Give each person a credit.'],
 ['Yellow','main',-125.4,-15.6,'Business admin','Make a folder for your track. Keep the credits, agreements, costs and receipts together.'],
 ['Green','upstairs',-121.76,-12.5,'Production','Name your session files by song, date and version. Export a clean master and back it up.'],
 ['Blue','upstairs',-122,-.99,'Distribution','Check the master, artwork, credits and release date before you send a track to a distributor.'],
 ['Purple','upstairs',-125,-5.1,'Marketing','Picture one listener who needs your song. Write the first line of a post for that person.'],
 ['Pink','upstairs',-115,-1.4,'Growth','Give listeners a reason to return. Show them a rehearsal, an early lyric or the next recording.'],
 ['White','main',-115,1.72,'Legacy','I got this house after my years on Broadway. Now I open it to my students. What will you teach someone else?']
];
const activities=[
 ['Gym','downstairs',-127,-.9,'Train','Complete ten squats',0],
 ['Pool','downstairs',-125.7,-14.34,'Poolside','Swim a lap',1],
 ['Bedroom','downstairs',-116.6,1.16,'Rest','Rest and save',2],
 ['Movie Room','downstairs',-116.6,7.3,'Cinema','Take a seat',3],
 ['Store Room','downstairs',-126.1,7.69,'Storage','Check your notes',4],
 ['Laundry','downstairs',-136.6,-16.3,'Laundry','Change shirt',5],
 ['Teepee','street',-56,29.35,'Under canvas','Change shirt',5],
 ['Gas station','street',-24,35.8,'Rat Race','Inspect the rooftop',6],
 ['Church','street',-8,28,'Church','Take a quiet moment',7],
 ['Waterfront','street',-145,25,'Waterfront','Look at the ship',8]
];
let hintTimer,mode='',sight=null;
function toast(msg,d=2400){$('toast').hidden=false;$('toast').textContent=msg;clearTimeout(hintTimer);hintTimer=setTimeout(()=>$('toast').hidden=true,d)}
function clearKeys(){
 for(const k in keys)keys[k]=false;stick=[0,0];$('stick').firstChild.style.transform='';charge=null;drag=null
}
function place(l,x,y,yaw=0){
 level=l;driving=null;air=vy=vel=0;ballFlight=null;charge=null;shotPose=0;
 [x,y]=safe(l,x,y);pos.set(x,y,height(l,x,y));facing=angle=yaw;pitch=l==='street'?.165:.12;
 const outdoors=l==='street',outside=outdoors||l==='broad';
 packs.outside.visible=outside;packs.home.visible=l!=='broad';
 packs.main.visible=l==='main'||outdoors;packs.upstairs.visible=l==='upstairs';packs.downstairs.visible=l==='downstairs';
 for(const c of cars)c.root.visible=outdoors;
 friend.root.visible=outdoors;sky.visible=true;
 sun.intensity=outdoors?1.83:.98;sun.castShadow=outdoors&&!economy;skyLight.intensity=outdoors?1.57:1.92;
 gfx.shadowMap.needsUpdate=true;shadowX=-999;eye=l==='broad';
 if(!free)remember()
}
function remember(){if(!free&&!driving){continueAt=[level,pos.x,pos.y,angle];save()}}
async function travel(where,message=''){
 if(fade||lock)return;closeDialog();clearKeys();if(driving)driving.velocity=0;
 fade=true;$('fade').style.opacity=1;await wait(300);place(...where);fade=false;tick(0);await wait(120);$('fade').style.opacity=0;
 if(message)toast(message);
}
function homeMenu(){
 closeDialog();menu=true;remember();if(driving)driving.velocity=0;driving=null;
 $('galaxy').hidden=$('home').hidden=false;$('hud').hidden=true;clearKeys();label();fit()
}
function launch(roam){
 if(!ready||fade)return;closeDialog();fx(180,.22,.1,410);free=roam;
 if(player)world.remove(player.root,friend.root);
 player=actor(roster[selected][0],colors[color],world);
 friend=actor(selected===2?'notes':'mentor',selected===2?'#3562ae':'#126a54',world);
 friend.root.position.set(8.51,-9.1,-1.65);friend.root.rotation.z=.1;
 menu=false;$('galaxy').hidden=$('home').hidden=true;$('hud').hidden=false;fit();
 place(...(!roam&&continueAt||locations.Broadway));clearKeys();tick(0);
 if(free)toast('Free roam  ·  M opens the map')
}
$('story').onclick=()=>launch(false);$('roam').onclick=()=>launch(true);
function dialog(k,title,html,buttons=[]){
 clearKeys();mode=k;$('modal').hidden=false;$('dialog').innerHTML='<div class="kicker">'+k+'</div><h2>'+title+'</h2>'+html;
 for(const [name,fn,cl='wide'] of buttons){
  let b=document.createElement('button');b.className=cl;b.textContent=name;b.onclick=()=>{fx(385);fn()};$('dialog').append(b)
 }
 $('modal').firstElementChild.scrollTop=0
}
function closeDialog(){if(mode==='House lift'){if(liftA)liftA.open=liftB.open=false}mode='';$('modal').hidden=true;clearKeys();clock.getDelta()}
$('close').onclick=closeDialog;$('modal').onclick=e=>{if(e.target===$('modal'))closeDialog()};
function instructions(){
 dialog('Field guide','How to play',`<p>Follow the gold diamond. Talk to your guide on Broadway, visit the old Black Room, make a basket and take a vehicle west to the house. Collect all nine course notes in any order.</p>`+
 [['W A S D','Walk or drive'],['Drag the view','Look around'],['← →','Turn on foot or steer'],['Shift / Space','Run / Jump'],['E','Use, talk, open, drive or exit'],['Space on court','Hold, then release in green'],['Space in vehicle','Brake before exiting'],['V / M','Change view / Travel map'],['Esc','Pause or go back']].map(([a,b])=>'<div class="line">'+a+'<span>'+b+'</span></div>').join('')+
 '<p>On touchscreens, drag the left stick and swipe the scene to look. Use the buttons on the right. On the court, face a basket and hold Shoot. The closer hoop is selected automatically.</p><p>In the house, follow the colored dots on the radar. Press E by a door and walk through after it opens. Use the central landing or the lift to switch floors. The Purple Room opens from the Blue Room.</p>',
 [['Got it',closeDialog,'gold']])
}
function pauseGame(){
 if(menu||lock||fade)return;remember();
 dialog('NFG 1','Paused','',[
 ['Resume',closeDialog,'wide gold'],['Map & fast travel',mapMenu],['Course notebook  ·  '+book.length+' / 9',notebook],['How to play',instructions],
 [economy?'Graphics  ·  Performance':'Graphics  ·  Quality',()=>{economy=!economy;sun.castShadow=level==='street'&&!economy;gfx.shadowMap.needsUpdate=true;save();fit();pauseGame()}],
 [sound?'Mute sound':'Turn on sound',()=>{toggle();pauseGame()}],['Home & characters',homeMenu],
 ['Restart story…',()=>dialog('New game','Start over?','<p>This clears your story progress, course notes and basket count on this device.</p>',[['Keep playing',closeDialog],['Reset progress',()=>{step=points=0;book=[];continueAt=null;save();location.reload()},'wide gold']])]
 ])
}
function notebook(){
 dialog('Notes for Goats','Notebook','<p>'+book.length+' of 9 notes collected. Visit a colored room and use E to save its lesson.</p>'+notes.map(([name,f,x,y,t,msg],i)=>'<div class="line">'+(book.includes(i)?'✓ ':'')+name+' Room<span>'+floorName(f)+'</span></div>'+(book.includes(i)?'<p>'+msg+'</p>':'')).join('')+'<a href="https://realprofessor2121-boop.github.io/notesforgoats/" target="_blank" rel="noopener">Visit Notes For Goats ↗</a>')
}
function vehicleStop(c){
 // Find a clear side of this vehicle, even when two are parked together.
 const candidates=[];
 for(const side of [-1,1])for(const offset of [0,.65,-.65,1.3,-1.3])for(const gap of [.64,.39,.92]){
  const d=(c.width/2+gap)*side,x=c.x+cos(c.yaw)*d+sin(c.yaw)*offset,y=c.y-sin(c.yaw)*d+cos(c.yaw)*offset;
  if(blocked('street',x,y,.28))continue;
  let margin=Infinity;
  for(const q of cars)if(q!==c)margin=min(margin,hypot(q.x-x,q.y-y)-hypot(c.x-x,c.y-y));
  if(c.parked&&y>7.81)continue;
  candidates.push([min(margin,1.4)-abs(offset)-abs(gap-.64),['street',x,y,atan2(c.x-x,c.y-y)]])
 }
 candidates.sort((a,b)=>b[0]-a[0]);
 return candidates[0]?.[1]||['street',c.x+2,c.y,-1.57]
}
function mapMenu(){
 if(menu||lock||fade)return;
 const go=goal();
 dialog('Fast travel','World map','<canvas id="chart" width="720" height="420" style="display:block;width:100%;background:#101725;border-radius:12px"></canvas><p>Choose a stop to travel on foot. Your vehicle stays where you parked it. Gold marks your next destination.</p><div class="row" id="stops"></div>');
 radar(true);
 function add(t,p,cls=''){let b=document.createElement('button');b.textContent=t;b.className=cls;b.onclick=()=>travel(p,t);$('stops').append(b)}
 if(!free&&go)add('Return to objective',objectiveStop(),'gold');
 if(level!=='street')add('Floor landing',landing(level),'gold');
 for(const [t,p] of Object.entries(locations))add(t,p);
 for(const c of cars)add(c.name,vehicleStop(c))
}
function floorName(l){return ({street:'Broadway',main:'Ground floor',upstairs:'Top floor',downstairs:'Basement',broad:'Old Black Room'})[l]}
function landing(l){return locations[floorName(l)]||locations.Broadway}
async function floorMenu(){
 const d=level==='street'?liftA:level==='downstairs'?liftB:null;
 if(d){lock=true;d.open=true;fx(110,.6,.09,300);clearKeys();await wait(645);d.t=1;paintDoor(d);lock=false}
 dialog('House lift','Choose floor','<p>Use the landing by the central stairs to change floors again.</p>',
 ['Ground floor','Top floor','Basement','Lift'].map(n=>[n==='Lift'?'Street exit':n,()=>{travel(locations[n],n==='Lift'?'Front drive':n);if(d)setTimeout(()=>d.open=false,800);if(n!=='Lift')advance('house')}]))
}
function collect(i){
 const [n,l,x,y,t,msg]=notes[i];if(!book.includes(i))book.push(i);remember();save();
 if(!free&&step===6&&book.length===9){step=7;save()}
 dialog('Day '+i+'  /  '+n+' Room',t,'<p>'+msg+'</p><p>'+book.length+' of 9 notes saved.</p>'+(book.length===9?'<p>You made it from Broadway to the house. Now take what you learned and pass it on.</p>':''),
 [['Keep exploring',closeDialog,'wide gold'],['Open notebook',notebook]])
}
const story=[
 ['Meet your guide','Walk to the gold marker and press E.','talk'],
 ['Visit the first Black Room','Use the stairs on the south side of Broadway.','origin'],
 ['Score a basket','Enter the court from the road. Hold Space, release in green.','basket'],
 ['Get behind the wheel','Stand beside the SUV and press E.','drive'],
 ['Drive to the house','Head north, then west at the crossroads.','arrive'],
 ['Enter the house','Brake, exit and use the front lift or side door.','house'],
 ['Collect the course notes','Explore all three floors. Use E at each colored dot.','notes'],
 ['The house is yours','All nine notes saved. Keep exploring or open your notebook.','end']
];
function advance(event){
 if(free||story[step][2]!==event)return;
 step++;if(step===6&&book.length===9)step=7;save();fx(340,.26,.08,680);
 toast(story[step][0]);if(!driving)remember();else if(step===5){continueAt=locations.Lift;save()}
}
const stairs={main:[-119.54,-1.45],upstairs:[-119.54,-1.45],downstairs:[-121.58,9.43],street:[-121.58,12.12]};
function goal(){
 if(free||step===7)return;
 if(level==='broad')return [1.94,-8.5];
 if(level!=='street'&&step<6)return stairs[level];
 if(step===0)return [8.51,-9.1];if(step===1)return [4.8,-9.71];if(step===2)return court?[court.x,court.y]:[28.55,-31.9];
 if(step===3||step===4&&!driving)return [cars[0].x,cars[0].y];
 if(step===4)return [-120,19];
 if(step===5||level==='street')return stairs.street;
 let remaining=notes.filter((n,i)=>n[1]===level&&!book.includes(i)).sort((a,b)=>dist(a[2],a[3])-dist(b[2],b[3]));
 if(remaining.length)return remaining[0].slice(2,4);
 return stairs[level]
}
function objectiveStop(){
 if(step<3)return locations[['Broadway','Black Room · Broadway','Street court'][step]];
 if(step<=4)return vehicleStop(cars[0]);
 if(step===5)return locations.Lift;
 return landing(notes.find((n,i)=>!book.includes(i))?.[1]||'main')
}
function talk(){
 advance('talk');dialog('Broadway  /  '+friend.name,'Where it began','<p>I was living in a little Black Room on Broadway, trying to find my way. I made music there before I could afford a studio.</p><p>Take the stairs just behind me. After that, try a shot at the court across the street. The road west leads to the house I built for my students.</p>',[['Let’s go',closeDialog,'gold']])
}
// Arcade basketball uses a timed release, a gravity arc through the hoop and a rebound.
let court=null;
function hoop(){
 if(level!=='street'||driving)return null;
 if(pos.x>27.9&&pos.x<46&&pos.y>-37.1&&pos.y<-26.5)return V(pos.x<36.95?29.65:44.31,-31.88,1.19);
 if(pos.x>-95.3&&pos.x<-82.95&&pos.y>-19.5&&pos.y<1.65)return V(-89.13,pos.y<-8.9?-17.22:-.41,1.15);
 return null
}
function meter(){return 1-abs((now-charge)*1.15%2-1)}
function pressSpace(){
 if(menu||fade||lock||!$('modal').hidden||driving||sight)return;
 if(court&&!ballFlight){charge=now;throwDir=atan2(court.x-pos.x,court.y-pos.y);angle=throwDir;pitch=.055}
 else if(!air&&!ballFlight)vy=4.5
}
function shoot(){
 if(charge===null)return;if(!court){charge=null;return}
 const value=meter(),good=value>=.57&&value<=.81;
 charge=null;shotPose=.48;const start=V(pos.x+.48*sin(throwDir),pos.y+.48*cos(throwDir),pos.z+1.94);
 let end=court.clone(),length=dist(end.x,end.y);
 if(!good)end.add(V(cos(throwDir),-sin(throwDir),0).multiplyScalar(value<.57?-.72:.72));
 ballFlight={start,end,good,dur:.86+length*.069,t:0,counted:false};fx(245,.13,.09,75)
}
function basketball(dt){
 court=hoop();const b=ballFlight;
 $('bar').hidden=charge===null;if(charge!==null)$('cursor').style.left=meter()*100+'%';
 shotPose=max(0,shotPose-dt);ball.visible=!!(court||b);
 if(!ball.visible)return;
 if(b){
  b.t+=dt;let f=b.t/b.dur;
  if(f<=1.5){
   ball.position.lerpVectors(b.start,b.end,f);ball.position.z+=4.9*b.dur*b.dur*f*(1-f);
   if(ball.position.z<b.start.z-1.78){ball.position.z=b.start.z-1.78+.54*abs(sin((f-1.19)*10));if(!b.hit){b.hit=true;fx(122,.13,.1)}}
  }
  if(f>=1&&!b.counted){b.counted=true;if(b.good){points++;advance('basket');save();toast('Swish!   +2 points');fx(280,.42,.07,890)}
   else{toast('Missed  ·  Release in the green');fx(127,.3,.12,50)}}
  if(f>1.5)ballFlight=null
 }else if(charge!==null){
  ball.position.set(pos.x+.52*sin(throwDir),pos.y+.52*cos(throwDir),pos.z+1.67)
 }else{
  const bounce=abs(sin(sceneTime*4.65));ball.position.set(pos.x+.47*cos(facing)+.17*sin(facing),pos.y-.47*sin(facing)+.17*cos(facing),pos.z+.15+bounce*.81)
 }
 ball.rotation.x-=dt*(b?9:3)
}
function movePlayer(dt){
 if(lock)return;
 let right=+held('KeyD')-held('KeyA')+stick[0],forward=+held('KeyW','ArrowUp')-held('KeyS','ArrowDown')+stick[1];
 angle+=(held('ArrowRight')-held('ArrowLeft'))*dt*2.05;
 let mag=hypot(forward,right),outside=level==='street';
 vel=charge!==null||shotPose?0:min(1,mag)*(held('ShiftLeft','ShiftRight')?(outside?6.4:4.15):outside?3.2:2.15);
 let dir=angle+atan2(right,forward);
 if(vel>0)facing+=delta(facing,dir)*min(1,15*dt);
 if(charge!==null||shotPose)facing=throwDir;
 const ds=vel*dt,n=max(1,Math.ceil(ds/.09));
 for(let j=0;j<n;j++){
  const dx=sin(dir)*ds/n,dy=cos(dir)*ds/n;
  if(!blocked(level,pos.x+dx,pos.y))pos.x+=dx;
  if(!blocked(level,pos.x,pos.y+dy))pos.y+=dy
 }
 if(air||vy){vy-=11.8*dt;air=max(0,air+vy*dt);if(!air)vy=0}
 pos.z=height(level,pos.x,pos.y);
 if(vel&&!air){player.phase+=dt*(5.2+vel*1.03);if(sin(player.phase*2)<-.83&&!player.stepped){fx(105,.058,.036,48);player.stepped=true}if(sin(player.phase*2)>0)player.stepped=false}
 
}
async function threshold(d,inside){
 if(lock)return;lock=true;clearKeys();d.open=true;fx(95,.45,.09,48);
 const broad=d===stairsDoor;
 if(broad){
  // The original Broadway door is smaller than the avatars. Cut at the stair landing.
  sight={from:[1.93,inside?-6.99:-10.14,2.24],to:[1.94,-8.77,2.05]};await wait(760);sight=null;lock=false;
  await travel(inside?locations['Black Room · Broadway']:['broad',1.9,-7.72,0],inside?'Broadway':'My first room on Broadway');if(!inside)advance('origin')
 }else{
  sight={from:inside?[-110.35,-7.3,1.57]:[-106.57,-12.08,1.21],to:[-108.59,-9.62,1.37]};
  await wait(760);sight=null;lock=false;
  await travel(inside?locations['House entrance']:['main',-110.47,-7.09,-1.42],inside?'East terrace':'NFG House  ·  Ground floor');
  if(!inside)advance('house')
 }
 d.open=false
}
function explore(a){
 const [name,l,x,y,title,verb,id]=a;
 if(id===4)return notebook();
 if(id===5)return dialog('Wardrobe','Shirt color','',Object.keys(colors).map(c=>[c,()=>{choose(selected,c);player.tops.forEach(m=>m.color.set(colors[c]));closeDialog()},'']));
 if(id===2){remember();toast('Rested  ·  Progress saved');return}
 if(id===7)return dialog('Church','Take a moment','<p>Which song helped you keep going when things were hard? Take a quiet minute, then carry that memory back to the studio.</p>',[['Return',closeDialog,'gold']]);
 if(id===0||id===1){lock=true;clearKeys();sight={training:id===0,t:0,swim:id===1};return}
 const cameras={3:[[-117.14,7.33,-3.79],[-109.2,7.6,-5.14]],6:[[-34,39.4,10.1],[-23.7,39.4,10.35]],8:[[-139.6,40.5,6.3],[-147.22,48.1,-.18]]};
 const [from,to]=cameras[id];sight={from,to,stay:true};
}
function context(){
 if(sight?.stay)return ['Return',()=>sight=null];
 if(lock||fade)return;
 if(driving)return [abs(driving.velocity)>1.6?'Brake to exit':'Exit '+driving.name,leaveCar];
 const opts=[];
 function offer(x,y,r,title,fn,weight=0){const d=dist(x,y);if(d<r)opts.push([title,fn,d+weight])}
 if(level==='street'){
  offer(8.51,-9.1,2.48,'Talk to '+(selected===2?'Notes':'Mentor'),talk);
  offer(4.75,-9.76,2.57,'Take stairs to Black Room',()=>threshold(stairsDoor,false));
  offer(-108.58,-9.64,4.3,'Open the house',()=>threshold(entry,false));
  for(const c of cars){
   const dx=pos.x-c.x,dy=pos.y-c.y;
   if(abs(dx*cos(c.yaw)-dy*sin(c.yaw))<c.width/2+1.85&&abs(dx*sin(c.yaw)+dy*cos(c.yaw))<c.length/2+1.65)
    opts.push(['Drive '+c.name,()=>board(c),dist(c.x,c.y)-.75])
  }
  offer(-12.84,8.16,7.4,(gate.open?'Close':'Open')+' garage',()=>toggleDoor(gate),-1)
 }
 if(level==='main')offer(-108.58,-9.64,3.95,'Exit house',()=>threshold(entry,true));
 if(level==='broad')offer(1.94,-8.7,2.66,'Return to Broadway',()=>threshold(stairsDoor,true));
 if(stairs[level])offer(...stairs[level],level==='street'?4.8:2.38,'Choose floor',floorMenu,level==='street'&&step===5?-3:0);
 for(const d of doors.slice(5))if(d.floor===level)offer(d.x,d.y,2.15,(d.open?'Close ':'Open ')+d.title,()=>toggleDoor(d),d.open?.93:0);
 notes.forEach(([name,l,x,y],i)=>{if(l===level)offer(x,y,2.18,'Read '+name+' note',()=>collect(i),book.includes(i)?1:-.31)});
 for(const a of activities)if(level===a[1])offer(a[2],a[3],2.22,a[5],()=>explore(a));
 return opts.sort((a,b)=>a[2]-b[2])[0]
}
function toggleDoor(d){
 if(d.open&&abs(pos.x-d.x)<(d.vertical?.37:d.width/2+.2)&&abs(pos.y-d.y)<(d.vertical?d.width/2+.2:.37))return toast('Step away from the doorway');
 d.open=!d.open;fx(116,.22,.11,55)
}
function use(){
 if(menu||fade||!$('modal').hidden)return;
 const a=context();if(a)a[1]();else if(!lock)toast('Move closer to a door, vehicle or marker')
}
function train(dt){
 const s=sight;s.t+=dt;
 if(s.training){
  const q=(1-cos(s.t*2*PI))/2,b=player.b;
  b.Hips.position.y-=q*.33;b.Spine.rotation.x+=q*.36;
  for(const k of ['L','R']){b[k+'Thigh'].rotation.x=-q*.97;b[k+'Shin'].rotation.x=q*1.72;b[k+'Foot'].rotation.x=-q*.75;b[k+'Arm'].rotation.x=-q*1.45}
 }else{
  const t=s.t/8;player.root.position.set(-129.36,-15.8+7.6*(1-cos(t*PI*2))/2,-8.95);
  player.root.rotation.z=t<.5?PI:0;player.skin.rotation.x=.1;
  player.b.RArm.rotation.x=sceneTime*5.4;player.b.LArm.rotation.x=sceneTime*5.4+PI;
  s.from=[-125.55,-12,-5.52];s.to=[-129.3,player.root.position.y,-8.1]
 }
 if(s.t>(s.training?10:8)){sight=null;lock=false;player.skin.rotation.x=PI/2;toast('Workout complete')}
}
let shadowX=-999,shadowY=0;
function follow(){
 const ride=!!driving,inside=level!=='street';
 if(sight?.from){camera.position.set(...sight.from);camera.lookAt(...sight.to);player.root.visible=!!sight.swim;return}
 const h=ride?2.23:eye?1.69:inside?1.35:court?1.65:1.38;
 let target=V(pos.x,pos.y,pos.z+h+air*.74);
 let distance=eye&&!ride?0:ride?8.65:inside?2.85:4.55;
 const behind=V(-sin(angle)*cos(pitch),-cos(angle)*cos(pitch),sin(pitch));
 for(let d=.12;d<=distance;d+=.105){
  const x=target.x+behind.x*d,y=target.y+behind.y*d;
  if(blocked(level,x,y,.125,true)||target.z+behind.z*d<height(level,x,y)+.25){distance=max(0,d-.23);break}
 }
 camera.position.copy(target).addScaledVector(behind,distance);
 if(court&&distance>.9){const shift=V(cos(angle)*.8,-sin(angle)*.8,0);if(!blocked(level,camera.position.x+shift.x,camera.position.y+shift.y,.15,true)){camera.position.add(shift);target.add(shift)}}
 camera.lookAt(target.clone().sub(behind));player.root.visible=ride?driving.id==='Tractor'||driving.id==='Lawnmover'||driving.id==='car4':distance>.79;
 if(!ride&&distance<.8)camera.position.z=pos.z+1.68+air
}
function tick(dt){
 sceneTime+=dt;
 if(!lock&&!sight){if(driving)drive(dt,driving);else movePlayer(dt)}
 for(const d of doors){
  const old=d.t;d.t=limit(d.t+(d.open?1:-1)*dt*1.94);if(d.t!==old)paintDoor(d)
 }
 player.foot.visible=!driving&&!air&&!sight;player.root.position.copy(pos);player.root.position.z+=air;player.root.rotation.z=PI-facing;
 if(driving){
  const off=driving.id==='car4'?-.46:0,along=driving.id==='Tractor'?-1.77:driving.id==='Lawnmover'?-.8:.13;
  player.root.position.add(V(cos(facing)*off+sin(facing)*along,-sin(facing)*off+cos(facing)*along,driving.id==='Tractor'?.81:driving.id==='Lawnmover'?.06:.16))
 }
 pose(player,sceneTime,driving?0:vel,!!driving,shotPose?1:charge!==null?.41:0,!!court,limit(air*2));
 if(friend.root.visible){pose(friend,sceneTime);friend.root.rotation.z=atan2(pos.x-8.51,-(pos.y+9.1))}
 if(sight?.training||sight?.swim)train(dt);
 basketball(dt);follow();camera.updateMatrixWorld();sky.position.copy(camera.position);
 if(level==='street'&&hypot(pos.x-shadowX,pos.y-shadowY)>13){
  shadowX=pos.x;shadowY=pos.y;sun.target.position.set(shadowX,shadowY,0);sun.position.set(shadowX+30,shadowY-32,54);gfx.shadowMap.needsUpdate=true
 }
 // Interior dressing only contributes to the street view near the house.
 packs.main.visible=level==='main'||level==='street'&&dist(-120,-5)<34;
 for(const c of cars)c.root.visible=level==='street'&&dist(c.x,c.y)<(economy?38:62);
 for(const [m,p,r,n] of distant){
  let range=r<.36?15:r<1.4?35:r<8?75:126;
  if(economy)range*=.59;
  m.visible=(level!=='street'&&level!=='broad')||dist(p.x,p.y)<range+r||!!sight
 }
 gfx.render(world,camera);hud()
}
// The radar is drawn from the exact same walkable floor slices used by physics.
const roomColors=['#888594','#fb4657','#ff9d47','#ffe25e','#4ce898','#5c88ff','#be7df3','#ff8dab','#ffffff'];
function radar(big=false){
 const map=$(big?'chart':'mini'),ctx=map.getContext('2d'),w=map.width,h=map.height,l=big?'street':level,out=l==='street';
 const scale=big?2.42:out?driving?2.8:5.3:12.6,ox=big?-35:pos.x,oy=big?5:pos.y;
 const X=x=>w/2+(x-ox)*scale,Y=y=>h/2-(y-oy)*scale;
 ctx.fillStyle='#131a2a';ctx.fillRect(0,0,w,h);
 function box(x,y,x2,y2,c){ctx.fillStyle=c;ctx.fillRect(X(x),Y(y2),(x2-x)*scale,(y2-y)*scale)}
 function dot(x,y,c,r=6){ctx.beginPath();ctx.arc(X(x),Y(y),r,0,PI*2);ctx.fillStyle=c;ctx.fill();ctx.strokeStyle='#0b0c1e';ctx.lineWidth=2;ctx.stroke()}
 if(out){
  ctx.fillStyle='#16334b';ctx.fillRect(0,0,w,h);
  box(-80,-81,108,105,'#232838');box(-159,-57,-38,18,'#263338');box(-205,10.7,109,27.4,'#505667');box(9.25,-76,26,110,'#505667');
  box(-130,-18,-108,7,'#865c46');box(-6,-9,5,9,'#603f51');
  box(27.4,-37.5,46.4,-26.3,'#2b7e82');box(-95,-19,-83,2,'#2b7e82')
 }
 const n=nav[l];ctx.save();ctx.translate(X(n.x),Y(n.y));ctx.scale(scale/n.s,-scale/n.s);
 ctx.drawImage(n.canvas,0,0);ctx.restore();
 if(out){
  for(const c of cars)dot(c.x,c.y,'#72d5fb',big?4:6);
  for(const [name,x,y] of [['Broadway',0,-8],['Court',37,-32],['House',-120,-6],['Gas',-26,44],['Church',-8,33],['Teepee',-56,33],['Ship',-147,48],['Shed',-95,-45]]){
   dot(x,y,'#e5e6fa',big?5:4);if(big){ctx.font='bold 16px Text';ctx.fillStyle='white';ctx.textAlign='center';ctx.fillText(name,X(x),Y(y)+22)}
  }
  if(friend)dot(8.51,-9.1,'#65f0ce',6)
 }else{
  notes.forEach(([name,f,x,y],i)=>{if(f===l)dot(x,y,roomColors[i],book.includes(i)?5:11)});
  for(const a of activities)if(l===a[1])dot(a[2],a[3],'#71eedd',6);
  if(stairs[l])dot(...stairs[l],'#ffcb53',8)
 }
 for(const d of doors)if(d.floor===l&&!big)dot(d.x,d.y,d.open?'#65eab1':'#fff',4.5);
 let g=goal();if(g&&(!big||level==='street')){
  const dx=g[0]-ox,dy=g[1]-oy,k=big?1:min(1,159/(scale*hypot(dx,dy)));
  dot(ox+k*dx,oy+k*dy,'#ffcf4f',11+sin(now*4)*2)
 }
 ctx.save();ctx.translate(X(pos.x),Y(pos.y));ctx.rotate(angle);ctx.fillStyle='#fff';ctx.strokeStyle='#16182f';ctx.lineWidth=2;
 ctx.beginPath();ctx.moveTo(0,-17);ctx.lineTo(11,12);ctx.lineTo(0,7);ctx.lineTo(-11,12);ctx.closePath();ctx.stroke();ctx.fill();ctx.restore();
 ctx.font='bold 23px Text';ctx.fillStyle='white';ctx.textAlign='center';ctx.fillText('N',big?w-23:w/2,30)
}
function set(id,s){if($(id).textContent!==s)$(id).textContent=s}
function hud(){
 const g=goal(),goalInfo=story[step];
 set('district',level==='street'?court?'Basketball':pos.x<-80?'The estate':pos.y>27?'North district':'Broadway':floorName(level));
 set('chapter',free?'Free roam  /  NFG 1':'Story  /  '+String(step+1).padStart(2,'0')+'  ·  08');
 set('objective',free?$('district').textContent:goalInfo[0]+(step===6?'  '+book.length+'/9':''));
 set('hint',level==='broad'?'Use E at the door to return to Broadway.':driving?'WASD to drive. Space brakes. E exits.':court?'Hold Shoot or Space and release in green.':free?'Explore the map or visit a course room.':level!=='street'&&step<6&&level!=='broad'?'Use M to return to the objective.':goalInfo[1]);
 $('pin').hidden=!g||!!sight;
 if(g&&!sight){
  const d=dist(...g),pt=V(...g,height(level,...g)+2.34).project(camera);
  let u=pt.x,v=pt.y;
  if(pt.z>1||pt.z< -1||!isFinite(u)){u=sin(atan2(g[0]-pos.x,g[1]-pos.y)-angle)>0?1:-1;v=0}
  $('pin').style.left=limit(50+u*50,6,94)+'%';$('pin').style.top=limit(50-v*50,29,79)+'%';
  $('pin').firstChild.textContent=Math.ceil(d)+' m';if(d<1.25)$('pin').hidden=true
 }
 action=context();$('action').hidden=!action;
 if(action&&$('action').dataset.prompt!==action[0]){$('action').innerHTML='<kbd>E</kbd>'+action[0];$('action').dataset.prompt=action[0]}
 set('stat',driving?Math.round(abs(driving.velocity)*3.6)+' km/h':court||ballFlight?points*2+' PTS':sight?.training?Math.floor(sight.t)+' / 10':sight?.swim?'Swimming':'');
 set('space',driving?'Brake':court?'Shoot':'Jump');set('use',driving?'Exit':'Use');$('run').hidden=!!driving;
 if(sceneTime>(hud.next||0)||hud.last!==level){radar();hud.next=sceneTime+.065;hud.last=level}
}
let drag=null;
function cameraMode(){if(!driving){eye=!eye;toast(eye?'First person':'Third person',1100)}else toast('Drag to look around the vehicle')}
$('action').onclick=use;$('guide').onclick=instructions;$('pause').onclick=pauseGame;$('atlas').onclick=mapMenu;$('cam').onclick=cameraMode;
$('screen').onpointerdown=e=>{drag=[e.clientX,e.clientY,e.pointerId];$('screen').setPointerCapture(e.pointerId)};
$('screen').onpointermove=e=>{
 if(!drag||drag[2]!==e.pointerId)return;
 const dx=e.clientX-drag[0],dy=e.clientY-drag[1];
 if(menu)spin+=dx*.012;else{angle+=dx*.006;pitch=limit(pitch+dy*.005,-.69,.94)}
 drag[0]=e.clientX;drag[1]=e.clientY
};
$('screen').onlostpointercapture=()=>drag=null;
function touchButton(id,code){
 const b=$(id);b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys[code]=true;if(code==='Space')pressSpace()};
 b.onlostpointercapture=()=>{keys[code]=false;if(code==='Space')shoot()}
}
touchButton('space','Space');touchButton('run','ShiftLeft');$('use').onclick=use;
let pad=$('stick');function joy(e){
 if(!pad.hasPointerCapture(e.pointerId))return;
 const a=pad.getBoundingClientRect();let x=(e.clientX-a.left-a.width/2)/(.37*a.width),y=(e.clientY-a.top-a.width/2)/(.37*a.width),d=max(1,hypot(x,y));
 x/=d;y/=d;stick=[x,-y];pad.firstChild.style.transform='translate('+x*90+'%,'+y*90+'%)'
}
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);joy(e)};pad.onpointermove=joy;pad.onlostpointercapture=()=>{stick=[0,0];pad.firstChild.style.transform=''};
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;
 const k=e.code;
 if(k==='Escape'){if(!$('modal').hidden)closeDialog();else if(sight?.stay)sight=null;else pauseGame();return}
 if(!$('modal').hidden){if(k==='KeyM'&&mode==='Fast travel')closeDialog();return}
 if(k==='Slash'&&!lock&&!fade){instructions();return}
 if(menu){if(k==='ArrowRight'||k==='ArrowLeft')choose((selected+(k==='ArrowRight'?1:3))%4);else if(k==='Enter'&&e.target===document.body)launch(false);return}
 if(fade||lock)return;
 if(['ArrowUp','ArrowLeft','ArrowRight','ArrowDown','Space','KeyE'].includes(k))e.preventDefault();
 keys[k]=true;if(k==='KeyE')use();if(k==='KeyM')mapMenu();if(k==='KeyV')cameraMode();if(k==='Space')pressSpace()
});
addEventListener('keyup',e=>{keys[e.code]=false;if(e.code==='Space')shoot()});
addEventListener('blur',clearKeys);addEventListener('pagehide',()=>{if(!menu)remember()});
animate();boot().catch(fail)

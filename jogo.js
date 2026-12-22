import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {MeshBVH} from 'three-mesh-bvh';
const $=i=>document.getElementById(i),V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),clamp=THREE.MathUtils.clamp,lerp=THREE.MathUtils.lerp;
const TOQUE=matchMedia('(pointer:coarse)').matches||/[?&]toque/.test(location.search);if(TOQUE)document.body.classList.add('toque');
const R=new THREE.WebGLRenderer({antialias:!TOQUE||devicePixelRatio<2,powerPreference:'high-performance'});
R.setPixelRatio(Math.min(devicePixelRatio,TOQUE?1.5:2));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.NoToneMapping;document.body.prepend(R.domElement);
const S=new THREE.Scene(),C=new THREE.PerspectiveCamera(58,1,.08,260);S.fog=new THREE.Fog(0xe9dcc0,38,120);
const resize=()=>{R.setSize(innerWidth,innerHeight);C.aspect=innerWidth/innerHeight;C.fov=C.aspect<1?70:58;C.updateProjectionMatrix()};addEventListener('resize',resize);resize();
// ---------- luz e ceu
S.add(new THREE.HemisphereLight(0xeef6ff,0xe2c79c,2.15));const sol=new THREE.DirectionalLight(0xfff0d2,2.3);sol.castShadow=true;sol.shadow.mapSize.setScalar(TOQUE?1024:2048);
Object.assign(sol.shadow.camera,{left:-17,right:17,top:17,bottom:-17,near:1,far:70});sol.shadow.bias=-.0006;sol.shadow.normalBias=.03;S.add(sol,sol.target);
{const g=new THREE.SphereGeometry(200,24,12),m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;void main(){float h=clamp(normalize(p).y,0.,1.);vec3 c=mix(vec3(.914,.863,.753),vec3(.45,.74,.90),smoothstep(0.,.38,h));gl_FragColor=vec4(c,1.);}'});var ceu=new THREE.Mesh(g,m);S.add(ceu)}
// ---------- carregamento
const EMB=window.EMB||null,dr=new DRACOLoader().setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/'),GL=new GLTFLoader().setDRACOLoader(dr);
const bytes=b=>{const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u.buffer};
async function glb(n){let b;if(EMB)b=bytes(EMB[n]);else for(let i=0;!b;i++)try{const r=await fetch(n+'.glb',{signal:AbortSignal.timeout?.([8000,25000,90000][i])});if(!r.ok)throw Error(n+' '+r.status);b=await r.arrayBuffer()}catch(e){if(i>1)throw e}return GL.parseAsync(b,'')}
const {ITENS,MAPA,ESTRELAS,LOCAIS}=await import(EMB?EMB.mapaURL:'./mapa.js');
let feito=0;const total=ITENS.length+2,passo=()=>{$('pb').style.width=(100*++feito/total)+'%'};
const mod={};let men,col;
async function fila(ls,n){const q=[...ls];await Promise.all(Array.from({length:n},async()=>{while(q.length)await q.shift()()}))}
const lam=m=>{const l=new THREE.MeshLambertMaterial({map:m.map||null,color:m.map?0xffffff:m.color});if(l.map)l.map.anisotropy=4;return l};
// ---------- terreno
const LIM=33,altura=(x,z)=>{const d=Math.hypot(x,z),k=clamp((d-30)/22,0,1);return k*k*(5+2.2*Math.sin(x*.13+1)+2*Math.cos(z*.16)+1.4*Math.sin((x+z)*.09))};
function chao(){const g=new THREE.PlaneGeometry(190,190,95,95).rotateX(-Math.PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,altura(p.getX(i),p.getZ(i)));g.computeVertexNormals();
 const N=1024,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d'),e=N/190,W=v=>(v+95)*e;x.fillStyle='#e7cd9b';x.fillRect(0,0,N,N);
 let sd=7;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
 x.filter='blur(6px)';for(let i=0;i<500;i++){x.fillStyle=rn()<.5?'#dfc18a55':'#f1dcb455';x.beginPath();x.ellipse(rn()*N,rn()*N,8+rn()*30,5+rn()*14,rn()*3,0,7);x.fill()}
 x.strokeStyle='#d3b27a';x.lineCap='round';x.lineWidth=3.6*e;const ln=(...a)=>{x.beginPath();x.moveTo(W(a[0]),W(a[1]));for(let i=2;i<a.length;i+=2)x.lineTo(W(a[i]),W(a[i+1]));x.stroke()};
 x.beginPath();x.arc(W(0),W(0),5.6*e,0,7);x.fillStyle='#d3b27a';x.fill();for(const m of MAPA)if(m[4]==='rua')ln(0,0,m[1]*.8,m[2]*.8);ln(0,0,0,34);ln(0,0,0,-30);x.filter='none';
 for(let i=0;i<5200;i++){x.fillStyle=rn()<.5?'#b8935c40':'#fff0cf60';x.fillRect(rn()*N,rn()*N,1+rn()*1.6,1+rn()*1.6)}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({map:t}));m.receiveShadow=true;S.add(m);
 const q=new THREE.PlaneGeometry(90,90,45,45).rotateX(-Math.PI/2),o=q.attributes.position;for(let i=0;i<o.count;i++)o.setY(i,altura(o.getX(i),o.getZ(i)));return q}
function palmeira(x,z,s,geos){const g=new THREE.Group(),y=altura(x,z);const mt=new THREE.MeshLambertMaterial({color:0x9a6a3e,flatShading:true}),mf=new THREE.MeshLambertMaterial({color:0x5c9b3a,flatShading:true,side:THREE.DoubleSide});
 let px=0;for(let i=0;i<6;i++){const c=new THREE.Mesh(new THREE.CylinderGeometry(.15-.012*i,.2-.012*i,.72,7),mt);px+=.035*i;c.position.set(px,.34+i*.66,0);c.rotation.z=-.05*i;c.castShadow=true;g.add(c)}
 for(let i=0;i<9;i++){const f=new THREE.BufferGeometry(),n=5,v=[],ix=[];for(let k=0;k<=n;k++){const u=k/n,w=.34*Math.sin(Math.PI*Math.min(1,u*.9+.1)),X=u*2.1,Y=.55*Math.sin(u*2.2)-u*u*1.35;v.push(X,Y-.1,-w,X,Y+.06,0,X,Y-.1,w);if(k<n){const a=k*3;ix.push(a,a+1,a+3,a+1,a+4,a+3,a+1,a+2,a+4,a+2,a+5,a+4)}}
  f.setAttribute('position',new THREE.Float32BufferAttribute(v,3));f.setIndex(ix);f.computeVertexNormals();const m=new THREE.Mesh(f,mf);m.position.set(px,4,0);m.rotation.y=i*.698;m.castShadow=true;g.add(m)}
 g.position.set(x,y,z);g.scale.setScalar(s);g.rotation.y=x*7;S.add(g);const c=new THREE.CylinderGeometry(.18*s,.2*s,4*s,8);c.translate(x,y+2*s,z);geos.push(c)}
let bvh;const colGeo=[];
function monta(){
 const limpa=g=>{const n=g.index?g.toNonIndexed():g.clone(),o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n.attributes.position.array),3));return o};
 colGeo.push(chao());for(const[x,z,s]of[[-25,-20,1.2],[24,-20,1],[-27,14,1.1],[27,18,1.25],[-9,27,1],[10,28,1.15],[-28,-3,.95],[29,3,1],[14,-28,1.1],[-13,-28,1.2],[4.6,5.6,.85],[-19,24,1.1],[20,26,.9]])palmeira(x,z,s,colGeo);
 const cm={};col.scene.updateMatrixWorld(true);col.scene.traverse(o=>{if(o.isMesh){const g=limpa(o.geometry.index?o.geometry:o.geometry);
   // posicoes quantizadas viram float na matriz do mundo
   const src=o.geometry.index?o.geometry.toNonIndexed():o.geometry,a=src.attributes.position,b=new Float32Array(a.count*3),v=V();for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);v.toArray(b,i*3)}g.setAttribute('position',new THREE.BufferAttribute(b,3));cm[o.name]=g}});
 const cont={};for(const m of MAPA)cont[m[0]]=(cont[m[0]]||0)+1;const M=new THREE.Matrix4(),q=new THREE.Quaternion(),ins={};
 for(const[id,x,z,gr=0,,y=0,s=1]of MAPA){q.setFromAxisAngle(V(0,1,0),gr*Math.PI/180);M.compose(V(x,y+altura(x,z),z),q,V(s,s,s));(ins[id]||=[]).push(M.clone());if(!cm[id])throw Error('sem colisao '+id);colGeo.push(cm[id].clone().applyMatrix4(M));
  if(id==='lanterna'){const h=y;const p=new THREE.BoxGeometry(.15,h+.95,.15);const w=V(0,0,0).applyMatrix4(M);const ps=new THREE.Mesh(p,new THREE.MeshLambertMaterial({color:0x8a5530}));const off=V(ITENS.find(i=>i.id==='lanterna').poste||0,0,0).applyQuaternion(q);ps.position.set(w.x+off.x,(h+.95)/2+altura(x,z),w.z+off.z);ps.rotation.y=gr*Math.PI/180;ps.castShadow=true;S.add(ps);const pc=p.clone();pc.applyMatrix4(new THREE.Matrix4().compose(ps.position,ps.quaternion,V(1,1,1)));colGeo.push(pc)}}
 for(const id in ins){const g=mod[id];g.updateMatrixWorld(true);g.traverse(o=>{if(!o.isMesh)return;const mt=lam(o.material);if(id==='lanterna'){mt.emissive=new THREE.Color(0xffc050);mt.emissiveMap=mt.map;mt.emissiveIntensity=.35}
   // malhas repetidas compartilham geometria, mas ficam separadas para o corte de camera
   for(const m of ins[id]){const k=new THREE.Mesh(o.geometry,mt);k.applyMatrix4(m.clone().multiply(o.matrixWorld));k.castShadow=k.receiveShadow=true;k.name=id;S.add(k)}})}
 const g=mergeGeometries(colGeo.map(limpa));bvh=new MeshBVH(g,{maxLeafTris:8});
 S.traverse(o=>{if(o!==S&&o.isMesh){o.updateMatrix();o.matrixAutoUpdate=false}});ceu.matrixAutoUpdate=true}
const raio=new THREE.Ray();const lanca=(o,d,max)=>{raio.origin.copy(o);raio.direction.copy(d);const h=bvh.raycastFirst(raio,THREE.DoubleSide);return h&&h.distance<=max?h:null},BAIXO=V(0,-1,0);
// ---------- estrelas
const est=[];function estrelas(){for(const[id,a,b,y]of LOCAIS){const m=MAPA.find(k=>k[0]===id),v=V(a,0,-b).applyAxisAngle(V(0,1,0),m[3]*Math.PI/180);ESTRELAS.push([m[1]+v.x,m[2]+v.z,y])}const s=new THREE.Shape();for(let i=0;i<10;i++){const r=i%2?.1:.22,a=i*Math.PI/5+Math.PI/2;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}const g=new THREE.ExtrudeGeometry(s,{depth:.06,bevelEnabled:true,bevelSize:.025,bevelThickness:.025,bevelSegments:1}).translate(0,0,-.03),m=new THREE.MeshLambertMaterial({color:0xffc31f,emissive:0xd98200,emissiveIntensity:.55});
 ESTRELAS.forEach(([x,z,y],i)=>{const h=lanca(V(x,y??15,z),BAIXO,40),e=new THREE.Mesh(g,m);e.position.set(x,(h?h.point.y:0)+.62,z);e.userData={y:e.position.y,i};e.castShadow=true;S.add(e);est.push(e)})}
// ---------- personagem
const boneco=new THREE.Group();S.add(boneco);const osso={};
function preparaMenino(){const g=men.scene;boneco.add(g);g.updateMatrixWorld(true);g.traverse(o=>{if(o.isBone){osso[o.name]={o,l:o.quaternion.clone(),w:o.getWorldQuaternion(new THREE.Quaternion()),y:o.position.clone()};osso[o.name].wi=osso[o.name].w.clone().invert()}if(o.isMesh){o.material=lam(o.material);o.castShadow=true;o.receiveShadow=false;o.frustumCulled=false}})}
const P={p:V(0,0,4),v:V(),chao:false,ar:0,dir:Math.PI,fase:0,cor:0,sal:0,pouso:0,t:0};
// movimentos: Universal Animation Library, de Quaternius (CC0), adaptados ao corpo do menino
let mix;const act={},peso={},PASSADA={Andar:.63,Trotar:2.37,Correr:2.45};
function preparaAnima(){mix=new THREE.AnimationMixer(men.scene);for(const c of men.animations){const a=act[c.name]=mix.clipAction(c);a.play();a.paused=true;a.setEffectiveWeight(0);peso[c.name]=0}peso.Parado=1}
const liso=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
function anima(dt){const vel=Math.hypot(P.v.x,P.v.z);P.t+=dt;P.vs=lerp(P.vs||0,vel,1-Math.exp(-12*dt));const v=P.vs;
 // no chao: parado > andar > trotar > correr, misturados pela velocidade
 const an=liso(.08,.55,v),tr=liso(.9,2.3,v),co=liso(3.1,4.2,v);const alvo={Parado:1-an,Andar:an*(1-tr),Trotar:an*tr*(1-co),Correr:an*tr*co,Pulo_sobe:0,Pulo_ar:0,Pulo_cai:0};
 const ps=lerp(lerp(PASSADA.Andar,PASSADA.Trotar,tr),PASSADA.Correr,co);P.fase=(P.fase+dt*Math.min(v/ps,2.3))%1;
 const noar=P.ar>.07;if(noar){if(!P.voo){P.voo=true;P.tv=P.v.y>1?.2:.75}P.tv+=dt*1.15}else if(P.voo){P.voo=false;P.tc=P.pouso>0?.12:9}
 P.pouso=Math.max(0,P.pouso-dt*4.5);P.tc=(P.tc??9)+dt*lerp(1.5,2.2,liso(.5,2.5,v));
 if(noar){for(const n in alvo)alvo[n]=0;const f=liso(.8,1.25,P.tv);alvo.Pulo_sobe=1-f;alvo.Pulo_ar=f}
 else{const c=(1-liso(.3,.95,P.tc))*lerp(.95,.3,liso(.4,2.2,v))*(P.tc<1?1:0);for(const n in alvo)alvo[n]*=1-c;alvo.Pulo_cai=c}
 const kk=1-Math.exp(-(noar?20:15)*dt);let soma=0;for(const n in alvo){peso[n]=lerp(peso[n],alvo[n],kk);soma+=peso[n]}
 const T=n=>act[n].getClip().duration;for(const n in alvo){const a=act[n];a.setEffectiveWeight(peso[n]/soma);a.time=PASSADA[n]?P.fase*T(n):n==='Pulo_sobe'?Math.min(P.tv||0,T(n)-.01):n==='Pulo_cai'?Math.min(P.tc,T(n)-.01):P.t%T(n)}
 mix.update(0);
 // inclina para dentro da curva e para a frente quando arranca
 let g=P.dir-(P.da??P.dir);g=Math.atan2(Math.sin(g),Math.cos(g));P.da=P.dir;const e=1-Math.exp(-9*dt);P.lz=lerp(P.lz||0,dt?clamp(-g/dt*.035*Math.min(v/4,1),-.2,.2):0,e);const ac=dt?(vel-(P.va??vel))/dt:0;P.va=vel;P.lx=lerp(P.lx||0,noar?0:clamp(ac*.012,-.12,.14),e);
 boneco.position.copy(P.p);boneco.rotation.set(P.lx,P.dir,P.lz,'YXZ');
 const pa=P.fase<.5;if(P.chao&&v>.5&&pa!==P.pa)som('passo',.3+.45*co);P.pa=pa}
// ---------- som
let ac,mudo=false;const som=(t,g=1)=>{if(!ac||mudo)return;const n=ac.currentTime,o=ac.createOscillator(),v=ac.createGain();v.connect(ac.destination);
 if(t==='passo'){const b=ac.createBufferSource(),f=ac.createBiquadFilter();b.buffer=ruido;f.type='lowpass';f.frequency.value=650+Math.random()*300;v.gain.setValueAtTime(.16*g,n);v.gain.exponentialRampToValueAtTime(.001,n+.09);b.connect(f).connect(v);b.start(n,Math.random()*.5,.1);return}
 const seq={pulo:[[260,0],[520,.12]],estrela:[[880,0],[1175,.07],[1568,.14]],pouso:[[150,0],[70,.09]],fim:[[523,0],[659,.13],[784,.26],[1047,.39]]}[t],d={pulo:.18,estrela:.4,pouso:.12,fim:1}[t];o.type=t==='pouso'?'sine':'triangle';for(const[f,a]of seq)t==='pulo'||t==='pouso'?(a?o.frequency.exponentialRampToValueAtTime(f,n+a):o.frequency.setValueAtTime(f,n)):o.frequency.setValueAtTime(f,n+a);v.gain.setValueAtTime(.13*g,n);v.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(v);o.start(n);o.stop(n+d)};let ruido;
function ligaSom(){if(ac){ac.resume();return}try{ac=new(window.AudioContext||webkitAudioContext)();ruido=ac.createBuffer(1,ac.sampleRate*.7,ac.sampleRate);const d=ruido.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch{}}
// ---------- controles
const K={},cam={y:0,p:.3,d:4.4,dr:4.4},tq={x:0,y:0,id:null,cid:null};let jogando=false,puloT=0;
const TEC={KeyW:'f',ArrowUp:'f',KeyS:'t',ArrowDown:'t',KeyA:'e',ArrowLeft:'e',KeyD:'d',ArrowRight:'d',ShiftLeft:'r',ShiftRight:'r'};
addEventListener('keydown',e=>{if(TEC[e.code]){K[TEC[e.code]]=1;if(jogando)e.preventDefault()}if(e.code==='Space'){if(jogando){if(!e.repeat){puloT=.13;K.p=1}e.preventDefault()}}if(e.repeat)return;if(e.code==='KeyP'&&comecou)pausa(jogando);if(e.code==='KeyR'&&jogando)volta();if(e.code==='KeyM')mudaSom();if(e.code==='KeyC'&&jogando){K.c=K.c?0:1;msg(K.c?'Andando devagar':'Passo normal',1)}});
addEventListener('keyup',e=>{if(TEC[e.code])K[TEC[e.code]]=0;if(e.code==='Space')K.p=0});const solta=()=>{for(const k in K)K[k]=0;tq.x=tq.y=0;tq.id=tq.cid=null;$('stk').firstChild.style.transform=''};addEventListener('blur',solta);
const cv=R.domElement,olha=(dx,dy,s)=>{cam.y-=dx*s;cam.p=clamp(cam.p+dy*s,-.35,1.25);cam.t=performance.now()};
cv.addEventListener('contextmenu',e=>e.preventDefault());
const base=()=>{const r=$('stk').getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]};
const stick=e=>{const[a,b]=base();let x=(e.clientX-a)/50,y=(e.clientY-b)/50;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}tq.x=x;tq.y=y;$('stk').firstChild.style.transform=`translate(${x*42}px,${y*42}px)`};
cv.addEventListener('pointerdown',e=>{if(!jogando)return;if(e.pointerType==='mouse'){if(document.pointerLockElement!==cv){const r=cv.requestPointerLock?.();r?.catch?.(()=>{})}tq.m=true;return}
 document.body.classList.add('toque');try{cv.setPointerCapture(e.pointerId)}catch{}if(e.clientX<innerWidth*.45&&tq.id===null){tq.id=e.pointerId;stick(e)}else if(tq.cid===null){tq.cid=e.pointerId;tq.cx=e.clientX;tq.cy=e.clientY}});
addEventListener('pointermove',e=>{if(!jogando)return;if(e.pointerType==='mouse'){if(document.pointerLockElement===cv||tq.m)olha(e.movementX,e.movementY,.0026);return}if(e.pointerId===tq.id)stick(e);else if(e.pointerId===tq.cid){olha(e.clientX-tq.cx,e.clientY-tq.cy,.0062);tq.cx=e.clientX;tq.cy=e.clientY}});
const up=e=>{tq.m=false;if(e.pointerId===tq.id){tq.id=null;tq.x=tq.y=0;$('stk').firstChild.style.transform=''}if(e.pointerId===tq.cid)tq.cid=null};addEventListener('pointerup',up);addEventListener('pointercancel',up);
cv.addEventListener('wheel',e=>{cam.d=clamp(cam.d+Math.sign(e.deltaY)*.4,2.2,8);e.preventDefault()},{passive:false});
const bp=$('pul');bp.addEventListener('pointerdown',e=>{e.preventDefault();puloT=.13;K.p=1;bp.classList.add('on')});for(const t of['pointerup','pointercancel','pointerleave'])bp.addEventListener(t,()=>{K.p=0;bp.classList.remove('on')});
const mudaSom=()=>{mudo=!mudo;$('bsom').style.opacity=mudo?.45:1};$('bsom').onclick=()=>{mudaSom();$('bsom').blur()};
// ---------- fisica
const RAIO=.21,ALT=1.16,seg=new THREE.Line3(),cx=new THREE.Box3(),tp=V(),cp=V(),dv=V();
function fisica(dt,mv){const ini=P.chao;const alvo=mv.v,ac_=P.chao?14:5,f=1-Math.exp(-ac_*dt);P.v.x+=(mv.x*alvo-P.v.x)*f;P.v.z+=(mv.z*alvo-P.v.z)*f;
 P.v.y-=(P.v.y>0&&!K.p?26:15.5)*dt;if(P.v.y<-18)P.v.y=-18;P.ar=P.chao?0:P.ar+dt;puloT-=dt;
 if(puloT>0&&(P.chao||P.ar<.1&&P.v.y<.5)){P.v.y=6.6;P.chao=false;P.ar=.1;puloT=0;som('pulo')}
 // degraus: sobe ate 36 cm sem precisar pular
 const h=Math.hypot(P.v.x,P.v.z);let sobe=0;if(P.chao&&h>.4){for(const a of[.27,.36]){tp.set(P.p.x+P.v.x/h*a,P.p.y+.42,P.p.z+P.v.z/h*a);const r=lanca(tp,BAIXO,.42);if(r&&Math.abs(r.face.normal.y)>.65){const d=.42-r.distance;if(d>.05&&d<.39)sobe=Math.max(sobe,d)}}}
 P.p.x+=P.v.x*dt;P.p.z+=P.v.z*dt;P.p.y+=P.v.y*dt;if(sobe)P.p.y+=Math.min(sobe+.02,dt*4.2)-Math.min(0,P.v.y*dt);
 seg.start.set(P.p.x,P.p.y+RAIO,P.p.z);seg.end.set(P.p.x,P.p.y+ALT-RAIO,P.p.z);cx.makeEmpty();cx.expandByPoint(seg.start);cx.expandByPoint(seg.end);cx.min.addScalar(-RAIO);cx.max.addScalar(RAIO);
 const x0=seg.start.x,y0=seg.start.y,z0=seg.start.z;let piso=false;
 bvh.shapecast({intersectsBounds:b=>b.intersectsBox(cx),intersectsTriangle:t=>{const d=t.closestPointToSegment(seg,tp,cp);if(d<RAIO){dv.subVectors(cp,tp);if(d<1e-6)return;dv.divideScalar(d);if(dv.y>.6)piso=true;seg.start.addScaledVector(dv,RAIO-d);seg.end.addScaledVector(dv,RAIO-d)}}});
 dv.set(seg.start.x-x0,seg.start.y-y0,seg.start.z-z0);P.p.add(dv);const chao=dv.y>Math.abs(dt*P.v.y*.25)&&piso||piso&&P.v.y<=0;
 if(chao){if(!ini&&P.ar>.18){P.pouso=clamp(-P.v.y/9,.25,1);som('pouso')}P.chao=true;P.v.y=Math.max(P.v.y,-.0)>0&&!sobe?P.v.y:-1}else if(sobe){P.chao=true;P.v.y=0}else{P.chao=false;const l=dv.length();if(l>1e-5){dv.divideScalar(l);const k=dv.dot(P.v);if(k<0)P.v.addScaledVector(dv,-k)}
  if(ini&&P.v.y<=0){tp.set(P.p.x,P.p.y+.2,P.p.z);const r=lanca(tp,BAIXO,.52);if(r){P.p.y=r.point.y-.002;P.chao=true;P.v.y=-1}}}
 const r=Math.hypot(P.p.x,P.p.z);if(r>LIM){P.p.x*=LIM/r;P.p.z*=LIM/r}const g=altura(P.p.x,P.p.z);if(P.p.y<g-.35){P.p.y=g+.05;P.v.y=0}}
const volta=()=>{P.p.set(0,.1,4);P.v.set(0,0,0);P.dir=Math.PI;cam.y=0;cam.p=.3};
// ---------- jogo
let peg=0,tempo=0,comecou=false,acabou=false,mt=0;const fmt=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0'),msg=(t,s=1.8)=>{$('msg').textContent=t;$('msg').style.opacity=1;mt=s};
const hud=()=>{$('est').textContent=`★ ${peg} / ${est.length}`};
function pausa(v,t='Pausado',p='',b='Continuar'){jogando=!v;solta();$('fim').hidden=!v;$('ft').textContent=t;$('fp').textContent=p||`${peg} de ${est.length} estrelas em ${fmt(tempo)}`;$('fc').textContent=b;if(v){document.exitPointerLock?.();$('fc').focus()}else $('fc').blur()}
$('bpau').onclick=()=>{if(comecou)pausa(true);$('bpau').blur()};$('fc').onclick=()=>{if(acabou){acabou=false;peg=0;tempo=0;est.forEach(e=>e.visible=true);volta();hud()}pausa(false)};
$('go').onclick=()=>{ligaSom();comecou=jogando=true;$('ini').hidden=true;$('go').blur();if(TOQUE&&innerWidth<1100&&!EMB)document.documentElement.requestFullscreen?.().catch(()=>{});msg('Ache as '+est.length+' estrelas!',2.4)};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&jogando)pausa(true)});
const dirv=V(),alvo=V(),cpos=V();let ult=0,acum=0;const PASSO=1/120;
function quadro(dt){
 if(jogando){tempo+=dt;let x=(K.d||0)-(K.e||0)+tq.x,z=(K.t||0)-(K.f||0)+tq.y;const l=Math.hypot(x,z),m=Math.min(1,l);const s=Math.sin(cam.y),c=Math.cos(cam.y);const mv={x:0,z:0,v:0};
  if(m>.12){x/=l;z/=l;mv.x=x*c+z*s;mv.z=-x*s+z*c;const tk=Math.hypot(tq.x,tq.y)>.1;mv.v=tk?(m>.9?4.4:.5+m*2.6):(K.r?4.4:K.c?1.1:2.9);const a=Math.atan2(mv.x,mv.z);let d=a-P.dir;d=Math.atan2(Math.sin(d),Math.cos(d));P.dir+=d*(1-Math.exp(-13*dt));
   if(performance.now()-(cam.t||0)>1400&&z<.4)cam.y-=x*dt*.75}
  acum=Math.min(acum+dt,.12);while(acum>=PASSO){fisica(PASSO,mv);acum-=PASSO}
  for(const e of est)if(e.visible){const d=Math.hypot(e.position.x-P.p.x,(e.position.y-P.p.y-.6)*.8,e.position.z-P.p.z);if(d<.62){e.visible=false;peg++;hud();som('estrela');if(peg===est.length){som('fim');acabou=true;let r=+(localStorage.recorde||0),n=!r||tempo<r;if(n)localStorage.recorde=tempo;setTimeout(()=>pausa(true,'Você achou todas!',`Tempo: ${fmt(tempo)}. ${n?'Novo recorde!':'Recorde: '+fmt(r)}`,'Jogar de novo'),900)}else if(est.length-peg<=3)msg(est.length-peg===1?'Falta só 1!':`Faltam ${est.length-peg}`)}}
  $('tmp').textContent=fmt(tempo);if(mt>0&&(mt-=dt)<=0)$('msg').style.opacity=0}
 const t=performance.now()/1000;for(const e of est)if(e.visible){e.rotation.y=t*2+e.userData.i;e.position.y=e.userData.y+Math.sin(t*2.4+e.userData.i)*.06;e.updateMatrix()}
 anima(jogando||!comecou?dt:0);
 if(!comecou){cam.y=Math.PI+Math.sin(t*.22)*.7;cam.p=.12;cam.d=4.2}
 alvo.set(P.p.x,P.p.y+1.02,P.p.z);P.cy=P.cy===undefined?alvo.y:lerp(P.cy,alvo.y,1-Math.exp(-14*dt));alvo.y=P.cy;dirv.set(Math.sin(cam.y)*Math.cos(cam.p),Math.sin(cam.p),Math.cos(cam.y)*Math.cos(cam.p));
 let d=cam.d*(C.aspect<1?1.15:1);const h=lanca(alvo,dirv,d+.25);const lim=h?Math.max(.55,h.distance-.25):d;cam.dr=lim<cam.dr?lerp(cam.dr,lim,1-Math.exp(-30*dt)):lerp(cam.dr,lim,1-Math.exp(-5*dt));C.position.copy(alvo).addScaledVector(dirv,cam.dr);C.lookAt(alvo);boneco.visible=cam.dr>.7;
 sol.target.position.set(P.p.x,P.p.y,P.p.z);sol.position.copy(sol.target.position).add(cpos.set(13,24,15));sol.target.updateMatrixWorld();ceu.position.copy(C.position);R.render(S,C)}
R.setAnimationLoop(ms=>{if(!bvh)return;const dt=Math.min(.1,(ms-ult)/1000||0);ult=ms;if(!window.__manual)quadro(dt)});
try{await fila([async()=>{men=await glb('menino');passo()},async()=>{col=await glb('col');passo()},...ITENS.map(i=>async()=>{mod[i.id]=(await glb('obj/'+i.id)).scene;passo()})],5);monta();preparaMenino();preparaAnima();estrelas();hud();volta();R.compile(S,C);$('pt').textContent=`${ITENS.length} objetos prontos`;$('go').disabled=false;$('go').focus()}
catch(e){console.error(e);$('pt').textContent='Não carregou: '+e.message+'. Confira a internet e recarregue a página.'}
window.__g={peso,act,boneco,P,K,cam,est,fisica,quadro,lanca,R,S,C,V,osso,volta,get bvh(){return bvh}};

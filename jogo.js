import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {MeshBVH} from 'three-mesh-bvh';
const $=i=>document.getElementById(i),V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),clamp=THREE.MathUtils.clamp,lerp=THREE.MathUtils.lerp;
const TOQUE=matchMedia('(pointer:coarse)').matches||/[?&]toque/.test(location.search);if(TOQUE)document.body.classList.add('toque');
const R=new THREE.WebGLRenderer({antialias:!TOQUE||devicePixelRatio<2,powerPreference:'high-performance'});
R.setPixelRatio(Math.min(devicePixelRatio,TOQUE?1.5:2));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.02;document.body.prepend(R.domElement);
const LUZ={sol:3.9,hemi:.85,amb:.5};const S=new THREE.Scene(),C=new THREE.PerspectiveCamera(58,1,.08,260);S.fog=new THREE.Fog(0xdcd3c0,45,175);
const resize=()=>{R.setSize(innerWidth,innerHeight);C.aspect=innerWidth/innerHeight;C.fov=C.aspect<1?70:58;C.updateProjectionMatrix()};addEventListener('resize',resize);resize();
// ---------- luz e ceu
const DSOL=V(15,17,11).normalize(),hemi=new THREE.HemisphereLight(0xd3dcf0,0xe0a868,LUZ.hemi),LUA=V(.34,.285,-1).normalize();S.add(hemi);
const vento={value:0},NT={uN:{value:0},uF:{value:1},tL:{value:null}};{const t=new THREE.DataTexture(new Uint8Array(4),1,1);t.needsUpdate=true;NT.tL.value=t}
const sol=new THREE.DirectionalLight(0xffd9a0,LUZ.sol);sol.castShadow=true;sol.shadow.mapSize.setScalar(TOQUE?1024:2048);
Object.assign(sol.shadow.camera,{left:-17,right:17,top:17,bottom:-17,near:1,far:70});sol.shadow.bias=-.0004;sol.shadow.normalBias=.014;sol.shadow.radius=2.2;S.add(sol,sol.target);
const CEU=`uniform float uN;uniform vec3 uL;vec3 ceuCor(vec3 d,vec3 s){float h=clamp(d.y,0.,1.);if(uN>.5){vec3 c=mix(vec3(.25,.31,.50),vec3(.075,.13,.33),smoothstep(0.,.34,h));c=mix(c,vec3(.022,.04,.14),smoothstep(.25,.95,h));float a=max(dot(d,uL),0.);return c+vec3(.62,.72,1.)*(pow(a,10.)*.10+pow(a,90.)*.20+pow(a,700.)*.22)+vec3(.30,.13,.03)*smoothstep(.16,0.,h)*.45;}vec3 c=mix(vec3(.80,.80,.74),vec3(.30,.60,.88),smoothstep(0.,.30,h));c=mix(c,vec3(.10,.34,.74),smoothstep(.22,.95,h));float a=max(dot(d,s),0.);return c+vec3(1.,.72,.38)*(pow(a,7.)*.22+pow(a,60.)*.45);}`;
{const g=new THREE.SphereGeometry(200,32,20),m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,toneMapped:false,uniforms:{s:{value:DSOL.clone()},uN:NT.uN,uL:{value:LUA},uT:vento},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 p;uniform vec3 s;uniform float uT;${CEU}
float H(vec2 q){return fract(sin(dot(q,vec2(41.3,289.1)))*45758.5);}float N(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+1.),f.x),f.y);}
float F(vec2 q){return N(q)*.5+N(q*2.1+3.)*.27+N(q*4.3+7.)*.15+N(q*8.7)*.08;}
float E3(vec3 d,float n,float lim){vec3 q=d*n,i=floor(q),f=fract(q)-.5;float h=fract(sin(dot(i,vec3(127.1,311.7,74.7)))*43758.5453);if(h<lim)return 0.;float b=fract(h*917.3);return smoothstep(.34,.04,length(f))*(.35+.65*b)*(.78+.22*sin(uT*(1.5+3.*b)+h*900.));}
void noite(vec3 d){vec3 c=ceuCor(d,uL);float al=smoothstep(.03,.22,d.y),a=dot(d,uL);
 vec3 mw=normalize(vec3(.75,.42,.5));float k=dot(d,mw),fx=exp(-k*k*16.);vec2 q=vec2(atan(d.z,d.x)*2.2,d.y*4.);float n=F(q*1.7+3.),n2=F(q*3.4+11.);float vl=fx*smoothstep(.30,.75,n)*(1.-.75*smoothstep(.5,.72,n2));
 c+=mix(vec3(.20,.24,.46),vec3(.44,.32,.40),n2)*vl*.62*al;
 float es=E3(d,62.,.978)+E3(d.zxy,105.,.982-.02*fx)*.75+E3(d.yzx,170.,.985-.035*fx)*.5;c+=mix(vec3(.75,.85,1.),vec3(1.,.90,.74),fract(d.x*37.))*es*al*(1.-smoothstep(.985,.998,a));
 vec2 w=d.xz/(d.y+.22)*1.5;float nu=smoothstep(.56,.80,F(w+uT*.006))*smoothstep(.02,.16,d.y);c=mix(c,vec3(.17,.23,.42)+vec3(.45,.50,.62)*pow(max(a,0.),24.),nu*.55);
 if(a>.99){vec3 X=normalize(cross(uL,vec3(0,1,0))),Y=cross(X,uL);vec2 m=vec2(dot(d,X),dot(d,Y))/.056;float l=length(m),fo=smoothstep(1.,.965,l);float cr=F(m*2.1+4.)*.6+F(m*5.+1.)*.4;vec3 lu=mix(vec3(.80,.83,.90),vec3(1.,.99,.94),smoothstep(.36,.60,cr))*(1.-.16*l*l);c=mix(c,lu,fo);}
 gl_FragColor=vec4(c,1.);}
void main(){vec3 d=normalize(p);if(uN>.5){noite(d);return;}vec3 c=ceuCor(d,s);if(d.y>.02){vec2 q=d.xz/(d.y+.22)*1.5;float n=F(q),n2=F(q+s.xz*.16);float k=smoothstep(.52,.74,n)*smoothstep(.02,.16,d.y);vec3 nu=mix(vec3(1.,.985,.95),vec3(.70,.78,.90),clamp((n2-n)*3.2+.35*smoothstep(.62,.9,n),0.,1.));c=mix(c,nu,k*.88);}
 c=mix(c,vec3(1.,.96,.84),smoothstep(.9988,.9993,dot(d,s)));gl_FragColor=vec4(c,1.);}`});var ceu=new THREE.Mesh(g,m);S.add(ceu);
 // reflexo do ceu nos materiais
 const cs=new THREE.Scene(),em=new THREE.Mesh(new THREE.SphereGeometry(50,24,16),new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{s:{value:DSOL.clone()},uN:NT.uN,uL:{value:LUA}},toneMapped:false,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 p;uniform vec3 s;${CEU}void main(){vec3 d=normalize(p);vec3 c=ceuCor(d,s);c=c*c+(uN>.5?vec3(.9,1.1,1.6)*pow(max(dot(d,uL),0.),60.):vec3(5.,3.9,2.5)*pow(max(dot(d,s),0.),90.));c=mix(c,uN>.5?vec3(.05,.045,.06):vec3(.62,.42,.22),smoothstep(.02,-.12,d.y));gl_FragColor=vec4(c,1.);}`}));cs.add(em);const pm=new THREE.PMREMGenerator(R);var AMB=[0,1].map(v=>{NT.uN.value=v;return pm.fromScene(cs,.02).texture});NT.uN.value=0;S.environment=AMB[0];S.environmentIntensity=LUZ.amb;pm.dispose()}
// ---------- carregamento
const EMB=window.EMB||null,dr=new DRACOLoader().setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/'),GL=new GLTFLoader().setDRACOLoader(dr);
const bytes=b=>{const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u.buffer};
async function glb(n){let b;if(EMB)b=bytes(EMB[n]);else for(let i=0;!b;i++)try{const r=await fetch(n+'.glb',{signal:AbortSignal.timeout?.([8000,25000,90000][i])});if(!r.ok)throw Error(n+' '+r.status);b=await r.arrayBuffer()}catch(e){if(i>1)throw e}return GL.parseAsync(b,'')}
const halos=[],postes=[];const {ITENS,MAPA,ESTRELAS,LOCAIS,JANELAS,LAMPADAS,VARAIS}=await import(EMB?EMB.mapaURL:'./mapa.js?v=c2065bae');
let feito=0;const total=ITENS.length+6,passo=()=>{$('pb').style.width=(100*++feito/total)+'%'};
const mod={};let men,col;const TX={};
async function textura(n){let u='tex/'+n+'.jpg';if(EMB)u=URL.createObjectURL(new Blob([bytes(EMB['tex/'+n])],{type:'image/jpeg'}));let t;for(let i=0;!t;i++)try{t=await new THREE.TextureLoader().loadAsync(u)}catch(e){if(i>2)throw Error('textura '+n);await new Promise(r=>setTimeout(r,400*(i+1)))}t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=TOQUE?4:8;
 if(n==='detalhe'){const c=document.createElement('canvas');c.width=512;c.height=3584;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(t.image,0,0);const a=new THREE.DataArrayTexture(new Uint8Array(x.getImageData(0,0,512,3584).data.buffer),512,512,7);a.wrapS=a.wrapT=THREE.RepeatWrapping;a.magFilter=THREE.LinearFilter;a.minFilter=THREE.LinearMipmapLinearFilter;a.generateMipmaps=true;a.anisotropy=t.anisotropy;a.needsUpdate=true;TX[n]=a;return}TX[n]=t}
async function fila(ls,n){const q=[...ls];await Promise.all(Array.from({length:n},async()=>{while(q.length)await q.shift()()}))}
const lumi=(m,chave,espec=.0)=>{const a=m.onBeforeCompile;m.onBeforeCompile=s=>{a.call(m,s);Object.assign(s.uniforms,NT);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace(/(#include <project_vertex>|gl_Position=projectionMatrix\*mvPosition;)/,`$1
 {vec4 wq=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 wq=instanceMatrix*wq;
 #endif
 vW=(modelMatrix*wq).xyz;}`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW;uniform float uN,uF;uniform sampler2D tL;').replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
 if(uN>.5){vec3 nw=inverseTransformDirection(normalize(mix(normal,nonPerturbedNormal,.55)),viewMatrix);vec2 qo=nw.xz*.32;vec4 lt=texture2D(tL,(vW.xz+qo)/96.+.5);if(lt.w>.002){vec3 lv=vec3(lt.x/lt.w+qo.x,lt.y/lt.w-vW.y,lt.z/lt.w+qo.y);float l2=length(lv);vec3 ld=lv/max(l2,.05);
  float f=lt.w*uF*1.15/(1.+.16*lv.y*lv.y);vec3 cl=mix(vec3(1.,.34,.085),vec3(1.,.54,.19),clamp(lt.w*.9,0.,1.))*f;reflectedLight.directDiffuse+=cl*material.diffuseColor*clamp((dot(nw,ld)+.32)/1.32,0.,1.);
  ${espec?`vec3 hv=normalize(ld+inverseTransformDirection(normalize(vViewPosition),viewMatrix));float rg=roughnessFactor;reflectedLight.directSpecular+=cl*pow(max(dot(nw,hv),0.),mix(70.,7.,rg))*mix(.55,.04,rg)*${espec.toFixed(2)};`:''}}}`)};m.customProgramCacheKey=()=>'lumi-'+chave;return m};
const RUG=[.62,.9,.95,.8,.92,.38,.42];
const relevo=(alt,f)=>`{vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition);float r1=dFdx(${alt}),r2=dFdy(${alt}),pf=smoothstep(20.,3.,length(vViewPosition))*${f};vec3 R1=cross(py,normal),R2=cross(normal,px);float dt=dot(px,R1);if(abs(dt)>1e-7)normal=normalize(abs(dt)*normal-pf*sign(dt)*(r1*R1+r2*R2));}`;
const lam=(m,tipo)=>{const l=new THREE.MeshStandardMaterial({map:m.map||null,color:m.map?0xffffff:m.color,roughness:tipo==='menino'?.62:.8,metalness:0});if(l.map)l.map.anisotropy=TOQUE?4:8;
 l.onBeforeCompile=s=>{s.uniforms.tD={value:TX.detalhe};const o=tipo!=='menino';
  if(o){s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 uv1,uv2;varying vec2 vD;varying float vK;').replace('#include <begin_vertex>','#include <begin_vertex>\nvD=uv1;vK=uv2.x;')}
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+(o?'varying vec2 vD;varying float vK;':'')+'uniform highp sampler2DArray tD;float hD=0.,cam=0.;')
  .replace('#include <map_fragment>','#include <map_fragment>\n'+(o?`cam=floor(vK*7.);vec3 det=texture(tD,vec3(vD,cam)).rgb*2.;hD=dot(det,vec3(.3,.6,.1));diffuseColor.rgb*=mix(vec3(1.),det,1.15);`:`hD=dot(diffuseColor.rgb,vec3(.35,.5,.15));diffuseColor.rgb=mix(vec3(hD),diffuseColor.rgb,1.08);`))
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+(o?`{int k=int(cam);float q[7]=float[7](${RUG.map(v=>v.toFixed(2)).join(',')});roughnessFactor=clamp(q[k]-(hD-1.)*.35,.2,1.);}`:`roughnessFactor=hD<.02?.42:.62;`))
  .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+(o?relevo('hD','.018'):relevo('hD','.010')))};
 if(tipo==='menino'){const a=l.onBeforeCompile;l.onBeforeCompile=s=>{a(s);s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nif(uN>.5)totalEmissiveRadiance+=diffuseColor.rgb*vec3(.13,.12,.15);')}}
 if(tipo==='casa'||tipo==='lanterna'){const a=l.onBeforeCompile;l.onBeforeCompile=s=>{a(s);s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 if(cam>4.5&&cam<5.5){vec3 q=diffuseColor.rgb;if(uN>.5&&q.b>q.r*1.4&&q.b>q.g*1.05){float vr=.78+.4*fract(sin(dot(floor(vW*.8),vec3(12.9,78.2,37.7)))*437.5);totalEmissiveRadiance+=mix(vec3(.75,.20,.025),vec3(1.,.47,.10),smoothstep(.05,.34,q.b))*1.05*vr*uF;diffuseColor.rgb=vec3(.35,.2,.08);}
  else if(q.g>.24&&q.r>q.g&&q.b<q.g*.8)totalEmissiveRadiance+=(uN>.5?vec3(1.,.36,.045)*1.25*uF:vec3(1.,.46,.10)*.55)*smoothstep(.22,.5,q.g);}${tipo==='lanterna'?'if(uN>.5)totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.5,.2)*.28*uF;':''}`)}}
 return lumi(l,tipo||'obj',tipo==='menino'?.5:1.)};
// ---------- terreno
const LIM=33,altura=(x,z)=>{const d=Math.hypot(x,z),k=clamp((d-30)/22,0,1);return k*k*(5+2.2*Math.sin(x*.13+1)+2*Math.cos(z*.16)+1.4*Math.sin((x+z)*.09))};
const onda=(x,z)=>.5+.25*Math.sin(x*.31+1.7*Math.sin(z*.19+.6))+.25*Math.cos(z*.27+1.9*Math.sin(x*.23+2.1));
const PALMAS=[[-25,-20,1.2],[24,-20,1],[-27,14,1.1],[27,18,1.25],[-9,27,1],[10,28,1.15],[-28,-3,.95],[29,3,1],[14,-28,1.1],[-13,-28,1.2],[4.6,5.6,.85],[-19,24,1.1],[20,26,.9]];let mascara,pes;// R: caminho de pedra, G: grama
const naMasc=(x,z,k)=>{const n=1024,a=Math.round((x+48)/96*n),b=Math.round((z+48)/96*n);return a<0||b<0||a>=n||b>=n?0:mascara[(b*n+a)*4+k]/255};
function chao(){const g=new THREE.PlaneGeometry(190,190,95,95).rotateX(-Math.PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,altura(p.getX(i),p.getZ(i)));g.computeVertexNormals();
 const N=1024,e=N/96,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d',{willReadFrequently:true}),W=v=>(v+48)*e;let sd=7;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
 x.fillStyle='#000';x.fillRect(0,0,N,N);x.globalCompositeOperation='lighter';
 // grama: manchas soltas, pe das casas e das palmeiras
 const mancha=(a,b,r,f=.9)=>{for(let k=0;k<7;k++){const t=rn()*6.3,d=rn()*r*.6,q=r*(.45+rn()*.45),X=W(a+Math.cos(t)*d),Y=W(b+Math.sin(t)*d),G=x.createRadialGradient(X,Y,0,X,Y,q*e);G.addColorStop(0,`rgba(0,255,0,${f*.55})`);G.addColorStop(1,'rgba(0,255,0,0)');x.fillStyle=G;x.fillRect(X-q*e,Y-q*e,2*q*e,2*q*e)}};
 for(const m of MAPA)if(m[4]==='rua'){const l=Math.hypot(m[1],m[2]),ux=m[1]/l,uz=m[2]/l;for(const s of[-1,1])mancha(m[1]-uz*s*3.1-ux*.8,m[2]+ux*s*3.1-uz*.8,2.1);mancha(m[1]+ux*3.4,m[2]+uz*3.4,2.6)}
 for(const[a,b]of PALMAS)mancha(a,b,2.2,1);for(let i=0;i<70;i++){const t=rn()*6.3,d=5+rn()*30;mancha(Math.cos(t)*d,Math.sin(t)*d,1+rn()*2.2,.8)}
 // caminhos apagam a grama e pintam o vermelho
 const ln=(w,...a)=>{x.lineWidth=w*e;x.beginPath();x.moveTo(W(a[0]),W(a[1]));for(let i=2;i<a.length;i+=2)x.lineTo(W(a[i]),W(a[i+1]));x.stroke()};x.lineCap=x.lineJoin='round';
 const ruas=w=>{const cv=(a,b)=>{const l=Math.hypot(a,b),o=(a*7+b*3)%2>0?1:-1,q=[];for(let i=0;i<=12;i++){const u=i/12,s=Math.sin(u*Math.PI)*.7*o;q.push(a*u-b/l*s,b*u+a/l*s)}ln(w,...q)};x.beginPath();x.arc(W(0),W(0),(4.3+w/2)*e,0,7);x.fill();for(const m of MAPA)if(m[4]==='rua')cv(m[1]*.8,m[2]*.8);cv(0,33);cv(0,-30)};
 x.globalCompositeOperation='source-over';x.filter='blur(5px)';x.fillStyle=x.strokeStyle='#000';ruas(3);x.globalCompositeOperation='lighter';x.filter='blur(4px)';x.fillStyle=x.strokeStyle='#f00';ruas(2.1);x.filter='none';
 mascara=x.getImageData(0,0,N,N).data;const mk=new THREE.CanvasTexture(c);mk.flipY=false;mk.anisotropy=4;pes=(gs)=>{x.globalCompositeOperation='lighter';x.fillStyle='#00f';for(const[bl,al]of[[14,.55],[5,.6]]){x.filter=`blur(${bl}px)`;x.globalAlpha=al;x.beginPath();for(const a of gs)for(let i=0;i<a.length;i+=9){if(Math.min(a[i+1]-altura(a[i],a[i+2]),a[i+4]-altura(a[i],a[i+2]),a[i+7]-altura(a[i],a[i+2]))>.3)continue;const g=(a[i+3]-a[i])*(a[i+8]-a[i+2])-(a[i+6]-a[i])*(a[i+5]-a[i+2])<0,u=g?6:3,v=g?3:6;x.moveTo(W(a[i]),W(a[i+2]));x.lineTo(W(a[i+u]),W(a[i+u+2]));x.lineTo(W(a[i+v]),W(a[i+v+2]));x.closePath()}x.fill()}x.filter='none';x.globalAlpha=1;mk.needsUpdate=true};
 const mt=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.93});mt.onBeforeCompile=s=>{Object.assign(s.uniforms,{tA:{value:TX.areia},tP:{value:TX.pedra},tG:{value:TX.grama},tM:{value:mk}});
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vC;').replace('#include <begin_vertex>','#include <begin_vertex>\nvC=position.xz;');
  s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(.95,.72,kpG);').replace('#include <common>',`#include <common>
float kpG=0.;varying vec2 vC;uniform sampler2D tA,tP,tG,tM;float hCh;
float lu(vec3 c){return dot(c,vec3(.3,.6,.1));}
float ond(vec2 p){return .5+.25*sin(p.x*.31+1.7*sin(p.y*.19+.6))+.25*cos(p.y*.27+1.9*sin(p.x*.23+2.1));}`)
  .replace('#include <map_fragment>',`vec2 u=vC;float n=ond(u),n2=ond(u.yx*2.7+9.);
 vec3 a1=texture2D(tA,u/5.2).rgb,a2=texture2D(tA,mat2(.77,.64,-.64,.77)*u/8.3+.37).rgb;vec3 ar=mix(a1,a2,smoothstep(.35,.65,n));
 ar*=mix(vec3(.93,.90,.86),vec3(1.05,1.04,1.03),n2);
 vec3 pe=texture2D(tP,u/3.4).rgb;pe*=mix(.92,1.06,n);
 vec3 gr=mix(texture2D(tG,u/3.1).rgb,texture2D(tG,mat2(.6,.8,-.8,.6)*u/4.7).rgb,smoothstep(.3,.7,n2));gr*=mix(vec3(1.12,1.02,.80),vec3(.90,1.,.9),n);
 vec2 mu=u/96.+.5;vec3 m=texture2D(tM,mu).rgb;float dentro=step(abs(u.x),47.)*step(abs(u.y),47.);m*=dentro;
 // a borda segue o desenho das pedras e das folhas, em vez de um degrade liso
 float hp=lu(pe),hg=lu(gr),ha=lu(ar);
 float kp=smoothstep(.42,.60,m.r+(hp-.45)*.55+(n2-.5)*.18),kg=smoothstep(.36,.56,m.g+(hg-.28)*.9+(n-.5)*.15);
 kpG=kp;vec3 co=mix(ar,pe,kp);co=mix(co,gr,kg*(1.-kp*.85));hCh=mix(mix(ha*.55,hp*1.15,kp),hg*.9,kg*(1.-kp*.85));
 co=mix(vec3(dot(co,vec3(.3,.6,.1))),co,1.2)*mix(vec3(.86,.80,.725),vec3(.88,.85,.81),kp)*mix(1.,.30,pow(m.b,.6));diffuseColor.rgb*=co;`)
  .replace('#include <normal_fragment_maps>',`{vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition);float r1=dFdx(hCh),r2=dFdy(hCh),pf=smoothstep(22.,5.,length(vViewPosition))*.085;vec3 R1=cross(py,normal),R2=cross(normal,px);float dt=dot(px,R1);
 if(abs(dt)>1e-7){vec3 gd=sign(dt)*(r1*R1+r2*R2);normal=normalize(abs(dt)*normal-pf*gd);}}`)};
 lumi(mt,'chao',1.4);const m=new THREE.Mesh(g,mt);m.receiveShadow=true;S.add(m);
 const q=new THREE.PlaneGeometry(90,90,45,45).rotateX(-Math.PI/2),o=q.attributes.position;for(let i=0;i<o.count;i++)o.setY(i,altura(o.getX(i),o.getZ(i)));return q}
// ---------- grama, flores e pedrinhas (so enfeite, sem colisao)
const pisa={value:V(0,-9,0)};
function relva(){let sd=99;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
 const tufo=(nf,alt,lar,abre)=>{const v=[],c=[],ix=[];for(let f=0;f<nf;f++){const t=f/nf*6.283+rn()*.7,h=alt*(.6+rn()*.5),a=abre*(.35+rn()*.8),r=.05*rn(),dx=Math.cos(t),dz=Math.sin(t),b=v.length/3;
   for(let k=0;k<4;k++){const u=k/3,w=lar*(1-u*u)*.5,d=r+a*u*u,y=h*(u-.18*u*u*(a/abre));if(k<3){v.push(dx*d-dz*w,y,dz*d+dx*w,dx*d+dz*w,y,dz*d-dx*w);c.push(u,u,u,u,u,u)}else{v.push(dx*d,y,dz*d);c.push(1,1,1)}}
   ix.push(b,b+1,b+2,b+1,b+3,b+2,b+2,b+3,b+4,b+3,b+5,b+4,b+4,b+5,b+6)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(v.map((_,i)=>i%3===1?1:0),3));g.setAttribute('alt',new THREE.Float32BufferAttribute(c.filter((_,i)=>i%3===0),1));g.setIndex(ix);return g};
 const mg=new THREE.MeshLambertMaterial({side:THREE.DoubleSide});mg.onBeforeCompile=s=>{s.uniforms.uT=vento;s.uniforms.uP=pisa;
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float alt;varying float vA;uniform float uT;uniform vec3 uP;').replace('#include <begin_vertex>',`#include <begin_vertex>
 vA=alt;vec3 o=instanceMatrix[3].xyz;float k=alt*alt;vec3 des=vec3(sin(uT*1.7+o.x*.55+o.z*.35)*.055+sin(uT*4.1+o.x*2.3)*.018,0.,cos(uT*1.3+o.z*.6)*.035)*k;
 vec2 af=o.xz-uP.xz;float ds=length(af);float em=(1.-smoothstep(.12,.62,ds))*(1.-smoothstep(.2,.6,abs(o.y-uP.y)));des.xz+=af/max(ds,.05)*em*.26*alt;des.y-=em*.16*alt;`).replace('#include <project_vertex>',`vec4 mvPosition=instanceMatrix*vec4(transformed,1.);mvPosition.xyz+=des;mvPosition=modelViewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vA;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=mix(.55,1.35,vA);').replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')};
 lumi(mg,'relva');const G=[tufo(TOQUE?8:13,.25,.026,.17),tufo(TOQUE?9:15,.42,.032,.30)],setor={},M=new THREE.Matrix4(),q=new THREE.Quaternion(),cor=new THREE.Color(),dn=V(0,-1,0),UP=V(0,1,0);
 const livre=(x,z)=>{const y=altura(x,z);let h=lanca(V(x,y+7,z),dn,8);return h&&Math.abs(h.point.y-y)<.12?y:null};
 const poe=(t,x,z,s,c)=>{const y=livre(x,z);if(y===null)return false;const k=t+'|'+Math.floor((x+48)/16)+'|'+Math.floor((z+48)/16);(setor[k]||=[]).push([x,y-.02,z,s,rn()*6.3,c]);return true};
 const alvo=TOQUE?3000:9000;let n=0;for(let i=0;i<alvo*14&&n<alvo;i++){const t=rn()*6.283,d=Math.sqrt(rn())*42,x=Math.cos(t)*d,z=Math.sin(t)*d,g=naMasc(x,z,1);const solta=g<.3&&onda(x*2.3,z*2.3)>.55&&rn()<.022;if(naMasc(x,z,0)>.3||!solta&&(g<.3||rn()>g*g*1.3))continue;const alta=rn()<(solta?.5:.16),seca=rn()*.5+onda(x,z)*.5;
  cor.setHSL(lerp(.245,.165,seca*seca)+(rn()-.5)*.02,lerp(.62,.56,seca),lerp(.17,.27,seca)*(.88+rn()*.24));if(poe(alta?1:0,x,z,.7+rn()*.65,cor.getHex()))n++}
 // flores e pedrinhas
 const fl=new THREE.IcosahedronGeometry(.032,0),pd=new THREE.DodecahedronGeometry(.075,0).scale(1,.62,.85);let nf=0;for(let i=0;i<9000&&nf<(TOQUE?120:260);i++){const x=(rn()-.5)*70,z=(rn()-.5)*70;if(naMasc(x,z,1)>.55&&naMasc(x,z,0)<.2&&poe(2,x,z,.8+rn()*.6,[0xffffff,0xffd34d,0xf07a9b,0xffb347][Math.floor(rn()*4)]))nf++}
 let np=0;for(let i=0;i<9000&&np<(TOQUE?160:380);i++){const x=(rn()-.5)*76,z=(rn()-.5)*76,r=naMasc(x,z,0);if(r<.3&&(r>.06||rn()<.25)&&poe(3,x,z,.45+rn()*rn()*1.7,[0xcdb083,0xb89a70,0xd9c39a][Math.floor(rn()*3)]))np++}
 const mf=lumi(new THREE.MeshLambertMaterial({flatShading:true}),'solto'),mp=mf,mats=[mg,mg,mf,mp],gs=[...G,fl,pd];const p=V(),e=V();
 for(const k in setor){const t=+k[0],l=setor[k],I=new THREE.InstancedMesh(gs[t],mats[t],l.length);l.forEach(([x,y,z,s,r,c],i)=>{q.setFromAxisAngle(UP,r);M.compose(p.set(x,t===2?y+.17+.06*s:t===3?y+.03:y,z),q,e.set(s,s,s));I.setMatrixAt(i,M);I.setColorAt(i,cor.set(c))});I.receiveShadow=true;I.castShadow=t===3;I.name='relva'+t;I.computeBoundingSphere();I.boundingSphere.radius+=.5;S.add(I)}
 return{n,nf,np}}
function palmeira(x,z,s,geos){const g=new THREE.Group(),y=altura(x,z);const mt=lumi(new THREE.MeshStandardMaterial({color:0x8a5a32,flatShading:true,roughness:.85}),'palma',.5),mf=lumi(new THREE.MeshStandardMaterial({color:0x4f9a2c,flatShading:true,side:THREE.DoubleSide,roughness:.5}),'palma',.5);
 let px=0;for(let i=0;i<6;i++){const c=new THREE.Mesh(new THREE.CylinderGeometry(.15-.012*i,.2-.012*i,.72,7),mt);px+=.035*i;c.position.set(px,.34+i*.66,0);c.rotation.z=-.05*i;c.castShadow=true;g.add(c)}
 for(let i=0;i<9;i++){const f=new THREE.BufferGeometry(),n=5,v=[],ix=[];for(let k=0;k<=n;k++){const u=k/n,w=.34*Math.sin(Math.PI*Math.min(1,u*.9+.1)),X=u*2.1,Y=.55*Math.sin(u*2.2)-u*u*1.35;v.push(X,Y-.1,-w,X,Y+.06,0,X,Y-.1,w);if(k<n){const a=k*3;ix.push(a,a+1,a+3,a+1,a+4,a+3,a+1,a+2,a+4,a+2,a+5,a+4)}}
  f.setAttribute('position',new THREE.Float32BufferAttribute(v,3));f.setIndex(ix);f.computeVertexNormals();const m=new THREE.Mesh(f,mf);m.position.set(px,4,0);m.rotation.y=i*.698;m.castShadow=true;g.add(m)}
 g.position.set(x,y,z);g.scale.setScalar(s);g.rotation.y=x*7;S.add(g);const c=new THREE.CylinderGeometry(.18*s,.2*s,4*s,8);c.translate(x,y+2*s,z);geos.push(c)}
let bvh;const colGeo=[];
function monta(){
 const limpa=g=>{const n=g.index?g.toNonIndexed():g.clone(),o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n.attributes.position.array),3));return o};
 colGeo.push(chao());for(const[x,z,s]of PALMAS)palmeira(x,z,s,colGeo);
 const cm={};col.scene.updateMatrixWorld(true);col.scene.traverse(o=>{if(o.isMesh){const g=limpa(o.geometry.index?o.geometry:o.geometry);
   // posicoes quantizadas viram float na matriz do mundo
   const src=o.geometry.index?o.geometry.toNonIndexed():o.geometry,a=src.attributes.position,b=new Float32Array(a.count*3),v=V();for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);v.toArray(b,i*3)}g.setAttribute('position',new THREE.BufferAttribute(b,3));cm[o.name]=g}});
 const cont={};for(const m of MAPA)cont[m[0]]=(cont[m[0]]||0)+1;const M=new THREE.Matrix4(),q=new THREE.Quaternion(),ins={};
 for(const[id,x,z,gr=0,,y=0,s=1]of MAPA){q.setFromAxisAngle(V(0,1,0),gr*Math.PI/180);M.compose(V(x,y+altura(x,z),z),q,V(s,s,s));(ins[id]||=[]).push(M.clone());if(!cm[id])throw Error('sem colisao '+id);colGeo.push(cm[id].clone().applyMatrix4(M));
  if(id==='lanterna'){const h=y;const p=new THREE.BoxGeometry(.15,h+.95,.15);{const u=p.attributes.uv,n=u.count,a=new Float32Array(n*2),b=new Float32Array(n*2).fill(.5/7);for(let i=0;i<n;i++){a[i*2]=u.getY(i)*(h+.95)/.95+x;a[i*2+1]=u.getX(i)*.16+(i>>2)*.23+z}p.setAttribute('uv1',new THREE.BufferAttribute(a,2));p.setAttribute('uv2',new THREE.BufferAttribute(b,2))}const w=V(0,0,0).applyMatrix4(M);const ps=new THREE.Mesh(p,lam({color:new THREE.Color(0xa3552a)},'poste'));const off=V(ITENS.find(i=>i.id==='lanterna').poste||0,0,0).applyQuaternion(q);ps.position.set(w.x+off.x,(h+.95)/2+altura(x,z),w.z+off.z);ps.rotation.y=gr*Math.PI/180;ps.castShadow=true;S.add(ps);const hl=halo(.7,1.5);{const c=V(...LAMPADAS.lanterna[0]).applyMatrix4(M);hl.position.copy(c);postes.push([w.x+off.x,h+.9+altura(x,z),w.z+off.z])}halos.push(hl);S.add(hl);const pc=p.clone();pc.applyMatrix4(new THREE.Matrix4().compose(ps.position,ps.quaternion,V(1,1,1)));colGeo.push(pc)}}
 for(const id in ins){const g=mod[id];g.updateMatrixWorld(true);g.traverse(o=>{if(!o.isMesh)return;const mt=lam(o.material,id==='lanterna'?id:/^(casa|torre|loja|patio|garagem|celeiro)/.test(id)?'casa':undefined);
   // malhas repetidas compartilham geometria, mas ficam separadas para o corte de camera
   for(const m of ins[id]){const k=new THREE.Mesh(o.geometry,mt);k.applyMatrix4(m.clone().multiply(o.matrixWorld));k.castShadow=k.receiveShadow=true;k.name=id;S.add(k)}})}
 const li=colGeo.map(limpa);pes(li.slice(1).map(q=>q.attributes.position.array));const g=mergeGeometries(li);bvh=new MeshBVH(g,{maxLeafTris:8});window.__relva=relva();
 S.traverse(o=>{if(o!==S&&o.isMesh){o.updateMatrix();o.matrixAutoUpdate=false}});ceu.matrixAutoUpdate=true}
const raio=new THREE.Ray();const lanca=(o,d,max)=>{raio.origin.copy(o);raio.direction.copy(d);const h=bvh.raycastFirst(raio,THREE.DoubleSide);return h&&h.distance<=max?h:null},BAIXO=V(0,-1,0);
const halo=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,214,130,.85)');g.addColorStop(.25,'rgba(255,170,60,.32)');g.addColorStop(1,'rgba(255,140,30,0)');x.fillStyle=g;x.fillRect(0,0,64,64);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return(o,q)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:o,fog:false}));s.scale.setScalar(q);return s}})();
// ---------- noite: luzes da vila, varal, vaga-lumes
let festa=null;const brilho=(ps,tam,cor,op)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(ps.flat(),3));return new THREE.Points(g,new THREE.PointsMaterial({map:halos[0].material.map,size:tam,color:cor,opacity:op,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}))};
function acende(){festa=new THREE.Group();const L=[],jan=[],lamp=[],M=new THREE.Matrix4(),q=new THREE.Quaternion();
 for(const[id,x,z,gr=0,,y=0,s=1]of MAPA){q.setFromAxisAngle(V(0,1,0),gr*Math.PI/180);M.compose(V(x,y+altura(x,z),z),q,V(s,s,s));
  for(const a of LAMPADAS[id]||[]){const p=V(...a).applyMatrix4(M),po=id==='lanterna';L.push({p,i:po?2.5:1.7,r:po?8.5:6});if(!po)lamp.push(p.toArray())}
  for(const a of JANELAS[id]||[]){const n=V(a[3],0,a[4]).applyQuaternion(q),p=V(a[0],a[1],a[2]).applyMatrix4(M).addScaledVector(n,.16);L.push({p,n,i:p.y>2.5?.65:.8,r:4.6});jan.push(p.addScaledVector(n,.05).toArray())}}
 // varal: fio com barriga e uma lampada a cada 70 cm
 const fios=[],bul=[];for(const[a,b]of VARAIS){const A=V(...postes[a]),B=V(...postes[b]),d=A.distanceTo(B),f=t=>{const p=A.clone().lerp(B,t);p.y-=4*t*(1-t)*Math.min(.5,d*.045);return p};fios.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({length:13},(_,i)=>f(i/12))),24,.011,4));const n=Math.round(d/.7);for(let i=1;i<n;i++){const p=f(i/n);p.y-=.07;bul.push(p)}for(let i=1;i<=3;i++)L.push({p:f(i/4),i:.42,r:4.2,livre:1})}
 festa.add(new THREE.Mesh(mergeGeometries(fios),new THREE.MeshBasicMaterial({color:0x120d0a})));const I=new THREE.InstancedMesh(new THREE.SphereGeometry(.043,8,6).scale(1,1.25,1),new THREE.MeshBasicMaterial({color:0xffd58a,toneMapped:false,fog:false}),bul.length);bul.forEach((p,i)=>I.setMatrixAt(i,M.makeTranslation(p.x,p.y,p.z)));festa.add(I);
 festa.add(brilho(bul.map(p=>p.toArray()),.62,0xffc070,.8),brilho(jan,1.5,0xff9a48,.34),brilho(lamp,1.9,0xffb060,.8));
 // mapa de luz visto de cima, com a sombra das paredes
 const N=384,e=96/N,a=new Float32Array(N*N*4),d=V(),o=V();for(const l of L){const x0=Math.max(0,Math.floor((l.p.x-l.r+48)/e)),x1=Math.min(N-1,Math.ceil((l.p.x+l.r+48)/e)),z0=Math.max(0,Math.floor((l.p.z-l.r+48)/e)),z1=Math.min(N-1,Math.ceil((l.p.z+l.r+48)/e));
  for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++){const x=(i+.5)*e-48,z=(j+.5)*e-48,dx=x-l.p.x,dz=z-l.p.z,d2=Math.hypot(dx,dz);if(d2>=l.r)continue;let k=1-(d2/l.r)**2;k*=k/(1+.34*d2*d2);if(l.n){const c=(dx*l.n.x+dz*l.n.z)/Math.max(d2,.05);k*=clamp(c*1.25+.1,0,1)*Math.min(1,.35+d2)}k*=l.i;if(k<.004)continue;
   if(!l.livre&&d2>.35){d.set(dx,altura(x,z)+.45-l.p.y,dz);const m=d.length();d.divideScalar(m);o.copy(l.p).addScaledVector(d,.3);if(lanca(o,d,m-.42))k*=.07}
   const t=(j*N+i)*4;a[t]-=dx*k;a[t+1]+=l.p.y*k;a[t+2]-=dz*k;a[t+3]+=k}}
 // suaviza so um pouco a borda das sombras
 const b=new Uint16Array(a.length);for(let j=0;j<N;j++)for(let i=0;i<N;i++)for(let c=0;c<4;c++){let v=0,w=0;for(let y=-1;y<2;y++)for(let x=-1;x<2;x++){const X=i+x,Y=j+y;if(X<0||Y<0||X>=N||Y>=N)continue;const g=(2-Math.abs(x))*(2-Math.abs(y));v+=a[(Y*N+X)*4+c]*g;w+=g}b[(j*N+i)*4+c]=THREE.DataUtils.toHalfFloat(v/w)}
 const t=new THREE.DataTexture(b,N,N,THREE.RGBAFormat,THREE.HalfFloatType);t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;NT.tL.value=t;
 // vaga-lumes nas manchas de grama
 const vp=[],vf=[];for(let i=0;i<20000&&vf.length<(TOQUE?70:150);i++){const x=(Math.random()-.5)*62,z=(Math.random()-.5)*62;if(naMasc(x,z,1)>.4&&naMasc(x,z,0)<.2){vp.push(x,altura(x,z)+.25+Math.random()*1.1,z);vf.push(Math.random())}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(vp,3));g.setAttribute('f',new THREE.Float32BufferAttribute(vf,1));const vg=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,uniforms:{uT:vento,uH:{value:1}},vertexShader:'attribute float f;uniform float uT,uH;varying float b;void main(){float t=uT*(.35+.3*f)+f*60.;vec3 q=position+vec3(sin(t)*.7+sin(t*2.3)*.2,sin(t*1.7+f*9.)*.28,cos(t*.8+f*20.)*.7);b=smoothstep(.1,.9,sin(uT*(.9+f)+f*70.));vec4 m=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(uH*.15/-m.z,2.,40.);}',fragmentShader:'varying float b;void main(){float l=length(gl_PointCoord-.5)*2.;float a=exp(-l*l*5.)*.55+smoothstep(.3,.05,l);gl_FragColor=vec4(vec3(.85,1.,.35)*a*b*(1.-smoothstep(.8,1.,l)),1.);}'}));vg.frustumCulled=false;vg.onBeforeRender=()=>{vg.material.uniforms.uH.value=R.domElement.height};festa.add(vg);S.add(festa)}
let fase='dia';const FASES={dia:{sol:0xffd9a0,fs:LUZ.sol,dir:V(15,17,11),ceu:0xd3dcf0,chao:0xe0a868,fh:LUZ.hemi,amb:LUZ.amb,nev:0xdcd3c0,n0:45,n1:175,ex:1.02,es:.45,hs:.32,ht:1.05,ho:.7,hl:1.5,rec:'recorde'},
 noite:{sol:0x7d9cff,fs:1.25,dir:V(13,17,-9),ceu:0x5470e0,chao:0x3b3566,fh:.7,amb:.7,nev:0x2b3868,n0:26,n1:150,ex:1.12,es:1.5,hs:.7,ht:1.7,ho:.62,hl:3.3,rec:'recorde_noite'}};
function aplica(n){fase=n;const f=FASES[n],no=n==='noite';if(no&&!festa)acende();if(festa)festa.visible=no;NT.uN.value=no?1:0;NT.uF.value=1;sol.color.set(f.sol);sol.intensity=f.fs;DSOL.copy(f.dir).normalize();QS.setFromRotationMatrix(new THREE.Matrix4().lookAt(DSOL,V(),V(0,1,0)));hemi.color.set(f.ceu);hemi.groundColor.set(f.chao);hemi.intensity=f.fh;S.environment=AMB[no?1:0];S.environmentIntensity=f.amb;S.fog.color.set(f.nev);S.fog.near=f.n0;S.fog.far=f.n1;R.toneMappingExposure=f.ex;
 if(est[0])est[0].material.emissiveIntensity=f.es;for(const e of est){e.userData.h.material.opacity=f.hs;e.userData.h.scale.setScalar(f.ht)}for(const h of halos){h.material.opacity=f.ho;h.scale.setScalar(f.hl);h.updateMatrix()}document.body.dataset.fase=n}
// ---------- estrelas
const est=[];function estrelas(){for(const[id,a,b,y]of LOCAIS){const m=MAPA.find(k=>k[0]===id),v=V(a,0,-b).applyAxisAngle(V(0,1,0),m[3]*Math.PI/180);ESTRELAS.push([m[1]+v.x,m[2]+v.z,y])}const s=new THREE.Shape();for(let i=0;i<10;i++){const r=i%2?.1:.22,a=i*Math.PI/5+Math.PI/2;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}const g=new THREE.ExtrudeGeometry(s,{depth:.06,bevelEnabled:true,bevelSize:.025,bevelThickness:.025,bevelSegments:1}).translate(0,0,-.03),m=new THREE.MeshStandardMaterial({color:0xffb400,emissive:0xff8a00,emissiveIntensity:.45,roughness:.25,metalness:.35});
 ESTRELAS.forEach(([x,z,y],i)=>{const h=lanca(V(x,y??15,z),BAIXO,40),e=new THREE.Mesh(g,m);e.position.set(x,(h?h.point.y:0)+.62,z);e.userData={y:e.position.y,i};e.castShadow=true;{const h=halo(.32,1.05);e.add(h);e.userData.h=h}S.add(e);est.push(e)})}
const QS=new THREE.Quaternion();
// ---------- personagem
const boneco=new THREE.Group();S.add(boneco);const osso={};
function preparaMenino(){const g=men.scene;boneco.add(g);g.updateMatrixWorld(true);g.traverse(o=>{if(o.isBone){osso[o.name]={o,l:o.quaternion.clone(),w:o.getWorldQuaternion(new THREE.Quaternion()),y:o.position.clone()};osso[o.name].wi=osso[o.name].w.clone().invert()}if(o.isMesh){o.material=lam(o.material,'menino');o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false}})}
const P={p:V(0,0,4),v:V(),chao:false,ar:0,dir:Math.PI,fase:0,cor:0,sal:0,pouso:0,t:0};
// movimentos: Universal Animation Library, de Quaternius (CC0), adaptados ao corpo do menino
let mix;const act={},peso={},PASSADA={Andar:.63,Trotar:2.12,Correr:2.45};
function preparaAnima(){mix=new THREE.AnimationMixer(men.scene);for(const c of men.animations){const a=act[c.name]=mix.clipAction(c);a.play();a.paused=true;a.setEffectiveWeight(0);peso[c.name]=0}peso.Parado=1;medeSola();fazSombra()}
const SOLA={};function medeSola(){const M=[],v=V();men.scene.traverse(o=>{if(o.isMesh)M.push(o)});boneco.position.set(0,0,0);boneco.rotation.set(0,0,0);const pt=(m,i)=>m.getVertexPosition(i,v).applyMatrix4(m.matrixWorld).y;
 const poe=(n,f)=>{for(const k in act)act[k].setEffectiveWeight(k===n?1:0);act[n].time=f*act[n].getClip().duration*.999;mix.update(0);boneco.updateMatrixWorld(true);for(const m of M)m.skeleton?.update()};
 poe('Parado',0);let L=[];for(const m of M)for(let i=0;i<m.geometry.attributes.position.count;i+=3)if(pt(m,i)<.16)L.push([m,i]);const p=Math.ceil(L.length/260);L=L.filter((_,i)=>i%p===0);
 for(const n in PASSADA)SOLA[n]=Array.from({length:24},(_,k)=>{poe(n,k/24);let a=9;for(const[m,i]of L)a=Math.min(a,pt(m,i));return Math.max(0,a)})}
const sola=(n,f)=>{const a=SOLA[n],x=f*24,i=Math.floor(x);return lerp(a[i%24],a[(i+1)%24],x-i)};
// sombra de contato embaixo dos pes
let sombra;function fazSombra(){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(20,10,4,1)');g.addColorStop(.45,'rgba(20,10,4,.62)');g.addColorStop(1,'rgba(20,10,4,0)');x.fillStyle=g;x.fillRect(0,0,64,64);
 sombra=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,toneMapped:false}));sombra.renderOrder=1;S.add(sombra)}
const nS=V(),eY=V(0,1,0),oS=V();function poeSombra(){oS.set(P.p.x,P.p.y+.45,P.p.z);const h=lanca(oS,BAIXO,3.2),a=h?h.distance-.45:9;sombra.visible=!!h&&boneco.visible;if(!h)return;nS.copy(h.face.normal);if(nS.y<0)nS.negate();sombra.quaternion.setFromUnitVectors(eY,nS);sombra.position.copy(h.point).addScaledVector(nS,.012);const k=clamp(a/1.8,0,1);sombra.scale.setScalar(lerp(.74,1.05,k));sombra.material.opacity=lerp(.62,.12,k)}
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
 {let b=0;for(const n in PASSADA){const q=peso[n]/soma;b+=q*sola(n,P.fase)}P.baixa=lerp(P.baixa||0,noar?0:b*.85,1-Math.exp(-45*dt));}
 boneco.position.copy(P.p);boneco.position.y-=P.baixa;boneco.rotation.set(P.lx,P.dir,P.lz,'YXZ');
 const pa=P.fase<.5;if(P.chao&&v>.5&&pa!==P.pa)som('passo',.3+.45*co);P.pa=pa}
// ---------- som
let ac,mudo=false,grilo=1;const som=(t,g=1)=>{if(!ac||mudo)return;const n=ac.currentTime;if(t==='grilo'){const o=ac.createOscillator(),v=ac.createGain(),k=.004+Math.random()*.009;o.frequency.value=3900+Math.random()*700;v.gain.value=0;for(let i=0;i<3+Math.random()*3;i++){const a=n+i*.062;v.gain.setValueAtTime(0,a);v.gain.linearRampToValueAtTime(k,a+.012);v.gain.linearRampToValueAtTime(0,a+.042)}o.connect(v).connect(ac.destination);o.start(n);o.stop(n+.5);return}const o=ac.createOscillator(),v=ac.createGain();v.connect(ac.destination);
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
const livre0=V(0,.1,4);
function fisica(dt,mv){const ini=P.chao,xi=P.p.x,yi=P.p.y,zi=P.p.z;const alvo=mv.v,ac_=P.chao?14:5,f=1-Math.exp(-ac_*dt);P.v.x+=(mv.x*alvo-P.v.x)*f;P.v.z+=(mv.z*alvo-P.v.z)*f;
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
 const r=Math.hypot(P.p.x,P.p.z);if(r>LIM){P.p.x*=LIM/r;P.p.z*=LIM/r}const g=altura(P.p.x,P.p.z);if(P.p.y<g-.35){P.p.y=g+.05;P.v.y=0}
 if(!P.chao&&P.v.y<0&&Math.abs(P.p.y-yi)<.0015)P.trav=(P.trav||0)+dt;else P.trav=0;
 if(P.trav>.08){P.chao=true;P.ar=0;P.v.y=-1;P.vao=(P.vao||0)+(mv.v>0?dt:0);if(P.vao>1.3){P.p.copy(livre0);P.v.set(0,0,0);P.vao=P.trav=0}}
 else if(P.chao&&piso){const a=Math.hypot(P.p.x-xi,P.p.z-zi)/dt;if(a>1.5){P.vao=0;P.liv=(P.liv||0)+dt;if(P.liv>.12){livre0.copy(P.p);P.liv=0}}else P.liv=0}}
const volta=()=>{P.p.set(0,.1,4);P.v.set(0,0,0);P.dir=Math.PI;cam.y=0;cam.p=fase==='noite'?.13:.3};
// ---------- jogo
let peg=0,tempo=0,comecou=false,acabou=false,mt=0;const fmt=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0'),msg=(t,s=1.8)=>{$('msg').textContent=t;$('msg').style.opacity=1;mt=s};
const hud=()=>{$('est').textContent=`★ ${peg} / ${est.length}`};
function pausa(v,t='Pausado',p='',b='Continuar'){jogando=!v;solta();$('fim').hidden=!v;$('ft').textContent=t;$('fp').textContent=p||`${peg} de ${est.length} estrelas em ${fmt(tempo)}`;$('fc').textContent=b;if(v){document.exitPointerLock?.();$('fc').focus()}else $('fc').blur()}
$('bpau').onclick=()=>{if(comecou)pausa(true);$('bpau').blur()};$('fc').onclick=()=>{if(acabou)zera();pausa(false)};
$('go').onclick=()=>{ligaSom();volta();cam.d=4.4;comecou=jogando=true;$('ini').hidden=true;document.activeElement?.blur();if(TOQUE&&innerWidth<1100&&!EMB)document.documentElement.requestFullscreen?.().catch(()=>{});msg('Ache as '+est.length+' estrelas!',2.4)};
const zera=()=>{acabou=false;peg=0;tempo=0;est.forEach(e=>e.visible=true);volta();hud();$('tmp').textContent=fmt(0)};
const recs=()=>{for(const n in FASES){const v=+(localStorage[FASES[n].rec]||0);$('rec_'+n).textContent=v?'Recorde '+fmt(v):'Ainda sem recorde'}};
for(const n in FASES)$('f_'+n).onchange=()=>{if($('f_'+n).checked){localStorage.fase=n;if(bvh)aplica(n)}};
const pedida=/[?&]fase=(dia|noite)/.exec(location.search)?.[1]||localStorage.fase;if(FASES[pedida])$('f_'+pedida).checked=true;recs();
$('troca').onclick=()=>{zera();comecou=jogando=false;$('msg').style.opacity=0;$('fim').hidden=true;recs();$('ini').hidden=false;$('f_'+fase).focus()};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&jogando)pausa(true)});
const dirv=V(),alvo=V(),cpos=V();let ult=0,acum=0;const PASSO=1/120;
function quadro(dt){
 if(jogando){tempo+=dt;let x=(K.d||0)-(K.e||0)+tq.x,z=(K.t||0)-(K.f||0)+tq.y;const l=Math.hypot(x,z),m=Math.min(1,l);const s=Math.sin(cam.y),c=Math.cos(cam.y);const mv={x:0,z:0,v:0};
  if(m>.12){x/=l;z/=l;mv.x=x*c+z*s;mv.z=-x*s+z*c;const tk=Math.hypot(tq.x,tq.y)>.1;mv.v=tk?(m>.9?4.4:.5+m*2.6):(K.r?4.4:K.c?1.1:2.9);const a=Math.atan2(mv.x,mv.z);let d=a-P.dir;d=Math.atan2(Math.sin(d),Math.cos(d));P.dir+=d*(1-Math.exp(-13*dt));
   if(performance.now()-(cam.t||0)>1400&&z<.4)cam.y-=x*dt*.75}
  acum=Math.min(acum+dt,.12);while(acum>=PASSO){fisica(PASSO,mv);acum-=PASSO}
  for(const e of est)if(e.visible){const d=Math.hypot(e.position.x-P.p.x,(e.position.y-P.p.y-.6)*.8,e.position.z-P.p.z);if(d<.62){e.visible=false;peg++;hud();som('estrela');if(peg===est.length){som('fim');acabou=true;const rc=FASES[fase].rec;let r=+(localStorage[rc]||0),n=!r||tempo<r;if(n)localStorage[rc]=tempo;setTimeout(()=>pausa(true,'Você achou todas!',`Tempo: ${fmt(tempo)}. ${n?'Novo recorde!':'Recorde: '+fmt(r)}`,'Jogar de novo'),900)}else if(est.length-peg<=3)msg(est.length-peg===1?'Falta só 1!':`Faltam ${est.length-peg}`)}}
  $('tmp').textContent=fmt(tempo);if(mt>0&&(mt-=dt)<=0)$('msg').style.opacity=0}
 const t=performance.now()/1000;for(const e of est)if(e.visible){e.rotation.y=t*2+e.userData.i;e.position.y=e.userData.y+Math.sin(t*2.4+e.userData.i)*.06;e.updateMatrix()}
 anima(jogando||!comecou?dt:0);vento.value+=dt;if(fase==='noite'){NT.uF.value=1+.035*Math.sin(t*11)+.03*Math.sin(t*17.3+1)+.02*Math.sin(t*5.1);if(jogando&&(grilo-=dt)<0){grilo=.7+Math.random()*1.6;som('grilo')}}pisa.value.copy(P.p);
 if(!comecou){const no=fase==='noite';cam.y=(no?.1:Math.PI)+Math.sin(t*.22)*(no?.4:.7);P.dir=no?.25:Math.PI;cam.p=no?.04:.12;cam.d=4.2}
 alvo.set(P.p.x,P.p.y+1.02,P.p.z);P.cy=P.cy===undefined?alvo.y:lerp(P.cy,alvo.y,1-Math.exp(-14*dt));alvo.y=P.cy;dirv.set(Math.sin(cam.y)*Math.cos(cam.p),Math.sin(cam.p),Math.cos(cam.y)*Math.cos(cam.p));
 let d=cam.d*(C.aspect<1?1.15:1);const h=lanca(alvo,dirv,d+.25);const lim=h?Math.max(.55,h.distance-.25):d;cam.dr=lim<cam.dr?lerp(cam.dr,lim,1-Math.exp(-30*dt)):lerp(cam.dr,lim,1-Math.exp(-5*dt));C.position.copy(alvo).addScaledVector(dirv,cam.dr);C.lookAt(alvo);boneco.visible=cam.dr>.7;poeSombra();
 {const u=34/sol.shadow.mapSize.x,k=sol.shadow.camera;sol.position.copy(P.p).addScaledVector(DSOL,32);sol.target.position.copy(P.p);k.updateMatrixWorld();cpos.copy(P.p).applyQuaternion(QS.clone().invert());cpos.x=Math.round(cpos.x/u)*u;cpos.y=Math.round(cpos.y/u)*u;cpos.applyQuaternion(QS);sol.target.position.copy(cpos);sol.position.copy(cpos).addScaledVector(DSOL,32)}sol.target.updateMatrixWorld();ceu.position.copy(C.position);R.render(S,C)}
R.setAnimationLoop(ms=>{if(!bvh)return;const dt=Math.min(.1,(ms-ult)/1000||0);ult=ms;if(!window.__manual)quadro(dt)});
try{await fila([async()=>{men=await glb('menino');passo()},async()=>{col=await glb('col');passo()},...['areia','pedra','grama','detalhe'].map(n=>async()=>{await textura(n);passo()}),...ITENS.map(i=>async()=>{mod[i.id]=(await glb('obj/'+i.id)).scene;passo()})],5);monta();preparaMenino();preparaAnima();estrelas();hud();volta();aplica($('f_noite').checked?'noite':'dia');R.compile(S,C);document.body.classList.add('pronto');$('pt').textContent=`${ITENS.length} objetos prontos`;$('go').disabled=false;$('go').focus()}
catch(e){console.error(e);$('pt').textContent='Não carregou: '+e.message+'. Confira a internet e recarregue a página.'}
window.__g={LUZ,anima,FASES,NT,aplica,hemi,get fase(){return fase},sol,peso,act,boneco,P,K,cam,est,fisica,quadro,lanca,R,S,C,V,osso,volta,get bvh(){return bvh}};

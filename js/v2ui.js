window.__rw=function(){/* Airport: the plane has the whole screen. It gathers out of points, rolls down a runway of floating slabs behind the text, takes off,
   circles the text (really behind it, then really in front of it), then turns, comes straight at the visitor and flies out of the screen.
   How: the text stands at z = 0. Every frame is drawn twice with the same renderer, the half behind the text on one canvas and the half in front on another.
   A plain, generic aircraft: no airline, no airport, no names. */
const ov=document.querySelector('#pj');if(!ov||!window.THREE)return;
const T=THREE,bk=document.createElement('canvas'),cv=document.createElement('canvas'),fl=document.createElement('div');bk.className='airc bk';cv.className='airc fr';fl.id='airf';
const rb=document.createElement('button');rb.type='button';rb.id='airr';rb.innerHTML='<i class="rn" aria-hidden="true"><b></b><svg viewBox="0 0 24 24"><path d="M22 12c0-.9-1-1.4-2.2-1.4h-5.3L9.6 3H7.4l2.4 7.6H5.2L3.4 8.3H1.8L2.9 12l-1.1 3.7h1.6l1.8-2.3h4.6L7.4 21h2.2l4.9-7.6h5.3c1.2 0 2.2-.5 2.2-1.4z"/></svg></i><span></span>';
const say=s=>{rb.lastChild.textContent=s},show=k=>{rb.classList.toggle('on',k);rb.tabIndex=k?0:-1};
let R;try{R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){return}
ov.prepend(bk);ov.append(cv,fl,rb);const B2=bk.getContext('2d');
const ph=innerWidth<760,RM=matchMedia('(prefers-reduced-motion: reduce)').matches,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)},mix=(a,b,k)=>a+(b-a)*k;
let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
R.setClearColor(0,0);R.localClippingEnabled=true;R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.15;
const S=new T.Scene();S.fog=new T.Fog(0x030406,16,40);const D=10,C=new T.PerspectiveCamera(38,1.6,.04,120);C.position.set(0,0,D);let H=1,W=1;
S.add(new T.HemisphereLight(0x5f8fff,0x020308,.4));const key=new T.DirectionalLight(0xcfe0ff,1.2);key.position.set(-4,9,7);S.add(key);const rim=new T.DirectionalLight(0x2468ff,3);rim.position.set(3,3,-9);S.add(rim);
const gt=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(160,200,255,.55)');g.addColorStop(1,'rgba(60,120,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
const spr=(c,s,o=1)=>{const m=new T.Sprite(new T.SpriteMaterial({map:gt,color:c,transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false,fog:false}));m.scale.setScalar(s);return m};

/* ---- the aircraft, nose along +x, 4.4 long ---- */
const PL=new T.Group(),clip=new T.Plane(new T.Vector3(-1,0,0),0);PL.rotation.order='XYZ';S.add(PL);
const skin=new T.MeshStandardMaterial({color:0x3c4656,roughness:.34,metalness:.6,clippingPlanes:[clip],side:T.DoubleSide}),dark=new T.MeshStandardMaterial({color:0x070a10,roughness:.4,metalness:.7,clippingPlanes:[clip],side:T.DoubleSide}),lit=new T.MeshBasicMaterial({color:0x3f86ff,clippingPlanes:[clip]});
const parts=[],put=(g,m)=>{const o=new T.Mesh(g,m);PL.add(o);parts.push(o);return o};
{const pr=[[-2.2,.02],[-2.12,.06],[-1.8,.12],[-1.35,.19],[-.9,.235],[-.4,.25],[1.35,.25],[1.62,.24],[1.85,.205],[2.02,.15],[2.13,.09],[2.19,.035],[2.2,.001]];
 const g=new T.LatheGeometry(pr.map(p=>new T.Vector2(p[1],p[0])),ph?26:40);g.rotateZ(-Math.PI/2);{const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);if(x<-.4)p.setY(i,p.getY(i)+Math.pow((-.4-x)/1.8,1.5)*.17);if(x>1.5)p.setY(i,p.getY(i)-Math.pow((x-1.5)/.7,2)*.05)}g.computeVertexNormals()}put(g,skin);
 const foil=(o,t)=>{const s=new T.Shape(o.map(q=>new T.Vector2(q[0],q[1]))),g=new T.ExtrudeGeometry(s,{depth:t,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:1});g.translate(0,0,-t/2);return g};
 for(const s of[1,-1]){
  const w=foil([[.62,.12],[.18,.8],[-.62,2.05],[-.86,2.05],[-.52,.95],[-.62,.12]],.035);w.rotateX(Math.PI/2);if(s<0)w.scale(1,1,-1);{const p=w.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)-.1+Math.abs(p.getZ(i))*.1+Math.max(0,Math.abs(p.getZ(i))-1.9)*.0);w.computeVertexNormals()}put(w,skin);
  const wl=foil([[-.62,0],[-.86,0],[-.97,.22],[-.88,.22]],.02);wl.translate(0,.1,s*2.06);put(wl,lit);
  const h=foil([[-1.62,.05],[-2.02,.78],[-2.18,.78],[-2.05,.05]],.022);h.rotateX(Math.PI/2);if(s<0)h.scale(1,1,-1);h.translate(0,.14,0);put(h,skin);
  const e=new T.CylinderGeometry(.115,.085,.5,24,1,true);e.rotateZ(-Math.PI/2);e.translate(.3,-.22,s*.82);put(e,skin);const e2=new T.CircleGeometry(.1,24);e2.rotateY(Math.PI/2);e2.translate(.46,-.22,s*.82);put(e2,dark);const rg=new T.TorusGeometry(.115,.012,8,28);rg.rotateY(Math.PI/2);rg.translate(.55,-.22,s*.82);put(rg,lit);const py=new T.BoxGeometry(.34,.13,.025);py.translate(.12,-.1,s*.82);put(py,skin);
  const wn=new T.BoxGeometry(2.55,.022,.006);wn.translate(.05,.075,s*.2405);put(wn,lit)}
 const f=foil([[-1.45,.2],[-1.98,.95],[-2.2,.95],[-2.08,.24]],.03);put(f,skin);const fs=foil([[-1.93,.82],[-2.0,.95],[-2.2,.95],[-2.18,.82]],.036);put(fs,lit);
 const ck=new T.BoxGeometry(.12,.05,.25);ck.rotateZ(-.5);ck.translate(1.93,.1,0);put(ck,dark)}
const GR=new T.Group();PL.add(GR);[[1.45,0],[-.25,.3],[-.25,-.3]].forEach(([x,z])=>{const l=new T.Mesh(new T.CylinderGeometry(.014,.014,.26,6),dark);l.position.set(x,-.32,z);const w=new T.Mesh(new T.CylinderGeometry(.06,.06,.07,14),dark);w.rotation.x=Math.PI/2;w.position.set(x,-.44,z);GR.add(l,w)});
const NAV=[[-.8,.12,2.07,0x57ff9a],[-.8,.12,-2.07,0xff5a5a],[-2.2,.98,0,0xffffff],[0,-.27,0,0xff5a5a]].map(([x,y,z,c])=>{const s=spr(c,.5);s.position.set(x,y,z);PL.add(s);return s});
const JET=[1,-1].map(s=>{const j=spr(0x5c9bff,1);j.position.set(-.05,-.22,s*.82);PL.add(j);return j});
const RING=new T.Mesh(new T.TorusGeometry(.62,.006,6,64),new T.MeshBasicMaterial({color:0x5f9bff,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false}));RING.rotation.y=Math.PI/2;PL.add(RING);const RG=spr(0x4c8dff,3);PL.add(RG);

/* ---- its points: taken from the surface of the same aircraft ---- */
const NP=ph?5000:11000,tri=[];let tot=0;{const v=[new T.Vector3(),new T.Vector3(),new T.Vector3()];parts.forEach(o=>{const p=o.geometry.attributes.position,ix=o.geometry.index,n=ix?ix.count:p.count;for(let i=0;i<n;i+=3){v.forEach((q,k)=>q.fromBufferAttribute(p,ix?ix.getX(i+k):i+k));const a=v[1].clone().sub(v[0]).cross(v[2].clone().sub(v[0])).length();if(a<1e-6)continue;tot+=Math.pow(a,.85);tri.push([v.map(q=>q.clone()),tot])}})}
const pa=new Float32Array(NP*3),pb=new Float32Array(NP*3),pr=new Float32Array(NP);for(let i=0;i<NP;i++){const r=rnd()*tot;let a=0,b=tri.length-1;while(a<b){const m=(a+b)>>1;tri[m][1]<r?a=m+1:b=m}const q=tri[a][0];let u=rnd(),w=rnd();if(u+w>1){u=1-u;w=1-w}for(let k=0;k<3;k++){const c='xyz'[k];pa[i*3+k]=q[0][c]+(q[1][c]-q[0][c])*u+(q[2][c]-q[0][c])*w}const th=rnd()*6.283,d=1.6+rnd()*4.2;pb[i*3]=(rnd()-.5)*9;pb[i*3+1]=Math.sin(th)*d*.55+.8;pb[i*3+2]=Math.cos(th)*d;pr[i]=rnd()}
const PG=new T.BufferGeometry();PG.setAttribute('position',new T.BufferAttribute(pa,3));PG.setAttribute('aB',new T.BufferAttribute(pb,3));PG.setAttribute('aR',new T.BufferAttribute(pr,1));
const pU={uG:{value:0},uS:{value:-3},uW:{value:0},uT:{value:0},uP:{value:1},uO:{value:1},uZ:{value:0}};
const PT=new T.Points(PG,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:pU,
 vertexShader:`attribute vec3 aB;attribute float aR;uniform float uG,uS,uW,uT,uP,uZ;varying float vA;void main(){float k=smoothstep(aR*.4,aR*.4+.6,uG);vec3 p=mix(aB,position,k);p+=vec3(sin(uT*.8+aR*40.),cos(uT*.7+aR*70.),sin(uT*.9+aR*23.))*(.25*(1.-k)+.006);
  float past=smoothstep(uS-.02,uS+.02,position.x);float w=uW*max(0.,position.x-uS)*(.5+aR);p+=vec3(-w*2.2,sin(aR*90.)*w*.55+w*.12,cos(aR*57.)*w*.6);
  float ed=1.-smoothstep(0.,.35,abs(position.x-uS));vA=(mix(.55,1.,ed)+ed*.6)*past*mix(.5,1.,k)*(1.-smoothstep(1.6,4.6,w));vec4 wq=modelMatrix*vec4(p,1.);if(wq.z*uZ<0.)vA=0.;vec4 m=viewMatrix*wq;gl_Position=projectionMatrix*m;gl_PointSize=clamp(uP*(.010+aR*.008)*(1.+ed*.8)/-m.z,1.,9.*2.);}`,
 fragmentShader:`uniform float uO;varying float vA;void main(){vec2 c=gl_PointCoord*2.-1.;float r=dot(c,c);if(r>1.||vA<.01)discard;gl_FragColor=vec4(vec3(.13,.34,1.),(1.-r*.7)*min(vA*uO,1.));}`}));PT.frustumCulled=false;PL.add(PT);

/* ---- the runway: slabs that lock together ahead of the wheels and let go behind. Drawn in the plane's own units, inside RW ---- */
const RW=new T.Group();S.add(RW);
const NX=ph?26:40,NZ=5,SX=1.12,SZ=.86,N=NX*NZ;
const SL=new T.InstancedMesh(new T.BoxGeometry(SX*.965,.2,SZ*.965),new T.MeshStandardMaterial({color:0xffffff,roughness:.82,metalness:.12}),N);SL.frustumCulled=false;RW.add(SL);const col=new T.Color();
const DS=new T.InstancedMesh(new T.BoxGeometry(SX*.55,.012,.05),new T.MeshBasicMaterial({color:0x7fa6e6}),NX);DS.frustumCulled=false;RW.add(DS);
const lp=new Float32Array(NX*6),lc=new Float32Array(NX*6),LG=new T.BufferGeometry();LG.setAttribute('position',new T.BufferAttribute(lp,3));LG.setAttribute('color',new T.BufferAttribute(lc,3));const LT=new T.Points(LG,new T.PointsMaterial({map:gt,size:.34,vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));LT.frustumCulled=false;RW.add(LT);
const SH=new T.Mesh(new T.RingGeometry(.96,1,80),new T.MeshBasicMaterial({color:0x7fb0ff,transparent:true,side:T.DoubleSide,blending:T.AdditiveBlending,depthWrite:false}));SH.rotation.x=-Math.PI/2;RW.add(SH);
const hs=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};
{const p=[];for(let i=0;i<260;i++)p.push((rnd()-.5)*90,(rnd()-.5)*46,-24-rnd()*14);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));S.add(new T.Points(g,new T.PointsMaterial({color:0x7f9fdc,size:1.5,sizeAttenuation:false,transparent:true,opacity:.55,fog:false,depthWrite:false})))}
const HZ=spr(0x0d3fae,1,.42);HZ.renderOrder=-2;S.add(HZ);
/* square gates of light on the last approach, and streaks that rush past the visitor */
const GA=[-15,-11,-7.5,-4.5,-2].map(z=>{const g=new T.Group(),m=new T.MeshBasicMaterial({color:0x1f62ff,transparent:true,fog:false,depthWrite:false,blending:T.AdditiveBlending});for(let i=0;i<4;i++){const b=new T.Mesh(new T.BoxGeometry(2,.022,.022),m),a=i*Math.PI/2;b.position.set(-Math.sin(a),Math.cos(a),0);b.rotation.z=a;g.add(b)}g.userData={m,z};S.add(g);return g});
const NL=ph?40:90,sl=new Float32Array(NL*6),SG=new T.BufferGeometry();SG.setAttribute('position',new T.BufferAttribute(sl,3));const ST=new T.LineSegments(SG,new T.LineBasicMaterial({color:0x5f9bff,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,fog:false}));ST.frustumCulled=false;S.add(ST);
/* light trails from the wing tips: they stay in the air, so they wrap around the text */
const TN=ph?70:120,TR=[1,-1].map(()=>{const p=new Float32Array(TN*6),c=new Float32Array(TN*8),ix=[];for(let i=0;i<TN-1;i++){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));for(let i=0;i<TN*2;i++)c.set([.09,.30,1,0],i*4);g.setAttribute('color',new T.BufferAttribute(c,4));g.setIndex(ix);const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,side:T.DoubleSide,blending:T.AdditiveBlending,depthWrite:false,fog:false}));m.frustumCulled=false;S.add(m);return {p,c,g,m}});
/* the burst when it leaves the screen */
const NB=ph?500:1100,BG=new T.BufferGeometry(),bU={uK:{value:0},uP:{value:1},uZ:{value:1}};{const d=new Float32Array(NB*3),r=new Float32Array(NB);for(let i=0;i<NB;i++){const a=rnd()*6.283,q=.15+Math.pow(rnd(),.6);d.set([Math.cos(a)*q,Math.sin(a)*q*.7,.25+rnd()*.9],i*3);r[i]=rnd()}BG.setAttribute('position',new T.BufferAttribute(d,3));BG.setAttribute('aR',new T.BufferAttribute(r,1))}
const BU=new T.Points(BG,new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,blending:T.AdditiveBlending,uniforms:bU,vertexShader:'attribute float aR;uniform float uK,uP;varying float vA;void main(){float e=1.-pow(1.-uK,3.);vec3 p=position*vec3(7.,7.,7.)*e*(.4+aR);p.y-=uK*uK*1.6;vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(uP*(.012+aR*.02)/max(-m.z,.4),1.,20.);vA=(1.-uK)*(.4+.6*aR);}',fragmentShader:'varying float vA;void main(){vec2 c=gl_PointCoord*2.-1.;float r=dot(c,c);if(r>1.)discard;gl_FragColor=vec4(vec3(.16,.38,1.)*1.2,(1.-r*.7)*vA);}'}));BU.frustumCulled=false;S.add(BU);

/* ---- one take ---- */
const T0=2.7,TL=5.0,TH=15.75,L0=17.5,LD=20,LS=22.8,LEN=23.6; /* points 0-1.5, scan 1.2-2.6, roll 2.7, lift 5.0, front 6.4-8, behind, front again 11-12.4, far turn, out of the screen 15.75, comes back from the left 17.5, touches down 20, stops under the text 22.8 */
let KS=.5,PK=[],RY=0;const RZ=-6;
/* where a point must be so that it shows at (u,v) of the screen, at depth z */
const at=(t,u,v,z)=>{const q=(D-z)/D;return [t,u*W*(z<D-1?q:1),v*H*(z<D-1?q:1),z]};
function path(){const n=ph?1.12:1;
 PK=[at(5.0,.02,0,RZ),at(5.8,.5,-.36,-5.2),at(6.5,.97*n,-.16,-1.6),at(7.0,.86*n,-.06,1.8),at(7.7,.05,-.02,3),at(8.4,-.8*n,.1,1.8),at(8.9,-.98*n,.22,-1.4),at(9.6,-.5,.4,-5.4),at(10.4,.42,.5,-5.4),at(11.1,.98*n,.44,-1.4),at(11.6,.84*n,.38,1.8),at(12.2,.0,.34,2.6),at(12.8,-.82*n,.4,1.2),at(13.3,-.95*n,.42,-3),at(14.0,-.52,.36,-13),at(14.6,-.06,.24,-17.5),at(15.05,.05,.1,-13),at(15.4,.015,.02,-6),at(15.75,0,0,1.5),at(16.05,0,-.01,9.4),at(16.3,0,-.01,16)];
 PK[0][2]=RY+KS*.62;PK[0][1]=X(TL)}
/* the way back: down from the left and far away, flare, touch, brake to a stop in the middle */
const LV=()=>1.9*W*(D-RZ)/D/(LD-L0+(LS-LD)/2),LX=t=>{const v=LV();return t<LD?v*(t-LD-(LS-LD)/2):-v*Math.pow(LS-Math.min(t,LS),2)/(2*(LS-LD))};
const X=t=>{if(t>L0)return LX(t);const a=cl(t-T0,0,TL-T0),L=TL-T0;return mix(-.62,.02,a*a/(L*L))*W*(D-RZ)/D},VX=t=>{const L=TL-T0;if(t>L0)return(t<LD?LV():LV()*cl((LS-t)/(LS-LD)))/KS;return t<T0||t>TL+.01?0:2*(t-T0)/(L*L)*.64*W*(D-RZ)/D/KS};
function pos(t,o,ld){if(ld||t>L0+.3){const u=Math.min(1,(t-L0)/(LD-L0)),q=(1-u)*(1-u);return o.set(LX(t),RY+KS*.62+q*H*1.5,RZ-q*10)}if(t<=TL){o.set(X(t),RY+KS*.62,RZ);return o}
 let i=0;while(i<PK.length-2&&t>PK[i+1][0])i++;const a=PK[i],b=PK[i+1],P=PK[i-1],Q=PK[i+2]||b,h=b[0]-a[0],u=cl((t-a[0])/h),u2=u*u,u3=u2*u,r=[0,0,0];
 for(let n=1;n<4;n++){const v0=2*.64*W*(D-RZ)/D/(TL-T0),m0=(P?(b[n]-P[n])/(b[0]-P[0]):n===1?v0:0)*h,m1=(Q[n]-a[n])/(Q[0]-a[0])*h;r[n-1]=(2*u3-3*u2+1)*a[n]+(u3-2*u2+u)*m0+(-2*u3+3*u2)*b[n]+(u3-u2)*m1}
 return o.set(r[0],r[1],r[2])}
const v1=new T.Vector3(),v2=new T.Vector3(),v3=new T.Vector3(),fx=new T.Vector3(),uy=new T.Vector3(),sz=new T.Vector3(),M4=new T.Matrix4(),UP=new T.Vector3(0,1,0);
/* attitude from the path itself: the nose follows the flight, the wings bank into every turn */
const fq=new T.Quaternion(),ZA=new T.Vector3(0,0,1);
function pose(t,p,q){if(t>=L0){pos(t,p,1);if(t>LD+1.1){q.set(0,0,0,1);return}pos(t-.05,v1,1);pos(t+.05,v2,1);fx.subVectors(v2,v1).normalize();uy.set(0,1,-.32*(1-ss(L0+.6,LD-.2,t))).normalize();sz.crossVectors(fx,uy).normalize();uy.crossVectors(sz,fx);M4.makeBasis(fx,uy,sz);q.setFromRotationMatrix(M4);fq.setFromAxisAngle(ZA,.12*(1-ss(LD,LD+1.05,t)));q.slerp(fq,ss(LD-1.3,LD-.1,t));return}
 pos(t,p);if(t<TL-.35){q.set(0,0,0,1);return}const e=.24;pos(t-e,v1);pos(t+e,v2);fx.subVectors(v2,v1);const sp=fx.length()/(2*e);v3.copy(v1).add(v2).addScaledVector(p,-2).multiplyScalar(1/(e*e));pos(t-.06,v1);pos(t+.06,v2);fx.subVectors(v2,v1).normalize();v3.addScaledVector(fx,-v3.dot(fx));
 const k=ss(TL,TL+.8,t);v3.y*=.25;v3.multiplyScalar(k*.055);if(v3.length()>1.5)v3.setLength(1.5);uy.copy(UP).add(v3).normalize();sz.crossVectors(fx,uy).normalize();uy.crossVectors(sz,fx);if(t<TL+.3){const r=ss(TL-.35,TL+.3,t)*.16;fx.y+=r;fx.normalize();uy.crossVectors(sz,fx).normalize()}M4.makeBasis(fx,uy,sz);q.setFromRotationMatrix(M4);return sp}
const o3=new T.Object3D(),dir=new T.Vector3(),wp=new T.Vector3(),tq=new T.Quaternion(),tp=new T.Vector3(),tv=new T.Vector3(),m0=new T.Matrix4();let mx=0,my=0,lx=0,ly=0;
const mv=e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5};addEventListener('pointermove',mv);
/* the text feels the plane: lines give way to it and settle back */
const TX=[...ov.querySelectorAll('.pjh h3,.pjh p,.pjh li')].map(el=>({el,x:0,y:0,r:0,vx:0,vy:0,bx:0,by:0}));let txT=0;
function boxes(){TX.forEach(q=>{q.el.style.transform='';const b=q.el.getBoundingClientRect();q.bx=b.left+b.width/2;q.by=b.top+b.height/2;q.w=b.width});txS=ov.scrollTop}let txS=0;
function text(t,dt,live){const sx=(PL.position.x*D/Math.max(.6,D-PL.position.z)/W*.5+.5)*innerWidth,sy=(-PL.position.y*D/Math.max(.6,D-PL.position.z)/H*.5+.5)*innerHeight,z=PL.position.z,near=t>TL&&t<TH+.4?ss(-1.5,1.2,z):0,hit=ss(TH-.28,TH-.05,t)*(1-ss(TH+.25,TH+1.3,t));
 const vx=VEL.x*D/(D-Math.min(z,8))/W*innerWidth*.5;
 TX.forEach(q=>{const by=q.by-(ov.scrollTop-txS),dx=q.bx-sx,dy=by-sy,rx=Math.max(0,Math.abs(dx)-q.w*.4),g=Math.exp(-(rx*rx/(190*190)+dy*dy/(130*130)))*near*(1-hit);let ax=cl(vx*.02,-34,34)*g,ay=(dy>0?1:-1)*13*g,ar=cl(vx*.0016,-2.4,2.4)*g;
  if(hit>0){const ex=q.bx-innerWidth/2,ey=by-innerHeight/2,l=Math.hypot(ex,ey)+60;ax+=ex/l*90*hit;ay+=ey/l*70*hit;ar+=(ex>0?1:-1)*3*hit}
  if(live){const k=1-Math.pow(.0004,dt);q.x+=(ax-q.x)*k;q.y+=(ay-q.y)*k;q.r+=(ar-q.r)*k}else{q.x=ax;q.y=ay;q.r=ar}
  q.el.style.transform=Math.abs(q.x)+Math.abs(q.y)<.05?'':`translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px) rotate(${q.r.toFixed(2)}deg) scale(${(1+hit*.05).toFixed(3)})`})}
/* phones: the text fades out just above the runway while the plane is on it, and scrolls up out of that fade */
const pjB=ov.querySelector('.pjb');let mk=0,ml='';function mask(){if(!ph&&innerHeight>=740){if(ml){ml="";pjB.style.webkitMaskImage=pjB.style.maskImage=""}return}let v='';if(mk>.01){const y=innerHeight*mix(1.15,.72,mk)-pjB.getBoundingClientRect().top;v=`linear-gradient(#000 ${y.toFixed(0)}px,transparent ${(y+innerHeight*.06).toFixed(0)}px)`}if(v!==ml){ml=v;pjB.style.webkitMaskImage=pjB.style.maskImage=v}}ov.addEventListener('scroll',mask,{passive:true});
const VEL=new T.Vector3(),PF=new T.Plane(new T.Vector3(0,0,1),0),PB=new T.Plane(new T.Vector3(0,0,-1),0);let blank=true;
function draw(t,now,dt=.016,live=false){
 pose(t,PL.position,PL.quaternion);pos(t-.03,v1);pos(t+.03,v2);VEL.subVectors(v2,v1).multiplyScalar(1/.06);const v=VX(t),home=t>L0,lift=home?0:ss(TL-.05,TL+1.5,t),app=home?ss(L0,L0+1.1,t):ss(0,.5,t),dn=ss(TL+.5,TL+1.2,t)*(1-ss(L0+.7,L0+1.6,t));
 if(v>1&&(t<TL||t>LD))PL.position.y+=Math.sin(now*41)*.003;PL.scale.setScalar(KS);PL.visible=home||t<TH+.5&&PL.position.z+2.2*KS<D-.25;PL.updateMatrixWorld(true);
 /* scan line builds it, tail to nose */
 const s=mix(-2.4,2.5,ss(1.2,2.55,t));dir.set(1,0,0).applyQuaternion(PL.quaternion);wp.set(s,0,0).applyMatrix4(PL.matrixWorld);clip.normal.copy(dir).negate();clip.constant=dir.dot(wp);
 const sc=ss(1.05,1.3,t)*(1-ss(2.4,2.62,t));RING.position.x=RG.position.x=s;RING.material.opacity=sc;RING.visible=RG.visible=sc>.01;RG.material.opacity=sc*.2;RING.scale.setScalar(1+.05*Math.sin(now*9));
 PT.visible=t<2.75;pU.uG.value=ss(0,1.5,t);pU.uS.value=s;pU.uT.value=now;pU.uO.value=ss(0,.5,t);
 const on=ss(2.3,2.7,t);GR.visible=t>2&&t<TL+1.3||t>L0+.7;GR.position.y=dn*.24;GR.children.forEach(c=>c.scale.y=c.geometry.parameters.height>.2?1-dn*.8:1);
 NAV.forEach((n,i)=>{n.material.opacity=on*(i<2?.9:(now*1.1+i*.4)%1<.13?1:.06)});const th=t<TL||home?cl(v/14):1;JET.forEach(j=>{j.material.opacity=on*(.1+.5*th);j.scale.set(.5+th*1.0,.34+th*.12,1);j.position.x=-.12-th*.35});
 /* slabs */
 RW.position.set(0,RY,RZ);RW.scale.setScalar(KS);RW.visible=t<TL+2.6||home;if(RW.visible){const x=X(t)/KS,i0=Math.floor(-NX*.5+(ph?0:2)),st=ss(0,2,t);let n=0;
 for(let a=0;a<NX;a++){const ix=i0+a,sx=ix*SX,d=sx-x,ah=5+v*.5;let lk=(1-ss(ah,ah+4.5,d))*ss(-8-v*.2,-3.2,d);lk*=ss(0,1,st*1.9-Math.abs(d)*.07);lk*=1-lift*ss(-10,6,-d+lift*14-4);let c0=0;
  for(let b=0;b<NZ;b++){const h=hs(ix,b),h2=hs(b+3,ix),L=1-ss(h*.35,.65+h*.35,lk),up=h>.62&&lift<.02?1:-1;o3.position.set(sx+(h2-.5)*L*1.6,-.1+L*(up>0?.5+h*1.4:-1-h*2.4-lift*4)+Math.sin(now*.7+h*20)*.12*L,(b-2)*SZ*(1+L*.75)+(h-.5)*L*1.6);if(Math.abs(d)<4&&b>0&&b<4)o3.position.y=Math.min(o3.position.y,-.1);o3.rotation.set(L*(h-.5)*2.6+L*now*.15*(h-.5),L*(h2-.5)*1.6,L*(h2-.5)*2.4);o3.scale.setScalar(Math.max(.001,(1-L*.35*h2)*(1-ss(.5,1,lift))*app));o3.updateMatrix();SL.setMatrixAt(n,o3.matrix);
   const hot=Math.max(0,1-Math.abs(L-.12)*7)*(L>.003?1:0),g=.022+h*.02;col.setRGB(g+hot*.02,g*1.12+hot*.09,g*1.38+hot*.42);SL.setColorAt(n,col);if(b===2){m0.makeScale(L<.02&&(ix&1)?1:.0001,1,1).setPosition(sx,.006,0);DS.setMatrixAt(a,m0);c0=L}n++}
  for(const k of[0,1]){const q=a*6+k*3;lp[q]=sx;lp[q+1]=.08-c0*3;lp[q+2]=(k?1:-1)*SZ*2.62;const ch=Math.pow(1-((now*1.5-ix*.09)%1+1)%1,6),br=(1-c0)*(.28+ch*1.1)*(ix&1?1:0)*st*app*(1-lift);lc[q]=.42*br;lc[q+1]=.68*br;lc[q+2]=br}}
 SL.instanceMatrix.needsUpdate=true;SL.instanceColor.needsUpdate=true;DS.instanceMatrix.needsUpdate=true;LG.attributes.position.needsUpdate=LG.attributes.color.needsUpdate=true;
 const k=cl(t>LD-.5?(t-LD)/1.3:(t-TL)/1.5);SH.position.set(X(t>LD-.5?LD:TL)/KS,.04,0);SH.scale.setScalar(.6+k*9);SH.material.opacity=k>0&&k<1?(1-k)*(home?.5:.8):0;SH.visible=k>0&&k<1}
 HZ.scale.set(W*5.4,H*1.5,1);HZ.position.set(0,-H*1.45,-12);HZ.material.opacity=.42*ss(0,.8,t)*(1-lift*.55);
 /* trails: sampled from the same path, so they never lag or jump */
 const tl=ph?2.6:3.4,ta=ss(TL+.3,TL+1.1,t)*(1-ss(TH+.5,TH+2.4,t));TR.forEach((q,w)=>{q.m.visible=ta>.01;if(!q.m.visible)return;const s1=w?-1:1;for(let i=0;i<TN;i++){const f=i/(TN-1),tt=Math.max(TL+.2,Math.min(t,TH+.3)-f*tl);pose(tt,tp,tq);tv.set(-.84,.12,2.07*s1).multiplyScalar(KS).applyQuaternion(tq).add(tp);const wd=KS*(.017+f*.034)*(1-.4*ss(0,3,tv.z));q.p.set([tv.x,tv.y+wd,tv.z,tv.x,tv.y-wd,tv.z],i*6);const b=Math.pow(1-f,1.5)*ta*(tt<=TL+.21?0:1)*(1-ss(4,8,tv.z));q.c[i*8+3]=q.c[i*8+7]=Math.min(1,b*1.15)}q.g.attributes.position.needsUpdate=q.g.attributes.color.needsUpdate=true});
 /* last approach */
 const ap=ss(13.7,14.7,t)*(1-ss(TH+.15,TH+.7,t));GA.forEach((g,i)=>{const z=g.userData.z,hit=Math.exp(-Math.abs(PL.position.z-z)*.5)*(t>14.6?1:0);g.visible=ap>.01;g.position.set(0,0,z);g.rotation.z=(i%2?Math.PI/4:0)+now*.14*(i%2?1:-1);const w=Math.min(W,H*1.25)*.62*(1+i*.05)*(1+hit*.12);g.scale.set(w,w,1);g.userData.m.opacity=ap*(.22+hit*1.1)});
 const sp=ss(14.7,15.3,t)*(1-ss(TH+.1,TH+.45,t));ST.visible=sp>.01;if(ST.visible){ST.material.opacity=sp*.55;for(let i=0;i<NL;i++){const a=hs(i,1)*6.283,r=(.5+hs(i,2)*1.5)*Math.min(W,3.4),z=((hs(i,3)*30+now*34)%30)-20,q=i*6;sl[q]=sl[q+3]=Math.cos(a)*r;sl[q+1]=sl[q+4]=Math.sin(a)*r;sl[q+2]=z;sl[q+5]=z-1.6}SG.attributes.position.needsUpdate=true}
 const bk0=cl((t-TH-.24)/2.1);bU.uK.value=bk0;BU.visible=bk0>0&&bk0<1;fl.style.opacity=(ss(TH+.06,TH+.25,t)*(1-ss(TH+.3,TH+1.05,t))*.95).toFixed(3);
 lx+=(mx-lx)*.05;ly+=(my-ly)*.05;const sk=ss(TH-.1,TH+.1,t)*(1-ss(TH+.1,TH+.6,t))*.05;C.position.set(lx*.5+Math.sin(now*71)*sk,-ly*.35+Math.cos(now*63)*sk,D);C.lookAt(lx*.5,-ly*.35,0);
 text(t,dt,live);mk=home?ss(L0,L0+1.3,t):1-ss(TL-.4,TL+.9,t);mask();
 /* behind the text */
 R.clippingPlanes=[PB];pU.uZ.value=-1;BU.material.visible=false;R.render(S,C);B2.clearRect(0,0,bk.width,bk.height);B2.drawImage(cv,0,0);
 /* in front of the text */
 const fr=PL.visible&&PL.position.z>-2.4*KS||ta>.01||BU.visible||ST.visible;if(fr){R.clippingPlanes=[PF];pU.uZ.value=1;BU.material.visible=true;R.render(S,C)}else R.clear()}
function size(){const w=innerWidth,h=innerHeight,p=Math.min(devicePixelRatio||1,1.5)*Q;R.setPixelRatio(p);R.setSize(w,h,false);bk.width=cv.width;bk.height=cv.height;C.aspect=w/h;C.updateProjectionMatrix();H=Math.tan(19*Math.PI/180)*D;W=H*C.aspect;KS=ph?.3:cl(W*.088,.36,.6);RY=-H*(ph?.72:.74)*(D-RZ)/D;path();const u=h*p/Math.tan(19*Math.PI/180);pU.uP.value=u*KS;bU.uP.value=u;boxes()}let Q=1;
size();addEventListener('resize',size);document.fonts&&document.fonts.ready.then(boxes);
window.__air={draw:t=>draw(t,t),LEN,pos:(t)=>pos(t,new T.Vector3()).toArray()};
/* it flies once per visit to the project, then rests; the button flies it again */
let t0=performance.now(),off=0,last=t0,idle=RM,fr0=0;const born=t0;say(RM?'Fly':'Fly again');show(RM);
rb.addEventListener('click',()=>{if(!idle)return;idle=false;rb.classList.add('go');setTimeout(()=>{show(false);rb.blur();rb.classList.remove('go')},700);t0=last=performance.now();pv=0;ov.scrollTo({top:0,behavior:'smooth'});boxes();say('Fly again')});
let pv=0,fT=0,fN=0;const EV=[[TL,'air'],[6.7,'air'],[11.2,'air'],[14.7,'gather'],[TH,'crush'],[L0+.4,'air'],[LD,'stone']];
if(!window.__manual)(function run(n){const gone=!cv.isConnected;off=ov.classList.contains('on')?0:off||n;if(gone||(off&&n-off>(n-born<3000?3000:700))){removeEventListener('resize',size);removeEventListener('pointermove',mv);ov.removeEventListener('scroll',mask);pjB.style.webkitMaskImage=pjB.style.maskImage='';S.traverse(o=>{o.geometry&&o.geometry.dispose();o.material&&o.material.dispose&&o.material.dispose()});R.dispose();R.forceContextLoss&&R.forceContextLoss();[bk,cv,fl,rb].forEach(e=>e.remove());return}
 requestAnimationFrame(run);if(document.hidden){last=n;return}if(idle){if(n-fr0>40){fr0=n;draw(LEN,RM?LEN:(n-t0)/1000)}last=n;return}const dt=Math.min(.05,(n-last)/1000);last=n;const s=(n-t0)/1000,t=cl(s,0,LEN);if(s>=LEN){idle=true;pv=LEN;show(true)}EV.forEach(([e,k])=>{if(pv<e&&t>=e&&t-pv<1&&window.SND)SND.play(k)});pv=t;draw(t,s,dt,true);
 fT+=dt;if(++fN===45){if(fT/45>.028&&Q>.55){Q-=.2;size()}fT=fN=0}})(performance.now());
};
(function () {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const scramble = window.__scramble || ((el, t) => { if (t) el.textContent = t; });
const P = window.PROJ, LAB = window.LAB;

/* signatures */
function sig(svg, dur) {
  if (!svg) return; svg.innerHTML = window.SIG.map(([d]) => `<path d="${d}" pathLength="1" style="stroke-dasharray:1;stroke-dashoffset:1"/>`).join('');
  const ps = [...svg.querySelectorAll('path')], L = window.SIG.map(s => s[1]), tot = L.reduce((a, b) => a + b, 0);
  svg._play = () => { const t0 = performance.now(); const st = now => { let rem = cl((now - t0) / dur) * tot; ps.forEach((p, i) => { p.style.strokeDashoffset = 1 - cl(rem / L[i]); rem -= L[i]; }); if (now - t0 < dur) requestAnimationFrame(st); }; requestAnimationFrame(st); };
}
sig($('#sig0'), 2600); sig($('#sig2'), 3000);
window.__sig = () => setTimeout(() => $('#sig0')._play(), 500);

/* reveal + counters + kicker scramble */
const cnt = el => { const to = +el.dataset.cnt, fr = +(el.dataset.from || 0), pre = el.dataset.pre || '', suf = el.dataset.suf || '', t0 = performance.now(); const st = now => { const k = cl((now - t0) / 1500), e = 1 - Math.pow(1 - k, 3); el.textContent = pre + Math.round(fr + (to - fr) * e) + suf; if (k < 1) requestAnimationFrame(st); }; requestAnimationFrame(st); };
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; const el = e.target; el.classList.add('in'); io.unobserve(el);
  $$('[data-cnt]', el).forEach(cnt); 
  if (el.querySelector('#sig2')) $('#sig2')._play();
}), { threshold: 0.2 });
$$('.rv').forEach(el => io.observe(el));
$$('.k').forEach(k => { const t = [...k.childNodes].find(n => n.nodeType === 3); if (t && t.textContent.trim()) { const sp = document.createElement('span'); sp.textContent = t.textContent; k.replaceChild(sp, t); } });

/* cursor */
const cur = $('#cur'), ring = $('.ring', cur), dot = $('.dot', cur), lab = $('.lab', cur);
let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; });
let tk = 0, lastHit = '';
function curLoop() {
  rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
  dot.style.transform = `translate(${mx}px,${my}px)`; ring.style.transform = `translate(${rx}px,${ry}px)`; lab.style.transform = `translate(${rx}px,${ry}px)`;
  const h = document.elementFromPoint(mx, my);
  let label = '', big = false;
  if (h) {
    const c = h.closest('[data-cur]'), row = h.closest('.idx .row'), a = h.closest('a,button');
    if (c) { label = c.dataset.cur; big = true; } else if (row) { label = 'View'; big = true; } else if (a) { big = true; }
    else if (document.body.classList.contains('ready') && !h.closest('.ov,h1,#lb,#ld') && window.__letter && (tk++ % 4 ? lastHit : (lastHit = window.__letter(mx, my)))) { label = lastHit; big = true; }
  }
  document.body.classList.toggle('cur-label', !!label); document.body.classList.toggle('cur-big', big);
  if (label && lab.textContent !== label) lab.textContent = label;
  requestAnimationFrame(curLoop);
}
requestAnimationFrame(curLoop);

/* index: hover preview + open project */
/* which building a mixed clip is showing: 2.8 s each */
const partAt = (V, t) => V && V.length > 1 ? Math.min(V.length - 1, Math.max(0, Math.floor((t - 0.2) / 2.8))) : 0; window.__part = partAt;
const noMove = matchMedia('(prefers-reduced-motion: reduce)').matches;
const prev = $('#prev'), pvd = $('video', prev), plb = $('b', prev), pimg = $('img', prev); let pV = null;
pvd.addEventListener('playing', () => prev.classList.add('live')); pvd.addEventListener('timeupdate', () => { const n = pV && pV.length > 1 ? pV[partAt(pV, pvd.currentTime)][1] : ''; if (plb.textContent !== n) plb.textContent = n; });
function peekFilm(r) { const f = r && !noMove && r.dataset.film; prev.classList.remove('live'); prev.classList.toggle('film', !!(r && r.dataset.film)); plb.textContent = ''; pV = f && r.dataset.i ? P[+r.dataset.i].vid : null; if (!f) { pvd.pause(); return; } if (pvd.dataset.n !== f) { pvd.dataset.n = f; pvd.src = `img/${f}.mp4`; } else pvd.currentTime = 0; pvd.play().catch(() => {}); } let px = 0, py = 0, pOn = false, touchRow = null;
$$('.idx .row').forEach(r => {
  r.addEventListener('pointerenter', e => { if (e.pointerType === 'touch') return; const n = r.dataset.prev; if (n) { pimg.src = `img/${n}.webp`; peekFilm(r); prev.classList.add('on'); pOn = true; }  });
  r.addEventListener('pointerleave', e => { if (e.pointerType === 'touch') return; prev.classList.remove('on'); pvd.pause(); pOn = false; });
  if (r.dataset.go) { const go = () => { prev.classList.remove('on'); $(r.dataset.go).scrollIntoView({ behavior: 'smooth' }); }; r.addEventListener('click', go); r.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }); return; }
  r.addEventListener('click', () => flyOpen(+r.dataset.i, r));
  r.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flyOpen(+r.dataset.i, r); } });
});
/* the airport row is a runway: lights run along its line, the plane leaves its square, takes off over the name and lands its light on the arrow.
   On a phone the same take-off happens inside the small square. Drawn, generic, no names. */
(function airRow() {
  const r = $('.airrow'); if (!r) return; const th = $('.th', r), SP = new Image(), SW = 420, SH = 230, GY = 154, cv = document.createElement('canvas'), x = cv.getContext('2d'); cv.className = 'fc'; let W = 0, H = 0, D = 1, t0 = 0, on = false, raf = 0, k1 = 0, last = 0, small = false, hit = false;
  const S = (a, b, v) => { const q = cl((v - a) / (b - a)); return q * q * (3 - 2 * q); }, lamp = (X, Y, s, a) => { if (a < 0.01) return; const g = x.createRadialGradient(X, Y, 0, X, Y, s); g.addColorStop(0, `rgba(225,238,255,${Math.min(1, a)})`); g.addColorStop(0.22, `rgba(110,165,255,${0.7 * a})`); g.addColorStop(1, 'rgba(60,120,255,0)'); x.fillStyle = g; x.fillRect(X - s, Y - s, s * 2, s * 2); };
  const size = () => { small = document.body.classList.contains('touch'); D = Math.min(devicePixelRatio || 1, 2); if (small) { if (cv.parentNode !== th) th.appendChild(cv); W = th.clientWidth - 3; H = th.clientHeight - 3; } else { if (cv.parentNode !== r) r.appendChild(cv); W = r.clientWidth; H = r.clientHeight + 26 + 74; } if (cv.width !== Math.round(W * D) || cv.height !== Math.round(H * D)) { cv.width = Math.round(W * D); cv.height = Math.round(H * D); cv.style.width = W + 'px'; cv.style.height = H + 'px'; } };
  const plane = (X, Y, w, f, a) => { const h = w * SH / SW; x.globalAlpha = a; const n = Math.round(cl(f) * 11); x.drawImage(SP, (n % 4) * SW, (n >> 2) * SH, SW, SH, X - w / 2, Y - h * GY / SH, w, h); x.globalAlpha = 1; };
  function draw(t, al) {
    x.setTransform(D, 0, 0, D, 0, 0); x.clearRect(0, 0, W, H); x.globalCompositeOperation = 'source-over';
    const T = small ? 4.6 : 4.2, c = t % T, n0 = t < T, gy = small ? H - 13 : H - 26, L = small ? 8 : 0, R = small ? W - 6 : W, run = n0 ? S(0, 0.7, t) : 1, n = small ? 7 : Math.round(W / 46), w = small ? 74 : 166;
    x.globalCompositeOperation = 'lighter'; x.fillStyle = `rgba(76,141,255,${0.55 * al})`; x.fillRect(L, gy - 0.75, (R - L) * run, 1.5);
    for (let i = 0; i <= n; i++) { const u = i / n; if (u > run) break; const ch = Math.pow(1 - ((t * 1.15 - u * 1.5) % 1 + 1) % 1, 6); lamp(L + (R - L) * u, gy, (small ? 5 : 8) + ch * (small ? 5 : 11), (0.42 + ch * 0.75) * al); }
    /* roll, lift, climb */
    const x0 = small ? -w * 0.2 : 62, ax = small ? W + w * 0.6 : W - 38, a0 = 0.35, X = q => { const v = cl((q - a0) / (small ? 2.9 : 2.45)); return x0 + (ax - x0) * (0.18 * v + 0.82 * Math.pow(v, 1.9)); }, up = q => S(small ? 0.42 : 0.40, small ? 1.15 : 1, (X(q) - x0) / (ax - x0)), top = small ? H * 0.62 : (H - 100) / 2 + 26 + 8, Y = q => gy - 3 - up(q) * (small ? top : 0) - (small ? 0 : (up(q) * 0.62 + Math.sin(up(q) * 3.14) * 0.62) * (r.clientHeight * 0.62)), end = a0 + (small ? 2.9 : 2.45);
    const on1 = S(a0, a0 + 0.4, c) * al, out = small ? 1 : 1 - S(end - 0.2, end, c), sz = q => small ? 1 : 1 - 0.62 * S(end - 0.75, end, q), s = sz(c);
    /* light behind the wing */
    if (c > a0) { x.lineCap = 'round'; for (let i = 0; i < 26; i++) { const q = Math.min(c, end) - i * 0.03, q2 = q - 0.03; if (q2 < a0 + 0.9) break; const o = Math.pow(1 - i / 26, 1.6) * 0.75 * al * (1 - S(end, end + 0.75, c)); x.strokeStyle = `rgba(86,150,255,${o})`; x.lineWidth = (small ? 1.5 : 2.6) * (1 - i / 40); const h = w * 0.15 * sz(q), h2 = w * 0.15 * sz(q2); x.beginPath(); x.moveTo(X(q2) - h2 * 1.33, Y(q2) - h2); x.lineTo(X(q) - h * 1.33, Y(q) - h); x.stroke(); } }
    x.globalCompositeOperation = 'source-over'; if (c > a0 && c < end + 0.02 && SP.complete && SP.naturalWidth) { plane(X(c), Y(c), w * s * (0.55 + 0.45 * S(a0, a0 + 0.45, c)), S(0.28, 0.85, (X(c) - x0) / (ax - x0)), on1 * out); x.globalCompositeOperation = 'lighter'; const nx = X(c) + w * s * 0.33; lamp(nx, Y(c) - w * 0.1 * s, (small ? 8 : 18) * s, 0.8 * on1 * out); }
    if (!small) { const f = Math.exp(-Math.pow((c - end) * 5, 2)); lamp(ax, H - 26 - r.clientHeight / 2, 70, f * 0.7 * al); if (c > end - 0.05 && !hit) { hit = true; r.classList.add('hit'); setTimeout(() => r.classList.remove('hit'), 550); } if (c < 1) hit = false; }
  }
  window.__airrow = { draw: (t, a = 1) => { size(); draw(t, a); }, el: r };
  const loop = n => { raf = 0; const dt = Math.min(0.05, (n - last) / 1000 || 0.016); last = n; k1 += ((on ? 1 : 0) - k1) * (1 - Math.pow(0.0015, dt)); if (!on && k1 < 0.02) { x.clearRect(0, 0, cv.width, cv.height); k1 = 0; r.classList.remove('fly'); return; } if (window.__manual !== 2) { t0 += dt; draw(t0, k1); } raf = requestAnimationFrame(loop); };
  const go = v => { if (noMove || on === v) return; on = v; if (v) { if (!SP.src) SP.src = 'img/plane_s.webp'; size(); if (k1 < 0.05) t0 = 0; hit = false; r.classList.add('fly'); if (!small) FX('air'); if (!raf) { last = 0; raf = requestAnimationFrame(loop); } } };
  r.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') go(true); }); r.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') go(false); }); r.addEventListener('click', () => go(false)); r.addEventListener('focus', () => { if (r.matches(':focus-visible') && !document.body.classList.contains('touch')) go(true); }); r.addEventListener('blur', () => { if (!document.body.classList.contains('touch')) go(false); });
  window.__airTouch = () => new IntersectionObserver(es => go(es[es.length - 1].isIntersecting), { threshold: 0.7 }).observe(th); if (document.body.classList.contains('touch')) window.__airTouch();
})();
(function pl() {  px += (mx + 28 - px) * 0.12; py += ((my > 400 ? my - 300 : my + 70) - py) * 0.12; prev.style.transform = `translate(${px}px,${py}px) rotate(${cl((mx - px) * 0.04, -6, 6)}deg)`; requestAnimationFrame(pl); })();

const ov = $('#pj'), pjb = $('.pjb', ov), lb = $('#lb');
function openP(i) {
  const p = P[i]; const tags = p.t.split(' ').filter(x => LAB[x]).map(x => `<span class="tgx">${LAB[x]}</span>`).join(' · ');
  pjb.innerHTML = `<div class="pjh"><div><p class="co">${p.co}</p><p class="cat">${p.cat || p.role}</p><h3>${p.title}</h3>${p.sub ? `<p class="sub">${p.sub}</p>` : ''}${p.desc.map(d => `<p>${d}</p>`).join('')}<p class="co" style="margin-top:18px">${tags}</p></div>
    <div>${p.did.length ? `<ul>${p.did.map(d => `<li>${d}</li>`).join('')}</ul>` : ''}</div></div>
    ${p.vid ? `<div class="flm"><div class="pvid"><img alt=""><video class="peek" muted loop playsinline aria-hidden="true"></video><video class="film" playsinline preload="none"></video><button class="pplay" type="button" data-cur="Play"><span><svg class="ic"><use href="#i-play"/></svg></span><b></b></button></div>${p.vid.length > 1 ? `<div class="ftab" role="group" aria-label="Choose a film">${p.vid.map(v => `<button type="button" data-cur="Watch"><img src="img/${v[0]}.webp" alt="" loading="lazy"><span>${v[1]}<small>${v[2]}</small></span></button>`).join('')}</div>` : ''}</div>` : ''}
    ${p.imgs.length ? `<div class="gal">${p.imgs.map(n => `<img loading="lazy" src="img/${n}.webp" alt="">`).join('')}</div>` : ''}`;
  const air = !p.imgs.length && /airport/i.test(p.title); ov.classList.toggle('air', air); $$('.airc,#airf,#airr').forEach(e => e.remove());
  $$('.gal img', pjb).forEach(im => im.addEventListener('click', () => { $('img', lb).src = im.src; lb.classList.add('on'); }));
  if (p.vid) films(p.vid); ov.scrollTop = 0; ov.classList.add('on'); document.body.style.overflow = 'hidden'; if (air && window.__rw) window.__rw();
}
/* films inside a project: a silent moving preview, then the real thing. One player, a card for each building. */
let filmOff = null, filmK = 0; /* the project opens on the building that was showing outside */
function films(V) {
  const bx = $('.flm .pvid', pjb), im = $('img', bx), pk = $('.peek', bx), fm = $('.film', bx), bt = $('.pplay', bx), cards = $$('.ftab button', pjb); let k = 0, was = false;
  const show = (n, play) => { k = n; const v = V[n]; fm.pause(); bx.classList.remove('go', 'pk'); im.src = `img/${v[0]}.webp`; fm.removeAttribute('src'); fm.controls = false; $('b', bt).innerHTML = `${v[1]}<small>${v[2]}</small>`; bt.setAttribute('aria-label', `Play the film: ${v[1]}`); cards.forEach((c, i) => c.classList.toggle('on', i === n)); if (play) go(); else if (!still) { pk.src = `img/${v[0]}_p.mp4`; pk.play().catch(() => {}); } };
  const go = () => { pk.pause(); fm.src = `img/${V[k][0]}.mp4`; fm.controls = true; bx.classList.add('go'); fm.play().catch(() => {}); };
  pk.addEventListener('playing', () => bx.classList.add('pk')); bt.addEventListener('click', () => { FX('tick'); go(); });
  cards.forEach((c, i) => c.addEventListener('click', () => { show(i, true); bx.scrollIntoView({ behavior: 'smooth', block: 'center' }); }));
  /* only a film that has its own sound quiets the site */
  const quiet = on => { if (on && /sound/.test(V[k][2]) && window.SND && SND.on) { was = true; SND.set(false); } else if (!on && was) { was = false; SND.set(true); } };
  fm.addEventListener('play', () => quiet(true)); fm.addEventListener('pause', () => quiet(false)); fm.addEventListener('ended', () => show(k));
  filmOff = () => { fm.pause(); quiet(false); pk.pause(); [fm, pk].forEach(v => { v.removeAttribute('src'); v.load(); }); filmOff = null; }; show(filmK < V.length ? filmK : 0); filmK = 0;
}
const fly = $('#fly'); let from = null; const FX = (n, g) => window.SND && SND.play(n, g);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
function flyOpen(i, r) {
  filmK = r.fk || (prev.classList.contains('live') && pV ? partAt(pV, pvd.currentTime) : 0); pvd.pause();
  const n = r.dataset.prev, b = (prev.classList.contains('on') && !r.exact ? prev : r).getBoundingClientRect(); from = { r, n }; FX('air');
  if (!n || still || !fly.animate) { prev.classList.remove('on'); openP(i); return; }
  fly.style.backgroundImage = `url(img/${n}.webp)`; prev.classList.remove('on');
  const a = fly.animate([{ left: b.left + 'px', top: b.top + 'px', width: b.width + 'px', height: b.height + 'px', opacity: 1, filter: 'brightness(1)' }, { left: 0, top: 0, width: innerWidth + 'px', height: innerHeight + 'px', opacity: 1, filter: 'brightness(.55)' }], { duration: 750, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' });
  a.onfinish = () => { openP(i); fly.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(1.35)', opacity: 0 }], { duration: 650, easing: 'ease-out', fill: 'forwards' }).onfinish = e => { a.cancel(); e.target.cancel(); }; };
}
window.__open = flyOpen;
function closeP() {
  if (!ov.classList.contains('on')) return; ov.classList.remove('on'); document.body.style.overflow = ''; if (filmOff) filmOff();
  if (from && from.n && !still && fly.animate) {
    const b = from.r.getBoundingClientRect(), w = Math.min(320, innerWidth * .6), h = w * .64, x = Math.min(innerWidth - w - 20, b.left + innerWidth * 0.3), y = b.top + b.height / 2 - h / 2, end = { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' };
    fly.style.backgroundImage = `url(img/${from.n}.webp)`; fly.animate([{ left: 0, top: 0, width: innerWidth + 'px', height: innerHeight + 'px', opacity: .9 }, { ...end, opacity: .9, offset: .8 }, { ...end, opacity: 0 }], { duration: 800, easing: 'cubic-bezier(.6,0,.2,1)' }); FX('air');
  } from = null;
}

$('.x', ov).addEventListener('click', closeP);
lb.addEventListener('click', () => lb.classList.remove('on'));
addEventListener('keydown', e => { if (e.key === 'Escape') { closeCV(); $('#menu').classList.remove('on'); if (lb.classList.contains('on')) lb.classList.remove('on'); else closeP(); } });
$('#vf').addEventListener('click', () => { $('img', lb).src = 'img/moe.webp'; lb.classList.add('on'); });

/* CV viewer: the pages open inside the site, with a real download next to them */
const cvv = $('#cvv'), cvd = $('#cvd'), msg = $('.msg', cvv), CVF = { s: ['cv9/Abdallah_Mohamed_Sharma_CV_portfolio_style.pdf', ['cvimg9/cv_s_1.webp', 'cvimg9/cv_s_2.webp']], p: ['cv9/Abdallah_Mohamed_Sharma_CV.pdf', ['cvimg9/cv_p_1.webp', 'cvimg9/cv_p_2.webp']] };
let dls = null; if (window.claude && claude.use) claude.use('downloads').then(d => { dls = d; }).catch(() => {});
function showCV(k) { msg.textContent = ''; $$('.tb button', cvv).forEach(b => b.classList.toggle('on', b.dataset.v === k)); cvd.href = CVF[k][0]; cvd.dataset.k = k; $('.pg', cvv).innerHTML = CVF[k][1].map((s, i) => `<img src="${s}" alt="CV page ${i + 1}">`).join(''); cvv.scrollTop = 0; cvv.classList.add('on'); document.body.style.overflow = 'hidden'; }
function closeCV() { if (cvv.classList.contains('on')) { cvv.classList.remove('on'); document.body.style.overflow = ''; } }
$$('[data-cv]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); FX('tick'); showCV(a.dataset.cv); }));
$$('.tb button', cvv).forEach(b => b.addEventListener('click', () => showCV(b.dataset.v))); $('.x', cvv).addEventListener('click', closeCV);
cvd.addEventListener('click', async e => {
  if (!dls) return; e.preventDefault(); const f = CVF[cvd.dataset.k][0];
  try { const data = await (await fetch(f)).blob(); await dls.save({ filename: f.split('/').pop(), data }); msg.textContent = 'Saved'; } catch (_) { msg.textContent = 'The download was not completed. Please try again.'; }
});

/* portrait: dust gathers into the picture, then a scan line reveals the photo */
const por = $('.por'), fr = $('.fr', por), pim = $('img', por), pcv = $('canvas', por);
function portrait() {
  const W = pcv.width, H = pcv.height, x = pcv.getContext('2d'), pts = [];
  try { const c = document.createElement('canvas'); c.width = 108; c.height = 144; const y = c.getContext('2d'); y.drawImage(pim, 0, 0, 108, 144); const d = y.getImageData(0, 0, 108, 144).data; for (let j = 0; j < 144; j++) for (let i = 0; i < 108; i++) { const l = d[(j * 108 + i) * 4] / 255; if (l > 0.12 && Math.random() < l * 1.1 + 0.05) pts.push([i / 108 * W, j / 144 * H, Math.random() * W * 1.6 - W * 0.3, Math.random() * H * 1.6 - H * 0.3, l, Math.random() * 0.45]); } } catch (_) { por.classList.add('in'); return; }
  por.classList.add('in'); const t0 = performance.now();
  (function st(now) { const k = (now - t0) / 1500; x.clearRect(0, 0, W, H); for (const p of pts) { const e = 1 - Math.pow(1 - cl((k - p[5] * 0.7) / 0.62), 3); x.fillStyle = `rgba(${120 + p[4] * 110 | 0},${175 + p[4] * 60 | 0},255,${0.25 + p[4] * 0.75})`; x.fillRect(p[2] + (p[0] - p[2]) * e, p[3] + (p[1] - p[3]) * e, 2.4, 2.4); } if (k < 3) requestAnimationFrame(st); })(t0);
}
new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { o.disconnect(); (pim.complete ? Promise.resolve() : pim.decode().catch(() => {})).then(portrait); } }), { threshold: 0.35 }).observe(por);
const tilt = e => { const b = fr.getBoundingClientRect(); if (b.bottom < 0 || b.top > innerHeight) return; const x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height; fr.style.setProperty('--x', x * 100 + '%'); fr.style.setProperty('--y', y * 100 + '%'); fr.style.transform = `rotateY(${cl((x - .5) * 7, -9, 9)}deg) rotateX(${cl((.5 - y) * 5, -7, 7)}deg)`; };
addEventListener('pointermove', tilt); addEventListener('touchmove', e => tilt(e.touches[0]), { passive: true });

/* toolkit: one light runs along the line and wakes each group in turn */
const sgs = $('.sgs'), sg = $$('.sg'), beam = $('.trk i'); let lx = -20, ltgt = null, lt0 = 0, seen = false;
new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; }).observe(sgs);
sg.forEach((g, i) => { g.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { ltgt = i; sgs.classList.add('hv'); } }); g.addEventListener('pointerleave', () => { ltgt = null; sgs.classList.remove('hv'); }); });
(function run(now) {
  requestAnimationFrame(run); const dt = Math.min(0.05, (now - lt0) / 1000 || 0); lt0 = now; if (!seen) return;
  const vert = innerWidth <= 760, L = vert ? sgs.offsetHeight : sgs.offsetWidth, one = vert || sg[4].offsetTop === sg[0].offsetTop;
  if (vert) { const r = sgs.getBoundingClientRect(); lx += (cl(innerHeight * 0.55 - r.top, 0, L) - lx) * 0.1; }
  else if (ltgt !== null) { const t = sg[ltgt].offsetLeft + sg[ltgt].offsetWidth * (0.5 + 0.42 * Math.sin(now / 420)); lx += (t - lx) * 0.12; }
  else { lx += L / 9 * dt; if (lx > L + 150) lx = -20; }
  beam.style.transform = vert ? `translateY(${lx}px)` : `translateX(${lx}px)`; beam.style.opacity = vert || lx < L ? 1 : cl(1 - (lx - L) / 140);
  const act = ltgt !== null && !vert ? ltgt : !one ? (lx >= 0 && lx < L ? Math.floor(lx / L * sg.length) : -1) : sg.findIndex(g => { const a = vert ? g.offsetTop : g.offsetLeft; return lx >= a && lx < a + (vert ? g.offsetHeight + 30 : g.offsetWidth + 20); });
  sg.forEach((g, i) => { if ((i === act) !== !!g._on) { g._on = i === act; g.classList.toggle('on', g._on); } });
})(0);

/* touch: nothing pops up by itself. Pictures sit still inside their cards (see .touch in the css). */
let touchUI = false;
function touchOn() {
  if (touchUI) return; touchUI = true; document.body.classList.add('touch'); prev.classList.remove('on'); pvd.pause();
  /* no pointer to follow on a phone: the small window in the row plays by itself while it is on the screen */
  if (window.__airTouch) window.__airTouch();
  if (!noMove) $$('.row[data-film]').forEach(r => { const th = $('.th', r), v = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.preload = 'none'; v.setAttribute('playsinline', ''); th.appendChild(v); v.addEventListener('playing', () => th.classList.add('live')); new IntersectionObserver(es => { if (es[es.length - 1].isIntersecting) { if (!v.src) v.src = `img/${r.dataset.film}.mp4`; v.play().catch(() => {}); } else v.pause(); }, { threshold: 0.7 }).observe(th); });
  $$('.hints span').forEach(e => { [...e.childNodes].forEach(n => { if (n.nodeType === 3) n.textContent = n.textContent.replace('Click', 'Tap'); }); });
  sg.forEach((g, i) => g.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') return; ltgt = i; sgs.classList.add('hv'); clearTimeout(sgs._t); sgs._t = setTimeout(() => { ltgt = null; sgs.classList.remove('hv'); }, 2200); }));
}
if (matchMedia('(hover: none)').matches) touchOn();

/* cards that call for a click */
new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { o.disconnect(); setTimeout(() => { $('#vf').classList.add('pop'); FX('ok'); }, 450); } }), { threshold: 0.4 }).observe($('.edu .lk'));
new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { o.disconnect(); e.target.classList.add('in'); setTimeout(() => e.target.classList.add('dn'), 1500); } }), { threshold: 0.3 }).observe($('.cts'));
$$('[data-copy]').forEach(b => b.addEventListener('click', async () => {
  const t = b.dataset.copy; let ok = false;
  try { await navigator.clipboard.writeText(t); ok = true; } catch (_) { const i = document.createElement('textarea'); i.value = t; i.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(i); i.select(); try { ok = document.execCommand('copy'); } catch (_) {} i.remove(); }
  $('span', b).textContent = ok ? 'Copied' : 'Not copied'; if (ok) { b.classList.add('ok'); $('use', b).setAttribute('href', '#i-ck'); FX('ok'); }
  clearTimeout(b._t); b._t = setTimeout(() => { b.classList.remove('ok'); $('use', b).setAttribute('href', '#i-copy'); $('span', b).textContent = 'Copy'; }, 2000);
}));

/* menu light follows the section, or the pointer */
const nav = $('.nav'), gl = $('.gl', nav); function light(a) { if (!a) { gl.style.opacity = 0; return; } gl.style.opacity = 1; gl.style.width = a.offsetWidth + 'px'; gl.style.transform = `translateX(${a.offsetLeft}px)`; }
window.__nav = () => light($(`.nav a[data-n="${document.body.dataset.sec}"]`)); $$('.nav a[data-n]').forEach(a => a.addEventListener('pointerenter', () => { light(a); FX('tick', 120); })); nav.addEventListener('pointerleave', () => window.__nav());
$('#mbtn').addEventListener('click', () => $('#menu').classList.add('on')); $('#menu').addEventListener('click', () => $('#menu').classList.remove('on'));
$$('.btn,.cbtn,.idx .row,.vf').forEach(b => b.addEventListener('pointerenter', () => FX('tick', 140)));

/* smooth anchor scrolling */
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const t = $(a.getAttribute('href')); if (t) { e.preventDefault(); t.scrollIntoView({ behavior: 'smooth' }); } }));
})();

/* a plain, generic aircraft: nose along +x, 4.4 long, wheels at y = -.475. Same shape as in air_src.js. */
window.PLANE=(T,skin,dark,lit,ph)=>{const PL=new T.Group(),put=(g,m)=>{const o=new T.Mesh(g,m);PL.add(o);return o};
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
const GR=new T.Group();PL.add(GR);[[1.45,0],[-.25,.3],[-.25,-.3]].forEach(([x,z])=>{const l=new T.Mesh(new T.CylinderGeometry(.014,.014,.26,6),dark);l.position.set(x,-.32,z);const w=new T.Mesh(new T.CylinderGeometry(.06,.06,.07,14),dark);w.rotation.x=Math.PI/2;w.position.set(x,-.44,z);GR.add(l,w)});PL.userData.gear=GR;return PL};

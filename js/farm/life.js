// 한입타운을 살아 있게 하는 작은 것들: 굴뚝 연기, 꽃 사이를 나는 나비, 바다 위의 갈매기. 누르거나 규칙에는 닿지 않는다
import * as T from '../../vendor/three.module.min.js';
export function createLife({S,L,plan,calm,spot}){
  if(calm)return{step(){}};
  const puff=L.paint(64,64,(u,v)=>{const d=Math.max(0,1-Math.hypot(u-.5,v-.5)*2);return[255,255,255,255*d*d*(3-2*d)]}),smoke=[...Array(8)].map((_,i)=>{const o=new T.Sprite(new T.SpriteMaterial({map:puff,transparent:true,depthWrite:false}));o.userData.k=i/8;o.visible=false;S.add(o);return o});
  // 날개 한 쌍. 몸은 z 방향을 본다
  const wing=(l,w,back)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,0,w,l*.55,0,w*.7,l,0,-w*.3+back,l*.5,0,-w*.2,l*.62,0,-w*.95,0,0,-w*.5],3));g.setIndex([0,1,5,1,3,5,1,2,3,3,4,5]);g.computeVertexNormals();return g};
  const pair=(g,c)=>{const o=new T.Group(),m=new T.MeshStandardMaterial({color:c,roughness:.8,side:T.DoubleSide}),a=new T.Mesh(g,m),b=new T.Mesh(g,m);b.scale.x=-1;o.add(a,b);o.flap=k=>{a.rotation.z=k;b.rotation.z=-k};S.add(o);return o};
  const W1=wing(.17,.13,0),flies=['#ffd24a','#ff9ec2','#9cc4ff','#fff6e4'].map((c,i)=>{const o=pair(W1,c);o.i=i;o.at=new T.Vector3(i*2-3,.9,2);o.to=o.at.clone();o.wait=i;return o});
  const W2=wing(.62,.14,-.16),gulls=[0,1,2].map(i=>{const o=pair(W2,'#f7f9fb');const b=new T.Mesh(new T.SphereGeometry(.1,8,6),new T.MeshStandardMaterial({color:'#ffffff',roughness:.8}));b.scale.set(.8,.7,2.4);o.add(b);o.traverse(m=>{m.castShadow=!!m.isMesh});o.i=i;return o});
  let seed=5;const R=()=>(seed=seed*16807%2147483647)/2147483647,v=new T.Vector3();
  return{step(dt,now,night){const t=now/1000,h=plan.items.find(o=>o.k=='house');
    for(const o of smoke){/* 굴뚝은 처음 집에만 있다 */o.visible=!!h&&!h.s;if(!o.visible)continue;const k=o.userData.k=(o.userData.k+dt*.16)%1,[x,z]=spot(h),a=h.r*Math.PI/2,X=.62,Z=-.45;o.position.set(x+X*Math.cos(a)+Z*Math.sin(a)+Math.sin(t*.7+k*5)*.12*k+k*k*.8,3.1+k*1.9,z-X*Math.sin(a)+Z*Math.cos(a));o.scale.setScalar(.22+k*.9);o.material.opacity=.55*Math.min(1,k*7)*(1-k)*(1-night*.5)}
    const fl=plan.items.filter(o=>o.k=='flower'||/flower|tulip|rose|sun|lav/.test(o.k));
    for(const o of flies){o.visible=night<.6;if(!o.visible)continue;if((o.wait-=dt)<0||o.at.distanceTo(o.to)<.15){o.wait=2.5+R()*4;const f=fl.length&&R()<.7?spot(fl[Math.floor(R()*fl.length)]):[(R()-.5)*plan.land*.8,plan.cz+(R()-.5)*plan.deep*.8];o.to.set(f[0]+R()-.5,.55+R()*.9,f[1]+R()-.5)}
      v.subVectors(o.to,o.at);const d=v.length();if(d>.01)o.at.addScaledVector(v,Math.min(1,dt*1.1/Math.max(d,.6)));o.position.set(o.at.x+Math.sin(t*2.3+o.i)*.12,o.at.y+Math.sin(t*5.1+o.i*2)*.09,o.at.z+Math.cos(t*1.9+o.i)*.12);const a=Math.atan2(v.x,v.z)-o.rotation.y;o.rotation.y+=Math.atan2(Math.sin(a),Math.cos(a))*Math.min(1,dt*3);o.flap(.25+Math.abs(Math.sin(t*11+o.i*2))*1.1)}
    for(const o of gulls){o.visible=night<.7;const a=t*(.17+o.i*.02)+o.i*2.1,r=6+o.i*2.6;o.position.set(1+Math.cos(a)*r*1.5,4.6+o.i*.9+Math.sin(t*.6+o.i)*.4,-26+Math.sin(a)*r*.7);o.rotation.set(0,Math.atan2(-Math.sin(a)*1.5,Math.cos(a)*.7),0);o.rotateZ(.22);o.flap(Math.sin(t*3.4+o.i)*(Math.sin(t*.5+o.i*2)>0?.42:.08)+.12)}}}}

// 홈 거리의 살아 있는 것들: 산책하는 친구, 가게 굴뚝 연기, 문 앞 메뉴판과 화분, 모퉁이에서 내다보는 친구, 깃발, 나비, 구름과 열기구.
// 거리의 틀(땅, 건물, 무대)은 js/lobby.js에 있다
import * as T from '../vendor/three.module.min.js';
import {createCrowd} from './crowd.js';
import {artOf} from './skins.js';
// 게임마다 다른 색 [진한 색, 밝은 색]. 무대, 깃발, 메뉴판에 함께 쓴다
const HUE={tofu:['#e8503a','#ffe3c4'],egg:['#ffb21f','#fff3c0'],kimbap:['#3f9b5a','#ffe27a'],pancake:['#f0935a','#ffe0ea'],tteok:['#e4472f','#ffd0b0'],shrimp:['#f08a2c','#ffe9b0'],mandu:['#c98a4a','#fff0d2'],fridge:['#38b8a6','#d8fbf2'],chef:['#d9402a','#fff0dc'],pang:['#f2609a','#ffe27a'],tok:['#8a5bd0','#ffd24a'],bento:['#f07a2c','#ffe9b0'],sushi:['#2a6fb8','#fff0dc'],fruit:['#ff6f91','#d9f5b0'],bung:['#3f8fdc','#ffe08a'],kart:['#3f7df0','#ffd23f']},WALK=['mandu','shrimp','fridge','egg'],PEEK=['tteok','egg','kimbap','tofu','pancake'];
export const hue=id=>HUE[id]||HUE.tofu;
export function createStreet(S,{H,m,GAP,still}){
  const {cy,sp,box,wood,woodD}=H,G={S,get calm(){return still()}},rnd=i=>Math.abs(Math.sin(i*12.9898+4.1)*43758.5453)%1,mesh=(g,mt,x,y,z,p,cast=true)=>{const o=new T.Mesh(g,typeof mt=='string'?m(mt):mt);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=cast;p.add(o);return o};
  // 투명한 곳도 색은 흰색 그대로 둔다. 캔버스에 그리면 아이폰에서 옅은 곳이 알록달록한 점으로 보인다
  const halo=(()=>{const n=64,a=new Uint8Array(n*n*4).fill(255);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const d=Math.max(0,1-Math.hypot(i-31.5,j-31.5)/32);a[(j*n+i)*4+3]=255*(d<.7?d/.7*.5:.5+(d-.7)/.3*.5)}const t=new T.DataTexture(a,n,n);t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;return t})();
  const glow=(c,s,o)=>{const k=new T.Sprite(new T.SpriteMaterial({map:halo,color:c,transparent:true,opacity:o,depthWrite:false,fog:false}));k.scale.setScalar(s);return k};
  // ---- 산책하는 친구들. 길을 따라 오가고, 누르면 폴짝 뛰며 하트를 띄운다
  const walk=createCrowd(G,WALK.map((id,i)=>[id,i*4-6,0,[1.75,2.35,1.3,2][i],0,.52])),W=walk.all.map((f,i)=>({f,dir:i%2?-1:1,v:.62+i*.13,rest:0,x:i*4.6-7}));
  // 모퉁이 뒤에서 빼꼼 내다보는 친구
  const peep=createCrowd(G,PEEK.map(id=>[id,0,-9,0,0,.95]),{shadow:false});peep.all.forEach(f=>f.g.visible=false);let peek=-1,pt=0;
  // ---- 연기, 하트
  const sm=new T.SpriteMaterial({map:halo,color:'#fff',transparent:true,opacity:.5,depthWrite:false}),smoke=[...Array(9)].map((_,i)=>{const o=new T.Sprite(sm.clone());S.add(o);o.userData.k=i/9;return o});
  const heart=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.fillStyle='#ff5a7a';g.strokeStyle='#fff';g.lineWidth=6;g.beginPath();g.moveTo(32,54);g.bezierCurveTo(-6,30,10,2,32,20);g.bezierCurveTo(54,2,70,30,32,54);g.stroke();g.fill();const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t})(),hearts=[...Array(5)].map(()=>{const o=new T.Sprite(new T.SpriteMaterial({map:heart,transparent:true,depthWrite:false,fog:false}));o.visible=false;S.add(o);return{o,l:0}});
  const love=(x,y,z)=>hearts.forEach((h,i)=>{h.l=1+i*.12;h.x=x+(i-2)*.28;h.y=y;h.z=z+.3;h.s=.34+i%2*.14});
  // ---- 나비, 구름, 열기구
  const wing=new T.CircleGeometry(.17,14),fly=['#ffcf3a','#ff8fb0','#8fb8ff'].map((c,i)=>{const g=new T.Group(),mt=new T.MeshStandardMaterial({color:c,side:2,roughness:.7});const w=[-1,1].map(s=>{const h=new T.Group();h.position.x=s*.02;for(const[a,b,k]of[[.14,.06,1],[.11,-.13,.72]])mesh(wing,mt,s*a,b,0,h,false).scale.setScalar(k);g.add(h);return h});mesh(new T.CapsuleGeometry(.025,.2,4,6),'#5a3422',0,0,0,g,false);S.add(g);return{g,w,i}});
  // 구름은 빛이 속까지 스민 모습을 미리 계산해 둔 그림이다(tests/mock/art.html의 cloudArt)
  const cm=[1,2,3].map(i=>{const t=new T.TextureLoader().load(`art/cloud${i}.webp`);t.colorSpace=T.SRGBColorSpace;return new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,fog:false,toneMapped:false})}),cg=new T.PlaneGeometry(1,.5625),cs=[...Array(8)].map((_,i)=>{const o=new T.Mesh(cg,cm[i%3]);o.renderOrder=-1;S.add(o);return{o,x:i*8.1,y:9.4+i*2.3%5.2,z:-31-i%3*3,k:6.6+i%3*2.6,v:.2+i%2*.13,f:i%4<2?1:-1}});
  const air=new T.Group();S.add(air);{const r=m('#ff6f61',{roughness:.5}),q=m('#fff4dc',{roughness:.5});for(let i=0;i<10;i++)mesh(new T.SphereGeometry(1.5,6,18,i/10*6.2832,6.2832/10,0,2.5),i%2?r:q,0,3.1,0,air,false);mesh(box(.95,.7,.95,.1),'#b9793f',0,.35,0,air,false);for(const a of[-1,1])for(const b of[-1,1])mesh(cy(.02,.02,1.3,5),'#7a4a2a',a*.42,1.3,b*.42,air,false)}
  const rider=createCrowd(G,[['tofu',0,.45,.1,0,.5]],{p:air,shadow:false});
  // ---- 가게 앞: 굴뚝, 메뉴판, 화분, 깃발. 게임이 바뀌면 색도 함께 바뀐다
  const fronts=new Map(),brick=m('#c4694a',{roughness:.85}),cap=m('#8a4530'),pot=m('#d9764a',{roughness:.7}),leaf=m('#4f9f3f',{roughness:.7}),flag=new T.Shape([[-.17,0],[.17,0],[0,-.38]].map(p=>new T.Vector2(...p))),flagG=new T.ShapeGeometry(flag),stem=m('#7a4a2a');
  function menu(id){const c=document.createElement('canvas');c.width=192;c.height=256;const g=c.getContext('2d'),t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;const[a,b]=hue(id),draw=i=>{g.fillStyle='#33443c';g.fillRect(0,0,192,256);g.strokeStyle=b;g.lineWidth=5;g.strokeRect(13,13,166,230);if(i)g.drawImage(i,36,24,120,120);g.fillStyle=b;for(let k=0;k<3;k++){g.fillRect(34,164+k*24,[70,54,80][k],8);g.beginPath();g.arc(150,168+k*24,6,0,7);g.fill()}g.fillStyle=a;g.fillRect(34,150,124,4);t.needsUpdate=true};draw();const i=new Image();i.onload=()=>draw(i);i.src=artOf(id);return t}
  function front(id){let g=fronts.get(id);if(g)return g;g=new T.Group();S.add(g);fronts.set(id,g);const[a,b]=hue(id),A=m(a,{side:2,roughness:.6}),B=m(b,{side:2,roughness:.6});
    mesh(box(.72,4.3,.72,.08),brick,1.95,2.15,-7.9,g);mesh(box(.92,.26,.92,.08),cap,1.95,4.35,-7.9,g);
    const o=new T.Group();o.position.set(1.85,0,.75);o.rotation.y=-.32;g.add(o);const f=mesh(box(.92,1.22,.07,.05),wood,0,.66,.12,o);f.rotation.x=-.2;const k=mesh(new T.PlaneGeometry(.76,1.04),new T.MeshStandardMaterial({map:menu(id),roughness:.9}),0,.67,.165,o,false);k.rotation.x=-.2;const e=mesh(box(.92,1.22,.06,.05),woodD,0,.64,-.16,o);e.rotation.x=.24;
    for(const s of[-1,1]){const p=new T.Group();p.position.set(s*1.45,0,-3.1);g.add(p);mesh(cy(.36,.25,.5,22),pot,0,.25,0,p);mesh(cy(.4,.4,.12,22),pot,0,.5,0,p);mesh(sp(.4,16,12),leaf,0,.78,0,p);for(let i=0;i<6;i++)mesh(sp(.11,8,6),i%2?A:B,Math.cos(i*1.05)*.3,.88+i%3*.1,Math.sin(i*1.05)*.3,p,false)}
    // 가로등 사이에 걸린 깃발
    const L0=[-2.75,2.8,-.1],q=u=>[L0[0]*(1-2*u),L0[1]-Math.sin(u*Math.PI)*.42,L0[2]],line=new T.CatmullRomCurve3([...Array(9)].map((_,i)=>new T.Vector3(...q(i/8))));mesh(new T.TubeGeometry(line,18,.018,4),stem,0,0,0,g,false);g.userData.flags=[...Array(11)].map((_,i)=>{const[x,y,z]=q((i+.5)/11);return mesh(flagG,i%2?A:B,x,y,z,g,false)});
    g.userData.halos=[-1,1].map(s=>{const h=glow('#ffc873',3,.0);h.position.set(s*2.75,1.95,.2);g.add(h);return h});return g}
  let t=0,night=false,eve=false;const ray=new T.Raycaster(),v=new T.Vector3();
  return{
    set(ids){for(const[id,g]of fronts)g.visible=ids.includes(id)},
    front(id,x){front(id).position.x=x},
    sky(name){night=name=='night';eve=name=='eve'||name=='dawn';for(const m of cm)m.color.set(night?'#66739f':eve?'#ffd3b8':'#fff');sm.color.set(night?'#9aa4cc':'#fff');for(const o of smoke)o.material.color.copy(sm.color);for(const g of fronts.values())lamps(g)},
    // 손가락이 산책하는 친구에 닿았는지
    tap(cam,x,y){ray.setFromCamera(v.set(x,y,0),cam);let hit=null,best=1;for(const w of W){v.copy(w.f.g.position);v.y+=.6;const d=ray.ray.distanceToPoint(v);if(d<Math.min(best,.85)){best=d;hit=w}}if(!hit)return false;hit.rest=1.6;hit.f.joy=1.5;hit.f.h=0;hit.f.big=1;love(hit.f.g.position.x,1.7,hit.f.g.position.z);return true},
    love:(x)=>love(x,3.2,4),
    step(dt,cx,id,low){const calm=still();if(!calm)t+=dt;
      for(const w of W){const f=w.f;w.rest-=dt;const go=w.rest<=0&&!calm;if(go){w.x+=w.dir*w.v*dt;if(f.h<0){f.h=0;f.big=.14;f.wait=1}}let d=w.x-cx;if(Math.abs(d)>9){w.x=cx-w.dir*8.8;d=w.x-cx}f.g.position.x=w.x;const a=go?w.dir*.8:0;f.g.rotation.y+=(a-f.g.rotation.y)*Math.min(1,dt*7)}walk.live(dt);
      // 빼꼼
      pt-=dt;if(pt<=0){pt=6.5;if(peek>=0)peep.all[peek].g.visible=false;peek=(peek+1)%PEEK.length;peep.all[peek].g.visible=!calm&&PEEK[peek]!=id}
      if(peek>=0){const f=peep.all[peek],s=peek%2?1:-1,u=Math.min(1,Math.max(0,Math.min(6-pt,pt-1)*1.6)),k=u*u*(3-2*u),X=Math.round(cx/GAP)*GAP;f.g.position.set(X+s*(1.6+k*1.45),0,-7.2);f.g.rotation.set(0,s*.25,-s*.16*k)}peep.live(dt);
      const g=fronts.get(id),gx=g?.position.x||0;smoke.forEach((o,i)=>{const k=(o.userData.k+t*.16)%1;o.visible=!!g&&!calm;o.position.set(gx+1.95+Math.sin(k*5+i)*.18+k*.9,4.5+k*2.6,-7.9);o.scale.setScalar(1+k*2.6);o.material.rotation=k*2+i;o.material.opacity=.75*Math.sin(Math.min(1,k*1.15)*Math.PI)});
      if(!calm)for(const q of fronts.values())if(q.visible&&Math.abs(q.position.x-cx)<GAP*1.5)q.userData.flags.forEach((o,i)=>{o.rotation.x=Math.sin(t*2.6+i*.8)*.28});
      fly.forEach(({g,w,i})=>{const a=t*(.5+i*.13)+i*2.1;g.visible=!night&&!low;g.position.set(cx+Math.sin(a)*2.9+Math.sin(a*2.3)*.6,1.4+i*.5+Math.sin(a*3)*.35,1.4+Math.cos(a*1.3)*1.8);g.rotation.set(-.5,Math.cos(a)*1.2,0);const q=Math.sin(t*15+i)*.95;w[0].rotation.y=q;w[1].rotation.y=-q});
      cs.forEach((c,i)=>{const x=cx+((c.x+t*c.v-cx*.12)%62+62)%62-31;const b=1+Math.sin(t*.35+i*2)*.02;c.o.position.set(x,c.y,c.z);c.o.scale.set(c.k*c.f*b,c.k*(2-b),1);c.o.material.side=2});
      air.position.set(cx+Math.sin(t*.05+1.2)*7,8.8+Math.sin(t*.6)*.25,-22);air.rotation.y=Math.sin(t*.3)*.3;rider.live(dt);
      for(const h of hearts){h.l-=dt*.8;const k=1-h.l;h.o.visible=h.l>0&&h.l<1;if(!h.o.visible)continue;h.o.position.set(h.x+Math.sin(k*8+h.x)*.1,h.y+k*1.3,h.z);h.o.scale.setScalar(h.s*Math.min(1,k*6));h.o.material.opacity=Math.min(1,h.l*2.5)}},
    lamps:()=>{for(const g of fronts.values())lamps(g)}};
  function lamps(g){g.userData.halos.forEach(h=>h.material.opacity=night?.85:eve?.4:0)}
}

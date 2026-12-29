// 화면 곳곳에서 살아 움직이는 음식 캐릭터. WebGL 화면 하나로 그려서 각 캔버스에 옮긴다.
// actor(canvas,id) → {hop(), poke(), mood:'idle'|'happy'|'sad'}. 화면에 안 보이거나 문서에서 빠지면 저절로 쉰다.
import * as T from '../vendor/three.module.min.js';
import {calm} from './prefs.js';
import {DRESS} from './dress.js';
import {createRides} from '../games/kart/rides.js';
import {myKart} from '../games/kart/garage.js';
import {dressed} from './skins.js';
import {touch,blush} from './touch.js';
import {shineOf} from './look.js';
const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
let S;
// t: 살결(touch.js). 정하지 않으면 매끈한 것은 윤기, 까슬한 것은 옷감으로 본다. 멀리서 작게 보이는 캐릭터에는 얹지 않는다
const mat=(k,{t,s=1,b=1,...o}={})=>{const m=new T.MeshStandardMaterial({color:k,roughness:.6,...o});if(low||m.transparent)return m;t??=m.metalness>.2?'metal':m.roughness<=.3?'gloss':m.roughness>=.65?'cloth':'';return t?touch(m,t,{s,b}):m},glow=k=>new T.MeshBasicMaterial({color:k});
const add=(g,m,x=0,y=0,z=0,p=S)=>{const o=new T.Mesh(g,typeof m=='string'?mat(m):m);o.position.set(x,y,z);p.add(o);return o},grp=(x,y,z,p=S)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g};
let low=false;const sph=r=>new T.SphereGeometry(r,low?18:32,low?12:22),cyl=(a,b,h)=>new T.CylinderGeometry(a,b,h,low?28:48),V=a=>a.map(p=>new T.Vector2(...p));
function rbox(w,h,d,r){const g=new T.BoxGeometry(1,1,1,9,9,9),p=g.attributes.position,n=g.attributes.normal,H=[w/2,h/2,d/2];for(let i=0;i<p.count;i++){const a=[p.getX(i),p.getY(i),p.getZ(i)],v=[],e=[];for(let k=0;k<3;k++){const j=Math.round((a[k]+.5)*9),q=j<5?-H[k]+r*j/4:H[k]-r*(9-j)/4;v[k]=cl(q,-H[k]+r,H[k]-r);e[k]=q-v[k]}const l=Math.hypot(...e)||1;p.setXYZ(i,v[0]+e[0]/l*r,v[1]+e[1]/l*r,v[2]+e[2]/l*r);n.setXYZ(i,e[0]/l,e[1]/l,e[2]/l)}return g}
function face(p,x,y,z,k,rx=0){const g=grp(x,y,z,p);g.name='face';g.scale.setScalar(k);g.rotation.x=rx;const ink=low?glow('#2b1512'):new T.MeshStandardMaterial({color:'#24100d',roughness:.12}),open=[],smile=[],brow=[];
  for(const s of[-1,1]){const e=add(sph(.115),ink,s*.28,0,0,g);e.scale.z=.4;add(sph(.04),glow('#fff'),.035,.045,.11,e);if(!low){const w=add(sph(.019),glow('#ffe9dc'),-.042,-.045,.108,e);w.scale.y=.8}open.push(e);
    for(const q of[-1,1]){const m=add(new T.CapsuleGeometry(.026,.12,4,8),ink,s*.28+q*.045,0,.02,g);m.rotation.z=q*.85;smile.push(m)}
    const b=add(new T.CapsuleGeometry(.024,.13,4,8),ink,s*.29,.2,.02,g);b.rotation.z=Math.PI/2-s*.45;brow.push(b);
    const c=add(sph(low?.11:.15),low?glow('#ff9d8a'):blush(glow('#ff7f70')),s*.42,-.17,-.02,g);c.scale.set(1.1,.65,.15)}
  const lip=add(sph(.1),'#a8261a',0,-.19,0,g);add(sph(.06),glow('#ff8a7a'),0,-.03,.07,lip).scale.set(1,.6,.3);
  return(mood,shut)=>{open.forEach(e=>{e.visible=mood!='happy';e.scale.y=shut?.1:mood=='sad'?.8:1});smile.forEach(e=>e.visible=mood=='happy');brow.forEach(b=>b.visible=mood=='sad');mood=='sad'?lip.scale.set(.8,.38,.4):lip.scale.set(1,mood=='happy'?1.05:.8,.4)}}
// 요리사 모자의 봉긋한 윗부분: 띠에서 주름을 잡아 부풀렸다. r 띠의 반지름, R 가장 넓은 곳, h 높이
export function toque(r,R,h,n=low?40:112,m=low?10:26,folds=15){const g=new T.SphereGeometry(1,n,m),p=g.attributes.position;for(let i=0;i<p.count;i++){const j=Math.floor(i/(n+1)),t=1-j/m,a=(i%(n+1))/n*6.28318,up=t<.42?t/.42:1,q=t<.42?r+(R-r)*Math.sin(up*1.5708):R*Math.cos((t-.42)/.58*1.5708),fold=Math.sin(a*folds+Math.sin(a*3)*.8),lobe=Math.abs(Math.sin(a*3.5+.4)),k=1+fold*.05*(1-t*.85)*Math.min(1,t*6)+(lobe-.6)*.13*Math.sin(Math.min(1,t*1.25)*3.1416),y=h*(t<.42?.62*Math.pow(up,1.35):.62+.38*Math.sin((t-.42)/.58*1.5708));p.setXYZ(i,Math.sin(a)*q*k,y*(1+(lobe-.6)*.07*t),Math.cos(a)*q*k)}g.computeVertexNormals();
  /* 이어 붙인 자리의 음영을 맞춘다 */const N=g.attributes.normal;for(let j=0;j<=m;j++){const a=j*(n+1),b=a+n,v=[N.getX(a)+N.getX(b),N.getY(a)+N.getY(b),N.getZ(a)+N.getZ(b)],l=Math.hypot(...v)||1;for(const i of[a,b])N.setXYZ(i,v[0]/l,v[1]/l,v[2]/l)}return g}
const MAKE={
  tofu(){const g=grp(0,.1,0);add(rbox(1.7,1.5,1.6,.2),mat('#fffdf6',{roughness:.45,t:'tofu'}),0,0,0,g);for(const s of[-1,1])add(sph(.2),mat('#fffdf6',{t:'tofu'}),s*.45,-.78,.42,g).scale.y=.7;g.rotation.set(.12,-.38,.05);return face(g,0,.08,.82,1.15)},
  egg(){const g=grp(0,0,0);add(sph(.95),mat('#fff0d6',{roughness:.4,t:'egg'}),0,0,0,g).scale.y=1.2;g.rotation.set(.05,-.25,-.14);return face(g,0,.1,.93,1.15,-.06)},
  kimbap(){const g=grp(0,0,0),r=(a,h,k)=>add(cyl(a,a,h),k,0,0,0,g).rotation.x=Math.PI/2;r(1.12,.95,mat('#1d3527',{roughness:.5,t:'nori'}));r(1.02,.97,mat('#fffdf5',{t:'rice'}));[['#ff8a2b',-.42,.45],['#ffdc3a',.42,.45],['#3f9b3f',-.6,-.28],['#ff9aa8',.6,-.28],['#a8703c',0,-.62]].forEach(([k,x,y])=>add(rbox(.42,.42,1.03,.1),mat(k,{t:'leaf',roughness:.45}),x,y,0,g).rotation.z=x);g.rotation.set(.1,-.35,.06);return face(g,0,.02,.53,.85)},
  pancake(){const g=grp(0,-.25,0);for(let i=0;i<4;i++){const e=.13,h=.42,r=1.15-i*.05,x=[0,.07,-.06,.03][i];add(new T.LatheGeometry(V([[0,0],[r-e,0],[r-.03,.07],[r,h/2],[r-.03,h-.07],[r-e,h],[0,h]]),48),mat('#ffdf9c',{t:'cake'}),x,-.8+i*h,0,g);add(cyl(r-.06,r-.06,.03),mat('#cc7c30',{t:'cake'}),x,-.8+(i+1)*h,0,g)}const s=mat('#a34a0c',{roughness:.15});add(cyl(.8,.8,.05),s,0,.92,0,g);for(const[a,l]of[[.95,.7],[-.6,.45],[1.5,.5],[2.9,.6]])add(new T.CapsuleGeometry(.12,l,6,14),s,Math.sin(a)*1.02,.86-l/2,Math.cos(a)*1.02,g);add(rbox(.6,.28,.6,.08),mat('#ffe45c',{roughness:.3}),0,1.06,0,g).rotation.y=.5;g.rotation.set(.2,-.12,0);return face(g,-.03,.08,1.13,1)},
  tteok(){const g=grp(0,0,0);add(new T.CapsuleGeometry(.68,1.2,14,36),mat('#fffaf0',{roughness:.35,t:'dough'}),0,0,0,g);const s=mat('#e2371a',{roughness:.2});add(new T.SphereGeometry(.7,36,18,0,6.29,1.75,1.4),s,0,-.6,0,g);for(const[a,y]of[[0,-.62],[.9,-.5],[-.8,-.45],[1.9,-.55],[-1.9,-.5]])add(sph(.2),s,Math.sin(a)*.53,y-.02,Math.cos(a)*.53,g);g.rotation.set(.05,-.25,.2);return face(g,0,.42,.66,1.05)},
  shrimp(){const g=grp(.02,.05,0),co=mat('#ff8a5c',{roughness:.34,t:'shell'}),pa=mat('#ffd2b8',{roughness:.34,t:'shell'}),r=.95,e=2.86;for(let i=0;i<9;i++){const a=-.5+i*.42;add(sph(.56-i*.043),i%2?pa:co,-Math.cos(a)*r+.1,Math.sin(a)*r*.95+.05,0,g)}
    for(const s of[-1,0,1]){const f=add(sph(.27),'#e8452a',.1-Math.cos(e+.45)*r+s*.2,Math.sin(e+.5)*.9-.05-(s?0:.12),0,g);f.scale.set(.55,1.25,.4);f.rotation.z=s*.5}g.scale.setScalar(.95);g.rotation.set(.05,.1,.1);return face(g,-.52,-.24,.58,.82)},
  mandu(){const g=grp(0,-.1,0),m=mat('#fff0d2',{roughness:.42,t:'dough',b:1.2}),q=new T.SphereGeometry(1.08,64,40),p=q.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=p.getY(i)/1.08,h=cl((y-.05)/.9,0,1),e=h*h*(3-2*h),a=Math.atan2(z,x)+e*1.3,r=Math.hypot(x,z)*(1+Math.cos(a*11)*.085*e*(1-e*.35))*(y<0?1.06:1-e*.16);p.setXYZ(i,Math.cos(a)*r,y<0?y*.8:y*.9+cl((y-.72)/.28,0,1)*.26,Math.sin(a)*r)}q.computeVertexNormals();add(q,m,0,0,0,g);add(sph(.17),m,0,1.08,0,g);for(const s of[-1,1])add(sph(.22),m,s*.42,-.72,.38,g).scale.y=.65;g.rotation.set(.12,-.25,.05);return face(g,0,-.05,1.05,1.12)},
  fridge(){const g=grp(0,-.05,0);add(new T.LatheGeometry(V([[0,-.85],[.98,-.85],[1.06,-.78],[1.04,-.62],[.8,.52],[.74,.62],[0,.62]]),56),mat('#ffe07a',{roughness:.3}),0,0,0,g);add(new T.LatheGeometry(V([[.86,.28],[.8,.55],[.72,.7],[.5,.76],[0,.76]]),56),mat('#a3500f',{roughness:.15}),0,0,0,g);for(const[a,l]of[[-.85,.3],[.75,.42],[2,.3],[3.4,.4],[4.5,.3]])add(new T.CapsuleGeometry(.12,l,6,14),mat('#a3500f',{roughness:.15}),Math.sin(a)*.84,.3-l/2,Math.cos(a)*.84,g).rotation.x=0;add(sph(.24),mat('#fffaf0',{roughness:.5}),0,.84,0,g).scale.set(1.5,.6,1.5);add(sph(.2),mat('#e5301f',{roughness:.2}),0,1.08,0,g);const k=add(new T.CapsuleGeometry(.025,.4,4,8),'#4f7a2a',.08,1.38,0,g);k.rotation.z=-.35;g.rotation.set(.12,-.22,.05);return face(g,0,-.2,.96,1.08,-.18)},
  chef(){const g=grp(0,-.32,0),w=mat('#ffffff',{roughness:.8,t:'cloth',b:.7}),tf=mat('#fffdf6',{roughness:.45,t:'tofu'});add(rbox(1.6,1.35,1.5,.2),tf,0,0,0,g);for(const s of[-1,1])add(sph(.2),tf,s*.45,-.72,.42,g).scale.y=.7;add(cyl(.56,.52,.42),w,0,.85,0,g);if(low)for(const[x,z,r,y]of[[0,0,.52,1.3],[.4,.1,.36,1.18],[-.4,.1,.36,1.2],[0,-.38,.36,1.18],[.1,.4,.34,1.16]])add(sph(r),w,x,y,z,g);else{add(toque(.55,.93,.98),w,0,1.04,0,g);const b=mat('#2f62d9',{roughness:.7,t:'cloth'}),r=add(new T.TorusGeometry(.545,.045,10,48),b,0,.7,0,g);r.rotation.x=Math.PI/2;for(let i=0;i<14;i++){const a=i/14*6.283;add(new T.CapsuleGeometry(.018,.26,3,6),w,Math.sin(a)*.547,.87,Math.cos(a)*.547,g)}/* 앞치마와 목수건 */add(rbox(1.18,.34,.05,.02),b,0,-.52,.765,g);add(rbox(1.64,.08,1.54,.035),b,0,-.38,0,g);add(rbox(.34,.17,.04,.02),mat('#5f8bf5',{roughness:.7,t:'cloth'}),.3,-.53,.8,g)}const k=grp(1,.02,.6,g);k.scale.setScalar(.82);g.scale.setScalar(.93);add(rbox(.5,.85,.07,.03),mat('#d5dde6',{roughness:.25,metalness:.3}),0,.38,0,k);add(cyl(.085,.085,.5),'#3a1a10',-.12,-.26,0,k);k.rotation.z=-.22;g.rotation.set(.1,-.3,.03);return face(g,0,.05,.77,1.08)},
  // 도시락 통: 칸마다 밥, 계란말이, 브로콜리, 소시지가 담겨 있다
  pang(){const g=grp(0,-.22,0),red=mat('#e2432c',{roughness:.28}),gold=mat('#ffcf4a',{roughness:.3});add(rbox(2.05,1.25,1.5,.24),red,0,-.1,0,g);add(rbox(2.13,.13,1.58,.06),gold,0,.5,0,g);add(rbox(1.86,.1,1.32,.04),'#5a2a18',0,.54,0,g);
    add(rbox(.86,.42,1.12,.17),mat('#fffdf6',{roughness:.7,t:'rice'}),-.46,.64,0,g);add(sph(.15),mat('#d9203a',{roughness:.2}),-.46,.86,.1,g);for(const z of[-.32,.02,.36]){const r=add(cyl(.2,.2,.36),'#ffd84a',.24,.7,z,g);r.rotation.z=Math.PI/2;add(cyl(.09,.09,.38),'#fff3b8',.24,.7,z,g).rotation.z=Math.PI/2}
    for(const[x,z,r]of[[.72,-.35,.2],[.62,-.12,.17],[.82,-.08,.17]])add(sph(r),mat('#4fae3c',{roughness:.8,t:'leaf',b:2.4}),x,.78,z,g);const w=add(new T.CapsuleGeometry(.15,.26,8,18),mat('#ff7a55',{roughness:.3}),.72,.74,.34,g);w.rotation.z=.25;for(const s of[-1,1])add(sph(.2),red,s*.55,-.72,.35,g).scale.y=.6;g.rotation.set(.2,-.24,.03);return face(g,0,-.1,.77,1.15)},
  // 동글동글한 주먹밥: 김 띠를 두르고 깨를 뿌렸다
  tok(){const g=grp(0,-.05,0),r=mat('#fffdf6',{roughness:.6,t:'rice'}),n=mat('#1d3527',{roughness:.45,t:'nori'});add(sph(1.08),r,0,0,0,g).scale.set(1.04,.98,.95);const b=add(new T.SphereGeometry(1.1,40,14,0,6.29,1.98,.72),n,0,0,0,g);b.scale.set(1.04,.98,.95);for(const[x,y,z,a]of[[-.42,.78,.55,.5],[.1,.92,.42,-.4],[.5,.72,.58,.9],[-.1,.7,.76,1.3],[.3,.99,.05,.2],[-.4,.95,.1,-.8]]){const s=add(sph(.07),'#c98a3a',x,y,z,g);s.scale.set(.7,1.2,.6);s.rotation.z=a}
    add(sph(.2),mat('#e2304a',{roughness:.2}),0,1.08,-.02,g).scale.y=.8;for(const s of[-1,1])add(sph(.22),r,s*.42,-.95,.35,g).scale.y=.6;g.rotation.set(.12,-.25,.04);return face(g,0,.1,1.0,1.1,-.04)},
  // 문어 소시지: 다리 끝이 돌돌 말렸고 머리에 깃발 이쑤시개를 꽂았다
  bento(){const g=grp(0,.12,0),m=mat('#ff5f40',{roughness:.26}),d=mat('#e8432a',{roughness:.3});add(sph(.9),m,0,.12,0,g).scale.set(1,1.08,.97);for(let i=0;i<8;i++){const a=i*.7854+.39,c=new T.CatmullRomCurve3([[.6,-.35],[.8,-.72],[1.02,-.94],[1.24,-.8],[1.16,-.62]].map(([r,y])=>new T.Vector3(Math.sin(a)*r,y,Math.cos(a)*r)));add(new T.TubeGeometry(c,low?8:20,.19,low?7:14),m,0,0,0,g);add(sph(.19),d,Math.sin(a)*1.16,-.62,Math.cos(a)*1.16,g)}
    for(const x of[-.34,0,.34]){const l=add(new T.CapsuleGeometry(.035,.3,4,10),d,x,.72,.62-Math.abs(x)*.25,g);l.rotation.set(-.75,0,-x*.9)}add(cyl(.03,.03,.7),mat('#f6dfb0',{roughness:.7}),.12,1.3,0,g).rotation.z=-.12;const f=add(rbox(.5,.32,.04,.015),mat('#ffd23f',{t:'cloth'}),.43,1.5,0,g);f.rotation.z=-.12;for(const x of[-.05,.05])add(sph(.065),mat('#ff6f8f'),.43+x,1.52,.02,g).scale.z=.4;const h=add(rbox(.1,.1,.03,.01),mat('#ff6f8f'),.425,1.475,.02,g);h.rotation.z=.785;g.rotation.set(.1,-.24,.03);return face(g,0,.08,.86,1.15)},
  // 연어 초밥: 밥 위에 연어를 이불처럼 덮고 김 띠를 둘렀다
  sushi(){const g=grp(0,-.15,0),r=mat('#fffdf6',{roughness:.6,t:'rice'}),s=mat('#ff8848',{roughness:.26}),w=mat('#ffd9c2',{roughness:.4}),n=mat('#1d3527',{roughness:.45,t:'nori'});add(rbox(2.0,1.15,1.35,.42),r,0,-.22,0,g);
    const q=new T.BoxGeometry(2.5,.44,1.6,30,6,18),p=q.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),u=x/1.25,v=z/.8,e=Math.pow(Math.pow(Math.abs(u),4)+Math.pow(Math.abs(v),4),.25),k=e>.75?1-(e-.75)*.32:1;p.setXYZ(i,x*k,y*(e>.8?1-(e-.8)*2:1)+.16-.52*Math.pow(Math.abs(u),2.6)-.2*Math.pow(Math.abs(v),3),z*k)}q.computeVertexNormals();add(q,s,0,.48,0,g);
    for(let i=0;i<5;i++){const x0=-.86+i*.43,c=new T.CatmullRomCurve3([-.74,-.35,0,.35,.74].map((z,j)=>{const x=x0+[.1,-.03,-.08,-.03,.1][j]*1.4,u=x/1.25,v=z/.8;return new T.Vector3(x,.48+.375-.52*Math.pow(Math.abs(u),2.6)-.2*Math.pow(Math.abs(v),3)-(Math.abs(z)>.6?.07:0),z)}));if(i!=2)add(new T.TubeGeometry(c,low?8:22,.045,6),w,0,0,0,g)}
    const b=add(rbox(.5,1.62,1.62,.2),n,0,.12,0,g);b.scale.set(1,1,1.02);for(const x of[-1,1])add(sph(.22),r,x*.5,-.8,.35,g).scale.y=.6;g.rotation.set(.2,-.3,.03);return face(g,0,-.12,.86,1.05)},
  // 완두콩: 꼬투리를 모자처럼 쓰고 덩굴손이 돌돌 말렸다. 한입 뭉치기에서 가장 작은 음식이다
  fruit(){const g=grp(0,-.1,0),pm=mat('#93d944',{roughness:.3,t:'skin'}),pod=mat('#4fa636',{roughness:.42,t:'leaf'}),rim=mat('#c4ea7c',{roughness:.5,t:'leaf'});add(sph(1.06),pm,0,0,0,g).scale.set(1.02,.98,1);
    const q=new T.SphereGeometry(1.14,low?28:60,low?10:22,0,6.2832,0,1.12),p=q.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),e=cl((1.14-y)/.62,0,1),k=1+e*e*.42*Math.pow(Math.abs(x)/1.05,3);p.setXYZ(i,x*k*1.02,y-e*.05+e*e*.3*Math.pow(Math.abs(x)/1.05,2),z*(1-.02*e))}q.computeVertexNormals();const hat=add(q,pod,0,.02,0,g);hat.rotation.x=-.12;pod.side=2;
    const N=low?40:72,ed=new T.CatmullRomCurve3([...Array(28)].map((_,i)=>{const a=i/28*6.2832,x=Math.sin(a)*1.03,z=Math.cos(a)*1.03,k=1+.42*Math.pow(Math.abs(x)/1.05,3);return new T.Vector3(x*k*1.02,.5-.05+.3*Math.pow(Math.abs(x)/1.05,2),z*.98)}),true);add(new T.TubeGeometry(ed,N,.06,low?5:9,true),rim,0,.02,0,hat.parent).rotation.x=-.12;
    const c=new T.CatmullRomCurve3([[0,1.1,0],[.05,1.42,.02],[.28,1.6,.05],[.46,1.46,.06],[.38,1.3,.06],[.26,1.38,.06]].map(v=>new T.Vector3(...v)));add(new T.TubeGeometry(c,low?12:30,.06,low?6:10),pod,0,0,0,g);for(const s of[-1,1])add(sph(.22),pm,s*.4,-1,.28,g).scale.y=.6;g.rotation.set(.1,-.26,.04);return face(g,0,-.08,1.04,1.1,0)},
  // 붕어빵: 머리를 위로 하고 옆지느러미를 날개처럼 폈다. 배에는 비늘 무늬가 찍혀 있고 비행 안경과 빨간 목도리를 했다
  bung(){const g=grp(0,-.03,0),d=mat('#f2ac52',{roughness:.5,t:'cake'}),k=mat('#c8792b',{roughness:.6,t:'cake'}),e=mat('#e2933c',{roughness:.6,t:'cake'}),F=.62,pts=[[.12,-.92],[.26,-.8],[.47,-.6],[.72,-.32],[.9,0],[.96,.3],[.9,.6],[.7,.86],[.4,1.03],[0,1.1]],cv=new T.CatmullRomCurve3(pts.map(([r,y])=>new T.Vector3(r,y,0))),prof=cv.getPoints(low?18:40),R=y=>{for(let i=1;i<prof.length;i++)if(prof[i].y>=y){const a=prof[i-1],b=prof[i];return a.x+(b.x-a.x)*(y-a.y)/(b.y-a.y||1)}return 0},Zf=(x,y)=>F*Math.sqrt(Math.max(0,R(y)**2-x*x));
    add(new T.LatheGeometry(prof.map(p=>new T.Vector2(Math.max(0,p.x),p.y)),low?26:56),d,0,0,0,g).scale.z=F;
    // 틀에서 새어 나온 얇은 테두리
    const ed=[...prof.map(p=>new T.Vector3(p.x+.05,p.y,0)),...prof.slice(0,-1).reverse().map(p=>new T.Vector3(-p.x-.05,p.y,0))];add(new T.TubeGeometry(new T.CatmullRomCurve3(ed),low?40:90,.065,low?5:8),k,0,0,0,g);
    // 비늘
    for(let r=0;r<4;r++){const y=-.12-r*.19,n=4-r+(r<1?0:0),w=.36-r*.03;for(let i=0;i<n;i++){const x=(i-(n-1)/2)*w*1.02,q=[];for(let j=0;j<=8;j++){const a=Math.PI*(1+j/8),X=x+Math.cos(a)*w*.5,Y=y+Math.sin(a)*w*.46;q.push(new T.Vector3(X,Y,Zf(X,Y)+.012))}if(q.every(p=>p.z>.1))add(new T.TubeGeometry(new T.CatmullRomCurve3(q),low?8:14,.03,5),k,0,0,0,g)}}
    // 꼬리와 옆지느러미
    for(const s of[-1,1]){const t=add(sph(.36),e,s*.3,-1.0,0,g);t.scale.set(.62,1.15,.42);t.rotation.z=s*.85;for(const q of[-.09,.09]){const l=add(new T.CapsuleGeometry(.024,.3,4,8),k,s*.33+q*.6,-1.03+q*s*.6,.15,g);l.rotation.z=s*.85}
      const f=grp(s*1.04,-.02,0,g);f.rotation.z=s*-.62;add(sph(.42),e,0,0,0,f).scale.set(.62,1.12,.36);for(const q of[-.11,0,.11]){const l=add(new T.CapsuleGeometry(.022,.36,4,8),k,q,-.05,.145,f);l.rotation.z=q*1.6}}
    const top=add(sph(.24),e,0,1.1,-.02,g);top.scale.set(.42,1,.5);
    // 비행 안경
    const st=mat('#6a3a20',{roughness:.6,t:'cloth'}),b=add(new T.TorusGeometry(.79,.06,8,low?28:56),st,0,.74,0,g);b.rotation.x=Math.PI/2;b.scale.set(1,F*1.03,1.5);for(const s of[-1,1]){const o=grp(s*.25,.79,.47,g);o.rotation.set(-.42,s*.3,0);const rim=add(cyl(.225,.24,.1),mat('#ffd24a',{roughness:.25}),0,0,0,o);rim.rotation.x=Math.PI/2;const l=add(sph(.18),mat('#8fe0ff',{roughness:.08}),0,0,.04,o);l.scale.z=.35;add(sph(.045),glow('#fff'),-.06,.07,.1,o)}
    // 목도리
    const red=mat('#e2392c',{roughness:.7,t:'cloth'}),n=add(new T.TorusGeometry(.93,.1,10,low?28:56),red,0,.02,0,g);n.rotation.x=Math.PI/2;n.scale.set(1,F*1.02,1.1);for(const[x,z,l]of[[.62,.55,.5],[.8,.42,.38]]){const q=add(rbox(.2,l,.08,.03),red,x,-.12-l/2,z,g);q.rotation.set(.1,.4,.16)}
    g.rotation.set(.04,-.16,0);return face(g,0,.36,.585,1.02,-.05)},
  // 한입 레이스: 내가 고른 캐릭터(입은 스킨 그대로), 탈것, 색. 비치는 배경이 없는 화면이라 쇠붙이는 밝은 칠로 바꾼다(fine)
  kart(my=myKart()){const g=grp(.1,-.98,0),{g:c,look,lid,flames}=createRides({T,mat,fine:!low,clock:0,group:(x=0,y=0,z=0,p)=>{const q=new T.Group();q.position.set(x,y,z);p?.add(q);return q}}).build(my.ride,my.who,my.color,dressed(my.who));for(const o of[lid,...flames])o.removeFromParent();g.add(c);c.scale.setScalar(.7);g.rotation.set(.14,-.5,0);return look}};
// 스킨 이름(tofu_bee)이면 그 캐릭터를 만든 다음 입힌다. 모르는 스킨이면 기본 모습
function make(id){const look=MAKE[id.split('_')[0]]();if(Object.hasOwn(DRESS,id))DRESS[id](S.children.at(-1),{add,grp,rbox,sph,cyl,mat});return look}
// 스킨의 옷만 g에 얹는다(suit.js). 스킨이 아니면 false
export function dressInto(id,g,fine){if(!Object.hasOwn(DRESS,id))return false;low=!fine;try{DRESS[id](g,{add,grp,rbox,sph,cyl,mat});g.scale.setScalar(1);return true}finally{low=false}}
// 한입타운에서도 같은 재료와 캐릭터를 쓴다. f 안에서 add한 것을 한 묶음으로 돌려준다. 멀리서 작게 보여서 덜 촘촘하게 만든다
export{add,grp,rbox};
export function model(f,fine=false){const was=S,g=S=new T.Group();low=!fine;try{return[g,f()]}finally{S=was;low=false}}
export const character=(id,fine)=>model(()=>make(id),fine);
// 캐릭터마다 다른 몸짓: 말랑함, 뒤뚱거림, 도는 정도, 점프 높이
const WAY={tofu:{sq:1.35,wob:0,spin:0,hop:1},egg:{sq:.5,wob:1,spin:0,hop:.8},kimbap:{sq:.7,wob:.2,spin:1,hop:.9},pancake:{sq:1.2,wob:.35,spin:0,hop:.7},tteok:{sq:1.1,wob:.3,spin:0,hop:1.25},shrimp:{sq:.6,wob:.5,spin:0,hop:1.1,flap:1},mandu:{sq:1.4,wob:.45,spin:0,hop:1},fridge:{sq:1.9,wob:.25,spin:0,hop:.8},chef:{sq:1.1,wob:.2,spin:0,hop:1},pang:{sq:1,wob:.4,spin:0,hop:.95},tok:{sq:1.5,wob:.3,spin:0,hop:1.15},bento:{sq:1.3,wob:.45,spin:0,hop:1.1},sushi:{sq:1.3,wob:.3,spin:0,hop:.95},fruit:{sq:1.1,wob:.45,spin:0,hop:1.05},bung:{sq:1,wob:.5,spin:0,hop:1.2},kart:{sq:.5,wob:.35,spin:0,hop:.8}};
let R,cam,env,MAX=600,raf=0,last=0,turn=0;const all=new Set(),seen=new Map();
const io=new IntersectionObserver(es=>{for(const e of es){const a=seen.get(e.target);if(a)a.on=e.isIntersecting}wake()});
function boot(){if(R)return;const c=document.createElement('canvas');R=new T.WebGLRenderer({canvas:c,antialias:true,alpha:true});R.setSize(MAX,MAX,false);R.setClearColor(0,0);R.toneMapping=T.NeutralToneMapping;R.toneMappingExposure=1.1;env=shineOf(R,'lobby').texture;cam=new T.PerspectiveCamera(30,1,.1,60);cam.position.set(0,.5,5.9);cam.lookAt(0,0,0)}
function wake(){if(!raf&&!document.hidden)raf=requestAnimationFrame(loop)}
document.addEventListener('visibilitychange',wake);
function loop(n){raf=0;const dt=Math.min(.05,(n-last)/1000||0);last=n;let busy=false,k=0;/* 여럿이 함께 있으면 그림은 한 번에 둘씩 번갈아 그린다. 말랑한 움직임은 매번 바뀌어서 눈으로는 매끄럽다 */const live=[...all].filter(a=>a.on).length;turn=live>2?(turn+2)%live:0;for(const a of[...all]){if(!a.el.isConnected){if((a.gone=(a.gone||0)+1)>60){all.delete(a);seen.delete(a.el);io.unobserve(a.el);a.dead=true;a.scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})}busy=true;continue}a.gone=0;if(a.on){a.draw=live<3||a.t<.3||(k-turn+live)%live<2;k++;a.tick(dt);if(!calm.matches||a.t<.3)busy=true}}if(busy&&!document.hidden)raf=requestAnimationFrame(loop)}
// 카트 한 대를 회전판에 올려 360도로 보여준다. 손으로 밀면 그만큼 돌고, 놓으면 다시 천천히 돈다. ride: 탈것 이름, who: 운전할 캐릭터
export function turntable(el,my){boot();const scene=S=new T.Scene();S.environment=env;S.environmentIntensity=.5;S.add(new T.HemisphereLight('#fff6e8','#f4e4da',1));const d=new T.DirectionalLight('#fff1d6',2.7);d.position.set(-4,7,6);S.add(d);
  const q=S.children.length,look=MAKE.kart(my),g=S.children[q],b=new T.Box3(),disc=new T.Group(),tilt=new T.Group();g.rotation.set(0,0,0);g.position.set(0,0,0);b.setFromObject(g);const c=b.getCenter(new T.Vector3()),s=b.getSize(new T.Vector3());g.position.set(-c.x,-c.y,-c.z);disc.add(g);disc.scale.setScalar(Math.min(2.62/Math.hypot(s.x,s.z),2.1/s.y));tilt.add(disc);tilt.rotation.x=.2;S.add(tilt);disc.rotation.y=-.6;
  const ctx=el.getContext('2d'),a={el,scene,on:false,t:0,h:0,x:null,v:0,tick(dt){a.t+=dt;if(a.x==null){a.v*=Math.exp(-dt*3);disc.rotation.y+=((calm.matches?0:.85)+a.v)*dt}look('happy',(a.t%3.4)<.12&&!calm.matches);
    const W=Math.min(MAX,Math.round(el.clientWidth*Math.min(devicePixelRatio||1,2)));if(!W)return;if(el.width!=W||el.height!=W)el.width=el.height=W;R.setViewport(0,0,W,W);R.render(scene,cam);ctx.clearRect(0,0,W,W);ctx.drawImage(R.domElement,0,MAX-W,W,W,0,0,W,W)},get angle(){return disc.rotation.y}};
  el.onpointerdown=e=>{a.x=e.clientX;a.v=0;try{el.setPointerCapture(e.pointerId)}catch{}};el.onpointermove=e=>{if(a.x==null)return;const k=(e.clientX-a.x)*.013;a.x=e.clientX;disc.rotation.y+=k;a.v=Math.max(-6,Math.min(6,k*40));a.t=Math.min(a.t,.2);wake()};el.onpointerup=el.onpointercancel=()=>{a.x=null;wake()};
  all.add(a);seen.set(el,a);io.observe(el);wake();return a}
export function actor(el,id,mood='idle'){boot();
  const scene=S=new T.Scene();S.environment=env;S.environmentIntensity=.5;S.add(new T.HemisphereLight('#fff6e8','#f4e4da',1));const d=new T.DirectionalLight('#fff1d6',2.7);d.position.set(-4,7,6);S.add(d);const q=S.children.length,look=make(id),body=new T.Group();body.add(...S.children.slice(q));S.add(body);
  // 모자나 날개로 커진 스킨은 발은 그대로 두고 조금 줄여서 화면에 다 들어오게 한다
  if(id.includes('_')||id=='kart'){const b=new T.Box3().setFromObject(body),k=Math.min(1,2.2/(b.max.y-b.min.y),1.55/Math.max(b.max.x,-b.min.x)),o=new T.Group();o.scale.setScalar(k);o.position.y=b.min.y*(1-k);o.add(body);S.add(o)}
  const w=WAY[id.split('_')[0]],ctx=el.getContext('2d');
  const a={el,scene,mood,on:false,t:0,h:-1,j:0,big:1,joy:0,wait:1+Math.random()*2,ph:Math.random()*6,
    hop(big=1){if(calm.matches){a.t=0;wake();return}if(a.h<0){a.h=0;a.big=big;a.joy=Math.max(a.joy,1.1)}},
    poke(){a.joy=1.5;a.j=.5;a.jv=0;if(calm.matches){a.t=0;wake()}else setTimeout(()=>a.hop(.8),190)},
    set(m){if(a.mood!=m){a.mood=m;a.t=0;wake()}},
    tick(dt){a.t+=dt;a.joy-=dt;const t=a.t+a.ph;let up=0,pre=0,u=0;
      if(a.h>=0){a.h+=dt/.62;const p=a.h;if(p<.2)pre=Math.sin(p/.2*Math.PI);else{u=(p-.2)/.8;up=Math.sin(cl(u,0,1)*Math.PI)*a.big*w.hop}if(p>=1){a.h=-1;a.jv=(a.jv||0)+4.6*a.big}}
      // 착지와 콕 찌르기의 말랑한 떨림
      a.jv=(a.jv||0)+(-230*a.j-9*(a.jv||0))*dt;a.j=cl(a.j+a.jv*dt,-.6,.6);
      if(a.mood=='happy'&&(a.wait-=dt)<0){a.wait=.5+Math.random()*.5;a.hop(.6)}else if(a.mood=='idle'&&(a.wait-=dt)<0){a.wait=2.6+Math.random()*3;a.hop(.45)}
      const m=calm.matches?0:1,sad=a.mood=='sad',br=Math.sin(t*(sad?2.2:5.2))*.02*m,sy=1+br+up*.07-pre*.15-a.j*.22*w.sq*m-(sad?.06:0);
      body.rotation.y=(Math.sin(t*1.7)*.2+(w.spin&&u?u*u*(3-2*u)*6.283:0))*m;body.rotation.z=(Math.sin(t*2.6)*.07*w.wob+Math.sin(t*9)*w.wob*.12*cl(a.joy,0,1)+(w.flap?Math.sin(t*20)*.07*(up>0?1:cl(a.joy,0,.4)):0))*m;body.rotation.x=sad?.16:0;
      look(sad?'sad':a.mood=='happy'||a.joy>0?'happy':'idle',(t%3.4)<.12&&m);
      const W=Math.min(MAX,Math.round(el.clientWidth*Math.min(devicePixelRatio||1,2)));if(!W)return;if(a.draw||el.height!=W){if(el.width!=W||el.height!=W)el.width=el.height=W;
      R.setViewport(0,0,W,W);R.render(scene,cam);ctx.clearRect(0,0,W,W);ctx.drawImage(R.domElement,0,MAX-W,W,W,0,0,W,W);el.classList.add('live')}
      el.style.transform=`translateY(${-up*15}%) scale(${1/Math.sqrt(sy)},${sy})`}};
  all.add(a);seen.set(el,a);io.observe(el);wake();return a}

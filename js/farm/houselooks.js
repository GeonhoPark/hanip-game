// 별사탕으로 사는 우리 집의 겉모습(테마 세트). 값과 이름은 js/candy.js의 GOODS, 그림(art/g_house_*.webp)은 node mock/goods.js. 원래 집과 같은 자리(3칸)에 들어가는 크기다. 앞은 +z
import * as T from '../../vendor/three.module.min.js';
import {add,grp,model} from '../chars.js';
import {merge,ball,rod,cone,bx,rb,hash,pick,turn,big,foliage,stones,pane,door,WHITE,PLANK,GREEN,STONE} from './models.js';
const V2=a=>a.map(p=>new T.Vector2(...p)),lathe=(p,n=32)=>new T.LatheGeometry(V2(p),n),tor=(r,t,a=6.2832,n=30)=>new T.TorusGeometry(r,t,8,n,a),tube=(l,r,n=30)=>new T.TubeGeometry(new T.CatmullRomCurve3(l.map(p=>new T.Vector3(...p))),n,r,8),cap=(r,l)=>new T.CapsuleGeometry(r,l,5,12);
const flat=(pts,d)=>new T.ExtrudeGeometry(new T.Shape(V2(pts)),{depth:d,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2}),star=(r,k=.48,n=5)=>Array.from({length:n*2},(_,i)=>{const a=i*Math.PI/n+Math.PI/2,q=i%2?r*k:r;return[Math.cos(a)*q,Math.sin(a)*q]}),heart=s=>[[0,-.9],[.8,0],[.75,.6],[.35,.75],[0,.4],[-.35,.75],[-.75,.6],[-.8,0]].map(p=>p.map(v=>v*s));
const GOLD='#ffc62e',LIT='#ffe9a0',GLASS='#8fd4f3';
// 둥근 창. 테 색을 고른다
const port=(x,y,z,r,ry,c=GOLD,p)=>{const g=grp(x,y,z,p);g.rotation.y=ry;add(tor(r,r*.24),c,0,0,.02,g);turn(add(rod(r,r,.04,22),'#8fd4f3',0,0,.01,g),Math.PI/2);add(bx(r*.55,r*.12,.01),'#ffffff',-r*.25,r*.35,.036,g).rotation.z=.6;for(let i=0;i<6;i++)add(ball(r*.1,6,5),'#fff6d8',Math.cos(i*1.047)*r,Math.sin(i*1.047)*r,.02+r*.22,g);return g};
const bushes=l=>{for(const[x,z,r]of l){foliage(x,r*.8,z,r,16,GREEN,GREEN[0],.075)}};
const HOUSE={
 // 뒤집힌 배를 지붕으로 얹은 바닷가 집
 sea(){add(rb(2.3,.14,2.1,.05),'#e9cf92',0,.07,0);for(let i=0;i<16;i++)add(ball(.05+hash(i)*.05,7,5),pick(['#ffffff','#ffc9b8','#d8c39a','#ffb3a0'],i),Math.cos(i*2.4)*1.18,.09,Math.sin(i*2.4)*1.08);
  for(let i=0;i<7;i++)add(rb(1.9,.15,1.66,.028),i%2?'#fdfaf0':'#8fd0ea',0,.24+i*.148,0);for(const x of[-1,1])for(const z of[-1,1])add(rod(.075,.085,1.2,10),'#9a5f33',x*.95,.72,z*.83);
  // 배 지붕: 용골이 위로 간다. 뱃머리가 앞
  const n=34,m=22,P=[],I=[];for(let j=0;j<=n;j++){const t=j/n,z=-1.22+t*2.72,e=t>.62?(t-.62)/.38:0,w=1.26*Math.pow(Math.max(0,1-e*e),.8)+.004,h=.98+e*e*.34-Math.max(0,.12-t)*.8;for(let i=0;i<=m;i++){const a=i/m*Math.PI,c=Math.cos(a),s=Math.sin(a);P.push(Math.sign(c)*Math.pow(Math.abs(c),.74)*w,1.24+e*e*.16+Math.pow(s,.82)*h,z)}}
  for(let j=0;j<n;j++)for(let i=0;i<m;i++){const a=j*(m+1)+i,b=a+m+1;I.push(a,a+1,b,a+1,b+1,b)}let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();
  // 널마다 색이 또렷하게 나뉘도록 면마다 칠한다
  g=g.toNonIndexed();g.userData.dye=1;const C=[];for(let j=0;j<n;j++)for(let i=0;i<m;i++){const q=Math.min(i,m-1-i),c=new T.Color(q<2?'#fffaf0':q<4?'#ff5f45':q%2?'#a9622f':'#c07a40');for(let k=0;k<6;k++)C.push(c.r,c.g,c.b)}g.setAttribute('color',new T.Float32BufferAttribute(C,3));add(g,new T.MeshStandardMaterial({color:'#ffffff',side:2}));
  for(const i of[2,4,6,8,14,16,18,20]){const l=[];for(let j=0;j<=n-1;j++){const k=(j*(m+1)+i)*3;l.push([P[k]*1.004,P[k+1]+.004,P[k+2]])}add(tube(l,i==2||i==20?.03:.017,50),i==2||i==20?'#d8402b':'#6e3a1c')}
  add(tube([[0,2.72,1.5],[0,2.2,1.53],[0,1.7,1.53],[0,1.36,1.5]],.075,20),'#6e3a1c');
  // 뒤쪽의 키와 스크루
  add(flat([[0,0],[.34,.05],[.3,.62],[0,.7]],.05),'#ff5f45',.025,2.0,-1.26).rotation.y=Math.PI/2;for(let i=0;i<3;i++){const q=grp(0,2.12,-1.4);q.rotation.z=i*2.094;big(add(ball(.13,12,8),GOLD,0,.13,0,q),.6,1,.22)}add(ball(.06,10,8),GOLD,0,2.12,-1.42);
  // 뒤쪽 막음판과 용골
  {const s=new T.Shape();for(let i=0;i<=m;i++){const a=i/m*Math.PI,c=Math.cos(a),q=Math.sin(a);s[i?'lineTo':'moveTo'](Math.sign(c)*Math.pow(Math.abs(c),.74)*1.25,Math.pow(q,.82)*.87)}add(new T.ExtrudeGeometry(s,{depth:.06,bevelEnabled:false}),'#a8653a',0,1.24,-1.24);port(0,1.58,-1.26,.19,Math.PI)}
  add(tube([[0,2.18,-1.24],[0,2.26,-.4],[0,2.27,.4],[0,2.4,1.0],[0,2.68,1.44],[0,2.86,1.62]],.085,30),'#6e3a1c');add(ball(.12,14,10),GOLD,0,2.92,1.66);
  for(const s of[-1,1])add(tube([[s*1.25,1.27,-1.2],[s*1.28,1.27,-.2],[s*1.24,1.28,.5],[s*.85,1.36,1.1],[0,1.46,1.5]],.045,30),'#fffaf0');
  // 문과 둥근 창, 구명튜브, 닻, 그물과 깃발
  door(0,.52,.85,.44,.8,undefined,['#2f86c9','#3a94d8']);port(-.62,.78,.85,.17,0);port(.62,.78,.85,.17,0);for(const s of[-1,1])for(const z of[-.38,.38])port(s*.965,.78,z,.17,s*Math.PI/2);
  {const q=grp(.98,1.62,.72);q.rotation.set(.1,1.05,0);for(let i=0;i<8;i++)add(tor(.17,.055,.79,8),i%2?'#ffffff':'#ff4d3a',0,0,0,q).rotation.z=i*.785}
  {const q=grp(-.98,.36,1.02);q.rotation.set(-.35,.4,.2);add(cap(.035,.5),'#54708a',0,.1,0,q);const a=add(tor(.2,.035,Math.PI,18),'#54708a',0,-.04,0,q);a.rotation.z=Math.PI;add(cap(.028,.24),'#54708a',0,.28,0,q).rotation.z=1.571;add(tor(.055,.02),'#54708a',0,.41,0,q)}
  add(rod(.025,.03,1.05,8),'#6e3a1c',-.5,2.55,-.55);{const f=add(flat([[0,0],[.52,-.16],[0,-.32]],.02),'#ff6a4d',-.48,3.02,-.56);f.rotation.y=.25}add(ball(.045,8,6),GOLD,-.5,3.1,-.55);
  for(let j=0;j<3;j++){const y=.2+j*.17;turn(add(rod(.13,.13,.16,14),j%2?'#c98a4e':'#b5763d',1.05,y,-.98));add(tor(.132,.012),'#6b4a2e',1.05,y+.05,-.98).rotation.x=1.571}
  add(flat(star(.15,.5),.04),'#ff8a5a',.72,.2,1.12).rotation.x=-1.1;big(add(ball(.12,12,8),'#ffb3c8',-.5,.2,1.14),1.2,.7,1);},
 // 작은 성: 돌벽, 보랏빛 고깔 지붕의 탑 셋
 royal(){add(rb(2.36,.16,2.16,.05),'#b7ad9d',0,.08,0);const W=['#fff3ea','#fbe7dd','#fff8f0'],R=['#8d63d8','#7a50c8','#9d76e4'];
  for(let j=0;j<8;j++)for(let i=0;i<7;i++){const x=(i-3)*.27+(j%2?.06:-.06);for(const s of[-1,1])add(rb(.255,.14,.1,.03),pick(W,i+j*9+s),x,.24+j*.15,s*.72)}for(let j=0;j<8;j++)for(let i=0;i<5;i++)for(const s of[-1,1])add(rb(.1,.14,.27,.03),pick(W,i+j*7+s),s*.92,.24+j*.15,(i-2)*.29);add(bx(1.8,1.2,1.42),'#f3ddd2',0,.76,0);
  add(rb(1.98,.09,1.6,.03),'#e3c7b9',0,1.42,0);for(const s of[-1,1]){for(let i=0;i<5;i++)add(rb(.2,.2,.14,.03),W[i%3],(i-2)*.34,1.54,s*.72);for(let i=0;i<3;i++)add(rb(.14,.2,.2,.03),W[i%3],s*.92,1.54,(i-1)*.36)}
  const tower=(x,z,r,h,k=1)=>{const p=grp(x,0,z);add(rod(r,r*1.08,h,24),W[0],0,h/2+.1,0,p);for(let j=0;j<Math.floor(h/.19);j++)for(let i=0;i<4;i++){const a=i*1.571+j*.9;const q=add(rb(.13,.08,.04,.02),W[1],Math.sin(a)*r*1.02,.25+j*.19,Math.cos(a)*r*1.02,p);q.rotation.y=a}add(rod(r*1.24,r*1.1,.14,24),'#e3c7b9',0,h+.12,0,p);for(let i=0;i<8;i++){const a=i*.785;const q=add(rb(.12,.13,.07,.02),W[i%3],Math.sin(a)*r*1.15,h+.24,Math.cos(a)*r*1.15,p);q.rotation.y=a}
   for(let q=0;q<6;q++){const u=q/6,rr=r*1.32*(1-u)+.02;for(let i=0,c=Math.max(6,Math.round(17*(1-u)*r/.3));i<c;i++){const a=(i+q%2*.5)/c*6.2832;const t=add(rb(rr*6.6/c,.24*k,.04,.015),pick(R,i+q*11),Math.sin(a)*rr*.93,h+.4+u*r*2.9*k,Math.cos(a)*rr*.93,p);t.rotation.set(-.38,a,0,'YXZ')}}add(cone(r*1.22,r*3.1*k,22),'#6a42b4',0,h+.27+r*1.55*k,0,p);const Y=h+.3+r*3.15*k;add(ball(.055,10,8),GOLD,0,Y,0,p);add(rod(.014,.014,.3,6),GOLD,0,Y+.17,0,p);add(flat([[0,0],[.26,-.08],[0,-.16]],.015),'#ff5b8d',.01,Y+.31,0,p);return p};
  for(const s of[-1,1]){const p=tower(s*.95,.72,.29,1.62);pane(0,1.18,.3,p,{w:.17,h:.3});add(tor(.1,.025,Math.PI,14),WHITE,0,1.34,.31,p)}{const p=tower(0,-.45,.42,2.0,.95);for(const a of[0,Math.PI]){const q=grp(0,0,0,p);q.rotation.y=a;pane(0,1.86,.42,q,{w:.2,h:.28})}}{const q=grp(0,0,0);q.rotation.y=Math.PI;pane(-.5,.85,.77,q,{w:.28});pane(.5,.85,.77,q,{w:.28})}for(const a of[1,-1]){const q=grp(0,0,0);q.rotation.y=a*Math.PI/2;pane(.12,.85,.97,q,{w:.28})}
  // 문, 깃발, 붉은 융단
  add(rod(.4,.4,.12,28).rotateX(Math.PI/2),'#e3c7b9',0,.86,.78);add(rb(.8,.76,.12,.02),'#e3c7b9',0,.5,.78);add(rod(.31,.31,.13,28).rotateX(Math.PI/2),'#a8683a',0,.86,.79);for(let i=0;i<5;i++)add(rb(.118,.72,.14,.012),PLANK[i%3],(i-2)*.124,.5,.79);for(const y of[.4,.8])add(bx(.6,.04,.02),'#5b4a40',0,y,.868);add(tor(.05,.014),GOLD,.15,.58,.88);add(flat(heart(.12),.03),'#ff5b8d',0,1.29,.8);
  for(const s of[-1,1]){add(flat([[-.12,.3],[.12,.3],[.12,-.24],[0,-.13],[-.12,-.24]],.015),'#ff5b8d',s*.52,1.02,.785);add(flat(star(.07),.015),GOLD,s*.52,1.1,.81)}
  add(rb(.52,.03,.5,.01),'#e0433f',0,.17,1.05);for(const s of[-1,1]){add(rb(.04,.034,.5,.01),GOLD,s*.25,.172,1.05);add(rod(.13,.1,.16,14),'#fffaf0',s*.5,.22,1.1);foliage(s*.5,.42,1.1,.16,16,GREEN,GREEN[1],.07);for(let i=0;i<5;i++)add(ball(.035,8,6),'#ff7aa8',s*.5+Math.cos(i*1.3)*.13,.42+Math.sin(i*2.1)*.1,1.1+.1+Math.sin(i)*.04)}},
 // 로켓 집: 통통한 로켓과 둥근 방
 space(){add(lathe([[0,0],[1.3,0],[1.34,.05],[1.28,.13],[0,.15]],40),'#b9b6d6',0,0,0);for(let i=0;i<9;i++){const a=i*2.4,r=.95+hash(i)*.25;big(add(tor(.07+hash(i+4)*.05,.022,6.2832,14),'#9d9ac0',Math.cos(a)*r,.13,Math.sin(a)*r),1).rotation.x=1.571}
  const p=grp(-.22,0,-.12);add(lathe([[0,.3],[.42,.3],[.56,.42],[.68,.8],[.72,1.25],[.66,1.75],[.52,2.12],[.5,2.16]],40),'#fbfaff',0,0,0,p);add(lathe([[.54,2.1],[.5,2.2],[.34,2.52],[.15,2.78],[0,2.88]],40),'#ff5a4d',0,0,0,p);add(lathe([[.52,2.08],[.57,2.1],[.55,2.19],[.5,2.19]],40),'#6b57d8',0,0,0,p);add(lathe([[.69,.8],[.725,.82],[.73,.92],[.7,.94]],40),'#6b57d8',0,0,0,p);add(rod(.02,.02,.2,8),GOLD,0,2.95,0,p);add(ball(.075,12,10),GOLD,0,3.07,0,p);
  add(lathe([[0,.12],[.5,.12],[.42,.32],[0,.32]],30),'#5d5a7e',0,0,0,p);for(let i=0;i<4;i++){const g=grp(0,0,0,p);g.rotation.y=.785+i*1.571;const f=add(flat([[0,.95],[.34,.6],[.52,.02],[.36,.02],[.2,.3],[0,.38]],.07),i%2?'#ff5a4d':'#ff6d5c',.6,.12,-.035,g)}
  for(let i=0;i<10;i++){const a=i*.6283+.3;add(ball(.028,8,6),'#c9c6e4',Math.sin(a)*.665,1.72,Math.cos(a)*.665,p)}
  port(0,1.62,.68,.2,0,'#6b57d8',p).rotation.x=-.12;for(const a of[2.2,-1.9])port(Math.sin(a)*.71,1.3,Math.cos(a)*.71,.16,a,GOLD,p);
  // 문과 계단
  {const g=grp(0,0,.66,p);add(cap(.29,.42),'#6b57d8',0,.68,-.02,g).scale.z=.42;add(cap(.23,.42),'#8fd4f3',0,.68,.035,g).scale.z=.4;add(rb(.05,.86,.03,.01),'#6b57d8',0,.68,.125,g);add(ball(.035,8,6),GOLD,.09,.64,.13,g);for(let i=0;i<3;i++)add(rb(.62,.09,.2,.03),i%2?'#8c89b2':'#a6a3c8',0,.36-i*.09,.2+i*.16,g)}
  // 옆의 둥근 방과 접시 안테나
  {const g=grp(.78,.1,.32);add(lathe([[0,0],[.47,0],[.5,.06],[.5,.3],[0,.3]],30),'#e3e0f6',0,0,0,g);add(lathe([[.5,.3],[.47,.46],[.34,.64],[.17,.73],[0,.75]],30),'#8ee0f5',0,0,0,g);for(let i=0;i<6;i++){const a=i*1.047;const l=[];for(let k=0;k<=8;k++){const t=k/8*1.5;l.push([Math.sin(a)*Math.cos(t)*.505,.3+Math.sin(t)*.455,Math.cos(a)*Math.cos(t)*.505])}add(tube(l,.018,14),'#ffffff',0,0,0,g)}add(tor(.5,.035),'#6b57d8',0,.3,0,g).rotation.x=1.571;add(ball(.06,10,8),GOLD,0,.79,0,g)}
  turn(add(rod(.13,.13,.5,14),'#c9c6e4',.38,.4,.14),0,0,1.5);
  {const g=grp(.72,.1,-.68);add(rod(.03,.045,.7,10),'#8c89b2',0,.35,0,g);const d=grp(0,.78,0,g);d.rotation.set(-.75,.7,0,'YXZ');add(lathe([[0,0],[.16,.03],[.28,.12],[.34,.22],[.31,.22],[.25,.13],[0,.03]],26),'#fbfaff',0,0,0,d);add(rod(.012,.012,.3,6),'#8c89b2',0,.17,0,d);add(ball(.045,8,6),'#ff5a4d',0,.33,0,d)}
  for(const[x,z,k]of[[-1.05,.75,1],[1.08,1.0,.8],[-1.02,-.85,.9]]){add(rod(.018,.022,.4*k,6),'#8c89b2',x,.1+.2*k,z);const s=add(flat(star(.13*k),.04),GOLD,x,.12+.5*k,z-.02);s.rotation.y=x*.4}
  for(const[x,z,r]of[[-.7,1.02,.09],[.35,1.14,.07],[.2,-1.08,.12]])add(new T.IcosahedronGeometry(r,1),'#8f8bb5',x,.14+r*.5,z)},
 // 케이크 집: 두 층짜리 생일 케이크
 party(){add(lathe([[0,0],[1.28,0],[1.36,.05],[1.3,.1],[1.2,.1],[0,.1]],48),'#ffffff',0,0,0);for(let i=0;i<30;i++){const a=i*.2094;big(add(ball(.07,8,6),'#ffd3e2',Math.sin(a)*1.29,.09,Math.cos(a)*1.29),1,.55,1)}
  add(lathe([[0,.1],[1.04,.1],[1.08,.16],[1.08,.55],[1.08,1.02],[1,1.1],[0,1.1]],48),'#ffe0a0',0,0,0);add(lathe([[1.08,.55],[1.105,.57],[1.105,.69],[1.08,.71]],48),'#fffaf0',0,0,0);for(let i=0;i<26;i++){const a=i*.2417;if(Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<.3)continue;add(ball(.045,8,6),'#ff4d62',Math.sin(a)*1.1,.63,Math.cos(a)*1.1)}
  const drip=(R,y,n,c,l)=>{add(lathe([[0,y+.13],[R*.9,y+.13],[R+.03,y+.07],[R+.055,y-.02],[R+.02,y-.08],[R-.02,y-.08]],48),c,0,0,0);for(let i=0;i<n;i++){const a=(i+.5)/n*6.2832,k=l*(.35+hash(i+n)*.9);add(cap(.066,k),c,Math.sin(a)*(R+.012),y-.05-k/2,Math.cos(a)*(R+.012))}};
  drip(1.08,1.06,22,'#ff9cc0',.24);add(lathe([[0,1.16],[.68,1.16],[.72,1.22],[.72,1.86],[.66,1.92],[0,1.92]],44),'#fff3e0',0,0,0);drip(.72,1.88,16,'#7a4024',.22);
  // 크림과 딸기
  const berry=(x,y,z,s=1)=>{const g=grp(x,y,z);g.scale.setScalar(s);const b=add(lathe([[0,0],[.05,.03],[.12,.14],[.125,.21],[.07,.25],[0,.25]],16),'#f2314a',0,0,0,g);b.position.y=.26;b.rotation.x=Math.PI;for(let i=0;i<6;i++)add(ball(.012,5,4),'#ffe08a',Math.cos(i*1.05)*.115,.09+i%2*.06,Math.sin(i*1.05)*.115,g)},puff=(x,y,z,s=1,c='#fffaf0')=>{for(let i=0;i<4;i++)big(add(ball((.12-i*.026)*s,10,8),c,x+Math.cos(i*2)*.01,y+i*.065*s,z),1,.7,1)};
  for(let i=0;i<16;i++){const a=(i+.5)*.3927,x=Math.sin(a)*.92,z=Math.cos(a)*.92;puff(x,1.24,z);if(i%2)berry(x,1.42,z,.85)}for(let i=0;i<10;i++){const a=i*.6283;puff(Math.sin(a)*.57,2.04,Math.cos(a)*.57,.8,'#ffd3e2')}
  // 초
  for(const[x,z,h,c]of[[0,0,.62,'#ff6fa5'],[-.27,.12,.46,'#59c8ff'],[.27,.1,.46,'#8de36c'],[.02,-.28,.46,'#ffcf33']]){add(rod(.062,.062,h,14),'#fffaf0',x,2+h/2,z);for(let i=0;i<4;i++)turn(add(tor(.063,.016,6.2832,16),c,x,2.08+i*h/4.4,z),1.571+.3);add(rod(.008,.008,.07,5),'#4a3a30',x,2.03+h,z);const f=add(lathe([[0,-.06],[.06,.0],[.045,.08],[0,.2]],14),'#ffab2e',x,2.12+h,z);add(lathe([[0,-.02],[.032,.01],[0,.11]],10),'#fff0a8',x,2.11+h,z+.03)}
  // 과자 문, 과자 창, 사탕 기둥
  {const g=grp(0,0,1.03);add(rb(.66,.86,.14,.06),'#fffaf0',0,.5,0,g);add(rb(.52,.76,.16,.04),'#d98d42',0,.48,.02,g);for(const x of[-.17,0,.17])for(let j=0;j<4;j++)add(rb(.13,.14,.03,.02),'#c07531',x,.2+j*.18,.1,g);add(ball(.04,8,6),'#ff4d62',.2,.46,.13,g);add(flat(heart(.13),.03),'#ff4d62',0,1.0,.08,g);for(const s of[-1,1]){add(rod(.05,.05,.9,12),'#fffaf0',s*.4,.52,.1,g);for(let i=0;i<5;i++)turn(add(tor(.052,.018,6.2832,14),'#ff4d62',s*.4,.16+i*.18,.1,g),1.9,0,0);add(ball(.08,12,9),'#ff4d62',s*.4,1.0,.1,g)}add(rb(.6,.06,.34,.02),'#ffd9a0',0,.12,.26,g)}
  for(const a of[1.05,-1.05,2.2,-2.2,Math.PI]){const g=grp(Math.sin(a)*1.07,.6,Math.cos(a)*1.07);g.rotation.y=a;turn(add(rod(.21,.21,.07,26),'#e0a050',0,0,.02,g),1.571);turn(add(rod(.155,.155,.09,24),'#8fd4f3',0,0,.025,g),1.571);add(bx(.32,.028,.05),'#e0a050',0,0,.055,g);add(bx(.028,.32,.05),'#e0a050',0,0,.055,g)}
  for(const a of[0,2.1,-2.1]){const g=grp(Math.sin(a)*.71,1.52,Math.cos(a)*.71);g.rotation.y=a;add(rb(.26,.3,.06,.03),'#fffaf0',0,0,.02,g);add(bx(.19,.23,.07),'#8fd4f3',0,0,.025,g);add(bx(.025,.23,.08),'#fffaf0',0,0,.03,g)}
  for(let i=0;i<40;i++){const a=i*2.4,q=add(cap(.014,.05),['#59c8ff','#ffe04a','#8de36c','#ffffff'][i%4],Math.sin(a)*1.14,1.02+(i*.37%1)*.07,Math.cos(a)*1.14);q.rotation.set(i,a,i*2)}
  // 풍선
  for(const[x,z,h,c]of[[-1.12,.62,1.75,'#ff6fa5'],[-1.2,.45,1.35,'#59c8ff'],[-.98,.78,1.42,'#ffcf33']]){add(tube([[-1.1,.12,.62],[x-.03,h*.6,z],[x,h-.2,z]],.008,16),'#ffffff');big(add(ball(.2,18,14),c,x,h,z),1,1.18,1);add(cone(.035,.05,8),c,x,h-.25,z)}
  add(rb(.24,.2,.24,.03),'#8d63d8',1.0,.2,.82);add(rb(.05,.21,.25,.01),GOLD,1.0,.2,.82);for(const s of[-1,1])turn(add(tor(.05,.018),GOLD,1.0+s*.05,.33,.82),0,.4*s,.5*s)}};
export{lathe,tor,tube,cap,flat,star,heart};
export const HOMES=Object.keys(HOUSE);const kept={};
// solid: 집, lit: 밤에 불이 켜지는 창. 한 번 만든 모양은 또 쓴다
export function homeShape(id){return kept[id]??=(()=>{const[g]=model(HOUSE[id],true),solid=merge(g,true);g.traverse(o=>{if(o.isMesh)o.visible=[GLASS,LIT].includes('#'+o.material.color.getHexString())&&!o.geometry.userData.dye});
  const lit=merge(g,false,false),p=lit.attributes.position,n=lit.attributes.normal;for(let i=0;i<p.count;i++)p.setXYZ(i,p.getX(i)+n.getX(i)*.012,p.getY(i)+n.getY(i)*.012,p.getZ(i)+n.getZ(i)*.012);return{solid,lit}})()}
export function homeMesh(id){const m=new T.Mesh(homeShape(id).solid.clone(),new T.MeshPhysicalMaterial({vertexColors:true,roughness:.55,clearcoat:.25,side:2}));m.castShadow=m.receiveShadow=true;return m}

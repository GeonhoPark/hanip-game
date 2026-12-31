// 새 스킨 시안(테마 세트). 아직 게임에는 나오지 않는다. 정해지면 js/dress.js와 js/skins.js로 옮긴다. 그림: node mock/newshot.js → tests/out/newskins.png
import * as T from '../../vendor/three.module.min.js';
const cone=(r,h)=>new T.ConeGeometry(r,h,32),tor=(r,t,a=6.2832)=>new T.TorusGeometry(r,t,14,56,a),cap=(r,l)=>new T.CapsuleGeometry(r,l,6,14),V=a=>a.map(p=>new T.Vector2(...p)),lathe=a=>new T.LatheGeometry(V(a),56),oct=r=>new T.OctahedronGeometry(r);
const ext=(s,d,b=.04)=>new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:4,curveSegments:16});
const star=(r,d,k=.48)=>{const s=new T.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,q=i%2?r*k:r;s[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}s.closePath();return ext(s,d,.03)};
const tube=(l,r,n=40)=>new T.TubeGeometry(new T.CatmullRomCurve3(l.map(p=>new T.Vector3(...p))),n,r,12);
const dye=(g,map)=>(g.userData.dye=map,g).traverse(o=>{if(o.isMesh&&o.material.isMeshStandardMaterial){const k='#'+o.material.color.getHexString();if(map[k])o.material.color.set(map[k])}});
const gold=m=>m('#ffc62e',{roughness:.22,metalness:.25}),shine=(m,c,n)=>m(c,{emissive:c,emissiveIntensity:n}),WHITE='#fffdf6';
// 세트: [이름, 있던 스킨, 새 스킨]
export const SETS=[['바다',['kimbap_cap','shrimp_sun'],['bento_pirate','sushi_mermaid']],['왕궁',['tofu_king'],['chef_knight','fridge_princess']],['우주',['tofu_space'],['fruit_alien','pang_robot']],['생일 파티',['pancake_day'],['mandu_magic','tok_party']]];
export const NAMES={bento_pirate:'해적 문어 소시지',sushi_mermaid:'인어 초밥',chef_knight:'기사 셰프 두부',fridge_princess:'공주 푸딩',fruit_alien:'외계인 완두콩',pang_robot:'로봇 도시락',mandu_magic:'마술사 만두',tok_party:'고깔 주먹밥'};
export const DRAFT={
  bento_pirate(g,{add,grp,sph,cyl,rbox,mat}){dye(g,{'#ffd23f':'#2b2a3c','#ff6f8f':'#fff7ea'});const k=mat('#2b2a3c',{roughness:.7}),au=gold(mat),w=mat('#fff7ea',{roughness:.5});
    // 챙을 접어 올린 해적 모자. 해골 대신 웃는 만두와 엇갈린 젓가락
    const h=grp(-.02,.86,.05,g);h.rotation.set(-.1,0,.05);add(sph(.78),k,0,.08,0,h).scale.set(1,.72,.82);const s=new T.Shape();s.moveTo(-1.22,.12);s.bezierCurveTo(-.95,-.16,.95,-.16,1.22,.12);s.bezierCurveTo(.8,.3,.62,.92,0,.94);s.bezierCurveTo(-.62,.92,-.8,.3,-1.22,.12);const f=add(ext(s,.08,.05),k,0,-.02,.62,h);f.rotation.x=-.16;const e=add(tube([[-1.22,.12,0],[-.86,.38,0],[-.5,.78,0],[0,.95,0],[.5,.78,0],[.86,.38,0],[1.22,.12,0]],.055),au,0,-.02,.77,h);e.rotation.x=-.16;
    const b=grp(0,.4,.76,h);b.rotation.x=-.16;for(const q of[-1,1]){const c=add(cap(.035,.62),w,0,-.02,0,b);c.rotation.z=q*1.05}add(sph(.2),w,0,.04,.03,b).scale.set(1.08,.95,.5);add(sph(.07),w,0,.23,.03,b).scale.z=.6;for(const q of[-1,1])add(sph(.035),k,q*.075,.05,.125,b);
    // 안대와 귀걸이
    const p=add(sph(.215),k,.32,.1,.9,g);p.scale.set(1,1,.3);const t=add(tor(.925,.03),k,0,.22,.02,g);t.rotation.set(1.42,.36,0);add(tor(.13,.035),au,-.93,-.12,.2,g).rotation.y=1.1},
  sushi_mermaid(g,{add,grp,sph,mat}){dye(g,{'#ff8848':'#2fc4c0','#ffd9c2':'#2fc4c0','#1d3527':'#8a6cf0'});const a=mat('#2fc4c0',{roughness:.22}),l=mat('#8ff5e6',{roughness:.25}),p=mat('#fff6fb',{roughness:.12}),c=mat('#ff8fb0',{roughness:.35});
    // 꼬리지느러미
    const t=grp(1.12,.42,-.12,g);t.rotation.z=-.5;const b=add(tube([[0,-.12,0],[.22,.12,0],[.34,.4,0],[.34,.66,0]],.2),a,0,0,0,t);b.scale.z=.8;const s=new T.Shape();s.moveTo(0,0);s.bezierCurveTo(.2,.1,.62,.3,.66,.82);s.bezierCurveTo(.4,.62,.16,.6,0,.44);s.bezierCurveTo(-.16,.6,-.4,.62,-.66,.82);s.bezierCurveTo(-.62,.3,-.2,.1,0,0);const f=add(ext(s,.05,.05),l,.34,.62,-.04,t);f.rotation.z=-.05;for(const q of[-.34,-.17,.17,.34]){const r=add(cap(.018,.34),a,.34+q*.75,1.02,.06,t);r.rotation.z=-q*2}
    // 비늘
    for(let r=0;r<3;r++)for(let i=0;i<3;i++)for(const q of[-1,1]){const x=.42+i*.24+(r%2)*.1,z=.62-r*.26,u=x/1.25,y=.48+.375-.52*Math.pow(u,2.6)-.2*Math.pow(z/.8,3);if(x>1)continue;const m=add(sph(.115),l,q*x,y,z,g);m.scale.set(1,.3,1);m.rotation.set(z*.7,0,-q*Math.pow(u,1.6)*.95)}
    // 조개 머리핀과 불가사리, 진주 목걸이
    const h=grp(-.36,1.05,.62,g);h.rotation.set(-.35,-.1,.2);for(let i=0;i<7;i++){const q=(i-3)*.32,m=add(cap(.075,.3),c,Math.sin(q)*.22,Math.cos(q)*.22,0,h);m.rotation.z=-q}add(sph(.1),p,0,.02,.1,h);const z=add(star(.24,.06,.52),mat('#ffb23c',{roughness:.6}),.42,1.02,.7,g);z.rotation.set(-.4,0,.25);for(let i=0;i<13;i++){const q=(i-6)/6;add(sph(.075),p,q*.92,-.58-.13*(1-q*q),.7-.05*q*q,g)}},
  chef_knight(g,{add,grp,rbox,sph,cyl,mat}){for(const o of[...g.children])if(o.name!='face'&&(o.position.y>.65||Math.abs(o.position.y+.45)<.1&&o.position.y>-.6&&Math.abs(o.position.x)<.31))o.visible=false;
    const s=mat('#cdd8e6',{roughness:.24,metalness:.22}),d=mat('#93a3b8',{roughness:.3,metalness:.22}),au=gold(mat),r=mat('#e2382f',{roughness:.75}),b=mat('#2f62d9',{roughness:.6}),k='#2b3040';
    // 투구: 얼굴 가리개를 이마 위로 올렸다
    const h=grp(0,.5,0,g);add(rbox(1.76,.5,1.66,.22),s,0,.12,0,h);add(sph(.9),s,0,.3,-.02,h).scale.set(.96,.74,.9);add(rbox(1.8,.1,1.7,.045),au,0,-.1,0,h);add(cap(.05,1),au,0,.94,-.05,h).rotation.x=1.571;const v=grp(0,.44,.6,h);v.rotation.x=-.62;add(rbox(1.36,.46,.4,.16),d,0,0,.1,v);for(let i=0;i<3;i++)add(rbox(.9-i*.14,.045,.04,.015),k,0,.12-i*.12,.3,v);for(const q of[-1,1]){const m=add(cyl(.13,.13,.1),au,q*.9,.18,.12,h);m.rotation.z=1.571}
    for(const q of[-1,1])add(rbox(.2,.62,1.3,.09),s,q*.8,-.3,-.12,h);
    // 칼: 셰프의 식칼을 내려놓고 검을 들었다
    for(const o of g.children)if(o.isGroup&&o.name!='face'&&Math.abs(o.position.x-1)<.01)o.visible=false;const z=grp(1.06,-.3,.72,g);z.rotation.set(.1,-.2,-.28);const B=new T.Shape();B.moveTo(-.12,0);B.lineTo(-.12,1);B.lineTo(0,1.22);B.lineTo(.12,1);B.lineTo(.12,0);B.closePath();add(ext(B,.03,.03),s,0,.12,0,z);add(rbox(.035,.9,.12,.01),d,0,.6,.015,z);add(rbox(.56,.12,.16,.05),au,0,.1,.015,z);add(cap(.06,.2),mat('#7a4326'),0,-.08,.015,z);add(sph(.1),au,0,-.26,.015,z);
    // 붉은 깃털
    for(let i=0;i<30;i++){const t=i/29;add(sph(.2+Math.sin(t*3.1)*.12-t*.05),r,.02+t*t*.75,1.0+Math.sin(t*2.5)*.55,.12-t*.35,h).scale.set(1,1,.8)}
    // 갑옷과 두부 방패
    add(rbox(1.7,.44,1.6,.16),s,0,-.5,0,g);add(rbox(1.74,.09,1.64,.04),au,0,-.3,0,g);const e=add(star(.13,.04),au,0,-.52,.82,g);e.rotation.x=0;
    const q=grp(-.98,-.22,.62,g);q.rotation.y=-.5;const p=new T.Shape();p.moveTo(-.4,.42);p.quadraticCurveTo(0,.54,.4,.42);p.quadraticCurveTo(.46,-.16,0,-.52);p.quadraticCurveTo(-.46,-.16,-.4,.42);const x=add(ext(p,.07,.05),au,0,0,0,q);const y=add(ext(p,.07,.03),b,0,0,.05,q);y.scale.setScalar(.84);add(rbox(.32,.28,.1,.05),WHITE,0,.05,.17,q);for(const n of[-1,1])add(sph(.025),k,n*.07,.07,.23,q)},
  fridge_princess(g,{add,grp,sph,cyl,rbox,mat}){dye(g,{'#ffe07a':'#ffd3e2','#a3500f':'#ef5f92'});const au=gold(mat),p=mat('#b79cf5',{roughness:.55}),w=mat('#fffaf4',{roughness:.6}),j=mat('#46b4ff',{roughness:.08}),pearl=mat('#fff6fb',{roughness:.12});
    // 왕관: 체리가 가운데 보석이 된다
    const c=grp(0,.92,.02,g);c.rotation.x=.04;add(tor(.56,.06),au,0,0,0,c).rotation.x=1.571;for(let i=0;i<9;i++){const a=i*.6981,k=i%3==0,x=Math.sin(a)*.56,z=Math.cos(a)*.56,m=add(cone(.1,k?.42:.28),au,x,k?.2:.13,z,c);add(sph(k?.075:.05),k?j:pearl,x,k?.44:.3,z,c)}add(oct(.15),j,0,.02,.63,c).scale.z=.5;
    // 풍성한 드레스와 레이스
    add(lathe([[.9,-1.1],[1.34,-1.18],[1.4,-1.14],[1.32,-.9],[1.2,-.66],[1.1,-.52],[1.02,-.5]]),p,0,.02,0,g);for(let i=0;i<22;i++){const a=i*.2856;add(sph(.15),w,Math.sin(a)*1.37,-1.13,Math.cos(a)*1.37,g).scale.y=.75}for(let i=0;i<11;i++){const a=i*.5712+.28;add(sph(.055),pearl,Math.sin(a)*1.29,-.82,Math.cos(a)*1.29,g)}add(tor(1.03,.055),w,0,-.52,0,g).rotation.x=1.571;
    const b=grp(0,-.68,1.22,g);for(const q of[-1,1]){const m=add(sph(.2),mat('#ff6f9f',{roughness:.45}),q*.2,0,0,b);m.scale.set(1.1,.75,.5);m.rotation.z=q*.3}add(sph(.09),au,0,0,.07,b);for(const q of[-1,1])add(sph(.085),pearl,q*.9,-.28,.35,g)},
  fruit_alien(g,{add,grp,sph,cyl,mat}){dye(g,{'#93d944':'#8df0c4','#4fa636':'#7650e6','#c4ea7c':'#c9b2ff'});if(g.children[3]?.geometry?.type=='TubeGeometry')g.children[3].visible=false;const m=mat('#dfe7f5',{roughness:.22,metalness:.2}),v=mat('#7650e6',{roughness:.3}),y=shine(mat,'#ffe45c',.6),pk=shine(mat,'#ff7fd0',.5),bl=shine(mat,'#5fe0ff',.5);
    // 비행접시를 타고 있다
    const u=grp(0,-.74,0,g);u.rotation.z=-.05;add(lathe([[0,-.34],[.62,-.32],[1.2,-.16],[1.68,.04],[1.7,.1],[1.62,.15],[1.1,.24],[.9,.3],[0,.3]]),m,0,0,0,u);add(tor(1.67,.07),v,0,.09,0,u).rotation.x=1.571;add(tor(1.02,.07),v,0,.27,0,u).rotation.x=1.571;for(let i=0;i<12;i++){const a=i*.5236+.26;add(sph(.105),[y,pk,bl][i%3],Math.sin(a)*1.38,.18,Math.cos(a)*1.38,u).scale.y=.7}
    // 더듬이와 이마의 별
    for(const q of[-1,1]){add(tube([[q*.24,1.08,0],[q*.34,1.34,.04],[q*.56,1.52,.06],[q*.62,1.72,.06]],.05),v,0,0,0,g);add(sph(.17),q<0?pk:y,q*.63,1.8,.06,g)}const s=add(star(.17,.04),y,0,.72,.84,g);s.rotation.x=-.65;for(const[x,h,z,r]of[[-.78,-.36,.62,.08],[.82,-.3,.58,.1],[.7,-.5,.62,.06]])add(sph(r),'#5fd6a4',x,h,z,g).scale.z=.4},
  pang_robot(g,{add,grp,rbox,sph,cyl,mat}){dye(g,{'#e2432c':'#a9bdd2','#ffcf4a':'#ff8a35','#5a2a18':'#33415a'});const s=mat('#d8e2ee',{roughness:.24,metalness:.2}),d=mat('#4a5a74',{roughness:.4}),o=mat('#ff8a35',{roughness:.3}),y=shine(mat,'#ffe45c',.7),bl=shine(mat,'#48d8ff',.5);
    // 얼굴 화면
    add(rbox(1.62,.9,.1,.05),d,0,-.08,.7,g);add(rbox(1.48,.76,.1,.05),mat('#dcfff4',{roughness:.15}),0,-.08,.711,g);
    // 집게 팔
    for(const q of[-1,1]){const j=add(cyl(.24,.24,.16),o,q*1.08,-.02,.05,g);j.rotation.z=1.571;const a=grp(q*1.3,-.04,.1,g);a.rotation.z=q>0?-.45:-.3;for(let i=0;i<3;i++)add(sph(.135),i%2?d:s,0,(q>0?1:-1)*(.08+i*.17),0,a);const c=add(tor(.2,.075,4.4),o,0,(q>0?1:-1)*.68,0,a);c.rotation.z=(q>0?1.571:-1.571)+.95}
    // 바퀴와 단추
    for(const q of[-1,1])for(const z of[-.42,.42]){const w=grp(q*.72,-.84,z,g);w.rotation.z=1.571;add(cyl(.32,.32,.34),d,0,0,0,w);for(const e of[-1,1])add(tor(.27,.06),d,0,e*.17,0,w).rotation.x=1.571;for(let i=0;i<12;i++){const a=i*.5236;add(rbox(.07,.36,.07,.02),mat('#33415a'),Math.sin(a)*.32,0,Math.cos(a)*.32,w).rotation.y=a}add(cyl(.15,.15,.42),o,0,0,0,w)}for(const[i,c]of[[0,'#ff5a6a'],[1,'#ffd23f'],[2,'#4fd07a']])add(sph(.06),shine(mat,c,.35),-.18+i*.18,-.63,.75,g).scale.z=.5;
    // 안테나
    add(cyl(.12,.15,.12),d,0,.62,-.5,g);add(cap(.035,.6),s,0,1,-.5,g);add(sph(.15),y,0,1.42,-.5,g);for(const r of[.26,.36]){const w=add(tor(r,.022,1.5),bl,0,1.42,-.5,g);w.rotation.z=-.75;const z=add(tor(r,.022,1.5),bl,0,1.42,-.5,g);z.rotation.z=2.39}},
  mandu_magic(g,{add,grp,sph,cyl,rbox,mat}){const k=mat('#2d2446',{roughness:.5}),p=mat('#8d4df0',{roughness:.6}),r=mat('#e2304a',{roughness:.5}),au=gold(mat),w=mat('#fffaf4',{roughness:.7}),pk=mat('#ff9dbf',{roughness:.6});
    // 마술 모자와 그 위로 고개를 내민 토끼 귀
    const h=grp(.14,.92,.02,g);h.rotation.set(-.06,0,-.16);add(lathe([[0,-.02],[.98,-.02],[1.04,.03],[1,.07],[.6,.09],[0,.09]]),k,0,0,0,h);add(lathe([[0,.05],[.6,.05],[.58,.4],[.7,.92],[.66,.97],[.58,.94],[.5,.8],[0,.8]]),k,0,0,0,h);add(lathe([[.6,.1],[.63,.1],[.615,.3],[.59,.3]]),p,0,0,0,h);add(star(.13,.04),au,0,.2,.62,h);add(sph(.44),w,0,.9,0,h).scale.y=.7;for(const q of[-1,1]){const e=grp(q*.19,1.1,0,h);e.rotation.z=q<0?.12:-.3;add(cap(.12,.42),w,0,.3,0,e).scale.z=.7;add(cap(.06,.32),pk,0,.3,.06,e).scale.z=.6}
    for(const q of[-1,1])add(sph(.05),k,q*.14,1.0,.37,h);add(sph(.04),pk,0,.93,.43,h);
    // 망토, 나비넥타이, 지팡이
    const c=add(cyl(.86,1.42,1.45),p,0,-.18,-.5,g);c.scale.z=.5;const i=add(cyl(.9,1.32,1.42),r,0,-.17,-.4,g);i.scale.z=.42;for(const q of[-1,1]){const m=add(cone(.21,.36),r,q*.2,-.62,.98,g);m.rotation.z=q*1.571;m.scale.z=.55}add(sph(.1),au,0,-.62,1.03,g);
    const a=grp(1.18,-.05,.62,g);a.rotation.z=-.35;add(cap(.045,.8),k,0,0,0,a);add(cyl(.055,.055,.16),w,0,.42,0,a);add(star(.2,.06),shine(mat,'#ffe45c',.5),0,.68,-.03,a);for(const[x,y,q]of[[.34,.75,.09],[-.3,.95,.07],[.12,1.08,.06]])add(oct(q),shine(mat,'#fff6c8',.8),x,y,0,a)},
  tok_party(g,{add,grp,sph,cyl,rbox,mat}){dye(g,{[WHITE]:'#fff1b8'});const C=['#ff5f7e','#35b8f2','#ffcb2e','#62cc62','#a77bff'],w=mat('#fffaf4',{roughness:.7});
    // 고깔모자: 줄무늬를 층층이 쌓았다
    const h=grp(.1,.86,.02,g);h.rotation.set(-.08,0,-.14);const n=6,H=1.25,R=.64;for(let i=0;i<n;i++){const a=R*(1-i/n),b=R*(1-(i+1)/n);add(cyl(Math.max(.02,b),a,H/n),mat(i%2?'#fff4d6':'#ff5f7e',{roughness:.45}),0,(i+.5)*H/n,0,h)}for(let i=0;i<8;i++){const a=i*.785;add(sph(.13),mat(C[i%5],{roughness:.7}),Math.sin(a)*.28*.72,H+.1+Math.cos(a)*.1,Math.cos(a)*.2,h)}add(sph(.2),mat('#ffcb2e',{roughness:.8}),0,H+.1,0,h);for(let i=0;i<14;i++){const a=i*.4488;add(sph(.12),w,Math.sin(a)*.66,.02,Math.cos(a)*.66,h)}
    // 가랜드
    for(let i=0;i<9;i++){const a=(i-4)*.36,s=new T.Shape();s.moveTo(-.16,0);s.lineTo(.16,0);s.lineTo(0,-.32);s.closePath();const y=-.4-.1*Math.cos(a*1.1),q=grp(Math.sin(a)*1.13,y,Math.cos(a)*1.05,g);q.rotation.y=a;add(ext(s,.02,.02),mat(C[i%5],{roughness:.6}),0,0,0,q)}const l=[];for(let i=0;i<=16;i++){const a=(i-8)*.19;l.push([Math.sin(a)*1.13,-.38-.1*Math.cos(a*1.1),Math.cos(a)*1.07])}add(tube(l,.03,60),w,0,0,0,g);
    // 입에 문 피리와 색종이
    const b=grp(.03,-.12,1.02,g);b.rotation.set(.3,.62,0);b.scale.setScalar(.85);const m=add(cyl(.06,.045,.24),mat('#35b8f2'),0,0,.14,b);m.rotation.x=1.571;const sp=[];for(let i=0;i<=30;i++){const t=i/30,a=t*9.5,r=.2*(1-t*.75);sp.push([0,-.2+Math.cos(a)*r,.3+t*.02+Math.sin(a)*r])}add(tube(sp,.055,90),mat('#ff5f7e',{roughness:.5}),0,0,0,b);
    for(const[x,y,z,c]of[[-.72,.5,.66,0],[.76,.42,.66,1],[-.5,.72,.62,2],[.62,-.05,.86,3],[-.82,.05,.66,4],[.88,.1,.5,2]]){const q=add(rbox(.13,.13,.04,.015),mat(C[c],{roughness:.5}),x,y,z,g);q.rotation.z=x*3;q.lookAt(new T.Vector3(x*3,y*3,z*3))}}};

// 한입 비행대의 적: 심술 난 주방 도구들과 세 대장. 모두 앞(+z)을 본다. 모습만 만든다
import {T} from '../../js/kit.js';
import {bake} from '../../js/bake.js';
export function createFoes(G,K){
  const{glow,cyl,sph,rbox}=G,{wet,lathe}=K,add=(g,m,x=0,y=0,z=0,p)=>{const o=G.add(g,m,x,y,z,p);o.receiveShadow=false;return o},tor=(r,t,n=40)=>new T.TorusGeometry(r,t,10,n),cap=(r,l)=>new T.CapsuleGeometry(r,l,8,18);
  const st=K.steel(.2),dk=wet('#3a2b45',.35),red=wet('#e23a2c',.22),org=wet('#ff8b2e',.24),gold=wet('#ffc93a',.24),ink=glow('#2b1020'),eyeM=glow('#fffbe8'),bad=glow('#ff3b24'),blue=wet('#3e86d8',.22),mint=wet('#52bfa8',.24),cream=wet('#fff3dc',.3),wood=K.M.wood('#b87439',.4);
  // 심술 난 얼굴: 치켜뜬 눈과 눈썹, 이를 앙다문 입
  function mad(p,x,y,z,k=1,big=false){const g=G.group(x,y,z,p);g.scale.setScalar(k);for(const s of[-1,1]){const e=add(sph(.17,20),eyeM,s*.27,0,0,g);e.scale.set(1,1.05,.5);const b=add(sph(.085,14),ink,s*.235,-.02,.075,g);b.scale.z=.5;add(sph(.03,8),eyeM,s*.235+.03,.02,.125,g);const w=add(cap(.055,.26),ink,s*.28,.2,.06,g);w.rotation.z=Math.PI/2+s*.5}
    if(big){const m=add(rbox(.62,.22,.08,.09),ink,0,-.36,.02,g);for(let i=0;i<4;i++)add(rbox(.12,.09,.06,.02),eyeM,(i-1.5)*.14,-.31,.06,g)}else{const m=add(cap(.035,.2),ink,0,-.26,.04,g);m.rotation.z=Math.PI/2}return g}
  const face=(o,rx=Math.PI/2)=>{o.rotation.x=rx;return o};
  const MAKE={
    // 냄비 뚜껑 비행접시
    lid(g){add(lathe([[0,.42],[.2,.41],[.45,.33],[.64,.17],[.72,0],[.72,-.05],[0,-.06]],48),red,0,0,-.05,g).rotation.x=Math.PI/2;const r=add(tor(.72,.06),st,0,0,-.05,g);add(cyl(.13,.1,.2,22),dk,0,.4,.3,g).rotation.x=.9;add(sph(.17),gold,0,.5,.4,g);mad(g,0,.02,.36,.86);for(const s of[-1,1]){const h=add(tor(.15,.05,18),dk,s*.76,0,-.05,g);h.scale.y=1.2}},
    // 내리꽂는 포크 로켓: 날이 아래로
    fork(g){for(let i=0;i<4;i++){const t=add(cap(.05,.46),st,(i-1.5)*.17,-.62,0,g);add(new T.ConeGeometry(.05,.16,10),st,(i-1.5)*.17,-.95,0,g).rotation.x=Math.PI}add(rbox(.66,.36,.16,.08),st,0,-.24,0,g);add(cap(.11,.46),st,0,.2,0,g);add(cap(.17,.5),blue,0,.72,0,g);add(tor(.15,.04,18),gold,0,.44,0,g).rotation.x=Math.PI/2;for(const s of[-1,1]){const f=add(rbox(.3,.34,.06,.03),org,s*.24,.92,0,g);f.rotation.z=s*.5}mad(g,0,-.2,.1,.62)},
    // 거품기 헬리콥터. 살이 돈다
    whisk(g,spin){for(let i=0;i<5;i++){const c=new T.CatmullRomCurve3([[0,-.02,0],[.34,-.3,0],[.4,-.66,0],[0,-1,0],[-.4,-.66,0],[-.34,-.3,0]].map(v=>new T.Vector3(...v)),true),m=add(new T.TubeGeometry(c,36,.026,6,true),st,0,0,0,spin);m.rotation.y=i*Math.PI/5}add(sph(.42,30),mint,0,.24,.05,g).scale.set(1,.92,.9);add(cap(.12,.5),wood,0,.86,0,g);add(tor(.13,.045,18),gold,0,.62,0,g).rotation.x=Math.PI/2;for(const s of[-1,1]){const f=add(rbox(.46,.2,.07,.03),org,s*.52,.34,-.05,g);f.rotation.z=s*.35}mad(g,0,.22,.4,.86)},
    // 후추 갈이: 빙글 돌며 사방으로 뿌린다
    mill(g){add(lathe([[0,-.8],[.42,-.8],[.5,-.7],[.44,-.42],[.3,-.1],[.36,.16],[.46,.3],[0,.3]],44),wood,0,0,0,g);add(tor(.43,.05),gold,0,.3,0,g).rotation.x=Math.PI/2;add(sph(.45,32),wood,0,.5,0,g).scale.y=.72;add(sph(.13),gold,0,.9,0,g);add(cyl(.05,.05,.62,12),st,.3,.98,0,g).rotation.z=Math.PI/2;add(sph(.12),red,.62,.98,0,g);for(const s of[-1,1]){const f=add(rbox(.5,.24,.08,.03),org,s*.62,-.3,-.05,g);f.rotation.z=-s*.4}mad(g,0,-.2,.38,.8,true)},
    // 주전자 폭격기
    kettle(g){add(sph(.98,44),blue,0,-.1,0,g).scale.set(1.06,.86,.8);add(tor(.98,.05),gold,0,-.3,0,g).scale.set(1.04,.55,1);add(lathe([[0,.3],[.3,.27],[.5,.12],[.54,0],[0,0]],36),st,0,.66,0,g);add(sph(.16),red,0,1.04,0,g);const h=add(new T.TorusGeometry(.72,.09,12,40,Math.PI),dk,0,.62,0,g);h.scale.y=1.05;for(const s of[-1,1]){const c=add(cap(.15,.62),blue,s*1.12,.1,0,g);c.rotation.z=-s*.75;add(cyl(.2,.16,.14,22),gold,s*1.4,.4,0,g).rotation.z=-s*.75}mad(g,0,-.02,.76,1.25,true)},
    // 대장 하나: 토스터. 식빵 둘이 위로 들썩인다
    toaster(g,spin){for(const s of[-1,1]){const b=G.group(s*.72,.92,0,spin);add(rbox(1.1,1.2,.26,.2),K.food('#e0a052',{roughness:.7}),0,0,0,b);add(rbox(.88,.96,.3,.16),K.food('#ffe3a8',{roughness:.8}),0,0,0,b)}add(rbox(3.4,2.1,1.5,.55),red,0,-.25,0,g);add(rbox(3.5,.2,1.6,.1),st,0,-1.12,0,g);add(rbox(2.9,.16,.9,.07),dk,0,.78,0,g);add(rbox(2.5,1.25,.1,.05),cream,0,-.3,.74,g);for(const s of[-1,1]){const e=add(cyl(.36,.42,.5,30),st,s*1.95,-.5,0,g);add(cyl(.26,.26,.06,26),glow('#ffb52e'),s*1.95,-.78,0,g);add(rbox(.6,.16,.7,.06),dk,s*1.72,-.1,0,g);add(sph(.13),gold,s*1.45,.58,.6,g)}add(rbox(.16,.7,.2,.06),dk,1.74,.25,.4,g);add(rbox(.4,.18,.34,.08),gold,1.86,.45,.45,g);mad(g,0,-.12,.86,2,true)},
    // 대장 둘: 압력 밥솥. 위의 추가 돈다
    cooker(g,spin){add(sph(1.55,52),st,0,-.35,0,g).scale.set(1.08,.8,.85);add(tor(1.6,.14,60),dk,0,.12,0,g).scale.set(1.02,.24,.9);add(sph(1.5,48),mint,0,.18,0,g).scale.set(1.02,.72,.82);add(tor(1.2,.05,50),gold,0,.62,.32,g).scale.set(1,.42,1);for(const s of[-1,1]){add(rbox(.72,.34,.5,.14),dk,s*1.92,.05,0,g);add(cyl(.18,.22,.3,22),gold,s*1.2,-1.42,.2,g);add(cyl(.13,.13,.06,20),glow('#ffd46a'),s*1.2,-1.58,.2,g)}add(cyl(.2,.26,.3,26),st,0,1.34,0,g);add(rbox(1.1,.16,.3,.07),red,0,1.6,0,spin);for(const s of[-1,1])add(sph(.17),red,s*.55,1.6,0,spin);mad(g,0,-.1,1.32,2,true)},
    // 대장 셋: 믹서. 유리 통 안에서 과일이 돈다
    mixer(g,spin){const gl=glow('#d5f4ff',{transparent:true,opacity:.3,depthWrite:false});add(lathe([[1,-.1],[1.2,1.5],[1.24,1.58],[1.12,1.58],[.92,-.02]],44),gl,0,.1,0,g).castShadow=false;const pink=wet('#ff6f9a',.25,1);add(cyl(1.08,.92,.95,40),pink,0,.5,0,g).scale.z=.95;for(let i=0;i<7;i++){const a=i*.9;add(sph(.24,18),[red,gold,mint][i%3],Math.sin(a)*.66,1.05+i%3*.16,Math.cos(a)*.66,spin)}add(cyl(1.26,1.22,.26,40),dk,0,1.76,0,g);add(cyl(.34,.4,.22,26),gold,0,1.98,0,g);add(lathe([[0,-1.5],[1.4,-1.5],[1.52,-1.35],[1.3,-.3],[1.06,0],[0,0]],52),K.wet('#7a4fd0',.22),0,0,0,g);for(const s of[-1,1]){add(rbox(.6,.5,.5,.14),dk,s*1.6,-.85,0,g);add(cyl(.28,.34,.4,26),st,s*1.75,-1.2,0,g);add(cyl(.2,.2,.06,22),glow('#ff7ad0'),s*1.75,-1.42,0,g)}add(tor(1.42,.06,50),gold,0,-1.3,0,g).rotation.x=Math.PI/2;mad(g,0,-.68,1.3,1.75,true)}};
  const SIZE={toaster:1,cooker:1,mixer:.92,lid:1,fork:1,whisk:1,mill:1,kettle:1},pool={};
  function build(k){const g=new T.Group(),b=new T.Group(),s=new T.Group();MAKE[k](b,s);const f=[];bake(b,f);bake(s);b.traverse(o=>{if(o.isMesh)o.castShadow=!o.material.transparent});g.add(b,s);g.scale.setScalar(SIZE[k]);
    return{k,g,b,s,part:s}}
  return{get(k){const l=pool[k]??=[];const m=l.pop()||build(k);m.g.visible=true;G.S.add(m.g);return m},put(m){m.g.visible=false;(pool[m.k]??=[]).push(m)},
    // 처음 나올 때 멈칫하지 않게 하나씩 미리 만든다
    warm(k){const m=this.get(k);this.put(m)},kinds:Object.keys(MAKE)}}

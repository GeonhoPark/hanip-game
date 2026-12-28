// 스킨의 모습. 캐릭터(chars.js의 MAKE)를 만든 다음 색을 바꾸고 소품을 얹는다. 목록과 얻는 방법은 skins.js에 있다.
// g: 캐릭터 묶음(얼굴과 같은 자리), k: chars.js가 주는 도구. 얼굴을 찾기 쉽게 빛나는 재질(MeshBasicMaterial)은 쓰지 않는다
import * as T from '../vendor/three.module.min.js';
const cone=(r,h)=>new T.ConeGeometry(r,h,28),tor=(r,t,a=6.2832)=>new T.TorusGeometry(r,t,12,44,a),cap=(r,l)=>new T.CapsuleGeometry(r,l,4,10);
const star=(r,d)=>{const s=new T.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,q=i%2?r*.48:r;s[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}s.closePath();return new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:2})};
const dye=(g,map)=>g.traverse(o=>{if(o.isMesh&&o.material.isMeshStandardMaterial){const k='#'+o.material.color.getHexString();if(map[k])o.material.color.set(map[k])}});
const WHITE='#fffdf6',gold=m=>m('#ffc62e',{roughness:.25,metalness:.25}),shine=(m,c,n)=>m(c,{emissive:c,emissiveIntensity:n});
export const DRESS={
  tofu_bee(g,{add,rbox,sph,mat}){dye(g,{[WHITE]:'#ffd23c'});const b=mat('#3a2618');add(rbox(1.73,.24,1.63,.1),b,0,-.52,0,g);add(rbox(1.73,.2,1.63,.1),b,0,.52,0,g);
    for(const s of[-1,1]){add(cap(.035,.42),b,s*.3,.95,.2,g).rotation.z=-s*.35;add(sph(.11),b,s*.39,1.2,.2,g);const w=add(sph(.5),mat('#eaf7ff',{transparent:true,opacity:.75,roughness:.15}),s*1.12,.42,-.3,g);w.scale.set(.75,1,.14);w.rotation.z=-s*.6}},
  tofu_sleep(g,{add,grp,sph,mat}){const a=mat('#3f63c9',{roughness:.85}),b=mat('#5c80e6',{roughness:.85}),w=mat('#fffaf0',{roughness:.95}),h=grp(-.05,.8,0,g);add(tor(.6,.15),w,0,.02,0,h).rotation.x=Math.PI/2;
    let x=0,y=.12,r=.58;for(let i=0;i<9;i++){add(sph(r),i%2?a:b,x,y,0,h).scale.y=.72;y+=.17-i*.022;x+=.02+i*.032;r*=.86}add(sph(.17),w,x+.1,y-.12,0,h);add(star(.14,.03),gold(mat),-.1,.36,.55,h).rotation.x=-.4},
  tofu_bean(g,{add,grp,sph,mat}){dye(g,{[WHITE]:'#4b4658'});for(const[x,y]of[[-.6,.5],[.55,.55],[.62,-.45],[-.62,-.5],[.1,.6]])add(sph(.07),'#2e2a3a',x,y,.77,g).scale.z=.4;
    const s=grp(0,.78,0,g);add(cap(.035,.3),'#5b9a3a',0,.12,0,s);for(const q of[-1,1]){const l=add(sph(.24),'#76bf4a',q*.22,.32,0,s);l.scale.set(1,.32,.6);l.rotation.z=q*.5}},
  tofu_straw(g,{add,grp,sph,mat}){dye(g,{[WHITE]:'#ffc0cf'});const s=grp(.12,.98,.1,g);add(sph(.36),mat('#e8283f',{roughness:.25}),0,.1,0,s).scale.y=1.1;
    for(let i=0;i<14;i++){const a=i*2.4,h=.28-i*.035,r=Math.sqrt(Math.max(.01,.13-h*h*.8));add(sph(.025),'#ffe28a',Math.sin(a)*r,.1+h,Math.cos(a)*r,s)}
    for(let i=0;i<6;i++){const a=i*1.05;add(cone(.08,.3),'#4fa83a',Math.sin(a)*.14,.47,Math.cos(a)*.14,s).rotation.set(Math.cos(a)*1.2,0,-Math.sin(a)*1.2)}for(const[x,y]of[[-.55,.55],[.6,-.4],[-.65,-.42]])add(star(.09,.01),'#fff',x,y,.8,g)},
  tofu_king(g,{add,grp,rbox,sph,cyl,mat}){const au=gold(mat),c=grp(0,.9,0,g);c.scale.setScalar(1.05);add(cyl(.5,.46,.26),au,0,0,0,c);for(let i=0;i<7;i++){const a=i*6.2832/7+.45,x=Math.sin(a)*.44,z=Math.cos(a)*.44;add(cone(.13,.42),au,x,.3,z,c);add(sph(.075),mat(i%2?'#e2432c':'#3f8cff',{roughness:.2}),x,.52,z,c)}add(sph(.09),mat('#e2304a',{roughness:.15}),0,0,.5,c);
    add(cyl(.95,1.45,1.55),mat('#c9252f',{roughness:.7}),0,-.1,-.55,g).scale.z=.42;for(const s of[-1,1])add(sph(.17),au,s*.72,-.42,.8,g).scale.z=.5;add(rbox(1.3,.12,.08,.03),au,0,-.42,.82,g)},
  tofu_space(g,{add,sph,cyl,mat}){const w=mat('#eef2f8',{roughness:.3}),o=mat('#ff7a35');g.scale.setScalar(.86);add(sph(1.42),mat('#bfe4ff',{transparent:true,opacity:.2,roughness:.05,depthWrite:false}),0,.05,.02,g).renderOrder=2;
    const h=add(sph(.2),shine(mat,'#ffffff',.7),-.72,.95,.85,g);h.scale.set(1,.45,.3);h.rotation.z=.6;add(tor(1.18,.17),w,0,-.78,.02,g).rotation.x=Math.PI/2;for(const s of[-1,1])add(cyl(.2,.2,.18),o,s*1.4,.02,0,g).rotation.z=Math.PI/2;add(cap(.03,.3),w,.65,1.45,0,g);add(sph(.1),o,.65,1.68,0,g)},
  mandu_kim(g,{add,sph,mat}){dye(g,{'#fff0d2':'#ff9a6b'});for(const s of[-1,1]){const l=add(sph(.3),mat('#6fbf47',{roughness:.7}),s*.26,1.2,0,g);l.scale.set(1,.35,.6);l.rotation.z=s*.6}for(const[x,y,z]of[[-.75,.1,.72],[.78,-.1,.7],[.5,.42,.72],[-.42,.5,.7]])add(sph(.06),'#d6361f',x,y,z,g)},
  tok_run(g,{add,rbox,mat}){const r=mat('#e2432c'),b=add(tor(1,.115),r,0,.56,-.02,g);b.rotation.x=Math.PI/2;b.scale.z=1.5;for(const s of[-1,1])add(rbox(.5,.17,.06,.02),r,1.12+s*.02,.62+s*.12,-.25,g).rotation.set(0,.4,s*.45);add(star(.13,.03),'#fff',0,.54,1,g)},
  kimbap_cap(g,{add,grp,sph,mat}){const h=grp(0,.98,.1,g);add(sph(.95),mat('#2b2f45',{roughness:.7}),0,.06,0,h).scale.set(1,.42,.6);add(tor(.9,.1,Math.PI),gold(mat),0,.02,.25,h).scale.y=.42;add(star(.15,.03),gold(mat),0,.16,.56,h)},
  pancake_day(g,{add,sph,cyl,mat}){dye(g,{'#ffdf9c':'#ffd3e0','#cc7c30':'#d96a8d','#a34a0c':'#fff6ee','#ffe45c':'#fff6ee'});for(const[x,c]of[[-.4,'#4fa8f0'],[0,'#ffc62e'],[.4,'#7ccb5a']]){add(cyl(.065,.065,.5),c,x,1.32,.1,g);add(sph(.09),shine(mat,'#ffb52b',.9),x,1.68,.1,g).scale.y=1.5}},
  shrimp_sun(g,{add,grp,sph,cyl,mat}){dye(g,{'#ff8a5c':'#ffc02e','#ffd2b8':'#ffe9a0','#e8452a':'#f08a18'});const h=grp(-.62,.42,.12,g),s=mat('#f6dda0',{roughness:.9});h.rotation.z=.12;add(cyl(.62,.62,.07),s,0,0,0,h);add(sph(.38),s,0,.08,0,h).scale.y=.85;add(cyl(.39,.4,.13),mat('#e2432c'),0,.1,0,h)}};

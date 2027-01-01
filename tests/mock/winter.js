// 겨울 아이콘에 나오는 캐릭터의 옷차림: 귀마개, 털모자, 목도리, 머리에 쌓인 눈. art.html이 불러서 big_w_이름으로 그린다
// winter(box) → {이름:[캐릭터, 옷을 얹는 함수(g)]}. box는 art.html의 모서리 둥근 상자
import * as T from '../../vendor/three.module.min.js';
import {touch} from '../../js/touch.js';
export function winter(box){
const cm=(c,o={})=>touch(new T.MeshStandardMaterial({color:c,roughness:.92,...o}),'cloth',{s:1,b:1.2}),sn=()=>new T.MeshStandardMaterial({color:'#ffffff',roughness:.75,emissive:'#bfe0ff',emissiveIntensity:.18});
const A=(geo,mt,x,y,z,p)=>{const o=new T.Mesh(geo,mt);o.position.set(x,y,z);p.add(o);return o};
const bumpy=(r,k=.09,n=7)=>{const q=new T.SphereGeometry(r,48,32),p=q.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)/r,y=p.getY(i)/r,z=p.getZ(i)/r,s=1+k*Math.sin(x*n)*Math.sin(y*n+1)*Math.sin(z*n+2)+k*.4*Math.sin(x*n*2.3+y*5)*Math.sin(z*n*2.1);p.setXYZ(i,x*r*s,y*r*s,z*r*s)}q.computeVertexNormals();return q};
const beanie=(g,x,y,z,r,c,c2,rz=0,pom=true)=>{const h=new T.Group();h.position.set(x,y,z);h.rotation.z=rz;g.add(h);const q=new T.SphereGeometry(r,120,30,0,6.2832,0,1.5708),p=q.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),k=1+.022*Math.cos(a*26)*(1-p.getY(i)/r*.7);p.setXYZ(i,p.getX(i)*k,p.getY(i)*.95,p.getZ(i)*k)}q.computeVertexNormals();A(q,cm(c),0,0,0,h);
 const b=new T.TorusGeometry(r*1.0,r*.17,18,150),bp=b.attributes.position;for(let i=0;i<bp.count;i++){const a=Math.atan2(bp.getY(i),bp.getX(i)),k=1+.02*Math.cos(a*30);bp.setX(i,bp.getX(i)*k);bp.setY(i,bp.getY(i)*k)}b.computeVertexNormals();const t=A(b,cm(c2),0,.02,0,h);t.rotation.x=Math.PI/2;t.scale.z=1.35;if(pom)A(bumpy(r*.34),cm(c2),0,r*1.12,0,h);return h};
const muffs=(g,pts,cx,cy,cz,r,c)=>{A(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q=>new T.Vector3(...q))),80,r*.2,12),cm('#fff6ea'),0,0,0,g);for(const s of[-1,1]){const o=A(bumpy(r),cm(c),s*cx,cy,cz,g);o.scale.x=.72}};
const scarf=(g,y,r,t,c,x=.5,z=.8,sq=0)=>{const mt=cm(c);if(sq)A(box(sq,t*2.1,sq*.95,t*.9),mt,0,y,0,g);else{const o=A(new T.TorusGeometry(r,t,16,80),mt,0,y,0,g);o.rotation.x=Math.PI/2;o.scale.z=1.15}const q=A(box(t*2.4,t*4,t*.9,t*.35),mt,x,y-t*1.7,z,g);q.rotation.set(-.12,.25,.1);for(const d of[.9,1.35])A(box(t*2.46,t*.28,t*.95,t*.1),cm('#fff6ea'),0,-t*d,0,q)};
return{
 tofu_muff:['tofu',g=>muffs(g,[[-.97,.12,.1],[-.99,.55,.1],[-.78,.86,.1],[0,.95,.1],[.78,.86,.1],[.99,.55,.1],[.97,.12,.1]],1.0,.08,.12,.36,'#e8392f')],
 tofu_hat:['tofu',g=>beanie(g,-.12,.72,.02,.72,'#e8392f','#fff6ea',.1)],
 kimbap:['kimbap',g=>muffs(g,Array.from({length:13},(_,i)=>{const a=Math.PI*(1-i/12);return[Math.cos(a)*1.2,Math.sin(a)*1.2,0]}),1.2,0,.05,.36,'#ff7fb0')],
 fruit:['fruit',g=>scarf(g,-.72,.78,.17,'#e8392f',.42,.82)],
 chef:['chef',g=>scarf(g,-.44,0,.14,'#21a38b',.45,.86,1.78)],
 bung:['bung',g=>{const o=A(bumpy(.42,.05),sn(),0,1.03,0,g);o.scale.set(1.25,.5,1)}],
 bento:['bento',g=>beanie(g,0,.66,0,.78,'#2f7fe0','#fff6ea',0,false)],
 mandu:['mandu',g=>{g.traverse(o=>{if(o.isMesh&&o.material.color?.getHexString()=='fff0d2'){o.material.emissive.set('#ffe6c4');o.material.emissiveIntensity=.34;o.material.color.set('#e2d2b6')}});const h=beanie(g,0,.66,0,.6,'#8a5cf0','#fff6ea',-.08);h.traverse(o=>{if(o.isMesh)Object.defineProperty(o,'castShadow',{get:()=>false,set(){}})})}],
 fridge:['fridge',g=>scarf(g,-.74,1.06,.16,'#3bb7e8',.5,1.06)]};
}

// 풍경과 카트를 빚는 도구: 여러 조각을 색을 칠해 하나로 합치고(fuse), 매끈한 몸통(loft)과 울퉁불퉁한 덩어리(lump)를 만든다
import * as T from '../../vendor/three.module.min.js';
const c=new T.Color(),V=(...a)=>new T.Vector3(...a);
export const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),st=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
export const seeded=s=>()=>(s=s*16807%2147483647)/2147483647;
// 옮기고 돌리고 늘린 새 모양
export const put=(g,x=0,y=0,z=0,o={})=>{const m=new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(o.x||0,o.y||0,o.z||0,o.order||'XYZ')),Array.isArray(o.s)?V(...o.s):V(1,1,1).multiplyScalar(o.s||1));return g.applyMatrix4(m)};
export const sp=(r,w=20,h=14)=>new T.SphereGeometry(r,w,h),cy=(a,b,h,n=28,o=false)=>new T.CylinderGeometry(a,b,h,n,1,o),tor=(r,t,a=6.28319,n=40,k=12)=>new T.TorusGeometry(r,t,k,n,a),cap=(r,l,n=12)=>new T.CapsuleGeometry(r,l,3,n),turn=(p,n=36)=>new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),n);
// 모서리가 둥근 상자
export function brick(w,h,d,r=.1,n=3){r=Math.min(r,w/2.01,h/2.01,d/2.01);const k=n*2+1,g=new T.BoxGeometry(1,1,1,k,k,k),p=g.attributes.position,q=g.attributes.normal,H=[w/2,h/2,d/2];for(let i=0;i<p.count;i++){const a=[p.getX(i),p.getY(i),p.getZ(i)],v=[],e=[];for(let j=0;j<3;j++){const m=Math.round((a[j]+.5)*k),t=m<=n?-H[j]+r*m/n:H[j]-r*(k-m)/n;v[j]=cl(t,-H[j]+r,H[j]-r);e[j]=t-v[j]}const l=Math.hypot(...e)||1;p.setXYZ(i,v[0]+e[0]/l*r,v[1]+e[1]/l*r,v[2]+e[2]/l*r);q.setXYZ(i,e[0]/l,e[1]/l,e[2]/l)}return g}
// 울퉁불퉁한 덩어리
export function lump(r,detail=3,amp=.12,f=3,s=1){const g=new T.IcosahedronGeometry(r,detail),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)/r,y=p.getY(i)/r,z=p.getZ(i)/r,k=1+amp*(Math.sin(x*f*2.1+s)*Math.sin(y*f*2.3+s*2)*Math.sin(z*f*1.9+s*3)+.5*Math.sin(x*f*4.7+s*4)*Math.sin(y*f*4.1)*Math.sin(z*f*5.3+s));p.setXYZ(i,x*r*k,y*r*k,z*r*k)}smooth(g);return g}
// 떨어진 면들의 결을 이어 매끈하게 보이게 한다
export function smooth(g){g.computeVertexNormals();const p=g.attributes.position,n=g.attributes.normal,m=new Map(),key=i=>Math.round(p.getX(i)*200)+','+Math.round(p.getY(i)*200)+','+Math.round(p.getZ(i)*200);for(let i=0;i<p.count;i++){const k=key(i),v=m.get(k);v?v.add(V(n.getX(i),n.getY(i),n.getZ(i))):m.set(k,V(n.getX(i),n.getY(i),n.getZ(i)))}for(const v of m.values())v.normalize();for(let i=0;i<p.count;i++){const v=m.get(key(i));n.setXYZ(i,v.x,v.y,v.z)}return g}
// 앞뒤로 이어지는 단면들로 만든 몸통. 단면: [z, 가운데 높이, 반너비, 반높이, 네모난 정도]
export function loft(S,n=28,m=30){const P=[],U=[],I=[],v=S.map(s=>[...s]),at=t=>{const f=t*(v.length-1),i=Math.min(v.length-2,Math.floor(f)),u=f-i,q=k=>v[cl(k,0,v.length-1)];return v[0].map((_,j)=>{const a=q(i-1)[j],b=q(i)[j],d=q(i+1)[j],e=q(i+2)[j];return .5*(2*b+(d-a)*u+(2*a-5*b+4*d-e)*u*u+(3*b-a-3*d+e)*u*u*u)})};
  for(let j=0;j<=m;j++){const[z,y,w,h,e]=at(j/m);for(let i=0;i<=n;i++){const a=i/n*6.28319,x=Math.cos(a),q=Math.sin(a),k=2/Math.max(2,e||2);P.push(Math.sign(x)*Math.abs(x)**k*Math.max(0,w),y+Math.sign(q)*Math.abs(q)**k*Math.max(0,h),z);U.push(i/n,j/m)}}
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1;I.push(a,a+1,b,a+1,b+1,b)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);return smooth(g)}
// [모양, 색 또는 (x,y,z)=>색] 여러 개를 하나로
export function fuse(L){let nv=0;for(const[g]of L)nv+=g.attributes.position.count;const P=new Float32Array(nv*3),Q=new Float32Array(nv*3),K=new Float32Array(nv*3),U=new Float32Array(nv*2),I=[];let o=0;for(const[g,col]of L){const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,f=typeof col=='function';if(!f)c.set(col);P.set(p.array,o*3);Q.set(n.array,o*3);if(u)U.set(u.array,o*2);for(let i=0;i<p.count;i++){if(f)c.set(col(p.getX(i),p.getY(i),p.getZ(i),n.getY(i)));K[(o+i)*3]=c.r;K[(o+i)*3+1]=c.g;K[(o+i)*3+2]=c.b}if(g.index)for(const i of g.index.array)I.push(i+o);else for(let i=0;i<p.count;i++)I.push(i+o);o+=p.count;g.dispose()}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(Q,3));g.setAttribute('color',new T.BufferAttribute(K,3));g.setAttribute('uv',new T.BufferAttribute(U,2));g.setIndex(I);return g}

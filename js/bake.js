// 움직이지 않는 물체들을 재질별로 하나로 합쳐서 그리는 횟수를 줄인다. 모습은 바뀌지 않는다.
// zone(위치)이 다르면 따로 합친다. 화면 밖에 있는 무리는 통째로 그리지 않게 된다
// skip에 넣은 물체와 그 아래, 여러 개를 한 번에 그리는 물체(InstancedMesh), 스프라이트는 그대로 둔다
import * as T from '../vendor/three.module.min.js';
const look=m=>[m.type,m.color?.getHex(),m.roughness,m.metalness,m.clearcoat,m.clearcoatRoughness,m.emissive?.getHex(),m.emissiveIntensity,m.map?.uuid,m.bumpMap?.uuid,m.bumpScale,m.envMap?.uuid,m.envMapIntensity,m.side,m.transparent,m.opacity,m.depthWrite,m.blending,m.toneMapped,m.vertexColors,m.userData.touch,Object.keys(m.defines||{})].join();
export function bake(root,skip=[],zone=()=>0){
  const off=new Set(skip),sets=new Map(),old=[],inv=new T.Matrix4(),M=new T.Matrix4(),N=new T.Matrix3(),v=new T.Vector3();root.updateWorldMatrix(true,true);inv.copy(root.matrixWorld).invert();
  (function walk(o){if(off.has(o))return;if(o.isMesh&&!o.isInstancedMesh&&o.visible&&!o.children.length){const g=o.geometry,many=Array.isArray(o.material),n=g.index?g.index.count:g.attributes.position.count;old.push(o);const z=zone(v.setFromMatrixPosition(o.matrixWorld));
      for(const p of many?g.groups:[{start:0,count:n,materialIndex:0}]){const m=many?o.material[p.materialIndex]:o.material,k=[look(m),o.castShadow,o.receiveShadow,o.renderOrder,z].join();if(!sets.has(k))sets.set(k,{m,o,parts:[]});sets.get(k).parts.push([o,p.start,Math.min(p.count,n-p.start)])}}
    for(const c of o.children)walk(c)})(root);
  for(const{m,o:first,parts}of sets.values()){const P=[],Q=[],U=[],I=[],C=m.vertexColors?[]:null;
    for(const[o,start,count]of parts){const g=o.geometry,a=g.attributes,seen=new Map();M.multiplyMatrices(inv,o.matrixWorld);N.getNormalMatrix(M);const flip=M.determinant()<0,ix=[];
      for(let i=start;i<start+count;i++){const j=g.index?g.index.getX(i):i;let k=seen.get(j);if(k==null){k=P.length/3;seen.set(j,k);v.fromBufferAttribute(a.position,j).applyMatrix4(M);P.push(v.x,v.y,v.z);v.fromBufferAttribute(a.normal,j).applyMatrix3(N).normalize();Q.push(v.x,v.y,v.z);U.push(a.uv?a.uv.getX(j):0,a.uv?a.uv.getY(j):0);C?.push(...(a.color?[a.color.getX(j),a.color.getY(j),a.color.getZ(j)]:[1,1,1]))}ix.push(k)}
      if(flip)for(let i=0;i<ix.length;i+=3)[ix[i],ix[i+1]]=[ix[i+1],ix[i]];for(const k of ix)I.push(k)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(Q,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));if(C)g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);
    const mesh=new T.Mesh(g,m);mesh.castShadow=first.castShadow;mesh.receiveShadow=first.receiveShadow;mesh.renderOrder=first.renderOrder;root.add(mesh)}
  for(const o of old){o.removeFromParent();o.geometry.dispose()}}

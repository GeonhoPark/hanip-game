// 연기, 불꽃, 바퀴 자국. 알갱이 하나하나를 점으로 한 번에 그린다
export function createFx(G){const{T,S,calm}=G,N=calm?120:420,P=new Float32Array(N*3),C=new Float32Array(N*4),Z=new Float32Array(N*2),l=Array.from({length:N},()=>({t:0})),g=new T.BufferGeometry();let at=0;
 for(const[n,a,k]of[['position',P,3],['col',C,4],['siz',Z,2]])g.setAttribute(n,new T.BufferAttribute(a,k).setUsage(T.DynamicDrawUsage));
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:{h:{value:800}},/* 땅에 닿은 곳이 칼로 자른 듯 보이지 않게 조금 앞에 있는 것으로 본다 */vertexShader:'attribute vec4 col;attribute vec2 siz;varying vec4 c;varying float a;uniform float h;void main(){c=col;a=siz.y;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;vec4 q=projectionMatrix*vec4(p.xy,min(-.4,p.z+siz.x*1.1),1.);gl_Position.z=q.z/q.w*gl_Position.w;gl_PointSize=min(siz.x*h/max(.5,-p.z),h*.17);}',fragmentShader:`varying vec4 c;varying float a;void main(){vec2 q=gl_PointCoord-.5;float d=length(q)*2.,k=smoothstep(1.,a>.5?0.:.25,d);if(k<.01)discard;float s=a>.5?1.:.82+.36*smoothstep(.4,-.4,q.y);gl_FragColor=vec4(c.rgb*s,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor=vec4(gl_FragColor.rgb*c.a*k,c.a*k*(1.-a));
 }`});
 const o=new T.Points(g,m);o.frustumCulled=false;o.renderOrder=5;S.add(o);const col=new T.Color();
 function puff(x,y,z,o){const p=l[at=(at+1)%N],r=G.fxr||Math.random;Object.assign(p,{x,y,z,vx:0,vy:0,vz:0,g:0,s:.5,e:1.5,life:.6,a:.5,add:0,c:'#fff',hot:1},o);p.t=p.life;col.set(p.c).multiplyScalar(p.hot);p.r=col.r;p.gg=col.g;p.b=col.b}
 // 바퀴 자국
 const M=calm?1:260,sk=new T.InstancedMesh(new T.PlaneGeometry(.3,1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#3a1c0c',transparent:true,opacity:.34,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),M),D=new T.Object3D();let si=0;sk.frustumCulled=false;D.scale.setScalar(0);D.updateMatrix();const wipe=()=>{for(let i=0;i<M;i++)sk.setMatrixAt(i,D.matrix);sk.instanceMatrix.needsUpdate=true};wipe();sk.renderOrder=1;S.add(sk);const O=new T.Object3D();
 return{puff,clear(){for(const p of l)p.t=0;wipe()},skid(x,y,z,h,len,up){if(calm)return;O.position.set(x,y,z);O.rotation.set(-Math.atan(up),h,0,'YXZ');O.scale.set(1,1,len);O.updateMatrix();sk.setMatrixAt(si=(si+1)%M,O.matrix);sk.instanceMatrix.needsUpdate=true},
 step(dt,h){m.uniforms.h.value=h;l.forEach((p,i)=>{const n=i*3,c=i*4;if(p.t<=0){Z[i*2]=0;C[c+3]=0;return}p.t-=dt;p.vy-=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;const u=1-Math.max(0,p.t)/p.life;P[n]=p.x;P[n+1]=p.y;P[n+2]=p.z;C[c]=p.r;C[c+1]=p.gg;C[c+2]=p.b;C[c+3]=p.a*(1-u)*Math.min(1,u*9+.3);Z[i*2]=p.s+(p.e-p.s)*Math.sqrt(u);Z[i*2+1]=p.add});for(const k in g.attributes)g.attributes[k].needsUpdate=true}}}

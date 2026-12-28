// 화면 마무리: 밝은 곳이 은은하게 번지고, 먼 곳은 살짝 흐려지고, 빠를 때 가장자리가 빨려 든다. 고화질일 때만 쓴다
import * as T from '../../vendor/three.module.min.js';
export function createFilm(R){
  if(!R.extensions.has('EXT_color_buffer_float')&&!R.extensions.has('EXT_color_buffer_half_float'))return null;
  const rt=(o)=>new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,...o}),main=rt({samples:4,depthTexture:new T.DepthTexture(4,4,T.UnsignedIntType)}),A=rt({depthBuffer:false}),B=rt({depthBuffer:false}),C=rt({depthBuffer:false}),D=rt({depthBuffer:false});
  const cam=new T.OrthographicCamera(-1,1,1,-1,0,1),quad=new T.Mesh(new T.PlaneGeometry(2,2)),S=new T.Scene();quad.frustumCulled=false;S.add(quad);
  const vs='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',sh=(u,f)=>new T.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:'varying vec2 v;'+f,depthTest:false,depthWrite:false});
  // 작게 줄이면서 부드럽게. k가 1이면 밝은 곳만 남긴다
  const down=sh({t:{value:null},px:{value:new T.Vector2()},k:{value:0}},'uniform sampler2D t;uniform vec2 px;uniform float k;void main(){vec3 c=vec3(0.);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){vec3 q=min(texture2D(t,v+vec2(x,y)*px).rgb,vec3(12.));float w=(x==0?2.:1.)*(y==0?2.:1.);c+=q*w;}c/=16.;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(mix(c,c*smoothstep(1.05,2.4,l),k),1.);}');
  const blur=sh({t:{value:null},d:{value:new T.Vector2()}},'uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.227;c+=(texture2D(t,v+d*1.38).rgb+texture2D(t,v-d*1.38).rgb)*.316;c+=(texture2D(t,v+d*3.23).rgb+texture2D(t,v-d*3.23).rgb)*.0703;gl_FragColor=vec4(c,1.);}');
  const last=sh({t:{value:null},z:{value:main.depthTexture},soft:{value:A.texture},glow:{value:C.texture},near:{value:.3},far:{value:600},rush:{value:0},foc:{value:new T.Vector2(70,260)}},
   `uniform sampler2D t,z,soft,glow;uniform float near,far,rush;uniform vec2 foc;
   void main(){vec2 q=v-.5;float e=dot(q,q);vec3 c=texture2D(t,v).rgb;
    if(rush>.01){float a=1.;for(int i=1;i<5;i++){vec2 p=v-q*float(i)*.009*rush*smoothstep(.07,.4,e);c+=texture2D(t,p).rgb;a+=1.;}c/=a;}
    float d=texture2D(z,v).r,m=near*far/(far-d*(far-near)),f=smoothstep(foc.x,foc.y,m)*.8;
    c=mix(c,texture2D(soft,v).rgb,f);c+=texture2D(glow,v).rgb*.55;
    float g=dot(c,vec3(.3,.59,.11));c=mix(vec3(g),c,1.08);c*=1.-e*.42;gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`);last.toneMapped=true;
  let w=0,h=0;const v2=new T.Vector2(),pass=(m,to)=>{quad.material=m;R.setRenderTarget(to);R.render(S,cam)};
  return{on:true,rush:0,render(scene,camera){R.getDrawingBufferSize(v2);if(v2.x!=w||v2.y!=h){w=v2.x;h=v2.y;main.setSize(w,h);for(const[r,k]of[[A,3],[B,3],[C,8],[D,8]])r.setSize(Math.ceil(w/k),Math.ceil(h/k))}
    const auto=R.shadowMap.autoUpdate;R.setRenderTarget(main);R.render(scene,camera);R.shadowMap.autoUpdate=false;
    down.uniforms.t.value=main.texture;down.uniforms.px.value.set(1/w,1/h);down.uniforms.k.value=0;pass(down,A);
    const bl=(a,b,n)=>{for(let i=0;i<n;i++){blur.uniforms.t.value=a.texture;blur.uniforms.d.value.set((1+i)/a.width,0);pass(blur,b);blur.uniforms.t.value=b.texture;blur.uniforms.d.value.set(0,(1+i)/a.height);pass(blur,a)}};
    down.uniforms.t.value=A.texture;down.uniforms.px.value.set(1/A.width,1/A.height);down.uniforms.k.value=1;pass(down,C);bl(C,D,3);bl(A,B,1);
    last.uniforms.t.value=main.texture;last.uniforms.near.value=camera.near;last.uniforms.far.value=camera.far;last.uniforms.rush.value=this.rush;pass(last,null);R.shadowMap.autoUpdate=auto},
   dispose(){for(const r of[main,A,B,C,D])r.dispose();main.depthTexture.dispose();for(const m of[down,blur,last])m.dispose();quad.geometry.dispose()}}}

// 화면 마무리. 밝은 곳이 은은하게 번지고, 장소마다 색감이 다르고, 얼음과 기름에는 둘레가 비친다. 고화질에서 가장 높은 단계일 때만 쓴다
import * as T from '../vendor/three.module.min.js';
// foc: 흐려지기 시작하는 거리와 다 흐려지는 거리. soft: 먼 곳이 흐려지는 정도. dark, light: 어두운 곳과 밝은 곳에 입히는 색. glow: 번지는 정도. edge: 가장자리가 어두운 정도
const MOST=17e5;
export function createFilm(R,{foc=[70,260],soft=.8,dark='#fff',light='#fff',sat=1.08,glow=.55,edge=.42,most=MOST}={}){
  if(!R.extensions.has('EXT_color_buffer_float')&&!R.extensions.has('EXT_color_buffer_half_float'))return null;
  const rt=(o)=>new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,...o}),main=rt({samples:4,depthTexture:new T.DepthTexture(4,4,T.UnsignedIntType)}),A=rt({depthBuffer:false}),B=rt({depthBuffer:false}),C=rt({depthBuffer:false}),D=rt({depthBuffer:false});
  const cam=new T.OrthographicCamera(-1,1,1,-1,0,1),quad=new T.Mesh(new T.PlaneGeometry(2,2)),S=new T.Scene();quad.frustumCulled=false;S.add(quad);
  const vs='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',sh=(u,f)=>new T.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:'varying vec2 v;'+f,depthTest:false,depthWrite:false});
  // 작게 줄이면서 부드럽게. k가 1이면 밝은 곳만 남긴다
  const down=sh({t:{value:null},px:{value:new T.Vector2()},k:{value:0}},'uniform sampler2D t;uniform vec2 px;uniform float k;void main(){vec3 c=vec3(0.);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){vec3 q=min(texture2D(t,v+vec2(x,y)*px).rgb,vec3(12.));float w=(x==0?2.:1.)*(y==0?2.:1.);c+=q*w;}c/=16.;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(mix(c,c*smoothstep(1.05,2.4,l),k),1.);}');
  const blur=sh({t:{value:null},d:{value:new T.Vector2()}},'uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.227;c+=(texture2D(t,v+d*1.38).rgb+texture2D(t,v-d*1.38).rgb)*.316;c+=(texture2D(t,v+d*3.23).rgb+texture2D(t,v-d*3.23).rgb)*.0703;gl_FragColor=vec4(c,1.);}');
  const col=c=>{const q=new T.Color(c);return{value:new T.Vector3(q.r,q.g,q.b)}},num=v=>({value:v});
  // 비치는 바닥(mirror): 바닥에서 튕겨 나간 눈길이 화면 속 어느 물건에 닿는지 찾는다
  const last=sh({t:num(null),z:num(main.depthTexture),soft:num(A.texture),glow:num(C.texture),near:num(.3),far:num(600),rush:num(0),haze:num(0),time:num(0),wave:num(0),foc:num(new T.Vector2(...foc)),k:num(new T.Vector4(soft,sat,glow,edge)),dark:col(dark),light:col(light),up:num(new T.Vector3()),pm:num(new T.Matrix4()),pi:num(new T.Matrix4())},
   `uniform sampler2D t,z,soft,glow;uniform float near,far,rush,haze,time,wave;uniform vec2 foc;uniform vec4 k;uniform vec3 dark,light,up;uniform mat4 pm,pi;
   vec3 at(vec2 q,float d){vec4 p=pi*vec4(vec3(q,d)*2.-1.,1.);return p.xyz/p.w;}
   vec4 mirror(vec3 P){vec3 I=normalize(P),n=normalize(up+wave*vec3(sin(P.x*5.+time*1.7)+sin(P.z*7.-time),0.,sin(P.z*6.+time*1.3))*.02),r=reflect(I,n);float s=.12,b=0.;
    for(int i=0;i<17;i++){vec3 q=P+r*s;vec4 h=pm*vec4(q,1.);vec2 u=h.xy/h.w*.5+.5;if(h.w<=0.||u.x<0.||u.x>1.||u.y>1.||u.y<0.)break;float g=at(u,texture2D(z,u).r).z-q.z;
     if(g>.0){if(g<s*.45+.35){float m=mix(b,s,.5);vec4 e=pm*vec4(P+r*m,1.);vec2 w=e.xy/e.w*.5+.5;vec2 f=smoothstep(vec2(0.),vec2(.08),w)*smoothstep(vec2(0.),vec2(.08),1.-w);return vec4(min(texture2D(t,w).rgb,vec3(3.)),f.x*f.y*smoothstep(60.,14.,s));}}b=s;s=s*1.36+.05;}
    return vec4(0.);}
   void main(){float d0=texture2D(z,v).r;vec2 uv=v;if(haze>0.){float m=near*far/(far-d0*(far-near));uv+=vec2(sin(v.y*70.+time*5.)+sin(v.y*41.-time*3.4),0.)*.0009*haze*smoothstep(foc.x*.1,foc.x*.7,m);}
    vec2 q=uv-.5;float e=dot(q,q);vec4 c4=texture2D(t,uv);vec3 c=c4.rgb;float d=texture2D(z,uv).r;
    if(c4.a<.97){vec3 P=at(uv,d);vec4 r=mirror(P);float F=pow(1.-clamp(dot(-normalize(P),up),0.,1.),2.);c=mix(c,r.rgb,r.a*(1.-c4.a)*mix(.45,1.,F));}
    if(rush>.01){float a=1.;for(int i=1;i<5;i++){vec2 p=uv-q*float(i)*.009*rush*smoothstep(.07,.4,e);c+=texture2D(t,p).rgb;a+=1.;}c/=a;}
    float m=near*far/(far-d*(far-near)),f=smoothstep(foc.x,foc.y,m)*k.x;
    c=mix(c,texture2D(soft,uv).rgb,f);c+=texture2D(glow,uv).rgb*k.z;
    float g=dot(c,vec3(.3,.59,.11));c=mix(vec3(g),c,k.y)*mix(dark,light,smoothstep(0.,.7,g));c*=1.-e*k.w;gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`);last.toneMapped=true;
  let w=0,h=0;const v2=new T.Vector2(),U=last.uniforms,pass=(m,to)=>{quad.material=m;R.setRenderTarget(to);R.render(S,cam)};
  // rush: 빠를 때 가장자리가 빨려 드는 정도. haze: 뜨거운 곳의 아지랑이. wave: 비친 모습이 일렁이는 정도
  return{on:true,rush:0,haze:0,wave:0,focus(a,b){U.foc.value.set(a,b)},render(scene,camera){R.getDrawingBufferSize(v2);if(v2.x!=w||v2.y!=h){w=v2.x;h=v2.y;/* 화소가 아주 촘촘한 화면은 조금 작게 그려서 키운다. 눈으로는 구별되지 않고 훨씬 가볍다 */const c=Math.min(1,Math.sqrt(most/(w*h)));main.setSize(Math.round(w*c),Math.round(h*c));for(const[r,k]of[[A,3],[B,3],[C,8],[D,8]])r.setSize(Math.ceil(w/k),Math.ceil(h/k))}
    const auto=R.shadowMap.autoUpdate;R.setRenderTarget(main);R.render(scene,camera);R.shadowMap.autoUpdate=false;
    down.uniforms.t.value=main.texture;down.uniforms.px.value.set(1/main.width,1/main.height);down.uniforms.k.value=0;pass(down,A);
    const bl=(a,b,n)=>{for(let i=0;i<n;i++){blur.uniforms.t.value=a.texture;blur.uniforms.d.value.set((1+i)/a.width,0);pass(blur,b);blur.uniforms.t.value=b.texture;blur.uniforms.d.value.set(0,(1+i)/a.height);pass(blur,a)}};
    down.uniforms.t.value=A.texture;down.uniforms.px.value.set(1/A.width,1/A.height);down.uniforms.k.value=1;pass(down,C);bl(C,D,3);bl(A,B,1);
    U.t.value=main.texture;U.near.value=camera.near;U.far.value=camera.far;U.rush.value=this.rush;U.haze.value=this.haze;U.wave.value=this.wave;U.time.value=performance.now()/1000%600;
    U.up.value.set(0,1,0).transformDirection(camera.matrixWorldInverse);U.pm.value.copy(camera.projectionMatrix);U.pi.value.copy(camera.projectionMatrixInverse);pass(last,null);R.shadowMap.autoUpdate=auto},
   dispose(){for(const r of[main,A,B,C,D])r.dispose();main.depthTexture.dispose();for(const m of[down,blur,last])m.dispose();quad.geometry.dispose()}}}

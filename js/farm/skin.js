// 한입타운의 살결: 나뭇결, 돌의 금, 기와의 얼룩, 잎의 명암, 잔디 결, 파도. 바람과 구름 그림자도 여기서 움직인다.
// 그림 파일 없이 셰이더로 계산한다. models.js의 merge가 점마다 붙인 kd(결의 방향, 종류)를 보고 어떤 무늬를 얹을지 고른다
import * as T from '../../vendor/three.module.min.js';
import {noise} from '../look.js';
import {NOISE3} from '../touch.js';
// 종류: 1 잎, 2 나무, 3 돌, 4 기와, 5 유리와 물, 6 흙, 7 칠한 나무, 0 그 밖
const SOIL=new Set(['7d4828','a5653a','9b5d33','8a5230','b5754a','7a4526']),hsl={};
export function kindOf(c){if(SOIL.has(c.getHexString()))return 6;c.getHSL(hsl,T.SRGBColorSpace);const h=hsl.h*360,{s,l}=hsl;if(l>.86)return 7;if(s<.24&&l>.38)return 3;if(h>65&&h<172&&s>.2)return 1;if(h>172&&h<225&&s>.4&&l>.6)return 5;if(h>=14&&h<46&&l<.64&&l>.14)return 2;if((h<14||h>345)&&l<.68&&l>.3)return 4;return 0}

// 이어 붙는 무늬 하나. rg는 기울기, b는 거품 방울의 테두리, a는 구름무늬 값
const N=256;let tile=null;
function weave(){if(tile)return tile;const f=noise(9,6),v=new Float32Array(N*N),d=new Uint8Array(N*N*4),C=9,P=[];let a=31;const R=()=>(a=a*16807%2147483647)/2147483647;for(let i=0;i<C*C;i++)P.push([i%C+.15+.7*R(),Math.floor(i/C)+.15+.7*R()]);
  for(let y=0,i=0;y<N;y++)for(let x=0;x<N;x++,i++)v[i]=f(x/N,y/N,5);
  for(let y=0,i=0;y<N;y++)for(let x=0;x<N;x++,i++){const gx=v[y*N+(x+1)%N]-v[y*N+(x+N-1)%N],gy=v[(y+1)%N*N+x]-v[(y+N-1)%N*N+x],u=x/N*C,w=y/N*C,X=Math.floor(u),Y=Math.floor(w);let m=9,m2=9;
    for(let j=-1;j<2;j++)for(let k=-1;k<2;k++){const p=P[(Y+j+C)%C*C+(X+k+C)%C],q=Math.hypot(p[0]+(X+k<0?-C:X+k>=C?C:0)-u,p[1]+(Y+j<0?-C:Y+j>=C?C:0)-w);if(q<m){m2=m;m=q}else if(q<m2)m2=q}
    d[i*4]=128+Math.max(-127,Math.min(127,gx*2400));d[i*4+1]=128+Math.max(-127,Math.min(127,gy*2400));d[i*4+2]=255*Math.min(1,(m2-m)*1.25);d[i*4+3]=255*v[i]}
  return tile=d}
// 잔디 결: 가는 풀잎 수천 장을 이어지게 그린다
let turf=null;
function blades(){if(turf)return turf;const c=document.createElement('canvas'),S=512;c.width=c.height=S;const g=c.getContext('2d');g.fillStyle='#83b24a';g.fillRect(0,0,S,S);let a=77;const R=()=>(a=a*16807%2147483647)/2147483647;g.lineCap='round';
  for(let i=0;i<9000;i++){const x=R()*S,y=R()*S,q=R()*6.283,l=7+R()*13,k=i/9000,h=82+R()*20,s=40+R()*18,L=34+k*18+R()*10;g.strokeStyle=`hsl(${h} ${s}% ${L}%)`;g.lineWidth=1.4+R()*1.6;const dx=Math.cos(q)*l,dy=Math.sin(q)*l;for(const ox of x<20?[0,S]:x>S-20?[0,-S]:[0])for(const oy of y<20?[0,S]:y>S-20?[0,-S]:[0]){g.beginPath();g.moveTo(x+ox,y+oy);g.quadraticCurveTo(x+ox+dx*.6,y+oy+dy*.4,x+ox+dx,y+oy+dy);g.stroke()}}
  return turf=c}

const BUMP=(h,k)=>`\n{vec3 X=dFdx(vViewPosition),Y=dFdy(vViewPosition),R1=cross(Y,normal),R2=cross(normal,X);float d=dot(X,R1);vec3 gr=sign(d)*(dFdx(${h})*R1+dFdy(${h})*R2);normal=normalize(abs(d)*normal-${k}*gr);}`;
const HEAD='uniform float uTime,uCloud;uniform sampler2D uTile;varying vec3 vW;\n',CLOUD='diffuseColor.rgb*=1.-uCloud*smoothstep(.5,.66,texture2D(uTile,vW.xz*.011+vec2(uTime*.004,uTime*.0022)).a);';
const WORLD='\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvW=(modelMatrix*q).xyz;}';
export function createSkin(calm){
  const t=new T.DataTexture(weave(),N,N,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;
  const U={uSnow:{value:0},uSea:{value:new T.Color('#fff')},uSm:{value:new T.Vector3()},uTime:{value:0},uCloud:{value:0},uTile:{value:t}},lawn=new T.CanvasTexture(blades());lawn.wrapS=lawn.wrapT=T.RepeatWrapping;lawn.anisotropy=8;lawn.colorSpace=T.SRGBColorSpace;
  const patch=(m,key,f)=>{m.onBeforeCompile=q=>{Object.assign(q.uniforms,U);f(q)};m.customProgramCacheKey=()=>'skin-'+key;const own=m.clone;m.clone=function(){return patch(own.call(this),key,f)};return m};
  // 점 색으로 칠한 물건들
  const grain=m=>patch(m,'grain',q=>{
    q.vertexShader='attribute vec4 kd;varying vec4 vK;varying vec3 vT;uniform float uTime;varying vec3 vW;\n'+q.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
vT=position;vK=kd;
#ifdef USE_INSTANCING
{vec3 o=instanceMatrix[3].xyz;float g=step(.5,kd.w)*step(kd.w,1.5)*max(position.y,0.);transformed.x+=g*(sin(uTime*1.5+o.x*.6+o.z*.4)*.016+sin(uTime*3.7+position.x*7.+o.x)*.007);transformed.z+=g*sin(uTime*1.9+o.z*.7+position.z*6.)*.009;}
#endif`).replace('#include <project_vertex>','#include <project_vertex>'+WORLD);
    q.fragmentShader=HEAD+'varying vec4 vK;\n'+NOISE3+`vec4 sk(vec3 p,vec4 k,float e){float w=k.w;
 if(w<.5){float a=tn(p*6.);return vec4(a*.3,.97+.06*a,0.,0.);}
 if(w<1.5){float a=tn(p*8.),b=mix(.5,tn(p*27.),e);return vec4(a*.9+b*.7,.74+.34*a+.16*b,.1*b,0.);}
 if(w<2.5){float l=dot(p,k.xyz);vec3 q=p-k.xyz*l;float f=mix(.5,tn(q*62.+k.xyz*l*4.),e),g=tn(q*15.+k.xyz*l*1.5+3.),r=.5+.5*sin(g*26.);return vec4(f*.8+r*.35*e,.72+.26*f+.16*r*mix(.4,1.,e),.12*f,0.);}
 if(w<3.5){float a=tn(p*6.),b=mix(.5,tn(p*31.),e),c=1.-smoothstep(0.,.035,abs(tn(p*3.7+9.)-.5));return vec4(a*1.4+b*.9-c*1.1,.78+.26*a+.16*b-.2*c,.05,smoothstep(.5,.72,tn(p*4.+20.)));}
 if(w<4.5){float a=tn(p*7.),b=mix(.5,tn(p*38.),e);return vec4(a*.6+b*.6,.8+.22*a+.16*b,.14*b,0.);}
 if(w<5.5)return vec4(tn(p*5.+uTime*.6)*.5,1.,-.5,0.);
 if(w<6.5){float a=tn(p*11.),b=mix(.5,tn(p*36.),e);return vec4(a*2.+b*1.8,.6+.4*a+.34*b,.2,0.);}
 float f=mix(.5,tn(p*vec3(7.,44.,7.)),e),a=tn(p*3.);return vec4(f*.5,.91+.07*f+.06*a,.05*f,0.);}
`+q.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nvec4 ts=sk(vT,vK,1.-smoothstep(.007,.026,length(fwidth(vT))));diffuseColor.rgb*=pow(vec3(max(ts.y,.05)),vec3(1.,1.1,1.25));'+CLOUD)
     .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+ts.z,.06,1.);')
     .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{vec3 up=(viewMatrix*vec4(0.,1.,0.,0.)).xyz;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.23,.05)*ts.y,ts.w*.55*smoothstep(.45,.95,dot(normal,up)));}'+BUMP('ts.x','.0036'))});
  // 땅. lawn: 잔디, wide: 숲 바닥, dirt: 흙길
  const ground=(m,kind)=>{const SM=`
{float sl=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(diffuseColor.rgb,uSea*(uSm.y+sl*uSm.z),uSm.x*${kind=='dirt'?'.55':'1.'});}
if(uSnow>0.){float n1=texture2D(uTile,vW.xz*.082+.31).a,n2=texture2D(uTile,vW.xz*.21+.4).a,n3=texture2D(uTile,vW.xz*.71).a,n4=texture2D(uTile,vW.xz*2.3).a;
 float sn=n1*.6+n2*.34+n3*.05+n4*.02-(uSnow-1.),lv=${kind=='dirt'?'.56':kind=='wide'?'.44':'.505'};
 float frost=smoothstep(lv-.1,lv,sn),deep=smoothstep(lv,lv+.022,sn),lip=smoothstep(lv+.05,lv+.005,sn)*deep,shade=smoothstep(lv-.035,lv,sn)*(1.-deep);
 float puff=n3*.5+n4*.3+n2*.35;vec3 snow=mix(vec3(.47,.58,.74),vec3(.80,.85,.91),smoothstep(.36,.74,puff));snow*=1.-.16*lip;
 diffuseColor.rgb*=1.-.4*shade;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.70,.76,.82),frost*(1.-shade)*.5*smoothstep(.45,.62,n4*.65+n3*.35));diffuseColor.rgb=mix(diffuseColor.rgb,snow,deep);
 diffuseColor.rgb+=deep*.3*smoothstep(.74,.82,texture2D(uTile,vW.xz*4.3).a);gh=mix(gh,n2*5.+n3*3.2+n4*1.7,deep)+smoothstep(lv-.01,lv+.05,sn)*3.;}
`;if(kind!='dirt')m.map=lawn;m.color.set({lawn:'#ffffff',wide:'#9fb98c',dirt:'#dcbc80'}[kind]);return patch(m,'ground'+kind,q=>{
    q.vertexShader='varying vec3 vW;\n'+q.vertexShader.replace('#include <project_vertex>','#include <project_vertex>'+WORLD);
    q.fragmentShader='uniform vec3 uSea,uSm;uniform float uSnow;\n'+HEAD+q.fragmentShader.replace('#include <map_fragment>',kind=='dirt'?`vec4 a=texture2D(uTile,vW.xz*.16),b=texture2D(uTile,vW.xz*.9);float gh=a.a*.6+b.a*.7;diffuseColor.rgb*=.66+.4*a.a+.3*b.a;diffuseColor.rgb*=1.-.35*smoothstep(.82,.95,b.b)*step(.5,a.a);`
     :`vec4 a=texture2D(uTile,vW.xz*.037),b=texture2D(uTile,vW.xz*.13+.4);vec3 g1=texture2D(map,vW.xz*.235).rgb,g2=texture2D(map,vW.zx*vec2(.17,-.17)+.3).rgb;vec3 g=mix(g1,g2,smoothstep(.42,.58,b.a));float gh=dot(g,vec3(1.));diffuseColor.rgb*=g*mix(vec3(.82,.9,.8),vec3(1.16,1.1,.98),smoothstep(.3,.7,a.a))*(.88+.24*b.a);`)
     .replace('#include <color_fragment>','#include <color_fragment>\n'+SM+CLOUD).replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>'+BUMP('gh',kind=='dirt'?'.05':'.02'))})};
  // ---- 바다. 물가에서 떨어진 거리(d)로 깊이, 부서지는 파도, 물거품을 모두 정한다
  const SHORE='float shore(float x){return -15.1+.32*sin(x*.45+1.)+.2*sin(x*1.1);}\n';
  const sand=m=>patch(m,'sand',q=>{q.vertexShader='varying vec3 vW;\n'+q.vertexShader.replace('#include <project_vertex>','#include <project_vertex>'+WORLD);
    q.fragmentShader=HEAD+SHORE+q.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
float d=shore(vW.x)-vW.z;vec4 a=texture2D(uTile,vW.xz*.12),b=texture2D(uTile,vW.xz*1.3);float wet=smoothstep(-1.25,-.45,d+(a.a-.5)*.5),rip=.5+.5*sin(vW.z*9.+a.a*14.+sin(vW.x*.8));float gh=b.a*.7+rip*.3*(1.-wet)+a.a;
diffuseColor.rgb*=(.84+.2*a.a+.14*b.a+.05*rip)*mix(vec3(1.),vec3(.66,.6,.55),wet);`+CLOUD).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.3,wet);').replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>'+BUMP('gh','.035'))});
  const water=()=>patch(new T.MeshStandardMaterial({color:'#fff',roughness:.13,envMapIntensity:1.5,transparent:true,depthWrite:false,side:T.DoubleSide}),'water',q=>{
    q.vertexShader='uniform float uTime;varying vec3 vW;varying float vH;\n'+SHORE+`float roll(float d,float x){return fract(d*.27+uTime*.105+.2*sin(x*.33)+.12*sin(x*.13+2.));}
float hh(vec2 p){float d=shore(p.x)-p.y,r=roll(d,p.x),b=smoothstep(0.,.16,r)*smoothstep(.7,.16,r);return smoothstep(.2,1.6,d)*(b*.15*smoothstep(10.,4.,d)+smoothstep(2.,9.,d)*(.1+.055*sin(d*.95+uTime*.95+sin(p.x*.3))+.035*sin(p.x*.8+d*.6+uTime*1.25)));}\n`
     +q.vertexShader.replace('#include <beginnormal_vertex>','vec2 wp=position.xz;const float e=.18;vec3 objectNormal=normalize(vec3(hh(wp-vec2(e,0.))-hh(wp+vec2(e,0.)),2.*e,hh(wp-vec2(0.,e))-hh(wp+vec2(0.,e))));')
     .replace('#include <begin_vertex>','vec3 transformed=position;vH=hh(position.xz);transformed.y+=vH;').replace('#include <project_vertex>','#include <project_vertex>'+WORLD);
    q.fragmentShader=HEAD+'varying float vH;\n'+SHORE+q.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
vec2 w=vW.xz;float d=shore(w.x)-w.y;vec4 a=texture2D(uTile,w*.06+vec2(.004,.012)*uTime),b=texture2D(uTile,w*.17+vec2(-.013,.021)*uTime),c=texture2D(uTile,w*.47+vec2(.03,.026)*uTime);
float D=d+(a.a-.5)*2.2*smoothstep(1.,6.,d);
vec3 col=mix(vec3(.50,.86,.76),vec3(.10,.62,.68),smoothstep(0.,3.2,D));col=mix(col,vec3(.018,.33,.54),smoothstep(2.4,11.,D));col=mix(col,vec3(.008,.165,.36),smoothstep(9.,34.,D));
col*=.86+.3*b.a;col=mix(col,vec3(.16,.72,.72),clamp(vH*3.4,0.,.55));
float k1=texture2D(uTile,w*.13+uTime*.012).b,k2=texture2D(uTile,w*.13+vec2(.37,.11)-uTime*.014).b;col+=vec3(.5,.62,.5)*pow(1.-min(k1,k2),7.)*smoothstep(9.,1.2,d)*.55;
float r=fract(d*.27+uTime*.105+.2*sin(w.x*.33)+.12*sin(w.x*.13+2.)+(a.a-.5)*.16),lace=1.-c.b,cell=1.-texture2D(uTile,w*.24+vec2(.01,.03)*uTime).b;
float band=smoothstep(0.,.035,r)*smoothstep(.52,.03,r)*smoothstep(8.5,3.5,d+a.a*3.)*smoothstep(.0,.5,d);
float f=smoothstep(.95-band*1.05,1.16-band*.75,cell*.62+lace*.3+b.a*.32)*smoothstep(0.,.1,band);
float s=.34*sin(uTime*.62+sin(w.x*.31)*1.6)+.12*sin(w.x*1.3+uTime*.3)+(b.a-.5)*.5,ed=d+.32+s;
f=max(f,smoothstep(.16,.03,ed)*.95);f=max(f,smoothstep(1.05,.05,ed)*smoothstep(.42,.8,cell*.75+lace*.35));
float cap=texture2D(uTile,vec2(w.x*.09,w.y*.3)+vec2(.006,.03)*uTime).a;f=max(f,smoothstep(.6,.72,cap*.75+a.a*.2+(vH-.1)*1.1+c.a*.12)*smoothstep(7.,14.,d)*smoothstep(75.,24.,d)*(.18+.34*c.a));
f=clamp(f,0.,1.);diffuseColor.rgb=mix(col,vec3(.96,.985,1.),f);diffuseColor.a=smoothstep(0.,.05,ed)*mix(mix(.3,.97,smoothstep(-.2,3.4,D)),1.,f);`+CLOUD)
     .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.85,f);')
     .replace('#include <normal_fragment_maps>','{vec2 g=(a.rg-.5)*.32+(b.rg-.5)*.42+(c.rg-.5)*.34;g*=mix(.45,1.,smoothstep(0.,5.,d))*smoothstep(120.,20.,d)*(1.-f*.7);normal=normalize(normal+(viewMatrix*vec4(-g.x,0.,-g.y,0.)).xyz);}')});
  return{grain,ground,sand,water,U,tick(now){U.uTime.value=calm?3:now/1000%7200},dispose(){t.dispose();lawn.dispose()}}}

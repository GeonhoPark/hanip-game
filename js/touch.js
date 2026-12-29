// 살결: 두부의 숨구멍, 쌀알, 만두피의 밀가루, 옷감의 올처럼 가까이서 보이는 질감을 재질에 얹는다.
// 그림 파일 없이 물체 위의 자리로 계산해서 화면이 커져도 흐려지지 않는다. 멀어서 안 보일 만큼 작아지면 저절로 옅어져 반짝거리지 않는다
export const NOISE3=`varying vec3 vT;
float th(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float tn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(th(i),th(i+vec3(1,0,0)),f.x),mix(th(i+vec3(0,1,0)),th(i+vec3(1,1,0)),f.x),f.y),mix(mix(th(i+vec3(0,0,1)),th(i+vec3(1,0,1)),f.x),mix(th(i+vec3(0,1,1)),th(i+vec3(1,1,1)),f.x),f.y),f.z);}
float tc(vec3 x){vec3 i=floor(x-.5),f=x-i;float a=9.;for(int l=0;l<8;l++){vec3 g=vec3(float(l%2),float((l/2)%2),float(l/4));vec3 o=g+.2+.6*vec3(th(i+g),th(i+g+31.7),th(i+g+77.1))-f;a=min(a,dot(o,o));}return sqrt(a);}
`,NOISE='uniform vec3 uT;\n'+NOISE3;
// 돌려주는 값: x는 높이, y는 색 진하기(1이 원래 색), z는 거칠기 더하기, w는 붉은 기운
const KIND={
 // 두부: 폭신한 면에 크고 작은 숨구멍과 눌린 베 자국
 tofu:`float a=tn(p*3.),h=smoothstep(.74,.95,tn(p*9.)),k=smoothstep(.76,.95,tn(p*21.)),w=sin(p.x*30.)*sin(p.y*30.)*sin(p.z*30.+1.);return vec4(a*.9-h*1.1-k*.5+w*.16,.99+.03*(a-.5)-.06*h-.035*k,.08*h,0.);`,
 // 달걀 껍데기: 오돌토돌하고 옅은 점
 egg:`float a=tn(p*2.4),k=tn(p*42.),d=smoothstep(.8,.9,tn(p*vec3(9.,7.,9.)+4.));return vec4(k*.5,.98+.05*(a-.5)-.11*d,.1*k,.05*d);`,
 // 밥알이 촘촘히 붙은 면
 rice:`vec3 q=p*vec3(8.,6.4,8.)+tn(p*3.)*.9;float c=tc(q),h=1.-smoothstep(.1,.62,c);return vec4(h*3.,.86+.15*smoothstep(0.,.5,h),-.12*h,0.);`,
 // 만두피, 떡: 밀가루가 살짝 묻고 찐 자국
 dough:`float a=tn(p*2.6),b=tn(p*8.),k=tn(p*36.);return vec4(a*.7+b*.55+k*.2,.965+.06*(b-.4)+.035*k,.14*(b-.4),.02*a);`,
 // 갓 구운 빵: 기포와 노릇한 얼룩
 cake:`float a=tn(p*3.4),h=smoothstep(.66,.84,tn(p*17.)),k=tn(p*38.);return vec4(a*.6-h*1.3+k*.25,.95+.13*(a-.5)-.13*h,.1,.03*a);`,
 // 김: 가로결과 반점
 nori:`float f=tn(p*vec3(11.,46.,11.)),a=tn(p*6.),h=smoothstep(.68,.8,tn(p*21.));return vec4(f*.8+a*.7,.8+.32*a+.3*h,-.1*f,0.);`,
 // 새우: 결을 따라 흐르는 붉은 점
 shell:`float a=tn(p*4.),k=smoothstep(.6,.86,tn(p*vec3(15.,15.,7.)));return vec4(a*.6+k*.35,1.02-.16*k,.07*a,.08*k);`,
 // 윤기 나는 소스, 플라스틱: 잔물결
 gloss:`float a=tn(p*5.),k=tn(p*52.);return vec4(a*.35+k*.1,.98+.05*(a-.4),.09*k,0.);`,
 // 채소와 과일
 leaf:`float a=tn(p*7.),k=tn(p*30.);return vec4(a+k*.35,.86+.26*a,.12*k,0.);`,
 // 귤과 레몬 껍질: 촘촘한 기름구멍
 peel:`float c=tc(p*11.),h=1.-smoothstep(.12,.5,c),a=tn(p*2.5);return vec4(a*.5-h*1.15,.97+.06*(a-.5)-.07*h,.08*h,0.);`,
 // 코코넛 겉: 거친 올
 husk:`float f=tn(p*vec3(9.,9.,34.)),k=tn(p*vec3(26.,8.,26.));return vec4(f*1.6+k*1.2,.72+.34*f+.22*k,.1,0.);`,
 // 사람 살: 잔 숨구멍과 얼룩얼룩한 핏기
 skin:`float a=tn(p*2.2),b=tn(p*6.),k=tn(p*38.);return vec4(b*.3+k*.22,.975+.05*(b-.5),.13*k,.075*(a-.35));`,
 // 옷감: 느슨한 주름과 올
 cloth:`float a=tn(p*vec3(1.7,1.1,1.7)),b=tn(p*vec3(5.,2.4,5.)+a*2.),w=sin(p.x*92.)*sin(p.y*92.)+sin(p.z*92.)*sin(p.y*92.);return vec4(a*3.6+b*1.7+w*.1,.94+.1*b+.012*w,.05,0.);`,
 // 머리카락과 수염
 hair:`float s=tn(vec3(p.x*7.,p.y*58.+p.x*6.,p.z*20.)),a=tn(p*5.);return vec4(s*1.5+a*.4,.72+.62*s,-.12*s,.04*s);`,
 wood:`float a=tn(p*vec3(2.,.5,2.)*3.),r=sin((p.x*7.+p.z*5.+a*5.)*3.),k=tn(p*vec3(46.,3.,46.));return vec4(r*.25+k*.45,.86+.09*r+.12*k,.1*k,0.);`,
 metal:`float b=tn(p*vec3(4.,70.,4.)),a=tn(p*3.);return vec4(b*.18,.96+.08*b,.16*b+.1*(a-.5),0.);`};
// kind: 위의 이름. s는 무늬 촘촘함, b는 깊이. 같은 재질을 돌려준다
export function touch(m,kind,{s=1,b=1}={}){if(!KIND[kind]||m.userData.touch)return m;m.userData.touch=kind+s+'|'+b;
 m.onBeforeCompile=q=>{q.uniforms.uT={value:[s,b,0]};q.vertexShader='varying vec3 vT;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvT=position;');
  q.fragmentShader=NOISE+`vec4 tk(vec3 p){${KIND[kind]}}\n`+q.fragmentShader
   .replace('#include <color_fragment>','#include <color_fragment>\nfloat tf=1.-smoothstep(.018,.075,length(fwidth(vT))*uT.x);vec4 ts=mix(vec4(0.,1.,0.,0.),tk(vT*uT.x),tf);diffuseColor.rgb*=pow(vec3(max(ts.y,.05)),vec3(1.,1.15,1.35))*vec3(1.+ts.w,1.-ts.w*.7,1.-ts.w);')
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+ts.z,.05,1.);')
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{vec3 X=dFdx(vViewPosition),Y=dFdy(vViewPosition),R1=cross(Y,normal),R2=cross(normal,X);float d=dot(X,R1);vec3 gr=sign(d)*(dFdx(ts.x)*R1+dFdy(ts.x)*R2);normal=normalize(abs(d)*normal-uT.y*.0062*gr);}')};
 m.customProgramCacheKey=()=>'touch-'+kind;/* 복사해도 살결이 따라간다 */m.clone=function(){const c=Object.getPrototypeOf(this).clone.call(this);delete c.userData.touch;return touch(c,kind,{s,b})};return m}
// 볼연지: 가운데는 진하고 가장자리로 갈수록 살에 스민다
export function blush(m){m.transparent=true;m.depthWrite=false;m.userData.touch='blush';m.onBeforeCompile=q=>{q.vertexShader='varying vec3 vB,vC;\n'+q.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvB=normalMatrix*normal;vC=mvPosition.xyz;');
 q.fragmentShader='varying vec3 vB,vC;\n'+q.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.a*=.8*smoothstep(.12,.95,abs(dot(normalize(vB),normalize(vC))));')};m.customProgramCacheKey=()=>'blush';return m}

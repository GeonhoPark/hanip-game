// 계절마다의 빛깔. 나무, 지붕, 땅을 물들이고 겨울에는 위를 보는 면에 눈을 얹는다. 어느 계절인지는 js/season.js가 정한다
import * as T from '../../vendor/three.module.min.js';
export const FALL={spring:['#ffc3d6','#ffe3ec','#ff9dba'],summer:['#fff6b0'],autumn:['#e8612a','#f2a53a','#c9402a'],winter:['#ffffff']};
// ground가 겨울이면 그 위에 눈이 군데군데 쌓인다(skin.js의 uSnow)
export const LOOK={ // sky: 하늘과 안개, 얼마나. ground: 땅 빛깔 [색, 섞는 정도, 바탕 밝기, 결]
  spring:{sky:['#c4ecd0',.6],ground:['#b2e268',.35,.5,1.2]},
  summer:{sky:['#8fdcc8',.45],ground:['#6cc23c',.3,.4,1.3]},
  autumn:{sky:['#f3dcb0',.8],ground:['#d2b24e',.5,.46,1.35]},
  winter:{sky:['#d6e6f4',.92],ground:['#a9a27a',.78,.34,1.25]}};
// 나무 한 그루마다의 빛깔
export const LEAF={spring:{leafy:['#ffafca','#ffc6d8','#ff9fbe','#c9ee7c','#aee060'],bush:['#b9ea6a','#a2dc58','#ffc0d4'],bloom:['#c4ee78'],grove:['#ffc2d6','#b4e068','#a0d458','#c2ea78']},
  autumn:{leafy:['#f0642a','#f79a30','#ffc640','#dd4428','#f07a2c'],bush:['#f0a43a','#e07a30','#d8b048'],bloom:['#f2b442','#e8842f'],grove:['#e8742c','#f2a838','#d8502c','#c8a040']}};
const c=new T.Color(),h={},st=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
const memo=new Map();
export function tone(g,s,pale,snow=1){if(s=='summer'&&!pale)return g;const key=g.uuid+s+pale;if(memo.has(key))return memo.get(key);const q=g.clone(),C=q.attributes.color,N=q.attributes.normal;for(let i=0;i<C.count;i++){c.fromBufferAttribute(C,i);c.getHSL(h,T.SRGBColorSpace);const H=h.h*360,green=H>62&&H<172&&h.s>.18;
    if(green){if(pale)c.setHSL(.12,.1,Math.min(1,.45+h.l*1.05),T.SRGBColorSpace);else if(s=='autumn')c.setHSL((44-(H-60)*.12)/360,Math.min(1,h.s*1.1),h.l*1.12,T.SRGBColorSpace);else if(s=='spring')c.setHSL((H-8)/360,Math.min(1,h.s*1.05),Math.min(.8,h.l*1.18),T.SRGBColorSpace);else if(s=='winter')c.setHSL(150/360,h.s*.45,h.l*.95,T.SRGBColorSpace)}
    if(s=='winter'&&snow){const k=st(green?.05:.5,green?.6:.8,N.getY(i))*.95*snow;c.lerp(new T.Color('#f3f8ff'),k)}
    C.setXYZ(i,c.r,c.g,c.b)}memo.set(key,q);return q}

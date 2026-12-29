// 모형의 자리마다 다른 색을 칠한다: 연어의 흰 줄, 사과의 노란 결, 키위의 씨 둘레처럼 그림 없이 물든 색.
// f(x,y,z)는 [빨강, 초록, 파랑](0~255)을 돌려준다. js/farm/models.js의 merge가 이 색을 함께 합친다
import * as T from '../vendor/three.module.min.js';
const c=new T.Color();
export function dye(g,f){const p=g.attributes.position,a=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const q=f(p.getX(i),p.getY(i),p.getZ(i));c.setRGB(q[0]/255,q[1]/255,q[2]/255,T.SRGBColorSpace);a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b}g.setAttribute('color',new T.BufferAttribute(a,3));g.userData.dye=true;return g}

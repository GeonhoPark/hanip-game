// 풍경의 무늬를 그릴 때 함께 쓰는 얼룩과 섞기
import {noise,rgb,blend,st,mix} from '../../js/look.js';
export {rgb,blend,st,mix};
const nA=noise(41,4,4),nB=noise(77,8,8),nC=noise(19,5,3);
export const NF=(u,v,o)=>nA(u,v,o),NG=(u,v,o)=>nB(u,v,o),noiseSky=(u,v)=>nC(u,v,5),TAU=6.28319;
export const half=q=>st(-.012,.012,.25-Math.abs((q<.25?q+1:q)-.75));// 줄무늬의 반쪽. 경계가 부드럽다

// 맵 목록. 길은 track.js, 풍경은 stage.js와 land_*.js에 있다. path는 길 모양 그림, sky는 불러오는 동안의 바탕색
import {track} from './track.js';
const path=id=>{const{P}=track(id);return'M'+P.filter((_,i)=>i%10==0).map(p=>`${(p.x*.3+50).toFixed(1)} ${(p.z*.3+50).toFixed(1)}`).join('L')+'Z'};
export const MAPS=[['picnic','소풍 식탁','넓고 시원한 첫 코스','#9fdcf4'],['ice','빙수 산','얼음길이라 옆으로 쭉 미끄러져요','#a9d8f5'],['kitchen','한밤의 부엌','구불구불한 길에 토마토가 굴러다녀요','#1a2350']].map(([id,name,tip,sky],i)=>({id,name,tip,sky,hard:i+1,path:path(id)}));

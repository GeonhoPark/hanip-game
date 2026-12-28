// 맵 목록. 길은 track.js, 풍경은 stage.js와 land_*.js에 있다. path는 길 모양 그림, sky는 불러오는 동안의 바탕색
import {track} from './track.js';
import {COURSES} from './garage.js';
const path=id=>{const{P}=track(id);return'M'+P.filter((_,i)=>i%10==0).map(p=>`${(p.x*.3+50).toFixed(1)} ${(p.z*.3+50).toFixed(1)}`).join('L')+'Z'};
const SKY={picnic:'#9fdcf4',ice:'#a9d8f5',kitchen:'#1a2350'};
export const MAPS=COURSES.map(([id,name,tip],i)=>({id,name,tip,sky:SKY[id],hard:i+1,path:path(id)}));

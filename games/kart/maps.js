// 맵 목록. 길은 track.js, 풍경은 stage.js와 land_*.js에 있다. sketch는 난이도마다 다른 길 모양 그림, sky는 불러오는 동안의 바탕색
import {track} from './track.js';
import {COURSES} from './garage.js';
// 길 모양 그림. 큰길 뒤에 지름길을 더 가는 줄로 그리려고 따로 둔다. 큰 맵도 100칸 안에 들어오게 줄인다
const draw=(id,lv)=>{const{P,CUTS,N}=track(id,lv),X=P.map(p=>p.x),Z=P.map(p=>p.z),a=Math.min(...X),b=Math.max(...X),c=Math.min(...Z),d=Math.max(...Z),k=Math.min(.3,84/Math.max(b-a,d-c)),l=q=>q.filter((_,i)=>i%10==0).map(p=>`${((p.x-(a+b)/2)*k+50).toFixed(1)} ${((p.z-(c+d)/2)*k+50).toFixed(1)}`).join('L');return{path:'M'+l(P)+'Z',cut:CUTS.map(w=>'M'+l(w.P)).join(''),km:(N/1000).toFixed(1)+'km'}},made={};
export const sketch=(id,lv='easy')=>made[id+lv]||=draw(id,lv);
const SKY={picnic:'#9fdcf4',ice:'#a9d8f5',kitchen:'#1a2350',volcano:'#e88a5e',cloud:'#ffd3e6',galaxy:'#170a3c',sea:'#8fd4f8'};
export const MAPS=COURSES.map(([id,name,tip,hard])=>({id,name,tip,hard,sky:SKY[id]}));

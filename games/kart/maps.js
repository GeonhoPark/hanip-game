// 맵 목록. ready가 아닌 맵은 고르기 화면에서 구경만 할 수 있다. path는 길 모양 그림
import {P} from './track.js';
const path=l=>'M'+l.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join('L')+'Z';
export const MAPS=[{id:'picnic',name:'소풍 식탁',tip:'넓고 시원한 첫 코스',hard:1,ready:true,path:path(P.filter((_,i)=>i%12==0).map(p=>[p.x*.36+50,p.z*.36+50]))},
 {id:'ice',name:'빙수 산',tip:'얼음길이라 잘 미끄러져요',hard:2,path:'M20 74C10 52 34 50 30 32C26 14 50 10 58 24C66 38 50 44 60 54C70 64 78 44 88 56C96 70 84 86 66 82C48 78 34 92 20 74Z'},
 {id:'kitchen',name:'한밤의 부엌',tip:'좁은 길과 급한 굽이',hard:3,path:'M14 26C14 12 34 12 40 22C46 34 58 32 62 20C68 8 88 14 86 30C84 46 64 42 62 54C60 66 86 62 86 76C86 90 62 88 54 76C46 64 40 88 24 84C10 80 14 62 26 58C40 54 14 44 14 26Z'}];

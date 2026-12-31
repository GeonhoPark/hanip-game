// 카트에 타는 친구들, 탈것의 목록과 내가 고른 것. 3D를 쓰지 않아서 홈, 내 캐릭터 화면, 카트 로비가 함께 쓴다.
// 새 탈것은 RIDES에 한 줄, rides.js에 모습, r_<이름>.webp 그림을 더하면 로비와 내 캐릭터 화면에 저절로 나온다
import {tr} from '../../js/lang.js';
import {createTrial} from '../../js/candy.js';
export const CAST=[['tofu',tr('두부'),'#ff4b3a'],['mandu',tr('만두'),'#ff9d2e'],['shrimp',tr('새우튀김'),'#2f8cf0'],['pancake',tr('팬케이크'),'#8a5be0'],['kimbap',tr('김밥'),'#f0579a'],['tok',tr('주먹밥'),'#22a06b'],
 ['bung',tr('붕어빵'),'#d8431f'],['chef',tr('셰프 두부'),'#3f6fe8'],['fridge',tr('푸딩'),'#ffb02e'],['bento',tr('문어 소시지'),'#17a6a0'],['sushi',tr('초밥'),'#5a54d6'],['pang',tr('도시락'),'#c2343f'],['fruit',tr('완두콩'),'#7a4fd0']];
// stat: 속도, 가속, 회전, 드리프트(1~5). 공평하게 합은 모두 12
export const RIDES=[
 {id:'box',name:tr('도시락 카트'),tip:tr('모난 데 없이 골고루 좋아요'),stat:[3,3,3,3],col:'#ff4b3a'},
 {id:'pot',name:tr('냄비 버기'),tip:tr('무겁지만 드리프트가 시원해요'),stat:[4,2,2,4],col:'#2f8cf0'},
 {id:'banana',name:tr('바나나 로켓'),tip:tr('가장 빠른 대신 돌기 어려워요'),stat:[5,3,2,2],col:'#ffd02e'},
 {id:'donut',name:tr('도넛 범퍼'),tip:tr('굽은 길에서 날쌔요'),stat:[2,3,4,3],col:'#ff7fae'}];
export const STATS=[tr('속도'),tr('가속'),tr('회전'),tr('드리프트')];
// 겉모습만 바꾸는 카트 스킨(looks.js). 성능은 고른 카트 그대로다. 방에는 차례 번호로 알리므로 순서를 바꾸지 않고 뒤에만 더한다
export const LOOKS=['ship','pumpkin','saucer','cake'];
export const looksOf=(store=here)=>{const t=createTrial(store);return LOOKS.filter(k=>t.has('kart_'+k))};
export const rideOf=id=>RIDES.find(r=>r.id==id)||RIDES[0];
const here={get:k=>{try{return localStorage.getItem(k)}catch{return null}}};
// 지금 고른 캐릭터와 탈것. 색은 탈것마다 정해져 있다
export function myKart(store=here){const of=(k,l,d)=>l.includes(store.get(k))?store.get(k):d,who=of('kart-who',CAST.map(c=>c[0]),'tofu'),ride=of('kart-ride',RIDES.map(r=>r.id),'box');return{who,ride,color:rideOf(ride).col,look:of('kart-look',looksOf(store),'')}}
// 하나를 바꾼다(who, ride, look)
export function setKart(store,k,v){store.set('kart-'+k,v)}
// 맵 [이름표, 이름, 설명, 별(1~5, 난이도)]과 경주 방식의 이름. 별이 많을수록, 난이도가 높을수록 길고 복잡하다. 길은 track.js, 로비의 그림은 maps.js
export const COURSES=[['picnic',tr('소풍 식탁'),tr('넓고 시원한 첫 코스'),1],['ice',tr('빙수 산'),tr('얼음길이라 옆으로 쭉 미끄러져요'),2],['kitchen',tr('한밤의 부엌'),tr('구불구불한 길에 토마토가 굴러다녀요'),3],['volcano',tr('떡볶이 화산'),tr('꼭대기까지 올라 국물 강을 뛰어넘어요'),4],['cloud',tr('솜사탕 하늘'),tr('하늘에 뜬 길, 다리와 점프대가 있어요'),4],['galaxy',tr('별사탕 은하'),tr('블랙홀에 빨려 들면 다른 세상이 나와요'),5],['sea',tr('용궁 바다'),tr('소용돌이를 지나 깊은 바닷속까지 달려요'),5]];
export const WAYS=[['item',tr('간식전'),tr('꾸러미를 먹고 고추와 완두콩으로 뒤집어요')],['speed',tr('질주전'),tr('아이템 없이, 드리프트로 부스터를 모아요')]];
// 함께 달리는 방의 맵. 방장이 고르지 않는 빠른 시작에서는 출발할 때 정해진 씨앗(seed)으로 모두 같은 맵을 고른다. 아직 모르면 null
export const courseOf=m=>COURSES.find(c=>c[0]==m.map)||(m.quick?m.seed?COURSES[(m.seed>>>0)%COURSES.length]:null:COURSES[0]);
// 방에 알리는 내 카트: 캐릭터,탈것,겉모습 번호(0은 기본 모습). 예전 버전은 끝의 번호를 읽지 않아서 기본 모습으로 보인다. 받은 글은 아는 것만 쓴다
export const kartCode=k=>[k.who,k.ride,LOOKS.indexOf(k.look)+1].join();
export function readKart(s){const[w,r,n]=String(s||'').split(','),who=CAST.some(c=>c[0]==w)?w:'tofu',ride=rideOf(r).id;return{who,ride,color:rideOf(ride).col,look:LOOKS[n-1]||''}}

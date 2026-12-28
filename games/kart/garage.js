// 카트에 타는 친구들, 탈것, 색의 목록과 내가 고른 것. 3D를 쓰지 않아서 홈, 내 캐릭터 화면, 카트 로비가 함께 쓴다.
// 새 탈것은 RIDES에 한 줄, rides.js에 모습, r_<이름>.webp 그림을 더하면 로비와 내 캐릭터 화면에 저절로 나온다
export const CAST=[['tofu','두부','#ff4b3a'],['mandu','만두','#ff9d2e'],['shrimp','새우튀김','#2f8cf0'],['pancake','팬케이크','#8a5be0'],['kimbap','김밥','#f0579a'],['tok','주먹밥','#22a06b']];
// stat: 속도, 가속, 회전, 드리프트(1~5). 공평하게 합은 모두 12
export const RIDES=[
 {id:'box',name:'도시락 카트',tip:'모난 데 없이 골고루 좋아요',stat:[3,3,3,3],col:'#ff4b3a'},
 {id:'pot',name:'냄비 버기',tip:'무겁지만 드리프트가 시원해요',stat:[4,2,2,4],col:'#2f8cf0'},
 {id:'banana',name:'바나나 로켓',tip:'가장 빠른 대신 돌기 어려워요',stat:[5,3,2,2],col:'#ffd02e'},
 {id:'donut',name:'도넛 범퍼',tip:'굽은 길에서 날쌔요',stat:[2,3,4,3],col:'#ff7fae'}];
export const STATS=['속도','가속','회전','드리프트'],PAINT=['#ff4b3a','#ff9d2e','#ffd02e','#22a06b','#2f8cf0','#8a5be0','#f0579a','#fff4dc'],HUES=['빨강','주황','노랑','초록','파랑','보라','분홍','크림'];
export const rideOf=id=>RIDES.find(r=>r.id==id)||RIDES[0];
const here={get:k=>{try{return localStorage.getItem(k)}catch{return null}}};
// 지금 고른 캐릭터, 탈것, 색. 색을 따로 고르지 않았으면(paint가 빈 글) 탈것의 색이다
export function myKart(store=here){const of=(k,l,d)=>l.includes(store.get(k))?store.get(k):d,who=of('kart-who',CAST.map(c=>c[0]),'tofu'),ride=of('kart-ride',RIDES.map(r=>r.id),'box'),paint=of('kart-paint',PAINT,'');return{who,ride,paint,color:paint||rideOf(ride).col}}
// 하나를 바꾼다. 탈것을 바꾸면 그 탈것의 색으로 돌아간다
export function setKart(store,k,v){if(k=='ride')store.set('kart-paint','');store.set('kart-'+k,v)}
// 맵 [이름표, 이름, 설명, 별(1~5, 난이도)]과 경주 방식의 이름. 별이 많을수록 길고 복잡하다. 길은 track.js, 로비의 그림은 maps.js
export const COURSES=[['picnic','소풍 식탁','넓고 시원한 첫 코스',1],['ice','빙수 산','얼음길이라 옆으로 쭉 미끄러져요',2],['kitchen','한밤의 부엌','구불구불한 길에 토마토가 굴러다녀요',3],['volcano','떡볶이 화산','꼭대기까지 올라 국물 강을 뛰어넘어요',4],['cloud','솜사탕 하늘','하늘에 뜬 길, 다리와 점프대가 있어요',4],['galaxy','별사탕 은하','블랙홀에 빨려 들면 다른 세상이 나와요',5],['sea','용궁 바다','소용돌이를 지나 깊은 바닷속까지 달려요',5]];
export const WAYS=[['item','아이템전','꾸러미를 먹고 고추와 완두콩으로 뒤집어요'],['speed','스피드전','아이템 없이, 드리프트로 부스터를 모아요']];
// 함께 달리는 방의 맵. 방장이 고르지 않는 빠른 시작에서는 출발할 때 정해진 씨앗(seed)으로 모두 같은 맵을 고른다. 아직 모르면 null
export const courseOf=m=>COURSES.find(c=>c[0]==m.map)||(m.quick?m.seed?COURSES[(m.seed>>>0)%COURSES.length]:null:COURSES[0]);
// 방에 알리는 내 카트: 캐릭터,탈것,색 번호(0은 탈것의 색). 받은 글은 아는 것만 쓴다
export const kartCode=k=>[k.who,k.ride,PAINT.indexOf(k.paint)+1].join();
export function readKart(s){const[w,r,p]=String(s||'').split(','),who=CAST.some(c=>c[0]==w)?w:'tofu',ride=rideOf(r).id,paint=PAINT[p-1]||'';return{who,ride,paint,color:paint||rideOf(ride).col}}

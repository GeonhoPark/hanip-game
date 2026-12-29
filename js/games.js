// 미니게임 목록. 새 게임은 games/<id>/game.js(js/kit.js의 createGame 사용)와 face.webp를 만들고, js/chars.js에 캐릭터를, 여기에 한 줄을 추가하면 됩니다.
// kind: 게임 탭에서 고르는 종류. 새 종류를 적으면 버튼이 저절로 생긴다. duo: 친구와 하기 좋은 게임, fresh: 해보기 전까지 NEW를 붙일 새 게임, solo: 아직 혼자서만 하는 게임(친구 방의 게임 목록에 안 나온다), off: 잠시 숨긴 게임. 지우면 다시 나온다
// hand: 게임 탭의 창(js/peek.js)에 보일 조작 한 줄. 새 게임은 art/s_(카드 장면), p_(창의 첫 그림), v_(창의 영상)도 만든다(tests/mock/film). panel: 카드와 창의 바탕색. 없으면 마지막 색
// colors: 하늘, 먼 언덕, 앞 언덕, 제목, 제목 그림자
import {tr} from './lang.js';
import {bestKey,modesOf,modeName} from './rules.js';
// 게임 하나의 순위표들. 경주 방식과 맵이 여럿이면 방식+맵마다 따로다(kart, kartspeedice)
export const boardsOf=g=>g.ways?g.maps.flatMap(m=>g.ways.map(w=>w[0]+m[0])):[g.id];
// 순위표가 여럿인 게임은 그 가운데 가장 높은 점수
const record=(id,more,s,k)=>Math.max(...boardsOf({id,...more}).map(b=>+s.get(bestKey(b,k))||0));
const g=(id,kind,title,tag,colors,more)=>({id,kind,title,tag,colors,...more,face:`games/${id}/face.webp`,load:()=>import(`../games/${id}/game.js`),
  // 기록이 있는 가장 어려운 난이도
  top:s=>modesOf(id).reverse().map(k=>[modeName(k),record(id,more,s,k)]).find(x=>x[1]),
  best:s=>modesOf(id).map(k=>[modeName(k),record(id,more,s,k)]).filter(x=>x[1]).map(([n,v])=>`${n} ${v.toLocaleString()}`.trim()).join(', ')});
// 숨긴 게임까지 모두. 기록과 순위, 관리자 화면은 이것을 쓴다. 게임 탭과 방의 게임 목록에 이 차례로 나온다
export const all=[
  g('tofu',tr('피하기'),tr('두부 살려!'),tr('셰프의 칼질을 피해 버티기'),['#ff5a45','#ff7a5c','#ffb547','#e3301d','#a92a1b'],{hand:tr('화면을 끌어서 빨간 줄을 피해요')}),
  g('mandu',tr('대결'),tr('만두 밀치기'),tr('통통 부딪쳐 찜기 밖으로!'),['#e8573a','#f07a55','#ffd08a','#c23318','#8a2413'],{hand:tr('끌어서 움직이고, 돌진 단추로 밀어내요'),duo:true,fresh:true}),
  g('chef',tr('대결'),tr('셰프는 바로 너!'),tr('이번엔 내가 셰프, 두부를 썰어라'),['#1f8fa8','#3fb0c4','#ffe0a0','#0f6d84','#0a4c5e'],{hand:tr('끌어서 칼을 옮기고, 썰기 단추로 썰어요'),duo:true,fresh:true}),
  g('pang',tr('맞추기'),tr('한입 팡'),tr('셋을 나란히 맞추면 팡팡 터져요'),['#ffc22e','#ffd668','#8ed66a','#d2451e','#8a2f12'],{hand:tr('옆 칸으로 밀어서 셋을 맞춰요'),solo:true,fresh:true}),
  g('tok',tr('맞추기'),tr('한입 톡톡'),tr('국자로 톡 던져 셋을 붙이면 냠냠'),['#ff8f7a','#ffa98a','#9ad672','#c8354f','#7d1f3c'],{hand:tr('끌어서 겨누고 손을 떼면 날아가요'),solo:true,fresh:true}),
  g('bento',tr('퍼즐'),tr('한입 도시락'),tr('칸마다 쏙쏙, 빈틈없이 담아 봐요'),['#ff9a4a','#ffb673','#ffe08a','#d8431f','#8a2a10'],{hand:tr('음식을 끌어서 담고, 톡 누르면 돌아가요'),solo:true,fresh:true}),
  g('sushi',tr('맞추기'),tr('한입 초밥'),tr('같은 초밥 셋을 모아 손님께 척척'),['#2f7fc4','#55a0dc','#ffc98a','#d8402a','#16466f'],{hand:tr('벨트의 초밥을 톡 눌러 셋을 모아요'),solo:true,fresh:true}),
  g('fruit',tr('쌓기'),tr('한입 뭉치기'),tr('같은 음식을 뭉쳐 특대 도시락까지'),['#ff7f9c','#ffa0b6','#b6e48a','#d42a55','#8c1840'],{hand:tr('좌우로 끌어 자리를 잡고 손을 떼면 떨어져요'),solo:true,fresh:true}),
  g('bung',tr('슈팅'),tr('한입 비행대'),tr('붕어빵이 팥알을 쏘며 대장까지'),['#3f9fe8','#6fbdf4','#9ad672','#d8431f','#1c5a96'],{hand:tr('끌어서 날고, 위험하면 황금 단추로 필살기'),solo:true,fresh:true,pick:true}),
  g('kart',tr('달리기'),tr('한입 레이스'),tr('별 다섯 난이도까지 맵 일곱 개'),['#38a9e8','#63c2f2','#9ad672','#d8351f','#8a2413'],{hand:tr('좌우로 밀어 달리고, 코너에서는 DRIFT를 눌러요'),panel:'#34219a',duo:true,fresh:true,ways:[['kart',tr('간식전')],['kartspeed',tr('질주전')]],maps:[['',tr('소풍 식탁')],['ice',tr('빙수 산')],['kitchen',tr('한밤의 부엌')],['volcano',tr('떡볶이 화산')],['cloud',tr('솜사탕 하늘')],['galaxy',tr('별사탕 은하')],['sea',tr('용궁 바다')]]}),
  g('kimbap',tr('달리기'),tr('김밥 말이 런'),tr('굴러가며 재료를 모아 김밥 한 줄'),['#22a07a','#3cb88f','#ffe08a','#0f7a5a','#0a5540'],{hand:tr('좌우로 밀어서 재료는 먹고 고추는 피해요')}),
  g('pancake',tr('쌓기'),tr('팬케이크 탑'),tr('딱 맞춰 톡톡, 어디까지 쌓을까'),['#ff86a6','#ffa3bb','#ffe08e','#d63a6a','#9c2650'],{hand:tr('팬케이크가 탑 위에 왔을 때 톡 눌러요')}),
  g('shrimp',tr('달리기'),tr('새우튀김 점프'),tr('끓는 기름 위를 폴짝폴짝'),['#4f66dc','#6f85ee','#ffc55c','#e2502b','#2b388c'],{hand:tr('튀김 조각이 앞에 왔을 때 톡 눌러 뛰어요')}),
  g('fridge',tr('달리기'),tr('냉장고 습격'),tr('셰프 몰래 살금살금, 멈춰!'),['#6a4fc4','#8a72dc','#9fe0e6','#5a3bb8','#3b2680'],{hand:tr('위로 끌어 달리고, 셰프가 돌아보면 손을 떼요'),duo:true,fresh:true}),
  g('egg',tr('피하기'),tr('계란 탈출'),tr('프라이팬에 잡히기 전에 데굴데굴'),['#3fb0e8','#63c3f2','#ffd75e','#1673b3','#14598a'],{off:true}),
  g('tteok',tr('피하기'),tr('떡볶이 숨바꼭질'),tr('젓가락을 피해 국물 속으로 쏙'),['#ff9d2b','#ffb54d','#ff6a45','#d8400f','#94300c'],{off:true}),
];
// 모든 순위표 이름
export const boards=all.flatMap(boardsOf);
// 화면에 나오는 게임. 시험할 때만 all-games를 켜서 숨긴 게임도 연다
const every=()=>{try{return typeof document!='undefined'&&localStorage.getItem('all-games')=='1'}catch{return false}};
export const games=every()?all:all.filter(g=>!g.off);

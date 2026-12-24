// 미니게임 목록. 새 게임은 games/<id>/game.js(js/kit.js의 createGame 사용)와 face.webp를 만들고, js/chars.js에 캐릭터를, 여기에 한 줄을 추가하면 됩니다.
// colors: 하늘, 먼 언덕, 앞 언덕, 제목, 제목 그림자
const g=(id,title,tag,colors)=>({id,title,tag,colors,face:`games/${id}/face.webp`,load:()=>import(`../games/${id}/game.js`),
  // 기록이 있는 가장 어려운 난이도
  top:s=>[['Hard','hard'],['Normal','normal'],['Easy','easy']].map(([n,k])=>[n,+s.get((id=='tofu'?'tofu-best-':id+'-best-')+k)||0]).find(x=>x[1]),
  best:s=>[['Easy','easy'],['Normal','normal'],['Hard','hard']].map(([n,k])=>[n,+s.get((id=='tofu'?'tofu-best-':id+'-best-')+k)||0]).filter(x=>x[1]).map(([n,v])=>`${n} ${v.toLocaleString()}`).join(', ')});
export const games=[
  g('tofu','두부 살려!','셰프의 칼질을 피해 버티기',['#ff5a45','#ff7a5c','#ffb547','#e3301d','#a92a1b']),
  g('egg','계란 탈출','프라이팬에 잡히기 전에 데굴데굴',['#3fb0e8','#63c3f2','#ffd75e','#1673b3','#14598a']),
  g('kimbap','김밥 말이 런','굴러가며 재료를 모아 김밥 한 줄',['#22a07a','#3cb88f','#ffe08a','#0f7a5a','#0a5540']),
  g('pancake','팬케이크 탑','딱 맞춰 톡톡, 어디까지 쌓을까',['#ff86a6','#ffa3bb','#ffe08e','#d63a6a','#9c2650']),
  g('tteok','떡볶이 숨바꼭질','젓가락을 피해 국물 속으로 쏙',['#ff9d2b','#ffb54d','#ff6a45','#d8400f','#94300c']),
  g('shrimp','새우튀김 점프','끓는 기름 위를 폴짝폴짝',['#4f66dc','#6f85ee','#ffc55c','#e2502b','#2b388c']),
];

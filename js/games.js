// 미니게임 목록. 새 게임은 games/<id>/game.js(js/kit.js의 createGame 사용)와 poster.jpg를 만들고 여기에 한 줄을 추가하면 됩니다.
const g=(id,title,tag)=>({id,title,tag,poster:`games/${id}/poster.jpg`,load:()=>import(`../games/${id}/game.js`),
  best:s=>[['Easy','easy'],['Normal','normal'],['Hard','hard']].map(([n,k])=>[n,+s.get((id=='tofu'?'tofu-best-':id+'-best-')+k)||0]).filter(x=>x[1]).map(([n,v])=>`${n} ${v.toLocaleString()}`).join(', ')});
export const games=[
  g('tofu','두부 살려!','셰프의 칼질을 피해 도마 위에서 버티기'),
  g('egg','계란 탈출','프라이팬에 잡히기 전에 데굴데굴'),
  g('kimbap','김밥 말이 런','굴러가며 재료를 모아 김밥 한 줄'),
  g('pancake','팬케이크 탑','딱 맞춰 톡톡, 어디까지 쌓을까'),
  g('tteok','떡볶이 숨바꼭질','젓가락을 피해 국물 속으로 쏙'),
  g('shrimp','새우튀김 점프','끓는 기름 위를 폴짝폴짝'),
];

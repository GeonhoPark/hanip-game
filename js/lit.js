// 단추 둘레를 시계 방향으로 도는 빛. 색과 빠르기는 glass.css의 .lit에 있다. 화면 움직임을 줄였으면 돌지 않는다
export const lit=b=>{for(const c of['lit glow','lit']){const e=document.createElement('i');e.className=c;e.setAttribute('aria-hidden','true');e.append(document.createElement('i'));b.prepend(e)}return b};

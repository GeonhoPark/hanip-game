// 지금 계절. 서울 달력으로 봄 3~5월, 여름 6~8월, 가을 9~11월, 겨울 12~2월이다. 한입타운 둘레와 친구 탭의 풍경이 따라 바뀐다
// 시험하거나 미리 볼 때는 localStorage.season에 spring, summer, autumn, winter 가운데 하나를 적는다
export const SEASONS=['winter','spring','summer','autumn'];
export const seasonOf=t=>SEASONS[Math.floor((new Date(t+324e5).getUTCMonth()+1)/3)%4];
export const season=(t=Date.now())=>{try{const s=localStorage.getItem('season');if(SEASONS.includes(s))return s}catch{}return seasonOf(t)};

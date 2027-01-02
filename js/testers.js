// 시험하는 계정. 한입타운 동전을 처음 한 번 5만 개로 맞춰 준다(app.js의 fund). 그 뒤로는 보통 계정처럼 쓰면 줄어든다. 계정 번호 대신 되돌릴 수 없는 표시만 적는다: sha256('hanip-tester:'+번호)의 앞 24글자
// 빼려면 줄을 지운다. 가진 동전은 그대로 남는다
export const FUND=50000;
const MARKS=['eb3a05e39ac316524cd96e26','0651a28e87df7082f4be358f'];
export async function tester(uid){if(!uid)return false;try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('hanip-tester:'+uid));return MARKS.includes([...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('').slice(0,24))}catch{return false}}

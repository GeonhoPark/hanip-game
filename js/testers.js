// 시험하는 계정. 한입타운 동전을 처음 한 번 5만 개로 맞춰 준다(app.js의 fund). 그 뒤로는 보통 계정처럼 쓰면 줄어든다. 계정 번호 대신 되돌릴 수 없는 표시만 적는다: sha256('hanip-tester:'+번호)의 앞 24글자
// 빼려면 줄을 지운다. 가진 동전은 그대로 남는다
export const FUND=50000;
// 시험 계정의 한입타운 별사탕 물건(꾸미기와 집)을 처음부터 다시 시험할 때 1 올린다. 계정마다 한 번 비운다. 동전, 별사탕, 카트, 스킨은 그대로 둔다. 비우기 전 모습은 그 기기의 gem-before에 남는다
export const ROUND=1;
const MARKS=['eb3a05e39ac316524cd96e26','0651a28e87df7082f4be358f'];
export async function tester(uid){if(!uid)return false;try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('hanip-tester:'+uid));return MARKS.includes([...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('').slice(0,24))}catch{return false}}

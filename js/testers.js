// 시험하는 계정. 한입타운 동전이 줄지 않는다. 계정 번호 대신 되돌릴 수 없는 표시만 적는다: sha256('hanip-tester:'+번호)의 앞 24글자
// 빼려면 줄을 지운다. 저장된 동전 수는 그대로라서 예전 동전으로 돌아간다
const MARKS=['eb3a05e39ac316524cd96e26','0651a28e87df7082f4be358f'];
export async function tester(uid){if(!uid)return false;try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('hanip-tester:'+uid));return MARKS.includes([...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('').slice(0,24))}catch{return false}}

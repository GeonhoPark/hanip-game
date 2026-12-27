// 닉네임은 로그인한 사람끼리 겹치지 않는다. Firestore의 names/<이름표> {uid}에 주인을 적어 둔다.
// 띄어쓰기와 영어 대소문자만 다른 이름은 같은 이름으로 본다. firestore.rules의 nameKey와 같아야 한다
export const nameKey=n=>'~'+String(n??'').replace(/[A-Z]/g,c=>c.toLowerCase()).replace(/ /g,'').replace(/\//g,'|');
// 한 방에 같은 이름이 있으면(로그인하지 않은 사람) 뒷자리 사람에게 숫자를 붙인다. 자리 순서로 정하므로 모든 휴대폰에서 똑같이 보인다
export function apart(players){const seen=new Set();for(const s of Object.keys(players).sort((a,b)=>a-b)){const p=players[s];let n=p.nick;for(let i=2;seen.has(nameKey(n));i++)n=[...p.nick].slice(0,8).join('')+' '+i;seen.add(nameKey(n));p.nick=n}return players}

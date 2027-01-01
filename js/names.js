// 닉네임은 로그인한 사람끼리 겹치지 않는다. Firestore의 names/<이름표> {uid}에 주인을 적어 둔다.
// 띄어쓰기와 영어 대소문자만 다른 이름은 같은 이름으로 본다. firestore.rules의 nameKey와 같아야 한다
export const nameKey=n=>'~'+String(n??'').replace(/[A-Z]/g,c=>c.toLowerCase()).replace(/ /g,'').replace(/\//g,'|');
// 닉네임의 길이는 칸으로 센다. 영어, 숫자, 띄어쓰기는 1칸, 한글, 일본어, 한자는 2칸이고 16칸까지다(한글 8글자, 영어 16글자).
// 새로 정하는 닉네임은 한글, 일본어, 한자, 영어, 숫자만 쓴다. 규칙이 생기기 전에 정한 닉네임(10글자, 띄어쓰기, 이모지)은 바꿀 때까지 그대로 보여준다
export const CELLS=16,cells=s=>[...s].reduce((n,c)=>n+(/[ -~]/.test(c)?1:2),0);
export const cut=(s,max)=>{let n=0,r='';for(const c of s){n+=cells(c);if(n>max)break;r+=c}return r};
const GOOD=/[A-Za-z0-9가-힣ㄱ-ㅎㅏ-ㅣぁ-ゖァ-ヺー々〇\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/;
// 적은 글을 쓸 수 있는 닉네임으로 고친다. odd: 못 쓰는 글자를 뺐는지, long: 넘쳐서 잘랐는지. 전각 영어와 반각 가타카나는 보통 글자로 바꾼다
export function fit(s){const a=[...String(s??'').normalize('NFC').replace(/[\uff01-\uff9f]+/g,t=>t.normalize('NFKC'))],b=a.filter(c=>GOOD.test(c)).join(''),nick=cut(b,CELLS);return{nick,odd:b.length<a.join('').length,long:nick!=b}}
// 한글을 적는 중인지. 천지인 자판은 모음을 점(ㆍ)으로 만들고, 자판이 글자를 조합하는 동안 잠깐 넘칠 수 있다. 한글로 끝나고 두 글자까지만 넘칠 때다
export const building=s=>{const t=String(s??'').replace(/[ㆍᆢ·‥ᆞ]+$/,''),f=fit(t);return !f.odd&&/[가-힣ㄱ-ㅎㅏ-ㅣ]$/.test(t)&&(t!=s||f.long)&&cells(t)<=CELLS+4};
// 한 방에 같은 이름이 있으면(로그인하지 않은 사람) 뒷자리 사람에게 숫자를 붙인다. 자리 순서로 정하므로 모든 휴대폰에서 똑같이 보인다
export function apart(players){const seen=new Set();for(const s of Object.keys(players).sort((a,b)=>a-b)){const p=players[s];let n=p.nick;for(let i=2;seen.has(nameKey(n));i++)n=cut(p.nick,CELLS)+' '+i;seen.add(nameKey(n));p.nick=n}return players}

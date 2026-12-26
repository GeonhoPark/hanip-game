// 친구 자료의 모양. 화면(friends.js), 탈퇴(account.js), 확인 서버(server/worker.js)가 함께 쓴다.
//  codes/<친구 코드>  {uid, nick}           코드를 아는 사람이 신청할 때 본다
//  cards/<사용자>     {code}                내 코드. 나만 본다
//  pairs/<둘의 번호>  {users, by, ok, nicks, code}  신청(ok:false)이거나 친구(ok:true). 둘만 본다
export const FRIENDS=50;
// 헷갈리는 글자(0, 1, I, O)는 뺐다
const ABC='23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
export const newCode=()=>[...crypto.getRandomValues(new Uint8Array(8))].map(x=>ABC[x%32]).join('');
export const cleanCode=s=>String(s??'').toUpperCase().replace(/[^0-9A-Z]/g,'').slice(0,8);
export const goodCode=c=>c.length==8&&[...c].every(x=>ABC.includes(x));
export const showCode=c=>c.slice(0,4)+' '+c.slice(4);
export const pairOf=(a,b)=>a<b?a+'_'+b:b+'_'+a;
export const pairsOf=uid=>({structuredQuery:{from:[{collectionId:'pairs'}],where:{fieldFilter:{field:{fieldPath:'users'},op:'ARRAY_CONTAINS',value:{stringValue:uid}}},limit:300}});
// 탈퇴할 때 함께 지울 친구 자료의 이름들. ask(끝 주소, 보낼 것)은 Firestore에 물어보는 함수다
export async function socialDocs(uid,root,ask){const[p,c]=await Promise.all([ask(root+':runQuery',pairsOf(uid)),ask(root+':batchGet',{documents:[`${root}/cards/${uid}`]})]),code=c[0]?.found?.fields?.code?.stringValue;
  return[...p.filter(x=>x.document).map(x=>x.document.name),`${root}/cards/${uid}`,...code?[`${root}/codes/${code}`]:[]]}

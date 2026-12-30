// 친구 자료의 모양. 화면(friends.js), 탈퇴(account.js), 확인 서버(server/worker.js)가 함께 쓴다.
//  codes/<친구 코드>  {uid, nick}           코드를 아는 사람이 신청할 때 본다
//  cards/<사용자>     {code}                내 코드. 나만 본다
//  invites/<새로 온 사람>  {by, code, n}  초대 링크로 처음 가입한 사람(invites.js). 둘만 본다
//  pairs/<둘의 번호>  {users, by, ok, nicks, code(코드로 신청했을 때만), waves, faces}  신청(ok:false)이거나 친구(ok:true). 둘만 본다. waves는 서로의 항구에 손을 흔든 날
export const FRIENDS=50;
// 헷갈리는 글자(0, 1, I, O)는 뺐다
const ABC='23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
export const newCode=()=>[...crypto.getRandomValues(new Uint8Array(8))].map(x=>ABC[x%32]).join('');
export const cleanCode=s=>String(s??'').toUpperCase().replace(/[^0-9A-Z]/g,'').slice(0,8);
export const goodCode=c=>c.length==8&&[...c].every(x=>ABC.includes(x));
export const showCode=c=>c.slice(0,4)+' '+c.slice(4);
export const pairOf=(a,b)=>a<b?a+'_'+b:b+'_'+a;
// 둘의 번호에서 상대의 번호
export const otherOf=(pair,uid)=>pair.startsWith(uid+'_')?pair.slice(uid.length+1):pair.slice(0,-uid.length-1);
export const palsIn=(docs,uid)=>docs.map(n=>n.split('/pairs/')[1]).filter(Boolean).map(p=>otherOf(p,uid));
export const pairsOf=uid=>({structuredQuery:{from:[{collectionId:'pairs'}],where:{fieldFilter:{field:{fieldPath:'users'},op:'ARRAY_CONTAINS',value:{stringValue:uid}}},limit:300}});
export const invitedBy=uid=>({structuredQuery:{from:[{collectionId:'invites'}],where:{fieldFilter:{field:{fieldPath:'by'},op:'EQUAL',value:{stringValue:uid}}},limit:300}});
// 탈퇴할 때 함께 지울 친구 자료의 이름들. ask(끝 주소, 보낼 것)은 Firestore에 물어보는 함수다
export async function socialDocs(uid,root,ask){const[p,v,c]=await Promise.all([ask(root+':runQuery',pairsOf(uid)),ask(root+':runQuery',invitedBy(uid)),ask(root+':batchGet',{documents:[`${root}/cards/${uid}`]})]),code=c[0]?.found?.fields?.code?.stringValue;
  return[...[...p,...v].filter(x=>x.document).map(x=>x.document.name),`${root}/invites/${uid}`,`${root}/cards/${uid}`,...code?[`${root}/codes/${code}`]:[]]}

// 사람마다 정해지는 캐릭터 얼굴. 번호로 고르기 때문에 어느 휴대폰에서 봐도 같다. 로그인하지 않았으면 두부
const PALS=['tofu','egg','kimbap','pancake','tteok','shrimp','mandu','fridge'];
export const faceOf=uid=>{if(!uid)return'tofu';let n=7;for(const c of String(uid))n=(n*31+c.charCodeAt(0))>>>0;return PALS[n%PALS.length]};
export const faceArt=uid=>`art/f_${faceOf(uid)}.webp`;
// 대표 캐릭터를 정한 사람은 그 모습(스킨 이름)으로, 아니면 번호로 고른 얼굴로 보인다
const TINT={tofu:'#ffd0c4',egg:'#ffdf8f',kimbap:'#cdeec4',pancake:'#ffc9d8',tteok:'#ffd2a8',shrimp:'#c3cdff',mandu:'#ffc2ad',fridge:'#d9ccff',chef:'#cfe6ff',pang:'#ffe08a',tok:'#cdeec4',bento:'#ffd2a8',sushi:'#c3e0ff',fruit:'#ffc9d8',bung:'#bfe2ff',kart:'#cfe6ff'};
export const faceTint=(uid,face='')=>TINT[(face||faceOf(uid)).split('_')[0]];

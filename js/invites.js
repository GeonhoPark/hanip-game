// 친구 초대 세기. 화면은 questbook.js의 "한정" 칸, 보상은 quests.js에 있다.
//  invites/<새로 온 사람>  {by: 초대한 사람, code: 그때 쓴 친구 코드, n: 가입한 뒤 한 판 수(0~3)}
// 처음 가입할 때만 만들 수 있다(firestore.rules가 users가 아직 없는지 본다). n이 3이면 초대한 사람에게 1명으로 센다. 둘만 볼 수 있다.
//  store의 from: 링크로 받은 친구 코드(가입하면 지운다), invited: 내가 초대받은 사람이면 지금까지 한 판 수
import {cleanCode,goodCode,invitedBy} from './social.js';
export const PLAYS=3;
export function createInvites({account,store,know=()=>{}}){
  const{api,root}=account,me=()=>account.user?.uid,doc=u=>`${root}/invites/${u}`,I=n=>({integerValue:String(n)});let busy=false;
  // 초대 링크로 들어왔다. 이미 로그인한 사람은 새로 온 사람이 아니다
  const came=c=>{c=cleanCode(c);if(!me()&&goodCode(c))store.set('from',c)};
  // 서버에 처음 저장하기 바로 전(account.js). 여기서 잘못돼도 가입은 그대로 된다. old: 전에 가입한 사람
  async function first(old){const code=store.get('from');if(!code)return;if(old){store.set('from','');return}
    try{const by=(await api(root+':batchGet',{documents:[`${root}/codes/${code}`]}))[0].found?.fields?.uid?.stringValue;
      if(by&&by!=me()){await api(root+':commit',{writes:[{update:{name:doc(me()),fields:{by:{stringValue:by},code:{stringValue:code},n:I(0)}},currentDocument:{exists:false}}]});store.set('invited','0')}store.set('from','')}
    catch(e){console.warn('invite',e.message);if(e.status>=400&&e.status<500)store.set('from','')}}
  const num=d=>+d?.fields?.n?.integerValue||0;
  // 한 판을 끝냈다. 초대받은 사람이면 세 판까지 센다
  async function played(){const n=store.get('invited');if(!me()||busy||!n||+n>=PLAYS)return;busy=true;
    try{await api(root+':commit',{writes:[{update:{name:doc(me()),fields:{n:I(+n+1)}},updateMask:{fieldPaths:['n']},currentDocument:{exists:true}}]});store.set('invited',String(+n+1));if(+n+1>=PLAYS)know({me:true})}
    catch(e){console.warn('invite',e.message);if(e.status)await read().catch(()=>{})}finally{busy=false}}
  // {n: 다 센 친구, wait: 가입했지만 아직 세 판을 안 한 친구, mine: 내가 초대받은 사람이면 한 판 수}
  async function read(){const uid=me();if(!uid)return null;const[l,m]=await Promise.all([api(root+':runQuery',invitedBy(uid)),api(root+':batchGet',{documents:[doc(uid)]})]);if(me()!=uid)return null;
    const all=l.filter(x=>x.document).map(x=>num(x.document)),n=all.filter(x=>x>=PLAYS).length,mine=m[0]?.found?num(m[0].found):null;store.set('invited',mine==null?'':String(mine));know({n,me:mine>=PLAYS});return{n,wait:all.length-n,mine}}
  return{came,first,played,read}}

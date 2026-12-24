// 실제 Firebase에 게시된 순위 규칙이 저장소의 규칙과 맞는지 확인한다. 점수는 저장하지 않고, 확인용 계정은 바로 지운다.
import {firebase as c} from '../js/config.js';import {board} from '../js/rules.js';
const R=`https://firestore.googleapis.com/v1/projects/${c.projectId}/databases/(default)/documents`,A='https://identitytoolkit.googleapis.com/v1/accounts:';
const post=(u,b,t,method='POST')=>fetch(u,{method,headers:{'content-type':'application/json',...t&&{authorization:'Bearer '+t}},body:JSON.stringify(b)});
const s=await(await post(A+'signUp?key='+c.apiKey,{returnSecureToken:true})).json();if(!s.idToken)throw new Error('FAIL 익명 로그인: '+JSON.stringify(s.error?.message));
try{for(const[b,want]of[[board('tofu','hard'),404],[board('shrimp','easy'),404],['nogame-hard',403]]){
  // 이미 있는 문서만 고치는 조건이라 새로 저장되는 것이 없다. 허용이면 404, 거절이면 403
  const r=await post(`${R}/boards/${b}/scores/${s.localId}?currentDocument.exists=true`,{fields:{nick:{stringValue:'점검'},score:{integerValue:'1'}}},s.idToken,'PATCH');console.log(r.status==want?'ok  ':'FAIL',b,r.status==403?'거절':'허용')}}
finally{await post(A+'delete?key='+c.apiKey,{idToken:s.idToken})}

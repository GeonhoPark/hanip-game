// 실제 Firebase에 게시된 순위 규칙이 저장소의 규칙과 맞는지 확인한다. 점수는 저장하지 않고, 확인용 계정은 바로 지운다.
import {firebase as c} from '../js/config.js';import {board} from '../js/rules.js';
const R=`https://firestore.googleapis.com/v1/projects/${c.projectId}/databases/(default)/documents`,A='https://identitytoolkit.googleapis.com/v1/accounts:';
const post=(u,b,t,method='POST')=>fetch(u,{method,headers:{'content-type':'application/json',...t&&{authorization:'Bearer '+t}},body:JSON.stringify(b)});
const s=await(await post(A+'signUp?key='+c.apiKey,{returnSecureToken:true})).json();if(!s.idToken)throw new Error('FAIL 익명 로그인: '+JSON.stringify(s.error?.message));
const say=(l,ok,x)=>console.log(ok?'ok  ':'FAIL',l,x);
// 아무것도 남기지 않는 요청만 보낸다: 없는 문서를 고치거나 지우거나 읽는 것
try{for(const b of[board('tofu','hard'),'nogame-hard']){const r=await post(`${R}/boards/${b}/scores/${s.localId}?currentDocument.exists=true`,{fields:{nick:{stringValue:'점검'},score:{integerValue:'1'}}},s.idToken,'PATCH');say(b+' 익명은 순위에 못 올림',r.status==403,r.status)}
  const h={authorization:'Bearer '+s.idToken};let r=await fetch(`${R}/boards/${board('tofu','hard')}/scores/${s.localId}`,{method:'DELETE',headers:h});say('자기 순위 지우기 허용(새 규칙)',r.status==200,r.status);
  r=await fetch(`${R}/users/${s.localId}`,{headers:h});say('익명은 계정 자료를 못 봄',r.status==403,r.status);r=await fetch(`${R}/names/${encodeURIComponent('~점검')}`);say('닉네임이 겹치는지 볼 수 있음',r.status==404,r.status);r=await fetch(`${R}/names`);say('닉네임 목록은 못 봄',r.status==403,r.status);r=await fetch(`${R}/boards/${board('tofu','easy')}/scores?pageSize=1`);say('순위 보기는 누구나',r.status==200,r.status)}
finally{await post(A+'delete?key='+c.apiKey,{idToken:s.idToken})}

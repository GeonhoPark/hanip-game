// 닉네임이 겹치지 않는지: 보안 규칙에 직접 물어본다
import {as} from './signed.mjs';import {nameKey,apart} from '../js/names.js';
let bad=0;const o=(n,ok,...a)=>{if(!ok)bad++;console.log(ok?'ok  ':'FAIL',n,...a)},root='projects/demo-game/databases/(default)/documents',B='http://127.0.0.1:8080/v1/',tag='n'+process.pid,s=v=>({stringValue:v});
const person=async id=>{const uid=tag+id,t=await as(uid).token(),commit=async writes=>(await fetch(B+root+':commit',{method:'POST',headers:{authorization:'Bearer '+t.token,'content-type':'application/json'},body:JSON.stringify({writes})})).status;
  const user=n=>({update:{name:`${root}/users/${uid}`,fields:{nick:s(n),farm:s(''),best:{mapValue:{fields:{}}}}}}),name=(n,u=uid)=>({update:{name:`${root}/names/${nameKey(n)}`,fields:{uid:s(u)}}}),drop=n=>({delete:`${root}/names/${nameKey(n)}`}),gone={delete:`${root}/users/${uid}`},score=n=>({update:{name:`${root}/boards/tofu-one-s2/scores/${uid}`,fields:{nick:s(n),score:{integerValue:'5'}}}});return{uid,commit,user,name,drop,gone,score}};
const[a,b,c]=await Promise.all(['a','b','c'].map(person)),X='뚱찌 '+process.pid,Y='Ab/c'+process.pid;
o('처음 쓰는 닉네임',await a.commit([a.name(X),a.user(X)])==200);o('이름표 없이는 못 씀',await b.commit([b.user('딴이름'+process.pid)])==403);
o('같은 닉네임은 못 씀',await b.commit([b.name(X),b.user(X)])==403&&await b.commit([b.user(X)])==403);o('띄어쓰기만 달라도 못 씀',await b.commit([b.name(X.replace(' ','')),b.user(X.replace(' ',''))])==403);
o('Guest 이름은 못 씀',await b.commit([b.name('Guest12345'),b.user('Guest12345')])==403&&await b.commit([b.name('gUEST두부'),b.user('gUEST두부')])==403);o('이름표만 맡아 둘 수 없음',await b.commit([b.name('찜'+process.pid)])==403);o('남의 이름표는 못 지움',await b.commit([b.drop(X)])==403);o('쓰는 중인 내 이름표도 못 지움',await a.commit([a.drop(X)])==403);
o('특수 글자와 대문자',await b.commit([b.name(Y),b.user(Y)])==200&&await c.commit([c.name(Y.toLowerCase()),c.user(Y.toLowerCase())])==403);
o('닉네임 없이 저장',await c.commit([c.user('')])==200&&await c.commit([c.name('')])==403);o('안 바꾸면 그대로 저장',await a.commit([a.user(X)])==200);
o('남의 닉네임으로 순위에 못 올림',await c.commit([c.score(X)])==403&&await a.commit([a.score(X)])==200);
const Z='새'+process.pid;o('바꾸면 예전 것을 놓음',await a.commit([a.name(Z),a.drop(X),a.user(Z)])==200&&await b.commit([b.name(X),b.drop(Y),b.user(X)])==200);
o('탈퇴하면 이름을 쓸 수 있음',await a.commit([a.gone])==200&&await c.commit([c.name(Z),c.user(Z)])==200);
o('누구나 겹치는지 볼 수 있음',(await fetch(`${B}${root}/names/${encodeURIComponent(nameKey(X))}`)).status==200&&(await fetch(`${B}${root}/names/${encodeURIComponent('~없음')}`)).status==404&&(await fetch(`${B}${root}/names`)).status==403);
const p=apart({0:{nick:'두부'},2:{nick:'두 부'},5:{nick:'두부'},1:{nick:'계란'}});o('한 방의 같은 이름',p[0].nick=='두부'&&p[2].nick=='두 부 2'&&p[5].nick=='두부 3'||p[5].nick=='두부 2',JSON.stringify(p));o('영어가 아닌 대문자',await a.commit([a.name('É'+process.pid),a.user('É'+process.pid)])==200);process.exit(bad?1:0);

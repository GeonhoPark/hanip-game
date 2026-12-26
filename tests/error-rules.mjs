// 오류 모으는 칸의 보안 규칙: 누구나 한 칸씩 적을 수 있지만, 읽거나 지우거나 크게 적을 수는 없다
const D='http://127.0.0.1:9000/',NS='?ns=demo-game-default-rtdb';let bad=0;
const ex=async(n,w,m,p,v)=>{const s=(await fetch(D+p+'.json'+NS,{method:m,body:v&&JSON.stringify(v)})).status,ok=(s==200)==w;if(!ok)bad++;console.log(ok?'ok  ':'BAD ',n,s)};
const T={'.sv':'timestamp'},N={'.sv':{increment:1}},g={k:'error',m:'펑',s:'at app.js:1',p:'home',v:'abc',b:'iPhone 18',o:true,n:N,t:T};
await ex('처음',true,'PATCH','errors/0af',g);await ex('한 번 더',true,'PATCH','errors/0af',g);await ex('횟수 건너뛰기',false,'PATCH','errors/0af',{...g,n:9});
await ex('칸 이름',false,'PATCH','errors/zzzz',g);await ex('너무 긴 글',false,'PATCH','errors/0b0',{...g,m:'a'.repeat(301)});await ex('다른 값',false,'PATCH','errors/0b0',{...g,x:1});await ex('시각 속이기',false,'PATCH','errors/0b0',{...g,t:5});await ex('빠진 값',false,'PATCH','errors/0b0',{m:'a'});
await ex('읽기',false,'GET','errors/0af');await ex('목록',false,'GET','errors');await ex('지우기',false,'DELETE','errors/0af');await ex('통째로 쓰기',false,'PUT','errors',{'0b0':g});
const r=await(await fetch(D+'errors/0af.json'+NS,{headers:{authorization:'Bearer owner'}})).json();if(r?.n!=2){bad++;console.log('BAD  횟수',r?.n)}
await fetch(D+'errors.json'+NS,{method:'DELETE',headers:{authorization:'Bearer owner'}});console.log('bad',bad);process.exit(bad?1:0);

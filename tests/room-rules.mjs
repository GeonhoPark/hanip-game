const A='http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=fake',D='http://127.0.0.1:9000/';
const tok=async()=>{const r=await(await fetch(A,{method:'POST',headers:{'content-type':'application/json'},body:'{"returnSecureToken":true}'})).json();return{t:r.idToken,u:r.localId}};
const q=async(m,p,v,a)=>(await fetch(D+p+'.json?ns=demo-game-default-rtdb'+(a?'&auth='+a.t:''),{method:m,body:v===undefined?undefined:JSON.stringify(v)})).status;
const[h,b,c]=[await tok(),await tok(),await tok()],R='rooms/1234/',TS={'.sv':'timestamp'};let bad=0;
const ex=async(n,w,...a)=>{const s=await q(...a),ok=(s==200)==w;if(!ok)bad++;console.log(ok?'ok  ':'BAD ',n,s)};
const meta={host:h.u,game:'tofu',mode:'easy',state:'lobby',round:0,created:TS};
await ex('no auth read',false,'GET',R,undefined);await ex('list all rooms',false,'GET','rooms',undefined,h);
await ex('join missing room',false,'PUT',R+'players/0',{uid:b.u,nick:'b',ready:false},b);
await ex('create for other',false,'PUT',R+'meta',{...meta,host:b.u},h);await ex('bad code',false,'PUT','rooms/abcd/meta',meta,h);
await ex('create',true,'PUT',R+'meta',meta,h);await ex('host joins',true,'PUT',R+'players/0',{uid:h.u,nick:'h',ready:false},h);
await ex('b joins',true,'PUT',R+'players/1',{uid:b.u,nick:'b',ready:false},b);
await ex('손님은 못 내보냄',false,'PUT',R+'ban/'+h.u,true,b);await ex('손님은 남의 자리를 못 비움',false,'DELETE',R+'players/0',undefined,b);await ex('방장이 막음',true,'PUT',R+'ban/'+b.u,true,h);await ex('방장이 자리를 비움',true,'DELETE',R+'players/1',undefined,h);await ex('막힌 사람은 못 들어옴',false,'PUT',R+'players/1',{uid:b.u,nick:'b',ready:false},b);await ex('방장도 남의 이름은 못 씀',false,'PUT',R+'players/1',{uid:b.u,nick:'x',ready:false},h);await fetch(D+R+'ban.json?ns=demo-game-default-rtdb',{method:'DELETE',headers:{authorization:'Bearer owner'}});await ex('b joins again',true,'PUT',R+'players/1',{uid:b.u,nick:'b',ready:false},b);
await ex('steal slot',false,'PUT',R+'players/1',{uid:c.u,nick:'c',ready:false},c);await ex('ninth slot',false,'PUT',R+'players/8',{uid:c.u,nick:'c',ready:false},c);
for(const[w,ok]of[['tofu_king,mandu',true],['<b>',false],['a'.repeat(201),false],[7,false]])await ex('옷 '+String(w).slice(0,20),ok,'PUT',R+'players/0',{uid:h.u,nick:'h',ready:false,wear:w},h);
await ex('long nick',false,'PUT',R+'players/2',{uid:c.u,nick:'c'.repeat(21),ready:false},c);await ex('kick other',false,'DELETE',R+'players/0',undefined,b);
await ex('guest changes game',false,'PATCH',R+'meta',{game:'egg'},b);await ex('host changes game',true,'PATCH',R+'meta',{game:'egg'},h);for(const g of['mandu','fridge','chef','egg'])await ex('host picks '+g,true,'PATCH',R+'meta',{game:g},h);await ex('bad game',false,'PATCH',R+'meta',{game:'x'},h);
await ex('steal host',false,'PUT',R+'meta/host',b.u,b);await ex('outsider live',false,'PUT',R+'live/1','1,2',c);await ex('live other',false,'PUT',R+'live/0','1,2',b);await ex('live own',true,'PUT',R+'live/1','1,2',b);await ex('live huge',false,'PUT',R+'live/1','1'.repeat(300),b);
await ex('lock own',true,'PUT',R+'lock/1','1,2,3',b);await ex('res own',true,'PUT',R+'players/1/res','1,20,3.2',b);await ex('res other',false,'PUT',R+'players/0/res','1,20,3.2',b);
await ex('guest deletes room',false,'DELETE',R,undefined,b);await ex('start',true,'PATCH',R+'meta',{state:'play',round:1,seed:5,startAt:9,roster:{0:'h',1:'b'}},h);
await ex('host leaves',true,'DELETE',R+'players/0',undefined,h);await ex('outsider takes host',false,'PUT',R+'meta/host',c.u,c);await ex('b takes host',true,'PUT',R+'meta/host',b.u,b);await ex('new host deletes',true,'DELETE',R,undefined,b);
// 빠른 시작 목록: 빠른 시작 방의 방장만 적고, 로그인한 사람만 본다
{const Q='rooms/4321/',O='open/tofu/4321',e=(x,u=h)=>({t:TS,at:1,n:1,u:u.u,...x});await ex('방이 없으면 목록에 못 적음',false,'PUT',O,e(),h);await ex('보통 방 만들기',true,'PUT','rooms/4322/meta',meta,h);await ex('보통 방은 못 적음',false,'PUT','open/tofu/4322',e(),h);await ex('지우기',true,'DELETE','rooms/4322',undefined,h);
await ex('빠른 방 만들기',true,'PUT',Q+'meta',{...meta,quick:true},h);await ex('quick은 참거짓만',false,'PUT','rooms/4323/meta',{...meta,quick:'x'},h);await ex('나중에 못 바꿈',false,'PATCH',Q+'meta',{quick:false},h);await ex('방장 들어옴',true,'PUT',Q+'players/0',{uid:h.u,nick:'h',ready:true},h);
await ex('방장이 적음',true,'PUT',O,e({a:true}),h);await ex('남은 못 적음',false,'PUT',O,e({},b),b);await ex('남의 이름으로 못 적음',false,'PUT',O,e({},b),h);await ex('다른 게임에는 못 적음',false,'PUT','open/egg/4321',e(),h);await ex('이상한 값',false,'PUT',O,e({n:99}),h);await ex('모르는 칸',false,'PUT',O,e({x:1}),h);await ex('시각을 못 속임',false,'PUT',O,e({t:9e15}),h);
await ex('로그인 없이 못 봄',false,'GET','open',undefined);await ex('들어온 사람은 봄',true,'GET','open',undefined,c);await ex('남이 못 지움',false,'DELETE',O,undefined,c);await ex('목록 전체를 못 지움',false,'DELETE','open',undefined,h);await ex('방장이 지움',true,'DELETE',O,undefined,h);await ex('다시 적음',true,'PUT',O,e(),h);await ex('방 지우기',true,'DELETE',Q.slice(0,-1),undefined,h);await ex('방이 없어진 목록은 누구나 치움',true,'DELETE',O,undefined,c)}
console.log('bad',bad);

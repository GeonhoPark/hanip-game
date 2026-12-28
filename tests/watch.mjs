// 관리자 페이지의 이상 징후 판단
import {watch} from '../js/watch.js';import {rude} from '../js/words.js';
let bad=0;const o=(n,ok,...a)=>{if(!ok)bad++;console.log(ok?'ok  ':'FAIL',n,...a)},now=1.8e12,H=36e5,w=d=>watch({now,today:100,...d},rude),t=d=>w(d).map(x=>x.level+':'+x.text).join('|');
o('자료가 없으면 조용함',!w({}).length&&!w({errors:null,boards:null,users:null,rooms:null,days:null}).length);
o('신고와 오류',/^bad:.*신고가 1건.*bad:.*오류가 1가지.*warn:.*오류가 1가지/.test(t({errors:[{k:'report',n:1,t:now-3*24*H},{k:'error',n:12,t:now-H},{k:'error',n:2,t:now-H},{k:'error',n:50,t:now-30*H}]})),t({errors:[{k:'error',n:12,t:now}]}));
const b=(...s)=>({boards:[{title:'두부',mode:'Easy',top:1000,list:s.map((score,i)=>({nick:'가'+i,score}))}]});
o('너무 높은 점수',/bad:.*가0 님의 600점/.test(t(b(600,500))));o('혼자 앞선 점수',/warn:.*2등의 4배/.test(t(b(400,100))));o('보통 점수',!t(b(200,150))&&!t(b(40,1))&&!t(b()));
o('나쁜 닉네임',/닉네임이 1개/.test(t({users:[{nick:'시발',coins:1},{nick:'두부',coins:1}]})));o('동전',/warn:.*동전이 50,000개/.test(t({users:[{nick:'가',coins:50000}]}))&&!t({users:[{nick:'가',coins:50000,tester:true}]}));o('망가진 한입타운',/읽을 수 없어요/.test(t({users:[{nick:'가',broken:true}]})));
o('기다리는 문의',/^bad:.*문의가 2건/.test(t({asks:[{},{}]}))&&!t({asks:[]})&&!t({asks:null}));o('오래된 방',/방이 1개/.test(t({rooms:[{created:now-7*H},{created:now-H}]})));const days=y=>({days:{99:{visit:y},98:{visit:20},97:{visit:20},96:{visit:20}}});
o('방문이 줄거나 늘어남',/크게 줄었어요/.test(t(days(3)))&&/크게 늘었어요/.test(t(days(90)))&&!t(days(18))&&!t({days:{98:{visit:20}}}));process.exit(bad?1:0);

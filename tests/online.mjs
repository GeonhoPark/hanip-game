// 접속 상태의 글과 차례
import {isOn,doing,roomOf,order,LOST} from '../js/online.js';import {sort,LIFE} from '../js/calls.js';import {otherOf,palsIn,pairOf} from '../js/social.js';
let bad=0;const o=(n,ok,...a)=>{if(!ok)bad++;console.log(ok?'ok  ':'FAIL',n,...a)},T=Date.parse('2026-12-28T15:00:00+09:00'),M=6e4,H=60*M,N={pang:'한입 팡'},off=x=>doing({t:T-x},T);
o('접속 중',isOn({t:T-1000,d:'on'},T)&&!isOn({t:T-LOST-1,d:'on'},T)&&!isOn({t:T},T)&&!isOn(undefined,T));
o('하는 일',doing({t:T,d:'on'},T)=='접속 중'&&doing({t:T,d:'farm'},T)=='한입타운 가꾸는 중'&&doing({t:T,d:'room',r:'1234'},T)=='방에서 노는 중'&&doing({t:T,d:'pang'},T,N)=='한입 팡 하는 중'&&doing({t:T,d:'constructor'},T,N)=='접속 중');
const l=[off(M),off(10*M),off(3*H),off(23*H),off(5*24*H),off(15*24*H),off(90*24*H),doing(undefined,T),off(-5000)];o('마지막 접속',l.join()=='방금 전 접속,10분 전 접속,3시간 전 접속,어제 접속,5일 전 접속,2주 전 접속,오래전 접속,,방금 전 접속',l.join());
o('자정을 넘겨도 몇 시간 전',doing({t:T-16*H},T)=='어제 접속'&&doing({t:T-14*H},T)=='14시간 전 접속');
o('방 번호',roomOf({t:T,d:'room',r:'0123'},T)=='0123'&&!roomOf({t:T-LOST-1,d:'room',r:'0123'},T)&&!roomOf({t:T,d:'on',r:'0123'},T)&&!roomOf({t:T,d:'room',r:'x'},T));
{const p=[{id:'a'},{id:'b'},{id:'c'}],r=sort({a:{t:T-1000,r:'0123'},b:{t:T-500,r:'4567'},x:{t:T,r:'1111'},c:{t:T-LIFE-1,r:'2222'}},p,T,'');o('초대: 친구가 보낸 최근 것만, 새것부터',r.ok.map(x=>x.id).join()=='b,a'&&r.bad.join()=='x,c'&&!sort({a:{t:T,r:'0123'}},p,T,'0123').ok.length&&!sort({a:{t:T,r:'x'},b:null},p,T).ok.length)}
const P=['가','나','다','라','마'].map((nick,i)=>({id:'u'+i,nick}));o('차례',order(P,{u4:{t:T,d:'on'},u3:{t:T,d:'on'},u1:{t:T-H},u2:{t:T-2*H}},new Set(['u4','u0']),T).map(x=>x.nick).join('')=='마라가나다');
o('둘의 번호에서 친구 찾기',otherOf(pairOf('a_b','c'),'a_b')=='c'&&otherOf(pairOf('a_b','c'),'c')=='a_b'&&palsIn(['x/pairs/a_b','x/cards/a'],'a').join()=='b');process.exit(bad?1:0);

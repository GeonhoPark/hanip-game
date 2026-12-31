// 휴대폰 알림의 시각(js/notify.js)과 자라는 밭 읽기(js/farm/plan.js). 화면을 열지 않는다
import {timetable,awake} from '../js/notify.js';import {growing} from '../js/farm/plan.js';
let bad=0;const o=(n,k,...a)=>{if(!k)bad=1;console.log(k?'ok   ':'FAIL ',n,...k?[]:a)},T=s=>Date.parse('2026-12-'+s+':00+09:00'),M=6e4,ids=l=>l.map(x=>x.id).join(),when=t=>new Date(t+9*36e5).toISOString().slice(8,16);
o('켜지 않으면 없음',!timetable({now:T('30T12:00'),left:[90*M],can:true}).length);
const c=timetable({now:T('30T12:00'),left:[30*M,240*M],crop:true});o('밭이 여럿이어도 마지막에 한 번',ids(c)=='1'&&c[0].at==T('30T16:00')&&c[0].go=='farm'&&/2곳/.test(c[0].body),c);
o('곧 다 자라면 안 알림',!timetable({now:T('30T12:00'),left:[3*M],crop:true}).length);o('자라는 것이 없으면 안 알림',!timetable({now:T('30T12:00'),crop:true}).length);
o('밤에 다 자라면 아침 8시',when(timetable({now:T('30T20:00'),left:[240*M],crop:true})[0].at)=='31T08:00');
o('밤의 끝과 끝',['30T20:59','30T21:00','31T00:00','31T07:59','31T08:00'].map(s=>when(awake(T(s)))).join()=='30T20:59,31T08:00,31T08:00,31T08:00,31T08:00');
const s=(n,can)=>when(timetable({now:T(n),can,stamp:true})[0].at);
o('출석 전이면 오늘 저녁 7시',s('30T09:00',true)=='30T19:00');o('출석했으면 내일',s('30T09:00',false)=='31T19:00');o('저녁 6시가 지났으면 내일',s('30T18:30',true)=='31T19:00'&&s('30T23:30',true)=='31T19:00');o('자정이 지나면 그날',s('31T00:30',true)=='31T19:00');
o('둘 다 켜면 하나씩',ids(timetable({now:T('30T12:00'),left:[60*M],can:true,crop:true,stamp:true}))=='1,2');
const box=m=>({get:k=>m[k]??null,set(k,v){m[k]=v}}),now=T('30T12:00');o('한입타운이 없으면 빈 목록이고 만들지 않음',(()=>{const m={};return!growing(box(m),()=>now).length&&!('farm'in m)})());
const f={v:2,coins:0,land:0,items:[{k:'house',x:6,y:5,r:0},{k:'field',x:9,y:10,r:0,c:'tomato',t:now-60*M},{k:'field',x:12,y:10,r:0,c:'bean',t:now-60*M},{k:'field',x:9,y:12,r:0}],bag:{},day:'',done:[]};o('자라는 밭만 남은 시간',growing(box({farm:JSON.stringify(f)}),()=>now).join()==String(120*M));
process.exit(bad);

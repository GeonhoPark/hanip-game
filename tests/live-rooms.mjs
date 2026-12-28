// 실제 Firebase의 방 규칙이 저장소와 같은지, 8명 방과 모든 게임이 되는지 확인한다. 확인용 방과 계정은 바로 지운다. npm run check:live
import {firebase as c} from '../js/config.js';import {games} from '../js/games.js';import {firstRound} from '../js/site.js';import {execFileSync} from 'node:child_process';import {readFileSync} from 'node:fs';import {isDeepStrictEqual} from 'node:util';
let bad=0;const o=(l,ok,x='')=>{if(!ok)bad++;console.log(ok?'ok  ':'FAIL',l,x)};
const live=JSON.parse(execFileSync('npx',['firebase','database:get','/.settings/rules','--project',c.projectId,'--config','../firebase.json'],{encoding:'utf8',cwd:import.meta.dirname}));
o('게시된 방 규칙이 저장소와 같음',isDeepStrictEqual(live,JSON.parse(readFileSync(new URL('../database.rules.json',import.meta.url)))));
const A='https://identitytoolkit.googleapis.com/v1/accounts:',post=async(p,b)=>(await fetch(A+p+'?key='+c.apiKey,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b)})).json();
const q=async(m,p,t,b)=>{const r=await fetch(`${c.databaseURL}/${p}.json?auth=${t}`,{method:m,body:b===undefined?undefined:JSON.stringify(b)});return{s:r.status,b:await r.json()}};
const us=[];let R='';
try{for(let i=0;i<9;i++){const u=await post('signUp',{returnSecureToken:true});if(!u.idToken)throw new Error('확인용 계정: '+u.error?.message);us.push({id:u.localId,t:u.idToken})}
  const h=us[0];for(let k=0;k<20&&!R;k++){const p='rooms/'+String(Math.floor(Math.random()*1e4)).padStart(4,'0');if((await q('GET',p,h.t)).b===null)R=p}
  if(!R)throw new Error('빈 방 번호가 없음');const made=await q('PUT',R+'/meta',h.t,{host:h.id,game:'tofu',mode:'easy',state:'lobby',round:firstRound,created:{'.sv':'timestamp'}});if(made.s!=200){R='';throw new Error('방 만들기 '+made.s)}
  const seats=[];for(let i=0;i<8;i++)seats.push((await q('PUT',`${R}/players/${i}`,us[i].t,{uid:us[i].id,nick:'점검'+i,ready:false})).s);o('8명이 들어옴',seats.every(s=>s==200),seats.join(' '));
  const wear=[];for(const w of['tofu_king,mandu_kim','<b>'])wear.push((await q('PUT',R+'/players/1',us[1].t,{uid:us[1].id,nick:'점검1',ready:false,wear:w})).s);o('입은 스킨을 알림, 이상한 글은 막힘',wear.join()=='200,401',wear.join(' '));
  const ride=[];for(const k of['shrimp,donut,3','<b>,box,1'])ride.push((await q('PUT',R+'/players/1/kart',us[1].t,k)).s);o('내 카트를 알림, 이상한 글은 막힘',ride.join()=='200,401',ride.join(' '));
  const way=[];for(const v of[{map:'ice',way:'speed'},{way:'x'}])way.push((await q('PATCH',R+'/meta',h.t,v)).s);o('맵과 경주 방식',way.join()=='200,401',way.join(' '));
  const nine=(await q('PUT',R+'/players/8',us[8].t,{uid:us[8].id,nick:'점검8',ready:false})).s;o('9번째는 막힘',nine==401,nine);
  const l=[(await q('PUT',R+'/live/7',us[7].t,'1,2')).s,(await q('PUT',R+'/lock/7',us[7].t,'1,2')).s];o('8번째 사람의 움직임',l.every(s=>s==200),l.join(' '));const other=(await q('PUT',R+'/live/0',us[7].t,'1,2')).s;o('남의 자리는 못 움직임',other==401,other);
  for(const g of games){const s=(await q('PATCH',R+'/meta',h.t,{game:g.id})).s;o(g.title+(g.solo?' 막힘(아직 혼자하기만)':' 고르기'),s==(g.solo?401:200),s)}const x=(await q('PATCH',R+'/meta',h.t,{game:'nogame'})).s;o('없는 게임은 막힘',x==401,x)
  const st=(await q('PATCH',R+'/meta',h.t,{state:'play',seed:5,startAt:9,roster:Object.fromEntries(us.slice(0,8).map((_,i)=>[i,'점검'+i]))})).s;o('8명으로 시작',st==200,st)
}catch(e){o(e.message,false)}
finally{if(R){const d=await q('DELETE',R,us[0].t);o('확인용 방 지움',d.s==200&&(await q('GET',R,us[0].t)).b===null)}let left=0;for(const u of us)if((await post('delete',{idToken:u.t})).error)left++;o('확인용 계정 지움',!left,left)}
process.exit(bad?1:0);

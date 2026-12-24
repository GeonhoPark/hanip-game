// "친구와 함께" 화면: 방 만들기, 번호로 들어가기, 대기실
import {openRoom,SEATS} from './net.js';
import {createMatch,COLORS} from './match.js';
import {MODES} from './rules.js';
import {itemRow} from './guide.js';
const SEAT=['tofu','egg','kimbap','tteok','pancake','shrimp','tofu','egg'];
export function createRoomUI({el,games,nick,launch,setHash,goHome}){
  let room=null,busy=false,played=0,inGame=false,draft='',seen=0;
  const h=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
  const btn=(cls,text,f)=>{const b=h('button',cls,text);b.type='button';b.onclick=f;return b};
  const top=t=>{const d=h('div','rtop');d.append(btn('rback',room?'방 나가기':'게임 목록',leave),h('h2','',t));return d};
  const link=()=>location.href.split('#')[0]+'#r'+room.code;
  function entry(msg=''){el.hidden=false;const c=h('div','card'),pals=h('div','pals'),f=h('form'),i=h('input');i.id='rcode';i.inputMode='numeric';i.maxLength=4;i.autocomplete='off';i.placeholder='방 번호 4자리';i.setAttribute('aria-label','방 번호 4자리');i.value=draft;i.oninput=()=>{i.value=draft=i.value.replace(/\D/g,'').slice(0,4)};
    const e=h('p','rerr',msg);e.setAttribute('role','alert');const go=h('button','go sec','들어가기');go.id='rjoin';const mk=btn('go','새 방 만들기',()=>open());mk.id='rmake';
    f.onsubmit=x=>{x.preventDefault();if(draft.length!=4){e.textContent='방 번호 4자리를 적어 주세요.';return}open(draft)};f.append(h('p','','친구에게 받은 번호가 있나요?'),i,go);for(const id of SEAT.slice(0,4)){const i=h('img');i.src=`games/${id}/face.webp`;i.alt='';pals.append(i)}c.append(pals,h('p','','방을 만들고 친구를 초대하세요. 최대 '+SEATS+'명까지 함께 해요.'),mk,h('hr'),f,e);el.replaceChildren(top('친구와 함께'),c)}
  async function open(code){if(busy||room&&room.code==code)return;if(room)drop();busy=true;el.hidden=false;el.replaceChildren(top('친구와 함께'),h('p','rwait',code?'방에 들어가는 중':'방을 만드는 중'));
    const my=++seen;try{const r=await openRoom({code,nick:nick(),onChange:change});if(my!=seen){r.leave();return}room=r;played=r.meta?.round??0;if(r.meta?.state!='play')played=0;setHash('r'+r.code);change(r)}
    catch(e){console.warn(e);if(my==seen){setHash('multi');entry(e.say||'연결하지 못했어요. 인터넷을 확인하고 다시 해주세요.')}}finally{busy=false}}
  async function leave(){seen++;const r=room;room=null;inGame=false;el.hidden=true;goHome();await r?.leave()}
  function change(r,why){if(!room||r!=room)return;if(r.closed){room=null;inGame=false;setHash('multi');launch(null);entry(why);return}
    const m=r.meta;if(!m)return;const g=games.find(x=>x.id==m.game);g.load().catch(()=>{});
    if(m.state=='play'&&m.round!=played&&m.roster?.[r.slot]!=null&&r.now()-m.startAt<8000){played=m.round;inGame=true;el.hidden=true;r.ready(false);launch(g,mk=>createMatch(r,mk.limit,mk.byTime));return}
    if(!inGame){if(m.state=='play'&&r.host)r.setup({state:'lobby'}).catch(()=>{});lobby()}}
  // 자리마다 음식 캐릭터가 하나씩 앉는다. 다시 그려도 캐릭터는 그대로 이어서 움직인다
  let seats=null;
  function seat(s,p,host){seats??=SEAT.map((id,i)=>{const li=h('li'),c=h('canvas'),d=h('div','dish');d.style.setProperty('--c',COLORS[i]);c.style.backgroundImage=`url(games/${id}/face.webp)`;li.append(d,c,h('span'),h('em'));return{li,act:null,was:'',wake(){if(this.busy||this.act&&!this.act.dead)return;this.busy=true;import('./chars.js').then(m=>{this.act=m.actor(c,id)}).catch(()=>{}).finally(()=>this.busy=false)}}});
    const o=seats[s],li=o.li;o.wake();const st=!p?'':p.uid==host?'방장':p.ready?'준비 완료!':'기다리는 중',ok=p&&(p.uid==host||p.ready);li.className=p?(ok?'ok':''):'empty';li.children[2].textContent=p?p.nick:'빈자리';li.children[3].textContent=p&&s==room.slot?'나, '+st:st;const k=(p?.uid||'')+ok;if(p&&k!=o.was)o.act?.hop();o.was=k;return li}
  function lobby(note){const r=room,m=r.meta,ps=r.players,ids=Object.keys(ps),others=ids.filter(i=>ps[i].uid!=m.host),me=ps[r.slot],playing=m.state=='play';el.hidden=false;
    const c=h('div','card'),code=h('div','rcodebox');code.append(h('small','','방 번호'),h('b','',r.code));
    const inv=btn('go sec','초대 링크 보내기',async()=>{const d={title:'한입 게임',text:`한입 게임 같이 하자! 방 번호 ${r.code}`,url:link()};
      try{if(navigator.share){await navigator.share(d);return}}catch(e){if(e.name=='AbortError')return}
      try{await navigator.clipboard.writeText(d.text+' '+d.url);inv.textContent='복사했어요! 카톡에 붙여넣기'}catch{inv.textContent='방 번호 '+r.code+' 를 알려주세요'}setTimeout(()=>{if(inv.isConnected)inv.textContent='초대 링크 보내기'},2500)});inv.id='rinv';
    const ul=h('ul','rlist');const row2=ids.length>3||ids.some(i=>i>3);for(let s=0;s<(row2?SEATS:4);s++)ul.append(seat(s,ps[s],m.host));if(!row2)ul.append(h('p','','네 명이 차면 자리가 더 나와요. 최대 '+SEATS+'명'));
    const gs=h('div','rgames');for(const g of games){const b=btn(g.id==m.game?'on':'','',()=>r.setup({game:g.id}));b.disabled=!r.host||playing;b.setAttribute('aria-pressed',g.id==m.game);const i=h('img');i.src=g.face;b.style.setProperty('--g',g.colors[0]);i.alt='';b.append(i,h('span','',g.title));gs.append(b)}
    const ds=h('div','rmode');for(const k in MODES){const b=btn('',MODES[k].n,()=>r.setup({mode:k}));b.setAttribute('aria-pressed',k==m.mode);b.disabled=!r.host||playing;ds.append(b)}
    let act;if(playing){act=h('p','rwait2','친구들이 게임 중이에요. 이번 판이 끝나면 함께 해요.')}
    else if(r.host){const ok=others.length&&others.every(i=>ps[i].ready);act=btn('go',!others.length?'친구를 기다리는 중':ok?'시작하기':'모두 준비하면 시작할 수 있어요',()=>{act.disabled=true;r.start().catch(e=>{console.warn(e);lobby()})});act.id='rstart';act.disabled=!ok}
    else{act=btn('go'+(me?.ready?' sec':''),me?.ready?'준비 취소':'준비 완료!',()=>r.ready(!me?.ready));act.id='rready'}
    c.append(code,inv,ul,h('p','rsub',r.host?'게임과 난이도를 골라 주세요':'방장이 게임을 골라요'),gs,itemRow(m.game,true)||'',ds,act);const y=el.scrollTop,id=document.activeElement?.id;el.replaceChildren(top('대기실'),c);el.scrollTop=y;if(id)document.getElementById(id)?.focus({preventScroll:true})}
  return{entry,open,leave,get code(){return room?.code},get room(){return room},
    // 결과 화면에서 대기실로
    back(){inGame=false;launch(null);if(room)change(room);else entry()},
    drop};
  function drop(){if(room||busy){seen++;const r=room;room=null;inGame=false;r?.leave()}el.hidden=true}
}

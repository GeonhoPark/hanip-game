// "친구와 함께" 화면: 방 만들기, 번호로 들어가기, 대기실
import {inviteLink} from './site.js';
import {openRoom,SEATS} from './net.js';
import {createMatch} from './match.js';
import {createYard} from './yard.js';
import {MODES} from './rules.js';
import {openGuide} from './guide.js';
import {itemsOf} from './items.js';
const PALS=['tofu','egg','kimbap','tteok'];
export function createRoomUI({el,games,nick,launch,setHash,goHome,below}){
  let room=null,busy=false,played=0,inGame=false,draft='',seen=0;
  const h=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
  const btn=(cls,text,f)=>{const b=h('button',cls,text);b.type='button';b.onclick=f;return b};
  const top=t=>{const d=h('div','rtop');const first=!room&&el.classList.contains('entry');d.append(first?h('span'):btn('rback',room?'방 나가기':'나가기',leave),h('h2','',t));return d};
  function entry(msg=''){el.hidden=false;el.classList.add('entry');const c=h('div','card'),pals=h('div','pals'),f=h('form'),i=h('input');i.id='rcode';i.inputMode='numeric';i.maxLength=4;i.autocomplete='off';i.placeholder='방 번호 4자리';i.setAttribute('aria-label','방 번호 4자리');i.value=draft;i.oninput=()=>{i.value=draft=i.value.replace(/\D/g,'').slice(0,4)};
    const e=h('p','rerr',msg);e.setAttribute('role','alert');const go=h('button','go sec','들어가기');go.id='rjoin';const mk=btn('go','새 방 만들기',()=>open());mk.id='rmake';
    f.onsubmit=x=>{x.preventDefault();if(draft.length!=4){e.textContent='방 번호 4자리를 적어 주세요.';return}open(draft)};f.append(h('p','','친구에게 받은 번호가 있나요?'),i,go);for(const id of PALS){const i=h('img');i.src=`games/${id}/face.webp`;i.alt='';pals.append(i)}c.append(pals,h('p','','방을 만들고 친구를 초대하세요. 최대 '+SEATS+'명까지 함께 해요.'),mk,h('hr'),f,e);const more=below?.();el.replaceChildren(top('친구와 함께'),c,...more?[more]:[])}
  async function open(code){if(busy||room&&room.code==code)return;if(room)drop();busy=true;el.hidden=false;el.classList.remove('entry');el.replaceChildren(top('친구와 함께'),h('p','rwait',code?'방에 들어가는 중':'방을 만드는 중'));
    const my=++seen;try{const r=await openRoom({code,nick:nick(),onChange:change});if(my!=seen){r.leave();return}room=r;played=r.meta?.round??0;if(r.meta?.state!='play')played=0;setHash('r'+r.code);change(r)}
    catch(e){console.warn(e);if(my==seen){setHash('multi');entry(e.say||'연결하지 못했어요. 인터넷을 확인하고 다시 해주세요.')}}finally{busy=false}}
  async function leave(){seen++;shut?.();const r=room;room=null;inGame=false;el.hidden=true;goHome();await r?.leave()}
  function change(r,why){if(!room||r!=room)return;if(r.closed){shut?.();room=null;inGame=false;setHash('multi');launch(null);entry(why);return}
    const m=r.meta;if(!m)return;const g=games.find(x=>x.id==m.game);g.load().catch(()=>{});
    if(m.state=='play'&&m.round!=played&&m.roster?.[r.slot]!=null&&r.now()-m.startAt<8000){played=m.round;inGame=true;shut?.();view?.yard.stop();el.hidden=true;r.ready(false);launch(g,mk=>createMatch(r,mk.limit,mk.byTime));return}
    if(!inGame){if(m.state=='play'&&r.host)r.setup({state:'lobby'}).catch(()=>{});lobby()}}
  // 게임 고르기 창. 방장만 연다
  let shut=null;
  function pick(r){shut?.();const off=new AbortController(),d=h('div'),c=h('div','card'),gs=h('div','rgames');d.id='rgame';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label','게임 고르기');
    const close=shut=()=>{shut=null;off.abort();d.remove();document.getElementById('rpick')?.focus({preventScroll:true})};
    for(const g of games){const on=g.id==r.meta.game,b=btn(on?'on':'','',()=>{if(!on)r.setup({game:g.id}).catch(()=>view?.yard.note('이 게임은 아직 친구 방에서 열 수 없어요. 조금 뒤에 다시 골라 주세요.'));close()});b.setAttribute('aria-pressed',on);b.style.setProperty('--g',g.colors[0]);const i=h('img');i.src=g.face;i.alt='';b.append(i,h('span','',g.title));gs.append(b)}
    c.append(h('h2','','게임 고르기'),gs,btn('rclose','닫기',close));d.append(c);d.onclick=e=>e.target==d&&close();
    d.onkeydown=e=>{e.stopPropagation();if(e.key=='Escape')close();if(e.key=='Tab'){const L=[...d.querySelectorAll('button')],n=L.indexOf(document.activeElement)+(e.shiftKey?-1:1);e.preventDefault();L.at(n%L.length).focus()}};
    addEventListener('hashchange',close,{signal:off.signal});document.body.append(d);d.querySelector('.on')?.focus({preventScroll:true})}
  // 놀이터와 채팅 칸은 한 번만 만든다. 다시 만들면 글을 쓰던 중에 휴대폰 자판이 닫힌다
  // 대기실은 스크롤 없이 화면 하나에 들어간다. 남는 높이는 놀이터가 쓴다
  let view=null;
  function shell(r){if(view?.room==r&&view.card.isConnected)return view;const c=h('div','card lobby'),bar=h('div','rtop'),code=h('div','rcodebox'),count=h('small'),rest=h('div','rrest'),yard=createYard(r);code.append(count,h('b','',r.code));
    const inv=btn('rinv','초대',async()=>{const d={title:'한입 게임',text:`한입 게임 같이 하자! 방 번호 ${r.code}`,url:inviteLink(r.code)};
      try{if(navigator.share){await navigator.share(d);return}}catch(e){if(e.name=='AbortError')return}
      try{await navigator.clipboard.writeText(d.text+' '+d.url);yard.note('초대 링크를 복사했어요. 카톡에 붙여넣어 주세요!')}catch{yard.note('친구에게 방 번호 '+r.code+' 를 알려주세요')}});inv.id='rinv';inv.setAttribute('aria-label','초대 링크 보내기');
    bar.append(btn('rback','나가기',leave),code,inv);c.append(yard.el,rest);el.replaceChildren(bar,c);return view={room:r,card:c,count,yard,rest}}
  function lobby(){const r=room,m=r.meta,ps=r.players,ids=Object.keys(ps),others=ids.filter(i=>ps[i].uid!=m.host),me=ps[r.slot],playing=m.state=='play',can=r.host&&!playing;el.hidden=false;if(!can)shut?.();
    const v=shell(r);v.yard.update();v.count.textContent=`방 번호 (${ids.length}/${SEATS}명)`;
    // 고른 게임 하나만 보여준다. 방장은 눌러서 바꾼다
    const g=games.find(x=>x.id==m.game),row=h('div','rrow'),now=can?btn('rnow','',()=>pick(r)):h('div','rnow'),pic=h('img'),txt=h('span');pic.src=g.face;pic.alt='';pic.style.background=g.colors[0];txt.append(h('small','',can?'게임 고르기':'이번 게임, '+MODES[m.mode].n),h('b','',g.title));now.id='rpick';now.append(pic,txt);row.append(now);
    if(itemsOf(m.game,true).length){const b=btn('ritem','아이템',()=>openGuide(m.game,true));b.id='ritem';b.setAttribute('aria-label','아이템 설명 보기');row.append(b)}
    const ds=can?h('div','rmode'):'';if(can)for(const k in MODES){const b=btn('',MODES[k].n,()=>r.setup({mode:k}));b.id='rm-'+k;b.setAttribute('aria-pressed',k==m.mode);ds.append(b)}
    let act;if(playing){act=h('p','rwait2','친구들이 게임 중이에요. 이번 판이 끝나면 함께 해요.')}
    else if(r.host){const ok=others.length&&others.every(i=>ps[i].ready);act=btn('go',!others.length?'친구를 기다리는 중':ok?'시작하기':'친구들이 준비하는 중',()=>{act.disabled=true;r.start().catch(e=>{console.warn(e);lobby()})});act.id='rstart';act.disabled=!ok}
    else{act=btn('go'+(me?.ready?' sec':''),me?.ready?'준비 취소':'준비 완료!',()=>r.ready(!me?.ready));act.id='rready'}
    const id=v.rest.contains(document.activeElement)&&document.activeElement.id;v.rest.replaceChildren(row,ds,act);if(id)document.getElementById(id)?.focus({preventScroll:true})}
  return{entry,open,leave,get code(){return room?.code},get room(){return room},
    // 결과 화면에서 대기실로
    back(){inGame=false;launch(null);if(room)change(room);else entry()},
    drop};
  function drop(){shut?.();if(room||busy){seen++;const r=room;room=null;inGame=false;r?.leave()}el.hidden=true}
}

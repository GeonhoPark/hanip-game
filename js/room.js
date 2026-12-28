// "친구와 함께" 화면: 방 만들기, 번호로 들어가기, 대기실
import {inviteLink} from './site.js';
import {openRoom,SEATS} from './net.js';
import {createMatch} from './match.js';
import {createYard} from './yard.js';
import {MODES} from './rules.js';
import {openGuide} from './guide.js';
import {itemsOf} from './items.js';
export function createRoomUI({el,games,all,nick,face=()=>'',wear=()=>'',launch,setHash,goHome,below,sheet,ask,shutSheet,report}){
  let room=null,busy=false,played=0,inGame=false,draft='',seen=0;
  const h=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
  const btn=(cls,text,f)=>{const b=h('button',cls,text);b.type='button';b.onclick=f;return b};
  const top=t=>{const d=h('div','rtop');d.append(btn('rback',room?'방 나가기':'나가기',leave),h('h2','',t));return d};
  // 친구 탭의 첫 화면. 번호 칸은 '번호로 입장'을 누르거나 안내할 말이 있을 때 펼친다
  const art=n=>{const i=h('img');i.src=`art/${n}.webp`;i.alt='';return i};
  function entry(msg=''){el.hidden=false;el.classList.add('entry');el.classList.remove('down');const f=h('form','card rjoinbox'),i=h('input'),row=h('div');i.id='rcode';i.inputMode='numeric';i.maxLength=4;i.autocomplete='off';i.placeholder='0000';i.setAttribute('aria-label','방 번호 4자리');i.value=draft;i.oninput=()=>{i.value=draft=i.value.replace(/\D/g,'').slice(0,4)};
    const e=h('p','rerr',msg);e.setAttribute('role','alert');const go=h('button','go sec','들어가기');go.id='rjoin';const mk=btn('go sec out','',()=>open()),num=btn('go out','',()=>{f.hidden=!f.hidden;num.setAttribute('aria-expanded',!f.hidden);if(!f.hidden)i.focus()});mk.id='rmake';num.id='rnum';mk.append(art('i_room'),'방 만들기');num.append(art('i_key'),'번호로 입장');f.hidden=!msg&&!draft;num.setAttribute('aria-expanded',!f.hidden);
    f.onsubmit=x=>{x.preventDefault();if(draft.length!=4){e.textContent='방 번호 4자리를 적어 주세요.';return}open(draft)};row.append(i,go);f.append(h('p','','친구에게 받은 방 번호를 적어 주세요. 한 방에 최대 '+SEATS+'명까지 들어가요.'),row,e);const party=h('div','party'),two=h('div','two'),sheet=h('div','rsheet');party.append(art('party'));two.append(mk,num);const more=below?.();sheet.append(two,f,...more?[more]:[]);el.replaceChildren(h('h1','sr','친구와 함께'),party,sheet);el.scrollTop=0}
  el.addEventListener('scroll',()=>el.classList.toggle('down',el.classList.contains('entry')&&el.scrollTop>120),{passive:true});
  async function open(code){if(busy||room&&room.code==code)return;if(room)drop();busy=true;el.hidden=false;el.classList.remove('entry');el.replaceChildren(top('친구와 함께'),h('p','rwait',code?'방에 들어가는 중':'방을 만드는 중'));
    const my=++seen;try{const r=await openRoom({code,nick:nick(),face:face(),wear:wear(),onChange:change});if(my!=seen){r.leave();return}room=r;draft='';played=r.meta?.round??0;if(r.meta?.state!='play')played=0;// 초대 링크로 바로 들어왔으면 앞에 친구 화면을 하나 끼운다. 뒤로 가기 한 번에 사이트를 나가지 않는다
      if(location.hash=='#r'+r.code){setHash('multi');history.pushState(null,'','#r'+r.code)}else setHash('r'+r.code);change(r)}
    catch(e){console.warn(e);if(my==seen){setHash('multi');entry(e.say||'연결하지 못했어요. 인터넷을 확인하고 다시 해주세요.')}}finally{if(my==seen)busy=false}}
  async function leave(){seen++;busy=false;shut?.();const r=room;room=null;inGame=false;el.hidden=true;goHome();await r?.leave()}
  function change(r,why){if(!room||r!=room)return;if(r.closed){shut?.();room=null;inGame=false;setHash('multi');launch(null);entry(why);return}
    const m=r.meta;if(!m)return;const g=all.find(x=>x.id==m.game);g.load().catch(()=>{});
    if(m.state=='play'&&m.round!=played&&m.roster?.[r.slot]!=null&&r.now()-m.startAt<8000){played=m.round;inGame=true;shut?.();shutSheet();view?.yard.stop();el.hidden=true;r.ready(false);launch(g,mk=>createMatch(r,mk.limit,mk.byTime));return}
    if(!inGame){if(m.state=='play'&&r.host)r.setup({state:'lobby'}).catch(()=>{});lobby()}}
  // 게임 고르기 창. 방장만 연다
  let shut=null;
  function pick(r){shut?.();const off=new AbortController(),d=h('div'),c=h('div','card'),gs=h('div','rgames');d.id='rgame';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label','게임 고르기');
    const close=shut=()=>{shut=null;off.abort();d.remove();document.getElementById('rpick')?.focus({preventScroll:true})};
    for(const g of games){const on=g.id==r.meta.game,b=btn('game'+(on?' on':''),null,()=>{if(!on)r.setup({game:g.id}).catch(()=>view?.yard.note('이 게임은 아직 친구 방에서 열 수 없어요. 조금 뒤에 다시 골라 주세요.'));close()});b.setAttribute('aria-pressed',on);b.style.setProperty('--d',g.colors[4]);b.style.setProperty('--c',g.colors[1]);const i=art('c_'+g.id),t=h('span','gt');i.className='ga';t.append(h('b','',g.title));b.append(i,t);gs.append(b)}
    // 한 칸이나 두 칸이 남으면 첫 줄을 넓게 써서 빈자리를 없앤다
    gs.classList.add('r'+games.length%3);gs.style.setProperty('--n',Math.ceil(games.length/2));if(games.length%3==1)gs.querySelector('.ga').src=`art/w_${games[0].id}.webp`;
    c.append(h('h2','','게임 고르기'),gs,btn('rclose','닫기',close));d.append(c);d.onclick=e=>e.target==d&&close();
    d.onkeydown=e=>{e.stopPropagation();if(e.key=='Escape')close();if(e.key=='Tab'){const L=[...d.querySelectorAll('button')],n=L.indexOf(document.activeElement)+(e.shiftKey?-1:1);e.preventDefault();L.at(n%L.length).focus()}};
    addEventListener('hashchange',close,{signal:off.signal});document.body.append(d);d.querySelector('.on')?.focus({preventScroll:true})}
  // 놀이터와 채팅 칸은 한 번만 만든다. 다시 만들면 글을 쓰던 중에 휴대폰 자판이 닫힌다
  // 대기실은 스크롤 없이 화면 하나에 들어간다. 남는 높이는 놀이터가 쓴다
  let view=null;
  function shell(r){if(view?.room==r&&view.card.isConnected)return view;const c=h('div','card lobby'),bar=h('div','rtop'),code=btn('rcodebox',null,()=>people(r)),count=h('small'),rest=h('div','rrest'),yard=createYard(r);code.append(count,h('b','',r.code));code.setAttribute('aria-haspopup','dialog');
    const inv=btn('rinv','초대',async()=>{const d={title:'한입 게임',text:`한입 게임 같이 하자! 방 번호 ${r.code}`,url:inviteLink(r.code)};
      try{if(navigator.share){await navigator.share(d);return}}catch(e){if(e.name=='AbortError')return}
      try{await navigator.clipboard.writeText(d.text+' '+d.url);yard.note('초대 링크를 복사했어요. 카톡에 붙여넣어 주세요!')}catch{yard.note('친구에게 방 번호 '+r.code+' 를 알려주세요')}});inv.id='rinv';inv.setAttribute('aria-label','초대 링크 보내기');
    bar.append(btn('rback','나가기',leave),code,inv);c.append(yard.el,rest);el.replaceChildren(yard.bg,bar,c);return view={room:r,card:c,count,yard,rest}}
  // 방에 있는 사람 보기: 가리기, 신고하기, 방장은 내보내기. 닉네임은 textContent로만 넣는다
  async function people(r){const yard=view.yard,can=r.host&&Object.keys(r.players).length>1&&await r.canKick();if(room!=r||inGame)return;
    sheet('방에 있는 사람',(c,close)=>{const list=h('div','rpeople'),note=h('p','lnote');note.setAttribute('role','status');
      for(const[s,p]of Object.entries(r.players)){const me=+s==r.slot,row=h('div','prow');row.append(h('span','',p.nick+(me?' (나)':p.uid==r.meta.host?' (방장)':'')));if(me){list.append(row);continue}
        const hide=btn('mini2',yard.hushed(p.uid)?'보이기':'가리기',()=>{const on=!yard.hushed(p.uid);yard.hush(p.uid,on);hide.textContent=on?'보이기':'가리기';note.textContent=on?'이 사람의 이름과 말을 가렸어요.':'다시 보여요.'}),
          tell=btn('mini2','신고',()=>{tell.disabled=true;report('report',`이름: ${p.nick}, 한 말: ${yard.said[p.uid]||'없음'}`);yard.hush(p.uid,true);hide.textContent='보이기';note.textContent='신고했어요. 이 사람의 이름과 말도 가렸어요.'});
        hide.setAttribute('aria-label',p.nick+' 가리기');tell.setAttribute('aria-label',p.nick+' 신고');row.append(hide,tell);
        if(can){const out=btn('mini2 pout','내보내기',()=>ask('방에서 내보낼까요?',`${p.nick} 님은 이 방에 다시 들어올 수 없어요.`,'내보내기',async()=>{if(r.players[s]?.uid==p.uid)await r.kick(s,p.uid)}));out.setAttribute('aria-label',p.nick+' 내보내기');row.append(out)}list.append(row)}
      c.append(h('h2','','방에 있는 사람'),list,note)})}
  function lobby(){const r=room,m=r.meta,ps=r.players,ids=Object.keys(ps),others=ids.filter(i=>ps[i].uid!=m.host),me=ps[r.slot],playing=m.state=='play',can=r.host&&!playing;el.hidden=false;if(!can)shut?.();
    const v=shell(r);v.yard.update();v.count.replaceChildren('방 번호 ',h('u','',`${ids.length}/${SEATS}명`));v.count.parentNode.setAttribute('aria-label',`방 번호 ${r.code}, ${ids.length}명. 함께 있는 사람 보기`);
    // 고른 게임 하나만 보여준다. 방장은 눌러서 바꾼다
    const g=all.find(x=>x.id==m.game),row=h('div','rrow'),now=can?btn('rnow','',()=>pick(r)):h('div','rnow'),pic=art('c_'+g.id),txt=h('span');txt.append(h('small','',can?'게임 고르기':'이번 게임, '+MODES[m.mode].n),h('b','',g.title));now.id='rpick';now.append(pic,txt);row.append(now);
    if(itemsOf(m.game,true).length){const b=btn('ritem','아이템',()=>openGuide(m.game,true));b.id='ritem';b.setAttribute('aria-label','아이템 설명 보기');row.append(b)}
    const ds=can?h('div','rmode'):'';if(can)for(const k in MODES){const b=btn('',MODES[k].n,()=>r.setup({mode:k}));b.id='rm-'+k;b.setAttribute('aria-pressed',k==m.mode);ds.append(b)}
    let act;if(playing){act=h('p','rwait2','친구들이 게임 중이에요. 이번 판이 끝나면 함께 해요.')}
    else if(r.host){const ok=others.length&&others.every(i=>ps[i].ready);act=btn('go',!others.length?'친구를 기다리는 중':ok?'시작하기':'친구들이 준비하는 중',()=>{act.disabled=true;r.start().catch(e=>{console.warn(e);lobby()})});act.id='rstart';act.disabled=!ok}
    else{act=btn('go'+(me?.ready?' sec':''),me?.ready?'준비 취소':'준비 완료!',()=>r.ready(!me?.ready));act.id='rready'}
    const id=v.rest.contains(document.activeElement)&&document.activeElement.id;v.rest.replaceChildren(row,ds,act);if(id)document.getElementById(id)?.focus({preventScroll:true})}
  // 휴대폰의 뒤로 가기. 방에서는 한 번 묻고, 게임 중에는 메뉴를 띄운다. 한 번 더 누르면 나간다. 붙잡았으면 true
  const ASK='방에서 나갈까요?';
  function hold(){if(!room||busy)return false;if(!inGame){if(document.querySelector(`#login[aria-label="${ASK}"]`))return false;shut?.();ask(ASK,'친구들은 방에 남아 있어요.','나가기',leave);return true}
    const q=s=>document.querySelector('#stage '+s),over=q('#over'),menu=q('#pausebox');if(over&&!over.hidden){setTimeout(()=>api.back());return true}if(!menu||!menu.hidden)return false;menu.hidden=false;return true}
  const api={hold,entry,open,leave,get code(){return room?.code},get room(){return room},
    // 결과 화면에서 대기실로
    back(){inGame=false;launch(null);if(room)change(room);else entry()},
    drop};
  return api;
  function drop(){shut?.();if(room||busy){seen++;busy=false;const r=room;room=null;inGame=false;r?.leave()}el.hidden=true}
}

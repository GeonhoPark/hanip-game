// "친구와 함께" 화면: 방 만들기, 번호로 들어가기, 대기실
import {tr,korean} from './lang.js';
import {inviteLink} from './site.js';
import {openRoom,quickRoom,SEATS,CROWD} from './net.js';
import {createMatch} from './match.js';
import {createYard} from './yard.js';
import {MODES,single} from './rules.js';
import {openGuide} from './guide.js';
import {itemsOf} from './items.js';
import {createMeadow} from './meadow.js';
import {kartRow} from './kartparts.js';
import {kartCode,myKart} from '../games/kart/garage.js';
export function createRoomUI({el,games,all,nick,face=()=>'',wear=()=>'',store,launch,setHash,goHome,solo=()=>{},below,sheet,ask,shutSheet,report,crew=null,call=null}){
  let room=null,busy=false,played=0,inGame=false,draft='',seen=0;
  const h=(tag,cls,text,...kids)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;e.append(...kids);return e};
  const btn=(cls,text,f)=>{const b=h('button',cls,text);b.type='button';b.onclick=f;return b};
  const top=t=>{const d=h('div','rtop');d.append(btn('rback',room?tr('방 나가기'):tr('나가기'),leave),h('h2','',t));return d};
  // 친구 탭의 첫 화면. 번호 칸은 '번호로 입장'을 누르거나 안내할 말이 있을 때 펼친다
  const art=n=>{const i=h('img');i.src=`art/${n}.webp`;i.alt='';return i};
  // 맨 아래 잔디밭: 돗자리에서 노는 친구들과, 친구와 노는 방법 세 가지
  function picnic(){const p=h('section','picnic'),mat=h('div','pmat');p.append(h('h2','out',tr('함께하면 더 맛있어요')));const l=h('ol');for(const[i,t]of[['i_mail',tr('친구 코드를 보내요')],['i_friends',tr('같은 방에 모여요')],['i_farm',tr('한입타운에 놀러 가요')]]){const x=h('li');x.append(art(i),h('span','',t));l.append(x)}for(const id of['mandu','shrimp','tofu','egg','kimbap']){const c=art('f_'+id);c.className='pf';mat.append(c)}mat.setAttribute('aria-hidden','true');p.append(l,mat);return p}
  function entry(msg=''){el.hidden=false;el.classList.add('entry');el.classList.remove('down');const f=h('form','card rjoinbox'),i=h('input'),row=h('div');i.id='rcode';i.inputMode='numeric';i.maxLength=4;i.autocomplete='off';i.placeholder='0000';i.setAttribute('aria-label',tr('방 번호 4자리'));i.value=draft;i.oninput=()=>{i.value=draft=i.value.replace(/\D/g,'').slice(0,4)};
    const e=h('p','rerr',msg);e.setAttribute('role','alert');const go=h('button','go sec',tr('들어가기'));go.id='rjoin';const mk=btn('go sec out','',()=>open()),num=btn('go out','',()=>{f.hidden=!f.hidden;num.setAttribute('aria-expanded',!f.hidden);if(!f.hidden)i.focus()});mk.id='rmake';num.id='rnum';mk.append(art('i_room'),tr('방 만들기'));num.append(art('i_key'),tr('번호로 입장'));f.hidden=!msg&&!draft;num.setAttribute('aria-expanded',!f.hidden);
    f.onsubmit=x=>{x.preventDefault();if(draft.length!=4){e.textContent=tr('방 번호 4자리를 적어 주세요.');return}open(draft)};row.append(i,go);f.append(h('p','',tr`친구에게 받은 방 번호를 적어 주세요. 한 방에 최대 ${SEATS}명까지 들어가요.`),row,e);const{party,air}=createMeadow(),fast=btn('go rquick','',()=>choose()),two=h('div','two'),sheet=h('div','rsheet');fast.id='rquick';fast.append(art('i_bolt'),h('span','',null,h('b','',tr('빠른 시작')),h('small','',tr('모르는 사람과 바로 대결해요'))));two.append(mk,num);const more=below?.();sheet.append(fast,two,f,...more?[more]:[]);el.replaceChildren(h('h1','sr',tr('친구와 함께')),air,party,sheet,picnic());el.scrollTop=0}
  el.addEventListener('scroll',()=>el.classList.toggle('down',el.classList.contains('entry')&&el.scrollTop>120),{passive:true});
  async function open(code,fast){if(busy||room&&room.code==code)return;if(room)drop();busy=true;el.hidden=false;el.classList.remove('entry');el.replaceChildren(top(tr('친구와 함께')),h('p','rwait',fast?tr('상대를 찾는 중'):code?tr('방에 들어가는 중'):tr('방을 만드는 중')));
    const my=++seen;try{const me={nick:nick(),face:face(),wear:wear(),kart:kartCode(myKart(store)),onChange:change},r=await(fast?quickRoom({...me,...fast}):openRoom({...me,code}));if(my!=seen){r.leave();return}room=r;draft='';hunt=fast||null;since=Date.now();due=0;played=r.meta?.round??0;if(r.meta?.state!='play')played=0;// 초대 링크로 바로 들어왔으면 앞에 친구 화면을 하나 끼운다. 뒤로 가기 한 번에 사이트를 나가지 않는다
      if(location.hash=='#r'+r.code){setHash('multi');history.pushState(null,'','#r'+r.code)}else setHash('r'+r.code);change(r)}
    catch(e){console.warn(e);if(my==seen){setHash('multi');entry(e.say||tr('연결하지 못했어요. 인터넷을 확인하고 다시 해주세요.'))}}finally{if(my==seen)busy=false}}
  // ---- 빠른 시작. hunt: 고른 게임들, since: 기다리기 시작한 때, due: 방장이 정한 시작 시각
  let hunt=null,since=0,due=0,looked=0,pulse=0;const WAIT=10000,quiet=25000;
  const choose=()=>pick(null,g=>open('',g?{games:[g.id]}:{games:games.map(x=>x.id),any:true}));
  const set=r=>Object.values(r.players).filter(p=>p.ready);
  function status(r,late){const n=Object.keys(r.players).length,on=set(r).length,left=(r.meta.startAt||0)-r.now();return n<2?(late?tr('아직 아무도 없어요. 조금 더 기다려 볼까요?'):tr('상대를 찾고 있어요')):on<2?tr('상대가 준비하고 있어요'):left>0&&left<=WAIT+1000?tr`${Math.ceil(left/1000)}초 뒤에 시작해요!`:tr('곧 시작해요!')}
  // 0.5초마다: 방장은 두 명이 모이면 10초 뒤(다 차면 3초 뒤)에 시작한다. 혼자면 먼저 기다리는 다른 방을 찾아 옮긴다
  function tick(){const r=room;if(!r||!r.meta?.quick||r.closed){clearInterval(pulse);pulse=0;return}if(busy||r.meta.state!='lobby')return;
    // 결과를 보고 있는 방장은 기다리는 사람에게 방장을 넘긴다
    if(inGame){const p=r.host&&set(r)[0];if(p&&p.uid!=r.uid)r.setup({host:p.uid}).catch(()=>{});return}
    const n=Object.keys(r.players).length,on=set(r).length;if(n>1)since=Date.now();
    const s=document.getElementById('rstate'),late=Date.now()-since>=quiet,t=status(r,late);if(s&&s.textContent!=t)s.textContent=t;const b=document.getElementById('rsolo');if(b)b.hidden=n>1||!late;
    if(!r.host){due=0;return}
    if(on<2){if(due){due=0;r.setup({startAt:0}).catch(()=>{})}}
    else{const at=r.now()+(on>=CROWD?3000:WAIT);if(!due||due>at+500){due=at;r.setup({startAt:at}).catch(()=>{})}else if(r.now()>=due){due=0;r.start(p=>p.ready).catch(e=>console.warn('quick',e))}}
    if(n<2&&hunt&&Date.now()-looked>4000){looked=Date.now();r.rival(hunt.games).then(code=>{if(code&&room==r&&!inGame&&Object.keys(r.players).length<2)hop(r)}).catch(e=>console.warn('rival',e.message))}}
  function hop(r){const h0=hunt,t0=since;room=null;view?.yard.stop();r.leave().finally(()=>{if(!room&&!busy&&!el.hidden)open('',h0).then(()=>{since=Math.min(since,t0)})})}
  async function leave(){seen++;busy=false;shut?.();const r=room;room=null;inGame=false;el.hidden=true;goHome();await r?.leave()}
  function change(r,why){if(!room||r!=room)return;if(r.meta?.quick&&!r.closed){pulse||=setInterval(tick,500);const me=r.players[r.slot];if(me&&!me.ready&&!inGame&&r.meta.state=='lobby'&&r.asked!=me){r.asked=me;r.ready(true)}}if(r.closed){shut?.();room=null;inGame=false;setHash('multi');launch(null);entry(why);return}
    const m=r.meta;if(!m)return;const g=all.find(x=>x.id==m.game);g.load().catch(()=>{});
    if(m.state=='play'&&m.round!=played&&m.roster?.[r.slot]!=null&&r.now()-m.startAt<8000){played=m.round;inGame=true;shut?.();shutSheet();view?.yard.stop();el.hidden=true;r.ready(false);launch(g,mk=>createMatch(r,mk.limit,mk.byTime,mk.race));return}
    if(!inGame){if(m.state=='play'&&r.host)r.setup({state:'lobby'}).catch(()=>{});lobby()}}
  // 게임 고르기 창. 방장만 연다
  let shut=null;
  function pick(r,done){shut?.();const off=new AbortController(),d=h('div'),c=h('div','card'),gs=h('div','rgames');d.id='rgame';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label',tr('게임 고르기'));
    const close=shut=()=>{shut=null;off.abort();d.remove();document.getElementById(r?'rpick':'rquick')?.focus({preventScroll:true})};
    for(const g of games){const on=!!r&&g.id==r.meta.game,b=btn('game'+(on?' on':''),null,()=>{if(!r){close();return done(g)}if(!on)r.setup({game:g.id}).catch(()=>view?.yard.note(tr('이 게임은 아직 친구 방에서 열 수 없어요. 조금 뒤에 다시 골라 주세요.')));close()});if(r)b.setAttribute('aria-pressed',on);b.style.setProperty('--d',g.colors[4]);b.style.setProperty('--c',g.colors[1]);const i=art('c_'+g.id),t=h('span','gt');i.className='ga';t.append(h('b','',g.title));b.append(i,t);gs.append(b)}
    // 한 칸이나 두 칸이 남으면 첫 줄을 넓게 써서 빈자리를 없앤다
    gs.classList.add('r'+games.length%3);gs.classList.toggle('lots',games.length>9);gs.style.setProperty('--n',Math.ceil(games.length/2));if(games.length%3==1)gs.querySelector('.ga').src=`art/w_${games[0].id}.webp`;
    c.append(h('h2','',r?tr('게임 고르기'):tr('어떤 게임으로 대결할까요?')),...r?[]:[btn('go rany',tr('아무 게임이나 빨리'),()=>{close();done(null)})],gs,btn('rclose',tr('닫기'),close));d.append(c);d.onclick=e=>e.target==d&&close();
    d.onkeydown=e=>{e.stopPropagation();if(e.key=='Escape')close();if(e.key=='Tab'){const L=[...d.querySelectorAll('button')],n=L.indexOf(document.activeElement)+(e.shiftKey?-1:1);e.preventDefault();L.at(n%L.length).focus()}};
    addEventListener('hashchange',close,{signal:off.signal});document.body.append(d);(d.querySelector('.on')||d.querySelector('button')).focus({preventScroll:true})}
  // 놀이터와 채팅 칸은 한 번만 만든다. 다시 만들면 글을 쓰던 중에 휴대폰 자판이 닫힌다
  // 대기실은 스크롤 없이 화면 하나에 들어간다. 남는 높이는 놀이터가 쓴다
  let view=null;
  function shell(r){if(view?.room==r&&view.card.isConnected)return view;const c=h('div','card lobby'),bar=h('div','rtop'),code=btn('rcodebox',null,()=>people(r)),count=h('small'),rest=h('div','rrest'),yard=createYard(r);code.append(count,h('b','',r.code));code.setAttribute('aria-haspopup','dialog');
    const inv=btn('rinv',tr('초대'),()=>invite(r));inv.id='rinv';inv.setAttribute('aria-label',tr('친구 초대하기'));inv.setAttribute('aria-haspopup','dialog');
    const old=async()=>{const d={title:tr('한입 게임'),text:tr`한입 게임 같이 하자! 방 번호 ${r.code}`,url:inviteLink(r.code)};
      try{if(navigator.share){await navigator.share(d);return}}catch(e){if(e.name=='AbortError')return}
      try{await navigator.clipboard.writeText(d.text+' '+d.url);yard.note(tr('초대 링크를 복사했어요. 카톡에 붙여넣어 주세요!'))}catch{yard.note(tr`친구에게 방 번호 ${r.code} 를 알려주세요`)}};
    bar.append(btn('rback',tr('나가기'),leave),code,inv);c.append(yard.el,rest);el.replaceChildren(yard.bg,bar,c);return view={room:r,link:old,card:c,count,yard,rest}}
  // 초대하기: 친구 목록에서 바로 부르거나, 전처럼 링크를 보낸다
  function invite(r){sheet(tr('친구 초대하기'),(c,close)=>{const list=h('div','rpeople rcall pals2'),note=h('p','lnote'),say=t=>{note.textContent=t};note.setAttribute('role','status');c.classList.add('callbox');
    c.append(h('h2','',tr('친구 초대하기')),list,note,btn('go sec rlink',tr('링크로 초대하기'),()=>{close();view?.link()}),h('p','lnote',tr`방 번호 ${r.code}를 알려줘도 들어올 수 있어요.`));
    const load=async()=>{list.replaceChildren(h('p','',tr('친구를 불러오는 중')));let l;try{l=await crew?.()}catch(e){console.warn('crew',e);if(list.isConnected)list.replaceChildren(h('p','',tr('친구를 불러오지 못했어요.')),btn('mini2',tr('다시 불러오기'),load));return}
      if(!list.isConnected)return;if(!l){list.replaceChildren(h('p','',tr('로그인하고 친구를 추가하면 여기서 바로 초대할 수 있어요.')));return}if(!l.length){list.replaceChildren(h('p','',tr('아직 친구가 없어요. 친구 탭에서 추가하면 여기서 바로 초대할 수 있어요.')));return}
      list.replaceChildren(...l.map(x=>{const row=h('div','prow'),n=h('span'),b=btn('mini2 pyes',tr('초대'),async()=>{if(b.ariaDisabled=='true')return;/* disabled로 하면 초점이 사라져서 Esc나 뒤로 가기로 창이 안 닫힌다 */b.ariaDisabled='true';b.textContent=tr('보내는 중');try{await call.send(x.id,r.code);b.textContent=tr('보냈어요');say(x.on||!x.text?tr`${x.nick} 님의 화면에 초대가 떠요.`:tr`${x.nick} 님은 지금 접속하지 않았어요. 2분 안에 들어오면 초대가 보여요. 급하면 링크를 보내 주세요.`);setTimeout(()=>{b.ariaDisabled='false';b.textContent=tr('다시 초대')},10000)}catch(e){console.warn('call',e.message);b.ariaDisabled='false';b.textContent=tr('초대');say(tr('초대를 보내지 못했어요. 조금 뒤에 다시 하거나 링크로 초대해 주세요.'))}});
        n.append(h('b','',x.nick));if(x.text)n.append(h('small',x.on?'on':'',x.text));b.setAttribute('aria-label',tr`${x.nick} 초대하기`);row.dataset.id=x.id;row.append(x.face2,n);if(x.room==r.code)row.append(h('small','rhere',tr('함께 있어요')));else row.append(b);return row}))};load()})}
  // 방에 있는 사람 보기: 가리기, 신고하기, 방장은 내보내기. 닉네임은 textContent로만 넣는다
  async function people(r){const yard=view.yard,can=r.host&&!r.meta.quick&&Object.keys(r.players).length>1&&await r.canKick();if(room!=r||inGame)return;
    sheet(tr('방에 있는 사람'),(c,close)=>{const list=h('div','rpeople'),note=h('p','lnote');note.setAttribute('role','status');
      for(const[s,p]of Object.entries(r.players)){const me=+s==r.slot,row=h('div','prow');row.append(h('span','',p.nick+(me?tr(' (나)'):p.uid==r.meta.host?tr(' (방장)'):'')));if(me){list.append(row);continue}
        const hide=btn('mini2',yard.hushed(p.uid)?tr('보이기'):tr('가리기'),()=>{const on=!yard.hushed(p.uid);yard.hush(p.uid,on);hide.textContent=on?tr('보이기'):tr('가리기');note.textContent=on?tr('이 사람의 이름과 말을 가렸어요.'):tr('다시 보여요.')}),
          tell=btn('mini2',tr('신고'),()=>{tell.disabled=true;report('report',korean`이름: ${p.nick}, 한 말: ${yard.said[p.uid]||korean('없음')}`);yard.hush(p.uid,true);hide.textContent=tr('보이기');note.textContent=tr('신고했어요. 이 사람의 이름과 말도 가렸어요.')});
        hide.setAttribute('aria-label',tr`${p.nick} 가리기`);tell.setAttribute('aria-label',tr`${p.nick} 신고`);row.append(hide,tell);
        if(can){const out=btn('mini2 pout',tr('내보내기'),()=>ask(tr('방에서 내보낼까요?'),tr`${p.nick} 님은 이 방에 다시 들어올 수 없어요.`,tr('내보내기'),async()=>{if(r.players[s]?.uid==p.uid)await r.kick(s,p.uid)}));out.setAttribute('aria-label',tr`${p.nick} 내보내기`);row.append(out)}list.append(row)}
      c.append(h('h2','',tr('방에 있는 사람')),list,note)})}
  function lobby(){const r=room,m=r.meta,ps=r.players,ids=Object.keys(ps),others=ids.filter(i=>ps[i].uid!=m.host),me=ps[r.slot],playing=m.state=='play',quick=!!m.quick,can=r.host&&!playing&&!quick;el.hidden=false;if(!can)shut?.();
    const v=shell(r);v.yard.update();v.count.replaceChildren(quick?tr('빠른 대결 '):tr('방 번호 '),h('u','',tr`${ids.length}/${quick?CROWD:SEATS}명`));v.count.parentNode.setAttribute('aria-label',tr`방 번호 ${r.code}, ${ids.length}명. 함께 있는 사람 보기`);
    // 고른 게임 하나만 보여준다. 방장은 눌러서 바꾼다
    const g=all.find(x=>x.id==m.game),row=h('div','rrow'),now=can?btn('rnow','',()=>pick(r)):h('div','rnow'),pic=art('c_'+g.id),txt=h('span');txt.append(h('small','',can?tr('게임 고르기'):single(m.game)?tr('이번 게임'):tr`이번 게임, ${MODES[m.mode].n}`),h('b','',g.title));now.id='rpick';now.append(pic,txt);row.append(now);
    if(itemsOf(m.game,true).length){const b=btn('ritem',tr('아이템'),()=>openGuide(m.game,true));b.id='ritem';b.setAttribute('aria-label',tr('아이템 설명 보기'));row.append(b)}
    const kart=m.game=='kart'?kartRow({meta:m,can,store,sheet,setup:v=>r.setup(v).catch(()=>v.yard.note(tr('아직 맵을 바꿀 수 없어요. 조금 뒤에 다시 해주세요.'))),changed(){r.ride(kartCode(myKart(store)));if(room==r&&!inGame)lobby()}}):'';
    const ds=can&&!single(m.game)?h('div','rmode'):'';if(ds)for(const k in MODES){const b=btn('',MODES[k].n,()=>r.setup({mode:k}));b.id='rm-'+k;b.setAttribute('aria-pressed',k==m.mode);ds.append(b)}
    let act;if(playing){act=h('p','rwait2',tr`${quick?tr('다른 사람들이'):tr('친구들이')} 게임 중이에요. 이번 판이 끝나면 함께 해요.`)}
    else if(quick){const late=Date.now()-since>=quiet,s=h('p','',status(r,late)),b=btn('mini2',tr('기다리지 않고 혼자 하기'),()=>{const id=m.game;drop();solo(id)});s.id='rstate';s.setAttribute('role','status');b.id='rsolo';b.hidden=ids.length>1||!late;act=h('div','rfind');act.append(s,b)}
    else if(r.host){const ok=others.length&&others.every(i=>ps[i].ready);act=btn('go',!others.length?tr('친구를 기다리는 중'):ok?tr('시작하기'):tr('친구들이 준비하는 중'),()=>{act.disabled=true;r.start().catch(e=>{console.warn(e);lobby()})});act.id='rstart';act.disabled=!ok}
    else{act=btn('go'+(me?.ready?' sec':''),me?.ready?tr('준비 취소'):tr('준비 완료!'),()=>r.ready(!me?.ready));act.id='rready'}
    const id=v.rest.contains(document.activeElement)&&document.activeElement.id;v.rest.replaceChildren(row,kart,ds,act);if(id)document.getElementById(id)?.focus({preventScroll:true})}
  // 휴대폰의 뒤로 가기. 방에서는 한 번 묻고, 게임 중에는 메뉴를 띄운다. 한 번 더 누르면 나간다. 붙잡았으면 true
  const ASK=tr('방에서 나갈까요?');
  function hold(){if(!room||busy)return false;if(!inGame){if(document.querySelector(`#login[aria-label="${ASK}"]`))return false;shut?.();ask(ASK,room.meta?.quick?tr('빠른 시작으로 언제든 다시 만날 수 있어요.'):tr('친구들은 방에 남아 있어요.'),tr('나가기'),leave);return true}
    const q=s=>document.querySelector('#stage '+s),over=q('#over'),menu=q('#pausebox');if(over&&!over.hidden){setTimeout(()=>api.back());return true}if(!menu||!menu.hidden)return false;menu.hidden=false;return true}
  const api={hold,entry,open,leave,get code(){return room?.code},get room(){return room},
    // 결과 화면에서 대기실로
    back(){inGame=false;launch(null);if(room)change(room);else entry()},
    drop};
  return api;
  function drop(){shut?.();if(room||busy){seen++;busy=false;const r=room;room=null;inGame=false;r?.leave()}el.hidden=true}
}

// 친구: 코드로 신청하고, 받아들이면 서로의 한입타운에 놀러 갈 수 있다. 로그인한 사람만 쓴다.
// 닉네임은 다른 사람이 쓴 글이므로 textContent로만 넣는다.
import {tr} from './lang.js';
import {cleanNick} from './rank.js';
import {friendLink} from './site.js';
import {dayOf} from './farm/sea.js';
import {order,isOn,doing,roomOf} from './online.js';
import {known,artOf} from './skins.js';
import {PLAYS} from './invites.js';
import {WELCOME} from './quests.js';
import {FRIENDS,newCode,cleanCode,goodCode,showCode,pairOf,pairsOf,faceOf,faceTint} from './social.js';
const h=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e},btn=(cls,text,f)=>{const b=h('button',cls,text);b.type='button';b.onclick=f;return b};
const say=m=>Object.assign(new Error(m),{say:m}),str=s=>({stringValue:s});

// 서버와 주고받는 부분
export function createFriends({account,nick,listed,dropped,face=()=>'',ring}){
  const {api,root}=account,me=()=>account.user?.uid,doc=p=>`${root}/${p}`,commit=writes=>api(root+':commit',{writes});
  const read=d=>{const f=d.fields||{},u=(f.users?.arrayValue?.values||[]).map(x=>x.stringValue),id=u.find(x=>x!=me()),n=f.nicks?.mapValue?.fields||{},looks=f.faces?.mapValue?.fields||{};return{name:d.name,id,ok:!!f.ok?.booleanValue,mine:f.by?.stringValue==me(),nick:cleanNick(n[id]?.stringValue)||tr('이름 없음'),wave:+f.waves?.mapValue?.fields?.[id]?.integerValue||0,my:n[me()]?.stringValue||'',face:known(looks[id]?.stringValue),look:looks[me()]?.stringValue||''}};
  // 목록. 내 닉네임이나 대표 캐릭터가 바뀌었으면 친구에게 보이는 것도 고친다
  async function list(){const uid=me(),l=(await api(root+':runQuery',pairsOf(uid))).filter(x=>x.document).map(x=>read(x.document)).filter(x=>x.id),mine=face(),old=l.filter(x=>x.ok&&(x.my!=nick()||mine&&x.look!=mine));
    if(old.length&&nick())commit(old.map(x=>({update:{name:x.name,fields:{nicks:{mapValue:{fields:{[uid]:str(nick())}}},...mine&&{faces:{mapValue:{fields:{[uid]:str(mine)}}}}}},updateMask:{fieldPaths:['nicks.`'+uid+'`',...mine?['faces.`'+uid+'`']:[]]},currentDocument:{exists:true}}))).catch(e=>console.warn('nick',e));
    listed?.(l.filter(x=>x.ok));return l.sort((a,b)=>a.nick.localeCompare(b.nick,'ko'))}
  const found=async p=>(await api(root+':batchGet',{documents:[doc(p)]}))[0].found?.fields;
  async function myCode(){const had=(await found('cards/'+me()))?.code?.stringValue;if(had){return had}return makeCode()}
  // 새 코드를 만들면 예전 코드로는 더 신청할 수 없다
  async function makeCode(old){const code=newCode();await commit([...old?[{delete:doc('codes/'+old)}]:[],{update:{name:doc('codes/'+code),fields:{uid:str(me()),nick:str(nick())}},currentDocument:{exists:false}},{update:{name:doc('cards/'+me()),fields:{code:str(code)}}}]);return code}
  const accept=x=>commit([{update:{name:x.name,fields:{ok:{booleanValue:true},nicks:{mapValue:{fields:{[me()]:str(nick())}}}}},updateMask:{fieldPaths:['ok','nicks.`'+me()+'`']},currentDocument:{exists:true}}]);
  // 친구 항구에 손 흔들기. 오늘이 며칠째인지만 둘의 자료에 적는다. 친구는 한입타운을 열 때 보고 동전을 받는다
  const wave=id=>commit([{update:{name:doc('pairs/'+pairOf(me(),id)),fields:{waves:{mapValue:{fields:{[me()]:{integerValue:String(dayOf(account.now()))}}}}}},updateMask:{fieldPaths:['waves.`'+me()+'`']},currentDocument:{exists:true}}]);
  const drop=async x=>{await commit([{delete:x.name}]);if(x.ok)Promise.resolve(dropped?.(x.id)).catch(e=>console.warn('online',e.message))};
  async function add(text){const code=cleanCode(text);if(!goodCode(code))throw say(tr('친구 코드 8자리를 확인해 주세요.'));const f=await found('codes/'+code),id=f?.uid?.stringValue;if(!id)throw say(tr('이 코드를 쓰는 친구가 없어요. 다시 확인해 주세요.'));if(id==me())throw say(tr('내 코드예요. 친구의 코드를 적어 주세요.'));
    return send(id,cleanNick(f.nick?.stringValue)||tr('친구'),code)}
  // 신청하기. 순위나 채팅방에서 보고 신청할 때는 코드가 없다(프로필 창, who.js). 상대가 먼저 신청했으면 바로 친구가 된다
  async function send(id,n,code){const l=await list(),had=l.find(x=>x.id==id);if(had){if(had.ok)throw say(tr`${had.nick} 님과는 이미 친구예요.`);if(had.mine)throw say(tr`${had.nick} 님의 대답을 기다리고 있어요.`);await accept(had);return tr`${had.nick} 님과 친구가 됐어요!`}
    /* 받기만 한 신청은 세지 않는다. 모르는 사람의 신청이 쌓여도 내가 친구를 추가할 수 있다 */if(l.filter(x=>x.ok||x.mine).length>=FRIENDS)throw say(tr`친구는 ${FRIENDS}명까지 추가할 수 있어요.`);
    try{await commit([{update:{name:doc('pairs/'+pairOf(me(),id)),fields:{users:{arrayValue:{values:[me(),id].sort().map(str)}},by:str(me()),ok:{booleanValue:false},nicks:{mapValue:{fields:{[me()]:str(nick()),[id]:str(n)}}},...code&&{code:str(code)}}},currentDocument:{exists:false}}])}catch(e){if(!code&&e.status==403)throw say(tr('지금은 이 사람에게 친구 신청을 할 수 없어요.'));throw e}ring?.('pal',id);return tr`${n} 님에게 친구 신청을 보냈어요.`}
  const request=(id,n)=>send(id,cleanNick(n)||tr('친구'));
  // 나와 어떤 사이인지: friend 친구, sent 내가 신청함, asked 상대가 신청함, 없으면 빈 글
  async function how(id){const x=(await list()).find(x=>x.id==id);return!x?'':x.ok?'friend':x.mine?'sent':'asked'}
  // 친구 한입타운. 친구가 아니면 서버가 거절한다
  async function farmOf(id){const r=(await api(root+':batchGet',{documents:[doc('users/'+id)],mask:{fieldPaths:['nick','farm']}}))[0];if(!r.found)throw say(tr('친구의 한입타운을 찾지 못했어요.'));const f=r.found.fields||{};account.saw(r.readTime);return{nick:cleanNick(f.nick?.stringValue)||tr('친구'),farm:f.farm?.stringValue||''}}
  return{list,myCode,makeCode,accept,drop,add,request,how,farmOf,wave}}

// 친구 탭에 들어가는 화면
const SHOW=5;
export function createFriendsUI({bell=null,account,net,login,ask,visit,waiting,online,store,names,join}){
  let box=null,code='',draft='',run=0,look=false,friends=[],state={},paint=null,page=null,seen='';
  const fail=e=>{console.warn(e);return e.say||tr('연결하지 못했어요. 인터넷을 확인하고 다시 해주세요.')};
  const art=n=>{const i=h('img');i.src=`art/${n}.webp`;i.alt='';return i},/* 제목마다 작은 그림을 붙인다 */head=(pic,title,...more)=>{const t=h('h2'),n=h('span','',title),i=art(pic);i.className='hi';t.append(i,n,...more);return t},card=(cls,pic,title,...more)=>{const c=h('section','card '+cls);c.append(head(pic,title,...more));return c};
  // 즐겨찾기는 이 휴대폰에만 있다
  const favs=()=>new Set((store.get('favs')||'').split(',').filter(Boolean)),star=id=>{const f=favs();f.delete(id)||f.add(id);store.set('favs',[...f].join(','));show()};
  const now=()=>account.now(),live=x=>isOn(state[x.id],now()),status=async()=>online?online.read().catch(e=>{console.warn('online',e.message);return null}):{};
  const show=()=>{seen=sign();paint?.();page?.paint()},sign=()=>friends.map(x=>x.id+live(x)+doing(state[x.id],now(),names)+roomOf(state[x.id],now())).join();
  // 친구 화면을 보는 동안에만 새로 읽는다. 달라진 것이 없으면 그대로 둔다
  setInterval(async()=>{if(document.hidden||!account.user||!friends.length||!page&&!(box?.isConnected&&box.offsetParent))return;const my=run,s=await status();if(my!=run)return;if(s)state=s;
    // 누르고 있는 단추가 바뀌면 누른 것이 사라진다
    if(sign()!=seen&&!document.querySelector('.pals2 :active'))show()},15000);
  // 방에서 부를 친구들. 접속한 친구가 먼저다. 접속 상태를 숨겼으면 친구의 상태도 모른다
  async function crew(){const[l,s]=await Promise.all([net.list(),status()]),pal=l.filter(x=>x.ok),st=s||{};return order(pal,st,favs(),now()).map(x=>({...x,on:isOn(st[x.id],now()),text:doing(st[x.id],now(),names),room:roomOf(st[x.id],now())}))}
  function panel(){look=true;box=h('div','pals2');draw();return box}
  function draw(msg=''){if(!box)return;const my=++run;paint=null;box.replaceChildren();
    if(!account.user){const c=card('','i_friends',tr('내 친구'));c.append(h('p','',draft?tr`친구가 초대했어요! 처음 가입하고 게임 ${PLAYS}판을 하면 동전 ${WELCOME.toLocaleString()}개를 받아요.`:tr('로그인하면 친구를 추가하고 서로의 한입타운에 놀러 갈 수 있어요.')),btn('go sec',tr('로그인하고 친구 추가'),()=>login.open(tr('로그인하면 친구를 추가하고 서로의 한입타운에 놀러 갈 수 있어요.'))));box.append(c);return}
    const note=h('p','pnote',msg);note.setAttribute('role','status');const mine=h('div','pcode'),num=h('b','','· · · ·'),share=btn('mini2',null,send),lists=h('div','plist'),c=card('paddbox','i_search',tr('친구 추가'));share.append(art('i_mail'),tr('보내기'));mine.append(h('small','',tr('내 친구 코드')),num,share);share.disabled=true;
    const wait=card('pwait','i_friends',tr('내 친구'));wait.append(h('p','',tr('불러오는 중')));lists.append(wait);
    const f=h('form','padd'),i=h('input'),go=h('button','mini2',tr('신청'));i.id='pcode';i.placeholder=tr('친구 코드 8자리');i.setAttribute('aria-label',tr('친구 코드 8자리'));i.autocomplete='off';i.autocapitalize='characters';i.spellcheck=false;i.maxLength=12;i.value=draft;i.oninput=()=>{draft=i.value};
    f.onsubmit=async e=>{e.preventDefault();if(go.disabled)return;go.disabled=true;try{const t=await net.add(draft);draft='';draw(t)}catch(e){note.textContent=fail(e);go.disabled=false}};f.append(i,go);
    c.append(mine,f,btn('plink',tr('내 코드 새로 만들기'),()=>ask(tr('코드를 새로 만들까요?'),tr('예전 코드로는 더 이상 신청할 수 없어요. 지금 친구는 그대로예요.'),tr('새로 만들기'),async()=>{await net.makeCode(code);draw(tr('새 코드를 만들었어요.'))})));
    box.append(note,...draft?[c,lists]:[lists,c]);
    async function send(){note.textContent=await share2(code)||note.textContent}
    (async()=>{try{const[c,l,s]=await Promise.all([net.myCode(),net.list(),status()]);if(my!=run)return;code=c;num.textContent=showCode(c);share.disabled=false;friends=l.filter(x=>x.ok);state=s||{};if(s)online?.tidy(friends,s);fill(lists,l,note)}catch(e){if(my==run){note.textContent=fail(e);const b=card('pwait','i_friends',tr('내 친구'));b.append(btn('mini2',tr('다시 불러오기'),()=>draw()));lists.replaceChildren(b)}}})()}
  // 초대 글과 링크를 보낸다. 보내기 창이 없으면 복사하고, 화면에 보일 말을 돌려준다
  async function share2(code){const d={title:tr('한입 게임'),text:tr`한입 게임 같이 하자! 처음 가입하고 게임 ${PLAYS}판을 하면 동전 ${WELCOME.toLocaleString()}개를 받아. 내 친구 코드 ${showCode(code)}`,url:friendLink(code)};try{if(navigator.share){await navigator.share(d);return''}}catch(e){if(e.name=='AbortError')return''}
    try{await navigator.clipboard.writeText(d.text+' '+d.url);return tr('친구에게 보낼 글을 복사했어요. 카톡에 붙여넣어 주세요!')}catch{return tr`친구에게 코드 ${showCode(code)} 를 알려주세요`}}
  const face=(x,cls='')=>{const a=h('i','pface '+cls);const i=h('img');i.alt='';i.src=artOf(x.face||faceOf(x.id));a.style.background=faceTint(x.id,x.face);a.append(i);return a};
  const row=(x,text,...b)=>{const r=h('div','prow'),n=h('span');n.append(h('b','',x.nick),h('small','',text));r.append(face(x),n,...b);return r};
  // 친구 한 줄: 접속하면 초록 동그라미와 하는 일, 방에 있으면 같이 하기
  function pal(x,fav){const on=live(x),t=doing(state[x.id],now(),names),room=roomOf(state[x.id],now()),r=h('div','prow'),n=h('span'),b=h('b','',x.nick),m=btn('pmore',null,()=>menu(x));
    const v=btn('mini2 pyes '+(room?'pjoin':'pgo'),room?tr('같이 하기'):null,()=>room?join(room):visit(x.id));if(!room)v.append(art('i_farm'),tr('놀러 가기'));v.setAttribute('aria-label',x.nick+(room?tr(' 님의 방에 들어가기'):tr(' 한입타운 가기')));
    n.append(b);if(fav.has(x.id)){const s=h('i','pstar','★');s.setAttribute('role','img');s.setAttribute('aria-label',tr('즐겨찾기'));b.append(s)}if(t)n.append(h('small',on?'on':'',t));m.append(h('i'),h('i'),h('i'));m.setAttribute('aria-label',tr`${x.nick} 더 보기`);r.dataset.id=x.id;r.append(face(x,on?'on':online&&!online.hidden?'off':''),n,v,m);return r}
  function menu(x){login.sheet(x.nick,(c,close)=>{const on=favs().has(x.id),b=(cls,t,f)=>btn('pact '+cls,t,()=>{close();f()});c.append(h('h2','',x.nick),b('',on?tr('즐겨찾기 빼기'):tr('★ 즐겨찾기 추가'),()=>star(x.id)),b('',tr('한입타운 놀러 가기'),()=>visit(x.id)),
    b('pdel',tr('친구 삭제'),()=>ask(tr('친구를 삭제할까요?'),tr`${x.nick} 님과 서로의 한입타운에 갈 수 없게 돼요.`,tr('친구 삭제'),async()=>{await net.drop(x);friends=friends.filter(y=>y.id!=x.id);page?.paint();draw(tr('친구를 삭제했어요.'))})))})}
  function fill(el,l,note){const act=(b,f,t)=>{b.onclick=async()=>{b.disabled=true;try{await f();draw(t)}catch(e){note.textContent=fail(e);b.disabled=false}};return b};
    const asks=l.filter(x=>!x.ok&&!x.mine),sent=l.filter(x=>!x.ok&&x.mine);waiting(asks.length);el.replaceChildren();
    if(asks.length){const c=card('pasks','i_mail',tr('친구 신청이 왔어요'));c.append(...asks.map(x=>row(x,tr('친구가 되고 싶어 해요'),act(btn('mini2 pyes',tr('수락')),()=>net.accept(x),tr`${x.nick} 님과 친구가 됐어요!`),act(btn('mini2',tr('거절')),()=>net.drop(x),tr('신청을 거절했어요.')))));el.append(c)}
    const c=card('pmain','i_friends',tr('내 친구'));el.append(c);
    // 친구가 많으면 접속 중인 친구를 먼저 다섯까지 보여주고, 나머지는 모두 보기에 둔다
    paint=()=>{const fav=favs(),s=order(friends,state,fav,now()),on=s.filter(live).length,t=head('i_friends',tr('내 친구'));t.append(h('small','',tr`${friends.length}명`));if(on)t.append(h('em','pon',tr`접속 중 ${on}`));
      const some=s.length<=SHOW?s:s.slice(0,Math.min(SHOW,Math.max(3,on)));c.replaceChildren(t,...some.map(x=>pal(x,fav)));if(!s.length)c.append(h('p','',tr('아직 친구가 없어요. 내 코드를 보내거나 친구의 코드를 적어 보세요.')));if(some.length<s.length)c.append(btn('pall',tr('친구 모두 보기'),all))};show();
    // 앱에서 아직 알림을 켜지 않았으면 한 번에 켤 수 있게 한다
    if(bell?.off()){const c=card('pbell','i_mail',tr('친구 소식 알림')),p=h('p','',tr('친구가 방으로 부르거나 친구 신청이 오면 휴대폰 알림으로 알려드려요.')),b=btn('mini2 pyes',tr('알림 받기'),async()=>{b.disabled=true;if(await bell.on())c.remove();else{p.textContent=bell.why();b.disabled=false}});c.append(p,b);el.append(c)}
    if(sent.length){const c=card('psent','i_moon',tr('대답을 기다리는 중'));c.append(...sent.map(x=>row(x,tr('아직 답하지 않았어요'),act(btn('mini2',tr('취소')),()=>net.drop(x),tr('신청을 취소했어요.')))));el.append(c)}
    // 새 신청이 왔거나 링크로 열었으면 친구 칸이 바로 보이게 한다
    if(look&&(asks.length||draft))box.scrollIntoView({block:'start'});look=false}
  // ---- 친구 모두 보기: 닉네임으로 찾기, 접속 중과 즐겨찾기만 보기. 모양은 고객센터(support.css)와 같다
  function all(){page?.close();const from=document.activeElement,off=new AbortController(),el=h('div'),head=h('header','chead'),title=h('h2'),b=btn('cback',null,()=>close()),body=h('div','cbody pals2 pfull'),find=h('label','cfind'),i=h('input'),chips=h('div','cchips'),list=h('div','plist');let only='';
    const close=()=>{if(!page)return;page=null;off.abort();el.remove();if(from?.isConnected)from.focus({preventScroll:true});else document.querySelector('.pall')?.focus({preventScroll:true})};
    el.id='center';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',tr('내 친구'));b.setAttribute('aria-label',tr('닫기'));b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    i.type='search';i.placeholder=tr('닉네임으로 찾기');i.setAttribute('aria-label',tr('닉네임으로 찾기'));i.autocomplete='off';i.enterKeyHint='search';i.oninput=()=>draw();find.append(art('i_search'),i);
    const chip=(k,t)=>{const x=btn('cchip',t,()=>{only=k;draw()});x.dataset.k=k;x.setAttribute('aria-pressed',only==k);return x},group=(t,l,fav,cls)=>{const c=h('section','ccard');c.append(h('h3','pgroup '+cls,`${t} ${l.length}`),...l.map(x=>pal(x,fav)));return c};
    const draw=()=>{const fav=favs(),s=order(friends,state,fav,now()),on=s.filter(live),f=s.filter(x=>fav.has(x.id)),q=i.value.trim().toLowerCase().replace(/\s/g,''),k=document.activeElement?.closest?.('.cchip')?.dataset.k;title.textContent=tr`내 친구 ${s.length}명`;chips.replaceChildren(chip('',tr`전체 ${s.length}`),chip('on',tr`접속 중 ${on.length}`),chip('fav',tr`★ 즐겨찾기 ${f.length}`));if(k!=null)chips.querySelector(`[data-k="${k}"]`).focus({preventScroll:true});
      const l=(only=='on'?on:only=='fav'?f:s).filter(x=>x.nick.toLowerCase().replace(/\s/g,'').includes(q)),a=l.filter(live),z=l.filter(x=>!live(x));list.replaceChildren(...a.length?[group(tr('접속 중'),a,fav,'on')]:[],...z.length?[group(online?.hidden?tr('친구'):tr('쉬는 중'),z,fav,online?.hidden?'none':'')]:[]);
      if(!l.length){const c=h('section','ccard cmid');c.append(h('p','cempty',q?tr('찾는 친구가 없어요.'):only=='fav'?tr('점 세 개를 누르면 즐겨찾기에 추가할 수 있어요.'):tr('지금 접속한 친구가 없어요.')));list.append(c)}
      if(online?.hidden)list.append(h('p','cnote',tr('접속 상태를 숨기고 있어서 친구의 상태도 보이지 않아요. 설정에서 바꿀 수 있어요.')))};
    el.onkeydown=e=>{e.stopPropagation();if(e.key=='Escape')return close();if(e.key=='Tab'){const f=[...el.querySelectorAll('button,input')].filter(x=>x.offsetParent),a=document.activeElement;if(e.shiftKey?a==f[0]:a==f.at(-1)){e.preventDefault();f.at(e.shiftKey?-1:0).focus()}}};
    addEventListener('hashchange',close,{signal:off.signal});head.append(b,title);body.append(find,chips,list);el.append(head,body);page={close,paint:draw};draw();document.body.append(el);b.focus({preventScroll:true})}
  return{panel,draw,crew,face,async share(){try{return await share2(code||=await net.myCode())}catch(e){return fail(e)}},invite(c){draft=c},close:()=>page?.close()}}

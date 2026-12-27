// 친구: 코드로 신청하고, 받아들이면 서로의 농장에 놀러 갈 수 있다. 로그인한 사람만 쓴다.
// 닉네임은 다른 사람이 쓴 글이므로 textContent로만 넣는다.
import {cleanNick} from './rank.js';
import {friendLink} from './site.js';
import {dayOf} from './farm/sea.js';
import {FRIENDS,newCode,cleanCode,goodCode,showCode,pairOf,pairsOf,faceOf,faceTint} from './social.js';
const h=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e},btn=(cls,text,f)=>{const b=h('button',cls,text);b.type='button';b.onclick=f;return b};
const say=m=>Object.assign(new Error(m),{say:m}),str=s=>({stringValue:s});

// 서버와 주고받는 부분
export function createFriends({account,nick}){
  const {api,root}=account,me=()=>account.user?.uid,doc=p=>`${root}/${p}`,commit=writes=>api(root+':commit',{writes});
  const read=d=>{const f=d.fields||{},u=(f.users?.arrayValue?.values||[]).map(x=>x.stringValue),id=u.find(x=>x!=me()),n=f.nicks?.mapValue?.fields||{};return{name:d.name,id,ok:!!f.ok?.booleanValue,mine:f.by?.stringValue==me(),nick:cleanNick(n[id]?.stringValue)||'이름 없음',wave:+f.waves?.mapValue?.fields?.[id]?.integerValue||0,my:n[me()]?.stringValue||''}};
  // 목록. 내 닉네임이 바뀌었으면 친구에게 보이는 이름도 고친다
  async function list(){const uid=me(),l=(await api(root+':runQuery',pairsOf(uid))).filter(x=>x.document).map(x=>read(x.document)).filter(x=>x.id),old=l.filter(x=>x.ok&&x.my!=nick());
    if(old.length&&nick())commit(old.map(x=>({update:{name:x.name,fields:{nicks:{mapValue:{fields:{[uid]:str(nick())}}}}},updateMask:{fieldPaths:['nicks.`'+uid+'`']},currentDocument:{exists:true}}))).catch(e=>console.warn('nick',e));
    return l.sort((a,b)=>a.nick.localeCompare(b.nick,'ko'))}
  const found=async p=>(await api(root+':batchGet',{documents:[doc(p)]}))[0].found?.fields;
  async function myCode(){const had=(await found('cards/'+me()))?.code?.stringValue;if(had){return had}return makeCode()}
  // 새 코드를 만들면 예전 코드로는 더 신청할 수 없다
  async function makeCode(old){const code=newCode();await commit([...old?[{delete:doc('codes/'+old)}]:[],{update:{name:doc('codes/'+code),fields:{uid:str(me()),nick:str(nick())}},currentDocument:{exists:false}},{update:{name:doc('cards/'+me()),fields:{code:str(code)}}}]);return code}
  const accept=x=>commit([{update:{name:x.name,fields:{ok:{booleanValue:true},nicks:{mapValue:{fields:{[me()]:str(nick())}}}}},updateMask:{fieldPaths:['ok','nicks.`'+me()+'`']},currentDocument:{exists:true}}]);
  // 친구 항구에 손 흔들기. 오늘이 며칠째인지만 둘의 자료에 적는다. 친구는 농장을 열 때 보고 동전을 받는다
  const wave=id=>commit([{update:{name:doc('pairs/'+pairOf(me(),id)),fields:{waves:{mapValue:{fields:{[me()]:{integerValue:String(dayOf(account.now()))}}}}}},updateMask:{fieldPaths:['waves.`'+me()+'`']},currentDocument:{exists:true}}]);
  const drop=x=>commit([{delete:x.name}]);
  async function add(text){const code=cleanCode(text);if(!goodCode(code))throw say('친구 코드 8자리를 확인해 주세요.');const f=await found('codes/'+code),id=f?.uid?.stringValue;if(!id)throw say('이 코드를 쓰는 친구가 없어요. 다시 확인해 주세요.');if(id==me())throw say('내 코드예요. 친구의 코드를 적어 주세요.');
    const l=await list(),had=l.find(x=>x.id==id);if(had){if(had.ok)throw say(`${had.nick} 님과는 이미 친구예요.`);if(had.mine)throw say(`${had.nick} 님의 대답을 기다리고 있어요.`);await accept(had);return`${had.nick} 님과 친구가 됐어요!`}
    if(l.length>=FRIENDS)throw say(`친구는 ${FRIENDS}명까지 추가할 수 있어요.`);const n=cleanNick(f.nick?.stringValue)||'친구';
    await commit([{update:{name:doc('pairs/'+pairOf(me(),id)),fields:{users:{arrayValue:{values:[me(),id].sort().map(str)}},by:str(me()),ok:{booleanValue:false},nicks:{mapValue:{fields:{[me()]:str(nick()),[id]:str(n)}}},code:str(code)}},currentDocument:{exists:false}}]);return`${n} 님에게 친구 신청을 보냈어요.`}
  // 친구 농장. 친구가 아니면 서버가 거절한다
  async function farmOf(id){const r=(await api(root+':batchGet',{documents:[doc('users/'+id)],mask:{fieldPaths:['nick','farm']}}))[0];if(!r.found)throw say('친구의 농장을 찾지 못했어요.');const f=r.found.fields||{};account.saw(r.readTime);return{nick:cleanNick(f.nick?.stringValue)||'친구',farm:f.farm?.stringValue||''}}
  return{list,myCode,makeCode,accept,drop,add,farmOf,wave}}

// 친구 탭에 들어가는 화면
export function createFriendsUI({account,net,login,ask,visit,waiting}){
  let box=null,code='',draft='',run=0,look=false;
  const fail=e=>{console.warn(e);return e.say||'연결하지 못했어요. 인터넷을 확인하고 다시 해주세요.'};
  const art=n=>{const i=h('img');i.src=`art/${n}.webp`;i.alt='';return i},card=(cls,title,...more)=>{const c=h('section','card '+cls),t=h('h2','',title);t.append(...more);c.append(t);return c};
  function panel(){look=true;box=h('div','pals2');draw();return box}
  function draw(msg=''){if(!box)return;const my=++run;box.replaceChildren();
    if(!account.user){const c=card('','내 친구');c.append(h('p','','로그인하면 친구를 추가하고 서로의 농장에 놀러 갈 수 있어요.'),btn('go sec','로그인하고 친구 추가',()=>login.open('로그인하면 친구를 추가하고 서로의 농장에 놀러 갈 수 있어요.')));box.append(c);return}
    const note=h('p','pnote',msg);note.setAttribute('role','status');const mine=h('div','pcode'),num=h('b','','· · · ·'),share=btn('mini2',null,send),lists=h('div','plist'),c=card('paddbox','친구 추가');share.append(art('i_mail'),'보내기');mine.append(h('small','','내 친구 코드'),num,share);share.disabled=true;
    const wait=card('pwait','내 친구');wait.append(h('p','','불러오는 중'));lists.append(wait);
    const f=h('form','padd'),i=h('input'),go=h('button','mini2','신청');i.id='pcode';i.placeholder='친구 코드 8자리';i.setAttribute('aria-label','친구 코드 8자리');i.autocomplete='off';i.autocapitalize='characters';i.spellcheck=false;i.maxLength=12;i.value=draft;i.oninput=()=>{draft=i.value};
    f.onsubmit=async e=>{e.preventDefault();if(go.disabled)return;go.disabled=true;try{const t=await net.add(draft);draft='';draw(t)}catch(e){note.textContent=fail(e);go.disabled=false}};f.append(i,go);
    c.append(mine,f,btn('plink','내 코드 새로 만들기',()=>ask('코드를 새로 만들까요?','예전 코드로는 더 이상 신청할 수 없어요. 지금 친구는 그대로예요.','새로 만들기',async()=>{await net.makeCode(code);draw('새 코드를 만들었어요.')})));
    box.append(note,...draft?[c,lists]:[lists,c]);
    async function send(){const d={title:'한입 게임',text:`한입 게임에서 친구 하자! 내 친구 코드 ${showCode(code)}`,url:friendLink(code)};try{if(navigator.share){await navigator.share(d);return}}catch(e){if(e.name=='AbortError')return}
      try{await navigator.clipboard.writeText(d.text+' '+d.url);note.textContent='친구에게 보낼 글을 복사했어요. 카톡에 붙여넣어 주세요!'}catch{note.textContent='친구에게 코드 '+showCode(code)+' 를 알려주세요'}}
    (async()=>{try{const[c,l]=await Promise.all([net.myCode(),net.list()]);if(my!=run)return;code=c;num.textContent=showCode(c);share.disabled=false;fill(lists,l,note)}catch(e){if(my==run){note.textContent=fail(e);const b=card('pwait','내 친구');b.append(btn('mini2','다시 불러오기',()=>draw()));lists.replaceChildren(b)}}})()}
  function fill(el,l,note){const act=(b,f,t)=>{b.onclick=async()=>{b.disabled=true;try{await f();draw(t)}catch(e){note.textContent=fail(e);b.disabled=false}};return b},row=(x,...b)=>{const r=h('div','prow'),a=h('i','pface');a.style.background=faceTint(x.id);a.append(art('f_'+faceOf(x.id)));r.append(a,h('span','',x.nick),...b);return r};
    const asks=l.filter(x=>!x.ok&&!x.mine),sent=l.filter(x=>!x.ok&&x.mine),ok=l.filter(x=>x.ok);waiting(asks.length);el.replaceChildren();
    if(asks.length){const c=card('pasks','친구 신청이 왔어요');c.append(...asks.map(x=>row(x,act(btn('mini2 pyes','수락'),()=>net.accept(x),`${x.nick} 님과 친구가 됐어요!`),act(btn('mini2','거절'),()=>net.drop(x),'신청을 거절했어요.'))));el.append(c)}
    const c=card('','내 친구',h('small','',ok.length+'명'));c.append(...ok.map(x=>{const v=btn('mini2 pyes pgo',null,()=>visit(x.id)),d=btn('pmore',null,()=>ask('친구를 삭제할까요?',`${x.nick} 님과 서로의 농장에 갈 수 없게 돼요.`,'친구 삭제',async()=>{await net.drop(x);draw('친구를 삭제했어요.')}));v.append(art('i_farm'),'놀러 가기');d.append(h('i'),h('i'),h('i'));v.setAttribute('aria-label',x.nick+' 농장 가기');d.setAttribute('aria-label',x.nick+' 친구 삭제');return row(x,v,d)}));
    if(!ok.length)c.append(h('p','','아직 친구가 없어요. 내 코드를 보내거나 친구의 코드를 적어 보세요.'));el.append(c);
    if(sent.length){const c=card('','대답을 기다리는 중');c.append(...sent.map(x=>row(x,act(btn('mini2','취소'),()=>net.drop(x),'신청을 취소했어요.'))));el.append(c)}
    // 새 신청이 왔거나 링크로 열었으면 친구 칸이 바로 보이게 한다
    if(look&&(asks.length||draft))box.scrollIntoView({block:'start'});look=false}
  return{panel,draw,invite(c){draft=c},gone(){box=null;run++}}}

import {tr} from './lang.js';
import './press.js';
import './paper.js';
import {board,bestKey,modesOf,fold} from './rules.js';
import {games,all,boards} from './games.js';
import {createRank,nickOf,guestName} from './rank.js';
import {building,fit,cells,CELLS} from './names.js';
import {rude} from './words.js';
import {tester,FUND,ROUND} from './testers.js';
import {createFaces} from './faces.js';
import {createWho} from './who.js';
import {createRanking,rankButton} from './ranking.js';
import {createHome} from './home.js';
import {createPlan,news,growing} from './farm/plan.js';
import {canMulti} from './net.js';
import {firebase} from './config.js';
import {createAccount} from './account.js';
import {createLogin} from './login.js';
import {createRoomUI} from './room.js';
import {openSettings} from './settings.js';
import {applyCalm} from './prefs.js';
import {createScene} from './scene.js';
import {createFriends,createFriendsUI} from './friends.js';
import {createInvites} from './invites.js';
import {createOnline} from './online.js';
import {createCalls} from './calls.js';
import {createChat} from './chat.js';
import {fetchWords,learn} from './words.js';
import {createSkins,artOf,ALL} from './skins.js';
import {keep,freshen,load} from './update.js';
import {createReport} from './report.js';
import {createSupport} from './support.js';
import {createStats} from './stats.js';
import {music} from './music.js';
import {createTrial} from './candy.js';
import {createNotify,CROP,ASKED,CALL,PAL,HELP,FAR,BLOCKED} from './notify.js';
import {createPush} from './push.js';
import {createForce} from './force.js';
const $=i=>document.getElementById(i);
export const store={get:k=>{try{return localStorage.getItem(k)}catch{return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch{}}};
// 첫 버전의 최고 기록은 Easy 기록으로 이어받는다
if(store.get('tofu-best')&&!store.get('tofu-best-easy'))store.set('tofu-best-easy',store.get('tofu-best'));

fold(store);
const report=createReport({store,url:firebase?.databaseURL}),stats=createStats({store,url:firebase?.databaseURL});stats.visit();
const ids=boards,account=createAccount({store,cfg:firebase,ids}),rank=createRank(store,firebase,account),faces=firebase?createFaces({account,store,cfg:firebase,face:()=>skins.face||skins.worn('tofu')}):null,who=faces?createWho({account,faces,friends:()=>friends,login:()=>login,changed:()=>pals?.draw()}):null,ranking=rank.open=createRanking({store,rank,games,who}),// 불러오는 화면: 그 게임의 풍경(art/l_, 눕히면 w_) 위로 캐릭터가 굴러간다. 그림은 tests/mock/art.html이 그린다
  waiting=(tall,wide,color,face,text)=>`<div class="wait" style="background:${color}"><picture><source media="(orientation:landscape)" srcset="art/${wide}.webp"><img class="wbg" src="art/${tall}.webp" alt=""></picture><img class="roll" src="${face}" alt=""><p>${text}</p></div>`,WAIT=g=>waiting(g.off?'w_'+g.id:'l_'+g.id,'w_'+g.id,g.colors[0],g.face,tr('불러오는 중'));
// 불러오는 그림을 게임 위에 그대로 덮어 두었다가 게임이 첫 장면을 그린 다음 스르르 걷는다. 그림이 다 뜨기 전에 게임이 먼저 열려서 색만 보이는 일이 없게, 그림을 받을 때까지 기다린다
const pause=ms=>new Promise(r=>setTimeout(r,ms)),veil=(g,least)=>{const s=$('stage');s.innerHTML=WAIT(g);const e=s.firstElementChild,i=e.querySelector('.wbg'),t=performance.now();
  return{async ready(){await Promise.race([i.decode().catch(()=>{}),pause(2500)]);const left=least-(performance.now()-t);if(left>0)await pause(left);await new Promise(r=>{requestAnimationFrame(()=>requestAnimationFrame(r));setTimeout(r,200)})},
    lift(){e.classList.add('veil');$('stage').append(e);requestAnimationFrame(()=>requestAnimationFrame(()=>{e.classList.add('off');setTimeout(()=>e.remove(),480)}))}}};
let cur=null,token=0,quick=null;// quick: 준비 화면 없이 바로 시작할 [게임, play나 learn]
// ---- 스킨. 화면(closet.js)은 처음 열 때 불러온다. 대표 캐릭터를 바꿨으면 닫을 때 친구에게도 알린다
let rich='',view=null,closet=null,shown='';const skins=createSkins({store,account,changed:()=>dress(),wore:()=>createPlan(store,account.now).did('wear')});
const myArt=()=>artOf(skins.face||skins.worn('tofu')),dress=()=>{$('who').querySelector('img').src=myArt();view?.dress(myArt(),skins.news);view?.quest(quests().ready()>0||skins.prize)};
// 별사탕 상점에서 산 뒤 한입타운이 열리면 놓을 물건
let putting='';
async function wardrobe(id='',page){try{shown=skins.face;closet??=(await load(()=>import('./closet.js'))).createCloset({home:{look:()=>estate().look,wear:k=>{estate().style(k);if(farm&&!visiting)again()},settle:y=>{if(store.get('cleared')==rich+ROUND)estate().settle(y)},had:k=>estate().items.filter(o=>o.k==k).length,place:k=>{if(farm&&!visiting)farm.place?.(k);else putting=k}},quests:questing,attend:attending,skins,store,karted:dress,trial:()=>!!rich&&rich==account.user?.uid?store:null,go:to=>open(to),guest:()=>account.enabled&&!account.user?()=>login.open(tr('로그인하면 스킨이 계정에 저장돼서 휴대폰을 바꿔도 남아요.')):null,closed(){drawCoins();faces?.push();if(friends&&account.user&&skins.face!=shown)friends.list().catch(e=>console.warn('face',e.message))}});id?closet.show(id):closet.open(page)}catch(e){console.warn(e);report('closet',e);login.note(tr('내 캐릭터를 열지 못했어요. 인터넷을 확인하고 다시 해주세요.'))}}
addEventListener('reaped',e=>skins.tally('reap',e.detail));addEventListener('flight',e=>skins.reach('flight',e.detail));
// ---- 퀘스트. 화면은 처음 열 때 불러온다
let book=null;const quests=()=>createPlan(store,account.now).quest;const invites=account.enabled?createInvites({account,store,know:x=>{quests().know(x);view?.quest(quests().ready()>0||skins.prize)}}):null;account.joining((...a)=>invites?.first(...a));
async function questing(){try{book??=(await load(()=>import('./questbook.js'))).createQuestbook({quests,skins,prize:m=>skins.award(m),show:wardrobe,go:to=>to=='skins'?wardrobe():open(to),invites:invites&&{read:()=>account.user?invites.read():Promise.resolve(null),user:()=>!!account.user,login:()=>login.open(tr('처음 가입하면 친구를 초대하고 선물을 받을 수 있어요.')),share:()=>pals?.share()},closed(){drawCoins();view?.quest(quests().ready()>0||skins.prize)}});book.open()}catch(e){console.warn(e);report('quests',e);login.note(tr('퀘스트를 열지 못했어요. 인터넷을 확인하고 다시 해주세요.'))}}
// ---- 출석체크
let desk2=null,bell=null;
// 서버가 보내는 알림을 켜는 단추에 쓰는 것. 받을 수 없는 곳(웹, 로그인 전)에서는 단추가 나오지 않는다
const farBell=(...keys)=>({off:()=>!!(bell&&push?.can&&account.user)&&keys.every(k=>!bell.on(k)),on:async()=>{for(const k of keys)if(!await bell.enable(k))return false;push.changed();return true},why:BLOCKED});
async function attending(){try{desk2??=(await load(()=>import('./attend.js'))).createAttend({skins,bell:()=>bell,earn:()=>wardrobe('','earn'),closed(){drawCoins();view?.quest(quests().ready()>0||skins.prize)}});desk2.open()}catch(e){console.warn(e);report('attend',e);login.note(tr('출석체크를 열지 못했어요. 인터넷을 확인하고 다시 해주세요.'))}}
// ---- 처음 온 사람에게 하는 안내. tour: new 아직 안 봄, 1 봤거나 건너뜀, no 안 보여줌(시험)
let tour=null,touring=0;const showTour=()=>{clearTimeout(touring);touring=setTimeout(async()=>{if(tour||cur||tab!='home'||location.hash||!$('gate').hidden||document.querySelector('[role=dialog]'))return;try{const m=await load(()=>import('./tour.js'));if(tour||location.hash)return;tour=m.startTour({open,ended(){tour=null;store.set('tour','1')}})}catch(e){console.warn(e);report('tour',e)}},700)};
// ---- 닉네임: 로그인하면 정하고, 로그인하지 않은 사람은 Guest 이름을 저절로 받는다(rank.js). 로그인을 쓰지 않는 곳(시험)에서는 처음에 묻는다
// 로그인하지 않고 정해 둔 예전 닉네임은 nick-was에 옮겨 두었다가 로그인할 때 적어 준다. 빈 글이면 닉네임을 물어야 한다
const settle=()=>{const n=nickOf(store);if(account.user||!account.enabled)return n;const old=store.get('guest'),g=guestName(store);if(n){store.set('nick-was',n);store.set('nick','');rank.renameLocal(ids,n,g)}else if(!old&&!store.get('tour'))store.set('tour','new');return g};
let entered=settle(),after=null;
// 위쪽 닉네임은 자르지 않는다. 자리가 좁으면 글자를 줄이고, 그래도 넘치면 두 줄로 쓴다
const fitWho=()=>{const e=$('who').querySelector('span'),w=e.clientWidth-1,l=[...e.textContent],put=s=>e.style.setProperty('font-size',s.toFixed(1)+'px','important');if(w<9||!l.length)return;e.textContent=l.join('');put(40);const one=w/(e.scrollWidth/40);if(one>=12.5)return put(Math.min(16,one));
  const m=Math.ceil(l.length/2);e.replaceChildren(l.slice(0,m).join(''),document.createElement('br'),l.slice(m).join(''));put(40);put(Math.min(14,w/(e.scrollWidth/40)))};new ResizeObserver(fitWho).observe($('who').querySelector('span'));document.fonts?.addEventListener('loadingdone',fitWho);
const drawWho=()=>{$('who').querySelector('span').textContent=entered;fitWho();$('who').setAttribute('aria-label',tr`내 정보, ${entered} 님`);dress();drawCoins()};
// 위쪽 수는 길면 줄인다. 휴대폰은 1만부터 1.2만처럼, 넓은 화면은 10만부터. 가진 것보다 많아 보이지 않게 버린다
const slim=matchMedia('(max-width:419px)'),few=n=>n<(slim.matches?1e4:1e5)?n.toLocaleString():tr`${n<1e5?Math.floor(n/1e3)/10:Math.floor(n/1e4)}만`;slim.addEventListener('change',()=>drawCoins());
// 위쪽 동전. 한입타운에 저장된 값을 읽는다.
// 시험 계정의 동전을 한 번만 5만 개로. 서버의 것을 받은 뒤에 해야 하고, 예전 앱이 g를 지워도 되풀이하지 않게 이 휴대폰에도 적는다
const fund=async id=>{const mark=id+ROUND;if(!id||store.get('funded')==id&&store.get('cleared')==mark||!await tester(id)||account.user?.uid!=id)return;if(store.get('funded')!=id){createPlan(store,account.now).fund(FUND);store.set('funded',id)}
  // 별사탕 물건 비우기: 이 기기의 지갑과 계정의 한입타운을 함께. 다른 기기에서 이미 비웠으면 지갑만 비운다
  if(store.get('cleared')!=mark){store.set('gem-before',JSON.stringify({farm:store.get('farm'),wallet:store.get('candy-trial')}));createTrial(store).drop();createPlan(store,account.now).clear(ROUND);store.set('cleared',mark)}drawCoins()};
const drawCoins=()=>{const id=account.user?.uid||'',n=createPlan(store,account.now).coins;$('coins').querySelector('b').textContent=few(n);drawCandy();$('coins').setAttribute('aria-label',tr`한입타운 동전 ${n.toLocaleString()}개, 한입타운 가기`);if(id&&rich!=id)tester(id).then(y=>{if(y&&rich!=id&&account.user?.uid==id){rich=id;drawCoins();account.fresh().then(()=>!farm&&fund(id)).catch(()=>{/* 다음에 한입타운을 열 때 맞춘다 */})}})};$('coins').onclick=()=>open('farm');
// 위쪽 별사탕. 아직 문을 열지 않아서 0개다. 시험 계정은 미리보기로 충전한 수가 나오고, 누르면 상점 미리보기로 간다(js/candy.js)
const candyLeft=()=>rich&&rich==account.user?.uid?createTrial(store).total:0,drawCandy=()=>{const n=candyLeft();$('candy').querySelector('b').textContent=few(n);$('candy').setAttribute('aria-label',tr`별사탕 ${n.toLocaleString()}개`)};$('candy').onclick=()=>rich&&rich==account.user?.uid?wardrobe('','candy'):login.note(tr('별사탕은 스킨을 살 때 쓰는 특별한 사탕이에요. 지금 준비하고 있으니 조금만 기다려 주세요!'));
function ask(next,draft){after=next;$('gate').hidden=false;$('gate').classList.toggle('edit',!!entered);$('nick').value=draft??(entered||fit(store.get('nick-was')).nick);meter();const t=account.taken;$('nerr').textContent=t?tr`'${t}'은(는) 다른 사람이 쓰고 있어요. 새 닉네임을 정해 주세요.`:'';$('ncancel').parentNode.hidden=!entered;$('ntitle').textContent=entered?tr('닉네임 바꾸기'):tr('닉네임을 정해 주세요');$('nok').textContent=entered?tr('바꾸기'):tr('이 이름으로 시작');if(entered)$('nick').focus()}
// 못 쓰는 글자와 넘치는 글자는 적는 동안 바로 뺀다. 글자를 조합하는 동안에는 건드리지 않고, 남은 길이는 막대로 보여준다
const nickWhy=f=>f.odd?tr('한글, 일본어, 한자, 영어, 숫자만 쓸 수 있어요. 띄어쓰기와 이모지는 안 돼요.'):f.long?tr('한글은 8글자, 영어는 16글자까지 쓸 수 있어요.'):'',meter=()=>{const n=cells($('nick').value.trim());$('nbar').firstElementChild.style.width=Math.min(100,n/CELLS*100)+'%';$('nbar').classList.toggle('full',n>=CELLS);$('nick').classList.toggle('long',n>11)};
$('nick').addEventListener('input',e=>{const i=$('nick');$('nerr').textContent='';if(!e.isComposing&&i.value!=entered){const f=fit(i.value);/* 아이폰과 천지인 자판은 만들던 글자를 여러 조각으로 보낸다. 여덟 번째 글자를 만드는 중일 수 있으니 조금 넘친 한글은 그대로 두고, 다 적고 누를 때 다시 본다 */if(building(i.value)){if(f.long&&cells(i.value)>CELLS+4)$('nerr').textContent=nickWhy(f)}else if(i.value!=f.nick){const at=fit(i.value.slice(0,i.selectionStart)).nick.length;i.value=f.nick;i.setSelectionRange(at,at);$('nerr').textContent=nickWhy(f)}}meter()});$('nick').addEventListener('compositionend',()=>setTimeout(()=>$('nick').dispatchEvent(new Event('input'))));
let naming=false;$('nform').onsubmit=async e=>{e.preventDefault();if(naming)return;const typed=$('nick').value.trim(),mine=!!entered&&typed==entered,f0=fit(typed),n=mine?entered:f0.nick;if(!mine&&(f0.odd||f0.long)){$('nick').value=n;meter();$('nerr').textContent=nickWhy(f0);$('nick').focus();return}if([...n].length<2){$('nerr').textContent=tr('두 글자 이상 적어 주세요.');$('nick').focus();return}if(!mine&&/^guest/i.test(n)){$('nerr').textContent=tr('Guest로 시작하는 이름은 손님이 써요. 다른 이름으로 적어 주세요.');$('nick').focus();return}if(rude(n)){$('nerr').textContent=tr('다른 이름으로 적어 주세요.');$('nick').focus();return}
  // 로그인한 사람끼리는 닉네임이 겹칠 수 없다. 서버가 받아 준 다음에 바꾼다
  if(n!=entered){naming=true;$('nok').disabled=true;let ok=false,why=tr('이미 다른 사람이 쓰는 닉네임이에요.');try{ok=await account.rename(n)}catch(x){why=x.say||tr('닉네임을 바꾸지 못했어요. 다시 해주세요.')}finally{naming=false;$('nok').disabled=false}
    if($('gate').hidden)return;if(!ok){$('nerr').textContent=why;$('nick').focus();return}if(entered&&account.user)rank.carry(ids,account.bests()).catch(x=>console.warn('carry',x))}
  const first=!entered;entered=n;if(store.get('nick')!==n)store.set('nick',n);if(first&&!store.get('tour'))store.set('tour','new');store.set('nick-was','');if(first&&store.get('guest'))rank.renameLocal(ids,store.get('guest'),n);
  if(first)for(const g of ids)for(const m of modesOf(g)){const s=+store.get(bestKey(g,m))||0;if(s)rank.saveLocal(board(g,m),n,s)}
  $('nick').blur();$('gate').hidden=true;drawWho();const f=after;after=null;f?.()};
$('ncancel').onclick=()=>{$('gate').hidden=true;after=null};
// ---- 고객센터. 읽지 않은 답변이 있으면 설정 단추에 빨간 점이 뜬다. 화면은 처음 열 때 불러온다
const support=firebase?.databaseURL?createSupport({store,url:firebase.databaseURL,account,nick:()=>entered}):null;if(support)account.leaving(support.purge);
const push=account.enabled&&firebase?.databaseURL?createPush({store,url:firebase.databaseURL,server:firebase.push,account,go:x=>arrive(x)}):null;if(push)account.leaving(push.purge);
let replies=0,desk=null;const mark=n=>{replies=n;$('gear').classList.toggle('dot',n>0);$('gear').setAttribute('aria-label',n?tr`설정, 문의 답변 ${n}개`:tr('설정'))},look=()=>support?.waiting().then(mark).catch(e=>console.warn('support',e.message));
let looked=0;addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-looked>6e5){looked=Date.now();look()}});
const center=async page=>{try{desk??=(await load(()=>import('./center.js'))).createCenter({bell:farBell(HELP),support,login,account,settings:()=>setup(),seen:mark});desk.open(page)}catch(e){console.warn(e);report('center',e);login.note(tr('고객센터를 열지 못했어요. 인터넷을 확인하고 다시 해주세요.'))}};
const login=createLogin({account,nick:()=>entered,face:()=>myArt(),rename:()=>ask(),settings:()=>setup(),swapped:()=>again()});const setup=()=>openSettings({sheet:login.sheet,store,bell,far:!!push?.can&&!!account.user,tour:()=>{store.set('tour','new');open('');showTour()},seen:!!online&&!!account.user,help:support&&{count:replies,open:()=>center()},changed:k=>{if(FAR.includes(k)){push?.changed();return}if(k=='set-seen'){online?.changed();if(location.hash=='#multi')pals?.draw()}sky();music.refresh()}});const hills=createScene($('hub'),account.now);function sky(){hills();view?.sky();$('hub').classList.toggle('still',store.get('look')=='basic')}applyCalm();sky();$('gear').onclick=setup;rank.login=()=>login.open(tr('로그인하면 지금 기록이 순위에 올라가요.'));
$('who').onclick=()=>account.enabled?login.profile():ask();

// ---- 아래쪽 탭. 게임에서 나오면 들어가기 전에 보던 탭으로 돌아간다
const guest=()=>account.enabled&&!account.user;let tab='home';view=createHome({sky:()=>$('hub').dataset.sky,home:$('home'),all:$('games'),store,games,canMulti,rank:ranking,news:()=>news(store,account.now),go:(h,how)=>{quick=how?[h,how]:null;location.hash=h},together:(id,how)=>{pair=[id,how];location.hash='multi'},closet:()=>wardrobe(),shop:()=>wardrobe('','shop'),quests:questing,attend:attending,today:()=>skins.stampable,todo:()=>quests().ready()>0||skins.prize});dress();
const light=t=>{for(const b of $('tabs').children)b.dataset.tab==t?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current')};
const open=h=>{if(location.hash.slice(1)==h)route();else location.hash=h};
const home=()=>open(tab=='games'?'games':'');
$('tabs').onclick=e=>{const t=e.target.closest('button')?.dataset.tab;if(t)open(t=='home'?'':t=='friends'?'multi':t)};
// ---- 비속어 사전에 관리자가 더한 말. 켜고 나서 천천히 받는다
try{learn(JSON.parse(store.get('words'))||[])}catch{}if(firebase?.databaseURL)setTimeout(()=>fetchWords(store,firebase.databaseURL).catch(e=>{/* 인터넷이 없으면 전에 받아 둔 사전을 그대로 쓴다 */if(/^words/.test(e.message))console.warn(e.message)}),1500);
// ---- 한입타운. 다 자란 작물이 있으면 탭에 빨간 점이 뜬다. 로그인하지 않은 사람의 한입타운은 이 기기에만 있다. visiting은 놀러 간 친구의 번호
let farm=null,visiting='',newer=false;const dot=()=>$('myfarm').classList.toggle('dot',news(store,account.now).ripe>0);
// 내 한입타운의 저장. 화면에 열려 있으면 그 화면의 것을 써야 나중에 덮이지 않는다
const estate=()=>!visiting&&farm?.plan||createPlan(store,account.now);
function closeFarm(){farm?.destroy?.();farm=null;visiting='';$('farm').hidden=true;$('farm').replaceChildren()}
async function openFarm(id=''){const me=farm={},el=$('farm');visiting=id;light(id?'friends':'farm');if(!id)$('myfarm').classList.remove('dot');$('gift')?.remove();el.hidden=false;el.innerHTML=waiting('l_farm','party','#7fcdf2','games/tofu/face.webp',tr('한입타운 가는 중'));
  try{const m=await load(()=>import('./farm/farm.js'));
    if(id){if(!account.user)return panel(el,tr('친구 한입타운'),tr('로그인하면 친구 한입타운에 놀러 갈 수 있어요.'),login.buttons());let f;try{f=await friends.farmOf(id)}catch(e){console.warn(e);if(e.status!=403)report('visit',e);if(farm==me)panel(el,tr('한입타운에 들어가지 못했어요'),e.status==403?tr('서로 친구일 때만 놀러 갈 수 있어요.'):e.say||tr('인터넷 연결을 확인해 주세요.'),button(tr('친구 목록으로'),()=>open('multi')));return}
      if(farm!=me)return;farm=m.mount(el,{store:{get:k=>k=='farm'?f.farm:store.get(k),set(){}},nick:f.nick,pals:[],clock:account.now,visit:()=>open('multi'),wave:{done:createPlan(store,account.now).sea.waved(id),async go(){await friends.wave(id);createPlan(store,account.now).sea.wave(id)}}});return}
    let weak=false;
    // 연결이 약하면 이 휴대폰에 있는 내 한입타운을 먼저 연다. 연결되면 account.js가 저절로 맞춘다
    if(account.user){const mine=account.mine,all=[account.fresh()];if(mine)all.push(new Promise((_,no)=>setTimeout(()=>no(new Error('slow')),5000)));try{await Promise.race(all)}catch(e){console.warn('farm',e);report('farm',e);if(farm!=me)return;if(!mine){retry(el,e);return}weak=true;account.soon()}}if(farm!=me)return;if(!weak)await fund(account.user?.uid);if(farm!=me)return;await new Promise(r=>setTimeout(r,30));if(farm!=me)return;farm=m.mount(el,{store,fancy:()=>rich&&rich==account.user?.uid?store:null,candy:()=>wardrobe('','candy'),nick:entered,pals:view.seen(),owned:()=>{const d=skins.data;return ALL.filter(x=>skins.has(x.id,d)).map(x=>x.id)},clock:account.now,guest:guest()&&(()=>login.open(tr('로그인하면 한입타운이 계정에 저장돼서 휴대폰을 바꿔도 남아요. 지금 한입타운도 그대로 옮겨져요.')))});const me2=farm;if(putting){const k=putting;putting='';farm.place?.(k)}if(newer){newer=false;farm.note?.(tr('다른 휴대폰에서 바꾼 최신 한입타운을 불러왔어요'))}if(account.user)friends.list().then(l=>{if(farm==me2)me2.greeted?.(l.filter(x=>x.ok&&x.wave))}).catch(()=>{/* 못 받은 인사는 다음에 한입타운을 열 때 받는다 */});if(weak){const p=document.createElement('p');p.className='fnet';p.setAttribute('role','status');p.textContent=tr('연결이 약해서 이 휴대폰에 저장하고 있어요. 연결되면 저절로 서버에 올려요.');el.querySelector('.fbar').prepend(p)}}
  catch(e){console.error(e);report('farm-open',e);if(farm==me)retry(el,e)}}
function panel(el,title,text,...more){const d=document.createElement('div'),c=document.createElement('div'),i=new Image(),t=document.createElement('h2'),p=document.createElement('p');d.className='finvite';c.className='card';i.src='games/tofu/face.webp';i.alt='';t.textContent=title;p.textContent=text;c.append(i,t,p,...more);d.append(c);el.replaceChildren(d)}
function button(text,f){const b=document.createElement('button');b.className='go';b.textContent=text;b.onclick=f;return b}
const retry=(el,e)=>{const p=document.createElement('p');p.className='lnote';p.textContent=tr`까닭: ${e?.status||e?.code||e?.name||tr('모름')}`;panel(el,tr('한입타운을 불러오지 못했어요'),e?.status?tr('서버가 한입타운을 주지 않았어요. 잠시 뒤 다시 해주세요.'):tr('인터넷 연결을 확인해 주세요.'),button(tr('다시 해보기'),()=>location.reload()),p)};
// ---- 친구. 새 신청이 있으면 친구 탭에 빨간 점이 뜬다
// 친구에게 보일 내 상태. 방에 있으면 방 번호도 알려서 친구가 바로 들어올 수 있다
const friends=account.enabled?createFriends({account,nick:()=>entered,face:()=>skins.face,listed:l=>{online?.know(l);calls?.know(l)},dropped:id=>online?.drop(id),ring:push?.ring}):null,online=friends&&canMulti?createOnline({store,url:firebase.databaseURL,account,friends:()=>friends.list(),where:()=>rooms.room?{d:'room',r:rooms.code}:cur?{d:cur.id}:farm&&!visiting?{d:'farm'}:{d:'on'}}):null;if(online)account.leaving(online.purge);
const pals=friends&&createFriendsUI({bell:farBell(CALL,PAL),account,net:friends,login,ask:login.ask,online,store,names:Object.fromEntries(all.map(g=>[g.id,g.title])),join:code=>open('r'+code),visit:id=>open('visit-'+id),waiting:n=>$('friends').classList.toggle('dot',n>0)});
// 게임을 하는 중에는 초대를 띄우지 않는다. 시작 화면, 멈춤 화면, 결과 화면에서는 띄운다
const playing=()=>!!cur&&(!cur.inst||!!cur.multi||!['#start','#over','#pausebox'].some(s=>$('stage').querySelector(s)?.offsetParent));
const calls=pals&&canMulti?createCalls({url:firebase.databaseURL,account,face:pals.face,names:Object.fromEntries(all.map(g=>[g.id,g.title])),here:()=>rooms.code||'',busy:()=>playing()||!!tour||!$('gate').hidden,join:code=>open('r'+code),ring:push?.ring}):null;if(calls)account.leaving(calls.purge);
// ---- 채팅방. 누구나 보고, 로그인한 사람만 말한다
const chat=account.enabled&&canMulti?createChat({el:$('chat'),url:firebase.databaseURL,store,account,nick:()=>entered,face:()=>skins.face,login,sheet:login.sheet,report,who}):null;if(chat)account.leaving(chat.purge);$('chattab').hidden=!chat;
let peeked='';function peek(){const id=account.user?.uid||'';if(!friends||peeked==id)return;peeked=id;$('friends').classList.remove('dot');if(id)invites?.read().catch(e=>console.warn('invites',e.message));if(id)friends.list().then(l=>{if(peeked==id)$('friends').classList.toggle('dot',l.some(x=>!x.ok&&!x.mine))}).catch(e=>{peeked='';console.warn('friends',e)})}
// ---- 로그인이 바뀌었을 때 화면을 맞춘다
const again=()=>{if(!$('gate').hidden||cur||!entered)return;peek();if(farm){const id=visiting;closeFarm();openFarm(id)}else if(!$('hub').hidden)view.show(tab);else if(/^#multi$/.test(location.hash))pals?.draw();chat?.user();drawWho();dot()};
account.listen((what,x)=>{const n=nickOf(store);if(what=='in')look();
  if(what=='sync'){document.querySelector('.fnet')?.remove();if(x.nick&&!naming){entered=n;if(!n){if(!x.entering)ask(()=>route());return}drawWho()}/* 밀려난 것은 내 정보에서 되돌릴 수 있다. 창을 띄워 묻지 않고 한입타운에서 한 줄로 알린다 */if(x.lost)newer=true;if(x.farm&&farm&&!visiting)again();peek();return}
  if(what=='out'){login.close();desk?.close();closet?.close();book?.close();desk2?.close();tour?.end();pals?.close();mark(0);entered=settle();drawWho();/* 기록을 치웠으면 홈에서 손님으로 다시 시작한다 */if(!n){chat?.close();closeFarm();stop();$('gate').hidden=true;$('hub').hidden=true;$('room').hidden=true;history.replaceState(null,'',location.pathname);route()}else again();return}
  // 처음 로그인한 사람은 닉네임을 정한 다음에 순위로 옮긴다
  entered=n;const go=()=>{rank.carry(ids,account.bests()).then(()=>{for(const b of document.querySelectorAll('.rkin')){b.disabled=true;b.textContent=tr('순위에 올렸어요')}}).catch(e=>console.warn('carry',e));again()};if(!n){const f=after;ask(()=>{(f||(()=>route()))();go()});return}
  store.set('nick-was','');if(store.get('guest'))rank.renameLocal(ids,store.get('guest'),n);drawWho();if(!$('gate').hidden){$('gate').hidden=true;const f=after;after=null;f?.()}go()});
// 게임마다 하루 첫 판을 끝내면 한입타운 동전을 준다
const fresh=[];addEventListener('record',e=>fresh.push(...createPlan(store,account.now).did('best',...e.detail.mode=='easy'?[]:['n-'+e.detail.id])));
let bye=0;addEventListener('played',e=>{stats.played(e.detail,!!cur?.multi);skins.tally(e.detail);if(cur?.multi)skins.tally('multi');invites?.played();const plan=createPlan(store,account.now),n=plan.gift(e.detail),won=[...plan.did(e.detail,...cur?.multi?['multi']:[]),...fresh.splice(0)];const hero=e.detail=='bung'&&skins.prize;if(!n&&!won.length&&!hero)return;$('gift')?.remove();clearTimeout(bye);const p=document.createElement('div');p.id='gift';p.setAttribute('role','status');p.innerHTML='<i></i>';p.append([n&&tr`오늘의 첫 판! 한입타운 동전 +${n}`,hero?tr('은하 대장 붕어빵을 얻었어요! 홈의 퀘스트에서 받아요'):won.length&&tr('퀘스트 완료! 홈에서 보상을 받아요')].filter(Boolean).join(' · '));document.body.append(p);bye=setTimeout(()=>p.remove(),4000)});
setInterval(()=>{if(document.hidden||farm||cur)return;dot();sky();drawCoins();dress();if(!$('hub').hidden&&tab=='home')view.strip()},20000);
let pair=null;/* 게임 소개 창에서 고른 멀티플레이 [게임, 방법] */async function route(data){
  let h=location.hash.slice(1);
  // 게임 중이나 방에서 뒤로 가기를 누르면 바로 나가지 않는다. 주소를 되돌려 놓고 먼저 멈추거나 묻는다
  const stay=rooms.room?h!='r'+rooms.code&&!/^(r\d{4}|add-\w+)$/.test(h)&&rooms.hold()&&'r'+rooms.code:cur&&!cur.multi&&h!=cur.id&&cur.inst?.hold?.()&&cur.id;
  if(stay){history.pushState(null,'',location.pathname+location.search+'#'+stay);return}
  // 친구 초대 링크는 주소를 바꿔 끼운다. 그대로 두면 뒤로 가기를 눌러도 다시 친구 화면이 된다
  if(pals&&canMulti&&/^add-\w+$/.test(h)){pals.invite(h.slice(4));invites?.came(h.slice(4));h='multi';history.replaceState(null,'',location.pathname+location.search+'#multi')}
  const g=games.find(x=>x.id==h);
  // 이미 열었거나 불러오는 중인 게임이면 그대로 둔다. 번호(token)를 올리면 불러오던 것이 버려져 화면이 멈춘다
  if(g&&cur&&!cur.multi&&cur.id==g.id)return;
  const my=++token,how=quick?.[0]==h?quick[1]:'';quick=null;music.play(g?g.id:h=='farm'||/^visit-/.test(h)?'farm':'home');if(h!='farm'||visiting)closeFarm();if(h!='chat')chat?.close();dot();
  if(canMulti&&/^(multi|r\d{4})$/.test(h)){if(h.slice(1)!=rooms.code||h=='multi')rooms.drop();stop();$('hub').hidden=true;drawCoins();light('friends');const two=pair;pair=null;if(h!='multi')return rooms.open(h.slice(1));rooms.entry();if(two)two[1]=='fast'?rooms.open('',{games:[two[0]]}):rooms.open('',null,two[0]);return}
  rooms.drop();if(cur?.multi)stop();
  if(chat&&h=='chat'){stop();$('hub').hidden=true;drawCoins();light('chat');chat.open();return}
  if(cur&&cur.id==g?.id)return;
  cur?.inst?.destroy();cur=null;$('stage').innerHTML='';
  if(h=='farm'){$('hub').hidden=$('stage').hidden=true;if(!farm)openFarm();return}
  if(friends&&/^visit-\w{6,128}$/.test(h)){$('hub').hidden=$('stage').hidden=true;openFarm(h.slice(6));return}
  if(!g)sky();$('hub').hidden=!!g;$('stage').hidden=!g;
  if(!g){drawCoins();tab=h=='games'?h:'home';light(tab);view.show(tab);freshen();if(store.get('tour')=='new'&&tab=='home')showTour();return}
  view.played(g.id);
  const v=veil(g,900);paint(g);
  cur={id:g.id};
  try{const[m]=await Promise.all([load(g.load),v.ready()]);if(my!=token)return;$('stage').innerHTML='';cur.inst=m.mount($('stage'),{home,store,data,rank});v.lift();$('stage').querySelector('#start .sub')?.append(rankButton('',tr('전체 순위'),tr`${g.title} 전체 순위 보기`,()=>ranking(cur.inst?.board?.()||g.id)));if(how)cur.inst.begin?.(how)}
  catch(e){console.error(e);report('game',e);if(my!=token)return;$('stage').innerHTML=`<div class="wait"><p>${tr('게임을 열지 못했어요. 새로고침해 주세요.')}</p><button class="go" id="backhome">${tr('나가기')}</button></div>`;$('backhome').onclick=home}
}
const paint=g=>{const s=$('stage').style;s.setProperty('--t',g.colors[3]);s.setProperty('--d',g.colors[4])};
function stop(){cur?.inst?.destroy();cur=null;$('stage').innerHTML='';$('stage').hidden=true}
// ---- 친구와 함께. make가 있으면 방에서 시작한 판이다
async function launch(g,make){const my=++token;music.play(g?g.id:'home');stop();closeFarm();chat?.close();if(!g)return;view.played(g.id);$('hub').hidden=true;$('stage').hidden=false;const v=veil(g,0);paint(g);cur={id:g.id,multi:true};
  try{const[m]=await Promise.all([g.load(),Promise.race([v.ready(),pause(700)])]);if(my!=token)return;$('stage').innerHTML='';cur.inst=m.mount($('stage'),{home,store,rank,match:make,back:rooms.back,leave:rooms.leave});v.lift()}
  catch(e){console.error(e);report('game',e);if(my==token)rooms.back()}}
const rooms=createRoomUI({el:$('room'),games:games.filter(g=>!g.solo),all,nick:()=>entered,face:()=>skins.face,wear:()=>skins.worns,store,launch,setHash:h=>history.replaceState(null,'',location.pathname+location.search+'#'+h),goHome:home,solo:id=>open(id),below:()=>pals?.panel(),sheet:login.sheet,ask:login.ask,shutSheet:login.close,report,call:calls,crew:async()=>account.user&&pals?(await pals.crew()).map(x=>({...x,face2:pals.face(x,x.on?'on':x.text?'off':'')})):null});
$('friends').hidden=!canMulti;
addEventListener('hashchange',()=>{if(entered)route()});
const hot=window.claude?.hot;
hot?.snapshot?.(()=>({id:cur?.multi?null:cur?.id??null,game:cur?.inst?.snapshot?.()??null,draft:$('gate').hidden?null:$('nick').value}));
const boot=d=>{if(d?.id&&!location.hash)history.replaceState(null,'','#'+d.id);if(entered){drawWho();route(d?.game);if(d?.draft!=null)ask(null,d.draft)}else ask(()=>route(d?.game),d?.draft)};
async function begin(d){
  // 초대 링크로 와서 카카오에 다녀오면 화면이 새로 열린다. 친구 코드를 다시 채워 준다
  if(!account.user&&store.get('from'))pals?.invite(store.get('from'));
  if(account.returning()){$('stage').hidden=false;$('hub').hidden=true;$('stage').innerHTML=waiting('l_farm','party','#7fcdf2','games/tofu/face.webp',tr('로그인하는 중'));let t='';
    try{const r=await account.finish();if(r=='left')t=tr('탈퇴했어요. 순위와 기록, 한입타운을 모두 지웠어요. 그동안 고마웠어요!')}catch(e){console.warn(e);report('login',e);t=e.say||tr('로그인하지 못했어요. 다시 해주세요.')}
    $('stage').innerHTML='';$('stage').hidden=true;if($('gate').hidden)boot(d);if(t)login.note(t);return}
  boot(d);account.start().catch(e=>console.warn('account',e)).then(()=>setTimeout(look,2500))}
const begun=hot?.ready?hot.ready(begin):begin(hot?.data);
// ---- 휴대폰 알림(앱에서만). 30분 이상 자라는 작물을 처음 심었을 때 한 번만 묻는다. 그 뒤로는 설정에서 켜고 끈다
bell=createNotify({store,read:()=>({now:account.now(),left:growing(store,account.now),can:skins.stampable}),go:to=>arrive({go:to})});
// 알림을 눌러서 열었을 때. 게임이나 방에 있으면 그대로 둔다
function arrive({go,room}){Promise.resolve(begun).catch(()=>{}).then(()=>{if(cur||rooms.room||tour||!$('gate').hidden)return;/* 설정 같은 창이 열려 있으면 새 화면이 그 뒤에 가려진다 */for(const x of[login,desk,closet,book,desk2,pals])x?.close();if(go=='farm')open('farm');if(go=='stamp')attending();if(go=='room')open('r'+room);if(go=='pal')open('multi');if(go=='help')center('box');if(go=='late'){open('multi');login.note(tr('초대한 지 오래돼서 방에 들어가지 않았어요.'))}})}
if(bell)addEventListener('planted',e=>{if(e.detail<30||bell.on(CROP)||store.get(ASKED))return;setTimeout(()=>{if(!farm||visiting||document.querySelector('[role=dialog]')||store.get(ASKED))return;store.set(ASKED,'1');
  login.sheet(tr('작물 알림'),(c,close)=>{const p=document.createElement('p'),t=document.createElement('h2');t.textContent=tr('다 자라면 알려드릴까요?');p.textContent=tr('작물이 다 자라면 휴대폰 알림으로 한 번 알려드려요. 밤에는 울리지 않고, 설정에서 언제든 끌 수 있어요.');const b=button(tr('알림 받기'),async()=>{b.disabled=true;if(await bell.enable(CROP))close();else p.textContent=tr('알림을 켜지 않았어요. 나중에 설정에서 켤 수 있어요.')});c.append(t,p,b)})},1500)});
// 게임, 방, 한입타운, 창이 열려 있거나 닉네임을 적는 중에는 새 버전으로 바꾸지 않는다
Promise.resolve(begun).catch(()=>{}).then(()=>keep(()=>!!(cur||farm||rooms.code||!$('gate').hidden||document.querySelector('[role=dialog]')||!$('room').hidden&&$('rcode')?.value)));
// 앱: 새 버전이 나왔으면 업데이트해야 들어갈 수 있다. 시험 계정인지는 로그인이 끝난 다음에 본다
Promise.resolve(begun).catch(()=>{}).then(()=>createForce({busy:()=>!!(cur||farm||rooms.code),mine:async()=>{for(let i=0;i<20&&!account.user;i++)await new Promise(r=>setTimeout(r,500));return tester(account.user?.uid)}}));

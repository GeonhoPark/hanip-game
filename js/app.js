import {board,bestKey} from './rules.js';
import {games} from './games.js';
import {createRank,cleanNick,nickOf} from './rank.js';
import {createRanking,rankButton} from './ranking.js';
import {createHome} from './home.js';
import {createPlan,news} from './farm/plan.js';
import {canMulti} from './net.js';
import {createRoomUI} from './room.js';
const $=i=>document.getElementById(i);
export const store={get:k=>{try{return localStorage.getItem(k)}catch{return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch{}}};
// 첫 버전의 최고 기록은 Easy 기록으로 이어받는다
if(store.get('tofu-best')&&!store.get('tofu-best-easy'))store.set('tofu-best-easy',store.get('tofu-best'));

const rank=createRank(store),ranking=rank.open=createRanking({store,rank,games}),WAIT=g=>`<div class="wait" style="background:${g.colors[0]}"><img class="roll" src="${g.face}" alt=""><p>불러오는 중</p></div>`;
let cur=null,token=0;
// ---- 닉네임: 한 번 정하면 이 브라우저에 남아서 다음에는 묻지 않는다
let entered=nickOf(store),after=null;
const drawWho=()=>{$('who').textContent=entered+' 님'};
function ask(next,draft){after=next;$('gate').hidden=false;$('nick').value=draft??entered;$('nerr').textContent='';$('ncancel').parentNode.hidden=!entered;$('ntitle').textContent=entered?'닉네임 바꾸기':'닉네임을 정해 주세요';$('nok').textContent=entered?'바꾸기':'이 이름으로 시작';if(entered)$('nick').focus()}
$('nform').onsubmit=e=>{e.preventDefault();const n=cleanNick($('nick').value);if([...n].length<2){$('nerr').textContent='두 글자 이상 적어 주세요.';$('nick').focus();return}
  const first=!entered;entered=n;store.set('nick',n);
  if(first)for(const g of games)for(const m of['easy','normal','hard']){const s=+store.get(bestKey(g.id,m))||0;if(s)rank.saveLocal(board(g.id,m),n,s)}
  $('nick').blur();$('gate').hidden=true;drawWho();const f=after;after=null;f?.()};
$('ncancel').onclick=()=>{$('gate').hidden=true;after=null};
$('who').onclick=()=>ask();
$('nick').oninput=()=>{$('nerr').textContent=''};
// ---- 아래쪽 탭. 게임에서 나오면 들어가기 전에 보던 탭으로 돌아간다
let tab='home';const view=createHome({home:$('home'),all:$('games'),store,games,canMulti,rank:ranking,news:()=>news(store),go:h=>{location.hash=h}});
const light=t=>{for(const b of $('tabs').children)b.dataset.tab==t?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current')};
const open=h=>{if(location.hash.slice(1)==h)route();else location.hash=h};
const home=()=>open(tab=='games'?'games':'');
$('tabs').onclick=e=>{const t=e.target.closest('button')?.dataset.tab;if(t)open(t=='home'?'':t=='friends'?'multi':t)};
// ---- 농장. 다 자란 작물이 있으면 탭에 빨간 점이 뜬다
let farm=null;const dot=()=>$('myfarm').classList.toggle('dot',news(store).ripe>0);
function closeFarm(){farm?.destroy?.();farm=null;$('farm').hidden=true}
async function openFarm(){const me=farm={},el=$('farm');light('farm');$('myfarm').classList.remove('dot');$('gift')?.remove();el.hidden=false;el.innerHTML='<div class="wait" style="color:#5b2a10"><img class="roll" src="games/tofu/face.webp" alt=""><p>농장 가는 중</p></div>';
  try{const m=await import('./farm/farm.js');await new Promise(r=>setTimeout(r,30));if(farm!=me)return;farm=m.mount(el,{store,nick:entered,pals:view.seen()})}
  catch(e){console.error(e);if(farm!=me)return;el.innerHTML='<div class="wait" style="color:#5b2a10"><p>농장을 열지 못했어요. 새로고침해 주세요.</p></div>'}}
// 게임마다 하루 첫 판을 끝내면 농장 동전을 준다
let bye=0;addEventListener('played',e=>{const n=createPlan(store).gift(e.detail);if(!n)return;$('gift')?.remove();clearTimeout(bye);const p=document.createElement('div');p.id='gift';p.setAttribute('role','status');p.innerHTML='<i></i>';p.append(`오늘의 첫 판! 농장 동전 +${n}`);document.body.append(p);bye=setTimeout(()=>p.remove(),4000)});
setInterval(()=>{if(document.hidden||farm||cur)return;dot();if(!$('hub').hidden&&tab=='home')view.strip()},20000);
async function route(data){
  const h=location.hash.slice(1),g=games.find(x=>x.id==h),my=++token;if(h!='farm')closeFarm();dot();
  if(canMulti&&/^(multi|r\d{4})$/.test(h)){if(h.slice(1)!=rooms.code||h=='multi')rooms.drop();stop();$('hub').hidden=true;light('friends');h=='multi'?rooms.entry():rooms.open(h.slice(1));return}
  rooms.drop();if(cur?.multi)stop();
  if(cur&&cur.id==g?.id)return;
  cur?.inst?.destroy();cur=null;$('stage').innerHTML='';
  if(h=='farm'){$('hub').hidden=$('stage').hidden=true;if(!farm)openFarm();return}
  $('hub').hidden=!!g;$('stage').hidden=!g;
  if(!g){tab=h=='games'?h:'home';light(tab);view.show(tab);return}
  view.played(g.id);
  $('stage').innerHTML=WAIT(g);paint(g);
  cur={id:g.id};
  try{const m=await g.load();if(my!=token)return;$('stage').innerHTML='';cur.inst=m.mount($('stage'),{home,store,data,rank});$('stage').querySelector('#start .sub')?.append(rankButton('','전체 순위',g.title+' 전체 순위 보기',()=>ranking(g.id)))}
  catch(e){console.error(e);if(my!=token)return;$('stage').innerHTML='<div class="wait"><p>게임을 열지 못했어요. 새로고침해 주세요.</p><button class="go" id="backhome">나가기</button></div>';$('backhome').onclick=home}
}
const paint=g=>{const s=$('stage').style;s.setProperty('--t',g.colors[3]);s.setProperty('--d',g.colors[4])};
function stop(){cur?.inst?.destroy();cur=null;$('stage').innerHTML='';$('stage').hidden=true}
// ---- 친구와 함께. make가 있으면 방에서 시작한 판이다
async function launch(g,make){const my=++token;stop();closeFarm();if(!g)return;view.played(g.id);$('hub').hidden=true;$('stage').hidden=false;$('stage').innerHTML=WAIT(g);paint(g);cur={id:g.id,multi:true};
  try{const m=await g.load();if(my!=token)return;$('stage').innerHTML='';cur.inst=m.mount($('stage'),{home,store,rank,match:make,back:rooms.back,leave:rooms.leave})}
  catch(e){console.error(e);if(my==token)rooms.back()}}
const rooms=createRoomUI({el:$('room'),games,nick:()=>entered,launch,setHash:h=>history.replaceState(null,'',location.pathname+location.search+'#'+h),goHome:home});
$('friends').hidden=!canMulti;
addEventListener('hashchange',()=>{if(entered)route()});
const hot=window.claude?.hot;
hot?.snapshot?.(()=>({id:cur?.multi?null:cur?.id??null,game:cur?.inst?.snapshot?.()??null,draft:$('gate').hidden?null:$('nick').value}));
const boot=d=>{if(d?.id&&!location.hash)history.replaceState(null,'','#'+d.id);if(entered){drawWho();route(d?.game);if(d?.draft!=null)ask(null,d.draft)}else ask(()=>route(d?.game),d?.draft)};
hot?.ready?hot.ready(boot):boot(hot?.data);

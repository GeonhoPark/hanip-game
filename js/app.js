import {games} from './games.js';
import {createRank,cleanNick,nickOf} from './rank.js';
import {canMulti} from './net.js';
import {createRoomUI} from './room.js';
const $=i=>document.getElementById(i);
export const store={get:k=>{try{return localStorage.getItem(k)}catch{return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch{}}};
// 첫 버전의 최고 기록은 Easy 기록으로 이어받는다
if(store.get('tofu-best')&&!store.get('tofu-best-easy'))store.set('tofu-best-easy',store.get('tofu-best'));

const rank=createRank(store);
let cur=null,token=0;
// ---- 닉네임: 한 번 정하면 이 브라우저에 남아서 다음에는 묻지 않는다
let entered=nickOf(store),after=null;
const drawWho=()=>{$('who').textContent=entered+' 님'};
function ask(next,draft){after=next;$('gate').hidden=false;$('nick').value=draft??entered;$('nerr').textContent='';$('ncancel').parentNode.hidden=!entered;$('ntitle').textContent=entered?'닉네임 바꾸기':'닉네임을 정해 주세요';$('nok').textContent=entered?'바꾸기':'이 이름으로 시작';if(entered)$('nick').focus()}
$('nform').onsubmit=e=>{e.preventDefault();const n=cleanNick($('nick').value);if([...n].length<2){$('nerr').textContent='두 글자 이상 적어 주세요.';$('nick').focus();return}
  const first=!entered;entered=n;store.set('nick',n);
  if(first)for(const g of games)for(const m of['easy','normal','hard']){const s=+store.get((g.id=='tofu'?'tofu-best-':g.id+'-best-')+m)||0;if(s)rank.saveLocal(g.id+'-'+m,n,s)}
  $('nick').blur();$('gate').hidden=true;drawWho();const f=after;after=null;f?.()};
$('ncancel').onclick=()=>{$('gate').hidden=true;after=null};
$('who').onclick=()=>ask();
$('nick').oninput=()=>{$('nerr').textContent=''};
// ---- 슬라이드 목록. 마지막으로 본 게임을 기억한다
let page=0;
const cards=()=>[...$('list').children],calm=matchMedia('(prefers-reduced-motion:reduce)');
const offset=c=>c.offsetLeft-$('list').offsetLeft-($('list').clientWidth-c.offsetWidth)/2;
function slide(i,now){const c=cards()[Math.max(0,Math.min(games.length-1,i))];if(c)$('list').scrollTo({left:offset(c),behavior:now||calm.matches?'instant':'smooth'})}
function mark(i){page=i;[...$('pages').children].forEach((d,k)=>d.className=k==i?'on':'');$('prev').disabled=i==0;$('next').disabled=i==games.length-1;store.set('page',games[i].id)}
$('list').addEventListener('scroll',()=>{if($('hub').hidden)return;const x=$('list').scrollLeft,cs=cards();if(!cs.length)return;let b=0;cs.forEach((c,i)=>{if(Math.abs(offset(c)-x)<Math.abs(offset(cs[b])-x))b=i});if(b!=page)mark(b)},{passive:true});
$('prev').onclick=()=>slide(page-1);$('next').onclick=()=>slide(page+1);
addEventListener('keydown',e=>{if($('hub').hidden||!$('gate').hidden)return;const d=e.key=='ArrowRight'?1:e.key=='ArrowLeft'?-1:0;if(d){e.preventDefault();slide(page+d)}});
let lastW=innerWidth;addEventListener('resize',()=>{if(innerWidth!=lastW&&!$('hub').hidden)slide(page,true);lastW=innerWidth});
$('pages').innerHTML=games.map(()=>'<i></i>').join('');
function drawList(){
  const l=$('list');l.innerHTML='';
  for(const g of games){
    const b=document.createElement('button');b.className='game';b.id='open-'+g.id;
    b.innerHTML='<img class="pic" alt=""><span class="txt"><b></b><small></small><small class="best"></small></span><span class="play">플레이</span>';
    b.querySelector('img').src=g.poster;b.querySelector('b').textContent=g.title;b.querySelector('small').textContent=g.tag;
    b.setAttribute('aria-label',g.title+' 플레이');const s=g.best?.(store);b.querySelector('.best').textContent=s?'최고 기록: '+s:'아직 기록이 없어요';
    const i=games.indexOf(g);b.onclick=()=>{if(i!=page)slide(i);else{store.set('page',g.id);location.hash=g.id}};l.append(b);
  }
  const p=Math.max(0,games.findIndex(g=>g.id==store.get('page')));mark(p);slide(p,true);
}
const home=()=>{if(location.hash)location.hash='';else route()};
async function route(data){
  const h=location.hash.slice(1),g=games.find(x=>x.id==h),my=++token;
  if(canMulti&&/^(multi|r\d{4})$/.test(h)){if(h.slice(1)!=rooms.code||h=='multi')rooms.drop();stop();$('hub').hidden=true;h=='multi'?rooms.entry():rooms.open(h.slice(1));return}
  rooms.drop();if(cur?.multi)stop();
  if(cur&&cur.id==g?.id)return;
  cur?.inst?.destroy();cur=null;$('stage').innerHTML='';
  $('hub').hidden=!!g;$('stage').hidden=!g;
  if(!g){drawList();return}
  $('stage').innerHTML='<p class="wait">불러오는 중</p>';
  cur={id:g.id};
  try{const m=await g.load();if(my!=token)return;$('stage').innerHTML='';cur.inst=m.mount($('stage'),{home,store,data,rank})}
  catch(e){console.error(e);if(my!=token)return;$('stage').innerHTML='<div class="wait"><p>게임을 열지 못했어요. 새로고침해 주세요.</p><button class="go" id="backhome">게임 목록</button></div>';$('backhome').onclick=home}
}
function stop(){cur?.inst?.destroy();cur=null;$('stage').innerHTML='';$('stage').hidden=true}
// ---- 친구와 함께. make가 있으면 방에서 시작한 판이다
async function launch(g,make){const my=++token;stop();if(!g)return;$('hub').hidden=true;$('stage').hidden=false;$('stage').innerHTML='<p class="wait">불러오는 중</p>';cur={id:g.id,multi:true};
  try{const m=await g.load();if(my!=token)return;$('stage').innerHTML='';cur.inst=m.mount($('stage'),{home,store,rank,match:make,back:rooms.back,leave:rooms.leave})}
  catch(e){console.error(e);if(my==token)rooms.back()}}
const rooms=createRoomUI({el:$('room'),games,nick:()=>entered,launch,setHash:h=>history.replaceState(null,'',location.pathname+location.search+'#'+h),goHome:home});
$('friends').hidden=!canMulti;$('friends').onclick=()=>location.hash='multi';
addEventListener('hashchange',()=>{if(entered)route()});
const hot=window.claude?.hot;
hot?.snapshot?.(()=>({id:cur?.multi?null:cur?.id??null,game:cur?.inst?.snapshot?.()??null,draft:$('gate').hidden?null:$('nick').value}));
const boot=d=>{if(d?.id&&!location.hash)history.replaceState(null,'','#'+d.id);if(entered){drawWho();route(d?.game);if(d?.draft!=null)ask(null,d.draft)}else ask(()=>route(d?.game),d?.draft)};
hot?.ready?hot.ready(boot):boot(hot?.data);

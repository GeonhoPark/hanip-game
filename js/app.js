import {board,bestKey} from './rules.js';
import {games} from './games.js';
import {createRank,cleanNick,nickOf} from './rank.js';
import {createRanking,rankButton} from './ranking.js';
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
// ---- 슬라이드 목록. 마지막으로 본 게임을 기억한다
let page=0;
const cards=()=>[...$('list').children],calm=matchMedia('(prefers-reduced-motion:reduce)');
const offset=c=>c.offsetLeft-$('list').offsetLeft-($('list').clientWidth-c.offsetWidth)/2;
function slide(i,now){const c=cards()[Math.max(0,Math.min(games.length-1,i))];if(c)$('list').scrollTo({left:offset(c),behavior:now||calm.matches?'instant':'smooth'})}
function mark(i){if(i!=page)acts[i]?.hop();page=i;[...$('pages').children].forEach((d,k)=>d.className=k==i?'on':'');$('prev').disabled=i==0;$('next').disabled=i==games.length-1;store.set('page',games[i].id)}
$('list').addEventListener('scroll',()=>{if($('hub').hidden)return;const x=$('list').scrollLeft,cs=cards();if(!cs.length)return;let b=0;cs.forEach((c,i)=>{if(Math.abs(offset(c)-x)<Math.abs(offset(cs[b])-x))b=i});if(b!=page)mark(b)},{passive:true});
$('prev').onclick=()=>slide(page-1);$('next').onclick=()=>slide(page+1);
addEventListener('keydown',e=>{if($('hub').hidden||!$('gate').hidden||document.getElementById('ranking'))return;const d=e.key=='ArrowRight'?1:e.key=='ArrowLeft'?-1:0;if(d){e.preventDefault();slide(page+d)}});
let lastW=innerWidth;addEventListener('resize',()=>{if(innerWidth!=lastW&&!$('hub').hidden)slide(page,true);lastW=innerWidth});
$('pages').innerHTML=games.map(()=>'<i></i>').join('');
// 게임마다 한 화면. 캐릭터는 콕 누르면 웃고, 넘기면 통통 튀며 나타난다
const acts=[],HILL='<svg viewBox="0 0 400 800" preserveAspectRatio="none"><path/><path/></svg><i></i><i></i><i></i>';
const WAVE=['M0 230C90 160 150 280 250 210S370 200 400 236V800H0z','M0 560C90 500 170 600 260 545S370 530 400 556V800H0z'];
for(const g of games){const c=g.colors,i=games.indexOf(g),b=document.createElement('div');b.innerHTML=HILL;b.style.background=c[0];b.querySelectorAll('path').forEach((p,k)=>{p.setAttribute('d',WAVE[k]);p.setAttribute('fill',c[k+1])});$('sky').append(b);
  const s=document.createElement('section');s.className='game';s.style.cssText=`--t:${c[3]};--d:${c[4]}`;s.setAttribute('aria-label',g.title);
  s.innerHTML='<h2></h2><p class="tag"></p><div class="pit"><div class="dish"></div><button class="poke"><canvas></canvas></button><div class="best" hidden><small></small><b></b></div></div><button class="go play">플레이!</button>';
  const[w,...r]=g.title.split(' '),h=s.querySelector('h2');h.append(w,' ');const l=document.createElement('span');l.textContent=r.join(' ');h.append(l);s.querySelector('.tag').textContent=g.tag;
  const cv=s.querySelector('canvas');cv.style.backgroundImage=`url(${g.face})`;const k=s.querySelector('.poke');k.setAttribute('aria-label',g.title.split(' ')[0]+' 콕 누르기');k.onclick=()=>i!=page?slide(i):acts[i]?.poke();
  const p=s.querySelector('.play');p.id='open-'+g.id;p.setAttribute('aria-label',g.title+' 플레이');p.onclick=()=>{store.set('page',g.id);acts[i]?.hop();setTimeout(()=>{if(!$('hub').hidden)location.hash=g.id},acts[i]&&!calm.matches?240:0)};const row=document.createElement('div');row.className='playrow';p.replaceWith(row);row.append(p,rankButton('rkbtn','순위',g.title+' 전체 순위 보기',()=>ranking(g.id)));$('list').append(s)}
import('./chars.js').then(m=>cards().forEach((c,i)=>{acts[i]=m.actor(c.querySelector('canvas'),games[i].id)})).catch(e=>console.warn('chars',e));
// 배경은 화면 폭만큼, 캐릭터는 조금 덜 움직여서 옆 친구가 살짝 보인다
function lay(){const l=$('list'),w=l.clientWidth;if(!w)return;const x=l.scrollLeft/w;[...$('sky').children].forEach((b,i)=>{b.style.transform=`translateX(${(i-x)*100}%)`;b.style.visibility=Math.abs(i-x)<1.02?'visible':'hidden'});
  const step=innerHeight<=480?w:Math.min(w*.56,430);cards().forEach((c,i)=>{const d=i-x,a=Math.min(1,Math.abs(d));c.querySelector('.pit').style.transform=Math.abs(d)<1.6?`translateX(${d*(step-w)}px) scale(${1-a*.42})`:'';c.style.setProperty('--on',Math.max(0,1-a*2.2))})}
$('list').addEventListener('scroll',()=>requestAnimationFrame(lay),{passive:true});addEventListener('resize',lay);
function drawList(){
  cards().forEach((s,i)=>{const b=games[i].top(store),e=s.querySelector('.best');e.hidden=!b;if(b){e.firstChild.textContent=b[0]+' 최고';e.lastChild.textContent=b[1].toLocaleString()}});
  const p=Math.max(0,games.findIndex(g=>g.id==store.get('page')));mark(p);slide(p,true);lay();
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
  $('stage').innerHTML=WAIT(g);paint(g);
  cur={id:g.id};
  try{const m=await g.load();if(my!=token)return;$('stage').innerHTML='';cur.inst=m.mount($('stage'),{home,store,data,rank});$('stage').querySelector('#start .sub')?.append(rankButton('','전체 순위',g.title+' 전체 순위 보기',()=>ranking(g.id)))}
  catch(e){console.error(e);if(my!=token)return;$('stage').innerHTML='<div class="wait"><p>게임을 열지 못했어요. 새로고침해 주세요.</p><button class="go" id="backhome">게임 목록</button></div>';$('backhome').onclick=home}
}
const paint=g=>{const s=$('stage').style;s.setProperty('--t',g.colors[3]);s.setProperty('--d',g.colors[4])};
function stop(){cur?.inst?.destroy();cur=null;$('stage').innerHTML='';$('stage').hidden=true}
// ---- 친구와 함께. make가 있으면 방에서 시작한 판이다
async function launch(g,make){const my=++token;stop();if(!g)return;$('hub').hidden=true;$('stage').hidden=false;$('stage').innerHTML=WAIT(g);paint(g);cur={id:g.id,multi:true};
  try{const m=await g.load();if(my!=token)return;$('stage').innerHTML='';cur.inst=m.mount($('stage'),{home,store,rank,match:make,back:rooms.back,leave:rooms.leave})}
  catch(e){console.error(e);if(my==token)rooms.back()}}
const rooms=createRoomUI({el:$('room'),games,nick:()=>entered,launch,setHash:h=>history.replaceState(null,'',location.pathname+location.search+'#'+h),goHome:home});
$('friends').hidden=!canMulti;$('friends').onclick=()=>location.hash='multi';
addEventListener('hashchange',()=>{if(entered)route()});
const hot=window.claude?.hot;
hot?.snapshot?.(()=>({id:cur?.multi?null:cur?.id??null,game:cur?.inst?.snapshot?.()??null,draft:$('gate').hidden?null:$('nick').value}));
const boot=d=>{if(d?.id&&!location.hash)history.replaceState(null,'','#'+d.id);if(entered){drawWho();route(d?.game);if(d?.draft!=null)ask(null,d.draft)}else ask(()=>route(d?.game),d?.draft)};
hot?.ready?hot.ready(boot):boot(hot?.data);

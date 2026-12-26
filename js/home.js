// 첫 화면. 홈(오늘의 추천, 최근에 한 게임, 함께 하기 좋은 게임)과 게임 탭(전체 목록, 종류, 찾기).
// 게임이 늘어도 고칠 것이 없다. js/games.js에 적힌 종류와 표시를 보고 저절로 채운다.
import {rankButton} from './ranking.js';
import {calm} from './prefs.js';
const h=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
const btn=(cls,text,f)=>{const b=h('button',cls,text);b.type='button';b.onclick=f;return b};
const plain=s=>s.normalize('NFC').toLowerCase().replace(/[\s!?.,]/g,'');
// 날마다 다음 게임을 추천한다. 모든 사람에게 같은 게임이 나온다
export const todays=(games,now=new Date())=>games[Math.floor(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/864e5)%games.length];
const LEAF='<svg viewBox="0 0 34 34" aria-hidden="true"><path d="M17 31V15" stroke="#3b7a1e" stroke-width="3.5" stroke-linecap="round"/><path d="M17 20C17 12 12 8 4 8c0 8 5 12 13 12z" fill="#58a02c"/><path d="M17 16c0-7 4-11 13-11 0 8-5 11-13 11z" fill="#7cc143"/></svg>';
const RECENT=8,CUP='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4c0 3 1 5 3.500 5M17 6h3c0 3-1 5-3.500 5M12 14v4M8 20h8"/></svg>';

export function createHome({home,all,store,games,canMulti,go,rank,news}){
  // ---- 최근에 한 게임
  const seen=()=>(store.get('recent')||'').split(',').filter(id=>games.some(g=>g.id==id));
  // 이 기능이 생기기 전에 하던 사람은 기록이 있는 게임으로 시작한다
  if(store.get('recent')==null){const p=store.get('page');store.set('recent',games.filter(g=>g.top(store)).sort((a,b)=>(b.id==p)-(a.id==p)).map(g=>g.id).join())}
  const played=id=>store.set('recent',[id,...seen().filter(x=>x!=id)].join());
  const isNew=(g,s)=>g.fresh&&!s.includes(g.id);
  function tile(g,s,wide){const b=btn('game',null,()=>go(g.id)),i=h('img'),t=g.top(store);b.style.setProperty('--c',g.colors[1]);i.src=g.face;i.alt='';i.loading='lazy';b.append(i,h('b','',g.title));
    if(wide)b.append(h('small','',t?`${t[0]} 최고 ${t[1].toLocaleString()}`:s.includes(g.id)?'기록 없음':'아직 안 해봤어요'));if(isNew(g,s))b.append(h('em','','NEW'));return b}
  const cup=()=>{const b=rankButton('rkbtn','','전체 순위 보기',()=>rank(seen()[0]||todays(games).id));b.innerHTML=CUP;return b};
  home.querySelector('header').insertBefore(cup(),home.querySelector('#who'));

  // ---- 홈
  const hero=h('section','hero'),strip=btn('strip',null,()=>go('farm')),rows=h('div');home.append(hero,strip,rows);
  let tale=null;function drawStrip(){tale=news();strip.innerHTML=LEAF;strip.append(h('span','',tale.text),h('b','',tale.go))}
  // 다 자랄 때까지 남은 시간은 1초마다 줄어든다
  setInterval(()=>{if(!tale?.left||document.hidden||!strip.offsetParent)return;const ms=tale.left();if(ms<=0)drawStrip();else{const e=strip.querySelector('span'),t=tale.say(ms);if(e.textContent!=t)e.textContent=t}},250);
  let star=null,act=null,chars=null;
  function drawHero(){const g=todays(games);if(g==star)return;star=g;act=null;hero.setAttribute('aria-label','오늘의 추천');const c=g.colors;hero.style.cssText=`--a:${c[0]};--b:${c[1]};--c:${c[2]};--d:${c[4]}`;
    hero.innerHTML='<svg viewBox="0 0 350 222" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60C80 20 140 90 220 50S320 40 350 56V222H0z"/><path d="M0 160C80 120 150 190 230 152S320 150 350 162V222H0z"/></svg>';
    const t=h('div','htext'),p=btn('go play','플레이!',()=>{act?.hop();setTimeout(()=>go(g.id),act&&!calm.matches?240:0)}),k=btn('poke',null,()=>act?.poke()),cv=h('canvas');p.setAttribute('aria-label',g.title+' 플레이');k.setAttribute('aria-label',g.title.split(' ')[0]+' 콕 누르기');cv.style.backgroundImage=`url(${g.face})`;k.append(cv);
    t.append(h('span','','오늘의 추천'),h('h2','',g.title),h('p','',g.tag),p);hero.append(k,t);
    (chars??=import('./chars.js')).then(m=>{if(star==g)act=m.actor(cv,g.id)}).catch(e=>console.warn('chars',e))}
  function row(title,list,s,more){if(!list.length)return;const e=h('section','shelf'),d=h('div'),r=h('div','rail');d.append(h('h2','',title));if(more)d.append(more);r.append(...list.map(g=>tile(g,s)));e.append(d,r);rows.append(e)}
  function drawHome(){drawHero();drawStrip();const s=seen(),by=id=>games.find(g=>g.id==id),duo=canMulti?games.filter(g=>g.duo):[];rows.replaceChildren();
    row('최근에 한 게임',s.slice(0,RECENT).map(by),s);
    row('친구와 하기 좋은 게임',duo,s,canMulti&&btn('mini','방 만들기',()=>go('multi')));
    row(s.length?'아직 안 해본 게임':'이 게임은 어때요?',games.filter(g=>!s.includes(g.id)&&!duo.includes(g)).slice(0,RECENT),s)}

  // ---- 게임 탭: 종류를 고르거나 이름으로 찾는다
  let kind='',find='';const chips=h('div','chips'),grid=h('div'),none=h('p','none'),box=h('input'),look=btn('look',null,()=>{const on=box.hidden;box.hidden=!on;look.setAttribute('aria-expanded',on);if(on)box.focus();else{box.value=find='';drawAll()}});
  grid.id='list';grid.setAttribute('role','group');grid.setAttribute('aria-label','게임 목록');none.setAttribute('role','status');chips.setAttribute('role','group');chips.setAttribute('aria-label','게임 종류');
  look.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.500" cy="10.500" r="6"/><path d="M15 15l5 5"/></svg>';look.setAttribute('aria-label','게임 찾기');look.setAttribute('aria-expanded','false');
  box.type='search';box.id='find';box.hidden=true;box.placeholder='게임 이름을 적어 주세요';box.setAttribute('aria-label','게임 이름으로 찾기');box.autocomplete='off';box.oninput=()=>{find=plain(box.value);drawAll()};
  for(const k of['',...new Set(games.map(g=>g.kind))]){const b=btn('',k||'전체',()=>{kind=k;drawAll()});b.dataset.k=k;chips.append(b)}
  all.querySelector('header').append(cup(),look);all.append(box,chips,grid,none);
  function drawAll(){const s=seen(),l=games.filter(g=>(!kind||g.kind==kind)&&(!find||plain(g.title+g.tag+g.kind).includes(find)));for(const b of chips.children)b.setAttribute('aria-pressed',b.dataset.k==kind);
    grid.replaceChildren(...l.map(g=>{const b=tile(g,s,true);b.id='open-'+g.id;return b}));none.textContent=l.length?'':'찾는 게임이 없어요. 다른 이름으로 찾아보세요.'}

  // ---- 탭을 바꾸거나 게임에서 돌아와도 보던 자리를 지킨다
  const at={home:0,games:0};for(const[k,e]of[['home',home],['games',all]])e.addEventListener('scroll',()=>{if(!e.hidden&&e.clientHeight)at[k]=e.scrollTop},{passive:true});
  return{played,seen,strip:drawStrip,show(tab){const y=at[tab];home.hidden=tab!='home';all.hidden=tab!='games';const e=tab=='home'?home:all;tab=='home'?drawHome():drawAll();e.scrollTop=y}};
}

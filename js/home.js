// 첫 화면. 홈(3D 거리에서 캐릭터를 넘겨 게임 고르기, js/lobby.js)과 게임 탭(그림 카드 목록, 종류, 찾기).
// 게임이 늘어도 고칠 것이 없다. js/games.js에 적힌 종류와 표시를 보고 저절로 채운다.
import {tr} from './lang.js';
import {lit} from './lit.js';
import {rankButton} from './ranking.js';
import {calm} from './prefs.js';
import {dressed,artOf} from './skins.js';
import {openPeek} from './peek.js';
const h=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
const btn=(cls,text,f)=>{const b=h('button',cls,text);b.type='button';b.onclick=f;return b};
const plain=s=>s.normalize('NFC').toLowerCase().replace(/[\s!?.,]/g,'');
// 날마다 다음 게임을 추천한다. 모든 사람에게 같은 게임이 나온다. 목록의 차례를 바꿔도 추천은 그대로이게 차례를 따로 둔다(새 게임은 저절로 맨 뒤)
const TURN=['tofu','egg','kimbap','pancake','tteok','shrimp','mandu','fridge','chef','pang','tok','kart','bento','sushi','fruit','bung'],nth=g=>(TURN.indexOf(g.id)+99)%99;
export const todays=(games,now=new Date())=>[...games].sort((a,b)=>nth(a)-nth(b))[Math.floor(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/864e5)%games.length];
const SHOW=7,pic=(name,cls)=>{const i=h('img',cls);i.src=`art/${name}.webp`;i.alt='';i.decoding='async';return i};
const ARROW=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`,KIND={대결:'fight',피하기:'shield',달리기:'bolt',쌓기:'stack',맞추기:'match',퍼즐:'puzzle',슈팅:'shoot'};
// 홈에서 넘겨 볼 게임. 마지막에 한 게임, 오늘의 추천, 최근에 한 게임, 새 게임 차례로 몇 개만 고른다. 나머지는 게임 탭에 있다
export function shown(games,seen,pick,n=SHOW){const fresh=games.filter(g=>g.fresh&&!seen.includes(g.id)).map(g=>g.id),rest=games.filter(g=>!seen.includes(g.id)).map(g=>g.id);return[...new Set([...seen.slice(0,1),pick,...seen.slice(1,3),...fresh,...rest,...seen])].slice(0,n)}

export function createHome({home,all,store,games,canMulti,go,rank,news,sky,together,closet=()=>{},shop=()=>{},quests=()=>{},todo=()=>false,attend=()=>{},today=()=>false}){
  // ---- 최근에 한 게임
  const seen=()=>(store.get('recent')||'').split(',').filter(id=>games.some(g=>g.id==id));
  // 이 기능이 생기기 전에 하던 사람은 기록이 있는 게임으로 시작한다
  if(store.get('recent')==null){const p=store.get('page');store.set('recent',games.filter(g=>g.top(store)).sort((a,b)=>(b.id==p)-(a.id==p)).map(g=>g.id).join())}
  const played=id=>store.set('recent',[id,...seen().filter(x=>x!=id)].join()),by=id=>games.find(g=>g.id==id);
  const isNew=(g,s)=>g.fresh&&!s.includes(g.id),best=t=>tr`${t[0]} 최고 ${t[1].toLocaleString()}`.trim();

  // ---- 홈: 스크롤 없이 한 화면. 가운데 캐릭터를 옆으로 밀어 게임을 고른다
  const side=(cls,name,text,f)=>{const b=btn(cls,null,f);b.append(pic('i_'+name),h('span','out',text));return b};
  const cv=h('canvas'),still=h('img','post'),cup=rankButton('rkbtn','',tr('전체 순위 보기'),()=>rank(list[at])),reap=side('reap dot','harvest',tr('거두기'),()=>go('farm')),left=btn('arr prev',null,()=>turn(at-1)),todos=side('todo','quest',tr('퀘스트'),quests),daily=side('attend','check',tr('출석'),attend),mall=side('mall','store',tr('상점'),shop),right=btn('arr next',null,()=>turn(at+1));
  cv.id='lobby';cv.setAttribute('aria-hidden','true');still.alt='';cup.replaceChildren(pic('i_trophy'),h('span','out',tr('순위')));left.innerHTML=ARROW('M15 5l-7 7 7 7');right.innerHTML=ARROW('M9 5l7 7-7 7');left.setAttribute('aria-label',tr('앞 게임'));right.setAttribute('aria-label',tr('다음 게임'));
  const l=h('div','side l'),r=h('div','side r'),foot=h('section','hero'),name=h('div','name'),chip=h('span','chip'),title=h('h2','out'),line=h('p'),dots=h('div','dots'),acts=h('div','acts'),play=btn('go play','PLAY',()=>{const id=list[at];lobby?.hop();setTimeout(()=>go(id),lobby&&!calm.matches?260:0)}),duo=btn('go sec duo',null,()=>go('multi'));
  // 내 캐릭터 단추(스킨과 카트). 받을 것이 있으면 빨간 점이 뜬다
  const suit=btn('kbtn',null,closet),worn=h('img');worn.alt='';worn.decoding='async';suit.append(worn,h('span','out',tr('내 캐릭터')));
  l.append(reap);r.append(cup,daily,suit,todos,mall);const mark=on=>{todos.classList.toggle('dot',on);todos.setAttribute('aria-label',on?tr('퀘스트, 받을 것이 있어요'):tr('퀘스트'));const d=today();daily.classList.toggle('dot',d);daily.setAttribute('aria-label',d?tr('출석체크, 오늘 아직 안 했어요'):tr('출석체크'))};reap.hidden=true;foot.setAttribute('aria-label',tr('게임 고르기'));name.setAttribute('aria-live','polite');dots.setAttribute('aria-hidden','true');duo.append(pic('i_pals'),'MULTI');duo.setAttribute('aria-label',tr('MULTI, 친구와 함께 하기'));duo.hidden=!canMulti;name.append(chip,title,line);lit(play);lit(duo);acts.append(play,duo);foot.append(name,dots,acts);home.append(cv,still,l,r,left,right,foot);
  let list=[],at=0,lobby=null,asked=false,fade=0,star='';
  function label(){const g=by(list[at]),s=seen(),t=g.top(store);chip.textContent=g.id==star?tr('오늘의 추천'):isNew(g,s)?tr('새 게임'):s.includes(g.id)?tr('최근에 한 게임'):tr('이 게임은 어때요?');chip.classList.toggle('hot',g.id==star||!!isNew(g,s));title.textContent=g.title;line.textContent=t?best(t):g.tag;play.setAttribute('aria-label',g.title+' PLAY');[...dots.children].forEach((d,i)=>d.classList.toggle('on',i==at));still.src=artOf(dressed(g.id));left.classList.toggle('off',!at);right.classList.toggle('off',at==list.length-1);left.disabled=!at;right.disabled=at==list.length-1}
  function turn(i){if(i<0||i>=list.length||i==at)return;at=i;lobby?.go(i);clearTimeout(fade);if(calm.matches){label();return}name.classList.add('off');fade=setTimeout(()=>{label();name.classList.remove('off');lobby?.hop(.8)},170)}
  home.addEventListener('keydown',e=>{if(e.key=='ArrowLeft')turn(at-1);else if(e.key=='ArrowRight')turn(at+1)});
  let tale=null;function drawStrip(){tale=news();mark(todo());reap.hidden=!tale.ripe;if(star!=todays(games).id&&!home.hidden)drawHome()}
  function drawHome(){const s=seen();star=todays(games).id;const next=shown(games,s,star);if(next.join()!=list.join()){list=next;at=0;dots.replaceChildren(...list.map(()=>h('i')));lobby?.set(list,0)}lobby?.dress();clearTimeout(fade);name.classList.remove('off');label();tale=news();mark(todo());reap.hidden=!tale.ripe;
    // 3D 거리는 뒤에서 불러온다. 못 불러오거나 3D가 안 되는 기기에서는 캐릭터 그림으로 고른다
    if(!asked){asked=true;import('./lobby.js').then(m=>{lobby=m.createLobby(cv,{store,still:()=>calm.matches,foot:()=>{const a=home.getBoundingClientRect(),b=foot.getBoundingClientRect(),lie=a.width>a.height&&a.height<=480;return lie?[(b.left-a.left)/2/a.width,b.bottom-a.top]:[.5,b.top-a.top]},moved:turn});lobby.sky(sky());lobby.set(list,at)}).catch(e=>{console.warn('lobby',e);lobby=null})}}

  // ---- 게임 탭: 종류를 고르거나 이름으로 찾는다
  let kind='',find='';const chips=h('div','chips'),grid=h('div'),none=h('p','none'),box=h('input'),bar=h('div','pickbar'),look=btn('look',null,()=>{const on=box.hidden;box.hidden=!on;look.setAttribute('aria-expanded',on);if(on)box.focus();else{box.value=find='';drawAll()}});
  grid.id='list';grid.setAttribute('role','group');grid.setAttribute('aria-label',tr('게임 목록'));none.setAttribute('role','status');chips.setAttribute('role','group');chips.setAttribute('aria-label',tr('게임 종류'));
  look.append(pic('i_search'));look.setAttribute('aria-label',tr('게임 찾기'));look.setAttribute('aria-expanded','false');
  box.type='search';box.id='find';box.hidden=true;box.placeholder=tr('게임 이름을 적어 주세요');box.setAttribute('aria-label',tr('게임 이름으로 찾기'));box.autocomplete='off';box.oninput=()=>{find=plain(box.value);drawAll()};
  for(const k of['',...new Set(games.map(g=>g.kind))]){const b=btn('',k||tr('전체'),()=>{kind=k;drawAll()});b.dataset.k=k;b.prepend(pic('i_'+(k?KIND[k]||'star':'all')));chips.append(b)}
  bar.append(chips,look);all.append(bar,box,grid,none);
  // 위에는 실제 게임 장면(art/s_), 아래에는 색 이름판. 누르면 하는 모습을 보여주는 창이 뜬다. big은 맨 위의 넓은 추천 카드
  function card(g,s,big){const b=btn('game'+(big?' big':''),null,()=>openPeek(g,{best:n?best(n):'',go,rank:g=>rank(g.id),duo:!g.solo&&canMulti?together:null})),t=h('span','gt'),n=g.top(store),p=h('small','',n?best(n):g.tag),i=pic((g.off?'c_':'s_')+g.id,'ga');b.id='open-'+g.id;b.style.setProperty('--d',g.panel||g.colors[4]);i.loading='lazy';if(n)p.prepend(pic('i_trophy'));t.append(h('b','',g.title),p);b.append(i);
    if(!g.solo&&canMulti){const d=h('i','with','MULTI');d.prepend(pic('i_pals'));b.append(d)}
    if(big){const e=h('span','chip hot',big);e.prepend(pic('i_star'));b.append(e,t,h('span','pill out','PLAY'));return b}
    if(isNew(g,s))b.append(h('em','','NEW'));const f=pic('f_'+g.id,'st');f.loading='lazy';b.append(f,t);return b}
  // 카트는 고를 것이 많은 큰 게임이라 맨 위에 늘 크게 둔다. 그 아래가 오늘의 추천
  function drawAll(){const s=seen(),pick=todays(games),top=!kind&&!find?[...new Set([games.find(g=>g.ways)||pick,pick])]:[],l=games.filter(g=>!top.includes(g)&&(!kind||g.kind==kind)&&(!find||plain(g.title+g.tag+g.kind).includes(find)));for(const b of chips.children)b.setAttribute('aria-pressed',b.dataset.k==kind);
    grid.replaceChildren(...top.map(g=>card(g,s,g==pick?tr('오늘의 추천'):tr('캐릭터도 탈것도 골라요'))),...l.map(g=>card(g,s)));none.textContent=grid.children.length?'':tr('찾는 게임이 없어요. 다른 이름으로 찾아보세요.')}

  // ---- 탭을 바꾸거나 게임에서 돌아와도 보던 자리를 지킨다
  let y=0;all.addEventListener('scroll',()=>{if(!all.hidden&&all.clientHeight)y=all.scrollTop},{passive:true});
  return{played,seen,strip:drawStrip,sky:()=>lobby?.sky(sky()),quest:mark,
    // 스킨이 바뀌었다. art: 단추에 보일 그림, dot: 받을 것이 있는지
    dress(art,dot){worn.src=art;suit.classList.toggle('dot',dot);suit.setAttribute('aria-label',dot?tr('내 캐릭터, 받을 것이 있어요'):tr('내 캐릭터'));if(list.length){still.src=artOf(dressed(list[at]));lobby?.dress()}},show(tab){const was=y;home.hidden=tab!='home';all.hidden=tab!='games';if(tab=='home')drawHome();else{drawAll();all.scrollTop=was}}};
}

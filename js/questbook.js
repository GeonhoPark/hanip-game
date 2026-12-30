// 퀘스트 화면. 규칙은 quests.js, 큰 틀의 모양은 고객센터(support.css)와 스킨(skins.css)을 같이 쓴다
import {tr} from './lang.js';
import {NAMES,GOAL,PRIZE,LAST} from './quests.js';
import {all} from './games.js';
import {PLAYS} from './invites.js';
import {artOf,monthly,skin,howOf,HERO} from './skins.js';
const h=(tag,cls,...kids)=>{const e=document.createElement(tag);if(cls)e.className=cls;e.append(...kids.filter(k=>k!=null&&k!==false));return e},btn=(cls,f,...kids)=>{const b=h('button',cls,...kids);b.type='button';b.onclick=f;return b},img=(src,cls='')=>{const i=new Image();i.src=src;i.alt='';i.className=cls;i.decoding='async';return i};
const BACK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',num=n=>n.toLocaleString();
const ICON={farm:'i_farm',multi:'i_friends',games:'i_game',skins:'i_gift','':'i_quest'},WHEN={d:tr('밤 12시에 새로 바뀌어요'),w:tr('월요일에 새로 바뀌어요'),m:tr('다음 달 1일에 새로 바뀌어요'),x:tr('한 번만 할 수 있는 특별한 퀘스트예요')};
// quests: 지금 저장된 것으로 새로 읽는다. prize: 달 선물을 준다({skin} 또는 {coin}). unwrap: 스킨이 나오는 연출. go: 게임, 한입타운, 친구 탭으로 보낸다
export function createQuestbook({quests,skins,prize,show,go,invites=null,closed=()=>{}}){
  let el=null,from=null,off=null,page='d',say='',net=null;
  const close=()=>{if(!el)return;off.abort();el.remove();el=null;if(from?.isConnected)from.focus({preventScroll:true});closed()},leave=to=>{close();go(to)};
  const bar=(a,b)=>{const i=h('i','kbar');i.style.setProperty('--w',Math.min(100,a/b*100)+'%');return i};
  function take(id){if(id=='hero'){if(skins.take(HERO))return draw();close();show(HERO);return}const r=quests().claim(id);if(!r)return draw();if(r.skin){skins.give(r.skin);close();show(r.skin);return}if(r.month){const p=prize(r.month);say=p.coin?tr`이달의 선물로 동전 ${num(p.coin)}개를 받았어요!`:'';draw();if(p.skin){close();show(p.skin)}return}
    say=tr`동전 ${num(r.coin)}개${r.stamp?tr`와 도장 ${r.stamp}개`:''}를 받았어요!`;draw()}
  const reward=x=>x.skin?h('small','qpay',skins.has(x.skin)?skins.nameOf(x.skin):tr('히든 스킨')):h('small','qpay',x.gift?tr`${x.gift} (준비 중)`:img('art/i_coin.webp','kcoin'),!x.gift&&num(x.coin),x.stamp&&h('b','qstamp',tr`도장 +${x.stamp}`));
  function row(x){const game=all.find(g=>g.id==x.go),r=h('div','kquest'+(x.got?' done':'')),t=h('span','',h('b','',x.text),reward(x),bar(x.n,x.goal));r.append(h('i','qpic',img(game?artOf(x.go):`art/${x.pic||ICON[x.go]}.webp`)),t);
    if(x.got)r.append(h('em','',tr('받았어요')));else if(x.ok){const b=btn('kget',()=>take(x.id),tr('받기'));b.dataset.k=x.id;b.setAttribute('aria-label',tr`${x.text} 보상 받기`);r.append(b)}
    else{const e=h('em','',`${num(x.n)} / ${num(x.goal)}`);if(x.go){const b=btn('qgo',()=>leave(x.go),tr('하러 가기'));b.dataset.k=x.id;b.setAttribute('aria-label',tr`${x.text} 하러 가기`);r.append(h('div','qside',e,b))}else r.append(e)}return r}
  // ---- 한정: 새내기 7일과 친구 초대
  const look=()=>{if(!invites?.user())return;const my=el;invites.read().then(r=>{if(r)net=r},e=>{console.warn('invites',e.message);net={bad:true}}).then(()=>{if(el==my&&page=='x')draw()})};
  // 다 했지만 선물이 아직 없는 줄
  const saved=()=>h('em','qsaved',tr('달성!'));
  // 한입 비행대를 처음 모두 깨면 받는 스킨
  function hero(){const x=skin(HERO),[n,goal]=skins.progress(x),got=skins.has(HERO),r=row({id:'hero',text:howOf(x),skin:HERO,n,goal,go:'bung',ok:skins.prize,got});r.querySelector('.qpic').replaceChildren(img(artOf(HERO)));r.querySelector('.qpay').textContent=x.name;return h('section','ccard qhero',h('h3','',tr('한입 비행대 10스테이지 선물')),r)}
  function limited(l){let out=[hero()];const step=x=>x.lock?h('div','kquest qlock',h('i','qpic',tr`${x.day}일`),h('span','',h('b','',x.text),h('small','',tr`${x.day}일째에 열려요`))):row(x);
    if(!l.hide){const all=l.done==l.list.length,next=l.list.find(x=>x.lock),now=l.list.filter(x=>!x.lock&&!x.got);// 받은 것은 빼고, 지금 할 것과 다음에 열릴 것 하나만
      out.push(h('section','ccard qbonus',h('i','qpic',img('art/i_gift.webp')),h('span','',h('b','',tr('새내기 7일 퀘스트')),h('small','',all?tr('새내기 스킨을 준비하고 있어요. 기록은 남아 있어요.'):tr('모두 하면 새내기 스킨 (준비 중)')),bar(l.done,l.list.length)),all?saved():h('em','',`${l.done} / ${l.list.length}`)),
      (now.length||next)&&h('section','ccard qnew',h('p','qwhen',l.over?tr('기간이 끝났어요. 다 한 것은 받을 수 있어요.'):tr`하루에 하나씩 열려요. ${l.left}일 남았어요.`),...[...now,...next&&!l.over?[next]:[]].map(step)))}
    out=out.filter(Boolean);if(!invites)return out;const c=h('section','ccard qinv',h('h3','',tr('친구 초대하기')),h('p','',tr`친구가 내 링크로 처음 가입하고 게임 ${PLAYS}판을 하면 1명으로 세요. 친구도 동전 ${num(l.welcome.coin)}개를 받아요.`));out.push(c);
    if(!invites.user()){c.append(btn('cgo',()=>{close();invites.login()},tr('로그인하고 초대하기')));return out}
    const send=btn('cgo',async()=>{send.disabled=true;const my=el,t=await invites.share();if(el!=my)return;say=t||say;draw()},tr('초대 링크 보내기'));send.dataset.k='send';c.append(send);
    if(net?.bad)c.append(h('p','qwhen',tr('초대한 친구를 불러오지 못했어요. 인터넷을 확인해 주세요.')));else if(net?.wait)c.append(h('p','qwhen',tr`가입하고 게임을 하는 중인 친구 ${num(net.wait)}명`));
    // 내가 초대받아 온 사람이면 환영 선물
    if(!l.welcome.got&&(l.welcome.ok||net?.mine!=null))c.append(row({...l.welcome,text:tr`초대받은 선물: 게임 ${PLAYS}판 하기`,n:l.welcome.ok?PLAYS:net.mine,goal:PLAYS,go:l.welcome.ok?'':'games'}));
    c.append(...l.invite.map(x=>x.gift&&x.ok?h('div','kquest',h('i','qpic',img('art/i_gift.webp')),h('span','',h('b','',x.text),reward(x),bar(1,1)),saved()):row({...x,go:'',pic:x.gift||x.skin?'i_gift':'i_friends'})));return out}
  const dot=(q,k)=>q.ready(k)||k=='x'&&skins.prize;
  function draw(){if(!el)return;const y=el.scrollTop,at=document.activeElement?.dataset?.k,q=quests(),body=h('div','cbody'),b=btn('cback',close),tabs=h('div','ktabs');b.innerHTML=BACK;b.dataset.k='back';b.setAttribute('aria-label',tr('닫기'));
    for(const k in NAMES){const x=btn('',()=>{page=k;say='';draw();el.scrollTop=0;if(k=='x')look()},NAMES[k]);x.dataset.k=k;if(k==page)x.setAttribute('aria-current','page');if(dot(q,k)){x.classList.add('dot');x.setAttribute('aria-label',tr`${NAMES[k]}, 받을 것이 있어요`)}tabs.append(x)}
    const{list,bonus}=page=='x'?{}:q.list(page),note=h('p','qsay',say||WHEN[page]);note.setAttribute('role','status');note.classList.toggle('on',!!say);body.append(tabs,note);
    if(page=='x')body.append(...limited(q.limited));
    else if(page=='m'){const m=q.month%12+1,id=monthly(m),has=id&&skins.has(id),gift=h('section','ccard qgift',h('i','qprize',img(id&&!has?artOf(id):'art/i_gift.webp')),h('div','',h('h3','',tr`${m}월의 선물`),h('p','',id&&!has?tr`${skins.nameOf(id)} (이달에만 얻는 스킨)`:tr`동전 ${num(PRIZE)}개`),h('p','qcount',tr`도장 ${num(q.stamps)} / ${GOAL}`),bar(bonus.n,GOAL),bonus.got?h('em','',tr('받았어요')):bonus.ok?Object.assign(btn('kget',()=>take('ms'),tr('선물 받기'))):h('small','',tr('일일을 모두 하면 1개, 주간을 하면 3개'))));
      if(q.due){const late=btn('kget',()=>take('due'),tr('받기'));late.dataset.k='due';body.append(h('section','ccard kquest',h('i','qpic',img('art/i_gift.webp')),h('span','',h('b','',tr('지난 선물이 기다려요')),h('small','',tr`${q.due%12+1}월에 도장을 다 모았어요`)),late))}body.append(gift)}
    else{const c=h('section','ccard qbonus'+(bonus.got?' done':''),h('i','qpic',img('art/i_gift.webp')),h('span','',h('b','',bonus.text),reward(bonus),bar(bonus.n,bonus.goal)),bonus.got?h('em','',tr('받았어요')):bonus.ok?btn('kget',()=>take(bonus.id),tr('받기')):h('em','',`${bonus.n} / ${bonus.goal}`));body.append(c)}
    if(page!='x')body.append(h('section','ccard',...list.map(row)),h('p','cnote',tr('다 하고 받지 않은 동전은 날이 바뀔 때 저절로 들어와요.')));el.replaceChildren(h('header','chead',b,h('h2','',tr('퀘스트'))),body);el.scrollTop=y;(at&&el.querySelector(`[data-k="${at}"]`)||b).focus({preventScroll:true})}
  function open(){if(el)close();from=document.activeElement;off=new AbortController();say='';const q=quests();net=null;page=['d','w','m','x'].find(k=>dot(q,k))||'d';el=h('div','kquests');el.id='center';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',tr('퀘스트'));
    el.onkeydown=e=>{e.stopPropagation();if(e.key=='Escape')return close();if(e.key=='Tab'){const f=[...el.querySelectorAll('button')],a=document.activeElement;if(e.shiftKey?a==f[0]:a==f.at(-1)){e.preventDefault();f.at(e.shiftKey?-1:0).focus()}}};
    addEventListener('hashchange',close,{signal:off.signal});document.body.append(el);draw();if(page=='x')look()}
  return{open,close}}

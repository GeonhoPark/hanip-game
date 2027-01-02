// 내 캐릭터 화면: 캐릭터와 스킨, 카트, 스킨 얻기, 스킨 도감. 홈의 상점 단추로 여는 상점도 여기에 있다. 스킨 설명, 새 스킨을 얻었을 때. 규칙은 skins.js, 큰 틀의 모양은 고객센터(support.css)와 같다
import {tr,locale} from './lang.js';
import {all as GAMES} from './games.js';
import {PACKS,PRICES,SETS,GOODS,deal,createTrial} from './candy.js';
import {sure,goodArt,showGood,pictured,grouped} from './goods.js';
import {reveal} from './reveal.js';
import {CAST,rideOf,myKart,setKart} from '../games/kart/garage.js';
import {kartParts} from './kartparts.js';
import {dressed,ALL,CHARS,PLAYS,SKINS,PAID,skin,artOf,howOf,wayOf,secret} from './skins.js';
const h=(tag,cls,...kids)=>{const e=document.createElement(tag);if(cls)e.className=cls;e.append(...kids.filter(k=>k!=null&&k!==false));return e},btn=(cls,f,...kids)=>{const b=h('button',cls,...kids);b.type='button';b.onclick=f;return b},img=(src,cls='')=>{const i=new Image();i.src=src;i.alt='';i.className=cls;i.decoding='async';return i},pic=id=>img(artOf(id)),coin=()=>img('art/i_coin.webp','kcoin'),sugar=()=>img('art/i_candy.webp','kcoin');
const svg=(cls,html)=>{const s=document.createElement('span');s.className=cls;s.innerHTML=html;return s};
const BACK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',CROSS='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/></svg>';
const LOCK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="#fff" stroke-width="2.6"/><rect x="5" y="10.500" width="14" height="10" rx="3" fill="#fff"/></svg>',BOOK='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 6q6-3 11 1 5-4 11-1v19q-6-3-11 1-5-4-11-1z" fill="#ffc62e" stroke="#43200f" stroke-width="2.4" stroke-linejoin="round"/><path d="M16 7v19" stroke="#43200f" stroke-width="2.4"/></svg>';
const TABS=[['mine',tr('캐릭터')],['kart',tr('카트')],['earn',tr('스킨 얻기')]],num=n=>n.toLocaleString(),day=d=>new Date(d*864e5).toLocaleDateString(locale,{timeZone:'UTC',year:'numeric',month:'long',day:'numeric'});
// 방의 창밖은 휴대폰 시각을 따라 낮과 밤으로 바뀐다
const night=(t=new Date().getHours())=>t<6||t>=19;
// trial: 시험 계정이면 저장소, 아니면 null. 별사탕 상점 미리보기가 나온다
// go: 게임, 한입타운, 친구 탭으로 보낸다. guest: 로그인하지 않았으면 로그인 창을 여는 함수, 아니면 null
// home: 우리 집의 겉모습 {look(): 지금 것, wear(이름)}
export function createCloset({home=null,quests=()=>{},attend=()=>{},skins,store,karted=()=>{},trial=()=>null,go,guest,closed=()=>{}}){
  let el=null,from=null,off=null,page='mine',char='',only='',star=null,shut=null;
  const close=()=>{if(!el)return;shut=null;star=null;off.abort();el.remove();el=null;if(from?.isConnected)from.focus({preventScroll:true});closed()};
  const back=()=>{if(shut)return shut();if(page=='candy'){page='shop';draw();return el.querySelector('.kpre')?.focus({preventScroll:true})}if(page=='dex'){page='mine';draw();return el.querySelector('.kdex').focus({preventScroll:true})}close()};
  const leave=to=>{close();go(to)};
  function open(to='mine'){if(el)close();from=document.activeElement;off=new AbortController();page=to;only='';char=skins.rep||'tofu';el=h('div','kroom'+(night()?' night':''));el.id='center';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');
    el.onkeydown=e=>{e.stopPropagation();if(e.key=='Escape')return back();if(e.key=='Tab'){const box=el.querySelector('.ksheet')||el,f=[...box.querySelectorAll('button:not(:disabled)')].filter(x=>x.offsetParent),a=document.activeElement;if(e.shiftKey?a==f[0]:a==f.at(-1)){e.preventDefault();f.at(e.shiftKey?-1:0).focus()}}};
    addEventListener('hashchange',close,{signal:off.signal});document.body.append(el);draw();el.querySelector('.cback').focus({preventScroll:true})}
  // 다시 그려도 보던 자리와 누른 단추를 지킨다
  function draw(keep=false){if(!el)return;const y=keep?el.scrollTop:0,at=keep&&document.activeElement?.dataset?.k,sub=page=='dex'||page=='candy',title=page=='dex'?tr('스킨 도감'):page=='candy'?tr('별사탕 상점'):page=='shop'?tr('상점'):tr('내 캐릭터'),body=h('div','cbody'),b=btn('cback',back);b.setAttribute('aria-label',sub?tr('뒤로'):tr('닫기'));b.innerHTML=BACK;b.dataset.k='back';star=null;
    if(!sub&&page!='shop'){const t=h('div','ktabs');for(const[k,n]of TABS){const x=btn('',()=>{page=k;draw();el.querySelector(`[data-k=${k}]`).focus({preventScroll:true})},n);x.dataset.k=k;if(k==page)x.setAttribute('aria-current','page');if(k=='earn'&&skins.news){x.classList.add('dot');x.setAttribute('aria-label',tr`${n}, 받을 것이 있어요`)}t.append(x)}body.append(t)}
    el.setAttribute('aria-label',title);el.querySelector('.chead')?.remove();el.querySelector('.cbody')?.remove();el.prepend(h('header','chead',b,h('h2','',title)),body);PAGE[page](body);el.scrollTop=y;if(at)el.querySelector(`[data-k="${at}"]`)?.focus({preventScroll:true})}
  const bar=([a,b])=>{const i=h('i','kbar');i.style.setProperty('--w',Math.min(100,a/b*100)+'%');return i},card=(title,more,...kids)=>h('section','ccard',h('h3','khead',title,more&&h('small','',more)),...kids);
  // 작은 칸 하나
  function tile(x,f,state,cls=''){const got=skins.has(x.id),hid=secret(x,got),b=btn('ktile '+(got?'':'no ')+(hid?'hid ':'')+cls,()=>f(x),pic(x.id),h('b','',hid?'???':x.short),state&&h('small','',state));if(!got)b.append(svg('klock',LOCK));b.dataset.k=x.id;b.setAttribute('aria-label',`${hid?tr('히든 스킨'):x.name}, ${got?tr('갖고 있어요'):tr('아직 없어요')}`);return b}
  // 별사탕을 채우는 곳으로 바로 간다
  const toCandy=()=>{page='candy';draw();const b=el.querySelector('.kpack');b.scrollIntoView({block:'center'});b.focus({preventScroll:true})};
  const PAGE={
    mine(c){const id=skins.worn(char),x=skin(id),rep=skins.rep==char,l=ALL.filter(q=>q.char==char),cv=h('canvas'),still=pic(id),stage=h('div','kstage',still,cv),dex=btn('kdex',()=>{page='dex';draw();el.querySelector('.cback').focus({preventScroll:true})},svg('',BOOK),h('span','',h('b','',tr('스킨 도감')),`${skins.count} / ${ALL.length}`)),lead=btn('klead'+(rep?' on':''),()=>{skins.lead(char);star?.hop();draw(true)},rep?tr('★ 대표 캐릭터'):tr('★ 대표로 하기'));
      dex.dataset.k='dex';lead.dataset.k='lead';lead.disabled=rep;cv.setAttribute('aria-hidden','true');stage.append(dex);
      const row=h('div','kwho');row.setAttribute('role','group');row.setAttribute('aria-label',tr('캐릭터'));for(const k in CHARS){const w=skins.worn(k),b=btn('',()=>{char=k;draw(true)},pic(w));b.dataset.k='c-'+k;b.setAttribute('aria-pressed',k==char);b.setAttribute('aria-label',CHARS[k]+(skins.rep==k?tr(', 대표 캐릭터'):''));if(skins.rep==k)b.append(h('i','','★'));row.append(b)}
      const grid=h('div','kgrid');for(const q of l){const on=q.id==id,t=tile(q,()=>{if(!skins.has(q.id))return about(q);skins.wear(q.id);draw(true)},on?tr('입는 중'):skins.has(q.id)?tr('입기'):howOf(q),on?'on':'');if(on)t.setAttribute('aria-label',tr`${q.name}, 입는 중`);grid.append(t)}
      c.append(stage,h('div','kname',h('b','',x.name),lead,h('p','',rep?tr('친구들에게 이 모습으로 보여요'):tr('대표로 하면 친구들에게 이 모습으로 보여요'))),row,card(tr`${CHARS[char]}의 스킨`,`${l.filter(q=>skins.has(q.id)).length} / ${l.length}`,grid));
      if(guest()){const p=h('section','ccard cmid',h('p','',tr('지금은 이 휴대폰에만 저장돼요. 로그인하면 휴대폰을 바꿔도 스킨이 남아요.')),btn('cmini',()=>{const f=guest();close();f?.()},tr('로그인하고 보관하기')));c.append(p)}
      row.querySelector('[aria-pressed=true]').scrollIntoView({block:'nearest',inline:'center'});
      // 살아 움직이는 3D. 못 쓰는 기기에서는 그림이 남는다
      import('./chars.js').then(m=>{if(cv.isConnected){star=m.actor(cv,id);star.hop(.8);still.classList.add('off')}}).catch(e=>{console.warn('closet',e);cv.remove();still.classList.remove('off')});cv.onclick=()=>star?.poke()},
    // 한입 레이스에서 탈 캐릭터와 카트. 카트 로비의 차고와 같은 것을 고친다
    kart(c){const my=myKart(store),r=rideOf(my.ride),who=CAST.find(x=>x[0]==my.who),cv=h('canvas'),still=img(my.look?goodArt('kart_'+my.look):`games/kart/r_${r.id}.webp`),stage=h('div','kstage kpark',still,cv),pick=(k,v)=>{setKart(store,k,v);karted();draw(true)};cv.setAttribute('aria-hidden','true');
      const{row,grid,looks,center}=kartParts(store,pick,trial()?{charge:toCandy,changed:()=>draw(true)}:null);
      const suit=btn('cmini',()=>{char=my.who;page='mine';draw();el.querySelector('[data-k=mine]').focus({preventScroll:true})},tr`${who[1]} 스킨 갈아입기`);suit.dataset.k='suit';
      c.append(stage,h('div','kname',h('b','',r.name),h('p','',`${skin(dressed(my.who,store)).name}, ${r.tip}`),suit),row,card(tr('카트'),tr('한입 레이스에서 타요'),grid));if(looks)c.append(card(tr('카트 스킨'),tr('빠르기는 그대로예요'),looks));center();
      import('./chars.js').then(m=>{if(cv.isConnected){star=m.actor(cv,'kart');star.hop(.6);still.classList.add('off')}}).catch(e=>{console.warn('closet',e);cv.remove();still.classList.remove('off')});cv.onclick=()=>star?.poke()},
    earn(c){const today=skins.stampable&&btn('cmini',()=>{close();attend()},tr('출석하기'));if(today)today.dataset.k='attend';
      const l=SKINS.filter(x=>['clear','best','count','stamp'].includes(wayOf(x))).sort((a,b)=>skins.has(a.id)-skins.has(b.id)||skins.ready(b)-skins.ready(a)),list=card(tr('도전하고 스킨 받기'),''),of=x=>h('em','',`${num(skins.progress(x)[0])} / ${num(skins.progress(x)[1])}`);
      for(const x of l){const p=skins.progress(x),r=h('div','kquest'),face=btn('',()=>about(x),pic(x.id));face.setAttribute('aria-label',tr`${x.name} 설명 보기`);face.dataset.k='q-'+x.id;r.append(face,h('span','',h('b','',howOf(x)),h('small','',x.name),bar(p)),skins.has(x.id)?h('em','',tr('받았어요')):skins.ready(x)?btn('kget',()=>take(x),tr('받기')):wayOf(x)=='stamp'&&today?h('div','qside',of(x),today):of(x));list.append(r)}c.append(list)},
    shop(c){const sell=(x,label,f)=>{const got=skins.has(x.id),face=btn('kface',()=>about(x),pic(x.id),h('b','',x.name));face.setAttribute('aria-label',tr`${x.name} 설명 보기`);face.dataset.k='s-'+x.id;const b=btn('kbuy '+wayOf(x),f,...got?[tr('갖고 있어요')]:label);b.disabled=got;b.dataset.k='b-'+x.id;return h('div','kgood',face,b)},of=w=>SKINS.filter(x=>wayOf(x)==w),grid=l=>h('div','kgoods',...l);
      if(trial()){const b=btn('kpre',()=>{page='candy';draw();el.querySelector('.cback').focus({preventScroll:true})},sugar(),h('span','',h('b','',tr('별사탕 상점 미리보기')),h('small','',tr('시험 계정에만 보여요'))));b.dataset.k='candy';c.append(b)}
      const coins=of('coin'),free=of('free'),paid=of('paid'),err=h('p','cerr');err.setAttribute('role','alert');err.dataset.err='';
      if(coins.length)c.append(card(tr('한입타운 동전으로 사기'),null,h('p','kpurse',coin(),num(skins.coins)),grid(coins.map(x=>sell(x,[coin(),num(x.get.coin)],()=>about(x)))),err));
      if(free.length)c.append(card(tr('특별 스킨'),tr('지금은 모두 무료예요'),grid(free.map(x=>sell(x,[tr('무료로 받기')],()=>take(x))))));
      if(paid.length)c.append(card(tr('파는 스킨'),null,grid(paid.map(x=>sell(x,[sugar(),num(PAID[x.id])],()=>about(x))))));
      c.append(h('p','cnote',tr('스킨은 모습만 바뀌고 게임 실력에는 영향이 없어요.')))},
    // 별사탕 상점. 문을 열기 전이라 시험 계정의 미리보기다. 진짜 돈과 스킨은 그대로 두고, 이 휴대폰에만 따로 적는다
    candy(c){const s0=trial();if(!s0){page='shop';return PAGE.shop(c)}home?.settle?.();const w=createTrial(s0),d=w.data,all=btn('kall',()=>story(w),tr('내역'));all.dataset.k='story';
      c.append(h('p','ktry',tr('미리보기예요. 돈이 나가지 않고, 여기서 산 스킨은 진짜 스킨함에 들어가지 않아요.')),h('section','ccard kpurse2',sugar(),h('span','',h('small','',tr('내 별사탕')),h('b','',num(w.total))),all),
        card(tr('별사탕 충전'),'',h('div','kpacks',...PACKS.map(p=>{const b=btn('kpack',()=>charge(w,p),p.more?h('i','',tr`+${p.more}개 덤`):null,img(`art/i_${p.id}.webp`),h('b','',tr`${p.n+p.more}개`),h('span','',tr`${num(p.won)}원`));b.dataset.k=p.id;b.setAttribute('aria-label',tr`${p.name}, ${p.n}개${p.more?tr`에 덤 ${p.more}개`:''}, ${num(p.won)}원`);return b}))),
        ...SETS.map(t=>{const{ids,was,n}=deal(t,w.has),all=ids.length==t.ids.length,face=id=>{const x=skin(id),got=w.has(id),b=btn('ksetone'+(got?' got':''),()=>swap(w,x),pic(id),h('b','',x.short),h('span','',...got?[tr('샀어요')]:[sugar(),num(PRICES[id])]));b.dataset.k='g-'+id;b.setAttribute('aria-label',got?tr`${x.name}, 샀어요`:tr`${x.name}, 별사탕 ${PRICES[id]}개`);return b},b=btn('ksetbuy',()=>swapSet(w,t),...ids.length?[all?tr('세트로 사기'):tr`남은 ${ids.length}개 사기`,sugar(),num(n),h('s','',num(was))]:[tr('세트를 모두 샀어요')]);b.disabled=!ids.length;b.dataset.k=t.id;if(ids.length)b.setAttribute('aria-label',tr`${t.name}, 별사탕 ${was}개에서 ${n}개로 할인`);
          const e=h('section','ccard kset '+t.id,h('h3','khead',t.name,h('small','',ids.length?tr`${Math.floor((1-n/was)*100)}% 할인`:'')),h('p','',t.text),h('div','ksetrow',...t.ids.map(face)),b);return e}),
        ...[['kart',tr('카트 스킨'),tr('한입 레이스에서 타는 카트의 모습을 바꿔요')],['house',tr('우리 집 스킨'),tr('한입타운에 있는 우리 집의 모습을 바꿔요')],['deco',tr('한입타운 꾸미기'),tr('적힌 개수만큼 들어 있고, 여러 번 살 수 있어요. 밤에 불이 켜지거나 움직여요')]].map(([kind,t,s])=>h('section','ccard kset set_'+kind,h('h3','khead',t),h('p','',s),h('div','ksetrow kpair2',...GOODS.filter(g=>g.kind==kind).map(g=>{const got=w.has(g.id),b=btn('ksetone'+(got?' got':''),()=>showGood(g.id,{store:s0,charge:toCandy,changed:()=>draw(true),...wearGood(g)}),img(goodArt(g.id)),g.max?h('i','',tr`${g.max}개`):null,h('b','',g.name),h('span','',...got?[g.max?tr`${num(w.room(g.id))}개 있어요`:tr('샀어요')]:[sugar(),num(g.n)]));b.dataset.k='g-'+g.id;b.setAttribute('aria-label',(g.max?tr`${g.name} ${g.max}개`:g.name)+', '+(got?g.max?tr`${num(w.room(g.id))}개 있어요`:tr('샀어요'):tr`별사탕 ${g.n}개`));return b})))),
        h('section','ccard krule',h('h3','',tr('꼭 알아두세요')),...[tr('별사탕은 스킨과 카트, 우리 집의 모습, 한입타운 꾸미기를 사는 데만 써요. 모습만 바뀌고 점수에는 영향이 없어요.'),tr('덤으로 받은 별사탕부터 먼저 써요.'),tr('산 뒤 7일 안에 쓰지 않은 별사탕은 환불받을 수 있어요. 덤은 돈으로 돌려주지 않아요.'),tr('미성년자는 보호자의 허락을 받고 사야 해요. 허락 없이 샀다면 취소할 수 있어요.')].map(t=>h('p','',t))),
        btn('cmini kreset',()=>{w.reset();home?.settle?.(true);/* 산 집이 없어졌으니 처음 집으로 */if(home?.look())home.wear('');draw()},tr('미리보기 처음부터 다시')))},
    dex(c){const n=skins.count,all=ALL.length,chips=h('div','cchips');for(const[k,t]of[['',tr`전체 ${all}`],['y',tr`있어요 ${n}`],['n',tr`없어요 ${all-n}`]]){const b=btn('cchip',()=>{only=k;draw(true)},t);b.dataset.k='f'+k;b.setAttribute('aria-pressed',only==k);chips.append(b)}
      c.append(h('section','ccard kcount',svg('',BOOK),h('span','',h('b','',n==all?tr('모두 모았어요!'):tr`${all}개 중 ${n}개 모았어요`),bar([n,all]))),chips);let shown=0;
      for(const k in CHARS){const l=ALL.filter(x=>x.char==k),v=l.filter(x=>!only||skins.has(x.id)==(only=='y'));if(!v.length)continue;shown++;c.append(card(CHARS[k],`${l.filter(x=>skins.has(x.id)).length} / ${l.length}`,h('div','kgrid small',...v.map(x=>tile(x,about)))))}
      if(!shown)c.append(h('section','ccard cmid',h('p','cempty',tr('없는 스킨이 없어요. 모두 모았어요!'))))}};
  // ---- 아래에서 올라오는 창
  function sheet(label,cls,fill){shut?.();const was=document.activeElement?.dataset?.k,box=h('div','ksheet '+cls),c=h('div','kcard'),x=btn('kx',()=>shut());x.innerHTML=CROSS;x.setAttribute('aria-label',tr('닫기'));box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label',label);
    shut=()=>{shut=null;box.remove();for(const e of el.children)e.inert=false;(was&&el.querySelector(`[data-k="${was}"]`)||el.querySelector('.cback')).focus({preventScroll:true})};
    c.append(x);fill(c);box.append(c);box.onclick=e=>e.target==box&&shut();for(const e of el.children)e.inert=true;el.append(box);x.focus({preventScroll:true});return box}
  // 두구두구 하고 스킨이 나오는 창. 상자가 열리기 전에 누르면 바로 열린다
  function unwrap(label,id,fill){const box=sheet(label,'mid',c=>{const w=h('div','kafter');fill(w);c.append(w)}),card=box.querySelector('.kcard'),r=reveal(box,card,id),close=shut;shut=()=>{r.stop();close()};box.addEventListener('click',e=>{if(!r.opened&&!e.target.closest('.kx')){e.stopPropagation();r.open()}},true)}
  // 창 안의 스킨: 살아 움직이고, 옆으로 밀면 돌아간다. 3D가 안 되는 기기에서는 그림이 남는다
  function alive(id){const cv=h('canvas'),still=pic(id),tip=h('small','',tr('옆으로 밀면 돌아가요')),w=h('div','kspin',img('art/b_base.webp','kbase'),still,cv);tip.hidden=true;cv.setAttribute('aria-hidden','true');const box=h('div','kframe',w,tip);import('./stage.js').then(m=>m.stage(box,id,()=>w.star?.yaw||0)).catch(e=>console.warn('stage',e));import('./chars.js').then(m=>{if(!cv.isConnected)return;const a=w.star=m.actor(cv,id,'idle',true);a.hop(.8);still.classList.add('off');tip.hidden=false}).catch(e=>{console.warn('closet',e);cv.remove();still.classList.remove('off')});return box}
  // 아직 비밀인 스킨은 그림자만 보인다
  const veiled=id=>{const box=h('div','kframe',h('div','kspin',img('art/b_base.webp','kbase'),img(artOf(id),'kbig hid')));import('./stage.js').then(m=>m.stage(box,'?')).catch(e=>console.warn('stage',e));return box};
  const wearing=(x,after)=>{const on=skins.worn(x.char)==x.id,b1=btn('kb1',()=>{skins.wear(x.id);after()},on?tr('입는 중'):tr('입기')),b2=btn('kb2',()=>{skins.wear(x.id);skins.lead(x.char);after()},on&&skins.rep==x.char?tr('★ 대표 캐릭터'):tr('★ 대표로 하기'));b1.disabled=on;b2.disabled=on&&skins.rep==x.char;return h('div','ktwo',b1,b2)};
  // 이 스킨을 입고 나오는 게임
  const plays=x=>h('p','kplays',h('small','',tr('이 스킨이 나오는 게임')),...PLAYS[x.char].map(id=>h('span','',GAMES.find(g=>g.id==id).title)));
  // 스킨 설명: 얻은 것은 언제 어떻게 얻었는지, 없는 것은 어떻게 얻는지
  function about(x){const got=skins.has(x.id),w=wayOf(x),p=got?null:skins.progress(x),hid=secret(x,got);
    sheet(hid?tr('히든 스킨'):x.name,'',c=>{const how=h('div','khow',h('small','',got&&w!='base'?tr('얻은 방법'):tr('얻는 방법')),h('b','',howOf(x)),p&&h('em','',`${num(p[0])} / ${num(p[1])}`),p&&bar(p)),d=got&&skins.data.own[x.id];if(d)how.append(h('small','',tr`${day(d)}에 얻었어요`));
      c.append(hid?veiled(x.id):alive(x.id),h('span','ktag'+(got?' y':''),got?tr('갖고 있어요'):tr('아직 없어요')),h('h2','',hid?'???':x.name),h('p','ktext',hid?tr('비밀에 싸인 스킨이에요. 친구를 초대하면 누구인지 알 수 있어요.'):x.text),hid?'':plays(x),how);
      if(got){c.append(wearing(x,()=>{shut();draw(true)}));return}
      const err=h('p','cerr'),one=(t,f)=>btn('kb1 one',f,t),v=x.get;err.setAttribute('role','alert');
      if(skins.ready(x)||w=='free')c.append(one(tr('받기'),()=>take(x)));
      else if(w=='coin')c.append(err,one(tr`동전 ${num(v.coin)}개로 사기`,()=>skins.coins<v.coin?take(x,err):sure(el.querySelector('.ksheet'),{face:pic(x.id),name:x.name,price:[coin(),tr`동전 ${num(v.coin)}개`]},()=>take(x,err))));
      else if(w=='stamp')c.append(one(tr('출석체크 하러 가기'),()=>{close();attend()}));
      else if(w=='month'||w=='invite')c.append(one(tr('퀘스트 보러 가기'),()=>{close();quests()}));
      else if(w=='paid'||w=='soon'){const b=one(tr('곧 살 수 있어요'),()=>{});b.disabled=true;c.append(b)}
      else{const to=w=='clear'?'bung':w=='best'?v.best[0]:v.count[0],[t,at]=to=='reap'?[tr('한입타운으로 가기'),'farm']:to=='multi'?[tr('친구와 함께 하기'),'multi']:[tr('게임하러 가기'),to];c.append(one(t,()=>leave(at)))}})}
  // ---- 별사탕 상점의 창
  // 산 카트와 집은 바로 쓸 수 있다. 진짜 카트와 한입타운의 모습이 바뀐다
  const wearGood=g=>g.kind=='kart'?{on:()=>myKart(store).look==g.look,use:()=>{setKart(store,'look',g.look);karted();page='kart';draw()}}:g.kind=='deco'?{had:()=>home?.had(g.id)||0,use:()=>{home?.place(g.id);leave('farm')}}:{on:()=>home?.look()==g.look,use:()=>{home?.wear(g.look);leave('farm')}};
  function charge(w,p){sheet(p.name,'',c=>{c.append(pictured(p.id,`art/i_${p.id}.webp`),h('h2','',p.name),h('div','kbill',h('span','',tr('별사탕')),h('b','',tr`${p.n}개`),...p.more?[h('span','',tr('덤')),h('b','',tr`${p.more}개`)]:[],h('span','',tr('값')),h('b','',tr`${num(p.won)}원`)),h('p','ktext',tr('산 뒤 7일 안에 쓰지 않았으면 환불받을 수 있어요.')),btn('kb1 one',()=>{w.charge(p.id);draw(true);sheet(tr('충전했어요'),'mid',c=>c.append(h('h2','',tr('별사탕을 채웠어요!')),img(`art/i_${p.id}.webp`,'kbig'),h('h3','',tr`+${p.n+p.more}개`),h('p','ktext',tr`이제 별사탕이 ${num(w.total)}개 있어요.`),btn('kb1 one',()=>shut(),tr('좋아요'))))},tr`${num(p.won)}원 충전해 보기`),h('p','cnote',tr('미리보기라 돈이 나가지 않아요.')))})}
  function swap(w,x){const n=PRICES[x.id],left=w.total-n,got=w.has(x.id);sheet(x.name,'',c=>{const err=h('p','cerr');err.setAttribute('role','alert');c.append(alive(x.id),h('h2','',x.name),h('p','ktext',x.text),plays(x));if(got){c.append(h('span','ktag y',tr('샀어요')),...tryOn(x));return}
    c.append(h('div','kbill',h('span','',tr('내 별사탕')),h('b','',tr`${num(w.total)}개`),h('span','',tr('스킨 값')),h('b','',tr`${n}개`),h('span','',left<0?tr('모자란 별사탕'):tr('사고 나면')),h('b',left<0?'bad':'',tr`${num(Math.abs(left))}개`)),err,left<0?refill():btn('kb1 one',()=>sure(el.querySelector('.ksheet'),{face:pic(x.id),name:x.name,price:[sugar(),tr`별사탕 ${n}개`]},()=>{const why=w.buy(x.id);if(why){err.textContent=why;return}draw(true);unwrap(tr('새 스킨을 샀어요'),x.id,c=>c.append(h('h2','',tr('새 스킨을 얻었어요!')),h('h3','',x.name),...tryOn(x)))}),tr`별사탕 ${n}개로 사기`))})}
  // 시험 계정이 게임에서 직접 입어 볼 때만 진짜 스킨함에 넣는다
  const tryOn=x=>[h('p','ktext',tr('게임에서 입어 보면 이 시험 계정의 진짜 스킨함에도 들어가요.')),h('div','ktwo',btn('kb1',()=>{skins.give(x.id);skins.wear(x.id);char=x.char;shut();page='mine';draw()},tr('입어 보기')),btn('kb2',()=>shut(),tr('좋아요')))];
  function swapSet(w,t){const{ids,was,n}=deal(t,w.has),left=w.total-n;sheet(t.name,'',c=>{const err=h('p','cerr');err.setAttribute('role','alert');
    c.append(grouped(t.id,ids.map(pic)),h('h2','',t.name),h('p','ktext',ids.map(id=>skin(id).name).join(', ')),h('div','kbill',h('span','',tr('하나씩 살 때')),h('b','',tr`${num(was)}개`),h('span','',tr('세트 할인')),h('b','',tr`-${num(was-n)}개`),h('span','',tr('세트 값')),h('b','',tr`${num(n)}개`),h('span','',left<0?tr('모자란 별사탕'):tr('사고 나면')),h('b',left<0?'bad':'',tr`${num(Math.abs(left))}개`)),err,left<0?refill():btn('kb1 one',()=>sure(el.querySelector('.ksheet'),{face:h('div','ksetpic',...ids.map(pic)),name:t.name,price:[sugar(),tr`별사탕 ${n}개`]},()=>{const why=w.buySet(t.id);if(why){err.textContent=why;return}draw(true);unwrap(tr('새 스킨을 샀어요'),ids[0],c=>c.append(h('h2','',tr('새 스킨을 얻었어요!')),h('h3','',t.name),h('div','ksetpic',...ids.map(pic)),btn('kb1 one',()=>shut(),tr('좋아요'))))}),tr`별사탕 ${n}개로 사기`))})}
  const refill=()=>btn('kb1 one',()=>{shut();el.querySelector('.kpacks').scrollIntoView({block:'center'});el.querySelector('.kpack').focus({preventScroll:true})},tr('별사탕 충전하러 가기'));
  function story(w){const d=w.data;sheet(tr('별사탕 내역'),'',c=>{c.append(h('h2','',tr('별사탕 내역')),h('div','kbill',h('span','',tr('산 별사탕')),h('b','',tr`${num(d.paid)}개`),h('span','',tr('덤으로 받은 별사탕')),h('b','',tr`${num(d.free)}개`)));if(!d.log.length)c.append(h('p','cempty',tr('아직 내역이 없어요.')));for(const x of d.log)c.append(h('div','kline',h('span','',h('b','',[...PACKS,...SETS,...GOODS].find(p=>p.id==x.id)?.name||skin(x.id).name),h('small','',new Date(x.at).toLocaleString(locale,{month:'long',day:'numeric',hour:'numeric',minute:'2-digit'}))),h('em',x.n>0?'up':'',(x.n>0?'+':'')+x.n)))})}
  function take(x,err){const why=skins.take(x.id);if(why){if(err)err.textContent=why;return}won(x)}
  function won(x){draw(true);unwrap(tr('새 스킨을 얻었어요'),x.id,c=>{c.append(h('h2','',tr('새 스킨을 얻었어요!')),h('h3','',x.name),h('p','ktext',x.text),wearing(x,()=>{shut();char=x.char;page='mine';draw()}))})}
  return{open,close,show(id){open();won(skin(id))},draw:()=>{if(el&&!shut)draw(true)}}}

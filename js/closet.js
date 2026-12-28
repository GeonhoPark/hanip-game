// 내 캐릭터 화면: 캐릭터와 스킨, 카트, 스킨 얻기, 상점, 스킨 도감, 스킨 설명, 새 스킨을 얻었을 때. 규칙은 skins.js, 큰 틀의 모양은 고객센터(support.css)와 같다
import {PACKS,PRICES,createTrial} from './candy.js';
import {reveal} from './reveal.js';
import {CAST,RIDES,STATS,PAINT,HUES,rideOf,myKart,setKart} from '../games/kart/garage.js';
import {dressed,ALL,CHARS,SKINS,STAMPS,TIP,PAID,skin,artOf,howOf,wayOf} from './skins.js';
const h=(tag,cls,...kids)=>{const e=document.createElement(tag);if(cls)e.className=cls;e.append(...kids.filter(k=>k!=null&&k!==false));return e},btn=(cls,f,...kids)=>{const b=h('button',cls,...kids);b.type='button';b.onclick=f;return b},img=(src,cls='')=>{const i=new Image();i.src=src;i.alt='';i.className=cls;i.decoding='async';return i},pic=id=>img(artOf(id)),coin=()=>img('art/i_coin.webp','kcoin'),sugar=()=>img('art/i_candy.webp','kcoin');
const svg=(cls,html)=>{const s=document.createElement('span');s.className=cls;s.innerHTML=html;return s};
const BACK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',CROSS='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/></svg>';
const LOCK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="#fff" stroke-width="2.6"/><rect x="5" y="10.500" width="14" height="10" rx="3" fill="#fff"/></svg>',BOOK='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 6q6-3 11 1 5-4 11-1v19q-6-3-11 1-5-4-11-1z" fill="#ffc62e" stroke="#43200f" stroke-width="2.4" stroke-linejoin="round"/><path d="M16 7v19" stroke="#43200f" stroke-width="2.4"/></svg>';
const TABS=[['mine','캐릭터'],['kart','카트'],['earn','스킨 얻기'],['shop','상점']],num=n=>n==Infinity?'∞':n.toLocaleString(),day=d=>new Date(d*864e5).toLocaleDateString('ko-KR',{timeZone:'UTC',year:'numeric',month:'long',day:'numeric'});
// 방의 창밖은 휴대폰 시각을 따라 낮과 밤으로 바뀐다
const night=(t=new Date().getHours())=>t<6||t>=19;
// trial: 시험 계정이면 저장소, 아니면 null. 별사탕 상점 미리보기가 나온다
// go: 게임, 농장, 친구 탭으로 보낸다. guest: 로그인하지 않았으면 로그인 창을 여는 함수, 아니면 null
export function createCloset({quests=()=>{},skins,store,karted=()=>{},trial=()=>null,go,guest,closed=()=>{}}){
  let el=null,from=null,off=null,page='mine',char='',only='',star=null,shut=null;
  const close=()=>{if(!el)return;shut=null;star=null;off.abort();el.remove();el=null;if(from?.isConnected)from.focus({preventScroll:true});closed()};
  const back=()=>{if(shut)return shut();if(page=='candy'){page='shop';draw();return el.querySelector('.kpre')?.focus({preventScroll:true})}if(page=='dex'){page='mine';draw();return el.querySelector('.kdex').focus({preventScroll:true})}close()};
  const leave=to=>{close();go(to)};
  function open(to='mine'){if(el)close();from=document.activeElement;off=new AbortController();page=to;only='';char=skins.rep||'tofu';el=h('div','kroom'+(night()?' night':''));el.id='center';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');
    el.onkeydown=e=>{e.stopPropagation();if(e.key=='Escape')return back();if(e.key=='Tab'){const box=el.querySelector('.ksheet')||el,f=[...box.querySelectorAll('button:not(:disabled)')].filter(x=>x.offsetParent),a=document.activeElement;if(e.shiftKey?a==f[0]:a==f.at(-1)){e.preventDefault();f.at(e.shiftKey?-1:0).focus()}}};
    addEventListener('hashchange',close,{signal:off.signal});document.body.append(el);draw();el.querySelector('.cback').focus({preventScroll:true})}
  // 다시 그려도 보던 자리와 누른 단추를 지킨다
  function draw(keep=false){if(!el)return;const y=keep?el.scrollTop:0,at=keep&&document.activeElement?.dataset?.k,sub=page=='dex'||page=='candy',title=page=='dex'?'스킨 도감':page=='candy'?'별사탕 상점':'내 캐릭터',body=h('div','cbody'),b=btn('cback',back);b.setAttribute('aria-label',sub?'뒤로':'닫기');b.innerHTML=BACK;b.dataset.k='back';star=null;
    if(!sub){const t=h('div','ktabs');for(const[k,n]of TABS){const x=btn('',()=>{page=k;draw();el.querySelector(`[data-k=${k}]`).focus({preventScroll:true})},n);x.dataset.k=k;if(k==page)x.setAttribute('aria-current','page');if(k=='earn'&&skins.news){x.classList.add('dot');x.setAttribute('aria-label',n+', 받을 것이 있어요')}t.append(x)}body.append(t)}
    el.setAttribute('aria-label',title);el.querySelector('.chead')?.remove();el.querySelector('.cbody')?.remove();el.prepend(h('header','chead',b,h('h2','',title)),body);PAGE[page](body);el.scrollTop=y;if(at)el.querySelector(`[data-k="${at}"]`)?.focus({preventScroll:true})}
  const bar=([a,b])=>{const i=h('i','kbar');i.style.setProperty('--w',Math.min(100,a/b*100)+'%');return i},card=(title,more,...kids)=>h('section','ccard',h('h3','khead',title,more&&h('small','',more)),...kids);
  // 작은 칸 하나
  function tile(x,f,state,cls=''){const got=skins.has(x.id),b=btn('ktile '+(got?'':'no ')+cls,()=>f(x),pic(x.id),h('b','',x.short),state&&h('small','',state));if(!got)b.append(svg('klock',LOCK));b.dataset.k=x.id;b.setAttribute('aria-label',`${x.name}, ${got?'갖고 있어요':'아직 없어요'}`);return b}
  const PAGE={
    mine(c){const id=skins.worn(char),x=skin(id),rep=skins.rep==char,l=ALL.filter(q=>q.char==char),cv=h('canvas'),still=pic(id),stage=h('div','kstage',still,cv),dex=btn('kdex',()=>{page='dex';draw();el.querySelector('.cback').focus({preventScroll:true})},svg('',BOOK),h('span','',h('b','','스킨 도감'),`${skins.count} / ${ALL.length}`)),lead=btn('klead'+(rep?' on':''),()=>{skins.lead(char);star?.hop();draw(true)},rep?'★ 대표 캐릭터':'★ 대표로 하기');
      dex.dataset.k='dex';lead.dataset.k='lead';lead.disabled=rep;cv.setAttribute('aria-hidden','true');stage.append(dex);
      const row=h('div','kwho');row.setAttribute('role','group');row.setAttribute('aria-label','캐릭터');for(const k in CHARS){const w=skins.worn(k),b=btn('',()=>{char=k;draw(true)},pic(w));b.dataset.k='c-'+k;b.setAttribute('aria-pressed',k==char);b.setAttribute('aria-label',CHARS[k]+(skins.rep==k?', 대표 캐릭터':''));if(skins.rep==k)b.append(h('i','','★'));row.append(b)}
      const grid=h('div','kgrid');for(const q of l){const on=q.id==id,t=tile(q,()=>{if(!skins.has(q.id))return about(q);skins.wear(q.id);draw(true)},on?'입는 중':skins.has(q.id)?'입기':howOf(q),on?'on':'');if(on)t.setAttribute('aria-label',q.name+', 입는 중');grid.append(t)}
      c.append(stage,h('div','kname',h('b','',x.name),lead,h('p','',rep?'친구들에게 이 모습으로 보여요':'대표로 하면 친구들에게 이 모습으로 보여요')),row,card(CHARS[char]+'의 스킨',`${l.filter(q=>skins.has(q.id)).length} / ${l.length}`,grid));
      if(guest()){const p=h('section','ccard cmid',h('p','','지금은 이 휴대폰에만 저장돼요. 로그인하면 휴대폰을 바꿔도 스킨이 남아요.'),btn('cmini',()=>{const f=guest();close();f?.()},'로그인하고 보관하기'));c.append(p)}
      row.querySelector('[aria-pressed=true]').scrollIntoView({block:'nearest',inline:'center'});
      // 살아 움직이는 3D. 못 쓰는 기기에서는 그림이 남는다
      import('./chars.js').then(m=>{if(cv.isConnected){star=m.actor(cv,id);star.hop(.8);still.classList.add('off')}}).catch(e=>{console.warn('closet',e);cv.remove();still.classList.remove('off')});cv.onclick=()=>star?.poke()},
    // 한입 카트에서 탈 캐릭터와 카트. 카트 로비의 차고와 같은 것을 고친다
    kart(c){const my=myKart(store),r=rideOf(my.ride),who=CAST.find(x=>x[0]==my.who),cv=h('canvas'),still=img(`games/kart/r_${r.id}.webp`),stage=h('div','kstage kpark',still,cv),pick=(k,v)=>{setKart(store,k,v);karted();draw(true)};cv.setAttribute('aria-hidden','true');
      const row=h('div','kwho');row.setAttribute('role','group');row.setAttribute('aria-label','운전할 캐릭터');for(const[id,n]of CAST){const b=btn('',()=>pick('who',id),pic(dressed(id,store)));b.dataset.k='w-'+id;b.setAttribute('aria-pressed',id==my.who);b.setAttribute('aria-label',n);row.append(b)}
      const grid=h('div','kgrid kcars');for(const x of RIDES){const on=x==r,b=btn('ktile'+(on?' on':''),()=>pick('ride',x.id),img(`games/kart/r_${x.id}.webp`),h('b','',x.name),h('small','',on?'타는 중':'타기'));b.dataset.k='r-'+x.id;b.setAttribute('aria-pressed',on);grid.append(b)}
      const stat=h('dl','kstat',...STATS.map((n,i)=>{const d=h('dd','',...[1,2,3,4,5].map(v=>h('i',v<=r.stat[i]?'on':'')));d.setAttribute('aria-label',`5점 가운데 ${r.stat[i]}점`);return h('div','',h('dt','',n),d)})),dots=h('div','kdots');PAINT.forEach((x,i)=>{const b=btn('',()=>pick('paint',x));b.style.background=x;b.dataset.k='p-'+i;b.setAttribute('aria-pressed',x==my.color);b.setAttribute('aria-label',HUES[i]);dots.append(b)});
      const suit=btn('cmini',()=>{char=my.who;page='mine';draw();el.querySelector('[data-k=mine]').focus({preventScroll:true})},who[1]+' 스킨 갈아입기');suit.dataset.k='suit';
      c.append(stage,h('div','kname',h('b','',r.name),h('p','',`${skin(dressed(my.who,store)).name}, ${r.tip}`),suit),row,card('카트','한입 카트에서 타요',grid,stat),card('색','',dots));row.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'center'});
      import('./chars.js').then(m=>{if(cv.isConnected){star=m.actor(cv,'kart');star.hop(.6);still.classList.add('off')}}).catch(e=>{console.warn('closet',e);cv.remove();still.classList.remove('off')});cv.onclick=()=>star?.poke()},
    earn(c){const n=skins.stamps,can=skins.stampable,prize=SKINS.find(x=>wayOf(x)=='stamp'),days=h('div','kdays');
      for(let i=1;i<=STAMPS;i++)days.append(h('span',i<=n?'done':i==n+1&&can?'now':'',i==STAMPS&&prize?pic(prize.id):coin(),i<=n?'받음':i==n+1&&can?'오늘':i+'일'));
      const b=btn('cgo',()=>{const r=skins.stamp();if(!r)return;if(r.skin)won(skin(r.skin));else{draw(true);const s=el.querySelector('.kstamp');s.textContent=`도장을 찍고 동전 ${r.coin}개를 받았어요!`}},can?'오늘 도장 찍기':n>=STAMPS?'도장을 모두 모았어요':'내일 또 찍어요');b.disabled=!can;b.dataset.k='stamp';const say=h('p','cnote kstamp',n>=STAMPS?'':'하루를 빠져도 도장은 사라지지 않아요.');say.setAttribute('role','status');
      c.append(card('출석 도장',prize&&`${STAMPS}번 찍으면 ${prize.name}`,days,say,b));
      const l=SKINS.filter(x=>['best','count'].includes(wayOf(x))).sort((a,b)=>skins.has(a.id)-skins.has(b.id)||skins.ready(b)-skins.ready(a)),list=card('도전하고 스킨 받기','');
      for(const x of l){const p=skins.progress(x),r=h('div','kquest'),face=btn('',()=>about(x),pic(x.id));face.setAttribute('aria-label',x.name+' 설명 보기');face.dataset.k='q-'+x.id;r.append(face,h('span','',h('b','',howOf(x)),h('small','',x.name),bar(p)),skins.has(x.id)?h('em','','받았어요'):skins.ready(x)?btn('kget',()=>take(x),'받기'):h('em','',`${num(p[0])} / ${num(p[1])}`));list.append(r)}c.append(list)},
    shop(c){const sell=(x,label,f)=>{const got=skins.has(x.id),face=btn('kface',()=>about(x),pic(x.id),h('b','',x.name));face.setAttribute('aria-label',x.name+' 설명 보기');face.dataset.k='s-'+x.id;const b=btn('kbuy '+wayOf(x),f,...got?['갖고 있어요']:label);b.disabled=got;b.dataset.k='b-'+x.id;return h('div','kgood',face,b)},of=w=>SKINS.filter(x=>wayOf(x)==w),grid=l=>h('div','kgoods',...l);
      if(trial()){const b=btn('kpre',()=>{page='candy';draw();el.querySelector('.cback').focus({preventScroll:true})},sugar(),h('span','',h('b','','별사탕 상점 미리보기'),h('small','','시험 계정에만 보여요')));b.dataset.k='candy';c.append(b)}
      const coins=of('coin'),free=of('free'),paid=of('paid'),err=h('p','cerr');err.setAttribute('role','alert');err.dataset.err='';
      if(coins.length)c.append(card('농장 동전으로 사기',null,h('p','kpurse',coin(),num(skins.coins)),grid(coins.map(x=>sell(x,[coin(),num(x.get.coin)],()=>about(x)))),err));
      if(free.length)c.append(card('특별 스킨','지금은 모두 무료예요',grid(free.map(x=>sell(x,['무료로 받기'],()=>take(x))))));
      if(paid.length)c.append(card('파는 스킨',null,grid(paid.map(x=>sell(x,[sugar(),num(PAID[x.id])],()=>about(x))))));
      c.append(h('p','cnote','스킨은 모습만 바뀌고 게임 실력에는 영향이 없어요.'))},
    // 별사탕 상점. 문을 열기 전이라 시험 계정의 미리보기다. 진짜 돈과 스킨은 그대로 두고, 이 휴대폰에만 따로 적는다
    candy(c){const s=trial();if(!s){page='shop';return PAGE.shop(c)}const w=createTrial(s),d=w.data,all=btn('kall',()=>story(w),'내역');all.dataset.k='story';
      c.append(h('p','ktry','미리보기예요. 돈이 나가지 않고, 여기서 산 스킨은 진짜 스킨함에 들어가지 않아요.'),h('section','ccard kpurse2',sugar(),h('span','',h('small','','내 별사탕'),h('b','',num(w.total))),all),
        card('별사탕 충전','',h('div','kpacks',...PACKS.map(p=>{const b=btn('kpack',()=>charge(w,p),p.more?h('i','',`+${p.more}개 덤`):null,img(`art/i_${p.id}.webp`),h('b','',`${p.n+p.more}개`),h('span','',num(p.won)+'원'));b.dataset.k=p.id;b.setAttribute('aria-label',`${p.name}, ${p.n}개${p.more?`에 덤 ${p.more}개`:''}, ${num(p.won)}원`);return b}))),
        card('별사탕으로 사는 스킨','',h('div','kgoods',...Object.keys(PRICES).map(id=>{const x=skin(id),got=w.has(id),f=()=>swap(w,x),face=btn('kface',f,pic(id),h('b','',x.name)),b=btn('kbuy candy',f,...got?['샀어요']:[sugar(),num(PRICES[id])]);face.setAttribute('aria-label',x.name+' 자세히 보기');face.dataset.k='g-'+id;b.disabled=got;b.dataset.k='y-'+id;b.setAttribute('aria-label',got?x.name+', 샀어요':`${x.name}, 별사탕 ${PRICES[id]}개`);return h('div','kgood',face,b)}))),
        h('section','ccard krule',h('h3','','꼭 알아두세요'),...['별사탕은 스킨을 사는 데만 써요. 스킨은 모습만 바뀌고 점수에는 영향이 없어요.','덤으로 받은 별사탕부터 먼저 써요.','산 뒤 7일 안에 쓰지 않은 별사탕은 환불받을 수 있어요. 덤은 돈으로 돌려주지 않아요.','미성년자는 보호자의 허락을 받고 사야 해요. 허락 없이 샀다면 취소할 수 있어요.'].map(t=>h('p','',t))),
        btn('cmini kreset',()=>{w.reset();draw()},'미리보기 처음부터 다시'))},
    dex(c){const n=skins.count,all=ALL.length,chips=h('div','cchips');for(const[k,t]of[['','전체 '+all],['y','있어요 '+n],['n','없어요 '+(all-n)]]){const b=btn('cchip',()=>{only=k;draw(true)},t);b.dataset.k='f'+k;b.setAttribute('aria-pressed',only==k);chips.append(b)}
      c.append(h('section','ccard kcount',svg('',BOOK),h('span','',h('b','',n==all?'모두 모았어요!':`${all}개 중 ${n}개 모았어요`),bar([n,all]))),chips);let shown=0;
      for(const k in CHARS){const l=ALL.filter(x=>x.char==k),v=l.filter(x=>!only||skins.has(x.id)==(only=='y'));if(!v.length)continue;shown++;c.append(card(CHARS[k],`${l.filter(x=>skins.has(x.id)).length} / ${l.length}`,h('div','kgrid small',...v.map(x=>tile(x,about)))))}
      if(!shown)c.append(h('section','ccard cmid',h('p','cempty','없는 스킨이 없어요. 모두 모았어요!')))}};
  // ---- 아래에서 올라오는 창
  function sheet(label,cls,fill){shut?.();const was=document.activeElement?.dataset?.k,box=h('div','ksheet '+cls),c=h('div','kcard'),x=btn('kx',()=>shut());x.innerHTML=CROSS;x.setAttribute('aria-label','닫기');box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label',label);
    shut=()=>{shut=null;box.remove();for(const e of el.children)e.inert=false;(was&&el.querySelector(`[data-k="${was}"]`)||el.querySelector('.cback')).focus({preventScroll:true})};
    c.append(x);fill(c);box.append(c);box.onclick=e=>e.target==box&&shut();for(const e of el.children)e.inert=true;el.append(box);x.focus({preventScroll:true});return box}
  // 두구두구 하고 스킨이 나오는 창. 상자가 열리기 전에 누르면 바로 열린다
  function unwrap(label,id,fill){const box=sheet(label,'mid',c=>{const w=h('div','kafter');fill(w);c.append(w)}),card=box.querySelector('.kcard'),r=reveal(box,card,id),close=shut;shut=()=>{r.stop();close()};box.addEventListener('click',e=>{if(!r.opened&&!e.target.closest('.kx')){e.stopPropagation();r.open()}},true)}
  const wearing=(x,after)=>{const on=skins.worn(x.char)==x.id,b1=btn('kb1',()=>{skins.wear(x.id);after()},on?'입는 중':'입기'),b2=btn('kb2',()=>{skins.wear(x.id);skins.lead(x.char);after()},on&&skins.rep==x.char?'★ 대표 캐릭터':'★ 대표로 하기');b1.disabled=on;b2.disabled=on&&skins.rep==x.char;return h('div','ktwo',b1,b2)};
  // 스킨 설명: 얻은 것은 언제 어떻게 얻었는지, 없는 것은 어떻게 얻는지
  function about(x){const got=skins.has(x.id),w=wayOf(x),p=got?null:skins.progress(x);
    sheet(x.name,'',c=>{const how=h('div','khow',h('small','',got&&w!='base'?'얻은 방법':'얻는 방법'),h('b','',howOf(x)),p&&h('em','',`${num(p[0])} / ${num(p[1])}`),p&&bar(p)),d=got&&skins.data.own[x.id];if(d)how.append(h('small','',day(d)+'에 얻었어요'));
      c.append(img(artOf(x.id),'kbig'),h('span','ktag'+(got?' y':''),got?'갖고 있어요':'아직 없어요'),h('h2','',x.name),h('p','ktext',x.text),how);
      if(got){c.append(wearing(x,()=>{shut();draw(true)}));return}
      const err=h('p','cerr'),one=(t,f)=>btn('kb1 one',f,t),v=x.get;err.setAttribute('role','alert');
      if(skins.ready(x)||w=='free')c.append(one('받기',()=>take(x)));
      else if(w=='coin')c.append(err,one(`동전 ${num(v.coin)}개로 사기`,()=>take(x,err)));
      else if(w=='stamp')c.append(one('출석 도장 찍으러 가기',()=>{shut();page='earn';draw()}));
      else if(w=='month')c.append(one('퀘스트 보러 가기',()=>{close();quests()}));
      else if(w=='paid'){const b=one('곧 살 수 있어요',()=>{});b.disabled=true;c.append(b)}
      else{const to=w=='best'?v.best[0]:v.count[0],[t,at]=to=='reap'?['농장으로 가기','farm']:to=='multi'?['친구와 함께 하기','multi']:['게임하러 가기',to];c.append(one(t,()=>leave(at)))}})}
  // ---- 별사탕 상점의 창
  function charge(w,p){sheet(p.name,'',c=>{c.append(img(`art/i_${p.id}.webp`,'kbig'),h('h2','',p.name),h('div','kbill',h('span','','별사탕'),h('b','',p.n+'개'),...p.more?[h('span','','덤'),h('b','',p.more+'개')]:[],h('span','','값'),h('b','',num(p.won)+'원')),h('p','ktext','산 뒤 7일 안에 쓰지 않았으면 환불받을 수 있어요.'),btn('kb1 one',()=>{w.charge(p.id);draw(true);sheet('충전했어요','mid',c=>c.append(h('h2','','별사탕을 채웠어요!'),img(`art/i_${p.id}.webp`,'kbig'),h('h3','',`+${p.n+p.more}개`),h('p','ktext',`이제 별사탕이 ${num(w.total)}개 있어요.`),btn('kb1 one',()=>shut(),'좋아요')))},`${num(p.won)}원 충전해 보기`),h('p','cnote','미리보기라 돈이 나가지 않아요.'))})}
  function swap(w,x){const n=PRICES[x.id],left=w.total-n,got=w.has(x.id);sheet(x.name,'',c=>{const err=h('p','cerr');err.setAttribute('role','alert');c.append(img(artOf(x.id),'kbig'),h('h2','',x.name),h('p','ktext',x.text));if(got){c.append(h('span','ktag y','샀어요'));return}
    c.append(h('div','kbill',h('span','','내 별사탕'),h('b','',num(w.total)+'개'),h('span','','스킨 값'),h('b','',n+'개'),h('span','',left<0?'모자란 별사탕':'사고 나면'),h('b',left<0?'bad':'',num(Math.abs(left))+'개')),err,left<0?btn('kb1 one',()=>{shut();el.querySelector('.kpacks').scrollIntoView({block:'center'});el.querySelector('.kpack').focus({preventScroll:true})},'별사탕 충전하러 가기'):btn('kb1 one',()=>{const why=w.buy(x.id);if(why){err.textContent=why;return}draw(true);unwrap('새 스킨을 샀어요',x.id,c=>c.append(h('h2','','새 스킨을 얻었어요!'),h('h3','',x.name),h('p','ktext','미리보기라 진짜 스킨함에는 들어가지 않아요.'),btn('kb1 one',()=>shut(),'좋아요')))},`별사탕 ${n}개로 사기`))})}
  function story(w){const d=w.data;sheet('별사탕 내역','',c=>{c.append(h('h2','','별사탕 내역'),h('div','kbill',h('span','','산 별사탕'),h('b','',num(d.paid)+'개'),h('span','','덤으로 받은 별사탕'),h('b','',num(d.free)+'개')));if(!d.log.length)c.append(h('p','cempty','아직 내역이 없어요.'));for(const x of d.log)c.append(h('div','kline',h('span','',h('b','',PACKS.find(p=>p.id==x.id)?.name||skin(x.id).name),h('small','',new Date(x.at).toLocaleString('ko-KR',{month:'long',day:'numeric',hour:'numeric',minute:'2-digit'}))),h('em',x.n>0?'up':'',(x.n>0?'+':'')+x.n)))})}
  function take(x,err){const why=skins.take(x.id);if(why){if(err)err.textContent=why;return}won(x)}
  function won(x){draw(true);unwrap('새 스킨을 얻었어요',x.id,c=>{c.append(h('h2','','새 스킨을 얻었어요!'),h('h3','',x.name),h('p','ktext',x.text),wearing(x,()=>{shut();char=x.char;page='mine';draw()}))})}
  return{open,close,show(id){open();won(skin(id))},draw:()=>{if(el&&!shut)draw(true)}}}

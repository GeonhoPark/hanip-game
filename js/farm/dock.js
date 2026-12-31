// 항구 창: 고깃배, 무역선, 낚시, 도감, 키우기. 규칙은 sea.js에 있고 여기서는 보여주고 누르는 것만 한다
import {tr} from '../lang.js';
import {OPEN,TRIPS,ORDER,FISH,CASTS} from './sea.js';
import {CROPS,span,josa,lasts} from './plan.js';
const h=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e},btn=(cls,text,f)=>{const b=h('button',cls,text);b.type='button';b.onclick=f;return b},n0=n=>n.toLocaleString();
const TABS=[['boats',tr('고깃배')],['ship',tr('무역선')],['fish',tr('낚시')],['book',tr('도감')],['grow',tr('키우기')]];
// pic: 이름으로 3D 사진을 얻는다, changed: 동전과 한입타운을 다시 그린다, shut: 창이 닫혔을 때, view: 어디를 볼지
export function createDock({el,plan,coast,pic,say,changed,view,shut}){
  const S=plan.sea,box=el.querySelector('.fsea'),title=box.querySelector('strong'),tabs=box.querySelector('.fstabs'),body=box.querySelector('.fsbody');let tab='boats',way=0,tx=0,ticks=[],got=null,rod='',timer=0;
  for(const[k,n]of TABS){const b=btn('',n,()=>show(k));b.dataset.sea=k;tabs.append(b)}
  const img=(k,cls)=>{const i=new Image();i.src=pic(k);i.alt='';i.draggable=false;if(cls)i.className=cls;return i},tile=(k,name,more,cls='')=>{const d=h('div','ftile '+cls);d.append(img(k),h('span','',name),h('small','',more));return d},afford=(b,n)=>{const f=()=>b.classList.toggle('poor',plan.coins<n);f();ticks.push(f);return b};
  // 잡은 물고기를 그림으로 보여주는 한 줄
  const haul=l=>{const d=h('div','fhaul');for(const[k,n]of Object.entries(l))d.append(tile(k,FISH[k].name,tr`${n}마리`));return d};
  const freshly=l=>l.length?tr` 도감에 ${l.map(k=>FISH[k].name).join(', ')} 추가!`:'';
  const DRAW={
    boats(){const tray=h('div','ftray ftrips');ORDER.forEach(i=>{const t=TRIPS[i];const b=btn('',null,()=>{way=i;draw()});b.dataset.way=i;b.setAttribute('aria-pressed',way==i);b.append(h('span','',t.name),h('small','',tr`${lasts(t.min)} · ${t.n}마리`),h('small','',tr`미끼 ${t.bait}`));tray.append(afford(b,t.bait))});body.append(tray);tray.scrollLeft=tx;tray.onscroll=()=>{tx=tray.scrollLeft};
      S.boats.forEach((b,i)=>{const r=h('div','fboat'),t=h('span');r.append(img('boat'+i),t);t.append(h('b','',tr`${i+1}호 배`));const st=h('small');t.append(st);
        if(b.st=='home'){st.textContent=tr('부두에서 쉬는 중');const g=btn('mini2 fsend',tr('보내기'),()=>{const why=S.send(i,way);if(why)return say(why);got=null;after();view('boats');say(tr`${i+1}호 배가 ${josa(TRIPS[way].name,tr('으로'),tr('로'))} 떠났어요`)});r.append(g)}
        else if(b.st=='back'){st.textContent=tr('물고기를 싣고 돌아왔어요!');r.append(btn('mini2 fland',tr('받기'),()=>unload(i)))}
        else{const f=()=>{const l=S.boat(i);if(l.st=='back')return true;st.textContent=tr`${span(l.left)} 뒤에 돌아와요`};f();ticks.push(f)}body.append(r)});
      if(got)body.append(haul(got))},
    ship(){const q=S.order;if(q.done)return note('ship',tr('오늘의 주문을 다 보냈어요! 내일 새 무역선이 와요.'));const d=h('div','fhaul');for(const k in q.need){const n=S.crops[k]||0;d.append(tile(k,CROPS[k].name,`${Math.min(n,q.need[k])} / ${q.need[k]}`,n>=q.need[k]?'full':''))}body.append(h('p','fsay',tr('무역선이 사고 싶어 해요. 밭에서 거두면 항구 창고에도 하나씩 쌓여요.')),d);
      const b=btn('go fsell2',q.ready?tr`보내고 동전 ${n0(q.pay)}개 받기`:tr`다 모으면 동전 ${n0(q.pay)}개`,()=>{const n=S.trade();if(n){say(tr`무역선이 고마워해요! 동전 +${n0(n)}`);after()}});b.disabled=!q.ready;body.append(b)},
    fish(){const left=S.casts,p=h('p','fsay',rod=='wait'?tr('찌를 잘 보세요…'):rod=='bite'?tr('물었어요!'):got?.one?tr`${josa(FISH[got.one].name,tr('을'),tr('를'))} 낚았어요! 동전 +${FISH[got.one].pay}${got.fresh?tr(' · 도감에 추가!'):''}`:left?tr('찌가 흔들릴 때 당기면 물고기를 낚아요.'):tr('오늘은 다 했어요. 내일 또 낚시해요.')),r=h('div','fnote frod');r.append(got?.one&&!rod?img(got.one,'fbig'):img('bob','fbig'+(rod=='bite'?' bite':'')),p);p.setAttribute('role','status');
      const b=btn('go fcast',rod=='wait'?tr('기다리는 중'):rod=='bite'?tr('지금 당기기!'):left?tr`낚싯대 던지기 (${left}/${CASTS})`:tr('내일 또 만나요'),rod?pull:cast);b.disabled=!rod&&!left;b.classList.toggle('bite',rod=='bite');body.append(r,b)},
    book(){const n=Object.keys(S.dex).length,g=h('div','fbook');body.append(h('p','fsay',tr`${Object.keys(FISH).length}종 가운데 ${n}종을 찾았어요.`),g);for(const k in FISH){const f=FISH[k],c=S.dex[k];g.append(tile(c?k:'?'+k,c?f.name:'???',c?tr`${c}마리`:f.rare?tr('아주 드묾'):f.night?tr('밤에만'):tr('아직')))}},
    grow(){const n=S.next;if(n==null)return note('tower',tr('부두를 끝까지 키웠어요! 배 3척을 모두 쓸 수 있어요.'));const b=afford(btn('go fsgrow',tr`동전 ${n0(n)}`,()=>{const why=S.widen();if(why)return say(why);say(tr`부두가 길어지고 배가 ${S.dock}척이 됐어요!`);after()}),n);note('boat'+S.dock,tr`배 ${S.dock}척 → ${S.dock+1}척. 부두도 더 길어져요.`);body.append(b)}};
  function note(k,t){const d=h('div','fnote');d.append(img(k,'fbig'),h('p','',t));body.append(d)}
  function draw(){ticks=[];const y=body.scrollTop;body.replaceChildren();tabs.hidden=!S.on;box.classList.toggle('shut',!S.on);
    if(!S.on){title.textContent=tr('안개 낀 바다');note('tower',tr('낡은 부두가 있어요. 항구를 열면 고깃배, 낚시, 무역선을 만날 수 있어요.'));body.append(afford(btn('go fsopen',tr`동전 ${n0(OPEN)}개로 항구 열기`,()=>{const why=S.open();if(why)return say(why);say(tr('안개가 걷히고 등대에 불이 켜졌어요! 배를 보내 보세요'),7000);tab='boats';after()}),OPEN));return}
    title.textContent=tr('항구');for(const b of tabs.children)b.setAttribute('aria-pressed',b.dataset.sea==tab);DRAW[tab]();body.scrollTop=y}
  function after(){coast.sync();changed();draw()}
  function show(k=tab){if(k!=tab){got=null;reset()}tab=k;box.hidden=false;view(k);draw();body.scrollTop=0;tabs.querySelector(`[data-sea=${k}]`)?.scrollIntoView({block:'nearest',inline:'nearest'})}
  function unload(i){const r=S.unload(i);if(!r)return;got=r.fish;const[x,z]=coast.berth(i);let n=0;for(const k in r.fish)for(let q=0;q<r.fish[k];q++)coast.leap(k,x-.4,z,n++*.16);say(tr`물고기를 받았어요! 동전 +${n0(r.coins)}.${freshly(r.fresh)}`,6500);after()}
  // ---- 낚시: 던지고, 찌가 흔들리면 당긴다
  function reset(){clearTimeout(timer);rod='';coast.line='off'}
  function cast(){const why=S.cast();if(why)return say(why);say('');got=null;rod='wait';coast.line='wait';draw();timer=setTimeout(()=>{rod='bite';coast.line='bite';try{navigator.vibrate?.(60)}catch{}draw();timer=setTimeout(()=>{reset();draw();say(tr('아쉬워요! 물고기가 미끼만 먹고 갔어요'))},1700)},1600+Math.random()*3200)}
  function pull(){const ok=rod=='bite';reset();if(!ok){draw();return say(tr('너무 빨리 당겼어요. 찌가 흔들릴 때까지 기다려요'))}const r=S.reel();got={one:r.k,fresh:r.fresh};coast.leap(r.k,3,coast.tip());changed();draw()}
  const close=()=>{if(box.hidden)return;reset();got=null;box.hidden=true;shut()};box.querySelector('.fsclose').onclick=close;
  return{show,close,unload,get open(){return!box.hidden},get tab(){return tab},
    // 1초마다. 돌아온 배가 있으면 창을 다시 그린다
    tick(){if(box.hidden)return;let again=false;for(const f of ticks)if(f())again=true;if(again){coast.sync();draw()}},stop:reset}}

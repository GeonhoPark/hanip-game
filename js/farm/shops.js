// 건물 창: 목장, 음식공장, 한입식당, 창고. 규칙은 town.js에 있고 여기서는 보여주고 누르는 것만 한다
import {tr} from '../lang.js';
import {BUILD,GOODS,PENS,FOODS,LINES,SEATS,MAXLV} from './town.js';
import {CROPS,span,josa} from './plan.js';
const h=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e},btn=(cls,text,f)=>{const b=h('button',cls,text);b.type='button';b.onclick=f;return b},n0=n=>n.toLocaleString();
const TABS=[['ranch',tr('목장')],['mill',tr('공장')],['diner',tr('식당')],['store',tr('창고')]],LONG={30:tr('30분'),60:tr('1시간'),90:tr('1시간 반'),120:tr('2시간'),240:tr('4시간')};
const ABOUT={ranch:tr('닭과 소를 키워요. 밀과 당근을 먹이면 달걀과 우유를 줘요.'),mill:tr('작물, 달걀, 우유, 생선으로 음식을 만들어요. 재료보다 훨씬 비싸게 팔려요.'),diner:tr('친구들이 손님으로 와서 음식을 시켜요. 그냥 팔 때보다 세 배 넘게 줘요.')};
const nameOf=k=>(GOODS[k]||CROPS[k]).name;
// 3D 사진의 이름. 창고의 생선은 고등어 그림을 쓴다
const PIC={fish:'mackerel'};
// build: 자리를 고르러 간다. 나머지는 dock.js와 같다
export function createShops({el,plan,pic,say,changed,hop,view,shut,build}){
  const A=plan.town,box=el.querySelector('.ftown'),title=box.querySelector('strong'),tabs=box.querySelector('.fstabs'),body=box.querySelector('.fsbody');let tab='ranch',food='bread',good='',ticks=[];
  for(const[k,n]of TABS){const b=btn('',n,()=>show(k));b.dataset.town=k;tabs.append(b)}
  const img=(k,cls)=>{const i=new Image();i.src=pic(PIC[k]||k);i.alt='';i.draggable=false;if(cls)i.className=cls;return i},poor=(b,n)=>{b.classList.toggle('poor',plan.coins<n);return b};
  // 재료나 주문을 '그림 가진 것/필요한 것'으로 늘어놓는다
  const needs=l=>{const d=h('span','fneed');for(const k in l){const n=A.amount(k),i=h('i',n>=l[k]?'full':'');i.append(img(k),h('span','',`${Math.min(n,99)}/${l[k]}`));i.setAttribute('role','img');i.setAttribute('aria-label',tr`${nameOf(k)} ${l[k]}개 필요, ${n}개 있음`);d.append(i)}return d};
  const wait=(e,left,f)=>{const g=()=>{const l=left();if(!l)return true;e.textContent=f(span(l))};g();ticks.push(g)};
  const row=(pics,name,...more)=>{const r=h('div','fboat'),t=h('span');r.append(pics,t);t.append(h('b','',name),...more);body.append(r);return r};
  const got=(k,n)=>say(tr`${nameOf(k)} ${n}개를 창고에 넣었어요`),full=k=>say(tr`창고에 ${josa(nameOf(k),tr('이'),tr('가'))} 가득해요. 팔거나 쓴 다음에 받아 주세요`);
  function note(k,t,b){const d=h('div','fnote');d.append(img(k,'fbig'),h('p','',t));body.append(d);if(b)body.append(b)}
  function grow(k,t){const n=A.next(k),r=h('div','fgrow');r.append(h('small','',n==null?tr`${MAXLV}단계 · 끝까지 키웠어요`:tr`${A.lv(k)}단계 · 키우면 ${t}`));if(n!=null)r.append(poor(btn('mini2 fup',tr`키우기 ${n0(n)}`,()=>{const why=A.grow(k);if(why)return say(why);say(tr`${josa(BUILD[k].name,tr('이'),tr('가'))} ${A.lv(k)}단계가 됐어요!`,6000);after(k)}),n));body.append(r)}
  const DRAW={
    ranch(){const lv=A.lv('ranch');for(const k in PENS){const p=PENS[k],q=A.pen(k),s=h('small'),r=row(img(k),tr`${p.name} ${q.n}마리`,s);r.dataset.pen=k;
        if(q.st=='home'){s.textContent=tr`${nameOf(p.eat)} ${q.n}개를 주면 ${LONG[p.min]} 뒤 ${nameOf(p.give)} ${q.n}개`;const b=btn('mini2 ffeed',tr`먹이 주기 ${A.amount(p.eat)}/${q.n}`,()=>{const why=A.feed(k);if(why)return say(why);after('ranch');say(tr`${josa(p.name,tr('이'),tr('가'))} 맛있게 먹어요!`)});b.classList.toggle('poor',!A.amount(p.eat));r.append(b)}
        else if(q.st=='back'){s.textContent=tr`${nameOf(p.give)} ${q.n}개가 나왔어요!`;r.append(btn('mini2 fland',tr('받기'),()=>{const n=A.collect(k);if(!n)return full(p.give);got(p.give,n);after('ranch')}))}
        else wait(s,()=>A.pen(k).left,t=>tr`${t} 뒤에 ${josa(nameOf(p.give),tr('이'),tr('가'))} 나와요`)}
      grow('ranch',tr`닭 ${PENS.hen.n[lv]}마리, 소 ${PENS.cow.n[lv]}마리`)},
    mill(){const tray=h('div','ftray ffoods');for(const k in FOODS){const b=btn('',null,()=>{food=k;draw()});b.dataset.food=k;b.setAttribute('aria-pressed',food==k);b.append(img(k),h('span','',nameOf(k)),h('small','',LONG[FOODS[k].min]));b.classList.toggle('poor',!A.enough(FOODS[k].need));tray.append(b)}body.append(tray);
      const w=h('div','fgrow fmake');w.append(needs(FOODS[food].need),h('small','',tr`팔면 동전 ${GOODS[food].pay}`));body.append(w);if(FOODS[food].sea&&!plan.sea.on)body.append(h('p','fsay',tr('생선은 항구를 열고 배를 보내면 창고에 쌓여요.')));
      A.lines.forEach((l,i)=>{const s=h('small'),r=row(img(l.k||food,l.st=='home'?'dim':''),tr`${i+1}번 기계`,s);if(l.st=='home'){s.textContent=tr('비어 있어요');const b=btn('mini2 fcook',tr('만들기'),()=>{const why=A.cook(i,food);if(why)return say(why);after('mill');say(tr`${josa(nameOf(food),tr('을'),tr('를'))} 만들기 시작했어요`)});b.classList.toggle('poor',!A.enough(FOODS[food].need));r.append(b)}
        else if(l.st=='back'){s.textContent=tr`${josa(nameOf(l.k),tr('이'),tr('가'))} 다 됐어요!`;r.append(btn('mini2 fland',tr('받기'),()=>{const k=A.take(i);if(!k)return full(l.k);got(k,1);after('mill')}))}
        else wait(s,()=>A.lines[i].left,t=>tr`${nameOf(l.k)} · ${t}`)});
      grow('mill',tr`기계 ${LINES[A.lv('mill')]}대`)},
    diner(){A.seats.forEach((q,i)=>{if(q.st=='out'){const s=h('small'),r=row(h('i','fempty'),tr('빈자리'),s);wait(s,()=>A.seats[i].left,t=>tr`${t} 뒤에 손님이 와요`);return r}
        const f=new Image();f.src=`art/f_${q.who}.webp`;f.alt='';f.className='fguest';const r=h('div','fboat fseat'),t=h('span');r.append(f,t);t.append(needs(q.need));const b=btn('mini2 fserve'+(q.ready?' fland':''),tr`대접하기 +${n0(q.pay)}`,()=>{const n=A.serve(i);if(!n)return say(tr('음식이 모자라요. 음식공장에서 만들어 주세요'));after('diner');say(tr`손님이 맛있게 먹었어요! 동전 +${n0(n)}`)});b.classList.toggle('poor',!q.ready);r.append(b);if(!q.ready)r.append(btn('fpass','×',()=>{const why=A.pass(i);if(why)return say(why);draw();say(tr('다음 손님을 기다려요'))}));r.querySelector('.fpass')?.setAttribute('aria-label',tr('다른 손님 받기'));body.append(r)});
      grow('diner',tr`자리 ${SEATS[A.lv('diner')]}개`)},
    store(){const L=[...Object.keys(CROPS),...Object.keys(GOODS)].filter(k=>A.amount(k)),g=h('div','fbook');if(!L.length)return note('crates',tr('창고가 비어 있어요. 작물을 거두고 동물에게 먹이를 주면 여기에 쌓여요.'));if(!GOODS[good]?.pay||!A.amount(good))good=L.filter(k=>GOODS[k]?.pay).at(-1)||'';
      for(const k of L){const pay=GOODS[k]?.pay,d=btn('ftile',null,()=>{if(!pay)return say(tr`${josa(nameOf(k),tr('은'),tr('는'))} 거둘 때 이미 동전을 받았어요. 재료로만 써요`);good=k;draw()});d.dataset.good=k;d.setAttribute('aria-pressed',good==k);d.append(img(k),h('span','',nameOf(k)),h('small','',tr`${A.amount(k)}개`));g.append(d)}
      if(good){const n=A.amount(good),p=GOODS[good].pay,r=h('div','fgrow'),go=n=>()=>{const c=A.sell(good,n);if(c){say(tr`${nameOf(good)} ${n}개를 팔았어요. 동전 +${n0(c)}`);after()}};r.append(h('small','',tr`${nameOf(good)} 팔기`),btn('mini2 fone',tr`1개 +${p}`,go(1)),btn('mini2 fallsell',tr`모두 +${n0(p*n)}`,go(n)));body.append(r)}body.append(g)}};
  function draw(){ticks=[];const y=body.scrollTop,x=body.querySelector('.ftray')?.scrollLeft||0;body.replaceChildren();title.textContent=tab=='store'?tr('창고'):BUILD[tab].name;for(const b of tabs.children){const k=b.dataset.town;b.setAttribute('aria-pressed',k==tab);b.classList.toggle('dot',k!='store'&&!!A.lv(k)&&A.state(k).go>0)}
    const b=BUILD[tab],there=plan.items.some(o=>o.k==tab);if(b&&!there){const own=A.lv(tab),why=A.can(tab),lock=!own&&b.after&&!A.lv(b.after);note(tab+(own||1),lock?ABOUT[tab]+' '+tr`${josa(BUILD[b.after].name,tr('을'),tr('를'))} 먼저 지으면 지을 수 있어요.`:ABOUT[tab]+' '+tr('지은 뒤에는 옮길 수만 있고 팔 수 없어요.'),poor(btn('go fbuild',own?tr('다시 놓기'):tr`동전 ${n0(b.cost)}개로 짓기`,()=>why?say(why):build(tab)),own?0:lock?Infinity:b.cost))}else DRAW[tab]();
    body.scrollTop=y;const t=body.querySelector('.ftray');if(t)t.scrollLeft=x}
  function after(k){changed();if(k)hop(k);draw()}
  function show(k=tab){tab=k;const was=box.hidden;box.hidden=false;view(k,was);draw();body.scrollTop=0}
  // 건물을 누르면 고를 것이 없는 일(다 된 것 받기)은 바로 한다. 받은 것이 있으면 참
  function gather(k){const l=[];if(k=='ranch')for(const p in PENS){const n=A.collect(p);if(n)l.push([PENS[p].give,n])}if(k=='mill')A.lines.forEach((_,i)=>{const f=A.take(i);if(f)l.push([f,1])});if(!l.length)return false;const sum={};for(const[f,n]of l)sum[f]=(sum[f]||0)+n;changed();say(tr`${Object.entries(sum).map(([f,n])=>tr`${nameOf(f)} ${n}개`).join(', ')} 받았어요!`);return true}
  const close=()=>{if(box.hidden)return;box.hidden=true;shut()};box.querySelector('.ftclose').onclick=close;
  return{show,close,gather,draw,get open(){return!box.hidden},get tab(){return tab},tick(){if(box.hidden)return;let again=false;for(const f of ticks)if(f())again=true;if(again){changed();draw()}}}}

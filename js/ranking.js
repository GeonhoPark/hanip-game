// 전체 순위 화면. 게임과 난이도를 골라 모든 사람의 순위를 끝까지 내려 볼 수 있다. 기록은 rank.js에서 가져온다.
import {tr} from './lang.js';
import {MODES,modesOf,modeName,single} from './rules.js';
import {boardsOf} from './games.js';
import {CHARS,skin,artOf} from './skins.js';
const h=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
const modeOf=(store,id)=>{const m=store.get(id=='tofu'?'tofu-mode':'mode-'+id);return modesOf(id).includes(m)?m:modesOf(id)[0]};
export function createRanking({store,rank,games,faces=null}){
  return function open(id,mode=modeOf(store,id)){
    document.getElementById('ranking')?.remove();const from=document.activeElement,off=new AbortController();
    const el=h('div'),c=h('div','card'),h2=h('h2'),gs=h('div','rkgames'),ms=h('div','rkmodes'),ws=h('div','rkmodes'),ps=h('div','rkmodes rkland'),own=g=>boardsOf(g).includes(id),/* 방식과 맵이 있는 게임: 지금 보는 순위표의 [방식, 맵] */at=g=>{for(const w of g.ways)for(const m of g.maps)if(w[0]+m[0]==id)return[w,m]},me=h('p','rk'),box=h('div','rklist'),ol=h('ol'),face=h('img','rkface'),foot=h('p','rkfoot'),x=h('button','go',tr('닫기'));
    el.id='ranking';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',tr('전체 순위'));gs.setAttribute('role','group');gs.setAttribute('aria-label',tr('게임'));ms.setAttribute('role','group');ms.setAttribute('aria-label',tr('난이도'));box.tabIndex=0;box.setAttribute('role','region');box.setAttribute('aria-label',tr('순위 목록'));foot.setAttribute('role','status');x.type='button';
    let run=0,view=null,busy=false,place=0,prev=null,count=0;
    const close=()=>{run++;off.abort();el.remove();if(from?.isConnected)from.focus({preventScroll:true})};
    for(const g of games){const b=h('button'),i=h('img');b.type='button';i.src=g.face;i.alt='';b.style.setProperty('--c',g.colors[0]);b.setAttribute('aria-label',g.title);b.append(i);b.onclick=()=>{if(own(g))return;id=g.id;mode=modeOf(store,id);load()};gs.append(b)}
    for(const k in MODES){const b=h('button','',MODES[k].n);b.type='button';b.onclick=()=>{if(mode==k)return;mode=k;load()};ms.append(b)}
    const retry=t=>{const b=h('button','',tr('다시 불러오기'));b.type='button';b.onclick=()=>view&&!view.done?more():load();foot.replaceChildren(t,b)};
    // 닉네임은 다른 사람이 쓴 글자라서 textContent로만 넣는다. 점수가 같으면 같은 순위다
    function add(rows){for(const r of rows){count++;if(r.score!==prev){place=count;prev=r.score}const li=h('li',r.me?'me':'');const at=place,who=h('span');if(faces&&r.id){const b=h('button','rknick',r.nick);b.type='button';b.setAttribute('aria-label',tr`${r.nick} 님의 대표 캐릭터 보기`);b.onclick=()=>meet(r,at,b);who.append(b)}else who.textContent=r.nick;li.append(h('b','p'+place,place.toLocaleString()),who,h('i','',r.score.toLocaleString()));ol.append(li)}}
    // 그 사람의 대표 캐릭터를 입은 스킨 그대로 보여준다
    let leave=null;async function meet(r,at,b){leave?.();const w=h('div','rkwho'),k=h('div','rkcard'),stage=h('div','rkstage'),pic=h('img'),cv=h('canvas'),name=h('p','rkskin',tr('불러오는 중')),q=h('button','go',tr('좋아요'));w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');w.setAttribute('aria-label',tr`${r.nick} 님의 대표 캐릭터`);name.setAttribute('role','status');q.type='button';pic.alt='';pic.hidden=true;stage.append(pic);
      leave=()=>{leave=null;w.remove();c.inert=false;b.isConnected?b.focus({preventScroll:true}):x.focus({preventScroll:true})};q.onclick=leave;w.onclick=e=>e.target==w&&leave();k.append(stage,h('h3','',r.nick),name,h('p','rkspot',tr`${h2.textContent}${(g=>g.ways?at(g).map(x=>' '+x[1]).join(''):'')(games.find(own))} ${modeName(mode)} ${at.toLocaleString()}위, ${r.score.toLocaleString()}점`.replace(/ {2,}/g,' ')),q);w.append(k);c.inert=true;el.append(w);q.focus({preventScroll:true});
      let f;try{f=await faces.of(r.id)}catch(e){console.warn(e);if(w.isConnected)name.textContent=tr('대표 캐릭터를 불러오지 못했어요');return}if(!w.isConnected)return;
      name.textContent=f in CHARS?CHARS[f]:skin(f).name;pic.src=artOf(f);pic.hidden=false;try{const m=await import('./chars.js');if(!w.isConnected)return;stage.append(cv);const a=m.actor(cv,f,'happy');pic.remove();a.hop();cv.onclick=()=>a.poke()}catch(e){console.warn('rank face',e);cv.remove()}}
    async function more(){if(busy||!view||view.done)return;busy=true;const my=run,v=view;foot.textContent=tr('불러오는 중');
      try{const rows=await v.next();if(my!=run)return;add(rows);if(v.done&&!v.live)return retry(tr('온라인 순위에 연결하지 못해서 이 휴대폰의 기록만 보여요. '));foot.textContent=v.done?(count?tr`${count.toLocaleString()}명 모두 봤어요`:tr('아직 기록이 없어요. 첫 번째 주인공이 되어 보세요!')):''}
      catch(e){console.warn(e);if(my==run)retry(tr('순위를 더 불러오지 못했어요 '))}
      finally{if(my==run){busy=false;if(!view.done&&!foot.firstElementChild)near()}}}
    const near=()=>{if(box.scrollHeight-box.scrollTop-box.clientHeight<300)more()};
    async function load(){leave?.();const my=++run;view=null;busy=false;place=count=0;prev=null;ol.replaceChildren();box.scrollTop=0;const g=games.find(own);ws.hidden=ps.hidden=!g.ways;ms.hidden=single(g.id);const row=(box,l,on,to)=>box.replaceChildren(...l.map(x=>{const b=h('button','',x[1]);b.type='button';b.setAttribute('aria-pressed',x==on);b.onclick=()=>{if(x==on)return;id=to(x);load()};return b}));if(g.ways){const[w,m]=at(g);row(ws,g.ways,w,x=>x[0]+m[0]);row(ps,g.maps,m,x=>w[0]+x[0]);/* 좁은 화면에서는 옆으로 밀어 본다. 고른 맵이 가운데에 온다 */const b=ps.querySelector('[aria-pressed=true]');ps.scrollLeft=b.offsetLeft-ps.offsetLeft-(ps.clientWidth-b.offsetWidth)/2}
      h2.textContent=g.title;face.src=g.face;[...gs.children].forEach((b,i)=>{const on=own(games[i]);b.setAttribute('aria-pressed',on);if(on)gs.scrollLeft=b.offsetLeft-gs.offsetLeft-gs.clientWidth/2+26});[...ms.children].forEach((b,i)=>b.setAttribute('aria-pressed',Object.keys(MODES)[i]==mode));
      me.textContent=tr('순위 확인 중');foot.textContent='';
      try{const v=await rank.browse(id,mode);if(my!=run)return;view=v;
        me.textContent=v.mine?tr`내 순위 ${v.mine.rank.toLocaleString()}위`:v.guest?tr('로그인하면 내 순위도 나와요'):tr('내 기록은 아직 없어요');me.append(h('small','',tr`${v.total.toLocaleString()}명${v.mine?tr(' 중'):tr(' 참여')}${v.live?'':tr(', 이 휴대폰 기준')}`));await more()}
      catch(e){console.warn(e);if(my==run){me.textContent=tr('순위를 불러오지 못했어요');retry('')}}}
    face.alt='';box.append(ol,face,foot);ws.setAttribute('role','group');ws.setAttribute('aria-label',tr('경주 방식'));ps.setAttribute('role','group');ps.setAttribute('aria-label',tr('맵'));ps.style.marginTop=ms.style.marginTop='6px';const tabs=h('div','rktabs');tabs.append(ws,ps,ms);c.append(h2,gs,tabs,me,box,x);el.append(c);x.onclick=close;el.onclick=e=>e.target==el&&close();box.addEventListener('scroll',near,{passive:true});
    // 뒤에 있는 게임이 키를 받지 않게 막는다
    el.onkeydown=e=>{e.stopPropagation();if(e.key=='Escape')return leave?leave():close();if(e.key=='Tab'){const f=[...(el.querySelector('.rkwho')||el).querySelectorAll('button,[tabindex="0"]')],a=document.activeElement;if(e.shiftKey?a==f[0]:a==f.at(-1)){e.preventDefault();f.at(e.shiftKey?-1:0).focus()}}};
    addEventListener('hashchange',close,{signal:off.signal});document.body.append(el);x.focus({preventScroll:true});load();return close}}
// 게임 시작 화면의 버튼
export function rankButton(cls,text,label,onclick){const b=h('button',cls,text);b.type='button';b.setAttribute('aria-label',label);b.onclick=onclick;return b}

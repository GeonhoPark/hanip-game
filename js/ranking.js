// 전체 순위 화면. 게임과 난이도를 골라 모든 사람의 순위를 끝까지 내려 볼 수 있다. 기록은 rank.js에서 가져온다.
import {MODES} from './rules.js';
const h=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
const modeOf=(store,id)=>{const m=store.get(id=='tofu'?'tofu-mode':'mode-'+id);return MODES[m]?m:'easy'};
export function createRanking({store,rank,games}){
  return function open(id,mode=modeOf(store,id)){
    document.getElementById('ranking')?.remove();const from=document.activeElement,off=new AbortController();
    const el=h('div'),c=h('div','card'),h2=h('h2'),gs=h('div','rkgames'),ms=h('div','rkmodes'),me=h('p','rk'),box=h('div','rklist'),ol=h('ol'),face=h('img','rkface'),foot=h('p','rkfoot'),x=h('button','go','닫기');
    el.id='ranking';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','전체 순위');gs.setAttribute('role','group');gs.setAttribute('aria-label','게임');ms.setAttribute('role','group');ms.setAttribute('aria-label','난이도');box.tabIndex=0;box.setAttribute('role','region');box.setAttribute('aria-label','순위 목록');foot.setAttribute('role','status');x.type='button';
    let run=0,view=null,busy=false,place=0,prev=null,count=0;
    const close=()=>{run++;off.abort();el.remove();if(from?.isConnected)from.focus({preventScroll:true})};
    for(const g of games){const b=h('button'),i=h('img');b.type='button';i.src=g.face;i.alt='';b.style.setProperty('--c',g.colors[0]);b.setAttribute('aria-label',g.title);b.append(i);b.onclick=()=>{if(id==g.id)return;id=g.id;mode=modeOf(store,id);load()};gs.append(b)}
    for(const k in MODES){const b=h('button','',MODES[k].n);b.type='button';b.onclick=()=>{if(mode==k)return;mode=k;load()};ms.append(b)}
    const retry=t=>{const b=h('button','','다시 불러오기');b.type='button';b.onclick=()=>view&&!view.done?more():load();foot.replaceChildren(t,b)};
    // 닉네임은 다른 사람이 쓴 글자라서 textContent로만 넣는다. 점수가 같으면 같은 순위다
    function add(rows){for(const r of rows){count++;if(r.score!==prev){place=count;prev=r.score}const li=h('li',r.me?'me':'');li.append(h('b','p'+place,place.toLocaleString()),h('span','',r.nick),h('i','',r.score.toLocaleString()));ol.append(li)}}
    async function more(){if(busy||!view||view.done)return;busy=true;const my=run,v=view;foot.textContent='불러오는 중';
      try{const rows=await v.next();if(my!=run)return;add(rows);if(v.done&&!v.live)return retry('온라인 순위에 연결하지 못해서 이 휴대폰의 기록만 보여요. ');foot.textContent=v.done?(count?`${count.toLocaleString()}명 모두 봤어요`:'아직 기록이 없어요. 첫 번째 주인공이 되어 보세요!'):''}
      catch(e){console.warn(e);if(my==run)retry('순위를 더 불러오지 못했어요 ')}
      finally{if(my==run){busy=false;if(!view.done&&!foot.firstElementChild)near()}}}
    const near=()=>{if(box.scrollHeight-box.scrollTop-box.clientHeight<300)more()};
    async function load(){const my=++run;view=null;busy=false;place=count=0;prev=null;ol.replaceChildren();box.scrollTop=0;const g=games.find(g=>g.id==id);
      h2.textContent=g.title;face.src=g.face;[...gs.children].forEach((b,i)=>b.setAttribute('aria-pressed',games[i].id==id));[...ms.children].forEach((b,i)=>b.setAttribute('aria-pressed',Object.keys(MODES)[i]==mode));
      me.textContent='순위 확인 중';foot.textContent='';
      try{const v=await rank.browse(id,mode);if(my!=run)return;view=v;
        me.textContent=v.mine?`내 순위 ${v.mine.rank.toLocaleString()}위`:v.guest?'로그인하면 내 순위도 나와요':'내 기록은 아직 없어요';me.append(h('small','',`${v.total.toLocaleString()}명${v.mine?' 중':' 참여'}${v.live?'':', 이 휴대폰 기준'}`));await more()}
      catch(e){console.warn(e);if(my==run){me.textContent='순위를 불러오지 못했어요';retry('')}}}
    face.alt='';box.append(ol,face,foot);c.append(h2,gs,ms,me,box,x);el.append(c);x.onclick=close;el.onclick=e=>e.target==el&&close();box.addEventListener('scroll',near,{passive:true});
    // 뒤에 있는 게임이 키를 받지 않게 막는다
    el.onkeydown=e=>{e.stopPropagation();if(e.key=='Escape')return close();if(e.key=='Tab'){const f=[...el.querySelectorAll('button,[tabindex="0"]')],a=document.activeElement;if(e.shiftKey?a==f[0]:a==f.at(-1)){e.preventDefault();f.at(e.shiftKey?-1:0).focus()}}};
    addEventListener('hashchange',close,{signal:off.signal});document.body.append(el);x.focus({preventScroll:true});load();return close}}
// 게임 시작 화면의 버튼
export function rankButton(cls,text,label,onclick){const b=h('button',cls,text);b.type='button';b.setAttribute('aria-label',label);b.onclick=onclick;return b}

// 출석체크 화면. 하루에 한 번, 일곱 칸을 채우면 새 일곱 칸이 이어져서 끝이 없다. 규칙과 저장은 skins.js, 모양은 퀘스트(skins.css)와 같다
import {tr} from './lang.js';
import {STAMP,BLOCKED} from './notify.js';
import {STAMPS,BIG,payOf,SKINS,wayOf,artOf} from './skins.js';
const h=(tag,cls,...kids)=>{const e=document.createElement(tag);if(cls)e.className=cls;e.append(...kids.filter(k=>k!=null&&k!==false));return e},btn=(cls,f,...kids)=>{const b=h('button',cls,...kids);b.type='button';b.onclick=f;return b},img=(src,cls='')=>{const i=new Image();i.src=src;i.alt='';i.className=cls;i.decoding='async';return i};
const BACK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',num=n=>n.toLocaleString();
// earn: 스킨 얻기 화면을 연다
export function createAttend({skins,bell,earn,closed=()=>{}}){
  let el=null,from=null,off=null,say='';
  const close=()=>{if(!el)return;off.abort();el.remove();el=null;if(from?.isConnected)from.focus({preventScroll:true});closed()};
  const bar=(a,b)=>{const i=h('i','kbar');i.style.setProperty('--w',Math.min(100,a/b*100)+'%');return i};
  function draw(){const n=skins.stamps,can=skins.stampable,b=btn('cback',close),body=h('div','cbody');b.innerHTML=BACK;b.setAttribute('aria-label',tr('닫기'));
    // 다 채운 날에는 채운 칸을 그대로 보여주고, 다음 날부터 새 칸이 나온다
    const start=Math.floor((can?n:Math.max(0,n-1))/STAMPS)*STAMPS,days=h('div','kdays kweek');
    for(let i=1;i<=STAMPS;i++){const at=start+i,done=at<=n,now=can&&at==n+1;days.append(h('span',(done?'done':now?'now':'')+(i==STAMPS?' last':''),h('b','',tr`${i}일`),img(i==STAMPS?'art/i_gift.webp':'art/i_coin.webp'),done?tr('받음'):num(payOf(at))))}
    const go=btn('cgo',()=>{const r=skins.stamp();if(!r)return;say=tr`출석 완료! 동전 ${num(r.coin)}개를 받았어요`;draw();el.querySelector('.cback').focus({preventScroll:true});[...el.querySelectorAll('.kweek .done')].pop()?.classList.add('pop')},can?tr`출석하고 동전 ${num(payOf(n+1))}개 받기`:tr('내일 또 만나요'));go.disabled=!can;go.dataset.k='stamp';
    const note=h('p','qsay'+(say?' on':''),say||tr('하루에 한 번, 빠진 날이 있어도 이어서 채워요'));note.setAttribute('role','status');
    // 앱에서만: 오늘 출석을 마쳤고 알림을 켜지 않았으면 내일 알려줄지 묻는다
    const b2=bell?.(),remind=b2&&!can&&!b2.on(STAMP)&&btn('kremind',async()=>{remind.disabled=true;const ok=await b2.enable(STAMP);if(!el)return;say=ok?tr('저녁 7시에 알려드릴게요. 설정에서 끌 수 있어요.'):BLOCKED();draw();el.querySelector('.cback').focus({preventScroll:true})},tr('내일 출석도 알려주기'));
    const big=Math.floor((can?n:Math.max(0,n-1))/BIG)*BIG,k=n-big,prize=SKINS.find(x=>wayOf(x)=='stamp'),p=prize&&skins.progress(prize);
    body.append(note,h('section','ccard',h('h3','khead',tr('이번 출석'),h('small','',tr`지금까지 ${num(n)}번`)),days,go,remind),
      h('section','ccard qbonus',h('i','qpic',img('art/i_gift.webp')),h('span','',h('b','',tr`${num(big+BIG)}번째 출석 선물`),h('small','qpay',img('art/i_coin.webp','kcoin'),num(payOf(big+BIG))),bar(k,BIG)),h('em','',`${k} / ${BIG}`)));
    if(prize&&!skins.has(prize.id)){const face=h('i','qpic',img(artOf(prize.id)));body.append(h('section','ccard kquest',face,h('span','',h('b','',tr`출석체크 ${p[1]}번 하기`),h('small','',prize.name),bar(...p)),btn(skins.ready(prize)?'kget':'qgo',()=>{close();earn()},skins.ready(prize)?tr('받으러 가기'):tr('도전 보기'))))}
    el.replaceChildren(h('header','chead',b,h('h2','',tr('출석체크'))),body)}
  function open(){if(el)close();from=document.activeElement;off=new AbortController();say='';el=h('div','kattend');el.id='center';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',tr('출석체크'));
    el.onkeydown=e=>{e.stopPropagation();if(e.key=='Escape')return close();if(e.key=='Tab'){const f=[...el.querySelectorAll('button:not(:disabled)')],a=document.activeElement;if(e.shiftKey?a==f[0]:a==f.at(-1)){e.preventDefault();f.at(e.shiftKey?-1:0).focus()}}};
    addEventListener('hashchange',close,{signal:off.signal});document.body.append(el);draw();el.querySelector('.cback').focus({preventScroll:true})}
  return{open,close}}

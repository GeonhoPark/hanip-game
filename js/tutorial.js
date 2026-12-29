// 처음 한 번만 나오는 조작 연습. steps: {text, hand:'drag'|'side'|'tap'|'hold', begin(), done(dt)}
// done은 성공하면 true, 다시 해야 하면 'retry'를 돌려준다. brief: 손을 대지 않는 단계의 안내를 몇 초 뒤에 치울지
// 안내 카드는 화면에 손을 대는 순간 사라져서 직접 해볼 자리를 가리지 않는다. 성공하면 다음 안내가 나온다. 왼쪽 위의 작은 단추로 다시 볼 수 있다
import {tr} from './lang.js';
export const firstTime=(store,id)=>store.get('tut-'+id)!='1';
export function tutorial(root,store,id,steps,onEnd){
  const el=document.createElement('div');el.id='tut';
  el.innerHTML=`<div id="tcard"><p id="ttext" role="status"></p><div id="tfoot"><span id="dots">${steps.map(()=>'<i></i>').join('')}</span><button id="tskip">${tr('건너뛰기')}</button></div></div><button id="tmore" type="button"><i aria-hidden="true">?</i>${tr('설명 보기')}</button><div id="hand"></div>`;
  root.append(el);root.classList.add('tutoring');
  const q=s=>el.querySelector(s);let i=-1,wait=0,over=false,since=0,age=0;const off=new AbortController(),on=(n,f)=>root.addEventListener(n,f,{capture:true,passive:true,signal:off.signal});
  const show=v=>{el.classList.toggle('doing',!v);if(v){since=performance.now();age=0}},mine=e=>e.target.closest?.('#tut button,#btns,#pausebox');
  on('pointerdown',e=>{if(!wait&&!mine(e))show(false)});
  // 앞 단계에서 누르고 있던 손을 계속 움직일 때는 새 안내를 읽을 시간을 준 다음 치운다
  on('pointermove',e=>{if(!wait&&(e.pointerType!='mouse'||e.buttons)&&performance.now()-since>1600&&!mine(e))show(false)});
  addEventListener('keydown',e=>{if(!wait&&/^(Arrow|Key[WASD]|Space|Shift)/.test(e.code)&&!e.repeat&&!mine(e))show(false)},{capture:true,signal:off.signal});
  const begin=()=>{const s=steps[i];q('#ttext').textContent=s.text;q('#hand').className=s.hand||'';[...q('#dots').children].forEach((d,k)=>d.className=k<i?'ok':k==i?'on':'');s.begin?.();show(true)};
  const close=()=>{over=true;off.abort();el.remove();root.classList.remove('tutoring')};
  const end=()=>{if(over)return;close();store.set('tut-'+id,'1');onEnd()};
  q('#tskip').onclick=end;q('#tmore').onclick=()=>{show(true);q('#tmore').blur()};
  i=0;begin();
  return{close,get i(){return i},step(dt){
    if(over)return;
    if(wait>0){wait-=dt;if(wait<=0){if(++i>=steps.length)end();else begin()}return}
    age+=dt;if(steps[i].brief&&age>steps[i].brief)show(false);
    const r=steps[i].done(dt);
    if(r===true){wait=1.1;show(true);q('#hand').className='';q('#ttext').textContent=i==steps.length-1?tr('준비 끝! 이제 진짜 시작해요'):tr('좋아요!');[...q('#dots').children][i].className='ok'}
    else if(r=='retry'){steps[i].begin?.();show(true);q('#ttext').textContent=tr`괜찮아요, 다시! ${steps[i].text}`}
  }};
}

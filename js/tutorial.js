// 처음 한 번만 나오는 조작 연습. steps: {text, hand:'drag'|'side'|'tap'|'hold', begin(), done(dt)}
// done은 성공하면 true, 다시 해야 하면 'retry'를 돌려준다.
import {tr} from './lang.js';
export const firstTime=(store,id)=>store.get('tut-'+id)!='1';
export function tutorial(root,store,id,steps,onEnd){
  const el=document.createElement('div');el.id='tut';
  el.innerHTML=`<div id="tcard"><p id="ttext" role="status"></p><div id="tfoot"><span id="dots">${steps.map(()=>'<i></i>').join('')}</span><button id="tskip">${tr('건너뛰기')}</button></div></div><div id="hand"></div>`;
  root.append(el);root.classList.add('tutoring');
  const q=s=>el.querySelector(s);let i=-1,wait=0,over=false;
  const begin=()=>{const s=steps[i];q('#ttext').textContent=s.text;q('#hand').className=s.hand||'';[...q('#dots').children].forEach((d,k)=>d.className=k<i?'ok':k==i?'on':'');s.begin?.()};
  const close=()=>{over=true;el.remove();root.classList.remove('tutoring')};
  const end=()=>{if(over)return;close();store.set('tut-'+id,'1');onEnd()};
  q('#tskip').onclick=end;
  i=0;begin();
  return{close,get i(){return i},step(dt){
    if(over)return;
    if(wait>0){wait-=dt;if(wait<=0){if(++i>=steps.length)end();else begin()}return}
    const r=steps[i].done(dt);
    if(r===true){wait=1.1;q('#hand').className='';q('#ttext').textContent=i==steps.length-1?tr('준비 끝! 이제 진짜 시작해요'):tr('좋아요!');[...q('#dots').children][i].className='ok'}
    else if(r=='retry'){steps[i].begin?.();q('#ttext').textContent=tr`괜찮아요, 다시! ${steps[i].text}`}
  }};
}

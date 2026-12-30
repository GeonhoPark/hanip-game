// 한입 비행대의 시작 화면: 공통 화면에 스테이지 단추를 더하고, 누르면 스무 스테이지 가운데 하나를 고른다. 아직 도달하지 못한 스테이지는 잠겨 있다
import {tr} from '../../js/lang.js';
import {STAGES,NAME,opened,chosen} from './stages.js';
const LOCK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="currentColor" stroke-width="3"/><rect x="4" y="10.500" width="16" height="11" rx="3" fill="currentColor"/></svg>';
// changed(i): 고른 스테이지(0부터)가 바뀌었다
export function createLobby({root,store,changed}){
  const card=root.querySelector('#start .card'),pick=document.createElement('button'),box=document.createElement('div');let sel=chosen(store),look=sel;const pic=n=>`games/bung/s${n}.webp`;
  pick.type='button';pick.id='bstage';pick.className='kmapb';pick.dataset.view='maps';card.querySelector('#play').before(pick);box.className='bstages';box.hidden=true;card.append(box);
  const draw=()=>{const s=STAGES[sel-1];pick.innerHTML=`<img src="${pic(sel)}" alt=""><span><small>${tr`${sel}스테이지`}</small><b>${s.name}</b></span><em>${tr('바꾸기')}</em>`};
  function list(){const o=opened(store),s=STAGES[look-1],shut=look>o;
    box.innerHTML=`<div class="bshow${shut?' shut':''}"><img src="${pic(look)}" alt="">${shut?LOCK:''}<div><small>${tr`${look}스테이지`}</small><b>${s.name}</b><span>${shut?tr`${look-1}스테이지 대장을 물리치면 열려요`:tr`대장: ${NAME[s.boss]}`}</span></div></div><div class="bgrid" role="group" aria-label="${tr('스테이지')}">${STAGES.map((q,i)=>`<button type="button" data-n="${i+1}" aria-pressed="${i+1==look}"${i<o?'':' class="shut"'} aria-label="${tr`${i+1}스테이지`}${i<o?'':', '+tr('잠김')}"><img src="${pic(i+1)}" alt="">${i<o?'':LOCK}<b>${i+1}</b></button>`).join('')}</div><div class="bdone"><button type="button" class="kdone" data-ok${shut?' disabled':''}>${shut?tr('아직 잠겨 있어요'):tr('이 스테이지로 하기')}</button></div>`}
  function show(v){look=sel;box.hidden=!v;card.classList.toggle('picking',v);if(v){list();box.querySelector('[aria-pressed=true]').focus({preventScroll:true})}else draw()}
  pick.onclick=()=>show(true);
  box.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.n){look=+b.dataset.n;list();box.querySelector(`[data-n="${look}"]`).focus({preventScroll:true});return}if(b.dataset.ok!=null&&look<=opened(store)){set(look);show(false);pick.focus({preventScroll:true})}};
  function set(n){if(n==sel)return;sel=n;store.set('bung-stage',n);changed(n-1);draw()}
  draw();
  return{get at(){return sel-1},get open(){return opened(store)},
    // n스테이지에 처음 도달했으면 열고, 다음에는 거기서 시작하게 골라 둔다. 새로 열렸으면 true
    reach(n){if(n<=opened(store))return false;dispatchEvent(new CustomEvent('flight',{detail:n}));sel=n;store.set('bung-stage',n);draw();return true},
    home(){if(!box.hidden)show(false);else draw()},back(){if(box.hidden)return false;show(false);return true}}}

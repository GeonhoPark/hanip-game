// 결과 화면의 응원단: 영수증 위 캐릭터, 왕관, 색종이
import {calm} from './prefs.js';
import {dressed,artOf} from './skins.js';
export function cheer(root,id,{first,last,party}){
  // 한 판이 끝났다고 알린다. app.js가 듣고 한입타운 동전을 준다
  dispatchEvent(new CustomEvent('played',{detail:id}));const who=dressed(id);
  const card=root.querySelector('#over .card');root.querySelector('#buddy')?.remove();const b=document.createElement('div');b.id='buddy';b.setAttribute('aria-hidden','true');
  const c=document.createElement('canvas');c.style.backgroundImage=`url(${artOf(who)})`;b.append(c);if(first)b.insertAdjacentHTML('beforeend','<svg viewBox="0 0 92 62"><path d="M6 56L2 14 26 32 46 4 66 32 90 14 86 56z"/></svg>');card.append(b);
  import('./chars.js').then(m=>{if(c.isConnected)m.actor(c,who,last?'sad':first||party?'happy':'idle').hop()}).catch(e=>console.warn(e));
  if(party&&!calm.matches){const p=document.createElement('div');p.className='confetti';for(let i=0;i<34;i++){const s=document.createElement('i');s.style.cssText=`left:${Math.random()*100}%;background:${['#ff5a45','#ffcf33','#4a7dff','#79c39f','#fff'][i%5]};animation-delay:${Math.random()*.9}s;animation-duration:${1.8+Math.random()*1.4}s;--x:${Math.random()*120-60}px;--r:${Math.random()*900-450}deg`;p.append(s)}root.querySelector('#over').prepend(p);setTimeout(()=>p.remove(),4500)}
}

// 새 스킨을 얻는 순간: 선물 상자가 두구두구 흔들리며 빛을 빨아들이고, 펑 터지면서 캐릭터가 빙글 돌며 튀어나온다. 뒤로는 별밤에 불꽃놀이가 터진다(js/night.js). 화면을 누르면 바로 열린다.
// "움직임 줄이기"를 켰으면 흔들림 없이 바로 보여준다. 모양은 skins.css의 .kshow
import {artOf} from './skins.js';
import {calm} from './prefs.js';
import {night} from './night.js';
const el=(t,c)=>{const e=document.createElement(t);e.className=c;return e},DRUM=2100,muted=()=>{try{return localStorage.getItem('tofu-mute')=='1'}catch{return true}};
// 북소리는 점점 빨라지고 커진다. 터질 때는 밝은 소리가 올라간다
function sound(){if(muted())return null;try{const A=new(window.AudioContext||window.webkitAudioContext)(),out=A.createGain(),n=A.createBuffer(1,A.sampleRate*.12,A.sampleRate),d=n.getChannelData(0);out.gain.value=.45;out.connect(A.destination);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length)**3;
    const hit=(t,v)=>{const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain(),o=A.createOscillator(),q=A.createGain();s.buffer=n;f.type='bandpass';f.frequency.value=900;g.gain.value=v*.5;s.connect(f).connect(g).connect(drum);s.start(t);o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(62,t+.09);q.gain.setValueAtTime(v,t);q.gain.exponentialRampToValueAtTime(.001,t+.12);o.connect(q).connect(drum);o.start(t);o.stop(t+.13)},drum=A.createGain();drum.connect(out);
    for(let t=0,gap=.17;t<DRUM/1000-.05;t+=gap,gap=Math.max(.052,gap*.93))hit(A.currentTime+.03+t,.2+.5*t/(DRUM/1000));
    return{pop(){const t=A.currentTime;drum.gain.setTargetAtTime(0,t,.01);[523,659,784,1047,1319].forEach((f,i)=>{const o=A.createOscillator(),g=A.createGain(),s=t+i*.07;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.0001,s);g.gain.exponentialRampToValueAtTime(.32,s+.015);g.gain.exponentialRampToValueAtTime(.001,s+(i==4?1.1:.4));o.connect(g).connect(out);o.start(s);o.stop(s+1.2)})},end(){A.close().catch(()=>{})}}}catch{return null}}
// box: 창 전체, card: 그 안의 카드. 카드 맨 앞에 무대를 넣고, 나머지 글과 단추는 상자가 열린 뒤에 보인다
export function reveal(box,card,id,{live=true}={}){
  const stage=el('div','kact'),gift=el('img','kgift'),hero=el('div','khero'),still=el('img',''),flash=el('i','kflash');gift.src='art/i_gift.webp';still.src=artOf(id);gift.alt=still.alt='';stage.setAttribute('aria-hidden','true');hero.append(still);stage.append(hero,gift);
  // 제목은 한 글자씩 튀어나온다. 읽어 주는 기능에는 한 문장으로 들린다
  const h=card.querySelector('h2');if(h&&!calm.matches){const t=h.textContent;h.setAttribute('aria-label',t);h.replaceChildren(...t.split(' ').flatMap((w,i)=>{const b=el('span','kword');b.append(...[...w].map(c=>{const e=el('i','');e.textContent=c;return e}));return i?[' ',b]:[b]}));h.querySelectorAll('i').forEach((e,i)=>e.style.setProperty('--i',i))}
  card.prepend(stage);box.classList.add('kshow');const sky=night(box,stage,DRUM/1000,calm.matches);box.append(flash);let star=null,cv=null,timer=0,opened=false;const snd=sound();
  // 살아 움직이는 3D. 못 쓰면 그림이 남는다
  if(live){cv=el('canvas','');still.after(cv);import('./chars.js').then(m=>{if(!cv.isConnected)return;star=m.actor(cv,id,'happy');still.remove();cv.onclick=()=>star.poke()}).catch(e=>{console.warn('reveal',e);cv.remove()})}
  const open=()=>{if(opened)return;opened=true;clearTimeout(timer);box.classList.remove('drum');box.classList.add('pop');snd?.pop();sky?.pop();setTimeout(()=>star?.hop(.8),1500);setTimeout(()=>snd?.end(),2200)};
  if(calm.matches)open();else{box.classList.add('drum');timer=setTimeout(open,DRUM)}
  return{open,get opened(){return opened},stop(){clearTimeout(timer);sky?.stop();if(!opened)snd?.end()}}}

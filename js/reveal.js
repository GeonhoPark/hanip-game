// 새 스킨을 얻는 순간: 선물 상자가 두구두구 흔들리며 빛이 새어 나오고, 펑 터지면서 캐릭터가 나온다. 화면을 누르면 바로 열린다.
// "움직임 줄이기"를 켰으면 흔들림 없이 바로 보여준다. 모양은 skins.css의 .kshow
import {artOf} from './skins.js';
import {calm} from './prefs.js';
const el=(t,c)=>{const e=document.createElement(t);e.className=c;return e},DRUM=2100,muted=()=>{try{return localStorage.getItem('tofu-mute')=='1'}catch{return true}};
// 북소리는 점점 빨라지고 커진다. 터질 때는 밝은 소리가 올라간다
function sound(){if(muted())return null;try{const A=new(window.AudioContext||window.webkitAudioContext)(),out=A.createGain(),n=A.createBuffer(1,A.sampleRate*.12,A.sampleRate),d=n.getChannelData(0);out.gain.value=.45;out.connect(A.destination);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length)**3;
    const hit=(t,v)=>{const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain(),o=A.createOscillator(),q=A.createGain();s.buffer=n;f.type='bandpass';f.frequency.value=900;g.gain.value=v*.5;s.connect(f).connect(g).connect(drum);s.start(t);o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(62,t+.09);q.gain.setValueAtTime(v,t);q.gain.exponentialRampToValueAtTime(.001,t+.12);o.connect(q).connect(drum);o.start(t);o.stop(t+.13)},drum=A.createGain();drum.connect(out);
    for(let t=0,gap=.17;t<DRUM/1000-.05;t+=gap,gap=Math.max(.052,gap*.93))hit(A.currentTime+.03+t,.2+.5*t/(DRUM/1000));
    return{pop(){const t=A.currentTime;drum.gain.setTargetAtTime(0,t,.01);[523,659,784,1047,1319].forEach((f,i)=>{const o=A.createOscillator(),g=A.createGain(),s=t+i*.07;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.0001,s);g.gain.exponentialRampToValueAtTime(.32,s+.015);g.gain.exponentialRampToValueAtTime(.001,s+(i==4?1.1:.4));o.connect(g).connect(out);o.start(s);o.stop(s+1.2)})},end(){A.close().catch(()=>{})}}}catch{return null}}
// box: 창 전체, card: 그 안의 카드. 카드 맨 앞에 무대를 넣고, 나머지 글과 단추는 상자가 열린 뒤에 보인다
export function reveal(box,card,id,{live=true}={}){
  const stage=el('div','kact'),rays=el('i','krays'),glow=el('i','kglow'),gift=el('img','kgift'),still=el('img','khero'),flash=el('i','kflash');gift.src='art/i_gift.webp';still.src=artOf(id);gift.alt=still.alt='';stage.setAttribute('aria-hidden','true');stage.append(rays,glow,still,gift);
  for(let i=0;i<26;i++){const c=el('i','kbit'),a=i*2.4,r=90+i*37%110;c.style.cssText=`--x:${(Math.cos(a)*r).toFixed(0)}px;--y:${(Math.sin(a)*r-40).toFixed(0)}px;--r:${i*83%720-360}deg;--c:${['#ffd23f','#ff8fb8','#8fd0ff','#b7e58a','#fff'][i%5]};--d:${i%4*40}ms`;stage.append(c)}
  card.prepend(stage);box.classList.add('kshow');box.append(flash);let star=null,cv=null,timer=0,opened=false;const snd=sound();
  // 살아 움직이는 3D. 못 쓰면 그림이 남는다
  if(live){cv=el('canvas','khero');still.after(cv);import('./chars.js').then(m=>{if(!cv.isConnected)return;star=m.actor(cv,id,'happy');still.remove();if(opened)star.hop(1.2);cv.onclick=()=>star.poke()}).catch(e=>{console.warn('reveal',e);cv.remove()})}
  const open=()=>{if(opened)return;opened=true;clearTimeout(timer);box.classList.remove('drum');box.classList.add('pop');snd?.pop();setTimeout(()=>star?.hop(1.2),260);setTimeout(()=>snd?.end(),2200)};
  if(calm.matches)open();else{box.classList.add('drum');timer=setTimeout(open,DRUM)}
  return{open,get opened(){return opened},stop(){clearTimeout(timer);if(!opened)snd?.end()}}}

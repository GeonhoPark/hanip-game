// 혼자 하는 게임의 멈춤 화면: 지금 점수를 알려 주고, 계속할 때 3, 2, 1을 센다. kit.js와 두부 게임이 함께 쓴다
import {tr} from './lang.js';
const TICK=650;
// go: 다 세면 부른다. tick: 셀 때마다 내는 소리
export function createBreak(root,go,tick){const box=root.querySelector('#pausebox'),note=document.createElement('p'),el=document.createElement('div'),b=document.createElement('b');let t=0;
  note.id='sofar';box.querySelector('h2').after(note);el.id='ready';el.hidden=true;el.setAttribute('role','status');el.append(b);root.append(el);
  const stop=()=>{clearTimeout(t);t=0;el.hidden=true};
  return{get on(){return!el.hidden},stop,
    // score가 없으면(조작 연습) 점수를 적지 않는다
    note(score,best){note.hidden=score==null;if(score!=null)note.textContent=score>best?tr`지금 ${score.toLocaleString()}점, 최고 기록이에요! 그만해도 저장돼요.`:tr`지금 ${score.toLocaleString()}점이에요.`},
    count(){if(!el.hidden)return;box.hidden=true;root.querySelector('#hud').hidden=false;el.hidden=false;let n=3;(function next(){if(!n){stop();go();return}b.textContent=n;b.style.animation='none';void b.offsetWidth;b.style.animation='';tick?.(n);n--;t=setTimeout(next,TICK)})()}}}

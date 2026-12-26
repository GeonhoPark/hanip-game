// 설정 창. 홈 위의 톱니바퀴와 내 정보 창에서 연다. 고르면 바로 저장된다.
import {applyCalm,calm} from './prefs.js';
const h=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
const ROWS=()=>[['look','화질',[['','자동'],['rich','선명하게'],['basic','배터리 아끼기']],{'':'휴대폰에 맞춰 저절로 조절해요.',rich:'늘 가장 선명해요. 배터리를 더 쓰고, 느려질 수 있어요.',basic:'화질을 낮추고 가볍게 그려요.'}],
  ['tofu-mute','소리',[['','켜기'],['1','끄기']]],
  ['set-sky','하늘',[['','실제 시간'],['day','항상 낮'],['night','항상 밤']],{'':'홈과 농장의 하늘이 지금 시간처럼 바뀌어요.',day:'홈과 농장이 늘 낮이에요.',night:'홈과 농장이 늘 밤이에요.'}],
  ...calm.os?[]:[['set-calm','화면 움직임',[['','보통'],['1','줄이기']],{'':'',1:'화면이 흔들리거나 통통 튀는 효과를 줄여요.'}]]];
export function openSettings({sheet,store,changed}){
  sheet('설정',c=>{c.classList.add('setbox');c.append(h('h2','','설정'));
    for(const[key,name,opts,notes]of ROWS()){const box=h('div','setrow'),seg=h('div','seg'),note=h('small'),now=()=>{const v=store.get(key)||'';return opts.some(o=>o[0]==v)?v:''};
      box.setAttribute('role','group');box.setAttribute('aria-label',name);note.setAttribute('role','status');
      const draw=()=>{for(const b of seg.children)b.setAttribute('aria-pressed',b.dataset.v==now());note.textContent=notes?.[now()]||''};
      for(const[v,t]of opts){const b=h('button','',t);b.type='button';b.dataset.v=v;b.onclick=()=>{store.set(key,v);applyCalm();draw();changed?.(key)};seg.append(b)}
      box.append(h('b','',name),seg,note);c.append(box);draw()}
    const p=h('p','lnote'),link=(t,u)=>{const a=h('a','',t);a.href=u;a.target='_blank';a.rel='noopener';return a};p.append(link('개인정보 안내','privacy.html'),link('문의하기','privacy.html#contact'));c.append(h('p','setnote','이 휴대폰에만 적용돼요.'),p)})}

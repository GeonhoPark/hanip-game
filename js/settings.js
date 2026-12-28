// 설정 창. 홈 위의 톱니바퀴와 내 정보 창에서 연다. 고르면 바로 저장된다.
import {applyCalm,calm} from './prefs.js';
import {app} from './update.js';
const h=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
const SEEN=['set-seen','접속 상태',[['','친구에게 보이기'],['1','숨기기']],{'':'친구에게 초록 동그라미와 마지막 접속 시간이 보여요. 친구가 아니면 볼 수 없어요.',1:'친구에게 보이지 않아요. 나도 친구의 접속 상태를 볼 수 없어요.'}];
const ROWS=()=>[['look','화질',[['','자동'],['rich','선명하게'],['basic','배터리 아끼기']],{'':'휴대폰에 맞춰 저절로 조절해요.',rich:'늘 가장 선명해요. 배터리를 더 쓰고, 느려질 수 있어요.',basic:'화질을 낮추고 가볍게 그려요.'}],
  ['tofu-mute','소리',[['','켜기'],['1','끄기']],{'':'',1:'효과음과 배경 음악이 모두 꺼져요.'}],
  ['set-music','배경 음악',[['','켜기'],['1','끄기']]],
  ['set-sky','하늘',[['','실제 시간'],['day','항상 낮'],['night','항상 밤']],{'':'홈과 한입타운의 하늘이 지금 시간처럼 바뀌어요.',day:'홈과 한입타운이 늘 낮이에요.',night:'홈과 한입타운이 늘 밤이에요.'}],
  ...calm.os?[]:[['set-calm','화면 움직임',[['','보통'],['1','줄이기']],{'':'',1:'화면이 흔들리거나 통통 튀는 효과를 줄여요.'}]]];
export function openSettings({sheet,store,changed,help,seen}){
  sheet('설정',(c,close)=>{c.classList.add('setbox');c.append(h('h2','','설정'));
    if(help){const b=h('button','sethelp'),i=new Image(),t=h('span','','고객센터');b.type='button';i.src='art/i_mail.webp';i.alt='';t.append(h('small','','도움말, 문의, 공지사항'));b.append(i,t);if(help.count)b.append(h('span','cnum','답변 '+help.count));b.onclick=()=>{close();help.open()};c.append(b)}
    for(const[key,name,opts,notes]of[...seen?[SEEN]:[],...ROWS()]){const box=h('div','setrow'),seg=h('div','seg'),note=h('small'),now=()=>{const v=store.get(key)||'';return opts.some(o=>o[0]==v)?v:''};
      box.setAttribute('role','group');box.setAttribute('aria-label',name);note.setAttribute('role','status');
      const draw=()=>{for(const b of seg.children)b.setAttribute('aria-pressed',b.dataset.v==now());note.textContent=notes?.[now()]||''};
      for(const[v,t]of opts){const b=h('button','',t);b.type='button';b.dataset.v=v;b.onclick=()=>{store.set(key,v);applyCalm();draw();changed?.(key)};seg.append(b)}
      box.append(h('b','',name),seg,note);c.append(box);draw()}
    if(!app.on){const box=h('div','setrow'),note=h('small'),ios=/iPhone|iPad/.test(navigator.userAgent)||navigator.platform=='MacIntel'&&navigator.maxTouchPoints>1,inside=/KAKAOTALK|NAVER|Instagram/i.test(navigator.userAgent);box.append(h('b','','앱처럼 쓰기'));
      if(app.can){const b=h('button','setadd','홈 화면에 추가');b.type='button';b.onclick=async()=>{b.disabled=true;note.textContent=await app.add().catch(()=>false)?'홈 화면에 추가했어요!':'다음에 다시 할 수 있어요.'};box.append(b)}
      note.textContent=inside?'사파리나 크롬에서 열면 홈 화면에 추가할 수 있어요.':ios?'사파리의 공유 단추를 누르고 "홈 화면에 추가"를 고르세요. 추가한 앱은 기록이 따로 저장되니, 로그인하면 한입타운이 이어져요.':app.can?'아이콘을 눌러 바로 열 수 있어요.':'브라우저 메뉴에서 "홈 화면에 추가"나 "앱 설치"를 고르세요.';box.append(note);c.append(box)}
    const p=h('p','lnote'),link=(t,u)=>{const a=h('a','',t);a.href=u;a.target='_blank';a.rel='noopener';return a};p.append(link('개인정보 안내','privacy.html'),link('이용약관','terms.html'));c.append(h('p','setnote','이 휴대폰에만 적용돼요.'),p)})}

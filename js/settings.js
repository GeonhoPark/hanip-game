// 설정 창. 홈 위의 톱니바퀴와 내 정보 창에서 연다. 고르면 바로 저장된다.
import {PRIVACY,TERMS} from './login.js';
import {tr,korean} from './lang.js';
import {applyCalm,calm} from './prefs.js';
import {THEMES,applyTheme} from './themes.js';
import {canBuzz,buzz} from './buzz.js';
import {app} from './update.js';
import {CROP,STAMP,CALL,PAL,HELP,BLOCKED} from './notify.js';
const h=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
const SEEN=['set-seen',tr('접속 상태'),[['',tr('친구에게 보이기')],['1',tr('숨기기')]],{'':tr('친구에게 초록 동그라미와 마지막 접속 시간이 보여요. 친구가 아니면 볼 수 없어요.'),1:tr('친구에게 보이지 않아요. 나도 친구의 접속 상태를 볼 수 없어요.')}];
const LANG=['set-lang',tr('언어')+' / Language',[['',tr('자동')],['ko',korean('한국어')],['ja','日本語']],{'':tr('휴대폰의 언어를 따라가요.')}];
const ROWS=()=>[['set-theme',tr('테마'),THEMES.map(t=>[t.id,t.name]),Object.fromEntries(THEMES.map(t=>[t.id,tr('메뉴와 창의 색이 바뀌어요.')]))],LANG,['look',tr('화질'),[['',tr('자동')],['rich',tr('선명하게')],['basic',tr('배터리 아끼기')]],{'':tr('휴대폰에 맞춰 저절로 조절해요.'),rich:tr('늘 가장 선명해요. 배터리를 더 쓰고, 느려질 수 있어요.'),basic:tr('화질을 낮추고 가볍게 그려요.')}],
  ['tofu-mute',tr('소리'),[['',tr('켜기')],['1',tr('끄기')]],{'':'',1:tr('효과음과 배경 음악이 모두 꺼져요.')}],
  ['set-music',tr('배경 음악'),[['',tr('켜기')],['1',tr('끄기')]]],
  ...canBuzz()?[['set-buzz',tr('진동'),[['',tr('켜기')],['1',tr('끄기')]],{'':tr('다치거나 잘했을 때 짧게 울려요.')}]]:[],
  ['set-sky',tr('하늘'),[['',tr('실제 시간')],['day',tr('항상 낮')],['night',tr('항상 밤')]],{'':tr('홈과 한입타운의 하늘이 지금 시간처럼 바뀌어요.'),day:tr('홈과 한입타운이 늘 낮이에요.'),night:tr('홈과 한입타운이 늘 밤이에요.')}],
  ...calm.os?[]:[['set-calm',tr('화면 움직임'),[['',tr('보통')],['1',tr('줄이기')]],{'':'',1:tr('화면이 흔들리거나 통통 튀는 효과를 줄여요.')}]]];
// 앱에서만 나온다. 켤 때 휴대폰의 허락을 받는다
const BELL=()=>[[CROP,tr('작물 알림'),[['1',tr('켜기')],['',tr('끄기')]],{1:tr('작물이 다 자라면 한 번 알려줘요. 밤 9시부터 아침 8시까지는 울리지 않아요.')}],[STAMP,tr('출석 알림'),[['1',tr('켜기')],['',tr('끄기')]],{1:tr('출석을 안 한 날 저녁 7시에 알려줘요. 앱을 오래 쉬면 더 울리지 않아요.')}]];
// 서버가 보내는 알림이라 로그인해야 온다
const FAR=()=>{const s=[['1',tr('켜기')],['',tr('끄기')]];return[[CALL,tr('친구 초대 알림'),s,{1:tr('친구가 방으로 부르면 알려줘요. 누르면 바로 그 방으로 가요.')}],[PAL,tr('친구 신청 알림'),s,{1:tr('누가 친구 신청을 보내면 알려줘요.')}],[HELP,tr('문의 답변 알림'),s,{1:tr('고객센터에 보낸 문의에 답변이 오면 알려줘요.')}]]},NOTE=k=>k.startsWith('note-');
export function openSettings({sheet,store,changed,help,seen,tour,bell,far}){
  sheet(tr('설정'),(c,close)=>{c.classList.add('setbox');c.append(h('h2','',tr('설정')));
    if(help){const b=h('button','sethelp'),i=new Image(),t=h('span','',tr('고객센터'));b.type='button';i.src='art/i_mail.webp';i.alt='';t.append(h('small','',tr('도움말, 문의, 공지사항')));b.append(i,t);if(help.count)b.append(h('span','cnum',tr`답변 ${help.count}`));b.onclick=()=>{close();help.open()};c.append(b)}
    for(const[key,name,opts,notes]of[...seen?[SEEN]:[],...ROWS(),...bell?BELL():[],...bell&&far?FAR():[]]){const box=h('div','setrow'),seg=h('div','seg'),note=h('small'),now=()=>{const v=store.get(key)||'';return opts.some(o=>o[0]==v)?v:opts.some(o=>!o[0])?'':opts[0][0]/* 테마는 빈 값이 없고 맨 앞이 기본이다 */};
      box.setAttribute('role','group');box.setAttribute('aria-label',name);note.setAttribute('role','status');
      const draw=()=>{for(const b of seg.children)b.setAttribute('aria-pressed',b.dataset.v==now());note.textContent=notes?.[now()]||''};
      for(const[v,t]of opts){const b=h('button','',t);b.type='button';b.dataset.v=v;/* 테마는 제 색으로 칠한 작은 견본을 함께 보여준다 */if(key=='set-theme'){const s=h('i','swatch');s.dataset.theme=v;s.append(h('i'),h('i'));b.prepend(s)}b.onclick=async()=>{if(v==now())return;if(bell&&v&&NOTE(key)){if(await bell.enable(key)){draw();changed?.(key)}else note.textContent=BLOCKED();return}store.set(key,v);if(key=='set-lang'){/* 글은 처음 열 때 정해지므로 화면을 새로 연다 */location.reload();return}applyCalm();if(key=='set-theme')applyTheme(v);if(key=='set-buzz')buzz('item');draw();changed?.(key)};seg.append(b)}
      box.append(h('b','',name),seg,note);c.append(box);draw();if(bell&&NOTE(key)&&now())bell.allowed().then(ok=>{if(!ok)note.textContent=BLOCKED()})}
    if(tour){const box=h('div','setrow'),b=h('button','setadd',tr('처음 안내 다시 보기'));b.type='button';b.id='retour';b.onclick=()=>{close();tour()};box.append(h('b','',tr('게임 방법')),b,h('small','',tr('두부가 메뉴를 하나씩 알려줘요.')));c.append(box)}
    if(!app.on){const box=h('div','setrow'),note=h('small'),ios=/iPhone|iPad/.test(navigator.userAgent)||navigator.platform=='MacIntel'&&navigator.maxTouchPoints>1,inside=/KAKAOTALK|NAVER|Instagram/i.test(navigator.userAgent);box.append(h('b','',tr('앱처럼 쓰기')));
      if(app.can){const b=h('button','setadd',tr('홈 화면에 추가'));b.type='button';b.onclick=async()=>{b.disabled=true;note.textContent=await app.add().catch(()=>false)?tr('홈 화면에 추가했어요!'):tr('다음에 다시 할 수 있어요.')};box.append(b)}
      note.textContent=inside?tr('사파리나 크롬에서 열면 홈 화면에 추가할 수 있어요.'):ios?tr('사파리의 공유 단추를 누르고 "홈 화면에 추가"를 고르세요. 추가한 앱은 기록이 따로 저장되니, 로그인하면 한입타운이 이어져요.'):app.can?tr('아이콘을 눌러 바로 열 수 있어요.'):tr('브라우저 메뉴에서 "홈 화면에 추가"나 "앱 설치"를 고르세요.');box.append(note);c.append(box)}
    const p=h('p','lnote'),link=(t,u)=>{const a=h('a','',t);a.href=u;a.target='_blank';a.rel='noopener';return a};p.append(link(tr('개인정보 안내'),PRIVACY),link(tr('이용약관'),TERMS));c.append(h('p','setnote',tr('이 휴대폰에만 적용돼요.')),p)})}

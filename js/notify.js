// 휴대폰 알림(앱에서만). 서버 없이, 앱을 내릴 때 휴대폰에 시각을 맡겨 두고 다시 열면 거둔다. 그래서 앱을 보고 있을 때는 울리지 않는다.
// 처음에는 모두 꺼져 있고, 사용자가 켠 것만 울린다. 한 번 울린 뒤로 앱을 열지 않으면 더 울리지 않는다
import {tr} from './lang.js';
import {native,call,listen} from './native.js';
export const CROP='note-crop',STAMP='note-stamp',ASKED='note-asked';
// 서버가 보내는 알림(js/push.js). 허락은 여기서 함께 받는다
export const CALL='note-call',PAL='note-pal',HELP='note-help',FAR=[CALL,PAL,HELP];
const MIN=6e4,HOUR=36e5,DAY=24*HOUR,SEOUL=9*HOUR,midnight=t=>Math.floor((t+SEOUL)/DAY)*DAY-SEOUL;
// 밤 9시부터 아침 8시까지는 울리지 않고 아침 8시로 미룬다. 서울 시각이고, 일본도 같다
export const awake=t=>{const d=midnight(t),h=(t-d)/HOUR;return h>=21?d+DAY+8*HOUR:h<8?d+8*HOUR:t};
// 무엇을 언제 알릴지. left: 자라는 밭마다 남은 시간(ms), can: 오늘 출석을 아직 안 했는지. 화면과 상관없어서 tests/notify.mjs가 그대로 시험한다
export function timetable({now,left=[],can=false,crop=false,stamp=false}){const l=[];
  // 밭마다 울리지 않고 모두 다 자랐을 때 한 번만. 곧 다 자라는 것은 알리지 않는다
  const last=Math.max(0,...left);if(crop&&last>=10*MIN)l.push({id:1,at:awake(now+last),go:'farm',title:tr('작물이 다 자랐어요!'),body:left.length>1?tr`밭 ${left.length}곳이 기다려요. 거두러 오세요`:tr('한입타운에 거두러 오세요')});
  if(stamp){const at=midnight(now)+19*HOUR;l.push({id:2,at:can&&now<at-HOUR?at:at+DAY,go:'stamp',title:tr('오늘 출석, 잊지 않았나요?'),body:tr('출석하면 한입타운 동전을 받아요')})}
  return l}
const N='LocalNotifications',quiet=e=>console.warn('notify',e?.message||e);
// read: 지금의 {now,left,can}. go: 알림을 눌러서 열었을 때 갈 곳
export function createNotify({store,read,go}){if(!native)return null;
  const on=k=>store.get(k)=='1',both={notifications:[{id:1},{id:2}]},run=(m,o)=>call(N,m,o).catch(quiet);
  const channels=()=>{run('createChannel',{id:'farm',name:tr('작물'),importance:3});run('createChannel',{id:'stamp',name:tr('출석체크'),importance:3})};
  // 앱이 내려가면 기다렸다가 할 틈이 없으므로 답을 기다리지 않고 차례로 맡긴다
  function arm(){run('cancel',both);if(!on(CROP)&&!on(STAMP))return;const r=read(),skew=Date.now()-r.now,l=timetable({...r,crop:on(CROP),stamp:on(STAMP)});
    if(l.length)run('schedule',{notifications:l.map(({id,at,go,title,body})=>({id,title,body,channelId:go,autoCancel:true,extra:{go},isExactNotification:false,schedule:{at:new Date(at+skew).toISOString(),allowWhileIdle:true}}))})}
  const clear=()=>{run('cancel',both);run('removeAllDeliveredNotifications')};
  document.addEventListener('visibilitychange',()=>{try{document.hidden?arm():clear()}catch(e){quiet(e)}});
  if(on(CROP)||on(STAMP))channels();clear();
  listen(N,'localNotificationActionPerformed',e=>go(e?.notification?.extra?.go));
  return{on,
    // 휴대폰이 알림을 허락했는지
    allowed:()=>call(N,'checkPermissions').then(r=>r?.display=='granted',()=>false),
    // 켠다. 휴대폰의 허락 창에서 거절하면 false이고 꺼진 채로 둔다
    async enable(k){let ok=false;try{ok=(await call(N,'requestPermissions'))?.display=='granted'}catch(e){quiet(e)}if(ok){channels();store.set(k,'1');if(k==CROP||k==STAMP)store.set(ASKED,'1')}return ok}}}
export const BLOCKED=()=>tr('휴대폰에서 알림이 막혀 있어요. 휴대폰 설정 → 앱 → 한입 게임 → 알림을 켜 주세요.');

// 이 기기의 설정. 계정과 상관없이 휴대폰마다 따로 저장한다. 화면은 settings.js에 있다.
//  look      ''=자동, 'rich'=선명하게(느려도 낮추지 않는다), 'basic'=배터리 아끼기
//  tofu-mute '1'=소리 끔 (게임 안의 소리 단추와 같은 값)
//  set-music '1'=배경 음악만 끔 (js/music.js)
//  set-buzz  '1'=진동 끔 (js/buzz.js)
//  set-sky   ''=서울 시각, 'day'=늘 낮, 'night'=늘 밤
//  set-theme ''=어두운 유리, 그 밖은 js/themes.js의 이름
//  set-calm  '1'=화면 움직임 줄이기. 휴대폰 설정에서 줄였으면 늘 줄인다
const get=k=>{try{return localStorage.getItem(k)||''}catch{return''}},os=matchMedia('(prefers-reduced-motion:reduce)');
export const calm={get matches(){return os.matches||get('set-calm')=='1'},get os(){return os.matches}};
export const skyHour=h=>({day:11,night:22})[get('set-sky')]??h;
// 미니게임의 화면 촘촘함
export const gameSharp=()=>({rich:3,basic:1.4})[get('look')]??2;
export const applyCalm=()=>document.documentElement.classList.toggle('calm',calm.matches);

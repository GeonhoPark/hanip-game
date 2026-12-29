// 게임 소리를 내는 장치. 휴대폰은 손으로 누른 바로 그때 연 것만 소리를 내준다.
// 팝업의 PLAY로 바로 시작하는 게임은 다 불러온 뒤에야 소리를 쓰므로, 누를 때 warm으로 열어 두고 게임이 open으로 이어받는다
let held=null;const make=()=>new(window.AudioContext||window.webkitAudioContext)();
export function warm(){try{held??=make();held.resume?.().catch(()=>{})}catch{held=null}}
export function open(){const c=held;held=null;return c||make()}

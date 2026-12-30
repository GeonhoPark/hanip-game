// 안드로이드 앱(app 폴더)에서 열렸을 때만 쓰는 연결. 웹에서는 native가 false이고 아무 일도 하지 않는다.
// 앱은 같은 게임 파일을 담고 있다가 공식 주소인 것처럼 연다. 그래서 저장소, 카카오 로그인, 초대 링크가 웹과 똑같이 돈다
const C=globalThis.Capacitor;
export const native=!!C?.isNativePlatform?.();
export const call=(plugin,method,o={})=>C.nativePromise(plugin,method,o),listen=(plugin,event,f)=>C.addListener(plugin,event,f);
// 플레이스토어에서 받은 앱의 버전
export const appVersion=()=>call('App','getInfo').then(i=>i?.version||'');
// 구글 로그인은 앱 안의 웹 화면에서 막혀 있어서 휴대폰의 계정 고르기 창을 쓴다. 그만두면 null
let ready=null;
export async function googleToken(clientId){
  try{await(ready??=call('GoogleSignIn','initialize',{clientId}).catch(e=>{ready=null;throw e}));return(await call('GoogleSignIn','signIn')).idToken||null}
  catch(e){if(e?.code=='SIGN_IN_CANCELED')return null;throw e}}
if(native){
  // 앱 안의 웹 화면에는 공유 창이 없어서 휴대폰의 공유 창으로 잇는다
  navigator.share=async({title,text,url})=>{try{await call('Share','share',{title,text,url,dialogTitle:title})}catch(e){throw/cancel/i.test(e?.message)?new DOMException('cancel','AbortError'):e}};
  // 휴대폰의 뒤로 가기: 열린 창 닫기, 그다음 홈으로, 홈에서는 앱 내리기
  C.addListener('App','backButton',()=>{const d=[...document.querySelectorAll('[role=dialog]')].filter(x=>x.offsetParent||x.getClientRects().length).at(-1);
    if(d)d.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));else if(location.hash.length>1)location.hash='';else call('App','minimizeApp')})}

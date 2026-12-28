// 화면 글의 언어. 코드에는 한국어로 쓰고 tr로 감싼다. 다른 언어는 js/lang/<언어>.js에서 한국어를 찾아 바꾼다.
//  tr('닫기')            그대로 찾는다
//  tr`${n}님의 방`       값이 들어가는 자리는 {0}, {1}로 찾는다. 번역에서는 순서를 바꿔도 된다
// 번역이 없으면 한국어가 그대로 나온다. 빠진 글은 tests/lang.js가 찾는다. 사람이 쓴 글(닉네임, 채팅)은 번역하지 않는다.
// 언어는 js/tongue.js가 가장 먼저 정해서 <html lang>에 적어 둔다. 바꾸면 화면을 새로 연다
export const lang=globalThis.document?.documentElement?.lang=='ja'?'ja':'ko',ja=lang=='ja',locale=ja?'ja-JP':'ko-KR';
let words=null;const keys=new WeakMap();
const keyOf=s=>{let k=keys.get(s);if(k==null)keys.set(s,k=s.reduce((a,x,i)=>a+'{'+(i-1)+'}'+x));return k};
export function tr(s,...v){
  if(typeof s=='string')return words?.[s]??s;
  const t=words?.[keyOf(s)];if(t!=null)return t.replace(/\{(\d+)\}/g,(m,i)=>v[i]);
  let r=s[0];for(let i=0;i<v.length;i++)r+=v[i]+s[i+1];return r}
// 한국어 그대로 두는 글: 관리자가 읽는 신고와 오류, 한국어라는 이름
export const korean=(s,...v)=>typeof s=='string'?s:s.reduce((a,x,i)=>a+v[i-1]+x);
// 나중에 tr로 보여줄 글. 다른 휴대폰에는 한국어로 보내고, 받은 휴대폰이 자기 언어로 바꾼다
export const later=s=>s;
// 그림에 글을 쓸 때의 글꼴
export const SIGN=ja?'"Dela Gothic One","Black Han Sans"':'"Black Han Sans"';
// 게임 코드를 부르기 전에 번역을 먼저 받는다(js/boot.js). index.html에 적힌 글도 바꾼다
export async function load(){if(!ja)return;words=(await import('./lang/ja.js')).default;
  const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);while(w.nextNode()){const n=w.currentNode,k=n.data.trim();if(k&&words[k])n.data=n.data.replace(k,()=>words[k])}
  for(const e of document.querySelectorAll('[aria-label],[placeholder],[alt]'))for(const a of['aria-label','placeholder','alt']){const k=e.getAttribute(a);if(k&&words[k])e.setAttribute(a,words[k])}
  document.title=tr('한입 게임')}

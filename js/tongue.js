// 화면을 그리기 전에 언어를 정한다. index.html의 맨 위에서 모듈이 아닌 스크립트로 부른다. 글을 바꾸는 일은 js/lang.js가 한다
// 설정에서 고른 언어(set-lang)가 먼저이고, 자동이면 휴대폰의 언어를 따라간다
// 테마(js/themes.js)도 그리기 전에 입힌다. 모르는 이름이면 themes.css의 기본 색이 나온다
{let t='';try{t=localStorage.getItem('set-theme')||''}catch{}document.documentElement.dataset.theme=/^[a-z]+$/.test(t)?t:'cream'}
{let s='';try{s=localStorage.getItem('set-lang')||''}catch{}
const want=s||(/^ja\b/i.test(navigator.language||'')?'ja':'ko');
if(want=='ja'){const d=document,set=(q,k,v)=>d.querySelector(q)?.setAttribute(k,v);d.documentElement.lang='ja';d.title='ひとくちゲーム';
  // 일본어 글꼴. 닉네임에 한글이 있을 수 있어서 한국어 글꼴도 함께 받는다(쓰는 글자만 내려받는다)
  set('link[media=print]','href','https://fonts.googleapis.com/css2?family=Black+Han+Sans&family=Dela+Gothic+One&family=Noto+Sans+JP:wght@700..900&family=Noto+Sans+KR:wght@700..900&display=swap');
  set('link[rel=manifest]','href','manifest_ja.webmanifest');set('meta[name=apple-mobile-web-app-title]','content','ひとくちゲーム')}}

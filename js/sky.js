// 화면을 그리기 전에 바로 돌아야 하는 것. index.html이 모듈이 아닌 스크립트로 부른다. 페이지 안에 직접 적은 스크립트는 보안 때문에 막혀 있다(README의 "보안")
// 아이폰은 처음 그린 하늘색을 위쪽 시계 줄에 계속 쓴다. 그래서 그리기 전에 시각에 맞춘다 (js/scene.js의 skyName과 같은 시각)
{let s='';try{s=localStorage.getItem('set-sky')||''}catch{}const h=(Date.now()+324e5)/36e5%24;document.getElementById('hub').dataset.sky=s||(h<5.6||h>=19.2?'night':h<7.5?'dawn':h<17?'day':'eve');
// 글꼴은 화면을 막지 않게 뒤에서 받고, 다 받으면 켠다
const l=document.querySelector('link[media=print]');if(l){const on=()=>{l.media='all'};l.sheet?on():l.addEventListener('load',on)}}

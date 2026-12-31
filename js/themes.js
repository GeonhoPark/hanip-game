// 메뉴와 창의 테마 목록. 색은 themes.css의 같은 이름 묶음에 있고, 모양은 ui.css 하나를 함께 쓴다.
// 테마를 더하려면 themes.css에 묶음을, 여기에 한 줄을 넣는다. 맨 위가 기본이다. 고른 것은 이 휴대폰의 set-theme에 있다(기본은 빈 값)
// 처음 그리기 전에 입히는 일은 js/tongue.js가 한다. 목록에서 뺀 테마가 저장돼 있으면 기본으로 보인다
import {tr} from './lang.js';
export const THEMES=[
  {id:'glass',name:tr('어두운 유리')},
  {id:'cream',name:tr('꿀 카라멜')},
];
export const themeOf=v=>(THEMES.find(t=>t.id==v)||THEMES[0]).id;
export const applyTheme=v=>{document.documentElement.dataset.theme=themeOf(v)};

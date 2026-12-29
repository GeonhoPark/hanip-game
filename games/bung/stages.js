// 한입 비행대의 스테이지 열 개. 스테이지마다 풍경(land.js), 나오는 무리(war.js), 대장(foes.js)이 다르다. 앞 스테이지의 대장을 물리쳐야 다음이 열린다
import {tr} from '../../js/lang.js';
// waves: 대장이 나오기 전까지의 무리 수, sets: 나오는 무리
export const STAGES=[
  {name:tr('들판 마을'),boss:'toaster',waves:7,sets:['row','vee','snake','whisk']},
  {name:tr('야자수 바다'),boss:'cooker',waves:8,sets:['row','snake','fork','whisk']},
  {name:tr('밤의 도시락 마을'),boss:'mixer',waves:8,sets:['vee','snake','fork','spoon','whisk']},
  {name:tr('단풍 언덕'),boss:'pan',waves:8,sets:['row','spoon','fork','whisk','mill']},
  {name:tr('노을 바다'),boss:'coffee',waves:9,sets:['snake','vee','timer','whisk','mill']},
  {name:tr('눈 내린 마을'),boss:'freezer',waves:9,sets:['row','spoon','timer','whisk','mill']},
  {name:tr('네온 야시장'),boss:'micro',waves:9,sets:['vee','spoon','fork','timer','mill']},
  {name:tr('설탕 사막'),boss:'waffle',waves:10,sets:['snake','row','fork','timer','mill','whisk']},
  {name:tr('용암 주방'),boss:'oven',waves:10,sets:['spoon','vee','fork','timer','mill','whisk']},
  {name:tr('별나라 부엌'),boss:'pot',waves:10,sets:['row','snake','spoon','fork','timer','mill','whisk']}];
export const LAST=STAGES.length;
export const NAME={toaster:tr('토스터 대장'),cooker:tr('압력솥 장군'),mixer:tr('믹서 마왕'),pan:tr('프라이팬 형님'),coffee:tr('커피 머신 남작'),freezer:tr('냉동고 여왕'),micro:tr('전자레인지 박사'),waffle:tr('와플 기계 기사'),oven:tr('오븐 백작'),pot:tr('가마솥 대왕')};
// 어디까지 열렸는지(1부터). 스킨 기록의 세는 것(flight)에 함께 적어서, 로그인했으면 휴대폰을 바꿔도 남는다. 적는 것은 app.js가 한다
export const opened=store=>{let n=1;try{n=JSON.parse(store.get('skins'))?.n?.flight}catch{}return Number.isInteger(n)?Math.max(1,Math.min(LAST,n)):1};
export const chosen=store=>{const n=parseInt(store.get('bung-stage')),o=opened(store);return n>=1&&n<=o?n:o};

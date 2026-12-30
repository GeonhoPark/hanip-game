// 한입 비행대의 스테이지 스무 개. 스테이지마다 풍경(land.js), 나오는 무리(war.js), 대장(foes.js)이 다르다. 앞 스테이지의 대장을 물리쳐야 다음이 열린다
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
  {name:tr('별나라 부엌'),boss:'pot',waves:10,sets:['row','snake','spoon','fork','timer','mill','whisk']},
  // 11스테이지부터: 옆에서 날아오는 꼬치와, 깨지면 노른자가 튀는 달걀이 새로 나온다
  {name:tr('벚꽃 언덕'),boss:'steamer',waves:10,sets:['row','vee','skewer','egg','whisk','fork']},
  {name:tr('산호 바다'),boss:'juicer',waves:10,sets:['snake','skewer','spoon','egg','mill','timer']},
  {name:tr('달빛 찻집 거리'),boss:'teapot',waves:10,sets:['vee','egg','fork','spoon','whisk','skewer']},
  {name:tr('초콜릿 골짜기'),boss:'fondue',waves:11,sets:['row','egg','skewer','timer','mill','spoon']},
  {name:tr('빙하 바다'),boss:'shaver',waves:11,sets:['snake','fork','skewer','egg','whisk','timer']},
  {name:tr('사탕 공장'),boss:'popcorn',waves:11,sets:['vee','timer','egg','spoon','skewer','mill']},
  {name:tr('버섯 숲'),boss:'grinder',waves:11,sets:['row','egg','fork','mill','skewer','whisk']},
  {name:tr('번개 바다'),boss:'hood',waves:12,sets:['snake','skewer','fork','egg','timer','mill']},
  {name:tr('황금 유적'),boss:'scale',waves:12,sets:['row','vee','egg','skewer','spoon','mill','timer']},
  {name:tr('은하 대식당'),boss:'robot',waves:12,sets:['row','snake','egg','skewer','fork','timer','mill','whisk']}];
// 적이 얼마나 세고 빠른지(0~1). 10스테이지에서 가장 어려운 단계가 되고, 그 뒤로는 맷집과 새 공격으로 어려워진다(war.js)
export const steep=i=>Math.min(1,i/9);
export const LAST=STAGES.length;
export const NAME={toaster:tr('토스터 대장'),cooker:tr('압력솥 장군'),mixer:tr('믹서 마왕'),pan:tr('프라이팬 형님'),coffee:tr('커피 머신 남작'),freezer:tr('냉동고 여왕'),micro:tr('전자레인지 박사'),waffle:tr('와플 기계 기사'),oven:tr('오븐 백작'),pot:tr('가마솥 대왕'),steamer:tr('찜기 도사'),juicer:tr('착즙기 선장'),teapot:tr('찻주전자 마님'),fondue:tr('퐁듀 분수 공작'),shaver:tr('빙수기 장군'),popcorn:tr('팝콘 기계 단장'),grinder:tr('맷돌 장사'),hood:tr('환풍기 돌풍왕'),scale:tr('저울 판관'),robot:tr('주방 로봇 황제')};
// 어디까지 열렸는지(1부터). 스킨 기록의 세는 것(flight)에 함께 적어서, 로그인했으면 휴대폰을 바꿔도 남는다. 적는 것은 app.js가 한다
export const opened=store=>{let n=1;try{n=JSON.parse(store.get('skins'))?.n?.flight}catch{}return Number.isInteger(n)?Math.max(1,Math.min(LAST,n)):1};
export const chosen=store=>{const n=parseInt(store.get('bung-stage')),o=opened(store);return n>=1&&n<=o?n:o};

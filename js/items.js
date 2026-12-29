// 게임마다 있는 아이템과 이벤트의 설명. 시작 화면, 일시정지, 대기실, 게임 중 안내가 모두 이 목록을 쓴다.
// made: 저절로 나오지 않고 직접 만드는 아이템. 만드는 방법을 적는다
// kind: power 필살 아이템, event 깜짝 이벤트, bonus 보너스, prank 방해 아이템. multi:true면 친구와 함께 할 때만 나온다.
// 언제 얼마나 나오는지는 rules.js, 실제로 벌어지는 일은 각 게임의 items:{id:{spawn,start,end}}에 있다.
import {tr} from './lang.js';
import {numbers} from './rules.js';
const svg=s=>`<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 48 48" aria-hidden="true">${s}</svg>`,K='stroke="#5b2a10" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
export const KINDS={power:tr('필살 아이템'),event:tr('깜짝 이벤트'),bonus:tr('보너스'),prank:tr('방해 아이템')};
export const ITEMS={
  tofu:[
    {id:'ice',kind:'power',name:tr('얼음'),shout:tr('꽁꽁 언두부!'),text:tr('10초 동안 언두부가 돼서 칼을 한 번 튕겨내요. 깡!'),
      icon:svg(`<path d="M8 17L24 8l16 9v15l-16 9-16-9z" fill="#8fdcff" ${K}/><path d="M8 17l16 9 16-9M24 26v15" fill="none" ${K}/><path d="M14 25v5M33 13l-6-3" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`)},
    {id:'bean',kind:'bonus',name:tr('콩'),text:tr('도마 위에 나온 콩을 먹으면 50점을 더 받아요.'),
      icon:svg(`<ellipse cx="24" cy="25" rx="17" ry="13" fill="#f2c53d" ${K} transform="rotate(-18 24 25)"/><path d="M19 28q5 3 10-2" fill="none" stroke="#7a4a12" stroke-width="3.5" stroke-linecap="round"/><path d="M14 21q4-6 10-6" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`)},
    {id:'dark',kind:'event',name:tr('셰프 필살기'),shout:tr('셰프 필살기!'),text:tr('불이 꺼지고 셰프가 도마를 연달아 내리쳐요. 빨간 선 사이로 피하세요!'),
      icon:svg(`<rect x="4" y="7" width="40" height="34" rx="12" fill="#3a1f4d" ${K}/><path d="M11 18l10 5M37 18l-10 5" stroke="#ff3b1f" stroke-width="4" stroke-linecap="round"/><circle cx="17" cy="27" r="3.5" fill="#ffdc3a"/><circle cx="31" cy="27" r="3.5" fill="#ffdc3a"/>`)},
    {id:'chili',kind:'prank',multi:true,name:tr('고추'),text:tr('먹으면 셰프가 화나서 앞서가는 친구를 노려요.'),
      icon:svg(`<path d="M33 13q6 14-6 22-9 6-20 5 13-5 15-14 1-9 11-13z" fill="#f0402a" ${K}/><path d="M33 14q0-6 6-8" fill="none" stroke="#3f9b3f" stroke-width="5" stroke-linecap="round"/>`)}],
  egg:[
    {id:'butter',kind:'power',name:tr('버터'),shout:tr('버터 미끄럼!'),text:tr('빠르게 미끄러지며 양념통과 밀대를 볼링핀처럼 날려요. 옆으로 떨어지지도 않아요.'),
      icon:svg(`<path d="M6 22l12-9h24v15l-12 9H6z" fill="#ffe45c" ${K}/><path d="M6 22h24v15M30 22l12-9" fill="none" ${K}/><path d="M12 28h9" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`)},
    {id:'stomp',kind:'event',name:tr('프라이팬 점프'),shout:tr('프라이팬 점프!'),text:tr('프라이팬이 날아올라 쿵쿵 내리찍어요. 빨간 동그라미 밖으로 피하세요!'),
      icon:svg(`<path d="M8 25q0 9 11 9t11-9z" fill="#3b4046" ${K}/><path d="M30 26l13-7" stroke="#d93a26" stroke-width="6" stroke-linecap="round"/><path d="M10 41h18M13 16V7M19 13V5M25 16V7" stroke="#ff5a45" stroke-width="3.5" stroke-linecap="round"/>`)},
    {id:'grease',kind:'prank',multi:true,name:tr('식용유'),text:tr('먹으면 앞서가는 친구의 바닥이 미끌미끌해져요.'),
      icon:svg(`<path d="M19 5h10v7q7 4 7 11v17q0 3-3 3H15q-3 0-3-3V23q0-7 7-11z" fill="#ffd75e" ${K}/><path d="M12 25h24v10H12z" fill="#fff" ${K}/><path d="M24 26.5q4 4 0 6-4-2 0-6z" fill="#f2a51f"/>`)}],
  kimbap:[
    {id:'oil',kind:'power',name:tr('참기름'),shout:tr('참기름 질주!'),text:tr('먹으면 잠깐 번쩍이며 질주해요. 장애물을 다 부수고, 부술수록 점수가 커져요!'),
      icon:svg(`<path d="M20 11h8v7q8 4 8 12v10q0 4-4 4H16q-4 0-4-4V30q0-8 8-12z" fill="#a4540f" ${K}/><rect x="18.5" y="3.5" width="11" height="8" rx="2.5" fill="#ffcf33" ${K}/><path d="M12 28h24v9H12z" fill="#fff0c9" stroke="#5b2a10" stroke-width="2.5"/><path d="M24 29.5q4 4 0 6-4-2 0-6z" fill="#f2a51f"/>`)},
    {id:'rain',kind:'event',name:tr('재료 비'),shout:tr('재료 비!'),text:tr('재료가 우수수 쏟아져요. 마지막엔 큰 칼이 막으니 빈 쪽으로 피하세요!'),
      icon:svg(`<path d="M12 21q-7 0-7-6t8-6q3-6 11-6t10 6q9 0 9 6t-8 6z" fill="#dff1ff" ${K}/><rect x="9" y="27" width="8" height="8" rx="2" fill="#ff8a2b" ${K}/><rect x="21" y="33" width="8" height="8" rx="2" fill="#ffdc3a" ${K}/><rect x="33" y="27" width="8" height="8" rx="2" fill="#3f9b3f" ${K}/>`)},
    {id:'trap',kind:'prank',multi:true,name:tr('와사비 폭탄'),text:tr('먹으면 앞서가는 친구의 길에 와사비를 세 개 떨어뜨려요.'),
      icon:svg(`<path d="M6 40q-1-13 10-15 1-9 8-9t8 9q11 2 10 15z" fill="#8cc63f" ${K}/><path d="M24 16q-1-7 5-9" fill="none" ${K}/><path d="M31 7l5-3M32 10l6 1" stroke="#ff5a45" stroke-width="3" stroke-linecap="round"/><path d="M14 33q2-4 6-4" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`)}],
  pancake:[
    {id:'syrup',kind:'power',name:tr('시럽'),shout:tr('끈적 시럽!'),text:tr('시럽 팬케이크를 쌓으면 다음 세 장은 어긋나도 착 붙어서 안 잘려요.'),
      icon:svg(`<path d="M14 16h17v24q0 3-3 3H17q-3 0-3-3z" fill="#a34a0c" ${K}/><path d="M17 16V8h11v8M31 21q9-1 9 7t-9 7" fill="none" ${K}/><path d="M17 8h11v7H17z" fill="#ffcf33" ${K}/><path d="M19 23v11" stroke="#f0a35a" stroke-width="3" stroke-linecap="round"/>`)},
    {id:'choco',kind:'bonus',name:tr('초코칩'),text:tr('초코칩 팬케이크를 쌓으면 50점을 더 받아요.'),
      icon:svg(`<ellipse cx="24" cy="27" rx="19" ry="12" fill="#ffdf9c" ${K}/><path d="M12 25l4-5 4 5zM22 32l4-5 4 5zM28 22l4-5 4 5z" fill="#5a2f1a" stroke="#5a2f1a" stroke-width="2" stroke-linejoin="round"/>`)},
    {id:'berry',kind:'bonus',name:tr('딸기'),text:tr('딸기 팬케이크를 쌓으면 작아진 탑이 다시 커져요.'),
      icon:svg(`<path d="M24 43Q8 33 8 21q0-8 8-8h16q8 0 8 8 0 12-16 22z" fill="#ff4d5e" ${K}/><path d="M14 13l10-7 10 7-10 5z" fill="#4f9438" ${K}/><path d="M17 24v2M24 27v2M31 24v2M21 34v1M28 34v1" stroke="#ffe08e" stroke-width="3" stroke-linecap="round"/>`)},
    {id:'wind',kind:'event',name:tr('바람'),shout:tr('바람이 분다!'),text:tr('바람이 불면 팬케이크가 빨라졌다 느려졌다 해요. 잘 보고 누르세요!'),
      icon:svg(`<path d="M5 18h23q7 0 7-6t-6-6-6 5M5 27h33q6 0 6 6t-6 6-6-5M5 36h17" fill="none" stroke="#5b2a10" stroke-width="7" stroke-linecap="round"/><path d="M5 18h23q7 0 7-6t-6-6-6 5M5 27h33q6 0 6 6t-6 6-6-5M5 36h17" fill="none" stroke="#a8ddff" stroke-width="3" stroke-linecap="round"/>`)},
    {id:'powder',kind:'prank',multi:true,name:tr('베이킹파우더'),text:tr('이 팬케이크를 쌓으면 앞서가는 친구의 팬케이크가 훨씬 빨라져요.'),
      icon:svg(`<rect x="11" y="10" width="26" height="33" rx="4" fill="#7a8cf0" ${K}/><rect x="9" y="5" width="30" height="8" rx="3" fill="#fff" ${K}/><path d="M26 18l-8 11h6l-2 9 9-12h-6z" fill="#ffdc3a" stroke="#5b2a10" stroke-width="2.5" stroke-linejoin="round"/>`)}],
  tteok:[
    {id:'cheese',kind:'power',name:tr('치즈'),shout:tr('치즈 이불!'),text:tr('물 위에서 치즈를 잡으면 국물이 치즈로 덮여요. 젓가락도 국자도 못 들어와요!'),
      icon:svg(`<path d="M5 27L33 9q10 3 10 14v16H5z" fill="#ffd23a" ${K}/><path d="M5 27h38" fill="none" ${K}/><circle cx="15" cy="34" r="3" fill="#e79a14"/><circle cx="29" cy="33" r="4" fill="#e79a14"/><circle cx="32" cy="18" r="3" fill="#e79a14"/>`)},
    {id:'boil',kind:'event',name:tr('불 세기 최대'),shout:tr('불 세기 최대!'),text:tr('국물이 펄펄 끓어서 숨이 빨리 닳아요. 대신 점수가 두 배예요!'),
      icon:svg(`<path d="M24 4q3 9 9 14t6 13q0 13-15 13T9 31q0-7 6-12 1 5 4 6 0-12 5-21z" fill="#ff5a1f" ${K}/><path d="M24 26q7 6 6 11-1 5-6 5t-6-5q0-5 6-11z" fill="#ffd23a"/>`)},
    {id:'pepper',kind:'prank',multi:true,name:tr('후추'),text:tr('물 위에서 잡으면 앞서가는 친구가 숨을 오래 못 참아요. 에취!'),
      icon:svg(`<path d="M15 17h18l3 23q0 3-3 3H15q-3 0-3-3z" fill="#fff" ${K}/><path d="M15 17q0-12 9-12t9 12z" fill="#8a8f96" ${K}/><path d="M21 11h.1M27 11h.1" stroke="#2b1512" stroke-width="3.5" stroke-linecap="round"/><path d="M19 27h.1M28 25h.1M24 32h.1M30 34h.1M18 36h.1" stroke="#2b1512" stroke-width="4" stroke-linecap="round"/>`)}],
  mandu:[
    {id:'king',kind:'power',name:tr('왕만두'),shout:tr('왕만두 변신!'),text:tr('몸이 커지고 무거워져요. 잘 안 밀리고, 부딪치면 더 멀리 날려요!'),
      icon:svg(`<path d="M5 33q0-15 19-19 19 4 19 19 0 8-19 8T5 33z" fill="#fff0d2" ${K}/><path d="M24 14q-5 6-4 13M24 14q5 6 4 13M24 14q-10 4-12 12M24 14q10 4 12 12" fill="none" stroke="#d8a860" stroke-width="2.5" stroke-linecap="round"/><path d="M14 10l3-7 7 5 7-5 3 7z" fill="#ffcf33" ${K}/>`)},
    {id:'chili',kind:'power',name:tr('매운 고추'),shout:tr('불꽃 돌진!'),text:tr('6초 동안 돌진을 쉬지 않고 이어서 할 수 있어요. 연달아 들이받으세요!'),
      icon:svg(`<path d="M33 13q6 14-6 22-9 6-20 5 13-5 15-14 1-9 11-13z" fill="#f0402a" ${K}/><path d="M33 14q0-6 6-8" fill="none" stroke="#3f9b3f" stroke-width="5" stroke-linecap="round"/><path d="M5 14h9M3 22h8M8 6h8" stroke="#ff9d2b" stroke-width="3.5" stroke-linecap="round"/>`)},
    {id:'sticks',kind:'event',name:tr('젓가락 소동'),shout:tr('젓가락 소동!'),text:tr('셰프가 배고파요! 젓가락이 쉴 새 없이 내려와요. 빨간 원 밖으로 피하세요.'),
      icon:svg(`<path d="M12 5l10 33M36 5L26 38" ${K.replace('width="3"','width="9"')}/><path d="M12 5l10 33M36 5L26 38" stroke="#e8572f" stroke-width="4" stroke-linecap="round"/><ellipse cx="24" cy="41" rx="13" ry="4" fill="none" stroke="#ff3b1f" stroke-width="3"/>`)},
    {id:'oil',kind:'prank',multi:true,name:tr('참기름'),text:tr('먹으면 앞서가는 친구의 발밑이 미끌미끌해져요.'),
      icon:svg(`<path d="M20 11h8v7q8 4 8 12v10q0 4-4 4H16q-4 0-4-4V30q0-8 8-12z" fill="#a4540f" ${K}/><rect x="18.5" y="3.5" width="11" height="8" rx="2.5" fill="#ffcf33" ${K}/><path d="M17 31q3-3 7 0t7 0M17 37q3-3 7 0t7 0" fill="none" stroke="#ffe08e" stroke-width="3" stroke-linecap="round"/>`)}],
  fridge:[
    {id:'foil',kind:'power',name:tr('은박지'),shout:tr('은박지 변신!'),text:tr('은박지를 두르면 셰프가 못 알아봐요. 보고 있어도 마음껏 달리세요!'),
      icon:svg(`<path d="M8 12l8-5 8 4 9-4 8 6-3 9 3 9-6 9-10-2-9 3-8-6 2-10z" fill="#cfdbe6" ${K}/><path d="M16 14l7 6-6 8M31 13l-4 9 7 5M20 35l5-6 6 5" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`)},
    {id:'berry',kind:'bonus',name:tr('딸기'),text:tr('바닥에 떨어진 딸기를 먹으면 50점을 더 받아요.'),
      icon:svg(`<path d="M24 43Q8 33 8 21q0-8 8-8h16q8 0 8 8 0 12-16 22z" fill="#ff4d5e" ${K}/><path d="M14 13l10-7 10 7-10 5z" fill="#4f9438" ${K}/><path d="M17 24v2M24 27v2M31 24v2M21 34v1M28 34v1" stroke="#ffe08e" stroke-width="3" stroke-linecap="round"/>`)},
    {id:'rage',kind:'event',name:tr('의심하는 셰프'),shout:tr('셰프가 의심해요!'),text:tr('셰프가 자꾸자꾸 뒤돌아봐요. 대신 가는 만큼 점수가 두 배예요!'),
      icon:svg(`<path d="M3 24q21-25 42 0-21 25-42 0z" fill="#fff" ${K}/><circle cx="24" cy="24" r="8.5" fill="#ff3b1f" ${K}/><circle cx="24" cy="24" r="3" fill="#2b1512"/>`)},
    {id:'banana',kind:'prank',multi:true,name:tr('바나나 껍질'),text:tr('먹으면 앞서가는 친구가 바로 못 멈추고 쭉 미끄러져요.'),
      icon:svg(`<path d="M22 6h6l1 9q9 5 14 20-11-1-16-9-1 10-7 16-6-7-5-16-5 5-11 5 3-14 17-17z" fill="#ffdc3a" ${K}/><path d="M25 16l1 9M22 17l-3 8" stroke="#b98a12" stroke-width="2.5" stroke-linecap="round"/>`)}],
  chef:[
    {id:'bean',kind:'power',name:tr('황금 콩'),shout:tr('황금 콩!'),text:tr('셰프가 썰면 쌍칼이 되고, 두부가 먹으면 단단해져서 칼을 튕겨내요. 5초 동안!'),
      icon:svg(`<ellipse cx="24" cy="25" rx="17" ry="13" fill="#ffc62e" ${K} transform="rotate(-18 24 25)"/><path d="M19 28q5 3 10-2" fill="none" stroke="#7a4a12" stroke-width="3.5" stroke-linecap="round"/><path d="M39 5v8M35 9h8M7 36v6M4 39h6" stroke="#ff7a2e" stroke-width="3" stroke-linecap="round"/>`)},
    {id:'rush',kind:'event',name:tr('주문 폭주'),shout:tr('주문 폭주!'),text:tr('주문이 밀려서 칼질이 두 배 빨라져요. 점수도 두 배!'),
      icon:svg(`<path d="M10 5h28v38l-5-4-4 4-5-4-5 4-4-4-5 4z" fill="#fffef8" ${K}/><path d="M17 14h14M17 21h14M17 28h8" stroke="#ff5a45" stroke-width="3.5" stroke-linecap="round"/>`)},
    {id:'glue',kind:'prank',multi:true,name:tr('찹쌀풀'),text:tr('먹으면 앞서가는 친구가 끈적끈적 느려져요.'),
      icon:svg(`<path d="M7 20h34v8q0 14-17 14T7 28z" fill="#4a7dff" ${K}/><ellipse cx="24" cy="20" rx="17" ry="6" fill="#fff6df" ${K}/><path d="M16 21v11q0 3-3 3M31 21v6" fill="none" stroke="#fff6df" stroke-width="5" stroke-linecap="round"/>`)}],
  shrimp:[
    {id:'coat',kind:'power',name:tr('튀김옷'),shout:tr('바삭 튀김옷!'),text:tr('기름에 빠져도 한 번은 바삭하게 튀어 올라 다음 조각에 앉아요.'),
      icon:svg(`<path d="M13 8l6 4h10l6-4 9 9-6 7-3-2v20H13V22l-3 2-6-7z" fill="#f4c878" ${K}/><path d="M19 23h.1M27 20h.1M23 30h.1M30 31h.1M18 36h.1M27 38h.1" stroke="#b9791f" stroke-width="4" stroke-linecap="round"/>`)},
    {id:'gold',kind:'event',name:tr('황금 튀김'),shout:tr('슝! 다섯 칸!'),text:tr('반짝이는 황금 조각의 가운데에 앉으면 다섯 칸을 한 번에 날아가요.'),
      icon:svg(`<path d="M24 4l6 12 13 2-9 10 2 14-12-6-12 6 2-14L5 18l13-2z" fill="#ffd23a" ${K}/><path d="M20 20l4-7" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`)},
    {id:'salt',kind:'prank',multi:true,name:tr('왕소금'),text:tr('먹으면 앞서가는 친구의 튀김 조각이 무거워져서 빨리 가라앉아요.'),
      icon:svg(`<path d="M11 16h26l3 24q0 3-3 3H11q-3 0-3-3z" fill="#eaf4ff" ${K}/><path d="M11 16q0-9 13-9t13 9z" fill="#4a7dff" ${K}/><path d="M24 23v13M18 31l6 6 6-6" fill="none" stroke="#4a7dff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`)}],
  pang:[
    {id:'arrow',kind:'power',made:tr('넷을 맞추면'),name:tr('화살표'),text:tr('넷을 나란히 맞추거나 네모로 모으면 생겨요. 색이 같은 친구와 맞추면 화살표 방향으로 한 줄이 팡 터져요.'),
      icon:svg(`<rect x="4" y="4" width="40" height="40" rx="10" fill="#8fb8e8" ${K}/><rect x="9" y="9" width="30" height="30" rx="6" fill="#c3d8f3"/><path d="M12 24l8-8v5h8v-5l8 8-8 8v-5h-8v5z" fill="#2f7fe0" stroke="#2f7fe0" stroke-width="2" stroke-linejoin="round"/>`)},
    {id:'sticks',kind:'power',made:tr('다섯을 맞추면'),name:tr('젓가락'),text:tr('다섯을 맞추면 생겨요. 옆 친구와 자리를 바꾸면 그 친구와 같은 친구를 모두 먹어요.'),
      icon:svg(`<rect x="4" y="4" width="40" height="40" rx="10" fill="#51459c" ${K}/><rect x="9" y="9" width="30" height="30" rx="6" fill="#3a2f78"/><path d="M27 14L15 33M34 15l-8 20" stroke="#ffc531" stroke-width="4" stroke-linecap="round"/><path d="M27 14l-3 5M34 15l-2 5" stroke="#ee3f2c" stroke-width="5" stroke-linecap="round"/>`)},
    {id:'fire',kind:'event',name:tr('불판 타임'),shout:tr('불판 타임! 점수 2배!'),text:tr('통이 달아오르는 동안 점수가 두 배! 서둘러 맞추세요.'),
      icon:svg(`<path d="M24 4q3 9 9 14 6 6 6 13 0 13-15 13T9 31q0-7 5-12 1 5 5 6 0-12 5-21z" fill="#ff7a2e" ${K}/><path d="M24 24q7 6 7 11t-7 5-7-5 7-11z" fill="#ffe27a"/>`)}],
  tok:[
    {id:'hot',kind:'power',made:tr('세 번 이어 맞추면'),name:tr('고추'),text:tr('세 번 이어서 맞추면 나와요. 던져서 붙은 자리의 둘레를 화르르 터뜨려요.'),
      icon:svg(`<path d="M33 13q6 14-6 22-9 6-20 5 13-5 15-14 1-9 11-13z" fill="#f0402a" ${K}/><path d="M33 14q0-6 6-8" fill="none" stroke="#3f9b3f" stroke-width="5" stroke-linecap="round"/><path d="M16 37q9-3 11-12" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`)},
    {id:'mix',kind:'power',made:tr('한 번에 열 넘게 먹으면'),name:tr('비빔밥'),text:tr('한 번에 열 넘게 먹으면 나와요. 닿은 친구들을 종류마다 한 무리씩 모두 먹어요.'),
      icon:svg(`<path d="M5 22h38q0 19-19 19T5 22z" fill="#4a3a36" ${K}/><ellipse cx="24" cy="21" rx="19" ry="9" fill="#fff" ${K}/><path d="M9 21q4-7 12-7l3 7zM39 21q-4-7-12-7l-3 7z" fill="#3f9b3f"/><path d="M13 25l11-4 11 4q-11 6-22 0z" fill="#ff8a2b"/><circle cx="24" cy="20" r="5" fill="#ffc42e" stroke="#5b2a10" stroke-width="2.5"/>`)},
    {id:'fever',kind:'event',name:tr('야식 타임'),shout:tr('야식 타임! 점수 2배!'),text:tr('등불이 환해지는 동안 받는 점수가 두 배예요. 많이 떨어뜨리세요!'),
      icon:svg(`<path d="M24 3v6M24 39v6" ${K}/><ellipse cx="24" cy="24" rx="16" ry="15" fill="#ff6a3d" ${K}/><path d="M18 10q-5 14 0 28M30 10q5 14 0 28" fill="none" stroke="#5b2a10" stroke-width="2.5"/><path d="M16 9h16M16 39h16" ${K}/><path d="M13 19q2-5 5-6" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`)}],
  bento:[
    {id:'hand',kind:'power',made:tr('번개 포장 세 번이면'),name:tr('셰프의 손길'),text:tr('번개 포장을 세 번 하면 와요. 다음 도시락에 셰프가 음식 하나를 먼저 담아 줘요.'),
      icon:svg(`<path d="M12 24q-7-2-6-9t8-6q3-6 10-6t10 6q7-1 8 6t-6 9z" fill="#fff" ${K}/><rect x="12" y="24" width="24" height="9" rx="3" fill="#e4472f" ${K}/><path d="M16 40l5 4 11-9" fill="none" stroke="#4aa648" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`)},
    {id:'rush',kind:'event',name:tr('점심시간'),shout:tr('점심시간! 점수 2배!'),text:tr('종이 울리는 동안 완성한 도시락은 점수가 두 배예요.'),
      icon:svg(`<path d="M24 6q13 2 13 18v8l4 5H7l4-5v-8Q11 8 24 6z" fill="#ffc42e" ${K}/><circle cx="24" cy="41" r="4" fill="#5b2a10"/><path d="M17 25q0-9 6-12" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`)}],
  sushi:[
    {id:'tea',kind:'power',name:tr('녹차'),text:tr('벨트 위의 찻잔을 누르면 손님들이 모두 차를 마시고 다시 느긋해져요.'),
      icon:svg(`<path d="M9 17h28v11q0 13-14 13T9 28z" fill="#5fae5a" ${K}/><ellipse cx="23" cy="17" rx="14" ry="5" fill="#cfe88a" ${K}/><path d="M18 9q-3-3 0-6M27 9q-3-3 0-6" fill="none" stroke="#5b2a10" stroke-width="3" stroke-linecap="round"/>`)},
    {id:'full',kind:'event',name:tr('만석 타임'),shout:tr('만석 타임! 점수 2배!'),text:tr('가게가 꽉 찬 동안 내는 접시마다 점수가 두 배예요.'),
      icon:svg(`<path d="M6 8h36v8H6z" fill="#8a4a2a" ${K}/><path d="M9 16h9v22H9zM19.500 16h9v22h-9zM30 16h9v22h-9z" fill="#2f6fc0" ${K}/><circle cx="13.500" cy="26" r="2.500" fill="#fff"/><circle cx="24" cy="26" r="2.500" fill="#fff"/><circle cx="34.500" cy="26" r="2.500" fill="#fff"/>`)}],
  fruit:[
    {id:'star',kind:'power',made:tr('세 번 이어 합치면'),name:tr('별사탕'),text:tr('한 번에 세 번 이어 합치면 나와요. 처음 닿은 음식을 한 단계 키워 줘요.'),
      icon:svg(`<path d="M24 4l6 13 14 2-10 10 2 14-12-7-12 7 2-14L4 19l14-2z" fill="#ffd23a" ${K}/><path d="M17 21q2-5 6-7" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`)},
    {id:'sweet',kind:'event',name:tr('간식 타임'),shout:tr('간식 타임! 점수 2배!'),text:tr('맛있는 냄새가 나는 동안 합치면 점수가 두 배예요.'),
      icon:svg(`<path d="M8 22h32l-5 17q-11 5-22 0z" fill="#8fd0f0" ${K}/><path d="M9 22q0-7 7-8 2-8 9-7 8-1 9 8 6 1 5 7z" fill="#fff" ${K}/><circle cx="25" cy="8" r="4.500" fill="#e5304a" ${K}/>`)}],
  // 한입 비행대의 아이템은 적이 떨어뜨린다. 효과는 games/bung/war.js에 있다
  bung:[
    {id:'pow',kind:'power',made:tr('적을 물리치면'),name:tr('팥'),text:tr('팥알이 더 많이, 더 세게 나가요. 다섯 단계까지 세져요.'),
      icon:svg(`<path d="M6 22h36q0 18-18 20Q6 40 6 22z" fill="#f4f7ff" ${K}/><path d="M8 22q0-9 8-9 2-6 9-6 8 0 9 7 6 1 6 8z" fill="#9b2335" ${K}/><path d="M17 17q3-4 7-3" fill="none" stroke="#ffb3a8" stroke-width="3" stroke-linecap="round"/>`)},
    {id:'wing',kind:'power',made:tr('적을 물리치면'),name:tr('꼬마 붕어빵'),text:tr('꼬마 붕어빵 둘이 양옆에서 14초 동안 함께 쏴요.'),
      icon:svg(`<g fill="#f2ac52" ${K}><path d="M15 7q9 7 7 17-2 6-5 9l3 8-5-2-5 2 3-8q-4-4-5-9-1-10 7-17z"/><path d="M34 11q8 6 6 15-1 5-4 8l3 7-5-2-5 2 3-7q-4-3-4-8-1-9 6-15z"/></g><g fill="#2b1512"><circle cx="12.500" cy="19" r="1.700"/><circle cx="17.500" cy="19" r="1.700"/><circle cx="32" cy="22" r="1.700"/><circle cx="37" cy="22" r="1.700"/></g>`)},
    {id:'star',kind:'power',made:tr('적을 물리치면'),name:tr('황금 붕어빵'),text:tr('필살기를 하나 더 채워요. 셋까지 모을 수 있어요.'),
      icon:svg(`<path d="M24 3c9 6 13 12 12 20-1 6-4 9-8 13l5 9-9-3-9 3 5-9c-4-4-7-7-8-13-1-8 3-14 12-20z" fill="#ffd23a" ${K}/><path d="M17 27q3.500 4 7 0 3.500 4 7 0" fill="none" stroke="#c9772a" stroke-width="3" stroke-linecap="round"/><circle cx="19.500" cy="18" r="2.400" fill="#2b1512"/><circle cx="28.500" cy="18" r="2.400" fill="#2b1512"/>`)},
    {id:'milk',kind:'bonus',made:tr('대장을 물리치면'),name:tr('따끈한 우유'),text:tr('목숨을 하나 채워 줘요.'),
      icon:svg(`<path d="M13 17l5-9h12l5 9v24H13z" fill="#fff" ${K}/><path d="M13 17h22v9H13z" fill="#5aa9ec" ${K}/><path d="M24 39q-7-4-5-8 3-3 5 1 2-4 5-1 2 4-5 8z" fill="#ff5a6a"/>`)},
    {id:'rain',kind:'event',name:tr('별사탕 소나기'),shout:tr('별사탕 소나기! 점수 2배!'),text:tr('하늘에서 별사탕이 쏟아지고 그동안 점수가 두 배예요.'),
      icon:svg(`<path d="M10 24q-7-1-6-8 1-6 8-5 2-8 11-7 8 0 10 6 9-1 10 7 0 7-8 7z" fill="#cfe9ff" ${K}/><path d="M14 30l1.500 3.500 4 .5-3 3 1 4-3.500-2-3.500 2 1-4-3-3 4-.5zM32 29l1.700 4 4.300.500-3.200 3 .9 4.500-3.700-2.200-3.700 2.200.9-4.500-3.200-3 4.300-.5z" fill="#ffd23a" stroke="#5b2a10" stroke-width="2" stroke-linejoin="round"/>`)}],
  // 카트의 아이템은 길 위의 꾸러미에서 나온다. 효과는 games/kart/game.js에 있다
  kart:[
    {id:'chili',kind:'power',made:tr('꾸러미를 지나면'),name:tr('매운 고추'),text:tr('화르르! 잠깐 동안 아주 빨라져요. 풀밭에서도 안 느려져요.'),
      icon:svg(`<path d="M33 13q6 14-6 22-9 6-20 5 13-5 15-14 1-9 11-13z" fill="#f0402a" ${K}/><path d="M33 14q0-6 6-8" fill="none" stroke="#3f9b3f" stroke-width="5" stroke-linecap="round"/>`)},
    {id:'pea',kind:'power',made:tr('꾸러미를 지나면'),name:tr('완두콩'),text:tr('앞으로 굴러가요. 맞은 친구는 빙글 돌아요.'),
      icon:svg(`<path d="M4 27q12 15 40-9 1 27-23 24Q8 40 4 27z" fill="#3f9b3f" ${K}/><circle cx="16" cy="27" r="6.5" fill="#9be35c" stroke="#5b2a10" stroke-width="2.5"/><circle cx="29" cy="23" r="6.5" fill="#9be35c" stroke="#5b2a10" stroke-width="2.5"/>`)},
    {id:'oil',kind:'power',made:tr('꾸러미를 지나면'),name:tr('참기름'),text:tr('뒤에 뿌려요. 밟은 친구는 미끄러져 빙글 돌아요.'),
      icon:svg(`<path d="M24 5q14 17 14 26a14 12 0 0 1-28 0Q10 22 24 5z" fill="#e0a02a" ${K}/><path d="M17 31q1 6 7 7" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`)},
    {id:'lid',kind:'power',made:tr('꾸러미를 지나면'),name:tr('냄비 뚜껑'),text:tr('6초 동안 완두콩과 참기름을 한 번 막아 줘요.'),
      icon:svg(`<path d="M5 32a19 17 0 0 1 38 0z" fill="#a9bccd" ${K}/><rect x="3" y="31" width="42" height="7" rx="3.5" fill="#6f879c" ${K}/><circle cx="24" cy="12" r="5" fill="#e2402a" ${K}/>`)}]};
export const itemsOf=(id,multi)=>(ITEMS[id]||[]).filter(x=>multi||!x.multi);

// 한 판의 진행. 나오는 순간은 따로 둔 난수로만 정하고 내가 먹었는지에 영향받지 않아서, 함께 하기에서도 모두 같은 순간에 나온다.
//   hooks[id]: spawn() 화면에 내놓기, start(초) 효과 시작, end() 효과 끝. spawn이 없는 이벤트는 예고 뒤 저절로 시작한다
//   방해 아이템: 먹으면 앞서가는 친구에게 보낸다(match.js의 prank). start/end는 내가 당했을 때, aim(대상,시각)은 모두에게 불린다
const WARN=1.6,MORE=1.4;
export function createItems({id,mp,hooks,ui}){
  const list=itemsOf(id,!!mp).filter(x=>hooks[x.id]).map(x=>({x,h:hooks[x.id],left:0})),find=k=>list.find(s=>s.x.id==k),prank=list.find(s=>s.x.kind=='prank');
  let on=true,rand=Math.random,t=0,due=[];
  const draw=s=>s.n.every+(rand()*2-1)*s.n.spread;
  // 함께 하기에서 뒤처진 사람은 필살 아이템이 더 오래 간다
  // 이미 효과 중일 때 또 먹으면 쌓이지 않고 처음부터 다시 센다
  const begin=s=>{const more=s.x.kind=='power'&&!s.n.even&&mp?.behind();s.full=s.uses=s.n.uses+(s.n.uses&&more?1:0);s.left=s.uses?s.n.cap||1e9:s.n.last*(more?MORE:1);if(!s.uses||s.n.cap)s.full=s.left;s.h.start?.(s.left);ui?.start(s.x)};
  const stop=s=>{if(!(s.left>0))return;s.left=0;s.h.end?.();ui?.stop(s.x)};
  if(mp)mp.onPrank=(from,to,at)=>{if(!prank)return;const nm=s=>mp.roster.find(p=>p.slot==s)?.nick||'';ui?.feed(prank.x,nm(from),nm(to),to==mp.slot);prank.h.aim?.(to,at);if(to==mp.slot&&on)due.push(at)};
  return{
    get rand(){return rand},
    // 새 판. 효과를 모두 끝낸 뒤 게임이 자기 상태를 되돌리도록, 게임의 reset보다 먼저 부른다
    reset(D){for(const s of list)stop(s);on=true;t=0;due=[];rand=mp?mp.fork(7):Math.random;ui?.clear();for(const s of list){s.n=numbers(D,s.x);s.next=s.n.first;s.warn=0}},
    step(dt){t+=dt;for(let i=due.length;i--;)if(t>=due[i]){due.splice(i,1);begin(prank)}
      for(const s of list){
      if(s.left>0&&(!s.uses||s.n.cap)){s.left-=dt;if(s.left<=0){s.left=1e-9;stop(s)}else ui?.gauge(s.x,s.left/s.full,s.left)}
      if(s.warn>0&&(s.warn-=dt)<=0)begin(s);
      if((s.next-=dt)<=0){s.next=s.n.life+draw(s);if(s.h.spawn){s.h.spawn();if(on)ui?.spawn(s.x)}else{s.warn=WARN;if(on)ui?.warn(s.x)}}}},
    // 게임이 먹었다고 알린다. 혼자 할 때 사라질 시간이 정해진 아이템은 먹은 때부터 다시 센다
    take(k){const s=find(k);if(!on)return;ui?.take(s.x);if(!mp&&s.n.life)s.next=draw(s);if(s.x.kind=='prank')mp.prank();else if(s.x.kind=='power')begin(s)},
    // 횟수로 쓰는 아이템을 한 번 쓴다. 쓸 수 있었으면 true
    use(k){const s=find(k);if(!(s?.left>0))return false;if(--s.uses<=0)stop(s);else if(!s.n.cap)ui?.gauge(s.x,s.uses/s.full,9);return true},
    life:k=>find(k).n.life,left:k=>Math.max(0,find(k)?.left||0),active:k=>(find(k)?.left||0)>0,
    // 내 판이 끝났다. 나오는 순서와 이벤트는 모두와 똑같이 이어 가고 내 효과만 멈춘다
    out(all=!mp){on=false;due=[];for(const s of list)if(all||s.x.kind!='event')stop(s);ui?.clear()},
    // 시험용: 바로 나오게 하거나 한동안 안 나오게
    set(k,sec){find(k).next=sec}};
}

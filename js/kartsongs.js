// 한입 레이스의 맵마다 다른 배경 음악. 악보 읽는 법은 music.js와 같다. 이름은 맵 이름(games/kart/maps.js)과 같아야 한다
//  bass: 저음을 치는 칸 [칸, 화음의 몇 번째 음, 옥타브 위], comp: 화음을 치는 칸, arp: 잔잔하게 흐르는 16칸 분산화음의 크기
export const KART={
  // 소풍 식탁: 폴짝폴짝 뛰는 나들이. 뜯는 줄과 손뼉
  picnic:{bpm:138,swing:.1,soft:2,beat:'skip',bass:[[0,0],[4,2]],comp:[2,3,6],chords:'G C G D Em C Am D C D Bm Em C D G G',lead:[
    'g5 - b5 d6 - b5 g5 -','e5 g5 - c6 - g5 e5 -','d5 - g5 b5 - a5 g5 -','a5 - f#5 - d5 - - -','b5 - g5 e5 - g5 b5 -','c6 - g5 - e5 - g5 -','a5 c6 - a5 e5 - a5 -','d6 - a5 - f#5 - - -',
    'e5 - g5 c6 - c6 b5 a5','f#5 - a5 d6 - d6 c6 a5','b5 - d6 - b5 - f#5 -','g5 - e5 - b4 - - -','c5 e5 g5 - c6 - g5 -','d5 f#5 a5 - d6 - a5 -','b5 - d6 b5 g5 - d5 -','g5 - - - g5 - - -']},
  // 빙수 산: 반짝이는 유리 종과 썰매 방울
  ice:{bpm:126,swing:0,soft:3,beat:'sleigh',bass:[[0,0],[3,2],[4,0]],comp:[2,6],arp:.022,chords:'A E F#m D A E D E F#m C#m D A D E A A',lead:[
    'c#6 - e5 a5 c#6 - b5 a5','b5 - g#5 e5 b5 - - -','a5 - f#5 c#5 a5 - g#5 f#5','f#5 - a5 - d6 - - -','e5 a5 c#6 - e6 - c#6 a5','b5 - e6 - g#5 - b5 -','a5 - f#5 - d5 f#5 a5 -','g#5 - b5 - e5 - - -',
    'c#6 - a5 - f#5 - a5 -','g#5 - e5 - c#5 - e5 -','f#5 a5 d6 - a5 - f#5 -','e5 - c#5 - e5 - - -','d6 - a5 d6 f#6 - d6 -','e6 - b5 - g#5 - b5 -','a5 - c#6 - e6 - c#6 -','a5 - - - e5 - - -']},
  // 한밤의 부엌: 걸어가는 저음 위의 밤 재즈
  kitchen:{bpm:146,swing:.33,soft:4,beat:'jazz',bass:[[0,0],[2,1],[4,2],[6,1]],comp:[3,6],chords:'Dm7 G7 Dm7 A7 Dm7 G7 Bb A7 Gm7 C7 F Bb Gm7 A7 Dm7 A7',lead:[
    'd5 - f5 - a5 g#5 a5 -','- f5 d5 - b4 - d5 -','a5 - c6 a5 - f5 d5 -','e5 - c#5 - a4 - - -','d5 - f5 a5 c6 - a5 f5','g5 - b5 - d6 - b5 g5','f5 - d5 - bb5 - a5 f5','g5 - e5 - c#5 - - -',
    'bb5 - g5 d5 - d5 g5 bb5','c6 - bb5 g5 e5 - g5 -','a5 - c6 - f5 - a5 -','bb5 a5 f5 - d5 - - -','g5 - g5 a5 bb5 - d6 -','c#6 - a5 - g5 - e5 -','f5 - d5 - a4 - d5 -','- - e5 - c#5 - a4 -']},
  // 떡볶이 화산: 매운 기타와 큰 북
  volcano:{bpm:154,swing:0,soft:5,beat:'rock',bass:[[0,0],[1,0],[2,0],[3,0],[4,0],[5,0],[6,0],[7,2]],comp:[0,3,6],chords:'Em Em C D Em G Am B C D Em Em Am B Em B',lead:[
    'e5 e5 - e5 g5 - f#5 e5','b5 - a5 g5 - e5 - -','c5 e5 g5 - c6 - b5 g5','a5 - f#5 d5 a5 - - -','e5 e5 - g5 b5 - a5 g5','d6 - b5 - g5 - b5 -','c6 - a5 e5 a5 - c6 -','b5 - f#5 - d#5 - - -',
    'g5 - g5 e5 c6 - g5 -','a5 - a5 f#5 d6 - a5 -','b5 - g5 b5 e6 - b5 g5','e5 - - - b4 - d5 -','a5 c6 e6 - c6 - a5 -','b5 d#6 - b5 f#5 - d#5 -','e5 - g5 - b5 - g5 -','f#5 - d#5 - b4 - - -']},
  // 솜사탕 하늘: 둥실둥실 떠가는 피리
  cloud:{bpm:116,swing:.08,soft:1,beat:'float',bass:[[0,0],[3,2],[6,0,1]],comp:[0,4],arp:.03,chords:'F Am Bb C F Dm Gm C Bb C Am Dm Bb C F F',lead:[
    'c6 - - a5 f5 - a5 -','e5 - a5 - c6 - - -','d6 - bb5 - f5 - g5 -','g5 - c6 - e5 - - -','a5 - c6 - f6 - e6 c6','d6 - a5 - f5 - - -','g5 - bb5 - d6 - bb5 -','c6 - g5 - - - - -',
    'd6 - f6 - d6 - bb5 -','e6 - c6 - g5 - c6 -','c6 - a5 - e5 - a5 -','f5 - a5 - d5 - - -','bb4 d5 f5 - bb5 - a5 f5','g5 - e5 g5 c6 - g5 -','a5 - f5 - c5 - f5 -','f5 - - - - - - -']},
  // 별사탕 은하: 우주를 달리는 전자음
  galaxy:{bpm:134,swing:0,soft:6,beat:'pulse',bass:[[0,0],[1,0,1],[2,0],[3,0,1],[4,0],[5,0,1],[6,0],[7,0,1]],comp:[2,6],arp:.04,chords:'Bm G D A Bm G Em F# G A Bm D G A Bm F#',lead:[
    'f#5 - b5 - d6 - c#6 b5','b5 - g5 - d5 - g5 -','a5 - f#5 - d6 - a5 -','c#6 - e5 - a5 - - -','d6 - b5 f#5 b5 - d6 -','g5 b5 d6 - b5 - g5 -','e5 - g5 - b5 - e6 -','c#6 - a#5 - f#5 - - -',
    'd6 - d6 b5 g5 - b5 -','e6 - e6 c#6 a5 - c#6 -','f#6 - d6 - b5 - d6 -','a5 - d6 - f#5 - - -','g5 - b5 d6 - d6 b5 g5','a5 - c#6 e6 - e6 c#6 a5','b5 - f#5 - d5 - f#5 -','a#5 - c#6 - f#5 - - -']},
  // 용궁 바다: 섬에서 치는 쇠북
  sea:{bpm:122,swing:.05,soft:7,beat:'island',bass:[[0,0],[3,2],[6,0,1]],comp:[2,5,7],chords:'C F G C C F G C Am Em F C Dm G C C',lead:[
    'e5 - g5 c6 - g5 e5 -','f5 - a5 c6 - a5 f5 -','g5 - b5 d6 - b5 g5 -','e5 - c5 - g5 - - -','c6 c6 - g5 e5 - g5 -','a5 - c6 - f5 - a5 -','b5 - g5 d5 b4 - d5 -','c5 - - e5 c5 - - -',
    'a5 - e5 a5 c6 - a5 -','g5 - b5 - e5 - g5 -','a5 - f5 - c5 f5 a5 -','g5 - e5 - c5 - - -','d5 f5 a5 - d6 - a5 -','g5 b5 d6 - b5 - g5 -','c6 - g5 e5 c5 - e5 -','c5 - - - c6 - - -']}};

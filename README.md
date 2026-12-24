# 한입 게임

음식이 주인공인 3D 미니게임 모음. 빌드 없이 그대로 실행되는 정적 웹사이트입니다.

- `js/games.js`: 게임 목록. 새 게임은 `games/<id>/game.js`와 `face.webp`(목록 캐릭터의 정지 그림)를 만들고, `js/chars.js`에 캐릭터를, 여기에 색과 함께 한 줄 추가합니다.
- `js/kit.js`: 게임 공통 엔진, `js/tutorial.js`: 첫 실행 튜토리얼
- `theme.css`: 화면 디자인. `js/chars.js`: 목록, 대기실, 결과에서 움직이는 캐릭터. `js/cheer.js`: 결과 화면의 왕관과 색종이
- `js/rules.js`: 난이도와 아이템의 숫자(간격, 지속 시간). 공통값과 게임별 조정값이 여기 한 곳에 있다
- `js/items.js`: 게임별 아이템의 이름, 그림, 설명과 진행. `js/guide.js`: 설명 카드와 게임 중 표시
- `js/rank.js`: 닉네임과 순위. `js/config.js`의 Firebase 프로젝트에 점수를 저장합니다.
- `firestore.rules`: 점수 저장소 보안 규칙. 새 게임을 추가하면 게임 id도 여기에 추가해 콘솔에 다시 게시해야 합니다.
- 함께 하기(방 번호, 최대 4명): `js/net.js`(방), `js/match.js`(동기화), `js/rival.js`(상대 표시), `js/room.js`(대기실). `js/config.js`의 `databaseURL`에 Realtime Database 주소를 넣으면 켜집니다.
  모든 기기가 같은 난수(`G.rnd`, `G.rand`)와 시각으로 똑같이 진행하므로, 공격이나 지형을 정할 때는 `Math.random()`이나 플레이어 위치를 쓰면 안 됩니다.
- `database.rules.json`: 방 보안 규칙. 새 게임을 추가하면 게임 id를 여기에도 추가합니다.

`vendor/firebase-*.js`는 [Firebase JS SDK](https://github.com/firebase/firebase-js-sdk) 10.14.1이며 Apache-2.0 라이선스입니다.
`vendor/three.module.min.js`는 [three.js](https://threejs.org) r170이며 MIT 라이선스입니다.

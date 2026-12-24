# 한입 게임

음식이 주인공인 3D 미니게임 모음. 빌드 없이 그대로 실행되는 정적 웹사이트입니다. 맥북에서 개발하는 방법은 [MACBOOK.md](MACBOOK.md)에 있습니다.

- `js/games.js`: 게임 목록. 새 게임은 `games/<id>/game.js`와 `face.webp`(목록 캐릭터의 정지 그림)를 만들고, `js/chars.js`에 캐릭터를, 여기에 색과 함께 한 줄 추가합니다.
- `js/kit.js`: 게임 공통 엔진, `js/tutorial.js`: 첫 실행 튜토리얼
- `theme.css`: 화면 디자인. `js/chars.js`: 목록, 대기실, 결과에서 움직이는 캐릭터. `js/cheer.js`: 결과 화면의 왕관과 색종이
- `js/rules.js`: 난이도와 아이템의 숫자(간격, 지속 시간). 공통값과 게임별 조정값이 여기 한 곳에 있다
- `js/items.js`: 게임별 아이템의 이름, 그림, 설명과 진행. `js/guide.js`: 설명 카드와 게임 중 표시
- `js/badge.js`: 게임 안에 떠 있는 아이템 방울
- `js/yard.js`: 대기실 놀이터(움직이기, 점프, 콕 찌르기)와 말풍선 채팅
- `js/ranking.js`: 게임과 난이도별 전체 순위 화면
- `js/rank.js`: 닉네임과 순위. `js/config.js`의 Firebase 프로젝트에 점수를 저장합니다.
- `firestore.rules`: 점수 저장소 보안 규칙. 새 게임을 추가하면 게임 id도 여기에 추가해 콘솔에 다시 게시해야 합니다.
- 함께 하기(방 번호, 최대 8명): `js/net.js`(방), `js/match.js`(동기화), `js/rival.js`(상대 표시), `js/room.js`(대기실. 스크롤 없이 화면 하나에 들어가야 하고 `tests/roomfit.js`가 확인합니다). `js/config.js`의 `databaseURL`에 Realtime Database 주소를 넣으면 켜집니다.
  모든 기기가 같은 난수(`G.rnd`, `G.rand`)와 시각으로 똑같이 진행하므로, 공격이나 지형을 정할 때는 `Math.random()`이나 플레이어 위치를 쓰면 안 됩니다.
- `tests/`: 미리보기와 자동 시험. 게임 실행에는 필요 없습니다
- `js/look.js`: 고화질 그래픽(빛, 반사, 음식 질감)과 느린 휴대폰에서 화질을 자동으로 낮추는 기능. 게임 정의에 `rich:true`가 있으면 켜집니다. 두부 살려는 자기 코드에서 직접 부르고, 나머지 다섯 게임은 `js/kit.js`가 켭니다
- `js/bake.js`: 움직이지 않는 물체를 합쳐 그리는 횟수를 줄입니다. 두부 살려와 `js/parts.js`가 씁니다
- `js/parts.js`: 게임이 함께 쓰는 재료, 그릇, 주방 물건과 질감. 계란, 김밥, 떡볶이, 새우튀김이 씁니다
- `database.rules.json`: 방 보안 규칙. 새 게임을 추가하면 게임 id를 여기에도 추가합니다.

`vendor/firebase-*.js`는 [Firebase JS SDK](https://github.com/firebase/firebase-js-sdk) 10.14.1이며 Apache-2.0 라이선스입니다.
`vendor/three.module.min.js`는 [three.js](https://threejs.org) r170이며 MIT 라이선스입니다.

## 아이템, 이벤트, 순위 시즌

- 새 아이템은 `js/items.js`에 설명을 한 번 적고, 숫자는 `js/rules.js`, 실제 효과는 각 게임의 `items:{id:{spawn,start,end}}`에 넣는다. 설명은 시작 화면, 일시정지, 대기실, 게임 중 안내에 저절로 나온다.
- 나오는 시각은 아이템 전용 난수(`mp.fork`)로 정한다. 공격과 지형에 쓰는 난수(`G.rnd`, `MP.rand`)를 섞어 쓰면 함께 하기에서 기기끼리 어긋난다.
- 점수 규칙이 크게 바뀌면 `js/rules.js`의 `SEASON`을 올리고 `firestore.rules`에 새 시즌을 추가한 뒤 Firebase 콘솔에 게시한다. 예전 순위는 지우지 않는다.
- `database.rules.json`이나 `firestore.rules`를 고치면 Firebase 콘솔에 직접 붙여넣고 게시해야 적용된다.

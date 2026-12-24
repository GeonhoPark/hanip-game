# 한입 게임

음식이 주인공인 3D 미니게임 모음. 빌드 없이 그대로 실행되는 정적 웹사이트입니다.

- `js/games.js`: 게임 목록. 새 게임은 `games/<id>/game.js`와 `poster.jpg`를 만들고 여기에 한 줄 추가합니다.
- `js/kit.js`: 게임 공통 엔진, `js/tutorial.js`: 첫 실행 튜토리얼
- `js/rank.js`: 닉네임과 순위. `js/config.js`의 Firebase 프로젝트에 점수를 저장합니다.
- `firestore.rules`: 점수 저장소 보안 규칙. 새 게임을 추가하면 게임 id도 여기에 추가해 콘솔에 다시 게시해야 합니다.

`vendor/three.module.min.js`는 [three.js](https://threejs.org) r170이며 MIT 라이선스입니다.

# 한입 게임 작업 안내

- 사용자는 개발자가 아니다. 한국어로 쉽고 짧게 설명하고, 작업이 끝나면 한 일을 목록으로 보여준다.
- 모든 개발 결과(코드, 시험 도구, 문서)는 이 저장소에 넣는다. 사용자가 맥북으로 전환하자고 할 때까지 그렇게 한다.
- 구조는 `README.md`, 맥북 준비와 명령은 `MACBOOK.md`에 있다.
- 빌드가 없는 정적 사이트다. 실제 사이트(https://mini-bddfc.web.app)는 `tests`에서 `npm run deploy`를 해야 바뀌고, `main`에 푸시하면 예전 주소(GitHub Pages)가 바로 바뀐다. 올리거나 푸시하기 전에 `tests`에서 `npm test`를, 함께 하기에 닿는 변경이면 `npm run test:multi`도 돌린다.
- 함께 하기는 모든 기기가 같은 난수로 똑같이 진행한다. 공격, 지형, 아이템 시각에 `Math.random()`이나 플레이어 위치를 쓰지 않는다. `tests/sync.js`가 이를 확인한다. 공격, 지형, 아이템, 점수 규칙을 바꿔 예전 화면과 결과가 달라지면 `js/site.js`의 `TOGETHER`를 1 올린다.
- 보안 규칙 파일은 사용자가 Firebase 콘솔에 직접 게시해야 적용된다. 고쳤으면 붙여넣을 글과 순서를 알려준다. 게시한 뒤에는 `tests`에서 `npm run check:live`로 실제 규칙이 저장소와 같은지 확인한다(자동 시험은 저장소의 규칙만 본다).
- 순위 시즌(`js/rules.js`의 `SEASON`)을 올려 순위를 새로 시작하기 전에 사용자에게 먼저 묻는다. 예전 순위는 지우지 않는다.
- 닉네임과 채팅은 다른 사람이 쓴 글이므로 `textContent`로만 화면에 넣는다. 나쁜 말은 `js/words.js`가 가린다.
- 순위 점수의 한도는 `js/rules.js`의 `TOP`과 `firestore.rules`의 `top`이 같아야 한다. 신고는 `npm run errors`에 `report`로 나온다.
- 화면 파일을 고쳤으면 커밋 전에 `tests`에서 `npm run pack`을 한다. 안 하면 `npm test`가 실패한다.
- 안드로이드 앱은 `APP.md`를 따른다. 스토어용 파일을 새로 만들 때마다 `app/package.json`의 `build`를 1 올린다. 서명 열쇠(`~/projects/hanip-keys`)의 내용은 화면에 보이거나 저장소에 넣지 않는다.

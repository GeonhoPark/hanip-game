# 맥북에서 이어서 개발하기

게임 코드는 이 저장소, 순위와 방은 Firebase(`mini-bddfc`)에 있습니다. 옮길 서버는 없습니다.

## 1. 처음 한 번

1. [Node.js](https://nodejs.org) 22 버전(22.12 이상)을 설치합니다.
2. 터미널에서 저장소를 받습니다. `git`이 없다고 나오면 화면 안내대로 설치합니다.

   ```
   git clone https://github.com/GeonhoPark/hanip-game.git
   cd hanip-game
   ```

3. Claude Code를 이 폴더에서 켜고 "이어서 개발하자"라고 하면 `CLAUDE.md`를 읽고 이어서 작업합니다.

## 2. 미리보기

```
cd tests
npm run dev
```

`http://localhost:8000`을 엽니다. 실제 순위에는 연결하지 않으므로 마음껏 점수를 내도 됩니다. "친구와 함께" 버튼은 보이지 않습니다.

## 3. 자동 시험

처음 한 번 `tests` 폴더에서 도구를 설치합니다.

```
npm install
npx playwright install chromium
```

| 명령 | 하는 일 |
|---|---|
| `npm test` | 혼자 하기: 아이템, 순위 화면, 작은 화면, 튜토리얼. 3~4분 |
| `npm run test:multi` | 여러 명이 함께: 대기실, 채팅, 여섯 게임의 결과, 서버 규칙. 4분쯤 |
| `npm run dev:multi` | 시험용 Firebase와 함께 미리보기. 창을 여러 개 열어 친구와 함께를 해볼 수 있음 |
| `npm run check:live` | 실제 Firebase의 순위와 방 규칙이 맞게 게시됐는지 확인. 확인용 방과 계정은 바로 지움 |

`:multi` 명령에는 [Java](https://adoptium.net) 17 이상이 필요합니다. 화면 사진은 `tests/out`에 저장됩니다.

그래픽 전후 비교 사진은 `node compare.js pancake`로 만듭니다. 컴퓨터에 그래픽 칩이 없으면 고화질 시험이 느려서 시간 초과가 날 수 있습니다.

## 4. 올리기

게임 주소는 https://mini-bddfc.web.app 입니다(Firebase Hosting, 무료 요금제). GitHub에 푸시해도 이 주소는 바뀌지 않고, `tests` 폴더에서 아래 명령을 실행해야 반영됩니다.

```
npm run deploy
```

처음 한 번은 `npx firebase login`으로 `mini-bddfc`를 만든 구글 계정에 로그인합니다. 게임 화면만 올라가고 보안 규칙은 올라가지 않습니다. 올리지 않을 파일은 `firebase.json`의 `ignore`에 적습니다.

예전 주소 https://geonhopark.github.io/hanip-game/ 는 저장소가 공개인 동안 `main`에 푸시하면 함께 바뀝니다.

`firestore.rules`나 `database.rules.json`을 고쳤다면 [Firebase 콘솔](https://console.firebase.google.com/project/mini-bddfc)에 붙여넣고 **게시**해야 적용됩니다. 로그인된 맥북에서는 `tests/node_modules/.bin/firebase deploy --only firestore:rules,database --project mini-bddfc`로도 올릴 수 있습니다.

## 5. 앱으로 출시할 때

지금 코드를 [Capacitor](https://capacitorjs.com)로 감싸면 아이폰과 안드로이드 앱이 됩니다. 그 전에 할 일:

- 글꼴을 Google Fonts에서 받지 않고 앱 안에 넣기
- 채팅의 신고, 차단, 욕설 거르기
- 개발용 Firebase 프로젝트를 따로 만들어 실제 순위와 나누기
- 개인정보 처리방침 만들기 (닉네임, 점수, 익명 계정)

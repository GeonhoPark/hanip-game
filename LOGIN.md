# 로그인 켜는 순서

로그인 기능은 `js/config.js`의 `login`이 `null`인 동안 꺼져 있습니다. 아래를 마치고 값을 넣으면 켜집니다.
비밀값 세 개(카카오 클라이언트 시크릿, Firebase 열쇠 파일, ID_SALT)는 **채팅, 저장소, 메모에 적지 않습니다.** Cloudflare에만 넣습니다.

## 1. 구글 로그인 켜기 (2분)

1. [Firebase 콘솔 > Authentication > 로그인 방법](https://console.firebase.google.com/project/mini-bddfc/authentication/providers)을 엽니다.
2. **새 제공업체 추가 > Google > 사용 설정**을 켜고, 지원 이메일을 고르고 저장합니다. 이 이메일은 로그인 창에 보일 수 있습니다.
3. 같은 화면의 **설정 > 승인된 도메인**에 `mini-bddfc.web.app`이 있는지 봅니다.

## 2. 카카오 앱 만들기 (5분)

1. [카카오디벨로퍼스 콘솔](https://developers.kakao.com/console/app)에서 앱을 만듭니다. 이름은 `한입 게임`.
2. **카카오 로그인 > 사용 설정**을 ON으로, **카카오 로그인 > OpenID Connect**도 ON으로 바꿉니다.
3. **앱 > 플랫폼 키 > REST API 키**를 열고 **카카오 로그인 리다이렉트 URI**에 아래를 그대로 넣습니다. 끝의 `/`까지 같아야 합니다.

   ```
   https://mini-bddfc.web.app/
   ```

4. 같은 곳의 **REST API 키**는 공개되는 값이라 알려줘도 됩니다. **클라이언트 시크릿**은 알려주지 않습니다.

닉네임, 이메일 같은 동의항목은 켜지 않습니다. 비즈 앱도 필요 없습니다.

## 3. Firebase 열쇠 만들기 (3분)

카카오 확인 서버가 로그인 표를 만들 때만 쓰는, 아무 권한도 없는 열쇠입니다.

1. [Google Cloud > 서비스 계정](https://console.cloud.google.com/iam-admin/serviceaccounts?project=mini-bddfc)에서 **서비스 계정 만들기**, 이름은 `hanip-login`.
2. 권한(역할)은 **아무것도 고르지 않고** 완료합니다.
3. 만든 계정 > **키 > 키 추가 > 새 키 만들기 > JSON**. 내려받은 파일은 5번이 끝나면 지웁니다.

## 4. 보안 규칙 바꾸기

[Firestore 규칙](https://console.firebase.google.com/project/mini-bddfc/firestore/rules)에 `firestore.rules`의 글을 모두 붙여넣고 **게시**합니다.
게시한 뒤에는 로그인한 사람만 순위에 오르므로, 6번과 이어서 합니다.

## 5. 확인 서버 올리기 (Cloudflare 무료 요금제, 하루 10만 번)

[Cloudflare](https://dash.cloudflare.com/sign-up)에 가입하고, `server/wrangler.toml`의 `KAKAO_KEY`에 REST API 키를 넣은 다음 `server` 폴더에서 차례로 합니다.

```
npx --yes wrangler@4 login
npx --yes wrangler@4 deploy
npx --yes wrangler@4 secret put KAKAO_SECRET
npx --yes wrangler@4 secret put FIREBASE_KEY < ~/Downloads/내려받은파일.json
security add-generic-password -a hanip -s hanip-id-salt -w "$(openssl rand -hex 32)" && security find-generic-password -s hanip-id-salt -w | npx --yes wrangler@4 secret put ID_SALT
```

`ID_SALT`는 **딱 한 번만** 만듭니다. 바뀌면 카카오로 가입한 사람이 모두 새 사용자가 됩니다. Cloudflare에 넣은 값은 다시 볼 수 없어서 맥북의 키체인(`hanip-id-salt`)에도 남겨 둡니다. 서버를 새로 만들 때는 마지막 명령의 `&&` 뒤쪽만 실행해 같은 값을 넣습니다.

서버 주소: https://hanip-login.hanipgame.workers.dev

## 카카오 연결 끊기 소식 받기

누군가 카카오 설정에서 연결을 끊으면 카카오가 확인 서버에 알려주고, 서버가 그 사람의 순위, 기록, 한입타운, 친구, 계정을 지웁니다.
[카카오디벨로퍼스](https://developers.kakao.com/console/app/1711651)의 **앱 > 웹훅 > 계정 상태 변경 웹훅**에 아래 주소를 등록합니다.

```
https://hanip-login.hanipgame.workers.dev/kakao/events
```

`js/rules.js`(시즌), `js/social.js`(친구 자료), 게임 목록을 바꾸면 `server/worker.js`의 `GAMES`를 맞추고 확인 서버도 다시 올립니다: `npx --yes wrangler@4 deploy`

## 6. 켜기

1. `js/config.js`의 `login`에 REST API 키와 서버 주소를 넣습니다.
2. `privacy.html`의 문의처를 채웁니다.
3. `tests`에서 `npm test`, `npm run test:multi`를 돌리고 `npm run deploy`.

## 구조

- `js/account.js`: 로그인과 저장. `store`에 적힌 닉네임, 최고 기록, 한입타운이 바뀌면 2.5초 뒤 `users/<사용자 번호>`로 올립니다. 두 기기가 엇갈리면 서버의 한입타운이 이기고, 기록은 높은 쪽이 남습니다.
- `js/login.js`, `login.css`: 로그인 창과 내 정보 창.
- `server/worker.js`: 카카오 확인 서버. 아무것도 저장하지 않습니다.
- 카카오와 구글은 서로 다른 계정입니다. 나중에 이으려면 구글은 Firebase의 계정 연결로, 카카오는 확인 서버에 회원과 사용자 번호의 짝을 저장해서 할 수 있습니다.
- 함께 하기의 방은 로그인과 상관없이 기기마다 익명으로 들어갑니다. 그래서 Firebase의 익명 로그인은 끄지 않습니다.
- 한입타운 값 자체를 고쳐 보내는 것은 막지 않습니다. 한입타운 동전으로 남과 겨루게 되면 서버에서 계산해야 합니다.

## 관리자 페이지의 계정

관리자 페이지(`admin.html`)는 카카오, 구글과 상관없는 비밀번호 계정으로 들어갑니다. 회원가입 화면은 없고 Firebase 콘솔에서만 만듭니다.

1. Authentication → Sign-in method에서 **이메일/비밀번호**를 켭니다. (이메일 링크는 켜지 않습니다)
2. Authentication → Users → **사용자 추가**에서 `아이디@mini-bddfc.web.app`과 비밀번호를 적습니다. 관리자 페이지에서는 앞의 아이디만 적으면 됩니다.
3. 만든 계정의 번호(UID)를 Firestore의 `admins/<번호>` 문서와 Realtime Database의 `admins/<번호>`=`true`에 적습니다. 적지 않은 계정은 로그인해도 아무것도 볼 수 없습니다.

비밀번호를 잊었거나 바꾸려면 `tests`에서 `npm run admin:password -- 아이디`를 하고 새 비밀번호를 두 번 적습니다. 계정은 그대로라 3번을 다시 하지 않아도 됩니다. (비밀번호 칸은 한글을 받지 않으므로 영어, 숫자, 기호만 씁니다) 관리자를 빼려면 `admins`의 두 곳에서 지웁니다.

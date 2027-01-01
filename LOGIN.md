# 로그인 켜는 순서

로그인 기능은 `js/config.js`의 `login`이 `null`인 동안 꺼져 있습니다. 아래를 마치고 값을 넣으면 켜집니다.
비밀값 네 개(카카오 클라이언트 시크릿, 라인 채널 시크릿, Firebase 열쇠 파일, ID_SALT)는 **채팅, 저장소, 메모에 적지 않습니다.** Cloudflare에만 넣습니다.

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

확인 서버가 로그인 표를 만들 때 쓰는 열쇠입니다. 처음에는 아무 권한도 없고, 휴대폰 알림을 켤 때 알림 보내기 권한 하나만 줍니다(아래 '휴대폰 알림 켜기').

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

## 휴대폰 알림 켜기

친구 초대, 친구 신청, 고객센터 답변은 확인 서버의 `/push`가 보냅니다(`server/push.js`). 순서를 지켜야 합니다. 규칙보다 서버나 사이트가 먼저 바뀌면 문의 보내기와 탈퇴가 실패합니다.

1. `database.rules.json`을 게시합니다.
2. [Google Cloud > IAM](https://console.cloud.google.com/iam-admin/iam?project=mini-bddfc)에서 **액세스 권한 부여**를 누르고, 새 주 구성원에 서비스 계정 `hanip-login`의 메일 주소, 역할에 **Firebase Cloud Messaging API 관리자**를 골라 저장합니다. 알림 보내기만 할 수 있는 역할입니다. 소유자나 편집자는 주지 않습니다.
3. [Firebase Cloud Messaging API](https://console.cloud.google.com/apis/library/fcm.googleapis.com?project=mini-bddfc)가 사용 설정되어 있는지 봅니다.
4. `server` 폴더에서 `npx --yes wrangler@4 deploy`를 하고 사이트를 올립니다.
5. 앱 파일(build 8부터)에서만 받을 수 있습니다. 그 전에는 보낼 곳이 없어서 아무 일도 일어나지 않습니다.

보내지 못하면 Cloudflare 기록에 `push`로 시작하는 줄이 남습니다. `403`이나 `PERMISSION_DENIED`면 2번, `SERVICE_DISABLED`면 3번을 봅니다.

## 라인 로그인 켜기 (10분)

코드는 들어 있고, `js/config.js`의 `line.key`가 비어 있는 동안 단추가 나오지 않습니다. 가입, 약관 동의, 채널 만들기는 직접 합니다.

1. [LINE Developers 콘솔](https://developers.line.biz/console/)에 라인 계정으로 들어가 개발자 이름과 이메일을 적습니다.
2. **Create a new provider**를 누르고 이름을 적습니다. 로그인할 때 사용자에게 보이는 운영자 이름입니다. 채널은 나중에 다른 provider로 옮길 수 없습니다.
3. **Create a LINE Login channel**을 고르고 이렇게 적습니다.
   - Region to provide the service: **Japan** (만들 때만 고를 수 있습니다)
   - Channel name: `ひとくちゲーム` (LINE이라는 말은 넣을 수 없습니다)
   - App types: **Web app**
   - Privacy policy URL: `https://mini-bddfc.web.app/privacy_ja.html`, Terms of use URL: `https://mini-bddfc.web.app/terms_ja.html`
4. **LINE Login** 탭의 **Callback URL**에 아래를 그대로 넣습니다. 끝의 `/`까지 같아야 합니다.

   ```
   https://mini-bddfc.web.app/
   ```

5. **Basic settings**의 **Channel ID**는 공개되는 값이라 알려줘도 됩니다. `js/config.js`의 `line.key`와 `server/wrangler.toml`의 `LINE_KEY`에 똑같이 넣습니다.
6. 같은 화면의 **Channel secret**은 알려주지 않습니다. `server` 폴더에서 `npx --yes wrangler@4 secret put LINE_SECRET`을 하고 직접 붙여넣습니다.
7. 확인 서버를 올리고(`npx --yes wrangler@4 deploy`) 사이트를 올립니다. 처음에는 **Developing**이라 만든 사람만 로그인할 수 있습니다. 로그인과 탈퇴를 해 본 다음 **Published**로 바꿉니다. 되돌릴 수 없습니다.

- 라인은 사용자가 라인 설정에서 연결을 끊어도 알려주지 않습니다. 그래서 자료를 지우려면 게임에서 탈퇴해야 하고, 개인정보 안내에도 그렇게 적었습니다.
- 탈퇴하면 라인의 연결도 끊습니다. 채널을 만든 뒤 처음 탈퇴할 때 Cloudflare 기록에 `line 연결 끊기`가 남는지 확인합니다. 남으면 라인 쪽 연결만 남은 것이고 우리 자료는 지워집니다.
- 공식 라인 그림은 [버튼 안내](https://developers.line.biz/en/docs/line-login/login-button/)에서 받은 파일만 쓸 수 있어서 지금은 글만 있습니다.

## 6. 켜기

1. `js/config.js`의 `login`에 REST API 키와 서버 주소를 넣습니다.
2. `privacy.html`의 문의처를 채웁니다.
3. `tests`에서 `npm test`, `npm run test:multi`를 돌리고 `npm run deploy`.

## 구조

- `js/account.js`: 로그인과 저장. `store`에 적힌 닉네임, 최고 기록, 한입타운이 바뀌면 2.5초 뒤 `users/<사용자 번호>`로 올립니다. 두 기기가 엇갈리면 서버의 한입타운이 이기고, 기록은 높은 쪽이 남습니다.
- `js/login.js`, `login.css`: 로그인 창과 내 정보 창.
- `server/worker.js`: 카카오와 라인 확인 서버. 아무것도 저장하지 않습니다. `server/push.js`는 휴대폰 알림을 보냅니다.
- 카카오, 구글, 라인은 서로 다른 계정입니다. 나중에 이으려면 구글은 Firebase의 계정 연결로, 카카오는 확인 서버에 회원과 사용자 번호의 짝을 저장해서 할 수 있습니다.
- 함께 하기의 방은 로그인과 상관없이 기기마다 익명으로 들어갑니다. 그래서 Firebase의 익명 로그인은 끄지 않습니다.
- 한입타운 값 자체를 고쳐 보내는 것은 막지 않습니다. 한입타운 동전으로 남과 겨루게 되면 서버에서 계산해야 합니다.

## 관리자 페이지의 계정

관리자 페이지(`admin.html`)는 카카오, 구글과 상관없는 비밀번호 계정으로 들어갑니다. 회원가입 화면은 없고 Firebase 콘솔에서만 만듭니다.

1. Authentication → Sign-in method에서 **이메일/비밀번호**를 켭니다. (이메일 링크는 켜지 않습니다)
2. Authentication → Users → **사용자 추가**에서 `아이디@mini-bddfc.web.app`과 비밀번호를 적습니다. 관리자 페이지에서는 앞의 아이디만 적으면 됩니다.
3. 만든 계정의 번호(UID)를 Firestore의 `admins/<번호>` 문서와 Realtime Database의 `admins/<번호>`=`true`에 적습니다. 적지 않은 계정은 로그인해도 아무것도 볼 수 없습니다.

비밀번호를 잊었거나 바꾸려면 `tests`에서 `npm run admin:password -- 아이디`를 하고 새 비밀번호를 두 번 적습니다. 계정은 그대로라 3번을 다시 하지 않아도 됩니다. (비밀번호 칸은 한글을 받지 않으므로 영어, 숫자, 기호만 씁니다) 관리자를 빼려면 `admins`의 두 곳에서 지웁니다.

## 스토어 심사용 아이디

Google Play에서 심사하는 사람이 로그인 뒤의 화면(순위, 친구, 채팅)을 볼 수 있게 아이디와 비밀번호로 들어가는 계정을 하나 둡니다. 내 정보 창 아래의 **심사용 로그인 (App review)**으로 들어갑니다.

- 아이디는 `review`, 계정 번호(UID)도 `review`입니다. 계정 번호는 서버에서만 정할 수 있어서 다른 사람이 이 자리를 차지할 수 없습니다. 보안 규칙은 이 번호만 보통 회원과 똑같이 받아 주고, 다른 비밀번호 계정은 막습니다.
- 비밀번호는 `tests`에서 `npm run review:password`로 정합니다. 계정이 없으면 만듭니다. 바꾸면 Play Console의 로그인 세부정보도 함께 고칩니다.
- 이 계정으로 탈퇴하면 기록은 모두 지워지고 로그인만 남습니다. 다음 심사에도 써야 하기 때문입니다.
- 출시한 뒤에도 업데이트할 때마다 심사에 쓰이므로 지우지 않습니다.

## 처음 로그인할 때의 확인

휴대폰마다 처음 한 번 "만 14세 이상", "이용약관 동의", "개인정보 안내 확인"을 직접 누릅니다(`js/login.js`의 `first`). 누른 기록은 그 휴대폰의 `agreed`에 날짜로 남고, 탈퇴하면 지워집니다. 약관이나 안내문이 크게 바뀌어 다시 물어야 하면 `js/account.js`의 `AGREE` 날짜를 올립니다. 광고나 이벤트 알림을 넣게 되면 선택 동의를 따로 받습니다.

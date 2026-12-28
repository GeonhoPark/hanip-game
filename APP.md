# 안드로이드 앱

웹과 같은 게임 파일을 앱(Capacitor)에 담는다. TWA가 아니라서 Doply 테스트에 맡길 수 있다. 앱 이름은 `한입 게임`, 고유 이름은 `com.hanipgame.app`이고 고유 이름은 한 번 올리면 바꿀 수 없다.

## 구조
- `app/www.js`: 게임 파일을 `app/www`로 모은다. `app/fonts`: 앱에 담는 글꼴(`node fonts.js`로 다시 받는다)
- `js/native.js`: 앱에서만 켜지는 연결(구글 로그인, 공유, 뒤로 가기). `tests/app.js`가 확인한다
- `app/capacitor.config.json`: 앱은 담아 둔 파일을 공식 주소(`mini-bddfc.web.app`)인 것처럼 연다. 그래서 카카오 로그인과 초대 링크가 웹과 똑같이 돈다
- `app/android/.../KakaoTalkPlugin.java`: 카카오 로그인 화면에서 카카오톡을 연다
- 앱의 게임은 웹에 올려도 바뀌지 않는다. 고친 것을 앱에도 넣으려면 새 파일을 플레이스토어에 올려야 한다. `TOGETHER`를 올리면 예전 앱과 웹은 같은 방에 못 들어가니 앱도 함께 올린다

## 만들기
Node 24 이상, 자바 21, Android SDK(`~/Library/Android/sdk`)가 필요하다. 새로 받은 저장소면 `app`에서 `npm ci`를 먼저 한다.

    export PATH=/opt/homebrew/opt/node@26/bin:$PATH JAVA_HOME=/opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home ANDROID_HOME=$HOME/Library/Android/sdk

- 시험용: `npm --prefix app run apk` → `app/android/app/build/outputs/apk/debug/app-debug.apk`
- 스토어용: `app/package.json`의 `build`를 1 올리고 `npm --prefix app run aab` → `app/android/app/build/outputs/bundle/release/app-release.aab`

## 서명 열쇠
`~/projects/hanip-keys`에 있다(`upload.jks`, `upload.properties`). 저장소에 넣지 않는다. 다른 곳에 한 벌 더 보관한다. 잃어버리면 Play Console에서 새 열쇠로 바꿔 달라고 해야 한다.

첫 파일을 올리면 구글이 앱에 다시 서명한다. **Play Console의 앱 서명 화면에 나오는 SHA-1과 SHA-256을 Firebase의 안드로이드 앱에 더해야** 플레이스토어에서 받은 앱에서 구글 로그인이 된다(`firebase apps:android:sha:create`).

## 스토어 등록정보
그림은 `app/store`에 있다(`node store/shots.js`로 다시 만든다). 아이콘 `icon.png`, 대표 그림 `feature.png`, 휴대전화 스크린샷 `1-home.png`부터 `8-games.png`까지.

**앱 이름**: 한입 게임

**간단한 설명**: 두부, 김밥, 만두가 주인공! 짧게 즐기는 3D 미니게임과 나만의 농장

**자세한 설명**:

    한 판에 1분! 귀여운 음식 친구들과 노는 3D 미니게임 모음이에요.

    ■ 골라 하는 미니게임
    · 셰프는 바로 너! : 칼을 옮겨 두부를 썰어요
    · 두부 살려! : 셰프의 칼질을 피해 버텨요
    · 김밥 말이 런 : 굴러가며 재료를 모아 김밥 한 줄을 완성해요
    · 한입 팡 : 같은 음식을 맞춰 터뜨려요
    · 한입 톡톡 : 음식 방울을 쏘아 떨어뜨려요
    · 팬케이크 쌓기, 새우 점프, 만두 밀치기, 냉장고 습격도 있어요

    ■ 친구와 함께
    방을 만들고 링크를 보내면 최대 8명까지 같이 할 수 있어요.

    ■ 나만의 농장
    작물을 심고 거두며 농장을 꾸며요. 바다에서 낚시도 하고, 친구 농장에도 놀러 가요.

    ■ 부담 없이
    로그인하지 않아도 게임과 농장을 즐길 수 있어요. 로그인하면 기록과 농장이 저장되고 순위에 도전할 수 있어요.

## Play Console 질문에 적을 답
지금 앱 기준이다. 광고나 결제를 넣으면 다시 답해야 한다.

| 질문 | 답 |
|---|---|
| 앱 또는 게임 / 무료 또는 유료 | 게임 / 무료 |
| 카테고리 | 아케이드 |
| 개인정보처리방침 | https://mini-bddfc.web.app/privacy.html |
| 계정 삭제 주소 | https://mini-bddfc.web.app/privacy.html#keep |
| 앱 액세스 권한 | 일부 기능 제한됨. "게임과 농장은 로그인 없이 됩니다. 온라인 순위와 친구 기능은 본인의 Google 계정으로 로그인하면 볼 수 있습니다" |
| 광고 | 없음 |
| 타겟층 | 13~15세, 16~17세, 18세 이상 (로그인은 만 14세부터라서 어린이는 고르지 않는다) |
| 콘텐츠 등급 | 게임. 만화 같은 가벼운 폭력(칼로 두부 썰기) 있음. 사용자끼리 채팅 있음, 신고와 가리기 있음. 피, 성적 내용, 욕설, 도박, 약물, 위치 공유, 결제 없음 |
| 광고 ID | 사용하지 않음 |
| 뉴스, 금융, 건강, 정부 앱 | 모두 아님 |

**데이터 보안**: 수집함, 다른 회사와 공유하지 않음, 보낼 때 암호화함, 삭제 요청 가능

| 종류 | 필수인가 | 왜 |
|---|---|---|
| 이름, 이메일 (구글로 로그인할 때만) | 선택 | 계정 관리 |
| 사용자 ID (로그인 번호, 닉네임) | 선택 | 계정 관리, 앱 기능 |
| 사진 주소 (구글 프로필, 로그인할 때만) | 선택 | 계정 관리 |
| 앱 안의 메시지 (방 채팅, 고객센터 문의) | 선택 | 앱 기능 |
| 게임 기록, 농장 (기타 사용자 제작 콘텐츠) | 선택 | 앱 기능 |
| 앱 활동 (방문 수, 판 수) | 필수 | 분석 |
| 앱 활동 (친구에게 보이는 접속 상태, 로그인할 때만) | 선택 | 앱 기능 |
| 비정상 종료 기록, 진단 | 필수 | 분석 |

## 올리는 순서
1. Play Console에서 앱 만들기 → 위의 답과 그림으로 대시보드의 "앱 설정"을 모두 마친다
2. 비공개 테스트(Alpha) → 국가에 **대한민국** 추가 → 테스터에 Doply 목록과 가족, 친구 추가
3. 새 버전 만들기 → `app-release.aab` 올리기 → 검토 보내기
4. 앱 서명 화면의 SHA-1, SHA-256을 Firebase에 더하기
5. "검토 중"이 사라지면 Doply에 `com.hanipgame.app`으로 등록하기
6. 14일 안에 2~3일 간격으로 두 번 넘게 새 버전 올리기, 받은 의견과 고친 것을 적어 두기
7. 14일이 지난 뒤, 18일이 되기 전에 프로덕션 신청하기

다음 앱 파일을 만들 때 확인: `index.html`에 보안 정책(Content-Security-Policy)이 생겼다. 앱에서 화면이 열리는지, 구글과 카카오 로그인, 함께 하기가 되는지 실제 기기에서 한 번 본다.

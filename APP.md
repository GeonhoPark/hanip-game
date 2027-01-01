# 안드로이드 앱

웹과 같은 게임 파일을 앱(Capacitor)에 담는다. TWA가 아니라서 Doply 테스트에 맡길 수 있다. 앱 이름은 `한입 게임`, 고유 이름은 `com.hanipgame.app`이고 고유 이름은 한 번 올리면 바꿀 수 없다.

## 구조
- `app/www.js`: 게임 파일을 `app/www`로 모은다. `app/fonts`: 앱에 담는 글꼴(`node fonts.js`로 다시 받는다)
- `js/native.js`: 앱에서만 켜지는 연결(구글 로그인, 공유, 뒤로 가기). `tests/app.js`가 확인한다
- `js/notify.js`: 휴대폰 알림(작물, 출석). 앱을 내릴 때 휴대폰에 시각을 맡기고 다시 열면 거둔다. 서버로 보내는 것이 없어서 데이터 보안 답변은 그대로다. 처음에는 꺼져 있고 밤 9시~아침 8시에는 울리지 않는다. `tests/notify.mjs`, `tests/app.js`가 확인한다
- `js/push.js`: 서버가 보내는 알림(친구 초대, 친구 신청, 문의 답변). 보내는 쪽은 `server/push.js`이고 켜는 순서는 `LOGIN.md`에 있다. 로그인한 사람이 켠 것만 받는다. `app/android/app/google-services.json`은 공개되는 값이라 저장소에 둔다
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

첫 파일을 올리면 구글이 앱에 다시 서명한다. **Play Console의 앱 서명 화면에 나오는 SHA-1과 SHA-256을 Firebase의 안드로이드 앱에 더해야** 플레이스토어에서 받은 앱에서 구글 로그인이 된다(`firebase apps:android:sha:create`). 2026-12-30에 끝냈다: 구글의 서명 열쇠는 세 벌(기존, 양자 내성, 이전)이라 SHA-1 3개와 SHA-256 3개를 모두 더했다. 열쇠를 바꾸지 않는 한 다시 할 일은 없다. 값은 Play Console의 "Google Play로 보호됨 → 앱 서명"에 있다.

## 스토어 등록정보
그림은 `app/store`에 있다(`tests`에서 아이콘은 `node mock/icon.js`, 대표 그림은 `node mock/icon.js feature`, 스크린샷은 `node mock/icon.js store`로 다시 만든다. 앱 아이콘은 지금 겨울 그림이고, 봄이 되면 `node mock/icon.js spring`으로 바꾼 뒤 새 앱 파일을 올린다). 아이콘 `icon.png`, 대표 그림 `feature.png`, 휴대전화 스크린샷 `1-home.png`부터 `8-games.png`까지.

**앱 이름**: 한입 게임

**간단한 설명**(80자까지): 두부, 김밥, 붕어빵이 주인공! 한 판에 1분, 귀여운 3D 미니게임 14가지와 나만의 한입타운

**자세한 설명**(4000자까지):

    귀여운 음식 친구들과 노는 3D 미니게임 모음, 한입 게임!
    잠깐 비는 시간에 한 판, 친구와 모여서 또 한 판 즐겨 보세요.

    ■ 골라 먹는 미니게임 14가지
    · 한입 레이스 : 캐릭터와 탈것을 고르고 코너마다 미끄러지며 달려요. 맵이 일곱 개!
    · 한입 비행대 : 붕어빵이 팥알을 쏘며 하늘을 지켜요. 스무 스테이지마다 다른 대장이 기다려요
    · 두부 살려! : 셰프의 칼질을 피해 버텨요
    · 셰프는 바로 너! : 이번엔 내가 셰프, 두부를 썰어요
    · 만두 밀치기 : 통통 부딪쳐 찜기 밖으로 밀어내요
    · 냉장고 습격 : 셰프가 돌아보면 멈춰요!
    · 한입 팡 : 같은 음식 셋을 나란히 맞춰 터뜨려요
    · 한입 톡톡 : 국자로 톡 던져 같은 방울을 붙여요
    · 한입 도시락 : 칸마다 빈틈없이 음식을 담아요
    · 한입 초밥 : 벨트에서 같은 초밥 셋을 모아 손님께 드려요
    · 한입 뭉치기 : 같은 음식을 뭉쳐 점점 크게 만들어요
    · 김밥 말이 런, 팬케이크 탑, 새우튀김 점프도 있어요

    ■ 친구와 함께
    방을 만들고 링크를 보내면 최대 8명까지 같이 놀 수 있어요.

    ■ 나만의 한입타운
    작물을 심고 거두며 마을을 꾸며요. 바다에서 낚시도 하고, 친구의 한입타운에도 놀러 가요.

    ■ 모으는 재미
    퀘스트와 출석체크로 동전을 모으고, 캐릭터에게 새 스킨을 입혀 보세요.

    ■ 부담 없이
    로그인하지 않아도 게임과 한입타운을 즐길 수 있어요. 로그인하면 기록과 한입타운이 저장되고 순위에 도전할 수 있어요.

## Play Console 질문에 적을 답
지금 앱 기준이다. 광고나 결제를 넣으면 다시 답해야 한다.

| 질문 | 답 |
|---|---|
| 앱 또는 게임 / 무료 또는 유료 | 게임 / 무료 |
| 카테고리 | 아케이드 |
| 개인정보처리방침 | https://mini-bddfc.web.app/privacy.html |
| 계정 삭제 주소 | https://mini-bddfc.web.app/privacy.html#keep |
| 로그인 세부정보(예전 이름: 앱 액세스) | 예. 이름 `Test account`, 아이디 `review`, 비밀번호는 `npm run review:password`로 정한 것(저장소에 적지 않는다), 아래 영어 안내를 붙여 넣는다 |
| 광고 | 없음 |
| 타겟층 | 13~15세, 16~17세, 18세 이상 (로그인은 만 14세부터라서 어린이는 고르지 않는다) |
| 콘텐츠 등급 | 게임. 만화 같은 가벼운 폭력(칼로 두부 썰기) 있음. 사용자끼리 채팅 있음, 신고와 가리기 있음. 피, 성적 내용, 욕설, 도박, 약물, 위치 공유, 결제 없음 |
| 광고 ID | 사용하지 않음 |
| 뉴스, 금융, 건강, 정부 앱 | 모두 아님 |

**로그인 세부정보의 영어 안내**

    No login is needed for the games and Hanip Town. Tap "건너뛰기" (Skip) on the first screen, then PLAY.
    Login is only for online rankings, friends and chat. To log in with the ID above:
    1. Tap the profile picture at the top left of the home screen.
    2. Tap "심사용 로그인 (App review)" at the bottom.
    3. Enter the ID and password above and tap "로그인 (Sign in)".
    4. If asked, type any nickname.
    There are no payments, ads or 2-step verification.

**데이터 보안**: 수집함, 다른 회사와 공유하지 않음, 보낼 때 암호화함, 삭제 요청 가능

| 종류 | 필수인가 | 왜 |
|---|---|---|
| 이름, 이메일 (구글로 로그인할 때만) | 선택 | 계정 관리 |
| 사용자 ID (구글·카카오·라인 로그인 번호, 닉네임) | 선택 | 계정 관리, 앱 기능 |
| 사진 주소 (구글 프로필, 로그인할 때만) | 선택 | 계정 관리 |
| 앱 안의 메시지 (방 채팅, 고객센터 문의) | 선택 | 앱 기능 |
| 게임 기록, 한입타운 (기타 사용자 제작 콘텐츠) | 선택 | 앱 기능 |
| 앱 활동 (방문 수, 판 수) | 필수 | 분석 |
| 앱 활동 (친구에게 보이는 접속 상태, 로그인할 때만) | 선택 | 앱 기능 |
| 비정상 종료 기록, 진단 | 필수 | 분석 |
| 기기 또는 기타 ID (함께 하기의 임시 번호, build 8부터 알림용 번호) | 선택 | 앱 기능 |

## 올리는 순서
1. Play Console에서 앱 만들기 → 위의 답과 그림으로 대시보드의 "앱 설정"을 모두 마친다
2. 비공개 테스트(Alpha) → 국가에 **대한민국** 추가 → 테스터에 Doply 목록과 가족, 친구 추가
3. 새 버전 만들기 → `app-release.aab` 올리기 → 검토 보내기
4. 앱 서명 화면의 SHA-1, SHA-256을 Firebase에 더하기
5. "검토 중"이 사라지면 Doply에 `com.hanipgame.app`으로 등록하기
6. 14일 안에 2~3일 간격으로 두 번 넘게 새 버전 올리기, 받은 의견과 고친 것을 적어 두기
7. 14일이 지난 뒤, 18일이 되기 전에 프로덕션 신청하기

build 6(1.0.5, 2026-12-30): 에뮬레이터에서 화면, 순위, 로그인 창, 새 아이콘을 확인했다. 구글·카카오·라인 로그인과 함께 하기는 실제 기기에서 한 번 본다. 라인은 채널을 Published로 바꿔야 다른 사람도 로그인된다.

build 7(1.0.6, 2026-12-30): 심사용 로그인을 넣고 로그인 창의 개인정보 안내 링크를 고쳤다. 스토어에는 이 파일부터 올린다. 심사용 로그인은 보안 규칙(firestore.rules, database.rules.json)을 게시해야 된다.

build 8(1.0.7, 2026-12-30): 휴대폰 알림(작물, 출석, 친구 초대, 친구 신청, 문의 답변). 에뮬레이터에서 허락 창, 알림이 뜨는 것, 작은 그림, 눌러서 열기(앱이 떠 있을 때와 꺼져 있을 때)를 확인했다. 서비스 계정에 역할을 주고, 실제 서버가 보낸 문의 답변 알림이 오는 것까지 확인했다. 친구 초대와 신청은 실제 기기 두 대로 한 번 본다. 스토어에는 첫 검토가 끝난 뒤 올리고, 그때 데이터 보안의 답을 다시 본다.

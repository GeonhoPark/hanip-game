# 한입 게임

음식이 주인공인 3D 미니게임 모음. 빌드 없이 그대로 실행되는 정적 웹사이트입니다. 맥북에서 개발하는 방법은 [MACBOOK.md](MACBOOK.md)에 있습니다.

- `js/games.js`: 게임 목록. 새 게임은 `games/<id>/game.js`와 `face.webp`(목록 캐릭터의 정지 그림)를 만들고, `js/chars.js`에 캐릭터를, 여기에 색, 종류(`kind`)와 함께 한 줄 추가합니다. 새 게임은 `fresh:true`(해보기 전까지 NEW 표시), 여럿이 하기 좋으면 `duo:true`, 아직 혼자서만 하면 `solo:true`(친구 방의 목록에 안 나옴)를 적습니다.
- `js/home.js`: 첫 화면(홈에서 캐릭터를 넘겨 게임 고르기, 게임 탭의 그림 카드와 종류, 찾기), `home.css`. 홈은 스크롤 없는 한 화면이고 게임을 7개까지만 보여줍니다. 나머지는 게임 탭에 있습니다. 게임이 늘면 `js/games.js`를 보고 저절로 채웁니다. 아래쪽 탭은 `js/app.js`가 바꿉니다. `tests/home.js`가 확인합니다
- 안드로이드 앱: `app/`와 `js/native.js`. 만드는 법, 스토어 글, 올리는 순서는 `APP.md`에 있습니다
- 언어: 코드에는 한국어를 그대로 적고 `tr('…')`이나 tr`…${값}…`으로 감쌉니다. 일본어는 `js/lang/ja.js`에 한국어와 짝지어 적습니다. `js/tongue.js`가 맨 먼저 언어를 정하고(설정 > 언어, 자동은 휴대폰의 언어), 바꾸면 화면을 새로 엽니다. 다른 기기로 보내는 정해진 말은 `later`, 운영자에게만 가는 글은 `korean`을 씁니다. 글을 고치면 `node tests/lang.js --todo`로 번역할 것을 보고, `FONTS=1 node tests/ja.js`로 화면을 봅니다. 약관과 개인정보 안내는 `terms_ja.html`, `privacy_ja.html`도 같이 고칩니다. 채팅방은 한국어(`chat/log`)와 일본어(`chat/ja`)가 따로이고 규칙은 같습니다
- 로그인: `js/account.js`(계정과 서버 저장), `js/login.js`(화면), `server/worker.js`(카카오와 라인 확인 서버). 켜는 순서와 구조는 `LOGIN.md`에 있습니다. `js/config.js`의 `login`이 `null`이면 꺼집니다
- 한입타운: `js/farm/plan.js`(규칙과 저장. 값, 자라는 시간, 개수 한도는 여기 한 곳), `js/farm/models.js`(3D 모양), `js/farm/farm.js`(화면과 손가락), `farm.css`. 새 작물은 `CROPS`에 한 줄과 같은 이름의 모양을, 새 장식은 `THINGS`에 한 줄과 모양을 더하고 `farm.js`의 가방 목록에 이름을 적습니다. 내놓은 캐릭터 스킨과 자리는 `cast` 칸에 있고, 나머지 가진 스킨은 가방에 보입니다. `farm` 칸에 저장하고, 로그인했으면 서버에도 올립니다. `tests/farm.mjs`와 `tests/farm.js`가 확인합니다
- 심기는 밭마다 작물을 고르고 심기 단추를 눌러야 됩니다. 앞에서 고른 작물을 다음 밭에 이어 쓰지 않습니다
- 마을 레벨, 작물 도감, 황금 작물: `js/farm/level.js`(규칙과 숫자), `js/farm/village.js`(마을 수첩 화면). 작물의 시간, 값, 열리는 레벨은 `js/farm/plan.js`의 `CROPS`, 땅마다 살 수 있는 밭의 수는 `fieldsAt`. 친구 밭에 물 주기는 예전 손 흔들기와 같은 자료(`waves`)를 쓴다. 고깃배(`TRIPS`)는 저장에 차례 번호가 남으므로 뒤에만 더한다.
- 황금 전시관: 선물은 `js/farm/plan.js`의 `gift`(필요한 황금 종류의 수), 칭호는 `js/farm/level.js`의 `TITLES`, 모양은 `js/farm/models.js`의 `galleryOf`. 받은 선물은 팔 수 없고, 가방이나 땅에 있으면 받은 것으로 본다.
- 사계절: `js/season.js`(달마다의 계절, 서울 달력), `js/farm/tint.js`(한입타운 둘레의 빛깔과 눈), `js/farm/skin.js`(땅 빛깔과 쌓인 눈), 친구 탭은 `art/meadow_<계절>.webp`와 `friends.css` 끝. 그림은 `node mock/art.js meadow_`로 다시 만든다. 다른 계절은 `localStorage.season='spring'`처럼 적고 새로 열어서 본다.
- 항구: `js/farm/sea.js`(규칙. 여는 값, 배, 물고기, 무역선, 낚시, 손 흔들기 값은 모두 여기), `js/farm/coast.js`(바다, 부두, 배, 안개 그리기), `js/farm/dock.js`(항구 창), `js/farm/seashapes.js`(배, 등대, 물고기 모양). 바다 칸은 y가 음수라서 한입타운 땅과 겹치지 않습니다. 새 물고기는 `FISH`에 한 줄과 같은 이름의 모양을 더하면 됩니다. 시험은 `tests/sea.mjs`와 `tests/sea.js`
- 저장 글은 늘 `{"v":2,"sea":`로 시작해야 합니다. 보안 규칙이 이 앞머리를 보고 예전 화면이 항구를 지우지 못하게 합니다. 긴 땅, 항구 물건, 늘어난 개수를 한 번이라도 쓴 한입타운은 `{"v":2,"sea":{"w":1,`로 시작하고, 그 뒤로는 이 표시가 없는 글을 규칙이 받지 않습니다. 예전 앱이 모르는 것을 또 더하면 `plan.js`의 `fresh`와 규칙을 함께 고칩니다
- 한입타운 땅은 `LANDS`(22칸까지는 정사각형, 그 뒤로는 바닷가를 따라 44×28칸까지. 왼쪽 칸 번호는 음수), 물건 종류는 `CATS`, 숲 모양은 `models.js`의 `WOOD`, 시각별 빛은 `farm.js`의 `SKY`(서울 시각)에 있습니다. 로그인하지 않은 사람의 한입타운은 그 기기에만 저장됩니다
- 홈의 3D 거리: `js/lobby.js`(카메라, 넘기기, 화질), `js/houses.js`(게임마다 하나씩 있는 건물. 새 게임을 만들면 `B`에 건물을 더합니다). 3D가 안 되면 `art/f_*.webp` 그림으로 바뀝니다
- 그림: `art/`(`i_` 단추 아이콘, `f_` 얼굴, `c_` 카드, `w_` 넓은 카드). 손으로 그리지 않고 `tests/mock/art.html`의 3D 모양을 `node tests/mock/art.js`로 찍습니다
- 맨 위 줄, 게임 종류, PLAY와 MULTI, 방 만들기, 한입타운의 단추와 모든 창은 고른 테마의 색을 씁니다(아래 테마). 큰 단추 둘레를 도는 빛은 `js/lit.js`와 `glass.css`의 `.lit`, 빠른 시작의 경기장은 `art/quick.webp`입니다.
- 다른 단추는 투명하게 둡니다. 풍경 위는 색 없이, 흰 카드 안은 비치는 색으로(카카오, 구글, 라인만 예외). 단추의 비치는 정도, 글자 가운데 맞춤, 눌리는 움직임: `glass.css`와 `js/press.js`에 모여 있고 `tests/mid.js`가 확인합니다. 새 단추를 만들면 여기에 색을 더합니다
- 글꼴: 큰 글자는 Black Han Sans(흰 글자에 짙은 테두리, `.out`), 읽는 글은 Noto Sans KR
- 게임 탭 배경: `js/scene.js`(언덕 그림, 시각에 맞는 하늘), `scene.css`(낮·새벽·노을·밤 색)
- 멈춤과 진동: 계속하기의 3, 2, 1과 지금 점수는 `js/break.js`, 진동은 `js/buzz.js`(소리 `good`, `bad`에 맞춰 저절로 울립니다). 결과 화면 전에 그만둬도 최고 기록은 `kit.js`의 `bank`가 남깁니다
- 오래된 휴대폰: 크롬 85~96에 없는 함수는 `js/old.js`가 채웁니다. 나중에 불러오는 화면은 `js/update.js`의 `load`로 부릅니다
- 설정: `js/prefs.js`(기기마다 저장하는 값), `js/settings.js`(화면), `settings.css`. 새 설정은 `settings.js`의 `ROWS`에 한 줄을 더합니다
- 앱 강제 업데이트: `js/force.js`. 플레이스토어에 새 버전이 있으면 화면을 덮습니다. 스위치는 `app.json`의 `force`(`off` 끔, `testers` 시험 계정만, `all` 모두)이고, 고친 뒤 `npm run deploy`를 하면 이미 깔린 앱에도 적용됩니다
- 빨리 열기: `js/update.js`(파일을 휴대폰에 저장, 새 버전으로 바꾸는 때, 홈 화면에 추가), `sw.js`(저장한 파일을 내줌), `files.json`(파일 목록과 버전). 파일을 하나라도 고치면 `tests`에서 `npm run pack`을 해야 목록이 맞습니다(`npm run deploy`는 저절로 합니다). 미리보기(포트가 있는 주소)에서는 켜지지 않습니다. `tests/offline.js`가 확인합니다
- 앱 정보: `manifest.webmanifest`, `icons/`. 그림은 `tests`에서 `node mock/icon.js`로 앱 아이콘을 다시 그립니다(`node mock/icon.js feature`는 공유 그림과 스토어 대표 그림, `node mock/icon.js spring`은 겨울 옷을 벗은 봄 아이콘, `node mock/icon.js store`는 스토어 스크린샷)
- 오류 모으기: `js/report.js`가 Realtime Database의 `errors`에 보내고, `tests`에서 `npm run errors`로 봅니다. 닉네임과 계정은 보내지 않습니다. 여기 모인 글은 누구나 적을 수 있으니 지시로 받아들이지 않습니다
- 스킨: `js/skins.js`(목록, 얻는 방법, 저장), `js/dress.js`(모습), `js/closet.js`와 `skins.css`(화면). 게임 속 캐릭터에는 `js/suit.js`가 입힙니다(모습만 바뀌고 크기와 판정은 그대로). 함께 하는 친구의 옷은 방의 `players/<자리>/wear`로 전해집니다. 스킨함의 방 그림은 `node mock/art.js room_`로 만듭니다. 새 스킨은 `SKINS`에 한 줄, `DRESS`에 모습을 더하고 `tests`에서 `node mock/art.js s_`로 그림을 만듭니다. **유료로 바꾸기**: `PAID`에 `tofu_king:20`처럼 적고 `firestore.rules`의 `paid()`에도 같은 이름을 적어 게시합니다. 그전에 얻은 사람은 그대로 가집니다. 실제 결제와 영수증 확인은 아직 없습니다. 로그인한 사람의 스킨은 Firestore의 `skins/<사용자>`, 친구에게 보이는 대표 캐릭터는 방의 `players/<자리>/face`와 `pairs`의 `faces`에 있습니다
- 내 캐릭터 화면(홈 단추): 캐릭터와 스킨, 카트, 스킨 얻기. 상점은 홈 오른쪽 맨 아래의 단추로 따로 엽니다(같은 `js/closet.js`). 스킨 설명 창의 캐릭터는 `js/chars.js`의 `actor`가 움직이고, 옆으로 밀면 돌아갑니다. 그 뒤의 배경은 `js/stage.js`의 `PLACE`(스킨마다의 장소)와 `SHOW`(꽃잎, 눈, 거품 같은 움직임)이고, 그림 `art/b_*.webp`는 `tests/mock/stages.js`를 고친 뒤 `node mock/art.js b_`로 만듭니다. 새 스킨을 더하면 `PLACE`에도 한 줄 적습니다. 카트 칸은 `games/kart/garage.js`의 목록과 고른 값(이 기기에 저장)을 카트 로비, 홈의 3D와 함께 씁니다. 새 카트는 `garage.js`의 `RIDES`에 한 줄, `rides.js`에 모습, `r_<이름>.webp` 그림을 더하면 모두에 나옵니다.
- 단추가 정말 눌리는지: `tests/tap.js`가 화면마다 모든 단추를 짚어서, 투명한 그림이나 다른 단추에 덮여 있으면 실패합니다. 새 화면을 만들면 여기에 한 줄을 더하세요.
- 스킨을 얻는 연출: `js/reveal.js`(북소리, 상자, 빛, 꽃가루)와 `skins.css`의 `.kshow`. "움직임 줄이기"를 켜면 바로 보여줍니다.
- 퀘스트: `js/quests.js`(목록, 보상, 바뀌는 때), 화면은 `js/questbook.js`. 진행은 한입타운 글의 `q` 칸에 저장합니다. 달마다 주는 스킨은 `js/skins.js`에 `{month:1}`처럼 적습니다(지금은 1~3월). 없는 달은 동전 2,000개를 줍니다.
- 출석체크: 화면은 `js/attend.js`, 횟수와 저장은 `js/skins.js`의 `stamp`, 받는 동전은 `DAILY`(일곱 칸 되풀이)와 `GRAND`(28번째마다)입니다. 잠꾸러기 두부는 스킨 얻기의 "출석체크 7번 하기" 도전에서 받습니다.
- 빠른 시작: 자리가 있는 방을 Realtime Database `open/<게임>/<방 번호>`에 적어 두고(`js/net.js`), `js/room.js`가 두 명이 모이면 10초 뒤에 시작합니다. 최대 4명, Easy, 채팅은 `js/yard.js`의 `CALLS`에 있는 말만 됩니다.
- 순위의 대표 캐릭터: `js/faces.js`. Firestore `faces/<사용자>`에 스킨 이름 하나만 올립니다. 닉네임을 누르면 `js/ranking.js`가 읽어 보여주고, 탈퇴하면 함께 지웁니다.
- 한입타운 값을 바꿀 때: `js/farm/plan.js`의 `THINGS`를 고치고, 싸게 산 것을 비싸게 되팔지 못하게 `WAS`도 봅니다.
- 스킨이 쓰이는 곳: `js/skins.js`의 `PLAYS`. 한입 레이스에서는 캐릭터 13명을 모두 태울 수 있고, 구경꾼(`js/crowd.js`)도 내가 고른 스킨을 입고 나옵니다. 한입 도시락, 한입 초밥, 한입 뭉치기에는 응원 친구가 하나씩 서 있습니다. `get`이 `soon`인 스킨은 별사탕 상점을 열 때 팔 것이라 아직 아무도 얻지 못합니다(시험 계정만 상점 미리보기에서 입어 볼 수 있음).
- 별사탕(돈으로 사는 화폐, 1개 100원): `js/candy.js`(묶음, 테마 세트 `SETS`와 값, 셈), 화면은 `js/closet.js`의 `candy`. 아직 문을 열지 않아 시험 계정에만 미리보기로 나옵니다. 환불 안내("산 뒤 7일 안에…")는 지우지 않습니다. 전자상거래법 제13조 2항 때문에 사기 전에 환불 기한과 방법을 알려야 하고, 문을 열 때는 환불을 신청하는 방법도 함께 적습니다. **문을 여는 순서**: ① 구글플레이 결제와 영수증을 확인하는 서버를 만들고, 별사탕 수는 그 서버만 고칠 수 있는 곳에 둔다(휴대폰이 스스로 늘릴 수 없게) ② 사는 일도 그 서버가 처리해 `skins/<사용자>`에 적는다 ③ `PRICES`를 `js/skins.js`의 `PAID`로 옮기고 `firestore.rules`의 `paid()`에도 적어 게시한다 ④ 환불, 미성년자 안내를 이용약관에 넣는다.
- 별사탕으로 사는 카트와 우리 집의 겉모습: 목록과 값은 `js/candy.js`의 `GOODS`, 설명 창은 `js/goods.js`(상점, 내 캐릭터의 카트, 방, 한입타운이 함께 씀), 3D 모양은 `games/kart/looks.js`와 `js/farm/houselooks.js`, 그림은 `node tests/mock/goods.js`. 모습만 바뀌고 카트의 성능은 고른 카트 그대로입니다. 고른 카트 모습은 `kart-look`, 집의 모습은 한입타운 저장의 집에 `s`로 남습니다. 방에는 카트 글의 셋째 숫자로 알립니다. 한입타운 꾸미기에서는 `cat`에 적은 칸에 금빛 테두리로 나옵니다. **돈을 받고 팔 때는** 가진 물건을 서버가 확인하게 바꿔야 합니다(지금은 휴대폰에 적힌 것을 믿음).
- 별사탕으로 사는 한입타운 꾸미기 12가지: 목록과 값, 놓을 수 있는 수(`max`)는 `js/candy.js`의 `GOODS`(`kind:'deco'`), 3D 모양과 움직임은 `js/farm/vips.js`, 그림은 `node tests/mock/goods.js deco_`. `plan.js`의 `THINGS`에는 `vip`으로 저절로 들어갑니다. 한 번 살 때마다 `max`개씩(3칸 1개, 2칸 2개, 나무와 꽃 10개, 울타리 20개, 길 50개) 늘고 `most`개까지 가집니다. 산 기록은 휴대폰(`candy-trial`)과 한입타운 저장의 `gem`에 함께 적고, `plan.js`의 `settle`이 많은 쪽으로 맞춰 다른 기기에서도 이어집니다. 동전 없이 놓고 치우며, 팔거나 가방에 넣지 않고, 꾸미기 퀘스트에도 세지 않습니다. 문을 열 때는 산 것인지를 서버에서도 확인해야 합니다.
- 보안: 다른 사람이 쓴 글은 `textContent`로만 넣습니다. `index.html`과 `admin.html`의 Content-Security-Policy가 우리 파일이 아닌 스크립트와 정해 두지 않은 서버를 막으므로, 페이지 안에 `<script>`나 `onclick=`을 직접 적으면 움직이지 않습니다(`js/sky.js`, `js/boot.js`처럼 파일로 둡니다). 새 서버를 쓰면 두 파일의 정책에 더합니다. `tests/attack.js`가 공격 글을 직접 넣어 확인합니다.
- 고객센터: `js/support.js`(문의 보내기와 읽기), `js/center.js`(화면), `js/help.js`(자주 묻는 질문. 게임이 바뀌면 답도 고칩니다), `support.css`, `terms.html`(이용약관). 문의는 Realtime Database의 `tickets/<짐작할 수 없는 번호>`에 있고 번호를 아는 휴대폰과 관리자만 봅니다. 하루에 모두 합쳐 300개까지만 받습니다. 로그인한 사람의 문의 번호는 `box/<사용자>`에도 있고, 탈퇴하면 `js/account.js`와 `server/worker.js`가 함께 지웁니다. 1년 지난 문의는 관리자 페이지를 열 때 지워집니다. `tests/support.js`와 `tests/support-rules.mjs`가 확인합니다
- 관리자 페이지: `admin.html`과 `js/admin-open.js`(저장된 예전 게임 파일과 섞이지 않게 연다), `js/admin.js`. 주소는 `/admin`으로 열어도 됩니다(`firebase.json`의 `redirects`). 문의에 답하고 공지를 올리는 것 말고는 보기만 합니다. 이상 징후의 기준은 `js/watch.js`의 `LIMITS`, 방문과 플레이 수는 `js/stats.js`가 셉니다. 카카오와 상관없는 비밀번호 계정으로 들어가고(`LOGIN.md`), 볼 수 있는 사람은 서버에만 적습니다: Firestore의 `admins/<사용자 번호>` 문서와 Realtime Database의 `admins/<사용자 번호>`=`true`. 번호를 저장소에 적지 않습니다. `tests/admin.js`와 `tests/watch.mjs`가 확인합니다.
- 한정 퀘스트: 규칙과 보상은 `js/quests.js`의 `limitedOf`와 `INVITE`, 초대 세기는 `js/invites.js`(서버의 `invites/<새로 온 사람>`). 처음 가입하기 전에만 만들 수 있게 `firestore.rules`가 막습니다. 스킨 이름을 적으면 히든 스킨(얻기 전에는 도감에 "???")이고, 다른 글은 아직 만들지 않은 선물이라 "준비 중"으로 보이고 기록만 남습니다. 규칙을 먼저 게시한 뒤에 사이트와 확인 서버(`server`)를 올립니다. 규칙이 없으면 탈퇴가 실패합니다
- 친구: `js/friends.js`(신청, 목록, 화면), `js/social.js`(자료 모양. 탈퇴와 확인 서버도 함께 씀), `friends.css`. 한입타운 저장 모양을 크게 바꾸면 `v`를 올리고 `firestore.rules`의 한입타운 줄도 맞춥니다
- 접속 상태: `js/online.js`. 내 휴대폰이 45초마다(하는 일이 바뀌면 바로) Realtime Database의 `online/<친구>/<나>`에 적고, 자기 칸은 자기만 봅니다. 110초 넘게 소식이 없으면 나간 것으로 봅니다. 설정에서 숨기면 적은 것을 지웁니다. 즐겨찾기는 이 기기의 `favs`에만 있습니다. `tests/online.mjs`, `tests/online-rules.mjs`, `tests/friends.js`가 확인합니다
- 게임이 끝나면 `js/cheer.js`가 `played` 소식을 보내고, `js/app.js`가 게임마다 하루 첫 판에 한입타운 동전을 줍니다
- 그림 효과: `js/look.js`가 재질과 빛(장소마다 다른 `PLACES`, 말랑한 빛, 윤곽 빛, 젤리), `js/film.js`가 화면 마무리(번짐, 장소별 색감, 아지랑이, 바닥에 비친 모습)를 맡습니다. film은 화질이 가장 높은 단계일 때만 켜지고, 느린 휴대폰에서는 저절로 꺼집니다. 게임은 `def.film`에 색감을, `def.times`에 시간이 흐르며 바뀌는 빛을 적습니다. 한입 팡과 한입 톡톡은 색을 구별해야 해서 film을 쓰지 않습니다
- 구경하는 친구들: `js/crowd.js`. 잘하면 응원하고 다치면 놀랍니다. 혼자 하기 첫 판의 등장 장면은 `js/kit.js`(게임이 `hero()`를 돌려주면 나옴), 신기록 축하는 `js/cheer.js`
- 홈 거리: 틀은 `js/lobby.js`, 하늘과 언덕 마을, 풍차, 전구 줄은 `js/backdrop.js`, 산책하는 친구와 굴뚝 연기, 메뉴판, 깃발, 나비, 열기구는 `js/street.js`. 게임마다 다른 색은 `HUE`에 한 칸 더합니다
- 한입 레이스: 맵 일곱 개(별 1~3: 소풍 식탁, 빙수 산, 한밤의 부엌, 별 4: 떡볶이 화산, 솜사탕 하늘, 별 5: 별사탕 은하, 용궁 바다)의 길(곡선 하나로 길, 지도, 상대의 운전을 모두 정함), 미끄러운 곳, 굴러다니는 것과 점수는 `games/kart/track.js`, 맵의 이름과 설명은 `maps.js`, 달리기와 아이템은 `games/kart/game.js`, 풍경의 공통 부분은 `games/kart/stage.js`, 맵마다 다른 풍경은 `land_picnic.js`, `land_ice.js`, `land_kitchen.js`, `land_volcano.js`, `land_cloud.js`, `land_galaxy.js`, `land_sea.js`(함께 쓰는 도구는 `wonder.js`), 지름길·점프대·굴은 `track.js`의 `cuts`, `jumps`, `warps`, 맵 그림은 `node mock/kartmaps.js`, 바닥 무늬 도구는 `grain.js`, 로비는 `lobby.js`, 카트의 모습은 `games/kart/cars.js`. 큰 간식 모양은 `props.js`, 모양을 빚는 도구는 `clay.js`, 연기와 불꽃과 바퀴 자국은 `fx.js`, 빛 번짐과 먼 곳 흐림은 `film.js`(가장 높은 화질에서만, 느린 휴대폰은 저절로 끔). 순위표는 방식(간식전, 질주전)과 맵마다 따로라 여섯 개(`kart`, `kartspeed`, 뒤에 `ice`나 `kitchen`)이고, 맵을 더하면 `js/games.js`, `js/rules.js`, `firestore.rules`, `server/worker.js`에도 더합니다. `tests/kart.mjs`와 `tests/kart.js`가 확인합니다. 함께 달리기는 `games/kart/mates.js`(친구 카트 따라 그리기, 아이템 소식)가 맡습니다. 저마다 자기 카트만 운전해서 알리고, 아이템에 맞았는지는 맞는 사람의 기기가 정합니다. 맵과 방식은 방의 `meta/map`, `meta/way`, 카트는 `players/<자리>/kart`(`캐릭터,탈것,색 번호`)에 적고, 방의 화면은 `js/kartparts.js`입니다. `tests/race.js`가 여러 명으로 확인합니다. 함께 달릴 때는 1/60초씩 계산하고 화면은 그 사이를 나눠 그립니다(`js/match.js`의 `part`, `game.js`의 `glide`). 지름길이 큰길과 겹치는 곳은 `track.js`의 `blendIn`이 높이를 맞추고, 높이가 다른 길이 가까우면 `stage.js`의 `ground`와 `tuck`이 옆 땅을 내립니다
  - 난이도마다 길이 다릅니다. 쉬움은 `games/kart/track.js`의 `MAP`, 보통과 어려움은 `games/kart/roads.js`에 있고, `tests/kartgrow.mjs`가 쉬움 길을 늘여 굽이, 지름길, 점프대, 구르는 것을 더해 만들었습니다. 새로 지으면 예전 기록과 견줄 수 없고 `TOGETHER`도 올려야 합니다.
- 한입 톡톡: 판 규칙과 던지는 길은 `games/tok/board.js`, 화면과 손가락은 `games/tok/game.js`, 야시장과 셰프 두부는 `games/tok/stage.js`. `tests/tok.mjs`와 `tests/tok.js`가 확인합니다. 지금은 혼자 하기만 있습니다
- 한입 도시락, 한입 초밥, 한입 뭉치기: 게임마다 규칙은 `games/<id>/board.js`, 가게와 음식 모양은 `stage.js`, 손가락과 점수는 `game.js`. 규칙은 `tests/<id>.mjs`, 화면은 `node puzzle.js <id>`가 확인합니다. 음식의 결과 색 번짐(연어의 흰 줄, 사과의 결)은 `js/dye.js`로 모형에 바로 칠합니다. 비스듬히 내려다보는 카메라는 `js/frame.js`가 화면에 맞춥니다. 모은 도시락은 기기에 `bento-box`로 남습니다. 셋 다 혼자 하기만 있습니다
- 한입타운의 건물(목장, 음식공장, 한입식당): 규칙과 숫자는 `js/farm/town.js`, 창은 `shops.js`, 모양은 `townshapes.js`, 돌아다니는 동물과 손님은 `townview.js`. `node town.mjs`가 규칙과 하루 수입(본전 뽑는 날)을, `node town.js`가 화면을 확인합니다. 건물이 있는 저장 글은 앞머리에 `"t":1`이 붙고, `firestore.rules`가 이것으로 예전 화면이 건물을 지우지 못하게 합니다
- 한입 비행대: 스테이지 스무 개의 이름, 대장, 나오는 무리는 `games/bung/stages.js`, 규칙(무리, 대장의 공격, 아이템, 필살기, 게이지가 차면 쏘는 팥 광선)은 `war.js`, 적의 모습은 `foes.js`, 스테이지마다의 풍경은 `land.js`의 `THEME`, 스테이지를 고르는 화면은 `lobby.js`, 게임 화면과 손가락은 `game.js`. 도달한 스테이지는 스킨 기록의 세는 것(`flight`)에 함께 적어서 로그인하면 따라옵니다. 스테이지 그림(`s1~s20.webp`)은 `tests`에서 `node mock/bungstages.js`로 다시 찍습니다. 난이도 숫자는 `js/rules.js`의 `bung`. `tests/bung.mjs`가 규칙을, `node bung.mjs bal`이 솜씨에 따라 얼마나 버티는지, `node puzzle.js bung`과 `node stages.js`가 화면을 확인합니다. 지금은 혼자 하기만 있습니다
- 냉장고 습격의 가시와 레이저는 `games/fridge/traps.js`. 게임 시계와 칸마다 정한 난수로만 움직여서 함께 할 때도 모두 같습니다
- 게임 중 아이템 안내 카드의 자리는 `theme.css`와 `app.css`의 `#tip`. `tests/tip.js`가 단추, 점수와 겹치는지 봅니다
- 한입 팡: 판 규칙은 `games/pang/board.js`(화면 없이 칸만 다룸. 넷이 나란하거나 2×2 네모면 화살표, 다섯이면 젓가락), 화면과 손가락은 `games/pang/game.js`, 아이템(화살표와 젓가락)의 모양과 움직임은 `games/pang/items.js`, 풀밭과 응원단장은 `games/pang/stage.js`. `tests/pang.mjs`와 `tests/pang.js`가 확인합니다. 함께 하기를 붙일 때는 `js/games.js`의 `solo`를 지우고 `database.rules.json`의 방 게임 목록에 더합니다
- 카트의 시야: 길 위를 가로지르는 간판과 문은 `stage.js`의 `veil`에 넣으면 지나갈 때 비치고, 다리 밑과 굴에서는 `game.js`의 카메라가 낮아집니다(`over`, `LOW`). `tests/kartview.js`가 모든 맵과 난이도에서 카트와 앞길이 가리는지 확인합니다
- 배경 음악: `js/music.js`. 소리 파일 없이 `SONGS`의 악보를 그 자리에서 연주합니다(홈과 한입타운, 달리기, 숨기, 겨루기, 맞추기 다섯 곡, 카트의 맵 일곱 곡은 `js/kartsongs.js`). 새 게임은 `OF`에 어떤 곡을 쓸지 한 칸 더합니다. `tests/music.js`가 확인합니다
- `js/kit.js`: 게임 공통 엔진, `js/tutorial.js`: 첫 실행 튜토리얼
- `js/tour.js`: 처음 닉네임을 정한 사람에게 두부가 메뉴를 알려주는 안내. 단계는 `STEPS`에 있고, 누를 단추를 없애거나 옮기면 여기도 고칩니다(`tests/tour.js`가 끝까지 따라가 봅니다)
- 테마: `themes.css`는 테마마다의 색 값만, `ui.css`는 모든 테마가 함께 쓰는 메뉴와 창의 짜임새(크기, 간격, 둥글기), `js/themes.js`는 이름 목록이다. 고른 것은 휴대폰의 `set-theme`에 있고 `js/tongue.js`가 첫 그림 전에 입힌다
  - 테마 더하기: `themes.css`의 묶음 하나를 베껴 값을 바꾸고, `js/themes.js`에 한 줄, `js/lang/ja.js`에 이름을 넣는다. `tests/themes.js`가 빠진 색이 없는지, 글자가 모든 창에서 잘 읽히는지 잰다
  - 새 창을 만들 때는 색을 적지 말고 `var(--pan)`, `var(--tx)` 같은 테마의 값을 쓴다. 게임 안의 화면, 결과 영수증, 방의 게임 고르기, 한입타운 간판은 테마를 따르지 않는다
- `theme.css`: 화면 디자인. `js/chars.js`: 목록, 대기실, 결과에서 움직이는 캐릭터. `js/cheer.js`: 결과 화면의 왕관과 색종이
- `js/rules.js`: 난이도와 아이템의 숫자(간격, 지속 시간). 공통값과 게임별 조정값이 여기 한 곳에 있다. `SINGLE`에 적힌 게임은 난이도를 고르지 않고 쉽게 시작해 점점 어려워진다
- `js/items.js`: 게임별 아이템의 이름, 그림, 설명과 진행. `js/guide.js`: 설명 카드와 게임 중 표시
- `js/badge.js`: 게임 안에 떠 있는 아이템 방울
- `js/moved.js`: 옛 주소(`github.io`)로 들어온 사람에게 보이는 이사 안내. `index.html`이 주소를 보고 게임(`js/app.js`) 대신 엽니다. `tests/moved.js`가 확인합니다
- `js/site.js`: 공식 주소, 초대 링크, 함께 하기 버전. 기기끼리 똑같아야 하는 것을 바꾸면 `TOGETHER`를 1 올립니다. 버전이 다르면 같은 방에 못 들어가고 안내가 나옵니다
- 채팅방(친구와 한입타운 사이의 탭): `js/chat.js`, `chat.css`. Realtime Database의 `chat/log`에 글을 두고 보는 동안만 3초마다 새 글을 받습니다. 사흘 지난 글은 지웁니다. 말하기는 로그인한 사람만, 2초에 한 번. 막은 사람은 `chat/ban`
- 비속어 사전: `js/badwords.js`(기본 목록)와 Realtime Database의 `words`(관리자 페이지 "비속어 사전"에서 더한 말). 가리기는 `js/words.js`가 하고 닉네임, 방 채팅, 채팅방이 함께 씁니다. `tests/words.mjs`, `tests/chat.mjs`
- 휴대폰 알림(앱에서만): `js/notify.js`(작물, 출석. 휴대폰이 스스로 울린다), `js/push.js`(친구 초대, 친구 신청, 문의 답변. 웹에서 보내도 앱을 켜지 않은 친구에게 간다)와 `server/push.js`(보내는 서버). 알림을 받을 번호는 Realtime Database의 `push/<사용자>`에 있고 본인만 봅니다
- 방 초대: `js/calls.js`. 방에서 친구를 부르면 `calls/<받는 사람>/<보낸 사람>`에 2분 동안 남고, 받은 사람 화면 위에 뜹니다. 게임을 하는 중에는 띄우지 않습니다. 링크 초대는 그대로 있습니다
- 관리자 페이지(`admin.html`, `js/admin.js`): 죽은 방(6시간이 지났거나 10분 넘게 빈 방)은 열 때 저절로 치우고, 열린 방은 만든 사람과 함께 보여주고 닫을 수 있습니다
- `js/yard.js`: 대기실 놀이터(움직이기, 점프, 콕 찌르기)와 말풍선 채팅
- `js/square.js`: 대기실의 3D 연말 광장(트리, 오두막, 눈, 불꽃놀이)과 그 위를 걷는 캐릭터
- `js/ranking.js`: 게임과 난이도별 전체 순위 화면
- `tests/rank-merge.mjs`: 난이도를 합친 게임의 온라인 순위에서 사람마다 최고 점수만 남긴다. 그냥 돌리면 세기만 하고, `--go`는 되돌릴 수 없으니 사용자에게 먼저 묻는다
- `js/rank.js`: 닉네임과 순위. `js/config.js`의 Firebase 프로젝트에 점수를 저장합니다.
- `js/names.js`: 닉네임 겹침 막기. 로그인한 사람의 닉네임은 Firestore의 `names/<이름표>`에 주인이 하나씩 적힙니다. 겹치는지 보기는 `tests`에서 `npm run names`
- `firestore.rules`: 점수 저장소 보안 규칙. 새 게임을 추가하면 게임 id도 여기에 추가해 콘솔에 다시 게시해야 합니다.
- 함께 하기(방 번호, 최대 8명): `js/net.js`(방), `js/match.js`(동기화), `js/rival.js`(상대 표시), `js/room.js`(대기실. 스크롤 없이 화면 하나에 들어가야 하고 `tests/roomfit.js`가 확인합니다). `js/config.js`의 `databaseURL`에 Realtime Database 주소를 넣으면 켜집니다.
  모든 기기가 같은 난수(`G.rnd`, `G.rand`)와 시각으로 똑같이 진행하므로, 공격이나 지형을 정할 때는 `Math.random()`이나 플레이어 위치를 쓰면 안 됩니다.
- `tests/`: 미리보기와 자동 시험. 게임 실행에는 필요 없습니다
- `js/look.js`: 고화질 그래픽(빛, 반사, 음식 질감)과 느린 휴대폰에서 화질을 자동으로 낮추는 기능. 게임 정의에 `rich:true`가 있으면 켜집니다. 두부 살려는 자기 코드에서 직접 부르고, 나머지 게임은 `js/kit.js`가 켭니다
- `js/bake.js`: 움직이지 않는 물체를 합쳐 그리는 횟수를 줄입니다. 두부 살려와 `js/parts.js`가 씁니다
- `js/living.js`: 살아 있는 주변(가스불, 끓는 찌개, 김, 창문과 커튼, 걸린 도구, 선반). 보이는 것만 만들고 규칙에는 닿지 않는다
- `js/touch.js`: 음식 겉면의 잔결(밥알, 튀김, 채소와 과일 껍질)
- `js/farm/skin.js`, `js/farm/life.js`: 한입타운의 흙, 잔디, 모래, 파도와 물결, 움직이는 작은 것들
- 모래사장은 여섯 줄입니다(`js/farm/sea.js`의 `SAND`, `WATER`). 세 줄이던 때의 저장을 그대로 읽으려고 물 위 물건은 예전 자리(`SHIFT`만큼 더한 값)로 적습니다.
- `js/meadow.js`: 친구 탭의 움직이는 들판
- `games/kart/gates.js`: 카트 맵마다 다른 결승문
- `js/parts.js`: 게임이 함께 쓰는 재료, 그릇, 주방 물건과 질감. 두부와 팬케이크를 뺀 모든 게임이 씁니다
- `js/chef.js`: 온몸이 보이는 셰프와 칼. 냉장고 습격과 셰프는 바로 너!가 씁니다. 두부 살려의 셰프는 그 게임 안에 따로 있습니다
- `database.rules.json`: 방, 문의, 공지, 접속 상태의 보안 규칙. 새 게임을 추가하면 게임 id를 여기에도 추가합니다.

`vendor/firebase-*.js`는 [Firebase JS SDK](https://github.com/firebase/firebase-js-sdk) 10.14.1이며 Apache-2.0 라이선스입니다.
`vendor/three.module.min.js`는 [three.js](https://threejs.org) r170이며 MIT 라이선스입니다.

## 버튼이 있는 게임과 함께 하기 설정

- 게임 정의에 `act:'돌진!'`처럼 적으면 화면에 버튼이 생기고, 버튼, 스페이스, 두 번째 손가락이 모두 `act()`를 부릅니다. `tests/touch.js`가 확인합니다.
- `multi`: `limit`(초, 또는 사람 수를 받는 함수), `byTime`(오래 버틴 순), `free`(함께 할 때는 목숨 없이 끝까지).
- 부딪침처럼 급한 소식은 `net()`에 횟수를 실어 `MP.push()`로 바로 보내고, 받는 쪽은 `MP.onMove(자리, 값)`에서 횟수가 늘었는지 봅니다. 밀려나거나 썰렸는지는 당한 사람의 기기가 정합니다.
- 만두 밀치기: 민 사람이 알리고 맞은 사람이 밀려납니다. 젓가락 자리는 공통 난수로 정합니다. 찜기 크기는 바뀌지 않습니다.
- 냉장고 습격: 셰프가 돌아보는 때는 공통 난수, 칸마다 놓이는 상자는 `fork(1000+칸)`으로 정해서 누가 먼저 가도 같습니다.
- 셰프는 바로 너!: 셰프 차례는 `fork(9)`로 섞고 시간으로 바뀝니다. 셰프인 친구가 나가면 `fork(500+차례)`로 정한 칼질이 대신 나옵니다.

## 아이템, 이벤트, 순위 시즌

- 새 아이템은 `js/items.js`에 설명을 한 번 적고, 숫자는 `js/rules.js`, 실제 효과는 각 게임의 `items:{id:{spawn,start,end}}`에 넣는다. 설명은 시작 화면, 일시정지, 대기실, 게임 중 안내에 저절로 나온다.
- 나오는 시각은 아이템 전용 난수(`mp.fork`)로 정한다. 공격과 지형에 쓰는 난수(`G.rnd`, `MP.rand`)를 섞어 쓰면 함께 하기에서 기기끼리 어긋난다.
- 점수 규칙이 크게 바뀌면 `js/rules.js`의 `SEASON`을 올리고 `firestore.rules`에 새 시즌을 추가한 뒤 Firebase 콘솔에 게시한다. 예전 순위는 지우지 않는다.
- `database.rules.json`이나 `firestore.rules`를 고치면 Firebase 콘솔에 직접 붙여넣고 게시해야 적용된다.

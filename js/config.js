// Firebase 설정 (웹에 공개되는 값). firebase가 null이면 순위는 기기 안에서만 매긴다.
// databaseURL은 Realtime Database 주소. null이면 "친구와 함께" 버튼을 숨긴다.
// login은 로그인 설정. null이면 로그인 기능이 전부 꺼지고 예전처럼 익명으로 순위에 오른다. 켜는 순서는 LOGIN.md에 있다.
//   {google:true,kakao:{key:'656c45f4528f88c98cfb2235a0129e4b',server:'https://hanip-login.hanipgame.workers.dev'}}
// push는 휴대폰 알림을 보내는 서버(server/push.js). 없으면 초대와 답변이 게임 안에서만 보인다
export const firebase={apiKey:'AIzaSyC7tRlTttHNFRSLBGO2Vzz_OW0FG0zXmxw',projectId:'mini-bddfc',databaseURL:'https://mini-bddfc-default-rtdb.asia-southeast1.firebasedatabase.app',login:{google:true,kakao:{key:'656c45f4528f88c98cfb2235a0129e4b',server:'https://hanip-login.hanipgame.workers.dev'},
  // 라인 로그인. key는 라인 개발자 콘솔의 Channel ID(공개되는 값). 비어 있으면 라인 단추가 나오지 않는다. 켜는 순서는 LOGIN.md에 있다
  line:{key:'2013474158',server:'https://hanip-login.hanipgame.workers.dev'},
  // 안드로이드 앱의 구글 로그인이 쓰는 번호(공개되는 값). Firebase가 만든 웹 클라이언트 번호다
  googleClient:'286145357725-f5jam7j0fbcsos0ffd8tlpme00bdhp09.apps.googleusercontent.com'},push:'https://hanip-login.hanipgame.workers.dev/push'};

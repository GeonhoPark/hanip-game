// 게임의 공식 주소. 초대 링크와 이사 안내가 쓴다
import {tr} from './lang.js';
export const HOME='https://mini-bddfc.web.app/';
// 초대 링크는 앱이나 다른 주소에서 열었어도 늘 공식 주소로 보낸다. 포트가 있는 주소(개발용 미리보기)에서만 그 주소를 쓴다
export const inviteLink=(code,at=location)=>(at.port?at.href.split('#')[0]:HOME)+'#r'+code;
// 친구 신청 링크. 열면 친구 탭에 코드가 적혀 있다
export const friendLink=(code,at=location)=>inviteLink('',at).slice(0,-1)+'add-'+code;

// 함께 하기 버전. 공격, 지형, 아이템, 점수처럼 기기끼리 똑같아야 하는 것을 바꾸면 1 올린다. 버전이 다르면 같은 방에 들어가지 못한다.
// 보안 규칙을 바꾸지 않으려고 방의 판 번호(round) 앞자리에 넣는다. 예) 버전 1의 세 번째 판은 1000003. 이 기능이 없던 때의 방은 버전 0이다
export const TOGETHER=6;
const UNIT=1e6;
export const firstRound=TOGETHER*UNIT;
export const versionNote=round=>{const v=Math.floor((+round||0)/UNIT);return v==TOGETHER?'':v>TOGETHER?tr('새 버전이 나왔어요. 새로고침하거나 앱을 업데이트한 뒤 다시 들어와 주세요.'):tr('방장의 게임이 예전 버전이에요. 방장이 새로고침하거나 앱을 업데이트한 뒤 방을 새로 만들어 주세요.')};

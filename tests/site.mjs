// 초대 링크가 어디서 열었든 공식 주소로 나가는지, 버전 안내가 맞는지 확인한다
import {HOME,TOGETHER,firstRound,inviteLink,versionNote} from '../js/site.js';
let bad=0;const o=(n,ok,...a)=>{if(!ok)bad++;console.log(ok?'ok  ':'FAIL',n,...a)};
for(const[n,u,want]of[['공식 주소','https://mini-bddfc.web.app/#multi',HOME+'#r0123'],['아이폰 앱','capacitor://localhost/#multi',HOME+'#r0123'],['안드로이드 앱','https://localhost/#multi',HOME+'#r0123'],['옛 주소','https://geonhopark.github.io/hanip-game/',HOME+'#r0123'],['미리보기','http://localhost:8000/#multi','http://localhost:8000/#r0123']])o(n,inviteLink('0123',new URL(u))==want,inviteLink('0123',new URL(u)));
{const{readFileSync}=await import('fs'),h=readFileSync(new URL('../index.html',import.meta.url),'utf8');o('게임 파일을 미리 받는 줄은 js/first.js만 넣음(사파리에서 예전 파일이 섞임)',!/rel="?modulepreload/.test(h)&&/<meta name="first" content="js\//.test(h))}
o('같은 버전',!versionNote(firstRound)&&!versionNote(firstRound+37));o('내가 예전',/새 버전/.test(versionNote((TOGETHER+1)*1e6+2)));o('방장이 예전',/방장/.test(versionNote(TOGETHER*1e6-1))&&/방장/.test(versionNote(0)));
process.exit(bad?1:0);

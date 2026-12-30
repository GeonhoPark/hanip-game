// 나쁜 말 가리기: 가릴 것과 가리면 안 되는 멀쩡한 말
import {rude,tidy} from '../js/words.js';import {cleanNick} from '../js/rank.js';import {readFileSync} from 'fs';import {TOP} from '../js/rules.js';
let bad=0;const o=(n,ok,...a)=>{if(!ok)bad++;console.log(ok?'ok  ':'FAIL',n,...a)};
for(const s of['씨발','씨1발','야 시발','병.신','개새끼야','ㅅㅂ','좆같네','fuck','F.u.c.k','死ね','おい、しね','しね！','チンコ','カス','セックス'])o('가림 '+s,rude(s)&&rude(s)&&tidy(s).includes('*')&&[...tidy(s)].length==[...s].length,tidy(s));
for(const s of['시발점','시발역','다시 발표해','즉시발송','보지마','해보지 뭐','새끼손가락','고양이새끼','두부왕','신발','족발','18번','grape','パチンコ','プレイプレイ','おいしね','カスタード','必死ね','カスミ','くずもち','ウーマンコース','あそこ','ひとくちとうふ','エセックス','안녕! 같이 하자'])o('그대로 '+s,!rude(s)&&tidy(s)==s,tidy(s));
o('닉네임',cleanNick('  병신왕 ')=='**왕'&&cleanNick('배고픈두부')=='배고픈두부');
{const{fit,cells,cut,apart}=await import('../js/names.js'),is=(a,b,odd=false,long=false)=>{const f=fit(a);return f.nick==b&&f.odd==odd&&f.long==long};
 o('한글 8글자, 영어 16글자',is('맛있는두부왕자님','맛있는두부왕자님')&&is('맛있는두부왕자님들','맛있는두부왕자님',false,true)&&is('TofuKing20261234','TofuKing20261234')&&is('TofuKing202612345','TofuKing20261234',false,true)&&is('두부왕자님들King1','두부왕자님들King')===false&&is('두부왕자님들King','두부왕자님들King')&&is('ひとくちとうふ王','ひとくちとうふ王')&&cells('두부King')==8);
 o('못 쓰는 글자',is('두부 왕','두부왕',true)&&is('두부🍜왕','두부왕',true)&&is('<b>두부','b두부',true)&&is('두부!','두부',true)&&is('👨‍👩‍👧','',true)&&is('ＴＯＦＵ１','TOFU1')&&is('ﾄｳﾌ','トウフ')&&is('ラーメン々','ラーメン々')&&is('두부ㅋㅋ','두부ㅋㅋ')&&is('\u3164\u200b두부','두부',true),fit('👨‍👩‍👧'));
 o('예전 닉네임은 그대로',cleanNick('배고픈 두부🍜')=='배고픈 두부🍜'&&cleanNick('가나다라마바사아자차')=='가나다라마바사아자차'&&cleanNick('가'.repeat(30)).length==10&&cleanNick('W'.repeat(16)).length==16);
 const l=apart({0:{nick:'TofuKing20261234'},1:{nick:'TofuKing20261234'},2:{nick:'맛있는두부왕자님'},3:{nick:'맛있는두부왕자님'}});o('같은 이름에 붙인 숫자가 안 잘림',[1,3].every(i=>/ 2$/.test(cleanNick(l[i].nick))),l)}
const r=readFileSync(new URL('../firestore.rules',import.meta.url),'utf8');o('점수 한도가 규칙과 같음',Object.entries(TOP).every(([k,v])=>r.includes(`'${k}': ${v}`)));process.exit(bad?1:0);

// 나쁜 말 가리기: 가릴 것과 가리면 안 되는 멀쩡한 말
import {rude,tidy} from '../js/words.js';import {cleanNick} from '../js/rank.js';import {readFileSync} from 'fs';import {TOP} from '../js/rules.js';
let bad=0;const o=(n,ok,...a)=>{if(!ok)bad++;console.log(ok?'ok  ':'FAIL',n,...a)};
for(const s of['씨발','씨1발','야 시발','병.신','개새끼야','ㅅㅂ','좆같네','fuck','F.u.c.k','死ね','おい、しね','しね！','チンコ','カス','セックス'])o('가림 '+s,rude(s)&&rude(s)&&tidy(s).includes('*')&&[...tidy(s)].length==[...s].length,tidy(s));
for(const s of['시발점','시발역','다시 발표해','즉시발송','보지마','해보지 뭐','새끼손가락','고양이새끼','두부왕','신발','족발','18번','grape','パチンコ','プレイプレイ','おいしね','カスタード','必死ね','カスミ','くずもち','ウーマンコース','あそこ','ひとくちとうふ','エセックス','안녕! 같이 하자'])o('그대로 '+s,!rude(s)&&tidy(s)==s,tidy(s));
o('닉네임',cleanNick('  병신왕 ')=='**왕'&&cleanNick('배고픈두부')=='배고픈두부');
const r=readFileSync(new URL('../firestore.rules',import.meta.url),'utf8');o('점수 한도가 규칙과 같음',Object.entries(TOP).every(([k,v])=>r.includes(`'${k}': ${v}`)));process.exit(bad?1:0);

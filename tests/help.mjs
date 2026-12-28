// 고객센터의 자주 묻는 질문과 문의의 상태
import {HELP,GROUPS,find} from '../js/help.js';import {readFileSync} from 'node:fs';import {firebase} from '../js/config.js';
globalThis.addEventListener=()=>{};const{split,lines,answers,fresh,next}=await import('../js/support.js');
let bad=0;const o=(n,ok,...a)=>{if(!ok)bad++;console.log(ok?'ok  ':'FAIL',n,...a)};
o('질문이 모두 채워짐',HELP.every(q=>q.id&&q.q&&q.a.length>10&&GROUPS[q.c])&&new Set(HELP.map(q=>q.id)).size==HELP.length&&Object.keys(GROUPS).every(g=>HELP.some(q=>q.c==g))&&HELP.filter(q=>q.top).length==3);
o('찾기',find('닉네임')[0].id=='nick'&&find('소리 끄')[0].id=='sound'&&find('휴대폰 바꾸').length>0&&!find('zzz').length&&!find('  ').length);
// 답에 적은 단추 이름이 화면에 정말 있는지
const src=['login','settings','room','farm/farm','kit','tutorial','closet','kartparts','quests'].map(f=>readFileSync(new URL(`../js/${f}.js`,import.meta.url),'utf8')).join('')+readFileSync(new URL('../js/farm/farm.js',import.meta.url),'utf8');for(const q of HELP)for(const[,w]of q.a.matchAll(/"([^"]+)"/g))o(`"${w}" 단추`,src.includes(w));
const t={seen:1,log:{m01:{w:'a',x:'답'},m00:{w:'u',x:'물음'},m02:{w:'a',x:'답2'}}};o('글 차례와 읽지 않은 답',lines(t).map(x=>x.x).join()=='물음,답,답2'&&answers(t)==2&&fresh(t)&&!fresh({...t,seen:2})&&next(t)=='m03'&&!fresh(null));
o('문의 번호 읽기',split(`${'a'.repeat(32)},x,${'a'.repeat(32)},${'b'.repeat(32)}`).length==2&&!split(null).length);
o('확인 서버의 주소',readFileSync(new URL('../server/wrangler.toml',import.meta.url),'utf8').includes(`FIREBASE_DB = "${firebase.databaseURL}"`));process.exit(bad?1:0);

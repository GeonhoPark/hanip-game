// 채팅방의 글 다듬기와 비속어 사전 합치기
import {cleanText,read,LONG} from '../js/chat.js';import {learn,rude,tidy,hide,cleanWord,fetchWords} from '../js/words.js';import {WORDS} from '../js/badwords.js';
let bad=0;const o=(n,ok,...a)=>{if(!ok)bad++;console.log(ok?'ok  ':'FAIL',n,...ok?[]:a)};
o('긴 글과 빈칸',[...cleanText(' 안녕  \n 하세요 '+'가'.repeat(200))].length==LONG&&cleanText(' 안녕 \n 하세요 ')=='안녕 하세요'&&cleanText('\u202e\u200b')=='');
o('나쁜 말, 전화번호, 주소를 가림',cleanText('야 씨1발아')=='야 ***아'&&hide('전화 010-1234-5678 줘')=='전화 (전화번호) 줘'&&hide('01012345678')=='(전화번호)'&&hide('090-1234-5678です')=='(전화번호)です'&&hide('見て https://a.jp/x')=='見て (주소)'&&hide('여기 https://bad.example/x?y 봐')=='여기 (주소) 봐'&&hide('놀러와 bad.com/abc')=='놀러와 (주소)',hide('놀러와 bad.com/abc'));
for(const s of['점수 12345678점!','1.5배 빨라요','ㅋㅋㅋ...ok','3.14','v2.0 나왔대','안녕.나야','미친 듯이 재밌다','다시 하자','졸라맨 그려줘','2027.1.1','点数 090123点'])o('그대로 '+s,hide(s)==s,hide(s));
const m=read({b:{u:'2',n:'<b>병신</b>',x:'둘',t:2},a:{u:'1',n:'',x:'하나',t:1},c:{u:'3',n:'가',x:'  ',t:3},d:null,e:{x:'시각 없음'},f:{u:'9',n:'나',x:'셋',t:4,f:'<img>'}});o('받은 글 읽기',m.map(x=>x.x).join()=='하나,둘,셋'&&m[0].n=='이름 없음'&&!/병신/.test(m[1].n)&&m[2].f==='',m);
o('더한 말도 가림',!rude('깐따삐야')&&learn(['깐따 삐야','가','a.b','(('])&&rude('깐.따삐야')&&tidy('이 깐따삐야')=='이 ****'&&!rude('axb')&&rude('a.b')&&rude('씨발'),tidy('이 깐따삐야'));o('빼면 다시 보임',(learn([]),!rude('깐따삐야')&&rude('씨발')));o('말 다듬기',cleanWord(' 나쁜 말\n')=='나쁜말');
const s={v:{words:'["옛나쁜말"]'},get(k){return this.v[k]||''},set(k,v){this.v[k]=v}},was=globalThis.fetch;globalThis.fetch=async()=>{throw new Error('offline')};await fetchWords(s,'https://x.test').catch(()=>{});o('인터넷이 없으면 전에 받은 사전',rude('옛나쁜말'));globalThis.fetch=async()=>({ok:true,json:async()=>({a1:{w:'새나쁜말'}})});await fetchWords(s,'https://x.test');o('새로 받으면 바뀜',rude('새나쁜말')&&!rude('옛나쁜말')&&s.v.words=='["새나쁜말"]');globalThis.fetch=was;learn([]);
o('사전에 같은 말이 두 번 없음',new Set(WORDS.map(x=>[x].flat()[0])).size==WORDS.length);process.exit(bad?1:0);

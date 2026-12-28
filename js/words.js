// 나쁜 말 가리기. 닉네임, 채팅처럼 다른 사람이 쓴 글에 쓴다. 가릴 말은 badwords.js(비속어 사전)와, 관리자 페이지에서 더한 서버의 words에 있다
import {tr} from './lang.js';
import {WORDS} from './badwords.js';
const safe=c=>c.replace(/[\\^$.*+?()[\]{}|\/-]/g,'\\$&'),gap='[0-9.,_*~!@^\\-]*',jamo=/^[ㄱ-ㅎㅏ-ㅣ]+$/;
const part=x=>{const[w,o={}]=Array.isArray(x)?x:[x];const s=jamo.test(w)?w:[...w].map(safe).join(gap);const kana='[ぁ-ゖァ-ヺー一-鿿]';if(o.alone)return`(?<!${kana})${s}(?!${kana})`;return(o.en||/^[a-z0-9]+$/i.test(w)?'(?<![a-z])':o.pre?`(?<![${o.pre}])`:o.head?'(?<![가-힣])':'')+s+(o.not?`(?![${o.not}])`:'')};
const build=l=>new RegExp(l.map(part).join('|'),'giu');
let RE=build(WORDS);
// 관리자가 더한 말. 한 글자는 멀쩡한 말을 너무 많이 가려서 쓰지 않는다
export const cleanWord=s=>String(s??'').normalize('NFC').replace(/[\p{C}\s]/gu,'').toLowerCase().slice(0,20);
export function learn(list){const l=[...new Set((list||[]).map(cleanWord))].filter(w=>[...w].length>1).slice(0,500);try{RE=build([...WORDS,...l])}catch(e){console.warn('words',e.message)}return l}
export const rude=s=>{RE.lastIndex=0;return RE.test(String(s??''))};
// 글자 수는 그대로 두고 별표로 바꾼다
export const tidy=s=>String(s??'').replace(RE,m=>'*'.repeat([...m].length));
// 모르는 사람이 모이는 채팅방에서는 전화번호와 인터넷 주소도 가린다
const PHONE=tr('(전화번호)'),LINK=tr('(주소)');
export const hide=s=>tidy(s).replace(/01[016789][\s.-]{0,2}\d{3,4}[\s.-]{0,2}\d{4}/g,PHONE).replace(/(?<!\d)0[5789]0[\s.-]?\d{4}[\s.-]?\d{4}(?!\d)/g,PHONE).replace(/(?:https?:\/\/|www\.)\S+|(?<![a-z0-9])[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|net|org|kr|io|me|gg|app|shop|xyz|link|site|online|jp|cn|tw|ly|be|to)(?![a-z0-9])\S*/gi,LINK);
// 관리자가 더한 말을 서버에서 받아 온다. 받아 둔 것은 다음에 켤 때 바로 쓴다
export async function fetchWords(store,url){const had=()=>{try{return JSON.parse(store.get('words'))||[]}catch{return[]}};learn(had());if(!url)return;
  const u=new URL(url);u.pathname='/words.json';const r=await fetch(u,{signal:AbortSignal.timeout?.(12000)});if(!r.ok)throw new Error('words '+r.status);const l=learn(Object.values(await r.json()||{}).map(x=>x?.w));store.set('words',JSON.stringify(l))}

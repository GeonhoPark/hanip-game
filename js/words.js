// 나쁜 말 가리기. 닉네임, 채팅처럼 다른 사람이 쓴 글에 쓴다. 글자 사이에 숫자나 기호를 끼운 것도 찾는다.
// 멀쩡한 말(시발점, 다시 발표, 보지 마)을 가리지 않게, 헷갈리는 말은 넣지 않거나 앞뒤를 본다.
const gap='[0-9.,_*~!@^\\-]*',w=s=>[...s].join(gap),START='(?<![가-힣])';
const BAD=[w('씨발'),w('씨팔'),w('씹할'),w('쌍년'),w('썅년'),w('썅놈'),START+w('시발')+'(?![점역택표송행])',START+w('시팔'),'ㅅㅂ','ㅆㅂ','ㅂㅅ','ㅄ','ㅈㄹ','ㅗㅗ',w('병신'),w('븅신'),w('지랄'),w('개새끼'),w('개새키'),w('개색기'),w('개세끼'),START+'새끼야',w('좆'),START+'존나',w('느금마'),w('니애미'),w('니미럴'),w('창녀'),w('걸레년'),START+w('섹스'),w('강간'),'(?<![a-z])(?:'+['fuck','fuk','shit','bitch','asshole','cunt','nigger','nigga','porn'].map(w).join('|')+')'];
const RE=new RegExp(BAD.join('|'),'giu');
export const rude=s=>{RE.lastIndex=0;return RE.test(String(s??''))};
// 글자 수는 그대로 두고 별표로 바꾼다
export const tidy=s=>String(s??'').replace(RE,m=>'*'.repeat([...m].length));

// 퀘스트 규칙: 날마다 바뀌는 게임, 세기, 받기, 날과 주와 달이 바뀔 때, 달 선물, 망가진 저장
globalThis.document={createElement:()=>({getContext:()=>null})};
const{createPlan}=await import('../js/farm/plan.js'),{POOL,GOAL,PRIZE,readQuests,listOf,weekOf,monthOf}=await import('../js/quests.js'),{all}=await import('../js/games.js'),{dayOf}=await import('../js/farm/sea.js'),{createSkins,SKINS,monthly}=await import('../js/skins.js');
let bad=0,now=Date.UTC(2027,0,4,3);const D=864e5,o=(n,ok,...a)=>{if(!ok)bad++;console.log(ok?'ok  ':'FAIL',n,...a)},box=(m={})=>({m,get:k=>m[k]??null,set:(k,v)=>{m[k]=String(v)}}),T=()=>now,open=all.filter(g=>!g.off).map(g=>g.id);
o('일일은 보이는 게임을 골고루',POOL.flat().sort().join()==[...open].sort().join());o('주는 월요일, 달은 1일에 바뀜',weekOf(dayOf(now))==weekOf(dayOf(now-D))+1&&weekOf(dayOf(now+6*D))==weekOf(dayOf(now))&&monthOf(dayOf(Date.UTC(2027,0,31,16)))==monthOf(dayOf(now))+1);
{const seen=new Set();for(let i=0;i<12;i++)for(const x of listOf('d',{d:dayOf(now)+i,D:{},W:{},M:{},got:[]},true).slice(0,3))seen.add(x.go);o('열이틀이면 모든 게임이 나옴',seen.size==open.length,[...seen].join())}
{const s=box(),P=()=>createPlan(s,T),day=()=>P().quest.list('d').list;let l=day();o('처음에는 0',l.length==5&&l.every(x=>!x.n&&!x.ok)&&P().quest.ready()==0&&P().quest.claim('d1')==null);
 const c=P().coins;let w=P().did(l[0].go);o('끝나면 알려 줌',w.map(x=>x.id).join()=='d1,n1'&&!P().did(l[0].go).length&&P().quest.ready('d')==1&&P().quest.ready('x')==1&&P().quest.ready()==2);o('받기',P().quest.claim('d1').coin==30&&P().coins==c+30&&P().quest.claim('d1')==null&&day()[0].got);
 P().did(l[1].go);P().did('tok');
 // 항구가 없는 한입타운: 거두기 5번, 심기 5번
 const p=P(),f=p.items.filter(x=>x.k=='field');for(let i=0;i<5;i++){f[0].c||p.plant(f[0].id,'bean');f[0].t=0;p.harvest(f[0].id)}for(let i=0;i<2;i++){p.plant(f[0].id,'bean');f[0].t=0;p.harvest(f[0].id)}l=day();o('한입타운에서 한 일을 셈',l[3].ok&&l[4].ok&&/심기/.test(l[4].text),JSON.stringify(l.slice(3)));
 const b=P().quest.list('d').bonus,q=P();o('모두 하면 덤과 도장',b.ok&&q.quest.claim('ds').stamp==1&&P().quest.stamps==1&&P().quest.list('m').list[1].n==1);
 // 안 받은 것(d2~d5: 30+30+40+40)은 다음 날 저절로
 const had=P().coins;now+=D;P().quest.ready();o('안 받은 동전은 다음 날 들어옴',P().coins==had+140,P().coins-had);o('새 일일, 주간은 이어짐',day().every(x=>!x.n&&!x.got)&&P().quest.list('w').list[0].n==3&&P().quest.stamps==1);
 for(let i=0;i<3;i++)P().did('shrimp','multi');o('함께 하기',P().quest.list('w').list[3].ok&&P().quest.list('m').list[4].n==3);P().did('best','n-shrimp');o('최고 기록',P().quest.list('w').list[2].ok&&P().quest.list('m').list[2].n==1);
 now+=7*D;o('다음 주',P().quest.list('w').list.every(x=>!x.n)&&P().quest.list('m').list[4].n==3)}
{const s=box({farm:JSON.stringify({v:2,coins:0,land:0,sea:{on:1,dock:1,boats:[],dex:{}},items:[{k:'house',x:6,y:5}],q:{d:dayOf(now),w:weekOf(dayOf(now)),m:monthOf(dayOf(now)),st:GOAL-1,got:['d1','x','ms2']}})}),P=()=>createPlan(s,T);
 o('항구가 있으면 바다 일',/낚시/.test(P().quest.list('d').list[4].text)&&/무역선/.test(P().quest.list('w').list[5].text)&&P().quest.list('d').list[0].got);let p=P();for(let i=0;i<3;i++){p.sea.cast();p.sea.reel()}o('낚시와 물고기 종류',P().quest.list('d').list[4].ok&&P().quest.list('m').list[3].n>=1);
 o('도장이 모자라면 못 받음',P().quest.claim('ms')==null);for(const x of P().quest.list('d').list)if(!x.got&&x.go!='farm')P().did(x.go);P().did(...Array(5).fill('reap'));o('30개를 모음',P().quest.claim('ds')?.stamp==1&&P().quest.stamps==GOAL);const m=P().quest.month;
 now+=31*D;o('못 받은 달 선물은 남음',P().quest.due==m&&P().quest.stamps==0&&P().quest.ready('m')==1&&P().quest.claim('due').month==m&&P().quest.claim('due')==null&&!P().quest.due)}
{const s=box(),k=createSkins({store:s,clock:T}),c=createPlan(s,T).coins,jan=2027*12;o('달 스킨은 그냥 못 얻음',k.take('tofu_snow')!=''&&!k.has('tofu_snow'));o('1월 선물',k.award(jan).skin=='tofu_snow'&&k.has('tofu_snow'));o('이미 있거나 없는 달은 동전',k.award(jan).coin==PRIZE&&k.award(jan+11).coin==PRIZE&&createPlan(s,T).coins==c+PRIZE*2);o('달 스킨이 겹치지 않음',new Set(SKINS.filter(x=>x.get.month).map(x=>x.get.month)).size==SKINS.filter(x=>x.get.month).length&&!monthly(12))}
// 한정: 새내기는 하루에 하나씩 열리고 14일에 끝난다. 초대는 서버가 센 수로 받는다
{const s=box(),P=()=>createPlan(s,T),L=()=>P().quest.limited,was=now;P().did('tofu');let l=L();o('첫날은 하나만 열림',l.list.filter(x=>!x.lock).length==1&&l.list[0].ok&&l.left==14&&P().quest.ready('x')==1);
 for(const k of['plant','plant','plant','wear','kart','egg','multi',...Array(5).fill('reap')])P().did(k);o('안 열린 것은 못 받음',P().quest.claim('n2')==null&&L().list.filter(x=>x.ok).length==1);const c=P().coins;o('새내기 받기',P().quest.claim('n1').coin==100&&P().coins==c+100&&P().quest.claim('n1')==null);
 now+=3*D;o('날마다 열림, 미리 한 것도 셈',L().list.filter(x=>x.ok).length==4&&P().quest.ready('x')==3);now+=3*D;o('이레째에 모두 달성',L().done==7&&L().list.every(x=>x.ok));now+=20*D;l=L();o('기간이 끝나도 받을 수 있고 기록이 남음',l.over&&!l.hide&&P().quest.claim('n7').coin==100&&P().quest.limited.done==7);
 o('일일이 바뀌어도 한정은 그대로',P().quest.limited.list[0].got);o('초대 전에는 못 받음',P().quest.claim('i1')==null&&P().quest.claim('iw')==null);P().quest.know({n:3,me:true});P().quest.know({n:1});const d=P().coins;o('초대 보상',P().quest.claim('i1').coin==1000&&P().quest.claim('iw').coin==1000&&P().coins==d+2000&&L().invite[1].ok&&L().invite[1].n==3&&P().quest.claim('i3')==null&&P().quest.claim('i5')==null&&P().quest.claim('i1')==null);now=was}
{const s=box(),P=()=>createPlan(s,T),was=now;P().did('tofu');P().quest.claim('n1');now+=14*D;P().did('plant','plant','plant');o('못 하고 끝나면 숨김, 더 세지 않음',P().quest.limited.hide&&!P().quest.limited.list[1].n);now=was}
for(const v of[null,7,'x',[],{d:-1,D:[1],W:{constructor:3,'<b>':1,tofu:-4},got:'d1',st:'z'},{D:{__proto__:1,tofu:1e9}}]){const q=readQuests(v,now);o('망가진 저장 '+JSON.stringify(v),q.d>0&&Object.values(q.D).every(n=>n>0&&n<=9999)&&!Object.hasOwn(q.W,'<b>')&&Array.isArray(q.got)&&q.st==0)}
process.exit(bad?1:0);

// 캐릭터 스킨의 목록과 규칙. 모습은 dress.js, 화면은 closet.js에 있다. 스킨은 모습만 바꾸고 게임 실력에는 영향이 없다.
// 새 스킨은 SKINS에 한 줄, dress.js에 모습 하나를 더하고 tests에서 `node mock/art.js s_`로 그림을 만든다. 이름은 <캐릭터>_<이름>, 영어 소문자
import {tr} from './lang.js';
import {createPlan} from './farm/plan.js';
import {bestKey,modeName,single} from './rules.js';
import {dayOf} from './farm/sea.js';
import {PRIZE} from './quests.js';
// 별사탕(candy.js)으로 팔 스킨과 값(별사탕 수). 지금은 시험 기간이라 모두 무료다. 있던 스킨도 여기에 적으면 유료로 바뀌고, 그전에 얻은 사람은 그대로 가진다.
// 예) {tofu_king:20}. firestore.rules의 paid에도 똑같이 적어 게시해야 한다 (tests/skins.mjs가 확인). 결제가 이어지기 전에는 살 수 없다고 나온다
export const PAID={};
export const CHARS={tofu:tr('두부'),mandu:tr('만두'),chef:tr('셰프 두부'),pang:tr('도시락'),tok:tr('주먹밥'),kimbap:tr('김밥'),pancake:tr('팬케이크'),shrimp:tr('새우'),fridge:tr('푸딩'),bento:tr('문어 소시지'),sushi:tr('초밥'),fruit:tr('완두콩'),bung:tr('붕어빵')};
// 출석체크: 일곱 칸을 되풀이한다. 칸마다 받는 동전이고, BIG번째마다 큰 선물이다
export const STAMPS=7,BIG=28,DAILY=[30,40,50,60,80,100,200],GRAND=500;
export const payOf=n=>n%BIG?DAILY[(n-1)%STAMPS]:GRAND;
// 캐릭터가 스킨을 입고 주인공이나 응원 친구로 나오는 게임. 뒤에서 구경만 하는 게임은 적지 않는다
export const PLAYS={tofu:['tofu','kart','pang','tok'],mandu:['mandu','kart'],chef:['fruit','kart'],pang:['kart'],tok:['kart'],kimbap:['kimbap','kart'],pancake:['pancake','kart'],shrimp:['shrimp','kart'],fridge:['fridge','kart'],bento:['bento','kart'],sushi:['sushi','kart'],fruit:['fruit','kart'],bung:['bung','kart']};
const base={tofu:tr('말랑말랑하고 잘 웃어요. 칼 소리가 나면 제일 먼저 달아나요.'),mandu:tr('속이 꽉 찬 만두예요. 통통 튀는 배로 누구든 밀어내요.'),chef:tr('두부인데 셰프예요. 모자가 구겨지는 것을 가장 싫어해요.'),pang:tr('칸마다 맛있는 것이 가득해요. 뚜껑은 늘 어디 있는지 몰라요.'),tok:tr('김 띠를 두른 동글동글 주먹밥이에요. 깨를 솔솔 뿌렸어요.'),kimbap:tr('구르는 것이 제일 빨라요. 속 재료를 자랑하고 다녀요.'),pancake:tr('폭신폭신 네 장을 쌓았어요. 버터가 미끄러질까 늘 조심해요.'),shrimp:tr('튀김옷이 바삭해요. 뜨거운 것은 여전히 무서워해요.'),fridge:tr('찰랑찰랑 커스터드 푸딩이에요. 셰프가 돌아보면 얼음이 돼요.'),bento:tr('다리가 여덟 개라 도시락에서 제일 바빠요. 깃발이 자랑이에요.'),sushi:tr('연어 이불을 덮고 김 띠를 꼭 맸어요. 벨트를 타면 늘 졸려요.'),fruit:tr('꼬투리 모자를 쓴 통통한 완두콩이에요. 언젠가 특대 도시락이 되는 것이 꿈이에요.'),bung:tr('비행 안경을 쓴 붕어빵이에요. 식기 전에 온 하늘을 날아 보는 것이 소원이에요.')};
const s=(id,name,short,text,get)=>({id,char:id.split('_')[0],name,short,text,get});
// get: 얻는 방법. stamp 출석체크 횟수, best [게임, 난이도, 점수], count [세는 것, 몇 번], coin 한입타운 동전, free 상점에서 무료, soon 별사탕 상점이 열리면 팔 스킨(아직 못 얻는다), month 그달의 퀘스트 선물(1~12월), clear 한입 비행대의 스테이지를 몇 개 깼는지(처음 한 번만 주는 한정 퀘스트), invite 친구를 몇 명 초대하면 받는 히든 스킨(얻기 전에는 ???로 보인다)
export const SKINS=[
  s('tofu_bee',tr('꿀벌 두부'),tr('꿀벌'),tr('꿀을 너무 좋아해서 꿀벌이 된 두부예요. 날개는 있지만 아직 날지는 못해요.'),{best:['tofu','one',800]}),
  s('tofu_sleep',tr('잠꾸러기 두부'),tr('잠꾸러기'),tr('잠자는 모자를 벗은 적이 없어요. 칼 소리에도 하품부터 해요.'),{stamp:STAMPS}),
  s('tofu_bean',tr('검은콩 두부'),tr('검은콩'),tr('검은콩으로 만든 고소한 두부예요. 밭에서 갓 돋은 새싹이 자랑이에요.'),{count:['reap',20]}),
  s('tofu_straw',tr('딸기우유 두부'),tr('딸기우유'),tr('딸기우유에 퐁당 빠졌다 나왔어요. 가까이 가면 달콤한 냄새가 나요.'),{coin:800}),
  s('tofu_king',tr('임금님 두부'),tr('임금님'),tr('왕관이 무거워서 고개를 못 숙여요. 망토는 식탁보로 만들었대요.'),{free:1}),
  s('tofu_space',tr('우주 비행사 두부'),tr('우주 비행사'),tr('달에서 콩을 심는 것이 꿈이에요. 헬멧 안에서는 자기 숨소리가 들려요.'),{free:1}),
  s('tofu_gold',tr('황금 두부'),tr('황금'),tr('친구를 셋이나 데려와서 온몸이 반짝반짝해졌어요. 무겁지만 자랑하느라 쉬지 않아요.'),{invite:3}),
  s('mandu_kim',tr('김치 만두'),tr('김치'),tr('매콤한 김치를 가득 넣었어요. 화난 것이 아니라 원래 얼굴이 빨개요.'),{count:['mandu',10]}),
  s('tok_run',tr('운동회 주먹밥'),tr('운동회'),tr('빨간 머리띠를 두르면 힘이 솟아요. 달리기는 늘 꼴찌지만 응원은 일등이에요.'),{count:['multi',5]}),
  s('kimbap_cap',tr('선장 김밥'),tr('선장'),tr('배는 없지만 모자는 있어요. 어디로 굴러가든 앞장서요.'),{coin:1200}),
  s('pancake_day',tr('생일 팬케이크'),tr('생일'),tr('날마다 생일이라고 우겨요. 촛불은 바람이 불어도 안 꺼져요.'),{free:1}),
  s('shrimp_sun',tr('여름휴가 새우'),tr('여름휴가'),tr('햇볕에 노릇노릇 익었어요. 밀짚모자를 쓰고 바다로 떠나는 중이에요.'),{free:1}),
  s('tofu_snow',tr('눈사람 두부'),tr('눈사람'),tr('첫눈이 오면 제일 먼저 밖으로 나가요. 목도리는 두부 한 모보다 길어요.'),{month:1}),
  s('pancake_choco',tr('초콜릿 팬케이크'),tr('초콜릿'),tr('누구에게 줄지 고민하다가 초콜릿이 다 녹아 버렸어요. 그래도 마음은 그대로예요.'),{month:2}),
  s('tok_bloom',tr('벚꽃 주먹밥'),tr('벚꽃'),tr('소풍날만 기다리는 분홍 주먹밥이에요. 바람이 불면 꽃잎이 하나씩 붙어요.'),{month:3}),
  s('bento_pirate',tr('해적 문어 소시지'),tr('해적'),tr('보물 지도를 따라갔더니 도시락 통이 나왔어요. 안대는 멋으로 하는 거래요.'),{soon:1}),
  s('sushi_mermaid',tr('인어 초밥'),tr('인어'),tr('바다가 그리워서 꼬리가 생겼어요. 노래를 부르면 물고기들이 모여들어요.'),{soon:1}),
  s('chef_knight',tr('기사 셰프 두부'),tr('기사'),tr('부엌을 지키는 용감한 기사예요. 투구 속에서 몰래 간식을 먹어요.'),{soon:1}),
  s('fridge_princess',tr('공주 푸딩'),tr('공주'),tr('딸기 성에 사는 공주예요. 걸을 때마다 드레스가 찰랑찰랑 흔들려요.'),{soon:1}),
  s('fruit_alien',tr('외계인 완두콩'),tr('외계인'),tr('비행접시를 타고 먼 별에서 왔어요. 지구에서 제일 좋아하는 것은 도시락이에요.'),{soon:1}),
  s('pang_robot',tr('로봇 도시락'),tr('로봇'),tr('버튼을 누르면 따끈한 밥이 나와요. 기름 대신 참기름을 마셔요.'),{soon:1}),
  s('mandu_magic',tr('마술사 만두'),tr('마술사'),tr('모자에서 토끼를 꺼냈는데 토끼가 다시 들어가지 않아요. 가장 잘하는 마술은 사라지기예요.'),{soon:1}),
  s('tok_party',tr('고깔 주먹밥'),tr('고깔'),tr('생일을 맞은 친구가 있으면 어디든 달려가요. 피리를 불면 색종이가 쏟아져요.'),{soon:1}),
  s('bung_galaxy',tr('은하 대장 붕어빵'),tr('은하 대장'),tr('열 개의 하늘을 지켜 낸 대장이에요. 비늘마다 밤하늘의 별이 하나씩 들어 있어요.'),{clear:10})];
// 한입 비행대 10스테이지를 깨면 받는 스킨
export const HERO='bung_galaxy';
// 그달의 퀘스트 선물. 아직 없는 달이면 빈 글
export const monthly=m=>SKINS.find(x=>x.get.month==m)?.id||'';
const own=(o,k)=>Object.hasOwn(o,k),by=Object.fromEntries([...Object.keys(CHARS).map(c=>({id:c,char:c,name:tr`기본 ${CHARS[c]}`,short:tr('기본'),text:base[c],get:{base:1}})),...SKINS].map(x=>[x.id,x]));
// 아직 얻지 못한 히든 스킨은 이름과 모습을 숨긴다
export const secret=(x,has)=>!!x.get.invite&&!has;
export const skin=id=>own(by,id)?by[id]:null;
// 도감 차례: 캐릭터마다 기본, 그다음 스킨
export const ALL=Object.keys(CHARS).flatMap(c=>[by[c],...SKINS.filter(x=>x.char==c)]);
// 다른 사람이 보낸 글이나 새 버전의 스킨일 수 있다. 모르는 것이면 빈 글
export const known=id=>typeof id=='string'&&own(by,id)?id:'';
export const artOf=id=>`art/${id.includes('_')?'s':'f'}_${id}.webp`;
export const wayOf=(x,paid=PAID)=>own(paid,x.id)?'paid':Object.keys(x.get)[0];
const TITLE={tofu:tr('두부 살려!'),mandu:tr('만두 밀치기')};
// 얻는 방법을 적은 글
export function howOf(x,paid=PAID){const w=wayOf(x,paid),v=x.get[w],n=(+v||0).toLocaleString();return w=='paid'?tr`상점에서 별사탕 ${paid[x.id].toLocaleString()}개`:w=='base'?tr('처음부터 함께해요'):w=='stamp'?tr`출석체크 ${v}번 하기`:w=='best'?single(v[0])?tr`${TITLE[v[0]]} ${v[2].toLocaleString()}점 넘기`:tr`${TITLE[v[0]]} ${modeName(v[1])}에서 ${v[2].toLocaleString()}점 넘기`:w=='coin'?tr`상점에서 한입타운 동전 ${n}개`:w=='free'?tr('상점에서 무료로 받기'):w=='soon'?tr('곧 상점에 나와요'):w=='month'?tr`${v}월 퀘스트 도장 모으기`:w=='invite'?tr`친구 ${v}명 초대하기`:w=='clear'?tr`한입 비행대 ${v}스테이지까지 모두 깨기`:v[0]=='reap'?tr`한입타운에서 작물 ${v[1]}개 거두기`:v[0]=='multi'?tr`친구와 함께 하기 ${v[1]}판`:tr`${TITLE[v[0]]} ${v[1]}판 하기`}

// ---- 저장: {own: {스킨: 얻은 날}, wear: {캐릭터: 스킨}, rep: 대표 캐릭터, at: 옷이나 대표를 바꾼 시각, n: {세는 것: 횟수}, stamp: [지금까지 출석한 수, 마지막 날]}
const KEY='skins',int=(v,b=1e9)=>Number.isInteger(v)&&v>0?Math.min(v,b):0,obj=v=>v&&typeof v=='object'&&!Array.isArray(v)?v:{};
// 망가진 것은 버린다. 모르는 스킨은 새 버전에서 얻은 것일 수 있어서 남겨 둔다
export function clean(d){d=obj(d);const r={own:{},wear:{},rep:own(CHARS,d.rep)?d.rep:'',at:int(d.at,9e15),n:{},stamp:[int(d.stamp?.[0],99999),int(d.stamp?.[1])]};
  for(const[k,v]of Object.entries(obj(d.own)))if(/^[a-z]{2,10}_[a-z]{2,10}$/.test(k)&&int(v))r.own[k]=int(v);for(const[k,v]of Object.entries(obj(d.n)))if(/^[a-z]{2,10}$/.test(k)&&int(v))r.n[k]=int(v,99999);
  for(const[k,v]of Object.entries(obj(d.wear)))if(own(CHARS,k)&&typeof v=='string'&&v.startsWith(k+'_')&&r.own[v])r.wear[k]=v;return r}
// 두 휴대폰의 것을 합친다. 얻은 것은 모두 갖고, 옷과 대표는 나중에 바꾼 쪽을 따른다
export function merge(a,b){const r={own:{...a.own},n:{...a.n}},late=b.at>a.at?b:a;for(const k in b.own)r.own[k]=Math.min(a.own[k]||1e9,b.own[k]);for(const k in b.n)r.n[k]=Math.max(a.n[k]||0,b.n[k]);
  return clean({...r,wear:late.wear,rep:late.rep,at:late.at,stamp:a.stamp[0]>b.stamp[0]||a.stamp[0]==b.stamp[0]&&a.stamp[1]>b.stamp[1]?a.stamp:b.stamp})}
const sort=o=>Object.fromEntries(Object.entries(o).sort(([a],[b])=>a<b?-1:1)),text=d=>JSON.stringify({...d,own:sort(d.own),wear:sort(d.wear),n:sort(d.n)});
const load=store=>{try{return clean(JSON.parse(store.get(KEY)))}catch{return clean(null)}};
// 이 휴대폰에서 그 캐릭터가 지금 입은 모습. 홈의 3D 거리와 결과 화면이 쓴다
const here={get:k=>{try{return localStorage.getItem(k)}catch{return null}}};
export const dressed=(c,store=here)=>known(load(store).wear[c])||c;
// 함께 하는 사람이 그 캐릭터에 입은 스킨. p는 방의 players/<자리>. 아무것도 안 입었거나 모르는 스킨이면 빈 글
export function wornBy(p,c){const l=typeof p?.wear=='string'?p.wear.split(','):[p?.face];return l.map(known).find(x=>x.startsWith(c+'_'))||''}
// Firestore의 글 모양
const I=n=>({integerValue:String(n)}),S=v=>({stringValue:v}),mapOf=(o,f)=>({mapValue:{fields:Object.fromEntries(Object.entries(o).map(([k,v])=>[k,f(v)]))}}),back=v=>Object.fromEntries(Object.entries(v?.mapValue?.fields||{}).map(([k,x])=>[k,x.stringValue??+x.integerValue]));
export const pack=d=>({own:mapOf(d.own,I),wear:mapOf(d.wear,S),rep:S(d.rep),at:I(d.at),n:mapOf(d.n,I),stamp:mapOf({n:d.stamp[0],d:d.stamp[1]},I)});
export const unpack=f=>{const t=back(f?.stamp);return clean({own:back(f?.own),wear:back(f?.wear),rep:f?.rep?.stringValue,at:+f?.at?.integerValue,n:back(f?.n),stamp:[t.n,t.d]})};

// changed: 스킨이 바뀌면 부른다. endless: 동전이 줄지 않는 시험 계정인지
export function createSkins({store,account=null,wore=()=>{},clock=()=>account?.now()??Date.now(),endless=()=>false,changed=()=>{},paid=PAID}){
  const get=()=>load(store),today=()=>dayOf(clock());let timer=0,busy=null,dirty=true,last=0,who='';
  const put=d=>{store.set(KEY,text(d));dirty=true;clearTimeout(timer);if(account?.user)timer=setTimeout(soon,2000);changed()},soon=()=>sync().catch(e=>{console.warn('skins',e.message);clearTimeout(timer);timer=setTimeout(soon,30000)});
  const has=(id,d=get())=>!!skin(id)&&(!id.includes('_')||!!d.own[id]);
  // 지금까지 한 만큼 [한 것, 해야 할 것]
  const progress=(x,d=get())=>{const w=wayOf(x,paid),v=x.get[w];if(w=='stamp')return[Math.min(d.stamp[0],v),v];if(w=='clear')return[Math.min(v,Math.max(0,(d.n.flight||1)-1)),v];if(w=='count')return[Math.min(v[1],d.n[v[0]]||0),v[1]];if(w=='best')return[Math.min(v[2],Math.floor(+store.get(bestKey(v[0],v[1]))||0)),v[2]];return null};
  const ready=(x,d=get())=>{if(has(x.id,d))return false;const p=progress(x,d);return!!p&&p[0]>=p[1]},grant=(d,id)=>{d.own[id]=today()};
  // 출석은 하루에 한 번. 하루를 빠져도 이어진다. 휴대폰 시계를 뒤로 돌려도 다시 찍을 수 없다
  const stampable=(d=get())=>today()>d.stamp[1];
  // ---- 로그인한 사람의 스킨은 skins/<사용자>에 둔다
  const sync=()=>busy??=(async()=>{const uid=account?.user?.uid;if(!uid)return;const doc=`${account.root}/skins/${uid}`,gone=()=>account.user?.uid!=uid;
    for(let i=0;;i++){const r=(await account.api(account.root+':batchGet',{documents:[doc]}))[0];if(gone())return;const far=r.found?unpack(r.found.fields):null,mine=get(),d=far?merge(mine,far):mine;
      // 유료로 바뀐 뒤에는 서버에 산 것으로 적힌 것만 내 것이다
      for(const k in d.own)if(own(paid,k)&&!far?.own[k]){delete d.own[k];if(d.wear[k.split('_')[0]]==k)delete d.wear[k.split('_')[0]]}
      if(text(d)!=text(mine)){store.set(KEY,text(d));changed()}
      if(text(far||clean(null))!=text(d))try{await account.api(account.root+':commit',{writes:[{update:{name:doc,fields:pack(d)},currentDocument:r.found?{updateTime:r.found.updateTime}:{exists:false}}]})}catch(e){if(i<3&&!gone()&&[400,404,409,412].includes(e.status))continue;throw e}
      if(gone())return;if(text(get())==text(d)){dirty=false;last=Date.now();who=uid;return}}})().finally(()=>{busy=null});
  account?.listen(what=>{if((what=='sync'||what=='in')&&account.user&&(dirty||who!=account.user.uid||Date.now()-last>3e5))soon();if(what=='out'){clearTimeout(timer);dirty=true;who='';changed()}});
  // 로그아웃하기 전에 올리지 못한 스킨을 올린다
  account?.saving?.(async()=>{if(dirty||busy){await busy?.catch(()=>{});await sync()}});
  return{has,progress,ready,sync,get data(){return get()},get coins(){return createPlan(store,clock,endless()).coins},
    get count(){const d=get();return ALL.filter(x=>has(x.id,d)).length},
    // 도감에 나오는 스킨. 아직 살 수 없는 유료 스킨도 값이 정해지면 나온다
    worn:c=>known(get().wear[c])||c,get rep(){return get().rep},
    // 친구에게 보일 모습. 대표를 정하지 않았으면 빈 글
    get face(){const d=get();return d.rep?known(d.wear[d.rep])||d.rep:''},
    // 방에 들어갈 때 알릴 옷. 게임을 하는 동안 친구 화면에도 이 모습으로 나온다
    get worns(){return Object.values(get().wear).filter(known).join()},
    get stamps(){return get().stamp[0]},get stampable(){return stampable()},
    // 받을 것이 있는지. 홈의 스킨 단추에 빨간 점이 뜬다
    get news(){const d=get();return SKINS.some(x=>ready(x,d))},
    // 한정 퀘스트로 받을 수 있는 스킨이 있는지
    get prize(){return ready(skin(HERO))},
    tally(k,n=1){const d=get();d.n[k]=int((d.n[k]||0)+n,99999);put(d)},
    // 가장 멀리 간 곳을 적는다(한입 비행대의 스테이지)
    reach(k,n){const d=get();if(n>(d.n[k]||0)){d.n[k]=int(n,99999);put(d)}},
    // 출석한다. 스킨은 스킨 얻기의 도전에서 따로 받는다
    stamp(){const d=get();if(!stampable(d))return null;d.stamp=[d.stamp[0]+1,today()];const coin=payOf(d.stamp[0]);createPlan(store,clock).earn(coin);put(d);return{coin}},
    // 얻는다. 안 되면 까닭을 돌려준다
    take(id){const x=skin(id),d=get(),w=x&&wayOf(x,paid);if(!x||has(id,d))return tr('이미 갖고 있어요.');if(w=='paid'||w=='soon')return tr('별사탕 결제는 아직 준비하고 있어요.');if(w=='coin'){const why=createPlan(store,clock,endless()).pay(x.get.coin);if(why)return why}else if(w!='free'&&!ready(x,d))return tr('아직 조건을 채우지 못했어요.');grant(d,id);put(d);return''},
    nameOf:id=>skin(id)?.name||'',
    // 달 선물. 그달의 스킨이 없거나 이미 있으면 동전을 준다
    award(month){const id=monthly(month%12+1),d=get();if(!id||has(id,d)){createPlan(store,clock,endless()).earn(PRIZE);return{coin:PRIZE}}grant(d,id);put(d);return{skin:id}},
    // 퀘스트를 마치고 받는 스킨
    give(id){const d=get();if(!skin(id)||has(id,d))return;grant(d,id);put(d)},
    wear(id){const x=skin(id),d=get();if(!x||!has(id,d))return;if(id==x.char)delete d.wear[x.char];else d.wear[x.char]=id;d.at=Math.max(d.at+1,Math.round(clock()));put(d);if(id!=x.char)wore()},
    lead(c){const d=get();if(!own(CHARS,c))return;d.rep=c;d.at=Math.max(d.at+1,Math.round(clock()));put(d)}}}

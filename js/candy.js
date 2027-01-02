// 별사탕: 돈으로 사는 화폐. 한입타운 동전과는 따로다. 스킨과 꾸미기에만 쓰고, 점수에 도움이 되는 것은 팔지 않는다.
// 아직 문을 열지 않았다. 시험 계정(testers.js)에서만 미리보기로 나오고, 미리보기는 돈도 진짜 스킨도 건드리지 않는다. 문을 여는 순서는 README의 "별사탕"에 있다
// 1개는 100원. more는 덤이다. 산 것(paid)과 덤이나 선물로 받은 것(free)을 따로 적는다. 환불은 산 것만 된다
import {tr} from './lang.js';
const own=(o,k)=>Object.hasOwn(o,k);
export const PACKS=[{id:'candy1',n:10,more:0,won:1000,name:tr('별사탕 한 줌')},{id:'candy2',n:30,more:3,won:3000,name:tr('별사탕 한 봉지')},{id:'candy3',n:50,more:7,won:5000,name:tr('별사탕 한 병')},{id:'candy4',n:100,more:20,won:10000,name:tr('별사탕 한 상자')}];
// 문을 열 때 팔 스킨과 값(별사탕 수). 그때 skins.js의 PAID로 옮긴다
// 세트마다 하나씩 있는 특별 스킨은 30개, 나머지는 20개. 세트로 사면 더 싸다(won은 세트 값)
export const SETS=[
  {id:'set_sea',name:tr('바다 세트'),text:tr('바닷바람을 맞으며 떠나는 네 친구'),ids:['sushi_mermaid','bento_pirate','kimbap_cap','shrimp_sun'],won:70},
  {id:'set_royal',name:tr('왕궁 세트'),text:tr('반짝이는 성에 사는 세 친구'),ids:['fridge_princess','tofu_king','chef_knight'],won:55},
  {id:'set_space',name:tr('우주 세트'),text:tr('별 사이를 여행하는 세 친구'),ids:['tofu_space','fruit_alien','pang_robot'],won:55},
  {id:'set_party',name:tr('생일 파티 세트'),text:tr('축하하러 달려온 세 친구'),ids:['mandu_magic','pancake_day','tok_party'],won:55}];
export const PRICES=Object.fromEntries(SETS.flatMap(s=>s.ids.map((id,i)=>[id,i?20:30])));
// 스킨이 아닌 것: 카트의 겉모습(games/kart/looks.js)과 우리 집의 겉모습(farm/houselooks.js). 모습만 바뀐다
// cat: 한입타운 꾸미기에서 나오는 칸(plan.js의 CATS). 새 물건은 여기에 한 줄 더한다
const kart=(id,name,text,set)=>({id:'kart_'+id,kind:'kart',look:id,name,text,set,n:40}),home=(id,name,text)=>({id:'house_'+id,kind:'house',look:id,name,text,set:id,cat:'build',n:30}),
  // 꾸미기 물건(모양은 farm/vips.js). 한 번 살 때마다 max개씩, most개까지 늘어난다. 큰 것일수록 적게 들었다. size: 차지하는 칸, wet: 물 위에만, walk: 캐릭터가 지나갈 수 있다
  deco=(id,cat,n,size,name,text,more)=>({id:'deco_'+id,kind:'deco',look:id,name,text,cat,n,size,max:size>2?1:size>1?2:{path:50,fence:20}[cat]||10,most:cat=='path'?600:size>1?50:400,...more});
export const GOODS=[kart('ship',tr('해적선 카트'),tr('황금 물고기가 앞장서는 배예요. 부스터를 쓰면 물보라가 튀어요.'),'sea'),kart('pumpkin',tr('호박 마차 카트'),tr('무도회에 늦지 않게 달려요. 부스터를 쓰면 금가루가 날려요.'),'royal'),kart('saucer',tr('비행접시 카트'),tr('바퀴가 달린 비행접시예요. 부스터를 쓰면 별빛이 따라와요.'),'space'),kart('cake',tr('케이크 카트'),tr('촛불이 꺼지지 않는 케이크예요. 부스터를 쓰면 색종이가 터져요.'),'party'),
  home('sea',tr('뒤집힌 배 집'),tr('커다란 배를 뒤집어 지붕으로 얹었어요. 창문은 배의 둥근 창이에요.')),home('royal',tr('작은 성'),tr('뾰족한 보라색 지붕과 깃발이 있는 나만의 성이에요.')),home('space',tr('로켓 집'),tr('언제든 별나라로 떠날 수 있는 집이에요. 아직 떠난 적은 없어요.')),home('party',tr('케이크 집'),tr('크림 지붕에 촛불을 켠 집이에요. 날마다 생일 같아요.')),
  deco('crystal','tree',8,1,tr('별빛 수정나무'),tr('수정으로 된 잎 사이에 별 열매가 열려요. 밤이 되면 은은하게 빛나요.')),deco('cotton','tree',8,1,tr('솜사탕 나무'),tr('지팡이 사탕 줄기에 폭신한 솜사탕이 피었어요. 비가 와도 녹지 않아요.')),
  deco('moonflower','flower',6,1,tr('달빛 튤립 정원'),tr('꽃잎 속에 달빛을 담은 튤립이에요. 밤에 꽃이 하나씩 켜져요.')),deco('royalfence','fence',6,1,tr('왕궁 장미 울타리'),tr('대리석 기둥과 금빛 하트에 장미 덩굴이 감겨 있어요.')),
  deco('starpath','path',5,1,tr('별자리 길'),tr('밤하늘을 깔아 만든 길이에요. 이어서 놓으면 은하수가 돼요.'),{walk:true}),
  deco('carousel','deco',15,2,tr('회전목마 오르골'),tr('조랑말 다섯 마리가 빙글빙글 도는 커다란 오르골이에요.')),deco('rainbow','deco',12,2,tr('무지개 문'),tr('구름 사이에 걸린 무지개예요. 캐릭터들이 아래로 지나다녀요.'),{walk:true}),
  deco('balloon','big',15,2,tr('열기구'),tr('두부가 탄 열기구가 둥실둥실 떠 있어요. 멀리 가지 않게 줄로 묶어 두었어요.')),
  deco('pearl','sea',12,2,tr('인어의 진주 조개'),tr('커다란 조개 속에 달처럼 빛나는 진주가 들어 있어요. 모래사장이 잘 어울려요.')),deco('swan','sea',12,2,tr('백조 배'),tr('왕관을 쓴 백조가 두부 친구들을 태우고 물 위를 떠다녀요.'),{wet:true}),
  deco('galleon','port',20,2,tr('별빛 범선'),tr('돛마다 별을 수놓은 배예요. 밤에는 전구 줄에 불이 켜져요.'),{wet:true}),deco('ferris','port',15,3,tr('바닷가 관람차'),tr('색색의 객차가 천천히 도는 관람차예요. 모래사장에서 바다가 한눈에 보여요.'))];
export const good=id=>GOODS.find(g=>g.id==id);
const priceOf=id=>own(PRICES,id)?PRICES[id]:good(id)?.n||0;
const sum=l=>l.reduce((a,id)=>a+PRICES[id],0);
// 세트에서 아직 없는 것만 산다. 이미 산 것이 있으면 남은 만큼만 같은 비율로 깎아 준다. was: 하나씩 살 때의 값
export function deal(s,has){const ids=s.ids.filter(id=>!has(id)),was=sum(ids);return{ids,was,n:Math.ceil(was*s.won/sum(s.ids))}}
const KEY='candy-trial',int=v=>Number.isInteger(v)&&v>0?Math.min(v,1e6):0;
// 망가진 저장은 버린다
// own: 가진 것, n: 꾸미기 물건을 몇 개 가졌는지. n이 없으면 한 번에 5개, 40개, 200개씩 팔던 때 산 것이다(more: 그때 더 산 횟수)
const before=(g,d)=>(g.cat=='path'?200:g.size>1?5:40)*(1+int(d.more&&own(d.more,g.id)?d.more[g.id]:0));
export function clean(d){d=d&&typeof d=='object'&&!Array.isArray(d)?d:{};const mine=[...new Set(Array.isArray(d.own)?d.own:[])].filter(k=>typeof k=='string'&&priceOf(k)),n={};for(const k of mine){const g=good(k);if(g?.max)n[k]=Math.min(g.most,int(d.n&&own(d.n,k)?d.n[k]:0)||before(g,d))}return{paid:int(d.paid),free:int(d.free),own:mine,n,log:(Array.isArray(d.log)?d.log:[]).filter(x=>x&&typeof x=='object'&&(PACKS.some(p=>p.id==x.id)||SETS.some(s=>s.id==x.id)||priceOf(x.id))&&Number.isInteger(x.n)).map(x=>({id:x.id,n:x.n,at:Number.isFinite(x.at)?x.at:0})).slice(0,50)}}
// 덤으로 받은 것부터 쓴다. 산 것이 끝까지 남아야 환불받기 좋다. 모자라면 null
export function spend(d,n){if(!int(n)||d.paid+d.free<n)return null;const f=Math.min(d.free,n);return{...d,free:d.free-f,paid:d.paid-(n-f)}}
export function createTrial(store,clock=Date.now){
  const get=()=>{try{return clean(JSON.parse(store.get(KEY)))}catch{return clean(null)}},put=d=>store.set(KEY,JSON.stringify(clean(d)));
  return{get data(){return get()},get total(){const d=get();return d.paid+d.free},has:id=>get().own.includes(id),
    // 모두 몇 개 가졌는지, 더 못 사는지. hold: 계정에 적힌 수나 이미 놓은 수가 더 많으면 그만큼 가진 것으로 친다
    room(id){const d=get();return d.own.includes(id)?d.n[id]||1:0},full(id){const g=good(id),n=this.room(id);return g?.max?n+g.max>g.most:n>0},
    hold(id,c){const d=get();if(!good(id)||!int(c)||c<=this.room(id))return;if(!d.own.includes(id))d.own.push(id);d.n[id]=c;put(d)},
    // 한입타운 물건(꾸미기와 집)만 비운다. 별사탕은 그대로다
    drop(){const d=get();d.own=d.own.filter(id=>!['deco','house'].includes(good(id)?.kind));d.n={};put(d)},
    charge(id){const p=PACKS.find(x=>x.id==id),d=get();if(!p)return false;d.paid+=p.n;d.free+=p.more;d.log.unshift({id,n:p.n+p.more,at:clock()});put(d);return true},
    // 안 되면 까닭을 돌려준다
    buy(id){const d=get(),n=priceOf(id);if(!n)return tr('팔지 않는 스킨이에요.');const g=good(id),had=d.own.includes(id);if(g?.max?this.full(id):had)return g?.max?tr`이 물건은 ${g.most}개까지 가질 수 있어요.`:tr('이미 갖고 있어요.');const r=spend(d,n);if(!r)return tr`별사탕이 ${n-d.paid-d.free}개 모자라요.`;if(!had)r.own=[...d.own,id];if(g?.max)r.n={...d.n,[id]:(had?d.n[id]:0)+g.max};r.log=[{id,n:-n,at:clock()},...d.log];put(r);return''},
    buySet(id){const s=SETS.find(x=>x.id==id),d=get();if(!s)return tr('팔지 않는 스킨이에요.');const{ids,n}=deal(s,k=>d.own.includes(k));if(!ids.length)return tr('이미 갖고 있어요.');const r=spend(d,n);if(!r)return tr`별사탕이 ${n-d.paid-d.free}개 모자라요.`;r.own=[...d.own,...ids];r.log=[{id,n:-n,at:clock()},...d.log];put(r);return''},
    reset(){store.set(KEY,'')}}}

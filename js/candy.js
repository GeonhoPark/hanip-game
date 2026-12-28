// 별사탕: 돈으로 사는 화폐. 한입타운 동전과는 따로다. 스킨과 꾸미기에만 쓰고, 점수에 도움이 되는 것은 팔지 않는다.
// 아직 문을 열지 않았다. 시험 계정(testers.js)에서만 미리보기로 나오고, 미리보기는 돈도 진짜 스킨도 건드리지 않는다. 문을 여는 순서는 README의 "별사탕"에 있다
// 1개는 100원. more는 덤이다. 산 것(paid)과 덤이나 선물로 받은 것(free)을 따로 적는다. 환불은 산 것만 된다
import {tr} from './lang.js';
export const PACKS=[{id:'candy1',n:10,more:0,won:1000,name:tr('별사탕 한 줌')},{id:'candy2',n:30,more:3,won:3000,name:tr('별사탕 한 봉지')},{id:'candy3',n:50,more:7,won:5000,name:tr('별사탕 한 병')},{id:'candy4',n:100,more:20,won:10000,name:tr('별사탕 한 상자')}];
// 문을 열 때 팔 스킨과 값(별사탕 수). 그때 skins.js의 PAID로 옮긴다
export const PRICES={tofu_king:20,pancake_day:20,shrimp_sun:20,tofu_space:30};
const KEY='candy-trial',own=(o,k)=>Object.hasOwn(o,k),int=v=>Number.isInteger(v)&&v>0?Math.min(v,1e6):0;
// 망가진 저장은 버린다
export function clean(d){d=d&&typeof d=='object'&&!Array.isArray(d)?d:{};return{paid:int(d.paid),free:int(d.free),own:[...new Set(Array.isArray(d.own)?d.own:[])].filter(k=>typeof k=='string'&&own(PRICES,k)),log:(Array.isArray(d.log)?d.log:[]).filter(x=>x&&typeof x=='object'&&(PACKS.some(p=>p.id==x.id)||own(PRICES,x.id))&&Number.isInteger(x.n)).map(x=>({id:x.id,n:x.n,at:Number.isFinite(x.at)?x.at:0})).slice(0,50)}}
// 덤으로 받은 것부터 쓴다. 산 것이 끝까지 남아야 환불받기 좋다. 모자라면 null
export function spend(d,n){if(!int(n)||d.paid+d.free<n)return null;const f=Math.min(d.free,n);return{...d,free:d.free-f,paid:d.paid-(n-f)}}
export function createTrial(store,clock=Date.now){
  const get=()=>{try{return clean(JSON.parse(store.get(KEY)))}catch{return clean(null)}},put=d=>store.set(KEY,JSON.stringify(clean(d)));
  return{get data(){return get()},get total(){const d=get();return d.paid+d.free},has:id=>get().own.includes(id),
    charge(id){const p=PACKS.find(x=>x.id==id),d=get();if(!p)return false;d.paid+=p.n;d.free+=p.more;d.log.unshift({id,n:p.n+p.more,at:clock()});put(d);return true},
    // 안 되면 까닭을 돌려준다
    buy(id){const d=get(),n=own(PRICES,id)?PRICES[id]:0;if(!n)return tr('팔지 않는 스킨이에요.');if(d.own.includes(id))return tr('이미 갖고 있어요.');const r=spend(d,n);if(!r)return tr`별사탕이 ${n-d.paid-d.free}개 모자라요.`;r.own=[...d.own,id];r.log=[{id,n:-n,at:clock()},...d.log];put(r);return''},
    reset(){store.set(KEY,'')}}}

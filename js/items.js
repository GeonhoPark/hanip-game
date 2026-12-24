// 게임마다 있는 아이템과 이벤트의 설명. 시작 화면, 일시정지, 대기실, 게임 중 안내가 모두 이 목록을 쓴다.
// kind: power 필살 아이템, event 깜짝 이벤트, bonus 보너스. multi:true면 친구와 함께 할 때만 나온다.
// 언제 얼마나 나오는지는 rules.js, 실제로 벌어지는 일은 각 게임의 items:{id:{spawn,start,end}}에 있다.
import {numbers} from './rules.js';
const svg=s=>`<svg viewBox="0 0 48 48" aria-hidden="true">${s}</svg>`;
export const KINDS={power:'필살 아이템',event:'깜짝 이벤트',bonus:'보너스'};
export const ITEMS={
  tofu:[{id:'bean',kind:'bonus',name:'콩',text:'도마 위에 나온 콩을 먹으면 50점을 더 받아요.',
    icon:svg('<ellipse cx="24" cy="25" rx="17" ry="13" fill="#f2c53d" stroke="#5b2a10" stroke-width="3" transform="rotate(-18 24 25)"/><path d="M19 28q5 3 10-2" fill="none" stroke="#7a4a12" stroke-width="3.5" stroke-linecap="round"/><path d="M14 21q4-6 10-6" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>')}],
  kimbap:[{id:'oil',kind:'power',name:'참기름',shout:'참기름 질주!',text:'먹으면 잠깐 번쩍이며 질주해요. 장애물을 다 부수고, 부술수록 점수가 커져요!',
    icon:svg('<path d="M20 11h8v7q8 4 8 12v10q0 4-4 4H16q-4 0-4-4V30q0-8 8-12z" fill="#a4540f" stroke="#5b2a10" stroke-width="3" stroke-linejoin="round"/><rect x="18.5" y="3.5" width="11" height="8" rx="2.5" fill="#ffcf33" stroke="#5b2a10" stroke-width="3"/><path d="M12 28h24v9H12z" fill="#fff0c9" stroke="#5b2a10" stroke-width="2.5"/><path d="M24 29.5q4 4 0 6-4-2 0-6z" fill="#f2a51f"/>')}]};
export const itemsOf=(id,multi)=>(ITEMS[id]||[]).filter(x=>multi||!x.multi);

// 한 판의 진행. 언제 나올지는 rand로만 정하고 내가 먹었는지에 영향받지 않아서, 함께 하기에서도 모두 같은 순간에 나온다.
//   hooks[id]: spawn() 화면에 내놓기, start(초) 효과 시작, end() 효과 끝. ui: 화면 표시(guide.js)
const WARN=1.6;
export function createItems({id,multi,rand,hooks,ui}){
  const list=itemsOf(id,multi).filter(x=>hooks[x.id]).map(x=>({x,h:hooks[x.id]}));let on=true;
  const draw=s=>s.n.every+(rand()*2-1)*s.n.spread,find=k=>list.find(s=>s.x.id==k);
  const begin=s=>{s.full=s.left=s.n.last;s.h.start?.(s.left);ui?.start(s.x)},stop=s=>{if(!(s.left>0))return;s.left=0;s.h.end?.();ui?.stop(s.x)};
  return{
    reset(D){on=true;ui?.clear();for(const s of list){stop(s);s.n=numbers(D,s.x);s.next=s.n.first;s.warn=0;s.left=0}},
    step(dt){for(const s of list){
      if(s.left>0){s.left-=dt;if(s.left<=0){s.left=1e-9;stop(s)}else ui?.gauge(s.x,s.left/s.full,s.left)}
      if(s.warn>0&&(s.warn-=dt)<=0&&on)begin(s);
      if((s.next-=dt)<=0){s.next=s.n.life+draw(s);if(s.x.kind=='event'){s.warn=WARN;ui?.warn(s.x)}else{s.h.spawn();if(on)ui?.spawn(s.x)}}}},
    // 게임이 먹었다고 알린다. 혼자 할 때 사라질 시간이 정해진 아이템은 먹은 때부터 다시 센다
    take(k){const s=find(k);ui?.take(s.x);if(!multi&&s.n.life)s.next=draw(s);if(s.n.last)begin(s)},
    life:k=>find(k).n.life,left:k=>Math.max(0,find(k)?.left||0),active:k=>(find(k)?.left||0)>0,
    // 내 판이 끝났다. 나오는 순서는 계속 이어 가고 효과만 멈춘다
    out(){on=false;list.forEach(stop);ui?.clear()},
    // 시험용: 바로 나오게 하거나 한동안 안 나오게
    set(k,sec){find(k).next=sec}};
}

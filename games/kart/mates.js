// 함께 달리기: 친구 카트를 부드럽게 따라 그리고, 떨어뜨린 기름과 던진 완두콩을 서로 알린다. 화면은 모른다(tests/kart.mjs)
// 저마다 자기 카트만 운전하고 0.1초마다 알린다. 아이템에 맞았는지는 맞는 사람의 기기가 정한다(보이는 대로 피할 수 있게)
// 보내는 값: [나아간 거리, 옆자리, 길에서 틀어진 각, 빠르기, 핸들, 상태, 소식 셋...]. 소식: [번호, 종류, 값, 값, 값, 시각]
export const OIL=1,PEA=2,GONE=3,KEEP=3;
const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
// 상태를 숫자 하나로: 빨라짐 1, 빙글 2, 뚜껑 4, 고추 8, 드리프트 쪽 16/32, 불꽃 64/128
export const packState=k=>(k.boost>0?1:0)|(k.spin>0?2:0)|(k.guard>0?4:0)|(k.hot>0?8:0)|(k.drift>0?16:k.drift<0?32:0)|(k.charge>1.5?128:k.charge>.65?64:0);
export const readState=b=>({boost:b&1?.2:0,spinning:!!(b&2),guard:b&4?.3:0,hot:b&8?.2:0,drift:b&16?1:b&32?-1:0,charge:b&128?1.6:b&64?.8:0});
export function createNews(on){let n=0;const mine=[],seen={};return{
  // 내 소식을 적는다. 번호를 돌려준다
  tell(kind,a,b,c,t){n++;mine.push([n,kind,a,b,c,t]);if(mine.length>KEEP)mine.shift();return n},
  list:()=>mine.flat(),
  // 친구의 소식 가운데 처음 보는 것만 차례로 넘긴다
  read(slot,v){for(let i=6;i+5<v.length;i+=6){const[id,kind,a,b,c,t]=v.slice(i,i+6);if(id<=(seen[slot]||0))continue;seen[slot]=id;on(slot,{id,kind,a,b,c,t})}}}}
// 받은 값(s)은 lag초 전의 것이라 빠르기만큼 앞으로 당기고, 어긋난 만큼은 조금씩 맞춘다
export function follow(k,s,lag,dt){const p=s[0]+cl(s[3],-10,70)*lag;if(k.fresh||Math.abs(p-k.p)>14||Math.abs(s[1]-k.d)>50){k.fresh=false;k.p=p;k.d=s[1];k.turn=s[2]}else{k.p+=cl(s[3],-10,70)*dt;k.p+=(p-k.p)*Math.min(1,dt*3.5);k.d+=(s[1]-k.d)*Math.min(1,dt*12);k.turn+=(s[2]-k.turn)*Math.min(1,dt*12)}k.v=s[3];k.steer=cl(s[4],-1,1);return k}

// 이상 징후를 가려낸다. 화면과 상관없이 돌아가서 tests/watch.mjs가 그대로 시험한다. 기준 숫자는 모두 여기 있다
export const LIMITS={score:.5,lead:3,leadFrom:.1,coins:20000,errors:10,drop:.4,jump:3,visits:5};
const DAY=864e5,num=n=>Math.round(n).toLocaleString('ko-KR');
// d: {now, today, errors:[{id,k,m,n,t}], boards:[{title,mode,top,list:[{nick,score}]}], users:[{nick,coins,broken,tester}], rooms:[{code,created}], asks:[답을 기다리는 문의], days:{날짜 번호:{visit}}}
// 못 불러온 것은 null로 온다. level: bad는 바로 볼 것, warn은 살펴볼 것
export function watch(d,rude=()=>false){const r=[],add=(level,tab,text)=>r.push({level,tab,text});
  if(d.asks?.length)add('bad','asks',`답을 기다리는 문의가 ${d.asks.length}건 있어요`);
  const near=(d.errors||[]).filter(e=>d.now-e.t<7*DAY),rep=near.filter(e=>e.k=='report'),err=near.filter(e=>e.k!='report'&&d.now-e.t<DAY);
  if(rep.length)add('bad','errors',`최근 7일 동안 신고가 ${rep.length}건 있어요`);
  const many=err.filter(e=>e.n>=LIMITS.errors);if(many.length)add('bad','errors',`${LIMITS.errors}번 넘게 난 오류가 ${many.length}가지 있어요`);
  if(err.length>many.length)add('warn','errors',`하루 사이에 난 오류가 ${err.length-many.length}가지 있어요`);
  for(const b of d.boards||[]){const[x,y]=b.list;if(!x)continue;const where=`${b.title} ${b.mode}`;
    for(const p of b.list)if(p.score>=b.top*LIMITS.score)add('bad','boards',`${where}: ${p.nick} 님의 ${num(p.score)}점은 너무 높아요`);
    if(y&&x.score<b.top*LIMITS.score&&x.score>=b.top*LIMITS.leadFrom&&x.score>=y.score*LIMITS.lead)add('warn','boards',`${where}: 1등(${num(x.score)}점)이 2등의 ${Math.floor(x.score/Math.max(1,y.score))}배예요`)}
  const names=new Set([...(d.users||[]),...(d.boards||[]).flatMap(b=>b.list)].map(x=>x.nick).filter(n=>n&&rude(n)));if(names.size)add('bad','people',`나쁜 말이 든 닉네임이 ${names.size}개 있어요`);
  for(const u of d.users||[]){if(u.broken)add('bad','people',`${u.nick||'이름 없음'} 님의 한입타운 자료를 읽을 수 없어요`);else if(!u.tester&&u.coins>=LIMITS.coins)add('warn','people',`${u.nick||'이름 없음'} 님의 동전이 ${num(u.coins)}개로 아주 많아요`)}
  const old=(d.rooms||[]).filter(x=>d.now-x.created>6*36e5);if(old.length)add('warn','home',`치우지 못한 죽은 방이 ${old.length}개 있어요. 아래 표에서 닫아 주세요`);
  // 어제를 그 앞 7일의 평균과 견준다. 센 날이 사흘은 있어야 한다
  if(d.days){const v=n=>d.days[d.today-n]?.visit,a=[2,3,4,5,6,7,8].map(v).filter(x=>x!=null),m=a.reduce((x,y)=>x+y,0)/a.length,y=v(1)||0;if(a.length>=3&&m>=LIMITS.visits){if(y<m*LIMITS.drop)add('bad','home',`어제 방문이 ${num(y)}명으로 평소(${num(m)}명)보다 크게 줄었어요`);else if(y>m*LIMITS.jump)add('warn','home',`어제 방문이 ${num(y)}명으로 평소(${num(m)}명)보다 크게 늘었어요`)}}
  return r.sort((a,b)=>(a.level=='warn')-(b.level=='warn'))}

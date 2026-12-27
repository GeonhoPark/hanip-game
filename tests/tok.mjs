// 한입 톡톡의 판 규칙 시험
import {createBoard,W,LIMIT,WALL} from '../games/tok/board.js';
let bad=0;const o=(n,ok,...a)=>{if(!ok)bad++;console.log(ok?'ok  ':'FAIL',n,...ok?[]:a)},seed=a=>()=>(a=a*16807%2147483647)/2147483647,OY=-9.35;
const draw=rows=>{const b=createBoard(seed(5),6);b.paint(rows);return b},show=b=>b.cells().map(p=>[p.r,p.c,p.k].join()).join(' ');
{const b=draw(['11......']),h=b.hit([0,2],1);o('셋이면 터짐',h.pop.size==3&&!h.fall.length);o('미리 보기는 판을 안 바꿈',b.cells().length==2);b.apply(h);o('터지면 빈 판',!b.cells().length&&!b.rows)}
{const b=draw(['12......']),h=b.hit([0,2],2);o('둘이면 붙기만',!h.pop.size);b.apply(h);o('붙은 자리',b.at(0,2)?.k==2)}
{const b=draw(['11......','23.....','4.......']),h=b.hit([0,2],1);o('끊어지면 매달린 친구가 떨어짐',h.pop.size==3&&h.fall.length==3,h.fall.length)}
{const b=draw(['11.5....','23.....']),h=b.hit([0,2],1);b.apply(h);o('천장에 붙은 친구는 남음',show(b)=='0,3,5',show(b))}
{const b=draw(['00000000','1111111','22222222','3333333']),h=b.hit([4,3],'hot');o('고추는 둘레를 터뜨림',h.pop.size>=6&&h.pop.size<=10&&h.pop.has(h.me),h.pop.size)}
{const b=draw(['11223344']),h=b.hit([1,1],'mix');o('비빔밥은 닿은 무리를 모두',h.pop.size==5,h.pop.size);const q=draw(['1.......']).hit([0,7],'mix');o('비빔밥이 아무도 안 닿으면 혼자 사라짐',q.pop.size==1)}
{const b=createBoard(seed(3),4),t=b.trace(0,OY,1.2);o('벽에서 튕기고 천장에 붙음',t.bounce>0&&t.cell[0]==0&&t.pts.every(([x,y])=>Math.abs(x)<=WALL+1e-9&&y<=1e-9))}
let same=true,free=true,linked=true,inside=true,mixed=0;
for(let s=1;s<=40;s++){const mk=()=>{const b=createBoard(seed(s),4+s%3);b.push(5);return b},b=mk(),c=mk(),r=seed(s+50);
  for(let n=0;n<70&&b.rows<LIMIT+2;n++){const a=(r()-.5)*2.6,k=b.draw();c.draw();const t=b.trace(0,OY,a),u=c.trace(0,OY,a);if(!t.cell||b.at(...t.cell)){free=false;break}const h=b.hit(t.cell,k);mixed+=h.fall.length;b.apply(h);c.apply(c.hit(u.cell,k));if(n%9==8){b.push();c.push()}
    if(b.cells().some(p=>b.at(p.r,p.c)!=p||p.c>=b.wide(p.r)))inside=false;
    const up=new Set(b.cells().filter(p=>!p.r));for(const p of up)for(const q of b.touch(p))up.add(q);if(up.size!=b.cells().length)linked=false}
  if(show(b)!=show(c))same=false}
o('빈 칸에만 붙음',free);o('같은 난수면 같은 판',same);o('공중에 뜬 친구가 없음',linked);o('칸 번호가 맞음',inside);o('떨어지는 일이 생김',mixed>30,mixed);
// 보이는 점선대로 날아가면 이웃한 두 각도의 도착 칸이 크게 다르지 않고, 어느 각도에서나 붙을 자리가 있다
{let ok=true;for(let s=1;s<20;s++){const b=createBoard(seed(s),5);b.push(6);for(let a=-1.35;a<=1.35;a+=.01)if(!b.trace(0,OY,a).cell)ok=false}o('어느 각도에서나 붙음',ok)}
process.exit(bad?1:0);

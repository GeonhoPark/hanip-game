// 도시락 채우기의 판 규칙 시험
import {createPuzzle,BOXES,FOODS,turned,parse} from '../games/bento/board.js';
let bad=0;const o=(n,ok,...a)=>{if(!ok)bad++;console.log(ok?'ok  ':'FAIL',n,...ok?[]:a)},seed=a=>()=>(a=a*16807%2147483647)/2147483647,F=id=>FOODS.findIndex(f=>f.id==id);
o('네 번 돌리면 제자리',FOODS.every(f=>turned(f.at,4).join('|')==turned(f.at,0).join('|')));
{let ok=true,part=true,many=true,news=true,slow=0;for(let i=0;i<BOXES.length;i++)for(let s=1;s<=25;s++){const t=performance.now(),b=createPuzzle(seed(s*77+i),BOXES[i].rows,i,{spin:.5});slow=Math.max(slow,performance.now()-t);
  if(b.pieces.reduce((n,p)=>n+FOODS[p.f].at.length,0)!=b.size)ok=false;if(b.pieces.some(p=>FOODS[p.f].from>i))news=false;if(b.pieces.length<2||b.pieces.length>11)many=false;
  // 막히게 놓은 뒤에도 도와주기만으로 끝까지 채워진다
  const p=b.pieces[0];for(let r=0;r<b.h&&!p.at;r++)for(let c=0;c<b.w&&!p.at;c++)b.put(p,r,c);let n=0;while(!b.done&&n++<40)b.assist();if(!b.done||b.filled!=b.size)part=false}
 o('통의 크기와 음식의 크기가 같음',ok);o('아직 안 열린 음식은 안 나옴',news);o('음식 수가 알맞음',many);o('언제나 빈틈없이 채울 수 있음',part);o('문제를 빨리 만듦',slow<400,slow)}
{const b=createPuzzle(seed(1),['0001','0001'],0,{list:[{f:F('egg'),k:0},{f:F('tomato'),k:0}]}),[e,t]=b.pieces;o('칸막이를 못 넘음',!b.fits(e,0,2)&&b.fits(e,0,1));o('통 밖에 못 놓음',!b.fits(e,2,0)&&!b.fits(e,0,-1));b.put(e,0,0);o('겹쳐 못 놓음',!b.put(t,0,1)&&b.put(t,0,2));o('놓인 음식을 찾음',b.at(0,1)==e&&!b.at(1,1));b.take(e);b.turn(e);o('돌리면 세로로',b.fits(e,0,3)&&b.put(e,0,3))}
{const a=createPuzzle(seed(9),BOXES[9].rows,9,{spin:1}),b=createPuzzle(seed(9),BOXES[9].rows,9,{spin:1});o('같은 난수면 같은 문제',JSON.stringify(a.pieces)==JSON.stringify(b.pieces))}
o('통마다 이어진 모양',BOXES.every(b=>{const m=parse(b.rows),k=[...m.keys()],s=new Set([k[0]]);for(const q of s){const[r,c]=q.split(',').map(Number);for(const n of[[r+1,c],[r-1,c],[r,c+1],[r,c-1]])if(m.has(n+''))s.add(n+'')}return s.size==m.size}));
process.exit(bad?1:0);

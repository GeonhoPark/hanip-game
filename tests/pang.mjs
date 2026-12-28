// 한입 팡의 판 규칙 시험
import {createBoard,W,H} from '../games/pang/board.js';
let bad=0;const o=(n,ok,...a)=>{if(!ok)bad++;console.log(ok?'ok  ':'FAIL',n,...ok?[]:a)},seed=a=>()=>(a=a*16807%2147483647)/2147483647;
const show=b=>Array.from({length:H},(_,r)=>Array.from({length:W},(_,x)=>b.at(x,H-1-r)).map(p=>p?p.k<0?'*':p.k+(p.sp?p.sp[0]:''):'.').join(' ')).join('\n');
// 그림대로 판을 만든다. 위에서부터 적고 -는 서로 맞지 않는 칸
const draw=(rows,kinds=30)=>{const b=createBoard(seed(5),kinds);b.fill();let n=40;for(const p of b.cells()){p.k=n++;p.sp=''}rows.forEach((r,i)=>[...r].forEach((c,x)=>{if(c!='-')b.at(x,rows.length-1-i).k=+c}));return b};
const swap=(b,x,y,X,Y)=>{const p=b.at(x,y),q=b.at(X,Y),ok=b.good(p,q);b.flip(p,q);return[ok,b.hit([p,q])]};
let clean=true,open=true,full=true,again=true,sticks=0,knives=0,mix=0;
for(let s=1;s<=60;s++){const mk=()=>{const b=createBoard(seed(s),5+s%3);b.fill();return b},b=mk(),c=mk(),r=seed(s+99);if(b.matches().length)clean=false;
  for(let n=0;n<60;n++){let m=b.moves();if(!m.length){b.shuffle();c.shuffle();mix++;m=b.moves()}if(!m.length){open=false;break}const j=Math.floor(r()*m.length),[p,q]=m[j],[u,v]=c.moves()[j];b.flip(p,q);c.flip(u,v);let h=b.hit([p,q]),k=c.hit([u,v]);if(!h){open=false;break}for(let z=0;h;z++){for(const x of h.made)x.sp=='stick'?sticks++:knives++;b.settle(h);c.settle(k);if(b.cells().length!=W*H||b.cells().some(x=>b.at(x.x,x.y)!=x))full=false;h=b.hit();k=c.hit()}}
  if(show(b)!=show(c))again=false}
o('처음 판에는 맞은 줄이 없음',clean);o('언제나 움직일 곳이 있음',open);o('빈칸 없이 다시 채워짐',full);o('같은 난수면 같은 판',again);o('화살표와 젓가락이 생김',sticks>5&&knives>50,sticks,knives);
{const b=draw(['--1----','11-----']);const[ok,h]=swap(b,2,1,2,0);o('셋 맞추기',ok&&h.pop.size==3&&!h.made.length)}
{const b=draw(['--1----','11-1---']);const[ok,h]=swap(b,2,1,2,0);o('넷이면 움직인 자리에 가로 화살표',ok&&h.pop.size==4&&h.made.length==1&&h.made[0].sp=='row'&&h.made[0].x==2&&h.made[0].k==1);const{born}=b.settle(h);o('화살표가 판에 남음',b.at(2,0)==born[0]&&born[0].sp=='row')}
{const b=draw(['--1----','11-11--']);const[,h]=swap(b,2,1,2,0);o('다섯이면 젓가락',h.pop.size==5&&h.made[0].sp=='stick'&&h.made[0].k==-1)}
{const b=draw(['--1----','--1----','11-1---','--1----'].slice(0,3));b.at(2,2).k=1;const[,h]=swap(b,3,0,2,0);o('ㄱ자로 다섯이어도 젓가락',h.pop.size==5&&h.made[0]?.sp=='stick',show(b))}
{const b=draw(['---1---','--1----','--11---']);const[ok,h]=swap(b,3,2,3,1);o('네모로 넷이 모여도 터지고 화살표',ok&&h.pop.size==4&&h.made.length==1&&h.made[0].sp=='col'&&h.made[0].x==3&&h.made[0].y==1&&h.made[0].k==1,h);const{born}=b.settle(h);o('네모 화살표가 판에 남음',b.at(3,1)==born[0]||b.cells().includes(born[0]))}
{const b=draw(['--1-1--','--11---']);const[ok,h]=swap(b,4,1,3,1);o('옆으로 밀어 만든 네모는 가로 화살표',ok&&h.made[0]?.sp=='row',h)}
{const b=draw(['---1---','--1----','-111---'.replace('1','-')]);b.at(1,1).k=1;const[,h]=swap(b,3,2,3,1);o('줄과 네모가 붙어 다섯이면 젓가락',h.pop.size==5&&h.made.length==1&&h.made[0].sp=='stick',h)}
{const b=draw(['--11---','--11---']);const h=b.hit();o('저절로 모인 네모도 터짐',h?.pop.size==4&&h.made[0].sp=='row')}
{const b=draw(['--1----','11-----']);b.at(0,0).sp='col';const[,h]=swap(b,2,1,2,0);o('화살표를 맞추면 한 줄이 모두',h.pop.size==2+H&&h.cuts.length==1&&!h.cuts[0].row)}
{const b=draw(['--1----','11-----']);b.at(0,0).sp='col';b.at(0,5).sp='row';const[,h]=swap(b,2,1,2,0);o('화살표가 다른 화살표를 부름',h.cuts.length==2&&h.pop.size==2+H+W-1,h.pop.size)}
{const b=draw(['2-2-2-2','-------','*2-----'.replace('*','-')]);const s=b.at(0,0);s.k=-1;s.sp='stick';const[ok,h]=swap(b,0,0,1,0);o('젓가락은 바꾼 친구를 모두',ok&&h.pop.size==6&&h.eats[0].k==2)}
{const b=draw([]);for(const x of[2,3]){b.at(x,2).k=-1;b.at(x,2).sp='stick'}const[,h]=swap(b,2,2,3,2);o('젓가락 둘이면 판 전체',h.pop.size==W*H)}
{const b=draw([]);b.at(2,2).sp='row';b.at(3,2).sp='row';const[ok,h]=swap(b,2,2,3,2);o('화살표 둘이면 열십자',ok&&h.pop.size==W+H-1,h.pop.size)}
{const b=draw(['11-----']);const[ok,h]=swap(b,4,4,5,4);o('안 맞으면 못 바꿈',!ok&&!h);o('떨어진 칸은 못 바꿈',!b.good(b.at(0,0),b.at(2,0)))}
let lessons=true;for(let s=1;s<30;s++)for(const[n,sp]of[[3,''],[4,''],[4,'box'],[3,'row'],[3,'stick']]){const b=createBoard(seed(s),5),[p,q]=b.lesson(n,sp);if(b.matches().length||!b.good(p,q)){lessons=false;continue}b.flip(p,q);const h=b.hit([p,q]);if(sp=='box'?h.made[0]?.sp!='col'||h.pop.size!=4:n==4?h.made[0]?.sp!='row':sp=='row'?h.cuts.length!=1:sp?!h.eats.length:h.pop.size!=3)lessons=false}
o('연습 판은 한 번에 맞음',lessons);process.exit(bad?1:0);

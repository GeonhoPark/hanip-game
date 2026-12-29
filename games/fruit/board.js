// 한입 뭉치기의 판 규칙과 움직임. 화면은 모른다. 네모난 유리 통 안에서 동그란 음식들이 굴러 쌓이고, 같은 음식 둘이 닿으면 하나 더 큰 음식이 된다
import {tr} from '../../js/lang.js';
// 작은 것부터. 마지막은 반찬을 모두 모은 특대 도시락이다. r: 반지름
export const FOODS=[['pea',tr('완두콩'),.3],['tomato',tr('방울토마토'),.4],['meat',tr('미트볼'),.52],['octo',tr('문어 소시지'),.66],['sushi',tr('초밥'),.81],['pudding',tr('푸딩'),.98],['mandu',tr('만두'),1.17],['riceball',tr('주먹밥'),1.39],['pancake',tr('팬케이크'),1.65],['bento',tr('특대 도시락'),1.96]].map(([id,name,r])=>({id,name,r}));
export const LAST=FOODS.length-1,HIGH=8.1,FLOOR=3.35,LIP=FLOOR;// 넘치는 선의 높이, 바닥의 반 너비, 선 높이에서의 반 너비. 둘이 같으면 반듯한 네모 통이다
const TILT=(LIP-FLOOR)/HIGH,NL=Math.hypot(1,TILT),NX=1/NL,NY=TILT/NL,G=-34,H=1/120,ITER=8,UP=.055,REST=.03;
// 높이 y에서 그릇 안쪽의 반 너비
export const wide=y=>FLOOR+TILT*y;
export function createBoard(){
  let list=[],id=0,acc=0,calmT=0;const inert=k=>k=='star'?.42:FOODS[k].r;
  const add=(k,x,y,vx=0,vy=0)=>{const r=inert(k),b={id:id++,k,r,x,y,px:x-vx*H,py:y-vy*H,a:0,w:0,age:0,touch:false,over:0,m:r*r};list.push(b);return b};
  function solve(a,b){const dx=b.x-a.x,dy=b.y-a.y,d2=dx*dx+dy*dy,R=a.r+b.r;if(d2>=R*R||d2==0)return;const d=Math.sqrt(d2),nx=dx/d,ny=dy/d,s=(R-d)*.96,wa=b.m/(a.m+b.m),wb=1-wa;a.x-=nx*s*wa;a.y-=ny*s*wa;b.x+=nx*s*wb;b.y+=ny*s*wb;a.touch=b.touch=true;
    // 서로 비벼지며 미끄러짐이 줄고 구른다
    const tx=-ny,ty=nx,va=(a.x-a.px)*tx+(a.y-a.py)*ty+a.w*a.r*H,vb=(b.x-b.px)*tx+(b.y-b.py)*ty-b.w*b.r*H,v=(va-vb)*.16;a.x-=tx*v*wa;a.y-=ty*v*wa;b.x+=tx*v*wb;b.y+=ty*v*wb;a.w-=v*wa*2/(a.r*H)*.5;b.w-=v*wb*2/(b.r*H)*.5}
  function wall(b){for(const s of[-1,1]){const d=(FLOOR*NX-(s*b.x*NX-b.y*NY))-b.r;if(d<0&&b.y>-1){b.x+=s*NX*d;b.y-=NY*d;b.touch=true;const tx=NY*s,ty=NX,v=(b.x-b.px)*tx+(b.y-b.py)*ty;b.x-=tx*v*.09;b.y-=ty*v*.09}}
    if(b.y<b.r){b.y=b.r;b.touch=true;const v=b.x-b.px;b.x-=v*.09;b.w+=(-v/(b.r*H)-b.w)*.12}}
  function tick(out){for(const b of list){const vx=(b.x-b.px)*.9992,vy=(b.y-b.py)*.9992;b.px=b.x;b.py=b.y;b.x+=vx;b.y+=vy+G*H*H;b.age+=H;b.touch=false}
    list.sort((a,b)=>a.x-a.r-b.x+b.r);
    for(let n=0;n<ITER;n++){for(let i=0;i<list.length;i++){const a=list[i],R=a.x+a.r;for(let j=i+1;j<list.length&&list[j].x-list[j].r<R+.3;j++)solve(a,list[j])}for(const b of list)wall(b)}
    // 너무 빨라지지 않게 누르고, 거의 멈춘 것은 멈춘다
    for(const b of list){let vx=b.x-b.px,vy=b.y-b.py;const v=Math.hypot(vx,vy),top=.16;if(v>top){b.px=b.x-vx*top/v;b.py=b.y-vy*top/v}else if(b.touch&&v<.0016){b.px+=vx*.35;b.py+=vy*.35}
      // 합쳐져 커진 음식에 밀려도 위로는 살짝만 튄다
      if(b.y-b.py>UP)b.py=b.y-UP;
     b.w*=b.touch?.985:.999;b.w=Math.max(-9,Math.min(9,b.w));b.a+=b.w*H}
    // 합치기: 닿아 있는 같은 음식 둘. 별사탕은 처음 닿은 음식을 한 단계 키운다
    for(let i=0;i<list.length;i++){const a=list[i];if(a.dead)continue;for(let j=i+1;j<list.length;j++){const b=list[j];if(b.dead||a.dead)continue;const star=a.k=='star'||b.k=='star';if(star?a.k==b.k:a.k!=b.k)continue;/* 막 태어난 음식은 잠깐 기다렸다 합쳐져서 이어지는 모습이 보인다. 한 번 닿은 짝은 조금 튕겨도 잊지 않는다 */const held=a.mate==b.id||b.mate==a.id,R=a.r+b.r+(held?.3:.025);if((a.x-b.x)**2+(a.y-b.y)**2>R*R)continue;if(a.age<.11||b.age<.11){a.mate=b.id;continue}const x=(a.x*a.m+b.x*b.m)/(a.m+b.m),y=(a.y*a.m+b.y*b.m)/(a.m+b.m),k=star?(a.k=='star'?b.k:a.k):a.k,chain=Math.max(a.chain||0,b.chain||0)+1;a.dead=b.dead=true;const next=k<LAST?k+1:-1;out.push({k,next,x,y,chain,star,from:[[a.x,a.y,a.k],[b.x,b.y,b.k]]});if(next>=0){const r=FOODS[next].r,Y=Math.max(y,r),m=Math.max(0,wide(Y)-r*NL),n=add(next,Math.max(-m,Math.min(m,x)),Y,0,.9);n.chain=chain;n.born=true}}}
    if(out.length)list=list.filter(b=>!b.dead);
    // 다른 음식 위에 얹혀 선을 넘어 있을 때만 시간을 센다. 튀어 올랐거나 떨어지는 동안은 세지 않는다
    for(const b of list){if(b.chain&&b.age>.9)b.chain=0;const up=b.age>.8&&b.y+b.r*.55>HIGH;b.air=b.touch&&Math.hypot(b.x-b.px,b.y-b.py)<REST?0:(b.air||0)+H;b.over=!up?Math.max(0,b.over-H*3):b.air>.08?Math.max(0,b.over-H*.5):b.over+H}}
  return{add,get list(){return list},clear(){list=[];acc=0},step(dt){const out=[];acc=Math.min(acc+dt,.1);while(acc>=H){acc-=H;tick(out)}return out},
    get top(){return Math.max(0,...list.filter(b=>b.age>.8).map(b=>b.y+b.r))},get over(){return Math.max(0,...list.map(b=>b.over))},
    // 가장 오래 넘쳐 있는 것부터 터뜨릴 때 쓴다
    get still(){return list.every(b=>Math.hypot(b.x-b.px,b.y-b.py)<.004)}}}

// 한입 팡의 판 규칙. 화면과 상관없이 칸만 다룬다. y=0이 맨 아랫줄이다.
// 칸 하나: {k 종류, sp 특수 블록('' 보통, 'row' 가로 화살표, 'col' 세로 화살표, 'stick' 젓가락), x, y}
// 난수는 밖에서 받은 rand만 쓴다. 같은 난수와 같은 손놀림이면 언제나 같은 판이 된다
export const W=7,H=8;
export function createBoard(rand,kinds){
  let g=[];const i=(x,y)=>y*W+x,inside=(x,y)=>x>=0&&y>=0&&x<W&&y<H,at=(x,y)=>inside(x,y)?g[i(x,y)]:null,any=()=>Math.floor(rand()*kinds),make=(k,x,y,sp='')=>({k,sp,x,y});
  const put=(p,x,y)=>{g[i(x,y)]=p;if(p){p.x=x;p.y=y}},cells=()=>g.filter(Boolean);
  const same=(a,b)=>!!a&&!!b&&a.k>=0&&a.k==b.k;
  // 셋 이상 나란한 줄을 모두 찾는다
  function runs(){const out=[];for(const[n,m,f]of[[H,W,(a,b)=>at(b,a)],[W,H,(a,b)=>at(a,b)]])for(let a=0;a<n;a++)for(let b=0;b<m;){let e=b+1;while(e<m&&same(f(a,b),f(a,e)))e++;if(e-b>=3)out.push({row:n==H,c:Array.from({length:e-b},(_,q)=>f(a,b+q))});b=e}return out}
  const flip=(a,b)=>{const{x,y}=a;put(a,b.x,b.y);put(b,x,y)};
  const near=(a,b)=>!!a&&!!b&&Math.abs(a.x-b.x)+Math.abs(a.y-b.y)==1;
  // 바꿔도 되는 자리인가: 셋이 맞거나, 젓가락이거나, 특수 블록끼리
  const magic=(a,b)=>a.sp=='stick'||b.sp=='stick'||!!a.sp&&!!b.sp;
  const lined=p=>[[1,0],[0,1]].some(([dx,dy])=>{let n=1;for(const s of[-1,1])for(let q=1;same(p,at(p.x+dx*q*s,p.y+dy*q*s));q++)n++;return n>=3});
  function good(a,b){if(!near(a,b))return false;if(magic(a,b))return true;flip(a,b);const r=lined(a)||lined(b);flip(a,b);return r}
  function moves(){const out=[];for(const a of cells())for(const[dx,dy]of[[1,0],[0,1]]){const b=at(a.x+dx,a.y+dy);if(b&&good(a,b))out.push([a,b])}return out}
  // 맞은 줄이 없고 움직일 곳은 있는 새 판
  function fill(){do{g=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){let k;do k=any();while(x>1&&at(x-1,y).k==k&&at(x-2,y).k==k||y>1&&at(x,y-1).k==k&&at(x,y-2).k==k);g[i(x,y)]=make(k,x,y)}}while(!moves().length)}
  // 움직일 곳이 없을 때 자리만 섞는다. 특수 블록도 그대로 남는다
  function shuffle(){for(let n=0;n<200;n++){const l=cells();for(let j=l.length-1;j>0;j--){const r=Math.floor(rand()*(j+1));[l[j],l[r]]=[l[r],l[j]]}l.forEach((p,j)=>put(p,j%W,j/W|0));if(!runs().length&&moves().length)return}fill()}
  // 한 번에 터질 것을 정한다. pair는 방금 바꾼 두 칸(없으면 저절로 맞은 것).
  // 돌려주는 것: pop=Map(칸→몇 번째 물결로 터지는지), cuts=화살표가 지나간 줄, eats=젓가락이 먹은 것, made=새로 생길 특수 블록
  function hit(pair){
    const pop=new Map(),cuts=[],eats=[],made=[],todo=[],add=(p,w)=>{if(p&&!pop.has(p)){pop.set(p,w);if(p.sp)todo.push([p,w])}};
    const eat=(s,k,w)=>{const l=cells().filter(p=>p!=s&&p.k==k);eats.push({x:s.x,y:s.y,k,to:l,wave:w});l.forEach(p=>add(p,w+1))};
    const [a,b]=pair||[];
    if(pair&&magic(a,b)){const s=a.sp=='stick'?a:b.sp=='stick'?b:null,o=s==a?b:a;
      if(s){pop.set(s,0);if(o.sp=='stick'){pop.set(o,0);eats.push({x:s.x,y:s.y,k:-1,to:cells(),wave:0});for(const p of cells())if(!pop.has(p)){pop.set(p,1);if(p.sp=='row'||p.sp=='col')cuts.push({row:p.sp=='row',x:p.x,y:p.y,wave:1})}}else eat(s,o.k,0)}
      else{add(a,0);add(b,0);if(a.sp==b.sp){const row=a.sp!='row';cuts.push({row,x:a.x,y:a.y,wave:0});for(const p of cells())if(row?p.y==a.y:p.x==a.x)add(p,1)}}}
    // 이어진 줄은 한 덩어리로 본다
    const left=runs(),groups=[];while(left.length){const G=[left.pop()];for(let more=true;more;){more=false;for(let j=left.length;j--;)if(G.some(r=>r.c.some(p=>left[j].c.includes(p)))){G.push(left.splice(j,1)[0]);more=true}}groups.push(G)}
    for(const G of groups){const all=[...new Set(G.flatMap(r=>r.c))],long=G.reduce((m,r)=>r.c.length>m.c.length?r:m),fresh=all.every(p=>!pop.has(p));all.forEach(p=>add(p,0));
      const sp=long.c.length>4||all.length>4?'stick':long.c.length==4?long.row?'row':'col':'';if(!sp||!fresh)continue;
      // 방금 움직인 칸에 생긴다. 이미 특수 블록이던 칸이면 옆 칸에 생긴다
      const spot=[a,b,long.c[long.c.length>>1],...all].find(p=>p&&all.includes(p)&&!p.sp);if(spot)made.push({x:spot.x,y:spot.y,k:sp=='stick'?-1:spot.k,sp,from:all})}
    for(let j=0;j<todo.length;j++){const[p,w]=todo[j];
      if(p.sp=='stick'){const n=new Map();for(const q of cells())if(!pop.has(q)&&q.k>=0)n.set(q.k,(n.get(q.k)||0)+1);const k=[...n].sort((u,v)=>v[1]-u[1]||u[0]-v[0])[0]?.[0];if(k!=null)eat(p,k,w)}
      else{const row=p.sp=='row';cuts.push({row,x:p.x,y:p.y,wave:w});for(const q of cells())if(row?q.y==p.y:q.x==p.x)add(q,w+1)}}
    return pop.size?{pop,cuts,eats,made}:null}
  // 터진 칸을 비우고, 새 특수 블록을 놓고, 위에서 채운다. 새로 온 칸을 돌려준다(from: 화면 위 몇 번째에서 떨어지는지)
  function settle(h){for(const p of h.pop.keys())if(at(p.x,p.y)==p)g[i(p.x,p.y)]=null;const born=h.made.map(m=>{const p=make(m.k,m.x,m.y,m.sp);put(p,m.x,m.y);return p}),fell=[];
    for(let x=0;x<W;x++){let to=0;for(let y=0;y<H;y++){const p=at(x,y);if(!p)continue;if(y!=to){g[i(x,y)]=null;put(p,x,to)}to++}for(let n=0;to<H;to++,n++){const p=make(any(),x,to);p.from=H+n;put(p,x,to);fell.push(p)}}return{born,fell}}
  // 연습용: 한 번만 바꾸면 n개가 맞는 판. 바꿀 두 칸을 돌려준다
  function lesson(n,sp=''){const y=3,X=2;for(;;){fill();const k=0,row=n==4?[1,2,4]:[1,2];for(const x of row)at(x,y).k=k;const gap=at(3,y),up=at(3,y+1);if(gap.k==k)continue;up.k=k;if(sp=='stick'){up.k=-1;up.sp=sp}else if(sp)at(X,y).sp=sp;if(runs().length)continue;if(sp=='stick')return[up,gap];flip(up,gap);const c=lined(up)&&runs().length==1&&runs()[0].c.length==n;flip(up,gap);if(c)return[up,gap]}}
  return{at,cells,runs,moves,good,flip,fill,shuffle,hit,settle,lesson,get kinds(){return kinds}}}

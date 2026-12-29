// 한입 톡톡의 판 규칙. 화면과 상관없이 칸만 다룬다. 벌집처럼 어긋난 줄이고 r=0이 맨 윗줄이다.
// 칸 하나: {k 종류, r 줄, c 칸}. 자리는 가운데가 x=0, 맨 윗줄이 y=0이고 아래로 갈수록 y가 작아진다. 친구의 지름은 1
// 난수는 밖에서 받은 rand만 쓴다. 같은 난수와 같은 각도로 던지면 언제나 같은 판이 된다
export const W=8,LIMIT=10,ROW=Math.sqrt(3)/2,WALL=(W-1)/2;
// 던진 친구가 이만큼 가까워지면 붙는다. 1보다 조금 작아서 좁은 틈도 지나간다
const HIT=.86;
export function createBoard(rand,kinds){
  let g=[],odd=0;
  const wide=r=>W-((r+odd)&1),at=(r,c)=>g[r]?.[c]||null,xy=(r,c)=>[c+((r+odd)&1)/2-WALL,-r*ROW],cells=()=>g.flat().filter(Boolean),any=()=>Math.floor(rand()*kinds);
  const near=(r,c)=>{const s=(r+odd)&1?0:-1;return[[r,c-1],[r,c+1],[r-1,c+s],[r-1,c+s+1],[r+1,c+s],[r+1,c+s+1]].filter(([y,x])=>y>=0&&x>=0&&x<wide(y))};
  const touch=p=>near(p.r,p.c).map(q=>at(...q)).filter(Boolean);
  const set=(r,c,k)=>{while(g.length<=r)g.push(Array(wide(g.length)).fill(null));return g[r][c]=k==null?null:{k,r,c}};
  const trim=()=>{while(g.length&&!g[g.length-1].some(Boolean))g.pop()};
  // 위에 새 줄을 놓고 모두 한 줄씩 내린다. 옆이나 아래 친구를 자주 따라 해서 뭉치가 생긴다
  function push(n=1){const born=[];for(;n--;){odd^=1;for(const p of cells())p.r++;const row=Array(wide(0)).fill(null);g.unshift(row);for(let c=0;c<row.length;c++){const l=touch({r:0,c}),q=l.length&&rand()<.52?l[Math.floor(rand()*l.length)].k:any();born.push(row[c]={k:q,r:0,c})}}return born}
  const clear=()=>{g=[];odd=0};
  // 각도 a(위쪽이 0, 오른쪽이 +)로 던졌을 때 지나는 길과 붙는 칸. 겨누는 점선과 실제로 나는 길이 이 하나를 같이 쓴다
  function trace(ox,oy,a){let x=ox,y=oy,dx=Math.sin(a),dy=Math.cos(a),len=0;const pts=[[x,y]],all=cells().map(p=>xy(p.r,p.c));
    for(let n=0;n<40;n++){const tw=dx>1e-9?(WALL-x)/dx:dx<-1e-9?(-WALL-x)/dx:1e9,tt=(0-y)/dy;let t=Math.min(tw,tt),hit=tt<=tw;
      for(const[u,v]of all){const p=u-x,q=v-y,b=p*dx+q*dy,d=p*p+q*q-b*b;if(b<=0||d>=HIT*HIT)continue;const s=Math.max(0,b-Math.sqrt(HIT*HIT-d));if(s<t){t=s;hit=true}}
      x+=dx*t;y+=dy*t;len+=t;pts.push([x,y]);if(hit)break;dx=-dx}
    let cell=null,best=1e9;for(let r=0;r<=g.length;r++)for(let c=0;c<wide(r);c++){if(at(r,c)||r&&!touch({r,c}).length)continue;const[u,v]=xy(r,c),d=(u-x)**2+(v-y)**2;if(d<best){best=d;cell=[r,c]}}
    return{pts,cell,len,bounce:pts.length-2}}
  const flood=p=>{const s=new Map([[p,0]]);for(const[q,w]of s)for(const n of touch(q))if(n.k==p.k&&!s.has(n))s.set(n,w+1);return s};
  // 칸에 던진 친구가 붙으면 벌어질 일. 판은 바꾸지 않는다. k: 종류 번호, 'hot' 고추(둘레를 터뜨림), 'mix' 비빔밥(닿은 친구의 무리를 모두 먹음)
  //  pop=Map(칸→몇 번째 물결), fall=매달릴 곳이 없어져 떨어지는 칸, me=새로 붙는 칸
  function hit([r,c],k){const me={k,r,c},had=at(r,c);if(had)return null;set(r,c,0);g[r][c]=me;const pop=new Map();
    if(k=='hot'){const[x,y]=xy(r,c);pop.set(me,0);for(const p of cells()){const[u,v]=xy(p.r,p.c),d=Math.hypot(u-x,v-y);if(p!=me&&d<1.8)pop.set(p,d<1.1?1:2)}}
    else if(k=='mix'){pop.set(me,0);for(const n of touch(me))for(const[p,w]of flood(n))if(p!=me)pop.set(p,Math.min(pop.get(p)??99,w+1))}
    else{const s=flood(me);if(s.size>2)for(const[p,w]of s)pop.set(p,w)}
    const up=new Set(g[0].filter(p=>p&&!pop.has(p)));for(const p of up)for(const n of touch(p))if(!pop.has(n))up.add(n);
    const fall=cells().filter(p=>!up.has(p)&&!pop.has(p));g[r][c]=null;trim();return{me,pop,fall}}
  function apply(h){if(!h.pop.has(h.me)){set(h.me.r,h.me.c,0);g[h.me.r][h.me.c]=h.me}for(const p of[...h.pop.keys(),...h.fall])if(at(p.r,p.c)==p)g[p.r][p.c]=null;trim()}
  // 다음에 던질 친구는 판에 남아 있는 종류에서만 고른다
  const draw=()=>{const l=[...new Set(cells().map(p=>p.k))].sort((a,b)=>a-b);return l.length?l[Math.floor(rand()*l.length)]:any()};
  // 그림대로 판을 만든다(연습과 시험). 숫자는 종류, 다른 글자는 빈칸
  const paint=rows=>{clear();rows.forEach((s,r)=>[...s].forEach((ch,c)=>/\d/.test(ch)&&c<wide(r)&&set(r,c,+ch)));trim();return cells()};
  return{at,cells,xy,wide,near,touch,push,clear,trace,hit,apply,draw,paint,get rows(){return g.length},get kinds(){return kinds},/* 하다 보면 친구 종류가 는다 */set kinds(n){kinds=n}}}

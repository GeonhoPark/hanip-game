// 도시락 채우기의 판 규칙. 화면은 모른다. 도시락 통, 음식 모양, 문제 만들기, 놓기, 도와주기가 있다
import {tr} from '../../js/lang.js';
// 음식. at: 차지하는 칸 [줄, 칸], from: 몇 번째 도시락부터 나오는지
export const FOODS=[
  {id:'egg',name:tr('계란말이'),from:0,at:[[0,0],[0,1]]},
  {id:'tomato',name:tr('방울토마토'),from:0,at:[[0,0]]},
  {id:'broc',name:tr('브로콜리'),from:0,at:[[0,0],[1,0],[1,1]]},
  {id:'shrimp',name:tr('새우튀김'),from:1,at:[[0,0],[0,1],[0,2]]},
  {id:'rice',name:tr('매실 밥'),from:2,at:[[0,0],[0,1],[1,0],[1,1]]},
  {id:'octo',name:tr('문어 소시지'),from:3,at:[[0,0]]},
  {id:'kimbap',name:tr('꼬마 김밥'),from:3,at:[[0,0],[0,1],[0,2]]},
  {id:'cutlet',name:tr('돈가스'),from:4,at:[[0,0],[1,0],[2,0],[2,1]]},
  {id:'ball',name:tr('미트볼'),from:5,at:[[0,0],[0,1],[0,2],[1,1]]},
  {id:'salmon',name:tr('연어 구이'),from:6,at:[[0,1],[0,2],[1,0],[1,1]]},
  {id:'pea',name:tr('완두콩'),from:7,at:[[0,0],[0,1],[0,2],[0,3]]},
  {id:'bear',name:tr('곰돌이 밥'),from:9,at:[[0,0],[0,1],[0,2],[1,0],[1,1],[1,2]]}];
// 도시락 통. 같은 숫자끼리 한 칸이고, 점은 빈 곳이다. 음식은 칸막이를 넘을 수 없다
export const BOXES=[
  {name:tr('빨간 도시락'),c:'#e4402c',rows:['000','000']},
  {name:tr('하늘 도시락'),c:'#2f8fe0',rows:['000','000','000']},
  {name:tr('개나리 도시락'),c:'#ffb81f',rows:['0001','0001','0001']},
  {name:tr('새싹 도시락'),c:'#4aa648',rows:['0000','0000','1111']},
  {name:tr('꽃 도시락'),c:'#f0689a',rows:['.00.','0000','0000','.00.']},
  {name:tr('바다 도시락'),c:'#1f7fb8',rows:['00011','00011','22222']},
  {name:tr('곰돌이 도시락'),c:'#b06a34',rows:['00.00','00000','00000','.000.']},
  {name:tr('포도 도시락'),c:'#7a4fc8',rows:['00111','00111','00222','00222']},
  {name:tr('고양이 도시락'),c:'#ff8a3c',rows:['0...0','00000','00000','00000','.000.']},
  {name:tr('소풍 도시락'),c:'#2f9e8a',rows:['00011','00011','22233','22233']},
  {name:tr('하트 도시락'),c:'#e8385f',rows:['00.00','00000','00000','.000.','..0..']},
  {name:tr('셰프 특선 도시락'),c:'#33241f',rows:['000111','000111','222111','222333','222333']}];
// 시계 방향으로 k번 돌린 모양. 왼쪽 위가 [0,0]이 되게 맞춘다
export function turned(at,k){let q=at;for(let i=0;i<(k&3);i++)q=q.map(([r,c])=>[c,-r]);const a=Math.min(...q.map(p=>p[0])),b=Math.min(...q.map(p=>p[1]));return q.map(([r,c])=>[r-a,c-b]).sort((x,y)=>x[0]-y[0]||x[1]-y[1])}
export const sizeOf=at=>[Math.max(...at.map(p=>p[0]))+1,Math.max(...at.map(p=>p[1]))+1];
// 돌려서 달라지는 모양만
const ways=at=>{const s=new Set(),l=[];for(let k=0;k<4;k++){const q=turned(at,k),n=q.join('|');if(!s.has(n)){s.add(n);l.push([k,q])}}return l};
const WAYS=FOODS.map(f=>ways(f.at));
export function parse(rows){const m=new Map();rows.forEach((l,r)=>[...l].forEach((x,c)=>x!='.'&&m.set(r+','+c,x)));return m}
// 빈칸을 앞에서부터 채워 나간다. pool(칸)은 써 볼 [번호, 돌린 수, 모양]의 목록을 차례로 준다
function fill(map,free,pool,take,back,cap={n:4000}){if(!free.size)return[];if(--cap.n<0)return null;let r=99,c=99;for(const k of free){const[a,b]=k.split(',').map(Number);if(a<r||a==r&&b<c){r=a;c=b}}
  const z=map.get(r+','+c);for(const[i,k,at]of pool()){const[r0,c0]=[r-at[0][0],c-at[0][1]],keys=at.map(([a,b])=>(r0+a)+','+(c0+b));if(keys.some(q=>!free.has(q)||map.get(q)!=z))continue;keys.forEach(q=>free.delete(q));take(i);const rest=fill(map,free,pool,take,back,cap);if(rest)return[{i,k,r:r0,c:c0},...rest];back(i);keys.forEach(q=>free.add(q))}return null}
// 문제 하나: 통을 음식으로 빈틈없이 나눈 뒤 음식을 꺼내 놓는다. spin: 돌려진 채로 나오는 비율
export function createPuzzle(rand,rows,level,{spin=0,list=null}={}){
  const map=parse(rows),mix=l=>{l=[...l];for(let i=l.length;i>1;){const j=Math.floor(rand()*i--);[l[i],l[j]]=[l[j],l[i]]}return l};let sol=null;
  if(!list){const kinds=FOODS.map((f,i)=>i).filter(i=>FOODS[i].from<=level),one=Math.max(1,Math.round(map.size/9));
    for(let n=0;n<60&&!sol;n++){const used={},loose=n>40,ok=i=>loose||(used[i]||0)<(FOODS[i].at.length==1?one:2);
      // 큰 음식과 새로 나온 음식을 먼저 써 본다
      const pool=()=>mix(kinds).filter(ok).map(i=>[i,rand()*1.2+FOODS[i].at.length*.33+(FOODS[i].from==level?.9:0)]).sort((a,b)=>b[1]-a[1]).flatMap(([i])=>mix(WAYS[i]).map(([k,at])=>[i,k,at]));
      const s=fill(map,new Set(map.keys()),pool,i=>used[i]=(used[i]||0)+1,i=>used[i]--);if(s&&(s.filter(p=>FOODS[p.i].at.length==1).length<=one||loose))sol=s}
    list=mix(sol).map(p=>({f:p.i,k:rand()<spin?Math.floor(rand()*4):p.k}))}
  return createBoard(map,list,sizeOf([...map.keys()].map(k=>k.split(',').map(Number))))}
function createBoard(map,list,[h,w]){
  const pieces=list.map((p,n)=>({n,f:p.f,k:p.k&3,at:null})),shape=p=>turned(FOODS[p.f].at,p.k),keys=(p,r,c)=>shape(p).map(([a,b])=>(r+a)+','+(c+b)),full=()=>new Map(pieces.flatMap(p=>p.at?keys(p,...p.at).map(k=>[k,p]):[]));
  const fits=(p,r,c)=>{const ks=keys(p,r,c),z=map.get(ks[0]),b=full();return z!=null&&ks.every(k=>map.get(k)==z&&(!b.has(k)||b.get(k)==p))};
  // 남은 음식으로 남은 칸을 채우는 길
  function solve(){const b=full(),free=new Set([...map.keys()].filter(k=>!b.has(k))),rest=new Set(pieces.filter(p=>!p.at).map(p=>p.n)),pool=()=>{const seen=new Set(),l=[];for(const n of rest){const f=pieces[n].f;if(seen.has(f))continue;seen.add(f);for(const[k,at]of WAYS[f])l.push([n,k,at])}return l.sort((a,b)=>b[2].length-a[2].length)};return fill(map,free,pool,n=>rest.delete(n),n=>rest.add(n),{n:20000})}
  return{map,w,h,pieces,shape,fits,solve,size:map.size,
    zone:(r,c)=>map.get(r+','+c),at:(r,c)=>full().get(r+','+c)||null,
    put(p,r,c){if(!fits(p,r,c))return false;p.at=[r,c];return true},take(p){p.at=null},turn(p){p.k=p.k+1&3},
    get done(){return pieces.every(p=>p.at)},get filled(){return full().size},
    // 하나 놓아 준다. 이대로는 못 채우면 막고 있는 음식부터 꺼낸다. 돌려주는 값: 놓은 음식
    assist(){let s=solve();while(!s){const p=[...pieces].reverse().find(p=>p.at);if(!p)return null;p.at=null;s=solve()}if(!s.length)return null;const q=s[0],p=pieces[q.i];p.k=q.k;p.at=[q.r,q.c];return p}}}

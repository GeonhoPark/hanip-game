// 사용자 휴대폰에서 모인 오류를 최근 것부터 보여준다. npm run errors
const {execFileSync}=require('child_process');
const o=execFileSync('npx',['firebase','database:get','/errors','--project','mini-bddfc','--config','../firebase.json'],{cwd:__dirname,encoding:'utf8',maxBuffer:3e7}),l=Object.entries(JSON.parse(o)||{}).sort((a,b)=>b[1].t-a[1].t);
// 다른 사람이 보낸 글이므로 줄바꿈 말고는 조종 글자를 지운다
const t=s=>String(s??'').replace(/[^\P{C}\n]/gu,'');
for(const[id,x]of l)console.log(`\n[${id}] ${t(x.n)}번, ${new Date(x.t).toLocaleString('ko-KR',{timeZone:'Asia/Seoul'})}, ${t(x.k)}, 화면 ${t(x.p)}, ${t(x.b)}, 버전 ${t(x.v)||'?'}${x.o===false?', 인터넷 끊김':''}\n  ${t(x.m)}\n  ${t(x.s).replace(/\n/g,'\n  ')}`);
console.log(l.length?`\n모두 ${l.length}가지`:'모인 오류가 없어요');

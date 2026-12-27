// 가입한 사람들의 닉네임이 겹치는지 보고, names에 주인이 안 적힌 닉네임을 적는다
//  npm run names            보기만 한다
//  npm run names -- --write 비어 있는 것을 적는다. 겹치는 닉네임과 이미 적힌 것은 건드리지 않는다
const P='mini-bddfc',L='firebase-tools/lib/',N=`projects/${P}/databases/(default)/documents`,B='https://firestore.googleapis.com/v1/';
async function token(){const a=require(L+'auth'),o={project:P};a.setActiveAccount(o,a.getGlobalDefaultAccount());await require(L+'requireAuth').requireAuth(o);return require(L+'apiv2').getAccessToken()}
(async()=>{const{nameKey}=await import('../js/names.js'),t=await token(),ask=async(u,b)=>{const r=await fetch(B+u,{method:b?'POST':'GET',headers:{authorization:'Bearer '+t,'content-type':'application/json'},body:b&&JSON.stringify(b)}),j=await r.json();if(!r.ok)throw new Error(r.status+' '+(j.error?.message||''));return j};
  const all=async c=>{const l=[];let p='';do{const j=await ask(`${N}/${c}?pageSize=300${p&&'&pageToken='+encodeURIComponent(p)}`);l.push(...j.documents||[]);p=j.nextPageToken||''}while(p);return l};
  const[users,names]=await Promise.all([all('users'),all('names')]),own=new Map(names.map(d=>[d.name.slice(N.length+7),d.fields.uid.stringValue])),by=new Map();
  for(const d of users){const n=d.fields?.nick?.stringValue;if(n)by.set(nameKey(n),[...by.get(nameKey(n))||[],[d.name.split('/').pop(),n]])}
  const same=[...by.values()].filter(l=>l.length>1),todo=[...by].filter(([k,l])=>l.length==1&&!own.has(k)),odd=[...by].filter(([k,l])=>own.has(k)&&!l.some(x=>x[0]==own.get(k)));
  console.log(`가입한 사람 ${users.length}명, 주인이 적힌 닉네임 ${own.size}개`);for(const l of same)console.log(`겹침: ${l[0][1]} (${l.length}명)`);for(const[,l]of odd)console.log(`주인이 다름: ${l[0][1]}`);
  if(!process.argv.includes('--write'))return console.log(`아직 안 적힌 닉네임 ${todo.length}개`);
  for(const[k,l]of todo)await ask(N+':commit',{writes:[{update:{name:`${N}/names/${k}`,fields:{uid:{stringValue:l[0][0]}}},currentDocument:{exists:false}}]});console.log(`${todo.length}개를 적었어요`)})().catch(e=>{console.error('실패: '+e.message);process.exitCode=1});

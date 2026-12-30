// 관리자 비밀번호를 새로 정한다: npm run admin:password -- 아이디
// 스토어 심사용 계정의 비밀번호를 정한다. 계정이 없으면 만든다: npm run review:password
// 이 컴퓨터의 firebase 로그인으로 바꾼다. 입력한 글자는 화면에 보이지 않고 어디에도 저장하지 않는다. 계정 번호가 그대로라 관리자 등록도 그대로다.
const P=process.env.GCLOUD_PROJECT||'mini-bddfc',emu=process.env.FIREBASE_AUTH_EMULATOR_HOST;
const id=process.argv[2];if(!id){console.log('아이디를 함께 적어 주세요: npm run admin:password -- 아이디');process.exit(1)}
const email=id.includes('@')?id:id+'@mini-bddfc.web.app';
const base=(emu?`http://${emu}/`:'https://')+`identitytoolkit.googleapis.com/v1/projects/${P}/accounts:`;
async function token(){if(emu)return'owner';const L='firebase-tools/lib/',a=require(L+'auth'),o={project:P};a.setActiveAccount(o,a.getGlobalDefaultAccount());await require(L+'requireAuth').requireAuth(o);return require(L+'apiv2').getAccessToken()}
const ask=q=>new Promise((ok,no)=>{const i=process.stdin;let s='';process.stdout.write(q);i.setRawMode(true);i.setEncoding('utf8');i.resume();
  const end=(f,v)=>{i.off('data',on);i.setRawMode(false);i.pause();process.stdout.write('\n');f(v)};
  const on=d=>{for(const c of d){if(c=='\r'||c=='\n')return end(ok,s);if(c=='\x03')return end(no,new Error('그만뒀어요. 비밀번호는 바뀌지 않았어요.'));if(c=='\x7f'||c=='\b'){if(s){s=[...s].slice(0,-1).join('');process.stdout.write('\b \b')}}else{s+=c;process.stdout.write('*')}}};i.on('data',on)});
const bad=s=>/[^\x21-\x7e]/.test(s)?'한글이나 띄어쓰기가 들어 있어요. 한/영 키로 영어로 바꾼 뒤 영어, 숫자, 기호로만 적어 주세요.':s.length<12?'12자 이상으로 적어 주세요.':'';
(async()=>{if(!process.stdin.isTTY)throw new Error('터미널에서 직접 실행해 주세요.');
  const t=await token(),post=async(m,b)=>{const r=await fetch(base+m,{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+t},body:JSON.stringify(b)}),j=await r.json();if(!r.ok)throw new Error('서버가 받지 않았어요: '+(j.error?.message||r.status));return j};
  const u=(await post('lookup',{email:[email]})).users||[];const test=id=='review';if(test&&u.some(x=>x.localId!='review'))throw new Error('심사용 이메일을 다른 계정이 쓰고 있어요.');if(u.length!=1&&!test)throw new Error('그 아이디의 계정이 없어요.');
  console.log(`\n${test?'심사용 아이디':'관리자'} "${id}"의 새 비밀번호를 정해요. 영어, 숫자, 기호로 12자 이상이에요. 글자는 *로 보여요.\n`);
  for(;;){const a=await ask('새 비밀번호: '),e=bad(a);if(e){console.log(e+'\n');continue}if(await ask('한 번 더: ')!==a){console.log('두 개가 달라요. 처음부터 다시 적어 주세요.\n');continue}
    if(u.length)await post('update',{localId:u[0].localId,password:a});else{const r=await fetch(base.slice(0,-1),{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+t},body:JSON.stringify({localId:'review',email,password:a})});if(!r.ok)throw new Error('계정을 만들지 못했어요: '+((await r.json()).error?.message||r.status))}
    console.log(test?'\n정했어요. Play Console의 로그인 세부정보에도 같은 비밀번호를 적어 주세요.':'\n바꿨어요. 관리자 페이지에서 새 비밀번호로 로그인해 주세요.');return}
})().catch(e=>{console.error('\n'+e.message);process.exitCode=1});

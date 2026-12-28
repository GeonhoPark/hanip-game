// 순위에서 닉네임을 누르면 보이는 대표 캐릭터. Firestore의 faces/<사용자> {face}: 누구나 하나씩 볼 수 있고 본인만 고친다.
// 바뀌었을 때만 올린다. 규칙이 아직 게시되지 않았으면 조용히 넘어간다
import {known} from './skins.js';
const KEY='face-sent';
export function createFaces({account,store,cfg,face}){
  const seen=new Map(),base=cfg&&`${cfg.firestore||'https://firestore.googleapis.com'}/v1/`,doc=id=>`projects/${cfg.projectId}/databases/(default)/documents/faces/${id}`;let busy=null;
  const push=()=>busy??=(async()=>{const id=account.user?.uid,f=known(face());if(!id||!f)return;const now=id+':'+f,had=store.get(KEY);if(had==now||f=='tofu'&&!had?.startsWith(id+':'))return;
    await account.api(account.root+':commit',{writes:[{update:{name:doc(id),fields:{face:{stringValue:f}}}}]});if(account.user?.uid==id)store.set(KEY,now)})().catch(e=>console.warn('faces',e.message)).finally(()=>{busy=null});
  account?.listen(w=>{if(w=='sync'||w=='in')push()});
  // 탈퇴하면 함께 지운다. 규칙이 게시되기 전에는 지울 것도 없다
  account?.leaving(async()=>{const id=account.user?.uid;if(id)try{await account.api(account.root+':commit',{writes:[{delete:doc(id)}]})}catch(e){if(e.status!=403)throw e}store.set(KEY,'')});
  return{push,
    // 그 사람의 대표 모습. 고른 적이 없으면 기본 두부. 연결하지 못하면 오류를 낸다
    async of(id){if(id==account?.user?.uid)return known(face())||'tofu';const c=seen.get(id);if(c&&Date.now()-c.at<6e4)return c.f;const r=await fetch(`${base}${doc(encodeURIComponent(id))}?key=${cfg.apiKey}`,{signal:AbortSignal.timeout?.(8000)});if(!r.ok&&r.status!=404&&r.status!=403)throw new Error('faces '+r.status);
      const f=r.ok&&known((await r.json()).fields?.face?.stringValue)||'tofu';seen.set(id,{f,at:Date.now()});return f}}}

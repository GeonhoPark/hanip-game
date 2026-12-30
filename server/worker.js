// 카카오와 라인 로그인 확인 서버 (Cloudflare Workers). 아무것도 저장하지 않는다.
//  /kakao         카카오가 준 일회용 코드를 확인하고, Firebase에 들어갈 수 있는 짧은 표(custom token)를 만들어 준다
//  /line          라인도 똑같이 한다. 라인은 연결을 끊어도 알려주지 않아서, 탈퇴는 게임 안에서만 할 수 있다
//  /push          친구 초대, 친구 신청, 고객센터 답변을 휴대폰 알림으로 보낸다(push.js)
//  /kakao/events  누군가 카카오 쪽에서 연결을 끊으면 카카오가 알려준다. 그 사람의 순위, 기록, 농장, 스킨, 친구, 문의, 채팅방의 글, 접속 상태, 계정을 지운다
import {allBoards} from '../js/rules.js';
import {socialDocs,palsIn} from '../js/social.js';
import {push} from './push.js';
// js/games.js의 게임과 같아야 한다. tests/login.mjs가 확인한다
export const GAMES=['tofu','egg','kimbap','pancake','tteok','shrimp','mandu','fridge','chef','pang','tok','bento','sushi','fruit','bung','kart','kartspeed','kartice','kartspeedice','kartkitchen','kartspeedkitchen','kartvolcano','kartspeedvolcano','kartcloud','kartspeedcloud','kartgalaxy','kartspeedgalaxy','kartsea','kartspeedsea'];
// 비밀값(KAKAO_SECRET, LINE_SECRET, FIREBASE_KEY, ID_SALT)은 Cloudflare에만 있고 이 저장소에는 넣지 않는다.
const enc=new TextEncoder(),b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),part=o=>b64(enc.encode(JSON.stringify(o)));
const bytes=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)),read=(t,i=1)=>JSON.parse(new TextDecoder().decode(bytes(t.split('.')[i])));
class No extends Error{constructor(status,code){super(code);this.status=status}}

// 우리 사용자 번호. 카카오와 라인의 회원번호가 순위표에 드러나지 않게 암호로 바꾼다. ID_SALT가 바뀌면 모두 새 사용자가 되므로 절대 바꾸지 않는다
export async function userId(sub,salt,by='kakao'){const k=await crypto.subtle.importKey('raw',enc.encode(salt),{name:'HMAC',hash:'SHA-256'},false,['sign']),h=new Uint8Array(await crypto.subtle.sign('HMAC',k,enc.encode(by+':'+sub)));return by[0]+[...h.slice(0,16)].map(x=>x.toString(16).padStart(2,'0')).join('')}

let made=null;
async function signed(json,claims,life){
  if(made?.json!=json){const k=JSON.parse(json),der=Uint8Array.from(atob(k.private_key.replace(/-----[^-]+-----|\s/g,'')),c=>c.charCodeAt(0));made={json,mail:k.client_email,key:await crypto.subtle.importKey('pkcs8',der,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['sign'])}}
  const iat=Math.floor(Date.now()/1000),t=part({alg:'RS256',typ:'JWT'})+'.'+part({iss:made.mail,sub:made.mail,iat,exp:iat+life,...claims});
  return t+'.'+b64(await crypto.subtle.sign('RSASSA-PKCS1-v1_5',made.key,enc.encode(t)))}
const ticket=(uid,json)=>signed(json,{aud:'https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit',uid},600);
// 알림을 보낼 때 쓰는 구글의 표. 한 시간 쓸 수 있어서 50분 동안 다시 쓴다
let pass=null;
async function access(env){if(pass?.json==env.FIREBASE_KEY&&Date.now()<pass.end)return pass.key;const url='https://oauth2.googleapis.com/token',
  r=await form(env.GOOGLE_TOKEN||url,{grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',assertion:await signed(env.FIREBASE_KEY,{aud:url,scope:'https://www.googleapis.com/auth/firebase.messaging'},3600)}),k=await r.json().catch(()=>({}));
  if(!k.access_token)throw new Error('access '+r.status+' '+(k.error||''));pass={json:env.FIREBASE_KEY,key:k.access_token,end:Date.now()+3e6};return pass.key}

// 로그인하는 곳. key와 secret은 우리 앱의 번호와 비밀값, cut은 탈퇴할 때 그쪽의 연결도 끊는 일
const form=(url,o,h={})=>fetch(url,{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded;charset=utf-8',...h},body:new URLSearchParams(o)});
const SITES={
  kakao:{key:'KAKAO_KEY',secret:'KAKAO_SECRET',iss:'https://kauth.kakao.com',token:env=>(env.KAKAO_AUTH||'https://kauth.kakao.com')+'/oauth/token',
    cut:async(at,env)=>(await fetch((env.KAKAO_API||'https://kapi.kakao.com')+'/v1/user/unlink',{method:'POST',headers:{authorization:'Bearer '+at}})).ok},
  line:{key:'LINE_KEY',secret:'LINE_SECRET',iss:'https://access.line.me',token:env=>(env.LINE_API||'https://api.line.me')+'/oauth2/v2.1/token',
    // 라인은 우리 앱의 짧은 표를 먼저 받아서 그것으로 끊는다. 끊지 못해도 탈퇴는 막지 않는다: 우리 자료는 모두 지워지고, 라인 설정에서도 끊을 수 있다
    cut:async(at,env)=>{try{const L=env.LINE_API||'https://api.line.me',r=await form(L+'/oauth2/v3/token',{grant_type:'client_credentials',client_id:env.LINE_KEY,client_secret:env.LINE_SECRET}),k=await r.json().catch(()=>({}));
      const d=k.access_token&&await fetch(L+'/user/v1/deauthorize',{method:'POST',headers:{authorization:'Bearer '+k.access_token,'content-type':'application/json'},body:JSON.stringify({userAccessToken:at})});if(!d?.ok)console.log('line 연결 끊기',r.status,d?.status)}catch(e){console.log('line 연결 끊기',e.name)}return true}}};
async function login(by,q,env,origin){const s=SITES[by];
  const{code,nonce,leave}=await q.json().catch(()=>null)||{};
  if(typeof code!='string'||!code||code.length>1000||typeof nonce!='string'||nonce.length<16||nonce.length>100||leave!=null&&typeof leave!='string')throw new No(400,'bad-request');
  const r=await form(s.token(env),{grant_type:'authorization_code',client_id:env[s.key],client_secret:env[s.secret],redirect_uri:origin+'/',code}),k=await r.json().catch(()=>({}));
  if(!r.ok){console.log(by,r.status,k.error_code||k.error);throw new No(401,by+'-refused')}
  // 그쪽 서버에서 직접 받은 것이라 서명 대신 보낸 곳, 받는 앱, 시간, 이번 로그인의 표시를 확인한다
  if(!k.id_token){console.log('OpenID Connect가 꺼져 있어요');throw new No(500,'no-id-token')}
  const c=read(k.id_token);if(c.iss!=s.iss||c.aud!=env[s.key]||!c.sub||!(c.exp*1000>Date.now())||c.nonce!==nonce)throw new No(401,'bad-token');
  const uid=await userId(c.sub,env.ID_SALT,by);
  // 탈퇴: 지금 계정이 맞을 때만 그쪽과의 연결도 끊는다
  if(leave){if(leave!=uid)throw new No(409,'other-account');if(!await s.cut(k.access_token,env))throw new No(502,'unlink-failed')}
  return{token:await ticket(uid,env.FIREBASE_KEY)}}

// ---- 카카오 쪽에서 연결을 끊었을 때
let keys=null;
async function kakaoKey(kid,env){const find=()=>keys?.list.find(k=>k.kid==kid);
  // 모르는 열쇠 이름이 오면 새로 받되, 1분에 한 번만 받는다
  if(!find()&&!(keys&&Date.now()-keys.at<6e4)){const r=await fetch((env.KAKAO_AUTH||'https://kauth.kakao.com')+'/.well-known/jwks.json');if(!r.ok)throw new Error('jwks '+r.status);keys={at:Date.now(),list:(await r.json()).keys||[]}}
  const k=find();return k&&crypto.subtle.importKey('jwk',{kty:k.kty,n:k.n,e:k.e},{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify'])}
async function event(q,env){const t=(await q.text()).trim();let head,c;
  try{if(t.length>10000||t.split('.').length!=3)throw 0;head=read(t,0);c=read(t)}catch{throw new No(400,'invalid_request')}
  if(c.iss!='https://kauth.kakao.com')throw new No(400,'invalid_issuer');if(c.aud!=env.KAKAO_KEY)throw new No(400,'invalid_audience');
  const key=head.alg=='RS256'&&await kakaoKey(head.kid,env),i=t.lastIndexOf('.');let good=false;try{good=!!key&&await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,bytes(t.slice(i+1)),enc.encode(t.slice(0,i)))}catch{}
  if(!good)throw new No(400,'invalid_key');
  // 오래된 소식을 누가 다시 보내도 듣지 않는다. 카카오는 실패하면 두 시간 남짓 다시 보낸다
  if(!(Math.abs(Date.now()/1000-c.iat)<6*3600))throw new No(400,'invalid_request');
  if(c.sub&&c.events?.['https://schemas.openid.net/secevent/oauth/event-type/user-unlinked'])await forget(await userId(String(c.sub),env.ID_SALT),(+c.toe||c.iat)*1000,env)}
const post=async(url,body,h)=>{const r=await fetch(url,{method:'POST',headers:{'content-type':'application/json',...h},body:JSON.stringify(body)});if(!r.ok)throw new Error(url.split('?')[0].split('/').pop()+' '+r.status);return r.json()};
const door=(env,what)=>`${env.FIREBASE_AUTH||'https://identitytoolkit.googleapis.com'}/v1/accounts:${what}?key=${env.FIREBASE_WEB_KEY}`,enter=async(uid,env)=>post(door(env,'signInWithCustomToken'),{token:await ticket(uid,env.FIREBASE_KEY),returnSecureToken:true});
// Realtime Database. token이 비어 있으면 로그인하지 않은 사람으로 묻는다
const table=(env,token)=>async(method,path,body,q={})=>{const u=new URL(env.FIREBASE_DB);u.pathname=`/${path}.json`;if(token)u.searchParams.set('auth',token);for(const k in q)u.searchParams.set(k,q[k]);const r=await fetch(u,{method,body:body&&JSON.stringify(body)});if(!r.ok)throw new Error('db '+r.status);return r.json()};
// 알림을 받을 사람으로 들어간다. 이미 탈퇴한 사람이면 방금 생긴 빈 계정을 지우고 그만둔다
async function visit(uid,env){const s=await enter(uid,env);if(!s.isNewUser)return s.idToken;await post(door(env,'delete'),{idToken:s.idToken});return''}
// 그 사람의 표를 만들어 본인으로 들어간 다음 지운다. 그래서 서버에 관리자 권한이 없어도 된다
async function forget(uid,when,env){
  const s=await enter(uid,env);
  // 연결을 끊은 뒤에 새로 가입한 계정이면 건드리지 않는다
  if(!s.isNewUser){const u=(await post(door(env,'lookup'),{idToken:s.idToken})).users?.[0];if(+u?.createdAt>when)return}
  const root=`projects/${env.FIREBASE_PROJECT}/databases/(default)/documents`,ask=(path,body)=>post((env.FIRESTORE||'https://firestore.googleapis.com')+'/v1/'+path,body,{authorization:'Bearer '+s.idToken}),pals=await socialDocs(uid,root,ask);
  // 고객센터에 보낸 문의(js/support.js). 번호 목록은 box/<사용자>에 있다
  if(env.FIREBASE_DB){const db=table(env,s.idToken),l=String(await db('GET','box/'+uid)||'').split(',').filter(x=>/^[0-9a-f]{32}$/.test(x));
    await Promise.all(l.map(id=>db('DELETE','tickets/'+id)));if(l.length)await db('DELETE','box/'+uid);
    // 채팅방에 쓴 글(js/chat.js), 접속 상태(js/online.js), 방 초대(js/calls.js), 알림 번호(js/push.js). 친구들의 칸에 있는 내 것과 내 칸
    const said=(await Promise.all(['chat/log','chat/ja'].map(async r=>Object.keys(await db('GET',r,null,{orderBy:'"u"',equalTo:JSON.stringify(uid)})||{}).map(k=>r+'/'+k)))).flat();
    await db('PATCH','',{['push/'+uid]:null,['online/'+uid]:null,['calls/'+uid]:null,['chat/last/'+uid]:null,...Object.fromEntries([...said,...palsIn(pals,uid).flatMap(f=>[`online/${f}/${uid}`,`calls/${f}/${uid}`])].map(k=>[k,null]))})}
  await ask(root+':commit',{writes:[`${root}/users/${uid}`,`${root}/skins/${uid}`,`${root}/faces/${uid}`,...pals,...allBoards(GAMES).map(b=>`${root}/boards/${b}/scores/${uid}`)].map(d=>({delete:d}))});
  await post(door(env,'delete'),{idToken:s.idToken})}

const ready=env=>['KAKAO_KEY','KAKAO_SECRET','FIREBASE_KEY','ID_SALT','FIREBASE_WEB_KEY','FIREBASE_PROJECT'].every(k=>env[k]||(console.log('설정이 없어요: '+k),false));
export default{async fetch(q,env){
  if(q.method=='POST'&&new URL(q.url).pathname=='/kakao/events'){const bad=(status,err)=>new Response(JSON.stringify({err,description:err}),{status,headers:{'content-type':'application/json'}});
    if(!ready(env))return bad(500,'not-ready');
    try{await event(q,env);return new Response(null,{status:202})}catch(e){if(e instanceof No)return bad(e.status,e.message);console.log('event',e?.name,e?.message);return bad(500,'server')}}
  const origin=q.headers.get('origin')||'',ok=(env.ORIGINS||'').split(',').includes(origin),h={'content-type':'application/json','cache-control':'no-store',vary:'origin',...ok&&{'access-control-allow-origin':origin,'access-control-allow-methods':'POST','access-control-allow-headers':'content-type','access-control-max-age':'86400'}},send=(o,status=200)=>new Response(JSON.stringify(o),{status,headers:h});
  if(!ok)return send({error:'origin'},403);
  if(q.method=='OPTIONS')return new Response(null,{status:204,headers:h});
  const by=new URL(q.url).pathname.slice(1);
  // 알림이 가지 않은 까닭은 보낸 사람에게 알려주지 않는다
  if(q.method=='POST'&&by=='push'){if(!ready(env)||!env.FIREBASE_DB)return send({error:'not-ready'},500);const t=await q.text();if(t.length>5000)return send({error:'bad-request'},400);let o=null;try{o=JSON.parse(t)}catch{return send({error:'bad-request'},400)}
    try{await push(o,env,{read,enter:uid=>visit(uid,env),db:token=>table(env,token),access:()=>access(env)})}catch(e){console.log('push',e?.name,e?.message)}return send({ok:true})}
  if(q.method!='POST'||!Object.hasOwn(SITES,by))return send({error:'not-found'},404);
  if(!ready(env)||!env[SITES[by].key]||!env[SITES[by].secret])return send({error:'not-ready'},500);
  try{return send(await login(by,q,env,origin))}catch(e){if(e instanceof No)return send({error:e.message},e.status);console.log('login',e?.name,e?.message);return send({error:'server'},500)}}};

// 카카오 로그인 확인 서버 (Cloudflare Workers). 하는 일은 하나다:
// 카카오가 준 일회용 코드를 확인하고, Firebase에 들어갈 수 있는 짧은 표(custom token)를 만들어 준다. 아무것도 저장하지 않는다.
// 비밀값(KAKAO_SECRET, FIREBASE_KEY, ID_SALT)은 Cloudflare에만 있고 이 저장소에는 넣지 않는다.
const enc=new TextEncoder(),b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),part=o=>b64(enc.encode(JSON.stringify(o)));
const read=t=>JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));
class No extends Error{constructor(status,code){super(code);this.status=status}}

// 우리 사용자 번호. 카카오 회원번호가 순위표에 드러나지 않게 암호로 바꾼다. ID_SALT가 바뀌면 모두 새 사용자가 되므로 절대 바꾸지 않는다
export async function userId(sub,salt){const k=await crypto.subtle.importKey('raw',enc.encode(salt),{name:'HMAC',hash:'SHA-256'},false,['sign']),h=new Uint8Array(await crypto.subtle.sign('HMAC',k,enc.encode('kakao:'+sub)));return'k'+[...h.slice(0,16)].map(x=>x.toString(16).padStart(2,'0')).join('')}

let made=null;
async function ticket(uid,json){
  if(made?.json!=json){const k=JSON.parse(json),der=Uint8Array.from(atob(k.private_key.replace(/-----[^-]+-----|\s/g,'')),c=>c.charCodeAt(0));made={json,mail:k.client_email,key:await crypto.subtle.importKey('pkcs8',der,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['sign'])}}
  const iat=Math.floor(Date.now()/1000),t=part({alg:'RS256',typ:'JWT'})+'.'+part({iss:made.mail,sub:made.mail,aud:'https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit',iat,exp:iat+600,uid});
  return t+'.'+b64(await crypto.subtle.sign('RSASSA-PKCS1-v1_5',made.key,enc.encode(t)))}

async function login(q,env,origin){
  const{code,nonce,leave}=await q.json().catch(()=>null)||{};
  if(typeof code!='string'||!code||code.length>1000||typeof nonce!='string'||nonce.length<16||nonce.length>100||leave!=null&&typeof leave!='string')throw new No(400,'bad-request');
  const r=await fetch((env.KAKAO_AUTH||'https://kauth.kakao.com')+'/oauth/token',{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded;charset=utf-8'},body:new URLSearchParams({grant_type:'authorization_code',client_id:env.KAKAO_KEY,client_secret:env.KAKAO_SECRET,redirect_uri:origin+'/',code})}),k=await r.json().catch(()=>({}));
  if(!r.ok){console.log('kakao',r.status,k.error_code||k.error);throw new No(401,'kakao-refused')}
  // 카카오 서버에서 직접 받은 것이라 서명 대신 보낸 곳, 받는 앱, 시간, 이번 로그인의 표시를 확인한다
  if(!k.id_token){console.log('OpenID Connect가 꺼져 있어요');throw new No(500,'no-id-token')}
  const c=read(k.id_token);if(c.iss!='https://kauth.kakao.com'||c.aud!=env.KAKAO_KEY||!c.sub||c.exp*1000<Date.now()||c.nonce!==nonce)throw new No(401,'bad-token');
  const uid=await userId(c.sub,env.ID_SALT);
  // 탈퇴: 지금 계정이 맞을 때만 카카오와의 연결도 끊는다
  if(leave){if(leave!=uid)throw new No(409,'other-account');const u=await fetch((env.KAKAO_API||'https://kapi.kakao.com')+'/v1/user/unlink',{method:'POST',headers:{authorization:'Bearer '+k.access_token}});if(!u.ok)throw new No(502,'unlink-failed')}
  return{token:await ticket(uid,env.FIREBASE_KEY)}}

export default{async fetch(q,env){
  const origin=q.headers.get('origin')||'',ok=(env.ORIGINS||'').split(',').includes(origin),h={'content-type':'application/json','cache-control':'no-store',vary:'origin',...ok&&{'access-control-allow-origin':origin,'access-control-allow-methods':'POST','access-control-allow-headers':'content-type','access-control-max-age':'86400'}},send=(o,status=200)=>new Response(JSON.stringify(o),{status,headers:h});
  if(!ok)return send({error:'origin'},403);
  if(q.method=='OPTIONS')return new Response(null,{status:204,headers:h});
  if(q.method!='POST'||new URL(q.url).pathname!='/kakao')return send({error:'not-found'},404);
  for(const k of['KAKAO_KEY','KAKAO_SECRET','FIREBASE_KEY','ID_SALT'])if(!env[k]){console.log('설정이 없어요: '+k);return send({error:'not-ready'},500)}
  try{return send(await login(q,env,origin))}catch(e){if(e instanceof No)return send({error:e.message},e.status);console.log('login',e?.name,e?.message);return send({error:'server'},500)}}};

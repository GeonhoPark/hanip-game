// 로그인과 서버 저장. 카카오나 구글로 로그인하면 닉네임, 최고 기록, 한입타운을 Firestore의 users/<사용자 번호>에 둔다. 스킨은 skins.js가 skins/<사용자 번호>에 둔다.
// 이 기기의 저장소(store)가 먼저 바뀌고, 바뀐 것을 조금 뒤에 서버로 올린다. 서버 쪽이 더 새로우면 서버 것을 받는다.
// js/config.js의 login이 null이면 전부 꺼진다. 함께 하기의 방은 로그인과 상관없이 기기마다 따로 익명으로 들어간다(net.js).
import {tr,lang} from './lang.js';
import {SINGLE,modesOf,bestKey,allBoards,oldKeys} from './rules.js';
import {socialDocs,palsIn} from './social.js';
import {nameKey} from './names.js';
import {native,googleToken} from './native.js';
const json=s=>{try{return JSON.parse(s)||{}}catch{return{}}},say=m=>Object.assign(new Error(m),{say:m});
const rand=()=>[...crypto.getRandomValues(new Uint8Array(16))].map(x=>x.toString(16).padStart(2,'0')).join('');
// 처음 로그인할 때 받는 동의의 날짜. 약관이나 개인정보 안내가 크게 바뀌어 다시 물어야 하면 그 날짜로 올린다
const AGREE='2027-01-01';
export function createAccount({store,cfg,ids}){
  const L=cfg?.login,K=L?.kakao,N=L?.line?.key?L.line:null,SITES={kakao:K&&{...K,to:K.authorize||'https://kauth.kakao.com/oauth/authorize'},line:N&&{...N,to:N.authorize||'https://access.line.me/oauth2/v2.1/authorize'}},on=!!(L&&(K||N||L.google)),root=on&&`projects/${cfg.projectId}/databases/(default)/documents`,base=on&&`${cfg.firestore||'https://firestore.googleapis.com'}/v1/`;
  let first=null;const leaving=[],saving=[],BEST=ids.flatMap(id=>modesOf(id).map(m=>bestKey(id,m))),OLD=Object.fromEntries(SINGLE.map(id=>[bestKey(id,'one'),oldKeys(id)])),KEYS=new Set(['nick','farm',...BEST]),ears=[],tell=(what,x={})=>{for(const f of ears)f(what,x)};
  let me=on?json(store.get('me')):{},quiet=false,rev=0,timer=0,clock=null,last=0,syncing=null,cached=null,working=false,entering=false,srv=null,taken='';if(!me.uid)me=null;
  const LEFT=tr('아직 저장하지 못한 것이 있어요. 인터넷 연결을 확인하고 다시 해주세요.');
  const state=()=>json(store.get('sync')),keep=o=>set('sync',JSON.stringify({...state(),...o})),set=store.set;
  // 게임과 한입타운은 지금처럼 store에 적기만 하면 된다. 계정에 속한 것이 바뀌면 여기서 알아채고 올린다
  // auto: 날이 바뀌어 저절로 고친 것. 그전까지 서버와 같았으면 이 기기에서 따로 가꾼 것이 아니므로, 다른 기기의 것과 달라도 묻지 않는다
  if(on)store.set=(k,v,auto)=>{const was=KEYS.has(k)&&store.get(k);set(k,v);if(KEYS.has(k)&&!quiet&&me&&was!==String(v)){if(auto&&k=='farm'&&was){const s=state();if(s.f==mark2(was))keep({f:mark2(String(v)),p:from(s)})}mark()}};
  function mark(){rev++;keep({dirty:true});clearTimeout(timer);timer=setTimeout(flush,2500)}
  const flush=()=>sync().catch(e=>{console.warn('save',e);clearTimeout(timer);timer=setTimeout(flush,30000)});
  function wipe(){quiet=true;for(const k of KEYS)if(store.get(k))set(k,'');for(const k of['recent','farm-old','farm-seen','asks','favs','sync','me','rank-token','skins','face-sent','invited'])set(k,'');quiet=false;clearTimeout(timer);me=null;cached=null;clock=null;last=0;srv=null}

  // ---- Firebase 계정
  let boot=null;const sdk=()=>boot??=(async()=>{const[a,u]=await Promise.all([import('../vendor/firebase-app.js'),import('../vendor/firebase-auth.js')]);
    const app=a.initializeApp({apiKey:cfg.apiKey,projectId:cfg.projectId,authDomain:cfg.authDomain||cfg.projectId+'.firebaseapp.com'},'account'),auth=u.initializeAuth(app,{persistence:[u.indexedDBLocalPersistence,u.browserLocalPersistence,u.inMemoryPersistence],popupRedirectResolver:u.browserPopupRedirectResolver});
    if(cfg.authEmulator)u.connectAuthEmulator(auth,cfg.authEmulator,{disableWarnings:true});auth.languageCode=lang;await auth.authStateReady();return{u,auth}})().catch(e=>{boot=null;throw e});
  async function token(){const{auth}=await sdk(),q=auth.currentUser;if(!q){lost();throw say(tr('로그인이 필요해요'))}return cached={uid:q.uid,token:await q.getIdToken()}}
  async function api(path,body,method='POST',o={}){const c=new AbortController(),t=setTimeout(()=>c.abort(),12000),{token:k}=o.keepalive&&cached||await token();
    try{const r=await fetch(base+path,{method,signal:c.signal,keepalive:!!o.keepalive,headers:{'content-type':'application/json',authorization:'Bearer '+k},body:JSON.stringify(body)});if(!r.ok)throw Object.assign(new Error('users '+r.status),{status:r.status});return await r.json()}finally{clearTimeout(t)}}

  // ---- 서버와 맞추기
  // 서버 시각에 지난 시간을 더해 쓴다. 휴대폰이 잠들면 performance.now가 멈추는 기기가 있어서, 휴대폰 시계와 벌어졌으면 서버에 다시 묻는다
  const saw=t=>{clock={t:Date.parse(t),p:performance.now(),w:Date.now()}},slept=()=>!!clock&&Math.abs((Date.now()-clock.w)-(performance.now()-clock.p))>3000;
  // 마지막으로 서버와 맞춘 한입타운의 표시. 이 휴대폰에서 그 뒤에 한입타운을 바꿨는지 안다
  const mark2=s=>{let h=5381;for(let i=0;i<s.length;i++)h=Math.imul(h,33)^s.charCodeAt(i);return(h>>>0).toString(36)};
  // 이 휴대폰의 한입타운이 이어져 나온 서버 글들의 표시. 마지막으로 맞춘 것(f)과, 올렸지만 답을 받지 못한 것(p). 서버에 이 가운데 하나가 있으면 다른 휴대폰이 바꾼 것이 아니다
  const from=s=>[...new Set([...(s.p||[]),s.f].filter(Boolean))].slice(-6);
  // 서버에는 긴 땅이나 항구 물건(WIDE), 건물(TOWN)이 있는데 이 기기의 한입타운은 그것을 모르는 예전 화면이 줄여 놓은 것이면 서버 것을 받는다
  const SEA='{"v":2,"sea":{',WIDE=SEA+'"w":1,',TOWN=WIDE+'"t":1,',rank=f=>f?.startsWith(TOWN)?2:f?.startsWith(WIDE)?1:0,older=f=>!!store.get('farm')&&rank(f)>rank(store.get('farm'));
  const path=()=>`${root}/users/${me.uid}`;
  // 닉네임의 주인을 적는 일. srv는 서버에 적힌 내 닉네임(모르면 null). 같은 닉네임을 다른 사람이 쓰고 있으면 taken 오류가 난다
  const nameDoc=n=>`${root}/names/${nameKey(n)}`,owners=async l=>new Map((await api(root+':batchGet',{documents:l})).filter(x=>x.found).map(x=>[x.found.name,x.found.fields?.uid?.stringValue]));
  async function naming(nick){if(nick===srv)return[];const a=nick&&nameDoc(nick),b=srv&&nameDoc(srv),l=[...new Set([a,b].filter(Boolean))];let own;try{own=l.length?await owners(l):new Map()}catch(e){if(e.status==403)return[];throw e}
    return[...a&&own.get(a)!=me.uid?[{update:{name:a,fields:{uid:{stringValue:me.uid}}}}]:[],...b&&b!=a&&own.get(b)==me.uid?[{delete:b}]:[]]}
  async function push(o){const s=state(),at=rev,name=store.get('nick')||'',farm=store.get('farm')||'',best={};for(const k of BEST){const n=Math.floor(+store.get(k)||0);if(n>0)best[k]={integerValue:String(n)}}
    if(o?.keepalive&&name!==srv)throw new Error('nick');const names=await naming(name);let r;/* 화면이 꺼져서 답을 못 받아도 내가 올린 것인 줄 안다 */if(me)keep({p:[...from(s),mark2(farm)].slice(-6)});
    try{r=await api(root+':commit',{writes:[...names,{update:{name:path(),fields:{nick:{stringValue:name},farm:{stringValue:farm},best:{mapValue:{fields:best}}}},currentDocument:s.at?{updateTime:s.at}:{exists:false}}]},'POST',o)}
    catch(e){if(e.status==403&&me&&names.some(w=>w.update)){const w=(await owners([nameDoc(name)])).get(nameDoc(name));if(w!=me?.uid)e.taken=name}throw e}
    srv=name;if(me)keep({at:r.writeResults.at(-1).updateTime,dirty:rev!=at,f:mark2(farm),p:[]})}
  function take(d){const f=d.fields||{},s=state(),had=store.get('farm')||'',farm=f.farm?.stringValue||'',nick=f.nick?.stringValue||'',best=f.best?.mapValue?.fields||{};let more=!!had&&!farm||!nick&&!!store.get('nick');const ours=!!had&&!!farm&&farm!=had&&!!s.at&&from(s).includes(mark2(farm))&&!older(farm);if(ours)more=true;const x={farm:!!farm&&farm!=had&&!ours,nick:!!nick&&nick!=store.get('nick')};x.lost=x.farm&&!!had&&!!s.at&&!!s.f&&mark2(had)!=s.f;quiet=true;
    // 한입타운은 서버 것이 이긴다. 올리지 못한 이 기기의 한입타운은 버리지 않고 옆에 남겨 둔다
    if(x.farm){if(had&&(!s.at||s.dirty&&s.f!=mark2(had)))set('farm-old',had);set('farm',farm)}if(x.nick)set('nick',nick);
    for(const k of BEST){const a=+store.get(k)||0,n=+(best[k]?.integerValue||0),b=Math.max(n,.../* 난이도가 셋이던 때의 기록 */(OLD[k]||[]).map(x=>+(best[x]?.integerValue||0)));if(b>a)set(k,String(b));if(Math.max(a,b)>n)more=true}
    quiet=false;keep({at:d.updateTime,dirty:more,f:mark2(farm),p:[]});return x}
  // 신호가 잠깐 끊긴 것이면 한 번 더 읽어 본다
  const pull=async()=>{const go=()=>api(root+':batchGet',{documents:[path()]});try{return await go()}catch(e){if(!me||e.say||e.status<500)throw e;await new Promise(r=>setTimeout(r,700));if(!me)throw e;return await go()}};
  const sync=()=>syncing??=(async()=>{if(!me)return;let x={};
    for(let i=0;;i++){const s=state(),r=(await pull())[0];if(!me)return;saw(r.readTime);srv=r.found?.fields?.nick?.stringValue||'';
      if(!r.found){if(s.at){if(!entering){await gone();return}
        // 지워진 계정으로 다시 가입했다. 휴대폰에 남은 예전 것은 되살리지 않고 새로 시작한다
        const was=me;wipe();begin(was)}}else if(r.found.updateTime!=s.at||older(r.found.fields?.farm?.stringValue))x=take(r.found);
      // 초대 링크로 처음 온 사람이면 users를 만들기 전에 적는다(invites.js)
      if(i==0)await first?.(!!r.found);if(!me)return;
      if(r.found&&!state().dirty)break;try{await push();break}catch(e){
        // 다른 사람이 쓰는 닉네임이면 전에 쓰던 것으로 돌아간다. 없으면 새로 묻는다
        if(e.taken&&i<3){taken=e.taken;x.nick=true;quiet=true;set('nick',srv||'');quiet=false;continue}
        if(i>1||![400,404,409,412].includes(e.status))throw e}}
    last=performance.now();x.entering=entering;tell('sync',x);if(state().dirty){clearTimeout(timer);timer=setTimeout(flush,2500)}})().finally(()=>{syncing=null});
  // 다른 기기에서 탈퇴했거나 로그인이 풀렸다
  async function gone(){const{u,auth}=await sdk();await u.signOut(auth).catch(()=>{});wipe();tell('out')}
  // 로그인이 저절로 풀렸다(대개 다른 곳에서 탈퇴). 서버에 다 올린 것이면 이 휴대폰에서도 치우고, 못 올린 것이 있으면 남겨 둔다
  function lost(){if(!me)return;clearTimeout(timer);if(state().dirty){set('me','');me=null;cached=null;clock=null}else wipe();tell('out')}
  function begin(m){me=m;set('me',JSON.stringify(m));set('login-by',m.by);if(state().uid!=m.uid)set('sync',JSON.stringify({uid:m.uid,at:'',dirty:true}))}
  async function enter(user,by){const s=state();if(s.uid&&s.uid!=user.uid)wipe();begin({uid:user.uid,by});entering=true;
    await sync().catch(e=>{console.warn('first sync',e);clearTimeout(timer);timer=setTimeout(flush,30000)}).finally(()=>{entering=false});tell('in')}
  // 탈퇴하면 다음에 가입할 때 동의를 새로 받는다
  async function erase(){set('agreed','');const{u,auth}=await sdk(),pals=await socialDocs(me.uid,root,api);for(const f of leaving)await f(palsIn(pals,me.uid));const n=srv??((await pull())[0].found?.fields?.nick?.stringValue||''),mine=n&&(await owners([nameDoc(n)]).catch(()=>new Map())).get(nameDoc(n))==me.uid;await api(root+':commit',{writes:[path(),`${root}/skins/${me.uid}`,...mine?[nameDoc(n)]:[],...pals,...allBoards(ids).map(b=>`${root}/boards/${b}/scores/${me.uid}`)].map(n=>({delete:n}))});
    // 카카오의 연결 끊기 소식을 받은 서버가 먼저 지웠을 수도 있다
    // 스토어 심사용 계정은 다음 심사에도 써야 해서 로그인만 남긴다
    if(me.by=='review')await u.signOut(auth);else await u.deleteUser(auth.currentUser).catch(e=>{if(!/user-not-found|user-token-expired/.test(e.code))throw e});wipe();set('login-by','');tell('out')}
  // 앱에서는 휴대폰의 계정 고르기 창이 준 표로 들어간다
  const viaApp=async u=>{const t=await googleToken(L.googleClient);return t&&u.GoogleAuthProvider.credential(t)};
  const once=f=>async(...a)=>{if(working)return;working=true;try{return await f(...a)}finally{working=false}};
  const popup=e=>/popup-closed|cancelled-popup|user-cancelled/.test(e.code)?null:/popup-blocked|not-supported/.test(e.code)?say(tr('로그인 창이 막혔어요. 크롬이나 사파리에서 열어 주세요.')):/user-mismatch/.test(e.code)?say(tr('지금 로그인한 계정과 다른 계정이에요.')):(console.warn(e),say(tr('로그인하지 못했어요. 잠시 뒤 다시 해주세요.')));

  // 카카오는 카카오 화면으로 갔다가 돌아온다. 돌아오면 finish가 이어받는다
  // 카카오나 라인의 로그인 화면으로 갔다가 돌아온다
  function toSite(by,leave=false){const K=SITES[by],state=rand(),nonce=rand();set('kakao',JSON.stringify({by,state,nonce,leave:leave?me.uid:'',hash:location.hash,t:Date.now()}));
      location.assign(K.to+'?'+new URLSearchParams({client_id:K.key,redirect_uri:location.origin+'/',response_type:'code',scope:'openid',state,nonce}))}

  if(on&&typeof document!='undefined'){document.addEventListener('visibilitychange',()=>{if(!me)return;if(document.hidden){if(state().dirty&&cached&&!syncing){clearTimeout(timer);syncing=push({keepalive:true}).catch(()=>{}).finally(()=>{syncing=null})}}else if(state().dirty||slept()||performance.now()-last>30000)flush()});setInterval(()=>{if(me&&!document.hidden&&!syncing&&slept())flush()},5000);addEventListener('online',()=>me&&flush())}
  return{enabled:on,google:!!L?.google,kakao:!!K,line:!!N,get user(){return me},get lastBy(){return store.get('login-by')||''},/* 이 휴대폰에서 약관과 개인정보 안내를 확인했는지 */get agreed(){return(store.get('agreed')||'')>=AGREE},agree(){set('agreed',AGREE)},token,api,root,listen:f=>ears.push(f),
    // 탈퇴할 때 함께 지울 것(문의, 접속 상태). 친구들의 번호를 받는다
    leaving:f=>leaving.push(f),
    joining:f=>{first=f},
    // 로그아웃하기 전에 서버에 올릴 것(스킨)
    saving:f=>saving.push(f),
    // 서버 시계. 휴대폰 시계를 바꿔도 작물이 빨리 자라지 않는다
    now:()=>clock?clock.t+performance.now()-clock.p:Date.now(),
    // 단추를 누르자마자 창을 띄울 수 있게 미리 불러 둔다
    prepare:()=>sdk().then(()=>true,e=>(console.warn(e),false)),sync,
    // 방금 겹쳐서 쓰지 못한 닉네임. 한 번 읽으면 지운다
    get taken(){const t=taken;taken='';return t},
    // 닉네임 바꾸기. 다른 사람이 쓰고 있으면 false. 로그인한 사람만 정한다
    async rename(n){if(!on)return true;const was=store.get('nick')||'';
      const net=say(tr('연결하지 못했어요. 인터넷을 확인하고 다시 해주세요.'));try{await sync()}catch(e){console.warn(e);throw net}if(!me)throw net;
      store.set('nick',n);try{await sync();if(me&&srv!==n&&store.get('nick')===n)await sync()}catch(e){console.warn(e);if(me)store.set('nick',was);throw net}
      taken='';return store.get('nick')===n},
    // 한입타운을 열기 전에 서버와 한 번은 맞춘다
    fresh:()=>clock&&!slept()&&performance.now()-last<60000?Promise.resolve():sync(),
    // 이 휴대폰의 한입타운이 지금 계정의 것이고, 서버와 한 번이라도 맞춘 적이 있다
    get mine(){const s=state();return!!me&&s.uid==me.uid&&!!s.at&&!!store.get('farm')},
    saw,
    // 두 휴대폰에서 엇갈려 밀려난 한입타운이 있으면 지금 한입타운과 맞바꾼다. 다시 하면 돌아온다
    get spare(){return!!me&&!!store.get('farm-old')},
    swap(){const old=store.get('farm-old'),now=store.get('farm')||'';if(!me||!old)return;store.set('farm',rank(now)>rank(old)?old.replace(rank(old)?WIDE:SEA,rank(now)>1?TOWN:WIDE):old);set('farm-old',now)},
    // 연결이 안 되면 조금 뒤에 저절로 다시 맞춘다
    soon(){clearTimeout(timer);timer=setTimeout(flush,8000)},
    async start(){if(!me)return;const{auth}=await sdk();if(auth.currentUser?.uid!=me.uid)return lost();await sync()},
    withGoogle:once(async()=>{const{u,auth}=await sdk();let r;try{if(native){const c=await viaApp(u);if(!c)return false;r=await u.signInWithCredential(auth,c)}else r=await u.signInWithPopup(auth,new u.GoogleAuthProvider())}catch(e){const s=popup(e);if(s)throw s;return false}await enter(r.user,'google');return true}),
    // 스토어를 심사하는 사람이 쓰는 아이디(LOGIN.md). 회원 가입은 없고 정해 둔 계정 하나만 들어온다
    withReview:once(async(id,pw)=>{const{u,auth}=await sdk();let r;try{r=await u.signInWithEmailAndPassword(auth,id.includes('@')?id:id+'@'+cfg.projectId+'.web.app',pw)}catch(e){throw/invalid-credential|wrong-password|user-not-found|invalid-email|missing-password/.test(e.code)?say(tr('아이디나 비밀번호가 맞지 않아요.')):/too-many-requests/.test(e.code)?say(tr('여러 번 틀려서 잠깐 막혔어요. 조금 뒤에 다시 해주세요.')):popup(e)}
      if(r.user.uid!='review'){await u.signOut(auth);throw say(tr('아이디나 비밀번호가 맞지 않아요.'))}await enter(r.user,'review');return true}),
    withKakao:()=>toSite('kakao'),
    withLine:()=>toSite('line'),
    // 카카오나 라인에서 돌아온 주소면 로그인을 마친다. 아니면 null
    returning:()=>!!(K||N)&&/[?&]state=/.test(location.search)&&/[?&](code|error)=/.test(location.search),
    async finish(){const q=new URLSearchParams(location.search),w=json(store.get('kakao')),by=SITES[w.by]?w.by:'kakao',K=SITES[by];set('kakao','');history.replaceState(null,'',location.pathname+(/^#[\w-]*$/.test(w.hash)?w.hash:''));
      if(/^access_denied$/i.test(q.get('error')||''))return'cancel';
      // 이미 로그인했는데 돌아온 주소가 한 번 더 열린 것이면 그냥 둔다. 다른 브라우저(카카오톡 안 등)에서 열렸으면 까닭을 알려준다
      if(!w.state){if(me){this.start().catch(e=>console.warn('account',e));return'in'}throw say(tr('로그인을 시작한 곳과 다른 화면에서 열렸어요. 여기서 로그인을 한 번 더 누르거나, 크롬이나 사파리에서 열어 주세요.'))}
      if(w.state!=q.get('state')||Date.now()-w.t>6e5||!q.get('code'))throw say(tr('로그인이 끝나지 않았어요. 다시 해주세요.'));
      let r;try{r=await fetch(K.server+'/'+by,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({code:q.get('code'),nonce:w.nonce,...w.leave&&{leave:w.leave}}),signal:AbortSignal.timeout?.(15000)})}catch{throw say(tr('로그인 서버에 연결하지 못했어요. 다시 해주세요.'))}
      const d=await r.json().catch(()=>({}));if(!r.ok||!d.token)throw say(d.error=='other-account'?tr('지금 로그인한 계정과 다른 계정이에요.'):tr('로그인을 마치지 못했어요. 다시 해주세요.'));
      const{u,auth}=await sdk(),c=await u.signInWithCustomToken(auth,d.token);if(w.leave){if(me?.uid!=c.user.uid)throw say(tr('지금 로그인한 계정과 다른 계정이에요.'));await erase();return'left'}await enter(c.user,by);return'in'},
    // 저장하지 못한 것이 있으면 로그아웃하지 않고 알려준다. 로그아웃하면 이 기기에서 내 기록을 치운다
    out:once(async()=>{if(state().dirty)try{await sync();if(state().dirty)await sync()}catch(e){console.warn(e);throw say(LEFT)}try{for(const f of saving)await f()}catch(e){console.warn(e);throw say(LEFT)}await gone()}),
    // 탈퇴: 본인인지 한 번 더 확인한 다음 순위, 한입타운, 기록, 계정을 모두 지운다
    leave:once(async()=>{if(SITES[me.by]){toSite(me.by,true);return false}const{u,auth}=await sdk();if(me.by!='review')try{if(native){const c=await viaApp(u);if(!c)return false;await u.reauthenticateWithCredential(auth.currentUser,c)}else await u.reauthenticateWithPopup(auth.currentUser,new u.GoogleAuthProvider())}catch(e){const s=popup(e);if(s)throw s;return false}
      try{await erase()}catch(e){console.warn(e);throw say(tr('탈퇴를 마치지 못했어요. 인터넷 연결을 확인하고 다시 해주세요.'))}return true}),
    bests:()=>ids.flatMap(id=>modesOf(id).map(m=>[id,m,+store.get(bestKey(id,m))||0])).filter(x=>x[2]>0)}}

// 관리자 페이지. 문의에 답하기, 공지 올리기, 방 닫기, 채팅방 글 지우기와 막기, 비속어 사전 고치기를 할 수 있고 나머지는 보기만 한다. 게임의 카카오, 구글 로그인과 상관없는 비밀번호 계정으로 들어온다(LOGIN.md). 볼 수 있는지는 서버의 보안 규칙이 정한다.
// 관리자는 서버에만 적혀 있다: Firestore의 admins/<사용자>와 Realtime Database의 admins/<사용자>. 이 파일을 봐도 누구인지 알 수 없다.
// 물음표(?a)를 붙여 부르면 휴대폰에 저장해 둔 예전 버전이 아니라 늘 지금 버전을 읽는다
import {firebase as cfg} from './config.js?a';
import {rules,numbers,board,TOP,MODES,modesOf,modeName} from './rules.js?a';
import {all} from './games.js?a';
const games=all.map(g=>g.off?{...g,title:g.title+' (숨김)'}:g);
import {ITEMS,KINDS} from './items.js?a';
import {CROPS,CATS,THINGS,LANDS,GIFT,FIELDS,MAX} from './farm/plan.js?a';
import {tester} from './testers.js?a';
import {rude,tidy,learn,cleanWord} from './words.js?a';
import {WORDS} from './badwords.js?a';
import {read as chatRead,ROOMS} from './chat.js?a';
import {TOGETHER} from './site.js?a';
import {dayOf} from './stats.js?a';
import {watch,LIMITS} from './watch.js?a';
import {KINDS as ASKS,lines,next} from './support.js?a';
const $=q=>document.querySelector(q),n0=n=>Math.round(+n||0).toLocaleString('ko-KR'),clean=s=>String(s??'').replace(/[^\P{C}\n]/gu,'');
// 다른 사람이 쓴 글이 섞이므로 글자는 모두 textContent로만 넣는다
const el=(tag,cls='',...kids)=>{const e=document.createElement(tag);if(cls)e.className=cls;e.append(...kids.map(k=>typeof k=='number'?String(k):k));return e};
const when=t=>t?new Date(t).toLocaleString('ko-KR',{timeZone:'Asia/Seoul',month:'numeric',day:'numeric',hour:'numeric',minute:'2-digit'}):'-',date=d=>{const x=new Date(d*864e5);return`${x.getUTCMonth()+1}/${x.getUTCDate()}`};
const FAIL='불러오지 못했어요',note=t=>el('p','note',t);
const table=(heads,rows,nums=[])=>{const t=el('table'),tr=(l,tag)=>{const r=el('tr');l.forEach((x,i)=>r.append(el(tag,nums.includes(i)?'n':'',x)));return r},b=el('tbody');for(const r of rows)b.append(tr(r,'td'));t.append(el('thead','',tr(heads,'th')),b);return el('div','scroll',t)};

// ---- 서버에서 읽기
let auth=null,U=null;const token=()=>auth.currentUser.getIdToken();
async function boot(){const[a,u]=await Promise.all([import('../vendor/firebase-app.js'),import('../vendor/firebase-auth.js')]);U=u;
  auth=u.initializeAuth(a.initializeApp({apiKey:cfg.apiKey,projectId:cfg.projectId},'admin'),{persistence:[u.indexedDBLocalPersistence,u.browserLocalPersistence]});if(cfg.authEmulator)u.connectAuthEmulator(auth,cfg.authEmulator,{disableWarnings:true});
  // 저장된 로그인을 확인하다가 멈추면 끝없이 기다리지 않는다
  await Promise.race([auth.authStateReady(),new Promise((_,no)=>setTimeout(()=>no(new Error('slow')),20000))]);return auth.currentUser}
const call=async(url,o)=>{const r=await fetch(url,{...o,signal:AbortSignal.timeout(15000)});if(!r.ok)throw Object.assign(new Error('admin '+r.status),{status:r.status});return r.json()};
async function live(path,q={},o){const u=new URL(cfg.databaseURL);u.pathname=`/${path}.json`;for(const k in q)u.searchParams.set(k,q[k]);u.searchParams.set('auth',await token());return call(u,o)}
const send=(method,path,v)=>live(path,{},{method,...v!==undefined&&{body:JSON.stringify(v)}}),NOW={'.sv':'timestamp'};
const root=`projects/${cfg.projectId}/databases/(default)/documents`,FS=(cfg.firestore||'https://firestore.googleapis.com')+'/v1/'+root;
const PAGES=5;async function users(){const l=[];let next='',i=0;do{const u=new URL(FS+'/users');u.searchParams.set('pageSize','300');for(const f of['nick','farm','best'])u.searchParams.append('mask.fieldPaths',f);if(next)u.searchParams.set('pageToken',next);const r=await call(u,{headers:{authorization:'Bearer '+await token()}});l.push(...r.documents||[]);next=r.nextPageToken}while(next&&++i<PAGES);
  const out=await Promise.all(l.map(async d=>{const f=d.fields||{},uid=d.name.split('/').pop(),farm=f.farm?.stringValue||'';let x=null;try{x=farm&&JSON.parse(farm)}catch{}
    return{uid,nick:clean(f.nick?.stringValue),by:uid=='review'?'심사용':/^k[0-9a-f]{32}$/.test(uid)?'카카오':/^l[0-9a-f]{32}$/.test(uid)?'라인':'구글',made:Date.parse(d.createTime),saved:Date.parse(d.updateTime),coins:+x?.coins||0,items:x?.items?.length||0,best:Object.keys(f.best?.mapValue?.fields||{}).length,broken:!!farm&&!(x&&Array.isArray(x.items)),tester:await tester(uid)}}));
  out.more=!!next;return out.sort((a,b)=>b.made-a.made)}
const boards=()=>Promise.all(games.flatMap(g=>modesOf(g.id).map(async m=>{const r=await call(`${FS}/boards/${board(g.id,m)}:runQuery`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({structuredQuery:{from:[{collectionId:'scores'}],orderBy:[{field:{fieldPath:'score'},direction:'DESCENDING'}],limit:5}})});
  return{id:g.id,title:g.title,mode:modeName(m)||'전체',top:TOP[g.id],list:r.filter(x=>x.document).map(({document:{fields:f}})=>({nick:clean(f.nick?.stringValue),score:+f.score?.integerValue||0}))}})));
// 방은 번호만 먼저 보고 필요한 것만 읽는다. 방 안의 채팅은 읽지 않는다
// 죽은 방: 만든 지 6시간이 지났거나(게임에서도 더는 들어갈 수 없다) 10분이 넘도록 아무도 없는 방. 이 페이지를 열 때 저절로 지운다
const DEAD=6*36e5,EMPTY=6e5,dead=x=>D.at-x.created>DEAD||!x.people&&D.at-x.created>EMPTY,shut=codes=>send('PATCH','rooms',Object.fromEntries(codes.map(c=>[c,null])));let swept=0;
async function rooms(){D.at=Date.now();const l=Object.keys(await live('rooms',{shallow:'true'})||{}).slice(0,200),R=(await Promise.all(l.map(async code=>{const[m,p]=await Promise.all([live(`rooms/${code}/meta`),live(`rooms/${code}/players`)]);const P=Object.values(p||{}).filter(Boolean),host=P.find(x=>x.uid==m?.host);return m?{code,by:clean(m.by||host?.nick||P[0]?.nick),names:P.map(x=>clean(x.nick)),game:games.find(g=>g.id==m.game)?.title||'?',mode:MODES[m.mode]?.n||'?',play:m.state=='play',created:m.created,people:P.length}:{code,by:'',names:[],game:'?',mode:'?',created:0,people:0}}))).sort((a,b)=>b.created-a.created),gone=R.filter(dead);
  if(gone.length)try{await shut(gone.map(x=>x.code));swept+=gone.length;return R.filter(x=>!dead(x))}catch(e){console.warn('sweep',e.message)}return R}
const words=async()=>{const l=Object.entries(await live('words')||{}).map(([id,x])=>({id,w:clean(x.w)})).sort((a,b)=>a.w.localeCompare(b.w,'ko'));learn(l.map(x=>x.w));return l};
const chat=async()=>{const q={orderBy:'"t"',limitToLast:'100'},[l,j,b]=await Promise.all([live(ROOMS.ko,q),live(ROOMS.ja,q),live('chat/ban')]),row=(o,r)=>chatRead(o).map(m=>({...m,x:tidy(m.x),r}));return{list:[...row(l,'ko'),...row(j,'ja')].sort((a,b)=>b.t-a.t),raw:{...l,...j},ban:Object.entries(b||{}).map(([u,x])=>({u,n:clean(x.n),t:x.t}))}};
const errors=async()=>Object.entries(await live('errors',{orderBy:'"t"',limitToLast:'200'})||{}).map(([id,x])=>({id,...x})).sort((a,b)=>b.t-a.t);
const days=async()=>await live('stats',{orderBy:'"$key"',limitToLast:'30'})||{};
// 문의. 마지막 글에서 1년이 지난 것은 개인정보 안내에 적은 대로 여기서 지운다
const YEAR=365*864e5;
async function asks(){const old=await live('tickets',{orderBy:'"up"',endAt:String(Date.now()-YEAR),limitToFirst:'100'})||{};await Promise.all(Object.keys(old).map(id=>send('DELETE','tickets/'+id)));
  return Object.entries(await live('tickets',{orderBy:'"up"',limitToLast:'200'})||{}).map(([id,t])=>({id,...t})).sort((a,b)=>b.up-a.up)}
const notices=async()=>Object.entries(await live('notices')||{}).map(([id,n])=>({id,...n})).sort((a,b)=>b.id-a.id);
const waits=t=>!t.end&&lines(t).at(-1)?.w!='a';
const version=async()=>(await call('files.json?'+Date.now())).v;

const WORK={days,errors,rooms,users,boards,version,asks,notices,chat,words},D={};let tab='home',game=games[0].id,busy=null;
// 하나가 안 되어도 나머지는 보여준다. 못 불러온 것은 null
const load=keys=>busy??=(async()=>{$('#again').disabled=true;const codes=[];await Promise.all(keys.map(async k=>{try{D[k]=await WORK[k]()}catch(e){D[k]=null;codes.push([k,e.status]);console.warn(k,e.message)}}));D.now=Date.now();D.today=dayOf(D.now);return codes})().finally(()=>{busy=null;$('#again').disabled=false});

// ---- 화면
const TABS={home:'한눈에',asks:'문의',errors:'오류와 신고',notices:'공지',chat:'채팅방',words:'비속어 사전',boards:'순위',people:'사람',set:'게임 설정'};
const go=t=>{tab=t;draw();scrollTo(0,0)};
function draw(){const v=$('#view'),x=scrollY;const w=D.asks?.filter(waits).length;$('nav [data-t=asks]').textContent='문의'+(w?' '+w:'');for(const b of $('nav').children)b.dataset.t==tab?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current');/* 자료 하나가 이상해도 화면이 통째로 비지 않게 한다 */let kids;try{kids=VIEW[tab]()}catch(e){console.error('화면',tab,e);kids=[el('p','box','이 화면을 그리지 못했어요. 다른 메뉴는 그대로 볼 수 있어요. 아래 글을 Claude에게 알려 주세요.'),note(`${tab}: ${clean(e.message)}`)]}v.replaceChildren(...kids);scrollTo(0,x);$('#when').textContent=new Date(D.now).toLocaleTimeString('ko-KR',{timeZone:'Asia/Seoul',hour:'numeric',minute:'2-digit'})+' 기준'}
const tile=(t,b,s='')=>el('div','box',el('span','',t),el('b','',b),el('span','',s));
const plays=d=>games.reduce((n,g)=>n+(d?.['p-'+g.id]||0),0);
const errRows=l=>l.map(e=>{const s=clean(e.s),b=el('div','box err',el('b','',`${e.k=='report'?'신고':'오류'} · ${n0(e.n)}번 · ${when(e.t)}`),el('p','',clean(e.m)),note([`화면 ${clean(e.p)||'?'}`,clean(e.b),`버전 ${clean(e.v)||'?'}`+(D.version&&e.v==D.version?'(지금)':''),e.o===false?'인터넷 끊김':''].filter(Boolean).join(' · ')));if(s&&e.k!='report')b.append(el('details','',el('summary','','자세히'),el('pre','',s)));return b});
const VIEW={
  home(){const t=D.days?.[D.today]||{},y=D.days?.[D.today-1]||{},A=watch({...D,asks:D.asks?.filter(waits)},rude),r=[],lost=Object.keys(WORK).filter(k=>D[k]===null),names={days:'방문 수',errors:'오류',rooms:'방',users:'가입자',boards:'순위',version:'버전',asks:'문의',notices:'공지',chat:'채팅방',words:'비속어 사전'};
    r.push(el('h2','','이상 징후'));if(lost.length)r.push(note(`${lost.map(k=>names[k]).join(', ')} 자료를 ${FAIL}. 이 부분은 확인하지 못한 거예요.`));
    if(A.length){const u=el('ul','alerts');for(const a of A){const b=el('button','',el('em','',a.level=='bad'?'확인 필요':'살펴보기'),el('span','',a.text));b.type='button';b.onclick=()=>go(a.tab);u.append(el('li',a.level,b))}r.push(u)}else r.push(el('p','box',lost.length?'확인한 것 중에는 이상한 점이 없어요':'지금은 이상한 점이 없어요'));
    const R=D.rooms,U=D.users;r.push(el('h2','','오늘'),el('div','tiles',tile('방문한 기기',D.days?n0(t.visit):'-',D.days?`처음 온 기기 ${n0(t.new)} · 어제 ${n0(y.visit)}`:FAIL),tile('플레이한 판',D.days?n0(plays(t)):'-',D.days?`함께 한 판 ${n0(t.multi)} · 어제 ${n0(plays(y))}`:FAIL),tile('지금 열린 방',R?n0(R.length):'-',R?`${n0(R.reduce((n,x)=>n+x.people,0))}명이 있어요`:FAIL),tile('가입한 사람',U?n0(U.length)+(U.more?'+':''):'-',U?`카카오 ${n0(U.filter(u=>u.by=='카카오').length)} · 구글 ${n0(U.filter(u=>u.by=='구글').length)}`:FAIL)));
    if(D.days){const L=Array.from({length:14},(_,i)=>D.today-13+i),V=L.map(d=>D.days[d]?.visit||0),top=Math.max(1,...V),c=el('div','days');
      L.forEach((d,i)=>{const x=D.days[d]||{},i2=el('i'),b=el('button','day',el('b','',V[i]?n0(V[i]):''),i2,el('span','',i%2?date(d):'\u00a0'));b.type='button';b.title=`${date(d)} 방문 ${n0(x.visit)}, 플레이 ${n0(plays(x))}`;b.setAttribute('aria-label',b.title);b.onclick=()=>{say.textContent=b.title};i2.style.height=V[i]/top*110+'px';c.append(b)});const say=note('막대를 누르면 그날의 숫자가 나와요');say.setAttribute('role','status');
      r.push(el('h2','','최근 14일 방문한 기기'),el('div','box',c,say,el('details','',el('summary','','표로 보기'),table(['날짜','방문','처음 옴','플레이','함께 한 판'],L.toReversed().map(d=>{const x=D.days[d]||{};return[date(d),n0(x.visit),n0(x.new),n0(plays(x)),n0(x.multi)]}),[1,2,3,4]))));
      const G=games.map(g=>[g.title,Array.from({length:7},(_,i)=>D.days[D.today-i]?.['p-'+g.id]||0).reduce((a,b)=>a+b,0)]).sort((a,b)=>b[1]-a[1]),m=Math.max(1,G[0][1]),q=el('div','box rows');for(const[t,n]of G){const i=el('i');i.style.width=n/m*100+'%';q.append(el('span','',t),el('span','',i),el('b','',n0(n)))}r.push(el('h2','','최근 7일 게임별 플레이'),q)}
    if(R){const why=bad();r.push(el('h2','','지금 열린 방'));if(swept)r.push(note(`죽은 방 ${n0(swept)}개를 치웠어요. 만든 지 6시간이 지났거나 아무도 없는 방이에요.`));
      if(R.length)r.push(table(['방 번호','만든 사람','게임','난이도','상태','인원','만든 때',''],R.map(x=>[x.code,x.by||'모름',x.game,x.mode,x.play?'게임 중':'대기 중',n0(x.people),when(x.created),twice('방 닫기',b=>act(b,why,'rooms',()=>shut([x.code])),x.people?`정말 닫을까요? ${n0(x.people)}명이 나가요`:'정말 닫을까요?')]),[5]),why);else r.push(el('p','box','열린 방이 없어요'))}
    const a=el('a','btn','Firebase 사용량 열기');a.href=`https://console.firebase.google.com/project/${cfg.projectId}/usage`;a.target='_blank';a.rel='noopener';r.push(el('h2','','서버'),note(`사이트 버전 ${D.version||'?'}. 무료 사용량은 Firebase에서 볼 수 있어요.`),a);return r},
  errors(){if(!D.errors)return[el('p','box',FAIL)];const rep=D.errors.filter(e=>e.k=='report'),err=D.errors.filter(e=>e.k!='report');
    return[el('h2','',`신고 ${n0(rep.length)}건`),...rep.length?errRows(rep):[el('p','box','들어온 신고가 없어요')],el('h2','',`오류 ${n0(err.length)}가지`),note('같은 오류는 하나로 모으고 횟수를 세요. 최근 것부터 나와요.'),...err.length?errRows(err):[el('p','box','모인 오류가 없어요')]]},
  asks(){if(!D.asks)return[el('p','box',FAIL)];const l=D.asks,a=l.filter(waits),b=l.filter(t=>!waits(t));return[el('h2','',`답을 기다리는 문의 ${n0(a.length)}건`),...a.length?a.map(ticket):[el('p','box','기다리는 문의가 없어요')],...b.length?[el('h2','',`답한 문의 ${n0(b.length)}건`),...b.map(ticket)]:[],note('마지막 글에서 1년이 지난 문의는 이 페이지를 열 때 저절로 지워져요.')]},
  notices(){if(!D.notices)return[el('p','box',FAIL)];const d=drafts.notice??={t:'',x:''},t=el('input'),x=area(d,1000,'공지 내용'),why=bad(),b=el('button','main','공지 올리기'),f=el('form','box write',t,x,why,b);t.value=d.t;t.maxLength=60;t.placeholder='제목';t.setAttribute('aria-label','공지 제목');t.oninput=()=>{d.t=t.value};x.placeholder='내용';
    f.onsubmit=e=>{e.preventDefault();if(!d.t.trim()||!d.x.trim()){why.textContent='제목과 내용을 모두 적어 주세요';return}act(b,why,'notices',async()=>{await send('PUT','notices/'+Date.now(),{t:d.t.trim(),x:d.x.trim()});delete drafts.notice})};
    return[el('h2','','새 공지'),note('올리면 모든 사람이 고객센터의 공지사항에서 바로 볼 수 있어요.'),f,el('h2','',`올린 공지 ${n0(D.notices.length)}개`),...D.notices.length?D.notices.map(n=>{const why=bad();return el('div','box err',el('b','',clean(n.t)),note(when(+n.id)),el('p','',clean(n.x)),why,twice('지우기',b=>act(b,why,'notices',()=>send('DELETE','notices/'+n.id))))}):[el('p','box','아직 없어요')]]},
  chat(){if(!D.chat)return[el('p','box',FAIL)];const{list,ban,raw}=D.chat,no=new Set(ban.map(x=>x.u));
    return[el('h2','',`채팅방의 최근 글 ${n0(list.length)}개`),note('비속어는 가려서 보여요. 글은 사흘이 지나면 지워져요. "막기"를 누른 사람은 채팅방에 글을 쓸 수 없어요.'),...list.length?list.map(m=>{const why=bad(),x=el('div','box err',el('b','',m.n),note(when(m.t)+(m.r=='ja'?' · 일본어 방':'')+(no.has(m.u)?' · 막은 사람':'')),el('p','',m.x));if(clean(raw[m.id]?.x)!=m.x)x.append(el('details','',el('summary','','원래 글 보기'),el('p','',clean(raw[m.id]?.x))));x.append(why,el('div','pick',twice('글 지우기',b=>act(b,why,'chat',()=>send('DELETE',ROOMS[m.r]+'/'+m.id))),...no.has(m.u)?[]:[twice('이 사람 막기',b=>act(b,why,'chat',()=>send('PUT','chat/ban/'+m.u,{n:m.n,t:Date.now()})),'정말 막을까요?')]));return x}):[el('p','box','아직 글이 없어요')],
      el('h2','',`막은 사람 ${n0(ban.length)}명`),...ban.length?ban.map(x=>{const why=bad(),b=el('button','','풀어 주기');b.type='button';b.onclick=()=>act(b,why,'chat',()=>send('DELETE','chat/ban/'+x.u));return el('div','box err',el('b','',x.n||'이름 없음'),note(when(x.t)+'에 막음'),why,b)}):[el('p','box','없어요')]]},
  words(){if(!D.words)return[el('p','box',FAIL)];const d=drafts.word??={t:'',x:''},t=el('input'),why=bad(),b=el('button','main','사전에 더하기'),f=el('form','box write',t,why,b),base=WORDS.map(x=>Array.isArray(x)?x[0]:x);t.value=d.t;t.maxLength=20;t.placeholder='가릴 말';t.setAttribute('aria-label','가릴 말');t.oninput=()=>{d.t=t.value};
    f.onsubmit=e=>{e.preventDefault();const w=cleanWord(d.t);if([...w].length<2){why.textContent='두 글자 이상 적어 주세요. 한 글자는 멀쩡한 말도 가려요';return}if(base.includes(w)||D.words.some(x=>x.w==w)){why.textContent='이미 사전에 있어요';return}act(b,why,'words',async()=>{await send('PUT','words/'+Date.now().toString(36)+Math.random().toString(36).slice(2,6).padEnd(4,'0'),{w});delete drafts.word})};
    const try1=el('input'),out=el('p','talk');try1.placeholder='여기에 적으면 어떻게 가려지는지 보여요';try1.setAttribute('aria-label','시험해 보기');out.setAttribute('role','status');out.hidden=true;try1.oninput=()=>{out.hidden=!try1.value;out.textContent=tidy(try1.value)};
    const mine=el('div','pick'),oops=bad();for(const x of D.words)mine.append(twice(x.w+' 빼기',b=>act(b,oops,'words',()=>send('DELETE','words/'+x.id)),`"${x.w}" 정말 뺄까요?`));
    return[el('h2','','가릴 말 더하기'),note('닉네임, 방 채팅, 채팅방에서 별표로 가려져요. 다른 사람은 게임을 다시 열 때부터 바뀐 사전을 써요. 멀쩡한 말 속에 들어 있는 말은 넣지 않는 게 좋아요.'),f,el('h2','','시험해 보기'),el('div','box write',try1,out),el('h2','',`내가 더한 말 ${n0(D.words.length)}개`),oops,D.words.length?mine:el('p','box','아직 없어요'),
      el('h2','',`기본으로 들어 있는 말 ${n0(base.length)}개`),el('details','box',el('summary','','펼쳐 보기'),el('p','',base.join(', ')))]},
  boards(){if(!D.boards)return[el('p','box',FAIL)];const c=el('div','cards');for(const b of D.boards.filter(b=>b.id==game)){const l=el('ol');for(const p of b.list)l.append(el('li','',p.nick,el('span','',n0(p.score))));c.append(el('div','box',el('h3','',b.mode),b.list.length?l:note('아직 기록이 없어요')))}
    return[el('h2','','1등부터 5등'),picker(),c,note(`올릴 수 있는 가장 큰 점수는 ${n0(TOP[game])}점이에요. 그 ${LIMITS.score*100}%를 넘으면 이상 징후로 알려요.`)]},
  people(){if(!D.users)return[el('p','box',FAIL)];return[el('h2','',`가입한 사람 ${n0(D.users.length)}${D.users.more?'+':''}명`),note('로그인하지 않은 사람은 서버에 저장되지 않아서 나오지 않아요. 이메일은 가져오지 않아요.'),D.users.length?table(['닉네임','로그인','가입한 날','마지막 저장','한입타운 동전','한입타운 물건','기록'],D.users.map(u=>[(u.nick||'이름 없음')+(u.tester?' (테스트)':''),u.by,when(u.made),when(u.saved),u.broken?'읽을 수 없음':u.tester?'무제한':n0(u.coins),n0(u.items),n0(u.best)]),[4,5,6]):el('p','box','아직 없어요')]},
  set(){const g=games.find(x=>x.id==game),R=Object.values(rules(g.id)),sec=n=>n?`${+n.toFixed(1)}초`:'-',cell=i=>r=>{if(i.made)return i.made;const x=numbers(r,i);return`${sec(x.every)}마다, 처음 ${sec(x.first)}`+(x.last?`, ${sec(x.last)} 동안`:'')+(x.uses?`, ${x.uses}번`:'')};
    return[note('지금 게임에 들어 있는 값이에요. 여기서는 보기만 돼요. 바꾸고 싶은 값은 Claude에게 말해 주세요.'),el('h2','','게임별 난이도와 아이템'),picker(),table([g.title,...R.map(r=>r.n)],[['설명',...R.map(r=>r.d)],['빠르기',...R.map(r=>r.sp+'배')],['점수 한도',...R.map(()=>n0(TOP[g.id]))],...(ITEMS[g.id]||[]).map(i=>[`${i.name} (${KINDS[i.kind]}${i.multi?', 함께 할 때만':''})`,...R.map(cell(i))])]),
      el('h2','','한입타운 작물'),table(['작물','씨앗 값','받는 동전','자라는 시간'],Object.values(CROPS).map(c=>[c.name,n0(c.cost),n0(c.pay),c.min<60?c.min+'분':c.min/60+'시간']),[1,2,3]),
      el('h2','','한입타운 물건 값'),table(['종류','물건과 값'],CATS.map(([k,t])=>[t,Object.values(THINGS).filter(x=>x.c==k).map(x=>`${x.name} ${x.cost}`).join(', ')])),
      el('h2','','땅 넓히기'),table(['크기','값'],LANDS.map(([n,c,d=n])=>[`${n}×${d}칸`,n0(c)]),[1]),
      el('h2','','그 밖의 값'),table(['이름','값'],[['게임마다 하루 첫 판 선물',`동전 ${GIFT}`],['밭 개수 한도',FIELDS],['한입타운 물건 한도',MAX],['함께 하기 버전',TOGETHER],['순위 시즌',board('x','easy').split('-').pop()],['로그인',[cfg.login?.kakao&&'카카오',cfg.login?.google&&'구글',cfg.login?.line?.key&&'라인'].filter(Boolean).join(', ')||'꺼짐']],[1])]}};
// 쓰던 글은 화면을 다시 그려도 남는다
const drafts={},bad=()=>{const p=el('p','bad');p.setAttribute('role','alert');return p};
function area(d,max,label){const x=el('textarea');x.rows=4;x.maxLength=max;x.value=d.x;x.setAttribute('aria-label',label);x.oninput=()=>{d.x=x.value};return x}
async function act(b,why,key,f){b.disabled=true;why.textContent='';try{await f()}catch(e){console.warn(key,e.message);why.textContent='하지 못했어요. 인터넷을 확인하고 다시 해주세요';b.disabled=false;return}await busy;await load([key]);if(auth.currentUser)draw()}
// 지우기는 한 번 더 눌러야 한다
function twice(text,f,sure='정말 지울까요? 되살릴 수 없어요'){const b=el('button','',text);b.type='button';b.onclick=()=>{if(b.dataset.sure)return f(b);b.dataset.sure=1;b.textContent=sure;setTimeout(()=>{if(b.isConnected&&!b.disabled){delete b.dataset.sure;b.textContent=text}},5000)};return b}
const QUICK=[['고쳤어요','알려주셔서 고마워요! 말씀하신 문제를 고쳤어요. 게임을 껐다가 다시 열면 바뀐 게임이 나와요.'],['확인 중이에요','알려주셔서 고마워요! 지금 확인하고 있어요. 고치면 여기에 다시 알려드릴게요.'],['더 알려주세요','불편을 드려 죄송해요. 어떤 게임에서 무엇을 누른 다음 그랬는지 조금만 더 알려주시겠어요?'],['제안 고마워요','좋은 생각을 보내 주셔서 고마워요! 다음에 게임을 고칠 때 꼭 살펴볼게요.']];
function ticket(t){const L=lines(t),d=drafts[t.id]??={x:''},x=area(d,1000,'답변'),why=bad(),b=el('button','main','답변 보내기'),q=el('div','pick'),talk=L.map(m=>el('div','talk '+(m.w=='a'?'op':''),el('small','',`${m.w=='a'?'나':clean(t.nick)||'이름 없음'} · ${when(m.t)}`),el('p','',clean(m.x))));b.type='button';x.placeholder='답변을 적어 주세요';
  for(const[n,s]of QUICK){const c=el('button','',n);c.type='button';c.onclick=()=>{x.value=d.x=s;x.focus()};q.append(c)}
  b.onclick=()=>{const v=d.x.trim();if(!v){why.textContent='답변을 적어 주세요';x.focus();return}act(b,why,'asks',async()=>{await send('PATCH','tickets/'+t.id,{['log/'+next(t)]:{w:'a',x:v,t:NOW},up:NOW,end:false});delete drafts[t.id];
    // 앱에서 알림을 켠 사람에게 답변이 왔다고 알린다. 답변은 이미 갔으니 되지 않아도 넘어간다
    if(cfg.push)fetch(cfg.push,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({kind:'help',id:t.id})}).catch(e=>console.warn('push',e.message))})};
  const say=el('div','write',q,x,why,b),head=el('b','',`${t.end?'끝남':waits(t)?'답변 필요':'답변함'} · ${ASKS[t.k]||'문의'} · ${when(t.up)}`),info=note([clean(t.v),clean(t.b)].filter(Boolean).join(' · ')||'휴대폰 정보 없음'),del=twice('이 문의 지우기',c=>act(c,why,'asks',()=>send('DELETE','tickets/'+t.id)));
  if(waits(t))return el('div','box err',head,info,...talk,...L.length<30?[say]:[note('글이 30개를 넘어 더 답할 수 없어요'),why],del);
  const more=el('details','',el('summary','',clean(L[0]?.x).slice(0,60)||'자세히'),info,...talk,...L.length<30?[say]:[why],del);return el('div','box err',head,more)}
function picker(){const p=el('div','pick');p.setAttribute('role','group');p.setAttribute('aria-label','게임 고르기');for(const g of games){const b=el('button','',g.title);b.type='button';b.setAttribute('aria-pressed',g.id==game);b.onclick=()=>{game=g.id;draw()};p.append(b)}return p}

for(const t in TABS){const b=el('button','',TABS[t]);b.type='button';b.dataset.t=t;b.onclick=()=>go(t);$('nav').append(b)}
function door(...kids){$('#door').hidden=false;$('#body').hidden=$('#again').hidden=$('#out').hidden=true;$('#door').replaceChildren(...kids)}
// 아이디만 적으면 뒤에 사이트 주소를 붙여 메일 모양으로 만든다. 비밀번호는 이 화면에서 Firebase로 바로 가고 저장하지 않는다
const mail=s=>s.includes('@')?s:s+'@'+cfg.projectId+'.web.app';
const WHY=[[/invalid-credential|wrong-password|user-not-found|invalid-email|missing-password/,'아이디나 비밀번호가 맞지 않아요'],[/too-many-requests/,'여러 번 틀려서 잠깐 막혔어요. 조금 뒤에 다시 해주세요'],[/network/,'인터넷 연결을 확인해 주세요'],[/operation-not-allowed|configuration-not-found/,'아직 비밀번호 로그인이 켜져 있지 않아요'],[/user-disabled/,'쓸 수 없게 된 계정이에요']];
function ask(text=''){const f=el('form'),input=(id,name,type,auto)=>{const l=el('label','',name),i=el('input');l.htmlFor=i.id=id;i.type=type;i.autocomplete=auto;i.required=true;i.autocapitalize='none';i.spellcheck=false;f.append(l,i);return i},id=input('aid','관리자 아이디','text','username'),pw=input('apw','비밀번호','password','current-password'),why=el('p','bad',text),b=el('button','main','로그인');why.setAttribute('role','alert');f.append(why,b);
  f.onsubmit=async e=>{e.preventDefault();b.disabled=true;why.textContent='';try{await U.signInWithEmailAndPassword(auth,mail(id.value.trim()),pw.value);pw.value='';await enter()}catch(e){console.warn(e.code||e.message);pw.value='';why.textContent=WHY.find(([r])=>r.test(e.code))?.[1]||'로그인하지 못했어요. 잠시 뒤 다시 해주세요'}finally{b.disabled=false}};
  door(f)}
const leave=async(text='')=>{clearInterval(beat);await U.signOut(auth);for(const k in D)delete D[k];for(const k in drafts)delete drafts[k];$('#view').replaceChildren();tab='home';ask(text)};
let beat=0;async function enter(){door(el('p','','불러오는 중이에요'));
  // 관리자로 적히지 않은 계정은 여기서 막힌다
  const bad=await load(['days']);if([401,403].includes(bad[0]?.[1]))return leave('관리자로 등록되지 않은 계정이에요');
  await load(['errors','rooms','users','boards','version','asks','notices','chat','words']);$('#door').hidden=true;$('#body').hidden=$('#again').hidden=$('#out').hidden=false;draw();
  // 켜 두면 1분마다 방문, 오류, 방만 새로 본다. 글을 펼쳐 읽는 중에는 그대로 둔다
  clearInterval(beat);beat=setInterval(async()=>{const still=()=>$('details[open]')||$('[data-sure]')||document.activeElement?.closest?.('.write')||Object.values(drafts).some(d=>d.x||d.t);if(document.hidden||busy||still())return;await load(['days','errors','rooms','asks','chat']);if(auth.currentUser&&!still())draw()},60000)}
$('#again').onclick=async()=>{await load(Object.keys(WORK));if(auth.currentUser)draw()};$('#out').onclick=()=>leave();
async function start(){if(!cfg?.databaseURL)return door(el('p','','서버 설정이 없어서 열 수 없어요'));
  try{if(!await boot())return ask()}catch(e){console.warn(e);return door(el('p','','연결하지 못했어요. 인터넷을 확인하고 새로고침해 주세요'))}await enter()}
start();

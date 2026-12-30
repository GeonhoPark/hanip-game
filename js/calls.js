// 방 초대: Realtime Database의 calls/<받는 사람>/<보낸 사람> {t: 시각, r: 방 번호}. 받은 사람만 볼 수 있고, 친구가 아닌 사람이 보낸 것은 보이지 않고 지운다.
// 이름과 캐릭터는 보낸 글이 아니라 내 친구 목록에서 찾는다. 화면을 보고 있을 때만 몇 초마다 확인한다(무료 서버는 한꺼번에 100대까지만 붙어 있을 수 있어서 계속 붙어 있지 않는다)
import {tr} from './lang.js';
export const LIFE=120000,EVERY=5000;
// 지금 보여줄 초대와 지울 초대. pals는 내 친구, here는 지금 있는 방
export function sort(box,pals,now,here=''){const ok=[],bad=[];for(const[id,c]of Object.entries(box||{})){const p=pals.find(x=>x.id==id);p&&/^\d{4}$/.test(c?.r||'')&&c.r!=here&&now-c.t<LIFE?ok.push({id,p,r:c.r,t:c.t}):bad.push(id)}return{ok:ok.sort((a,b)=>b.t-a.t),bad}}
const h=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e},btn=(cls,text,f)=>{const b=h('button',cls,text);b.type='button';b.onclick=f;return b};
export function createCalls({url,account,face,names,here,busy,join,ring}){
  let pals=[],who='',rest=0,run=false,shown=null,el=null;const me=()=>account.user?.uid||'';
  async function ask(p,method='GET',body){const t=await account.token();if(t.uid!=me())throw new Error('calls user');const u=new URL(url);u.pathname=`/${p}.json`;u.searchParams.set('auth',t.token);if(method!='GET')u.searchParams.set('print','silent');
    const r=await fetch(u,{method,body:body&&JSON.stringify(body),signal:AbortSignal.timeout?.(12000)});if(!r.ok)throw Object.assign(new Error('calls '+r.status),{status:r.status});return method=='GET'?r.json():null}
  const wipe=l=>l.length?ask('calls/'+me(),'PATCH',Object.fromEntries(l.map(k=>[k,null]))).catch(e=>console.warn('calls',e.message)):0;
  const hide=()=>{el?.remove();el=null;shown=null};
  const fresh=()=>{if(who!=me()){who=me();pals=[];hide()}};
  async function tick(){fresh();const now=account.now();if(shown&&(!who||busy()||now-shown.t>LIFE||shown.r==here()))hide();
    if(run||!who||document.hidden||!pals.length||busy()||Date.now()<rest)return;run=true;const id=who;
    try{const box=await ask('calls/'+id);if(id!=me()||busy())return;const{ok,bad}=sort(box,pals,account.now(),here());wipe(bad);const c=ok[0];if(!c){if(shown)hide();return}if(shown?.id==c.id&&shown.t==c.t)return;
      // 방이 이미 닫혔으면 보여주지 않는다
      const m=await ask(`rooms/${c.r}/meta`);if(id!=me()||busy())return;if(!m){wipe([c.id]);return}show(c,names[m.game]||'')}
    catch(e){rest=Date.now()+30000;console.warn('calls',e.message)}finally{run=false}}
  function show(c,game){hide();shown=c;el=h('div');el.id='call';el.setAttribute('role','alertdialog');el.setAttribute('aria-label',tr`${c.p.nick} 님의 초대`);const t=h('span');t.append(h('b','',tr`${c.p.nick} 님의 초대`),h('small','',game?tr`${game} 같이 해요`:tr('같이 놀아요')));t.setAttribute('role','status');
    const no=btn('mini2',tr('나중에'),()=>{wipe([c.id]);hide()}),yes=btn('mini2 cyes',tr('참가'),()=>{wipe([c.id]);hide();join(c.r)});el.append(face(c.p),t,no,yes);document.body.append(el)}
  if(typeof document!='undefined'){setInterval(tick,EVERY);document.addEventListener('visibilitychange',()=>document.hidden||tick())}
  return{know(l){fresh();pals=l},
    // 친구 한 명을 부른다. 같은 친구는 8초에 한 번만 된다(보안 규칙)
    send:(id,r)=>ask(`calls/${id}/${me()}`,'PUT',{t:{'.sv':'timestamp'},r}).then(()=>{ring?.('call',id)}),
    async purge(l){hide();await ask('','PATCH',{['calls/'+me()]:null,...Object.fromEntries(l.map(f=>[`calls/${f}/${me()}`,null]))})}}}

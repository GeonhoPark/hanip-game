// 닉네임과 순위표. 순위는 게임별, 난이도별이고 한 사람은 최고 점수 하나로 겨룬다.
import {tr} from './lang.js';
import {firebase} from './config.js';
import {board,bestKey,allBoards,TOP} from './rules.js';
import {tidy} from './words.js';
import {cut} from './names.js';
const json=(s,d)=>{try{return JSON.parse(s)??d}catch{return d}};
// 남의 닉네임도 이것을 거친다. 예전 닉네임(한글 10글자)과 방에서 붙인 숫자까지 들어가게 20칸까지 보여준다
export const cleanNick=s=>tidy(cut(String(s??'').normalize('NFC').replace(/[\p{C}\p{Zl}\p{Zp}]/gu,'').replace(/\s+/g,' ').trim(),20).trim());
export const nickOf=store=>cleanNick(store.get('nick'));
// 로그인하지 않은 사람의 이름. Guest와 다섯 자리 수로 저절로 정하고, 같은 휴대폰에서는 그대로 쓴다. 서버에는 맡아 두지 않는다
export function guestName(store){let g=store.get('guest')||'';if(!/^Guest\d{5}$/.test(g)){g='Guest'+(10000+crypto.getRandomValues(new Uint32Array(1))[0]%90000);store.set('guest',g)}return g}
const nameOf=store=>nickOf(store)||store.get('guest')||tr('손님');

// 전체 순위는 한 번에 이만큼씩 가져온다
const PAGE=50;
function local(store){
  const key=b=>'rank-'+b,read=b=>{const r=json(store.get(key(b)),[]);return Array.isArray(r)?r.filter(x=>x&&typeof x.nick=='string'&&Number.isFinite(x.score)):[]};
  return{online:false,
    // 이름이 바뀌었을 때 이 휴대폰의 순위에서도 같은 사람으로 남긴다
    rename(b,from,to){const r=read(b),a=r.find(x=>x.nick==from),c=r.find(x=>x.nick==to);if(!a||from==to)return;if(c){c.score=Math.max(c.score,a.score);r.splice(r.indexOf(a),1)}else a.nick=to;r.sort((a,c)=>c.score-a.score);store.set(key(b),JSON.stringify(r))},
    async list(b,nick){const r=read(b);let i=0;return{total:r.length,get done(){return i>0&&i>=r.length},async next(){return r.slice(i,i+=PAGE).map(x=>({...x,me:x.nick==nick}))}}},
    async submit(b,nick,score){
    const r=read(b),me=r.find(x=>x.nick==nick);if(me)me.score=Math.max(me.score,score);else r.push({nick,score});
    r.sort((a,c)=>c.score-a.score);const mine=r.find(x=>x.nick==nick),keep=r.slice(0,200);if(!keep.includes(mine))keep.push(mine);store.set(key(b),JSON.stringify(keep));
    return{rank:1+r.filter(x=>x.score>mine.score).length,total:r.length,best:mine.score,top:r.slice(0,3).map(x=>({...x,me:x==mine}))}}};
}

export function online(store,{apiKey,projectId,firestore='https://firestore.googleapis.com'},account){
  const root=`${firestore}/v1/projects/${projectId}/databases/(default)/documents`;let session=null;
  const call=async(url,opt={})=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),10000);try{const r=await fetch(url,{...opt,signal:c.signal});if(r.status==404&&!opt.method)return null;if(!r.ok)throw Object.assign(new Error('rank '+r.status),{status:r.status});return await r.json()}finally{clearTimeout(t)}};
  const post=(url,body,h)=>call(url,{method:'POST',headers:{'content-type':'application/json',...h},body:JSON.stringify(body)});
  // 로그인이 켜져 있으면 로그인한 계정으로, 꺼져 있으면 기기마다 만든 익명 계정으로 자기 점수만 고친다
  async function auth(){if(account?.enabled)return session=await account.token();return guest()}
  async function guest(make=true){
    if(session?.until>Date.now())return session;
    const old=store.get('rank-token');let s=null;
    if(old)try{const r=await call('https://securetoken.googleapis.com/v1/token?key='+apiKey,{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'refresh_token',refresh_token:old})});s={uid:r.user_id,token:r.id_token,refresh:r.refresh_token}}catch(e){if(e.status!=400)throw e}
    if(!s&&!make)return null;
    if(!s){const r=await post('https://identitytoolkit.googleapis.com/v1/accounts:signUp?key='+apiKey,{returnSecureToken:true});s={uid:r.localId,token:r.idToken,refresh:r.refreshToken}}
    store.set('rank-token',s.refresh);return session={...s,until:Date.now()+50*60e3};
  }
  const parse=d=>({nick:cleanNick(d.fields?.nick?.stringValue)||tr('이름 없음'),score:+(d.fields?.score?.integerValue??0),id:d.name.split('/').pop()});
  // 전체 순위. 보기만 할 때는 로그인하지 않는다. 마지막으로 본 사람 다음부터 이어서 가져온다
  async function list(b){
    const parent=`${root}/boards/${b}`,from=[{collectionId:'scores'}],desc=p=>({field:{fieldPath:p},direction:'DESCENDING'});let last=null,done=false;
    const n=await post(parent+':runAggregationQuery',{structuredAggregationQuery:{structuredQuery:{from},aggregations:[{alias:'n',count:{}}]}});
    return{total:+n[0].result.aggregateFields.n.integerValue,get done(){return done},async next(){
      const r=(await post(parent+':runQuery',{structuredQuery:{from,orderBy:[desc('score'),desc('__name__')],limit:PAGE,...last&&{startAt:{values:[last.fields.score,{referenceValue:last.name}],before:false}}}})).filter(x=>x.document);
      done=r.length<PAGE;last=r.at(-1)?.document??last;return r.map(x=>{const p=parse(x.document);return{id:p.id,nick:p.nick,score:p.score,me:p.id==(account?.enabled?account.user?.uid:session?.uid)}})}}}
  // 한도를 넘는 점수는 서버가 받지 않으므로 한도로 맞춰 올린다
  // 내 점수가 더 높거나 닉네임이 바뀌었을 때만 고친다
  async function raise(b,nick,score){score=Math.min(score,TOP[b.split('-')[0]]??score);const s=await auth(),h={authorization:'Bearer '+s.token},doc=`${root}/boards/${b}/scores/${s.uid}`;
    const had=await call(doc,{headers:h}),old=had&&parse(had),best=Math.max(score,old?.score??0);
    if(!old||old.nick!=nick||best>old.score)await call(doc,{method:'PATCH',headers:{'content-type':'application/json',...h},body:JSON.stringify({fields:{nick:{stringValue:nick},score:{integerValue:String(best)}}})});return{s,h,best}}
  // 로그인하기 전에 이 기기의 익명 계정으로 올린 순위를 지운다. 같은 사람이 순위에 두 번 나오지 않게 한다
  async function forget(ids){const s=await guest(false);if(s)await post(root+':commit',{writes:allBoards(ids).map(b=>({delete:`${root.split('/v1/')[1]}/boards/${b}/scores/${s.uid}`}))},{authorization:'Bearer '+s.token});store.set('rank-token','');session=null}
  return{online:true,list,raise,forget,async submit(b,nick,score){
    const{s,h,best}=await raise(b,nick,score),parent=`${root}/boards/${b}`;
    const from=[{collectionId:'scores'}],n={alias:'n',count:{}},cnt=async where=>{const r=await post(parent+':runAggregationQuery',{structuredAggregationQuery:{structuredQuery:{from,...where&&{where}},aggregations:[n]}},h);return+r[0].result.aggregateFields.n.integerValue};
    const[top,above,total]=await Promise.all([post(parent+':runQuery',{structuredQuery:{from,orderBy:[{field:{fieldPath:'score'},direction:'DESCENDING'}],limit:3}},h),cnt({fieldFilter:{field:{fieldPath:'score'},op:'GREATER_THAN',value:{integerValue:String(best)}}}),cnt()]);
    return{rank:above+1,total,best,top:top.filter(x=>x.document).map(x=>{const p=parse(x.document);return{nick:p.nick,score:p.score,me:p.id==s.uid}})}}};
}

export function createRank(store,cfg=firebase,account=null){
  const mine=local(store),net=cfg?online(store,cfg,account):null,guest=()=>!!account?.enabled&&!account.user;let run=0;
  return{saveLocal:mine.submit,renameLocal(ids,from,to){for(const b of allBoards(ids))mine.rename(b,from,to)},open:null,login:null,
    // 막 로그인했을 때: 이 기기의 최고 기록을 내 계정의 순위로 옮긴다
    async carry(ids,bests){if(!net||guest())return;const nick=nickOf(store);if(!nick)return;for(const[id,m,s]of bests)await net.raise(board(id,m),nick,s);if(store.get('rank-token'))await net.forget(ids)},
    // 전체 순위 보기: 이 기기의 최고 기록이 있으면 먼저 올려서 내 순위도 함께 보여준다
    async browse(game,mode){
      const b=board(game,mode),nick=nameOf(store),best=+store.get(bestKey(game,mode))||0;let me=best?await mine.submit(b,nick,best):null;
      if(net)try{let on=null,sent=!best||guest();if(best&&!guest())try{on=await net.submit(b,nick,best);sent=true}catch(e){console.warn('online rank unavailable',e)}
        const l=await net.list(b);if(sent||l.total)return Object.create(l,{mine:{value:on},live:{value:true},guest:{value:guest()}})}catch(e){console.warn('online rank unavailable',e)}
      return Object.create(await mine.list(b,nick),{mine:{value:me},live:{value:false}})},
    // 결과 화면 없이 끝낸 판의 최고 기록을 순위에 올린다
    async bank(game,mode,score){try{const b=board(game,mode),nick=nameOf(store),r=await mine.submit(b,nick,score);if(net&&!guest())await net.raise(b,nick,r.best)}catch(e){console.warn('online rank unavailable',e)}},
    // 결과 카드의 순위 칸을 채운다. 닉네임은 다른 사람이 쓴 글자라서 textContent로만 넣는다
    async show(el,game,mode,score){
      const my=++run,put=(tag,cls,text)=>{const e=document.createElement(tag);e.className=cls;e.textContent=text;return e};
      el.replaceChildren(put('p','rk',tr('순위 확인 중')));
      try{
        const b=board(game,mode),nick=nameOf(store);let r=await mine.submit(b,nick,Math.floor(score)),live=false;
        // 기기의 최고 점수를 보내므로, 연결이 끊겼을 때 낸 기록도 다음 판에 함께 올라간다
        if(net&&!guest())try{r=await net.submit(b,nick,r.best);live=true}catch(e){console.warn('online rank unavailable',e)}
        if(my!=run)return;
        const head=put('p','rk',tr`내 순위 ${r.rank.toLocaleString()}위`);head.append(put('small','',tr`${r.total.toLocaleString()}명 중${live?'':tr(', 이 휴대폰 기준')}`));
        const ol=document.createElement('ol');let place=0,prev=null;r.top.forEach((x,i)=>{if(x.score!==prev){place=i+1;prev=x.score}const li=document.createElement('li');if(x.me)li.className='me';li.append(put('b','p'+place,place),put('span','',x.nick),put('i','',x.score.toLocaleString()));ol.append(li)});
        if(this.open){const a=put('button','rkall',tr('전체 보기'));a.type='button';a.onclick=()=>this.open(game,mode);head.append(a)}
        el.replaceChildren(head,ol);
        if(guest()&&this.login){const a=put('button','rkin',tr('로그인하고 순위 올리기'));a.type='button';a.onclick=()=>this.login();ol.before(a)}
      }catch(e){console.warn(e);if(my==run)el.replaceChildren(put('p','rk',tr('순위를 불러오지 못했어요')))}
    }};
}

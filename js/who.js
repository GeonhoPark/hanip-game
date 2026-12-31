// 프로필 창. 순위의 닉네임이나 채팅방의 얼굴, 이름을 누르면 그 사람의 대표 캐릭터를 입은 스킨 그대로 보여주고, 여기서 바로 친구 신청을 한다.
// 닉네임은 다른 사람이 쓴 글이므로 textContent로만 넣는다
import {tr} from './lang.js';
import {CHARS,skin,artOf} from './skins.js';
const h=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e},btn=(cls,text,f)=>{const b=h('button',cls,text);b.type='button';b.onclick=f;return b};
// friends와 login은 앱이 나중에 만들어서 함수로 받는다. friends()가 없으면(로그인을 쓰지 않는 곳) 친구 단추도 없다
export function createWho({account,faces,friends,login,changed}){let leave=null;
  // face는 고른 대표 캐릭터가 없을 때 보일 모습, back은 닫은 뒤 손이 돌아갈 곳
  return function open({id,nick,spot='',face='',back}){leave?.();const from=document.activeElement,off=new AbortController(),w=h('div','rkwho'),k=h('div','rkcard'),stage=h('div','rkstage'),pic=h('img'),cv=h('canvas'),name=h('p','rkskin',tr('불러오는 중')),acts=h('div','rkacts'),net=friends(),pal=net&&id!=account.user?.uid;
    w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');w.setAttribute('aria-label',tr`${nick} 님의 프로필`);name.setAttribute('role','status');pic.alt='';pic.hidden=true;stage.append(pic);k.append(stage,h('h3','',nick),name);if(spot)k.append(h('p','rkspot',spot));
    const close=leave=()=>{leave=null;off.abort();w.remove();(from?.isConnected&&from!=document.body?from:back?.())?.focus({preventScroll:true})},q=btn(pal?'rclose x':'go',pal?null:tr('좋아요'),close);
    /* 친구로 더할 수 있는 사람이면 닫기는 오른쪽 위의 ✕ */if(pal){q.append(h('span','sr',tr('닫기')));k.prepend(q);add()}else acts.append(q);k.append(acts);w.append(k);w.onclick=e=>e.target==w&&close();
    // 뒤에 있는 순위 창이나 게임이 키를 받지 않게 막는다
    w.onkeydown=e=>{e.stopPropagation();if(e.key=='Escape')return close();if(e.key=='Tab'){const f=[...w.querySelectorAll('button:not(:disabled)')],a=document.activeElement;if(e.shiftKey?a==f[0]:a==f.at(-1)){e.preventDefault();f.at(e.shiftKey?-1:0).focus()}}};
    addEventListener('hashchange',close,{signal:off.signal});document.body.append(w);q.focus({preventScroll:true});look();return close;

    // 친구 추가: 이미 친구인지, 신청이 오갔는지 먼저 본다. 확인하지 못했으면 누를 때 다시 본다
    function add(){const say=h('p','rksay'),b=btn('go rkadd');say.setAttribute('role','status');acts.append(say,b);
      if(!account.user){b.textContent=tr('로그인하고 친구 추가');b.onclick=()=>{close();login().open(tr('로그인하면 친구를 추가하고 서로의 한입타운에 놀러 갈 수 있어요.'))};return}
      const set=st=>{b.disabled=st=='wait'||st=='friend'||st=='sent';b.textContent={wait:tr('확인하는 중'),friend:tr('이미 친구예요'),sent:tr('대답을 기다리는 중'),asked:tr('친구 신청 수락하기')}[st]||tr('친구 추가하기')};set('wait');
      const see=()=>net.how(id).then(set);see().catch(e=>{console.warn('who',e.message);set('')});
      b.onclick=async()=>{const t=b.textContent;b.disabled=true;say.textContent='';try{say.textContent=await net.request(id,nick);changed?.();await see().catch(()=>set('sent'));if(w.isConnected)q.focus({preventScroll:true})}catch(e){console.warn('who',e.message);say.textContent=e.say||tr('연결하지 못했어요. 인터넷을 확인하고 다시 해주세요.');b.textContent=t;b.disabled=false}}}
    async function look(){let f;try{f=await faces.of(id)}catch(e){console.warn(e);if(w.isConnected)name.textContent=tr('대표 캐릭터를 불러오지 못했어요');return}if(!w.isConnected)return;if(f=='tofu'&&face)f=face;
      /* 쉬는 게임의 얼굴(계란, 떡)은 이름이 없다 */name.textContent=CHARS[f]??skin(f)?.name??'';pic.src=artOf(f);pic.hidden=false;try{const m=await import('./chars.js');if(!w.isConnected)return;stage.append(cv);const a=m.actor(cv,f,'happy');pic.remove();a.hop();cv.onclick=()=>a.poke()}catch(e){console.warn('rank face',e);cv.remove()}}}}

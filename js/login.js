// 로그인 창, 내 정보 창. 하는 일은 account.js에 있고 여기는 화면만 있다.
import {tr,ja} from './lang.js';
import {native} from './native.js';
import {openPaper} from './paper.js';
export const PRIVACY=ja?'privacy_ja.html':'privacy.html',TERMS=ja?'terms_ja.html':'terms.html';
const h=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e},btn=(cls,text,f)=>{const b=h('button',cls,text);b.type='button';b.onclick=f;return b};
const TALK='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#000" d="M12 3.500C6.800 3.500 2.600 6.800 2.600 10.900c0 2.600 1.700 4.900 4.300 6.200l-1 3.700c-.1.300.3.600.6.400l4.300-2.900 1.200.1c5.200 0 9.400-3.300 9.400-7.500S17.200 3.500 12 3.500z"/></svg>';
const G='<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.500c3.540 0 6.710 1.220 9.210 3.600l6.850-6.850C35.900 2.380 30.470 0 24 0 14.620 0 6.510 5.380 2.560 13.220l7.980 6.190C12.430 13.720 17.740 9.500 24 9.500z"/><path fill="#4285F4" d="M46.980 24.550c0-1.570-.15-3.090-.38-4.550H24v9.020h12.940c-.58 2.960-2.260 5.480-4.780 7.180l7.730 6c4.510-4.180 7.090-10.360 7.090-17.650z"/><path fill="#FBBC05" d="M10.530 28.590c-.48-1.450-.76-2.990-.76-4.590s.27-3.140.76-4.590l-7.980-6.190C.92 16.460 0 20.120 0 24c0 3.880.92 7.540 2.560 10.780l7.970-6.190z"/><path fill="#34A853" d="M24 48c6.480 0 11.930-2.130 15.890-5.810l-7.730-6c-2.150 1.450-4.920 2.300-8.160 2.300-6.260 0-11.570-4.220-13.470-9.910l-7.980 6.190C6.510 42.620 14.620 48 24 48z"/></svg>';
// 구글은 앱 안의 브라우저(카카오톡, 네이버, 인스타그램 등)에서 로그인을 막는다
export const inApp=(ua=navigator.userAgent)=>/KAKAOTALK/i.test(ua)?'kakaotalk':/NAVER\(|Instagram|FBAN|FBAV|Line\/|DaumApps|; ?wv\)/i.test(ua)?'app':'';

export function createLogin({account,nick,face=()=>'art/f_tofu.webp',rename,settings,swapped}){
  const NAME={kakao:tr('카카오'),google:tr('구글'),line:tr('라인'),review:tr('심사용 아이디')},WITH={kakao:tr('카카오로'),google:tr('구글로'),line:tr('라인으로'),review:tr('심사용 아이디로')};
  // 로그인 단추 묶음. 창에도, 한입타운 화면에도 쓴다
  function buttons(done){const box=h('div','lbtns'),err=h('p','lerr'),app=native?'':inApp(),last=account.lastBy;err.setAttribute('role','alert');
    const wrap=(b,by)=>{if(last==by)box.append(h('p','llast',tr`지난번에 ${WITH[by]} 로그인했어요`));box.append(b)};
    const away=(cls,icon,text,by,go)=>{const b=btn(cls,null,()=>first(()=>{b.disabled=true;go()}));b.innerHTML=icon;b.append(h('span','',text));addEventListener('pageshow',()=>{b.disabled=false});wrap(b,by)};
    const put={kakao(){if(account.kakao)away('kko',TALK,tr('카카오 로그인'),'kakao',()=>account.withKakao())},
      line(){if(account.line)/* 라인의 규칙: 바탕 #06C755, 흰 글, 정해진 말. 그림은 공식 파일만 쓸 수 있어서 받기 전에는 글만 둔다(LOGIN.md) */away('lin','',tr('LINE으로 로그인'),'line',()=>account.withLine())},
      google(){if(account.google){const b=btn('ggl',null,()=>first(async()=>{b.disabled=true;err.textContent='';try{if(await account.withGoogle())done?.()}catch(e){err.textContent=e.say||tr('로그인하지 못했어요. 잠시 뒤 다시 해주세요.')}finally{b.disabled=false}}));b.innerHTML=G;b.append(h('span','',tr('Google로 로그인')));
      if(app){b.disabled=true;wrap(b,'google');const p=h('p','lnote',tr('구글은 크롬이나 사파리에서 로그인할 수 있어요. '));if(app=='kakaotalk')p.append(btn('',tr('다른 브라우저로 열기'),()=>{location.href='kakaotalk://web/openExternal?url='+encodeURIComponent(location.href)}));box.append(p)}
      else{b.disabled=true;account.prepare().then(ok=>{b.disabled=false;if(!ok)err.textContent=tr('로그인 준비를 못 했어요. 인터넷 연결을 확인해 주세요.')});wrap(b,'google')}}}};
    // 나라마다 많이 쓰는 것을 위에 둔다
    for(const k of ja?['line','google','kakao']:['kakao','google','line'])put[k]();
    const p=h('p','lnote',tr('만 14세부터 로그인할 수 있어요.'));p.append(h('br'),paper(tr('이용약관'),TERMS),paper(tr('개인정보 안내'),PRIVACY));box.append(err,p);
    // 이 휴대폰에서 처음 로그인할 때는 나이, 약관, 개인정보 안내를 직접 누르게 한다. 마지막 단추를 누른 그 순간에 로그인 창을 연다(늦으면 브라우저가 막는다)
    function first(go){if(account.agreed)return go();const old=[...box.childNodes],f=h('div','lagree'),all=tick(tr('모두 확인하고 동의해요'),'all'),list=[[tr('만 14세 이상이에요')],[tr('이용약관에 동의해요'),TERMS,tr('이용약관 보기')],[tr('개인정보 안내를 확인했어요'),PRIVACY,tr('개인정보 안내 보기')]].map(([t,u,say])=>{const r=tick(t);r.input.required=true;r.querySelector('span').prepend(h('b','',tr('필수')),' ');if(u){const a=paper(tr('보기'),u);a.setAttribute('aria-label',say);const row=h('div','lag');row.append(r,a);row.input=r.input;return row}return r});
      const ok=btn('go',tr('동의하고 로그인'),()=>{account.agree();back();go()}),no=btn('lback',tr('뒤로'),()=>{back();box.querySelector('button:not(:disabled)')?.focus()}),back=()=>box.replaceChildren(...old),see=()=>{const n=list.filter(r=>r.input.checked).length;all.input.checked=n==3;all.input.indeterminate=n>0&&n<3;ok.disabled=n<3};
      all.input.onchange=()=>{for(const r of list)r.input.checked=all.input.checked;see()};for(const r of list)r.input.onchange=see;see();f.append(h('h3','',tr('처음 로그인하기 전에 확인해 주세요')),all,...list,h('p','lnote',tr('만 14세가 안 됐으면 로그인하지 않고 게임과 한입타운을 할 수 있어요.')),ok,no);box.replaceChildren(f);all.input.focus({preventScroll:true});f.scrollIntoView({block:'nearest'})}
    return box}
  const paper=(t,u)=>{const a=h('a','',t);a.href=u;a.target='_blank';a.rel='noopener';return a};
  const tick=(t,cls='')=>{const l=h('label','ltick '+cls),i=h('input');i.type='checkbox';l.append(i,h('span','',t));l.input=i;return l};
  let shut=null;
  function sheet(label,fill,back){shut?.();const from=document.activeElement,off=new AbortController(),el=h('div'),c=h('div','card');el.id='login';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',label);
    const close=shut=()=>{off.abort();el.remove();shut=null;if(from?.isConnected)from.focus({preventScroll:true})};
    fill(c,close);const no=()=>{close();back?.()},go=c.querySelector(':scope>.go:not(.sec)'),x=btn('rclose',null,no);
    // 할지 말지 묻는 창은 아래에 취소와 하기를 나란히, 나머지는 오른쪽 위에 ✕. 글이 길어 넘겨도 ✕는 보인다
    if(go){const r=h('div','lrow');x.textContent=tr('취소');go.replaceWith(r);r.append(x,go)}else{x.classList.add('x');x.append(h('span','sr',tr('닫기')));c.prepend(x)}el.append(c);/* false를 돌려주면 안의 링크와 로그인 단추가 막힌다 */el.onclick=e=>{if(e.target==el)no()};
    el.onkeydown=e=>{e.stopPropagation();if(e.key=='Escape')return no();if(e.key=='Tab'){const f=[...el.querySelectorAll('button:not(:disabled),a,input')],a=document.activeElement;if(e.shiftKey?a==f[0]:a==f.at(-1)){e.preventDefault();f.at(e.shiftKey?-1:0).focus()}}};
    addEventListener('hashchange',close,{signal:off.signal});document.body.append(el);x.focus({preventScroll:true})}
  const open=why=>sheet(tr('로그인'),(c,close)=>c.append(h('h2','',tr('로그인')),h('p','',why||tr('닉네임, 최고 기록, 한입타운을 안전하게 보관해요.')),buttons(close)));
  const row=(...b)=>{const d=h('div','sub');d.append(...b);return d};
  function profile(){sheet(tr('내 정보'),(c,close)=>{const me=account.user,err=h('p','lerr');err.setAttribute('role','alert');c.append(h('h2','',tr`${nick()} 님`));
      if(!me){c.append(h('p','',tr('로그인하면 내 닉네임을 정하고 순위에 올라요. 친구 한입타운에도 놀러 갈 수 있고, 휴대폰을 바꿔도 기록과 한입타운이 남아요.')),buttons(close),row(btn('',tr('설정'),()=>settings())));const r=h('p','lnote');r.append(btn('',tr('심사용 로그인 (App review)'),review));c.append(r);return}
      // 한 줄에 하나씩: 그림, 이름, 설명. 이름이 길어도(일본어) 줄이 꺾이지 않는다
      const line=(pic,name,text,f)=>{const b=btn('',null,f),i=h('img'),t=h('span');i.src=`art/${pic}.webp`;i.alt='';t.append(h('b','',name),h('small','',text));b.append(i,t);return b},menu=h('div','pmenu'),head=h('div','phead'),who=h('i'),pic=h('img'),names=h('div'),title=c.querySelector('h2'),more=h('p','lnote');
      title.textContent=nick();pic.src=face();pic.alt='';who.append(pic);names.append(title,h('small','',tr`${WITH[me.by]} 로그인했어요`));head.append(who,names);
      menu.append(line('i_star',tr('닉네임 바꾸기'),tr('순위와 친구에게 보이는 이름이에요'),()=>{close();rename()}),line('i_gear',tr('설정'),tr('테마, 화질, 소리, 고객센터'),()=>settings()),...account.spare?[line('i_farm',tr('밀려난 한입타운 보기'),tr('최신 것으로 맞추면서 남겨 둔 것이에요'),swap)]:[],line('i_shield',tr('개인정보 안내'),tr('무엇을 저장하는지 볼 수 있어요'),()=>openPaper(PRIVACY)),line('i_key',tr('로그아웃'),tr('기록은 그대로 저장돼 있어요'),()=>leave()));
      more.append(btn('',tr('탈퇴하기'),()=>bye(me)));c.append(head,menu,err,...(me.by=='kakao'?[h('p','lnote',tr('카카오 설정에서 한입게임 연결을 끊어도 탈퇴돼요. 기록, 한입타운, 친구가 모두 지워지고 복구할 수 없어요.'))]:[]),more)})}
  // 스토어를 심사하는 사람의 로그인. 영어로도 알아볼 수 있게 적는다
  function review(){sheet(tr('심사용 로그인 (App review)'),(c,close)=>{const f=h('form','rform'),err=h('p','lerr'),go=h('button','go',tr('로그인 (Sign in)')),put=(label,type,auto)=>{const l=h('label','',label),i=h('input');i.type=type;i.autocomplete=auto;i.autocapitalize='off';i.spellcheck=false;i.required=true;l.append(i);f.append(l);return i};err.setAttribute('role','alert');
      const id=put(tr('아이디 (ID)'),'text','username'),pw=put(tr('비밀번호 (Password)'),'password','current-password');f.append(err,go);
      f.onsubmit=async e=>{e.preventDefault();go.disabled=true;err.textContent='';try{if(await account.withReview(id.value.trim(),pw.value))close()}catch(e){pw.value='';err.textContent=e.say||tr('로그인하지 못했어요. 잠시 뒤 다시 해주세요.')}finally{go.disabled=false}};
      c.append(h('h2','',tr('심사용 로그인')),h('p','',tr('앱 스토어에서 심사하는 분이 쓰는 곳이에요. 다른 분은 카카오, 구글, 라인으로 로그인해 주세요.')),f)})}
  // 로그아웃은 한 번 더 묻는다. 취소하면 내 정보로 돌아간다
  function leave(){sheet(tr('로그아웃'),(c,close)=>{const err=h('p','lerr'),go=btn('go',tr('로그아웃'),async()=>{go.disabled=true;err.textContent='';try{await account.out();close()}catch(e){go.disabled=false;err.textContent=e.say||tr('로그아웃하지 못했어요. 다시 해주세요.')}});err.setAttribute('role','alert');
      c.append(h('h2','',tr('로그아웃 하시겠습니까?')),h('p','',tr('기록과 한입타운은 저장돼 있어요. 다시 로그인하면 이어서 할 수 있어요.')),err,go)},profile)}
  function bye(me){sheet(tr('탈퇴하기'),(c,close)=>{const err=h('p','lerr');err.setAttribute('role','alert');const go=btn('go',tr('모두 지우고 탈퇴'),async()=>{go.disabled=true;err.textContent='';try{if(await account.leave())close();else if(me.by=='google')go.disabled=false}catch(e){go.disabled=false;err.textContent=e.say||tr('탈퇴하지 못했어요. 다시 해주세요.')}});
      c.append(h('h2','',tr('정말 탈퇴할까요?')),h('p','',me.by=='review'?tr('순위, 최고 기록, 한입타운, 친구가 모두 지워지고 복구할 수 없어요. 심사용 아이디는 다음 심사에 쓰려고 로그인만 남겨 둬요.'):tr`순위, 최고 기록, 한입타운, 친구가 모두 지워지고 복구할 수 없어요. 본인인지 확인하려고 ${NAME[me.by]} 로그인을 한 번 더 해요.`),err,go);if(me.by=='google'){go.disabled=true;account.prepare().then(()=>{go.disabled=false})}},profile)}
  const note=t=>sheet(tr('알림'),c=>c.append(h('h2','',tr('알려드려요')),h('p','',t)));
  // 한 번 더 묻는 창
  const ask=(title,text,label,f)=>sheet(title,(c,close)=>{const err=h('p','lerr'),go=btn('go',label,async()=>{go.disabled=true;err.textContent='';try{await f();close()}catch(e){console.warn(e);go.disabled=false;err.textContent=e.say||tr('연결하지 못했어요. 인터넷을 확인하고 다시 해주세요.')}});err.setAttribute('role','alert');c.append(h('h2','',title),h('p','',text),err,go)});
  // 두 휴대폰에서 한입타운을 따로 고쳤을 때. 지금 것과 밀려난 것을 맞바꿀 수 있다
  const swap=()=>ask(tr('한입타운이 두 가지예요'),tr('다른 휴대폰의 최신 한입타운을 쓰고 있어요. 이 휴대폰에서 가꾸던 한입타운으로 바꿀 수 있고, 지금 한입타운도 남겨 둘게요.'),tr('바꾸기'),async()=>{account.swap();swapped()});
  return{swap,open,profile,buttons,note,ask,sheet,close:()=>shut?.()}}

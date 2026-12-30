// 고객센터 화면: 첫 화면, 자주 묻는 질문, 문의하기, 내 문의함, 공지사항. 자료는 support.js, 질문은 help.js에 있다.
// 다른 사람(운영자)이 쓴 글은 textContent로만 넣는다
import {PRIVACY,TERMS} from './login.js';
import {tr,locale} from './lang.js';
import {HELP,GROUPS,find} from './help.js';
import {KINDS,ASK,TURNS,lines,fresh,appName} from './support.js';
const h=(tag,cls,...kids)=>{const e=document.createElement(tag);if(cls)e.className=cls;e.append(...kids.filter(k=>k!=null));return e},btn=(cls,f,...kids)=>{const b=h('button',cls,...kids);b.type='button';b.onclick=f;return b},pic=(n,cls='')=>{const i=new Image();i.src=`art/${n}.webp`;i.alt='';i.className=cls;return i};
const link=(t,u)=>{const a=h('a','',t);a.href=u;a.target='_blank';a.rel='noopener';return a},when=t=>new Date(t).toLocaleString(locale,{month:'long',day:'numeric',hour:'numeric',minute:'2-digit'}),date=t=>new Date(t).toLocaleDateString(locale,{year:'numeric',month:'long',day:'numeric'});
const HINT={bug:tr('어떤 게임에서 무엇을 하다가 그랬는지 적어 주세요.'),login:tr('무엇이 안 되는지 적어 주세요.'),farm:tr('한입타운에서 무슨 일이 있었는지 적어 주세요.'),user:tr('그 사람의 닉네임과 있었던 일을 적어 주세요.'),idea:tr('있으면 좋겠는 것을 적어 주세요.'),etc:tr('궁금한 것을 적어 주세요.')};
const NET=tr('연결하지 못했어요. 인터넷을 확인하고 다시 해주세요.');
// 보내기 전에 창을 닫아도 쓰던 글은 남는다
const draft={k:'bug',x:'',info:true};
export function createCenter({bell=null,support,login,account,settings,seen}){
  let el=null,from=null,off=null,stack=[],turn=0,cache=null;
  const close=()=>{if(!el)return;off.abort();el.remove();el=null;turn++;if(from?.isConnected)from.focus({preventScroll:true})};
  const back=()=>{stack.pop();stack.length?draw():close()},go=(page,arg)=>{stack.push([page,arg]);draw()};
  function open(page='main'){if(el)close();from=document.activeElement;off=new AbortController();stack=page=='main'?[['main']]:[['main'],[page]];el=h('div');el.id='center';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');
    el.onkeydown=e=>{e.stopPropagation();if(e.key=='Escape')return back();if(e.key=='Tab'){const f=[...el.querySelectorAll('button:not(:disabled),a,input,textarea')].filter(x=>x.offsetParent),a=document.activeElement;if(e.shiftKey?a==f[0]:a==f.at(-1)){e.preventDefault();f.at(e.shiftKey?-1:0).focus()}}};
    addEventListener('hashchange',close,{signal:off.signal});document.body.append(el);draw()}
  function draw(){const my=++turn,[page,arg]=stack.at(-1),body=h('div','cbody'),title=TITLE[page],b=btn('cback',back);b.setAttribute('aria-label',stack.length>1?tr('뒤로'):tr('닫기'));b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    el.setAttribute('aria-label',title);el.replaceChildren(h('header','chead',b,h('h2','',title)),body);el.scrollTop=0;PAGE[page](body,()=>my==turn&&!!el,arg);b.focus({preventScroll:true})}
  const error=(text='')=>{const p=h('p','cerr',text);p.setAttribute('role','alert');return p},wait=()=>{const p=h('p','cwait',tr('불러오는 중이에요'));p.setAttribute('role','status');return p};
  const load=async(body,on,f,show)=>{const w=wait();body.append(w);try{const d=await f();if(!on())return;w.remove();show(d)}catch(e){console.warn('support',e.message);if(!on())return;w.replaceWith(h('div','ccard cmid',error(NET),btn('cgo',()=>draw(),tr('다시 해보기'))))}};
  const mine=async()=>{cache=await support.list();seen(cache.filter(fresh).length);return cache};
  const DO={login:()=>login.open(),settings:()=>{close();settings()},ask:()=>go('ask')},SAY={login:tr('로그인하러 가기'),settings:tr('설정 열기'),ask:tr('문의하기')};
  // 누르면 답이 펼쳐지는 질문
  const item=(q,show)=>{const d=h('details','cq'),a=h('div','cans',q.a);d.open=show;if(q.go&&(q.go!='login'||account.enabled&&!account.user))a.append(btn('cmini',DO[q.go],SAY[q.go]));d.append(h('summary','',q.q),a);return d};
  const state=t=>t.end?[tr('끝남'),'off']:fresh(t)?[tr('답변 왔어요'),'new']:lines(t).at(-1)?.w=='a'?[tr('답변 완료'),'ok']:[tr('확인 중'),'wait'],tag=t=>{const[x,c]=state(t);return h('span','ctag '+c,x)};
  const row=t=>{const first=lines(t)[0]?.x||'',b=btn('crow',()=>go('ticket',t),h('span','',h('small','',`${KINDS[t.k]||tr('문의')} · ${when(t.up)}`),h('b','',first)),tag(t));return b};
  const TITLE={main:tr('고객센터'),faq:tr('자주 묻는 질문'),ask:tr('문의하기'),box:tr('내 문의함'),ticket:tr('문의 내용'),news:tr('공지사항'),sent:tr('문의하기')};
  const PAGE={
    main(c,on){const n=h('span','cnum'),tile=(page,img,t,s,cls='',x=null)=>btn('ctile '+cls,()=>go(page),pic(img),h('b','',t),h('small','',s),x);n.hidden=true;
      c.append(h('div','chi',pic('f_tofu'),h('p','',h('b','',tr('무엇을 도와드릴까요?')),h('small','',tr('먼저 자주 묻는 질문을 찾아보세요')))),
        h('div','cgrid',tile('faq','i_search',tr('자주 묻는 질문'),tr('바로 해결하기')),tile('ask','i_mail',tr('문의하기'),tr('운영자에게 보내기'),'warm'),tile('box','i_stack',tr('내 문의함'),tr('보낸 문의와 답변'),'',n),tile('news','i_star',tr('공지사항'),tr('새 소식과 점검'))),
        h('section','ccard',h('h3','',tr('많이 찾는 질문')),...HELP.filter(q=>q.top).map(q=>btn('cline',()=>go('faq',q.id),h('span','',q.q)))));
      const v=h('small'),f=h('p','cfoot',link(tr('이용약관'),TERMS),link(tr('개인정보 안내'),PRIVACY),link(tr('이메일로 문의'),'privacy.html#contact'),v);c.append(f);
      appName().then(x=>{if(on()&&x)v.textContent=x.startsWith(tr('앱'))?tr`한입 게임 ${x.slice(2)}`:tr`버전 ${x}`});
      support.waiting().then(k=>{seen(k);if(on()&&k){n.textContent=tr`답변 ${k}`;n.hidden=false}}).catch(e=>console.warn('support',e.message))},
    faq(c,on,id){let g=HELP.find(q=>q.id==id)?.c||'acc';const i=h('input'),chips=h('div','cchips'),list=h('section','ccard'),note=h('p','sr');i.type='search';i.placeholder=tr('궁금한 것을 찾아보세요');i.setAttribute('aria-label',tr('질문 찾기'));i.enterKeyHint='search';note.setAttribute('role','status');
      const show=()=>{const s=i.value.trim(),l=s?find(s):HELP.filter(q=>q.c==g);for(const b of chips.children)b.setAttribute('aria-pressed',!s&&b.dataset.g==g);note.textContent=s?tr`질문 ${l.length}개를 찾았어요`:'';list.replaceChildren(...l.length?l.map(q=>item(q,q.id==id||s&&l.length==1)):[h('p','cempty',tr('찾는 질문이 없어요. 아래에서 문의해 주세요.'))])};
      for(const k in GROUPS){const b=btn('cchip',()=>{g=k;id='';i.value='';show()},GROUPS[k]);b.dataset.g=k;chips.append(b)}i.oninput=show;show();
      c.append(h('label','cfind',pic('i_search'),i),chips,note,list,h('section','ccard cmid',h('p','',tr('해결되지 않았나요?')),btn('cgo',()=>go('ask'),tr('문의하기'))))},
    ask(c,on){const chips=h('div','cchips'),x=h('textarea'),n=h('small','ccount'),err=error(),info=h('input');chips.setAttribute('role','group');chips.setAttribute('aria-label',tr('문의 종류'));x.maxLength=ASK;x.value=draft.x;x.rows=6;x.setAttribute('aria-label',tr('문의 내용'));info.type='checkbox';info.checked=draft.info;info.onchange=()=>{draft.info=info.checked};
      const show=()=>{for(const b of chips.children)b.setAttribute('aria-pressed',b.dataset.k==draft.k);x.placeholder=HINT[draft.k];n.textContent=`${x.value.length} / ${ASK}`};
      for(const k in KINDS){const b=btn('cchip',()=>{draft.k=k;show()},KINDS[k]);b.dataset.k=k;chips.append(b)}x.oninput=()=>{draft.x=x.value;err.textContent='';show()};show();
      const send=btn('cgo',async()=>{const t=x.value.trim();if(t.length<5){err.textContent=tr('무슨 일인지 조금만 더 자세히 적어 주세요.');x.focus();return}send.disabled=true;send.textContent=tr('보내는 중');err.textContent='';
        try{await support.send({k:draft.k,x:t,info:draft.info});draft.x='';if(!on())return;stack.pop();go('sent')}catch(e){console.warn('support',e.message);err.replaceChildren(e.say||tr('보내지 못했어요. 인터넷을 확인하고 다시 해주세요. 계속 안 되면 '),...e.say?[]:[link(tr('이메일로 보내 주세요.'),'privacy.html#contact')])}finally{send.disabled=false;send.textContent=tr('보내기')}},tr('보내기'));
      c.append(h('section','ccard',h('h3','',tr('어떤 일인가요?')),chips,h('h3','',tr('무슨 일이 있었는지 알려주세요')),h('div','cbox',x,n),h('label','cinfo',h('span','',h('b','',tr('휴대폰 정보 함께 보내기')),h('small','',tr('버전과 휴대폰 종류만 보내요. 오류를 찾는 데 도움이 돼요.'))),info)),
        h('p','cnote',tr`닉네임을 함께 보내요. 비밀번호, 전화번호, 주소는 적지 마세요. ${account.user?tr('답변은 내 문의함에서 볼 수 있어요.'):tr('답변은 이 휴대폰의 내 문의함에서만 볼 수 있어요.')}`),err,send)},
    sent(c){c.append(h('section','ccard cmid',pic('f_tofu','cface'),h('h3','',tr('잘 받았어요!')),h('p','',tr('읽어 보고 답변할게요. 답변이 오면 설정 단추에 빨간 점이 생겨요.')),btn('cgo',()=>{stack.pop();go('box')},tr('내 문의함 보기'))));
      if(bell?.off()){const p=h('p','cnote',tr('답변이 오면 휴대폰 알림으로 알려드릴까요?')),b=btn('cgo',async()=>{b.disabled=true;if(await bell.on()){p.textContent=tr('답변이 오면 알려드릴게요.');b.remove()}else{p.textContent=bell.why();b.disabled=false}},tr('알림 받기'));c.append(h('section','ccard cmid cbell',p,b))}},
    box(c,on){load(c,on,mine,l=>{const live=l.filter(t=>!t.end),old=l.filter(t=>t.end);if(!l.length){c.append(h('section','ccard cmid',pic('i_mail','cface'),h('p','',tr('아직 보낸 문의가 없어요.')),btn('cgo',()=>go('ask'),tr('문의하기'))));return}
      if(live.length)c.append(h('section','ccard',...live.map(row)));if(old.length)c.append(h('section','ccard',h('h3','',tr('지난 문의')),...old.map(row)));
      c.append(h('p','cnote',tr`${account.user?'':tr('로그인하지 않으면 이 휴대폰에서만 보여요. ')}마지막 글에서 1년이 지난 문의는 지워요.`))})},
    ticket(c,on,t){const L=lines(t),err=error();if(fresh(t))support.read(t).then(()=>{t.seen=L.filter(x=>x.w=='a').length;if(cache)seen(cache.filter(fresh).length)}).catch(e=>console.warn('support',e.message));
      const again=async f=>{err.textContent='';try{await f();const l=await mine();if(!on())return;const n=l.find(x=>x.id==t.id);if(n){stack.at(-1)[1]=n;draw();el.scrollTop=el.scrollHeight}else back()}catch(e){console.warn('support',e.message);if(on())err.textContent=NET}};
      c.append(h('div','ctop',h('b','',KINDS[t.k]||tr('문의')),tag(t)));
      for(const x of L)c.append(...x.w=='a'?[h('div','cwho',pic('f_tofu'),tr('한입 게임 운영자'))]:[],h('div','cbub '+(x.w=='a'?'op':'me'),x.x),h('small','ctime '+(x.w=='a'?'':'me'),when(x.t)));
      const x=h('textarea'),form=h('section','ccard');x.rows=3;x.maxLength=ASK;x.placeholder=tr('더 알려줄 것이 있으면 적어 주세요.');x.setAttribute('aria-label',tr('더 적기'));
      const send=btn('cgo',async()=>{const v=x.value.trim();if(!v){x.focus();return}send.disabled=true;await again(()=>support.more(t,v));send.disabled=false},tr('보내기'));
      if(L.length<TURNS)form.append(h('div','cbox',x),send);else form.append(h('p','',tr('이 문의는 길어져서 더 적을 수 없어요. 새 문의로 보내 주세요.')));
      if(!t.end&&L.at(-1)?.w=='a'){form.hidden=true;const ask=h('section','ccard cmid',h('h3','',tr('해결됐나요?')),h('div','ctwo',btn('cmini yes',e=>{e.currentTarget.disabled=true;again(()=>support.done(t))},tr('네, 해결됐어요')),btn('cmini',()=>{ask.remove();form.hidden=false;x.focus()},tr('더 물어볼래요'))));c.append(ask)}
      c.append(form,err,btn('cdel',()=>login.ask(tr('문의 지우기'),tr('보낸 글과 답변이 모두 지워지고 되살릴 수 없어요.'),tr('지우기'),async()=>{await support.remove(t);cache=cache?.filter(y=>y.id!=t.id);if(el&&on())back()}),tr('이 문의 지우기')))},
    news(c,on){load(c,on,support.news,l=>{if(!l.length)c.append(h('section','ccard cmid',pic('i_star','cface'),h('p','',tr('아직 공지사항이 없어요.'))));else c.append(h('section','ccard',...l.map((n,i)=>{const d=h('details','cq'),s=h('summary','',h('span','',h('small','',date(n.at)),n.t));d.open=!i;d.append(s,h('div','cans',n.x));return d})))})}};
  return{open,close}}

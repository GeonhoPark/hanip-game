// 개인정보 안내와 이용약관을 게임 안의 창으로 연다. 앱에서는 새 창으로 열면 닫을 곳이 없다.
import {tr} from './lang.js';
const DOC=/(?:^|\/)(privacy|terms)(_ja)?\.html(#[\w-]+)?$/;
const h=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
export async function openPaper(url){const from=document.activeElement,el=h('div'),box=h('div','card'),top=h('header'),title=h('h2'),x=h('button','rclose x pclose'),page=h('div','ptext');
  el.id='paper';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');x.type='button';x.append(h('span','sr',tr('닫기')));page.tabIndex=0;top.append(title,x);box.append(top,page);el.append(box);
  const close=()=>{removeEventListener('hashchange',close);el.remove();if(from?.isConnected)from.focus({preventScroll:true})};x.onclick=close;el.onclick=e=>{if(e.target==el)close()};
  el.onkeydown=e=>{e.stopPropagation();if(e.key=='Escape')return close();if(e.key=='Tab'){const f=[x,page,...page.querySelectorAll('a')],a=document.activeElement;if(e.shiftKey?a==f[0]:a==f.at(-1)){e.preventDefault();f.at(e.shiftKey?-1:0).focus()}}};
  addEventListener('hashchange',close);
  // 안의 링크로 다른 문서를 열면 같은 창에서 바뀐다
  const load=async u=>{const[file,at]=u.split('#');title.textContent=/terms/.test(file)?tr('이용약관'):tr('개인정보 안내');el.setAttribute('aria-label',title.textContent);page.replaceChildren(h('p','',tr('불러오는 중이에요…')));
    try{const r=await fetch(file);if(!r.ok)throw new Error(r.status);const m=new DOMParser().parseFromString(await r.text(),'text/html').querySelector('main');m.querySelector('h1')?.remove();page.replaceChildren(...m.childNodes);page.scrollTop=0;if(at)page.querySelector('#'+at)?.scrollIntoView()}
    catch(e){console.warn('paper',e.message);page.replaceChildren(h('p','',tr('불러오지 못했어요. 인터넷을 확인하고 다시 해주세요.')))}};
  el.load=load;document.body.append(el);x.focus({preventScroll:true});load(url)}
// 어느 화면에 있는 링크든 여기서 받는다
document.addEventListener('click',e=>{const a=e.target.closest?.('a[href]'),u=a?.getAttribute('href');if(!u||!DOC.test(u)||e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();const on=document.getElementById('paper');if(on)on.load(u);else openPaper(u)});

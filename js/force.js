// 안드로이드 앱에서만: 플레이스토어에 이 사람이 받을 수 있는 새 버전이 있으면, 업데이트해야 게임을 할 수 있게 화면을 덮는다.
// 켜고 끄는 스위치는 실제 사이트의 app.json에 있다: {"force":"off"} 아무에게도 안 함, "testers" 시험 계정만, "all" 모두. 앱 파일을 새로 올리지 않아도 배포하면 바뀐다.
// 인터넷이 없거나 스위치, 플레이스토어를 확인하지 못하면 막지 않는다. 플레이스토어에서 받지 않은 앱도 확인이 안 되므로 막지 않는다
import {tr} from './lang.js';
import {native,call} from './native.js';
// 앱은 mini-bddfc.web.app을 자기 안의 파일로 열어서, 같은 사이트의 다른 주소로 물어본다
const SWITCH='https://mini-bddfc.firebaseapp.com/app.json',AGAIN=30*60e3,READY=2,GOING=3,OK=0,CANCELED=1;
const info=()=>call('AppUpdate','getAppUpdateInfo'),due=i=>i?.updateAvailability==READY||i?.updateAvailability==GOING;
async function wanted(mine){const c=new AbortController(),t=setTimeout(()=>c.abort(),6000);try{const r=await fetch(SWITCH,{cache:'no-store',signal:c.signal}),{force}=await r.json();return force=='all'||force=='testers'&&await mine()}catch{return false}finally{clearTimeout(t)}}
// busy: 게임이나 방, 한입타운에 있으면 나올 때까지 기다린다. mine: 시험 계정인지
export function createForce({busy,mine}){if(!native)return null;let el=null,last=0,working=false,late=0;
  const look=async()=>{if(working||el)return;working=true;last=Date.now();try{if(await wanted(mine)&&due(await info()))show()}catch(e){console.warn('update',e)}finally{working=false}};
  // 스토어에 다녀왔거나 업데이트가 취소됐으면 다시 본다. 받을 것이 없어졌으면 걷는다
  const lift=async()=>{if(!el)return;try{if(!due(await info())){el.remove();el=null}}catch{}};
  function show(){if(el)return;if(busy()){clearTimeout(late);late=setTimeout(show,700);return}
    el=document.createElement('div');el.id='force';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-labelledby','forcet');
    const c=document.createElement('div'),top=document.createElement('div'),img=new Image,tag=document.createElement('b'),h=document.createElement('h2'),p=document.createElement('p'),n=document.createElement('p'),b=document.createElement('button');
    c.className='card';top.className='ftop';img.src='art/update.webp';img.alt='';tag.textContent='NEW';top.append(img,tag);
    h.id='forcet';h.textContent=tr('새 버전이 나왔어요');p.textContent=tr('업데이트하면 바로 이어서 놀 수 있어요');n.className='fnote';n.setAttribute('role','status');b.className='go';b.textContent=tr('업데이트하기');
    b.onclick=async()=>{b.disabled=true;n.textContent='';try{const i=await info();if(!due(i)){el?.remove();el=null;return}
        const r=i.immediateUpdateAllowed?(await call('AppUpdate','performImmediateUpdate'))?.code:-1;
        if(r==CANCELED)n.textContent=tr('업데이트를 마치지 않았어요. 단추를 다시 눌러 주세요.');else if(r!=OK)await call('AppUpdate','openAppStore')}
      catch(e){console.warn('update',e);await call('AppUpdate','openAppStore').catch(()=>{n.textContent=tr('플레이스토어에서 한입 게임을 찾아 업데이트해 주세요.')})}finally{b.disabled=false}};
    // 뒤로 가기로는 닫히지 않고 앱을 내린다
    el.addEventListener('keydown',e=>{if(e.key=='Escape'){e.stopPropagation();call('App','minimizeApp')}else if(e.key=='Tab'){e.preventDefault();b.focus()}});
    c.append(top,h,p,b,n);el.append(c);document.body.append(el);el.tabIndex=-1;el.focus()}
  addEventListener('visibilitychange',()=>{if(document.hidden)return;if(el)lift();else if(Date.now()-last>AGAIN)look()});
  look();return{look}}

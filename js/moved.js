// 옛 주소(GitHub Pages)로 들어온 사람에게 새 주소를 알려준다. 게임과 방 번호(#tofu, #r1234)는 그대로 이어진다.
const NEW='https://mini-bddfc.web.app/';
const gate=document.getElementById('gate'),hash=/^#(r\d{4}|[a-z]+)$/.test(location.hash)?location.hash:'',room=hash.match(/^#r(\d{4})$/)?.[1];
document.getElementById('hub').hidden=true;
gate.innerHTML=`<img class="roll" src="games/tofu/face.webp" alt=""><main class="card"><h2>한입 게임이 이사했어요!</h2>
<p>${room?`친구가 초대한 ${room}번 방은 새 주소에서 열려요.`:'이제 새 주소에서 만나요.'}</p><p><b>mini-bddfc.web.app</b></p>
<a class="go" id="newhome">${room?'초대받은 방으로 가기':'새 주소로 가기'}</a><p>새 주소에서는 닉네임을 한 번 더 정해 주세요.</p></main>`;
const go=document.getElementById('newhome');go.href=NEW+hash;go.style.cssText='display:flex;align-items:center;justify-content:center;text-decoration:none;margin:14px 0';
gate.hidden=false;
addEventListener('hashchange',()=>location.reload());

// 처음 온 사람에게는 게임 파일을 한꺼번에 미리 받아서 빨리 연다. 목록은 tests/pack.js가 index.html에 적는다.
// 저장해 둔 것으로 여는 두 번째부터는 하지 않는다. 사파리는 미리 받은 파일을 따로 기억해서, 새 버전이 나와도 예전 파일을 섞어 쓴다
if(!navigator.serviceWorker?.controller)for(const f of document.querySelector('meta[name=first]').content.split(' ')){const l=document.createElement('link');l.rel='modulepreload';l.href=f;document.head.append(l)}

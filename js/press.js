// 손이 닿은 단추에 press를 붙여 눌리는 모습을 보여준다(glass.css). 살짝 톡 쳐도 보이게 잠깐은 눌린 채로 둔다
const HOLD=130;let b=null,t=0;
const up=()=>{if(!b)return;const x=b;b=null;setTimeout(()=>{if(x!=b)x.classList.remove('press')},Math.max(0,HOLD-(performance.now()-t)))};
addEventListener('pointerdown',e=>{const x=e.button?null:e.target.closest?.('button');if(!x||x.disabled)return;up();b=x;t=performance.now();x.classList.add('press')},{capture:true,passive:true});
// 창을 떠날 때만 본다. 단추끼리 초점이 옮겨갈 때의 blur는 손을 뗀 것이 아니다
addEventListener('blur',e=>{if(e.target==window)up()});
for(const k of['pointerup','pointercancel'])addEventListener(k,up,{capture:true,passive:true});

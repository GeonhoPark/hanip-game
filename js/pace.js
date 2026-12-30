// 화면을 1초에 60번까지만 그린다. 화면이 1초에 90번, 120번 바뀌는 휴대폰에서도 같은 수만 그려서 덜 뜨겁고 배터리를 덜 쓴다.
// 60번짜리 화면에서는 시각이 조금 흔들려도 한 장도 거르지 않는다. pace(now)가 true면 그릴 차례다
export function createPace(){let next=0;return now=>{if(now<next&&next-now<100)return false;next=Math.max(next+16,now+10);return true}}

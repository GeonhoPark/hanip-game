// 짧은 진동. 다쳤을 때, 잘했을 때, 이겼을 때 울린다. 설정의 '진동'으로 끈다(set-buzz). 아이폰의 브라우저에는 진동 기능이 없어서 아무 일도 하지 않는다
const LONG={light:12,item:22,hurt:50,win:[22,50,40]},RANK={light:0,item:1,hurt:2,win:2};let last=-1e9,was=0;
// 진동할 수 있는 휴대폰인지. 컴퓨터에서는 설정에도 나오지 않는다
export const canBuzz=()=>'vibrate'in navigator&&navigator.maxTouchPoints>0;
// 가벼운 진동이 이어지면 손이 저리니 0.25초에 한 번만 울린다. 더 센 것은 바로 울린다
export function buzz(kind){try{if(!canBuzz()||localStorage.getItem('set-buzz')=='1')return;const n=performance.now(),r=RANK[kind];if(n-last<250&&r<=was)return;last=n;was=r;navigator.vibrate(LONG[kind])}catch{}}
// 게임의 효과음(sfx)에 맞춰 울리게 한다. map: {효과음 이름: 진동}, on: 지금 울려도 되는지
export function feel(sfx,map,on){for(const k in map){const f=sfx[k];sfx[k]=(...a)=>{if(on())buzz(map[k]);return f(...a)}}}

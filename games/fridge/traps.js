// 냉장고 습격의 덫. 바닥에서 올라오는 포크 가시와 찬장 사이를 가로지르는 레이저
// 켜지고 꺼지는 때는 게임 시계와 칸마다 정한 난수로만 정해서, 함께 할 때도 모두에게 똑같다
const LANES=[-2.1,0,2.1],WARN=.65;
// k번째 칸에 놓을 덫의 수 [가시, 레이저]
export const amount=k=>k<1?[0,0]:k<2?[1,0]:k<3?[1,1]:k<4?[2,1]:k<6?[2,2]:[3,2];
export function createTraps(G,K,room,HW){const{add,group,glow,cyl,sph,rbox}=G,{wet}=K;let l=[];
  const steel=K.steel(.22),dark=wet('#2a2350',.5),red=()=>glow('#ff3a2a',{transparent:true,opacity:0,depthWrite:false});
  // 가시: 구멍 난 판에서 포크 날이 올라온다
  function spike(x,d){const g=group(x,0,-d,room),up=group(0,-1,0,g);add(rbox(1.9,.07,1.3,.03),dark,0,.03,0,g,false);const spot=add(new G.T.PlaneGeometry(2.05,1.45),red(),0,.09,0,g,false);spot.rotation.x=-Math.PI/2;
    for(let i=0;i<4;i++)for(let j=0;j<3;j++)add(new G.T.ConeGeometry(.1,.95,12),steel,-.69+i*.46,.47,-.42+j*.42,up);return{t:'spike',x,d,g,up,spot}}
  // 레이저: 양쪽 찬장의 빨간 눈 사이로 빛줄기가 켜진다
  function laser(d){const g=group(0,0,-d,room),w=HW+.42;for(const s of[-1,1]){add(rbox(.34,.62,.62,.1),dark,s*w,.62,0,g);add(cyl(.17,.2,.2,20),steel,s*(w-.2),.62,0,g).rotation.z=Math.PI/2;add(sph(.13,16),glow('#ff5a45'),s*(w-.3),.62,0,g,false)}
    const beam=add(cyl(.045,.045,w*2-.6,10),glow('#fff0ea',{transparent:true}),0,.62,0,g,false),halo=add(cyl(.17,.17,w*2-.6,14),glow('#ff2a1a',{transparent:true,opacity:.5,depthWrite:false,blending:G.T.AdditiveBlending}),0,.62,0,g,false),spot=add(new G.T.PlaneGeometry(w*2-.6,.5),red(),0,.05,0,g,false);beam.rotation.z=halo.rotation.z=Math.PI/2;spot.rotation.x=-Math.PI/2;return{t:'laser',x:0,d,g,beam,halo,spot}}
  // u: 이번 차례에서 지난 시간(초). 쉼 → 예고 → 켜짐
  const phase=q=>{const u=(G.clock+q.at)%q.every,a=q.every-q.on;return u>=a?2:u>=a-WARN?1:0},soon=q=>q.every-q.on-(G.clock+q.at)%q.every;
  return{get list(){return l},phase,
    clear(){for(const q of l)K.free(q.g);l=[]},
    lay(k,R,boxes){const[a,b]=amount(k),rows=boxes.map(o=>o.d).sort((p,q)=>p-q),gaps=rows.slice(1).map((d,i)=>({d:d-(d-rows[i])*.5,next:boxes.find(o=>o.d==d).x}));for(let i=gaps.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[gaps[i],gaps[j]]=[gaps[j],gaps[i]]}
      const slow=Math.max(.72,1-k*.04);let n=0;for(let i=0;i<a+b&&gaps.length;i++){const q=gaps[n++%gaps.length],every=(i<a?2.7:3.1)*slow+R()*.5,at=R()*9;
        // 가시는 다음 상자 뒤(숨는 자리)를 비워 두고 나머지 두 줄에서 올라온다
        if(i<a)for(const x of LANES.filter(x=>x!=q.next))l.push(Object.assign(spike(x,q.d),{every,at,on:.85}));else l.push(Object.assign(laser(n>gaps.length?q.d+1:q.d),{every,at,on:1.15}))}},
    step(){for(const q of l){const p=phase(q),blink=G.calm?1:.55+.45*Math.sin(G.clock*30);if(q.t=='spike'){const y=p==2?0:p?-.8:-1.02;q.up.position.y+=(y-q.up.position.y)*(p==2?.5:.2);q.up.visible=q.up.position.y>-1;q.spot.material.opacity=p==1?.55*blink:p==2?.35:0}
      else{q.beam.visible=p>0;q.halo.visible=p==2;q.beam.material.opacity=p==2?1:.35*blink;q.beam.scale.set(p==2?1:.4,1,p==2?1:.4);if(p==2&&!G.calm)q.halo.material.opacity=.42+.12*Math.sin(G.clock*40);q.spot.material.opacity=p==2?.4:p?.16*blink:0}}},
    // 지금 그 자리에 닿는지. z는 칸의 처음부터 나아간 거리
    hit:(x,z)=>l.some(q=>phase(q)==2&&(q.t=='laser'?Math.abs(z-q.d)<.5:Math.abs(z-q.d)<.95&&Math.abs(x-q.x)<1.3)),
    // 자동 조종: 바로 앞의 덫이 켜져 있거나 지나기 전에 켜지면 기다린다
    wait:(x,z)=>l.some(q=>q.d-z>.9&&q.d-z<1.9&&(q.t=='laser'||Math.abs(x-q.x)<1.5)&&(phase(q)==2||soon(q)<.75))}}

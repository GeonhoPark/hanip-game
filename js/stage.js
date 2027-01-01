// 스킨 설명 창의 진열장: 스킨마다 어울리는 배경 그림(art/b_*.webp)과 그 위의 움직임. 그림은 tests/mock/stages.js가 만든다
// 뒤 캔버스에는 빛살과 멀리 있는 것, 앞 캔버스에는 캐릭터 앞을 지나가는 것 몇 개를 그린다. 모두 시각과 차례로만 셈해서 저장하는 것이 없다
import {calm,gameSharp} from './prefs.js';
import {createPace} from './pace.js';
const P=Math.PI,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),rnd=i=>{const x=Math.sin(i*127.1+11.7)*43758.5453;return x-Math.floor(x)};
// 스킨: 배경. 적지 않은 것은 꽃밭
const PLACE={tofu_bee:'honey',tofu_bean:'bean',tofu_sleep:'dream',tofu_straw:'berry',tofu_king:'throne',tofu_space:'moon',tofu_gold:'gold',tofu_snow:'snow',mandu_kim:'kimchi',mandu_magic:'magic',chef_knight:'keep',pang_robot:'lab',tok_run:'track',tok_party:'fiesta',tok_bloom:'blossom',kimbap_cap:'harbor',pancake_day:'party',pancake_choco:'choco',shrimp_sun:'beach',fridge_princess:'castle',bento_pirate:'island',sushi_mermaid:'reef',fruit_alien:'alien',bung_galaxy:'galaxy','?':'magic',candy1:'candy',candy2:'candy',candy3:'candy',candy4:'candy',set_sea:'reef',set_royal:'castle',set_space:'galaxy',set_party:'fiesta',kart_ship:'island',kart_pumpkin:'castle',kart_saucer:'alien',kart_cake:'party',house_sea:'beach',house_royal:'blossom',house_space:'moon',house_party:'fiesta',shrimp:'beach',sushi:'harbor',bento:'harbor',fruit:'bean',bung:'blossom',mandu:'blossom',deco_crystal:'magic',deco_cotton:'party',deco_moonflower:'dream',deco_royalfence:'castle',deco_starpath:'galaxy',deco_carousel:'fiesta',deco_rainbow:'meadow',deco_balloon:'meadow',deco_pearl:'reef',deco_swan:'beach',deco_galleon:'harbor',deco_ferris:'beach'};
const CONF=['#ff5f93','#ffd23e','#5ec2ff','#8fdc6a','#ffffff','#ff9447'],GOLD=['#fff6c4','#ffd23e','#ffffff'];
// ray: 캐릭터 뒤에서 도는 빛살의 색과 세기, 그다음은 [무엇, 몇 개, 색들]
const SHOW={
  meadow:{ray:['#ffffff',.5],do:[['petal',12,['#ffffff','#ffe27a','#ffc1d8']],['glint',8,GOLD]]},
  honey:{ray:['#fff3a8',.75],do:[['orb',20,['#fff0a0','#ffd23e']],['glint',9,GOLD]]},
  bean:{ray:['#ffffff',.45],do:[['petal',12,['#8fdc4a','#5fb83a','#d6f08a']],['glint',7,GOLD]]},
  dream:{ray:['#d9c4ff',.55],do:[['twinkle',30,['#ffffff','#ffe9a0']],['zzz',4,['#ffffff']],['orb',10,['#ffd6f2','#d9ceff']]]},
  berry:{ray:['#ffffff',.6],do:[['heart',12,['#ff5f93','#ffffff','#ff94b8']],['bubble',10,['#ffffff']],['glint',6,['#ffffff']]]},
  throne:{ray:['#fff2b0',.8],do:[['conf',22,['#ffd23e','#fff1a8','#ffb52e','#ffffff']],['glint',12,GOLD]]},
  castle:{ray:['#ffffff',.65],do:[['petal',18,['#ff9cc0','#ffd3e4','#ffffff']],['glint',12,['#ffffff','#ffd6ee']]]},
  keep:{ray:['#fff0c0',.55],do:[['ember',18,['#ffb347','#ffe07a']],['glint',10,['#ffffff','#cfe4ff']]]},
  moon:{ray:['#9fb0ff',.45],do:[['twinkle',34,['#ffffff','#cfe0ff']],['shoot',3,['#ffffff']],['glint',6,['#ffffff']]]},
  alien:{ray:['#9dffdc',.5],do:[['orb',22,['#9dffdc','#ffe07a','#ff9ae0']],['twinkle',18,['#e8ffcf']],['shoot',2,['#c8fff0']]]},
  galaxy:{ray:['#ffb3f0',.6],do:[['twinkle',44,['#ffffff','#ffe9a0','#a8e4ff']],['shoot',4,['#ffffff']],['orb',12,['#ffb3e6','#a8d8ff']]]},
  gold:{ray:['#ffffff',1],do:[['glint',26,GOLD],['conf',10,['#ffd23e','#fff1a8']],['orb',10,['#fff6c4']]]},
  kimchi:{ray:['#fff0b0',.6],do:[['ember',30,['#ff6a2e','#ffd23e','#ffef9c']],['glint',5,GOLD]]},
  track:{ray:['#ffffff',.5],do:[['conf',30,CONF],['glint',6,GOLD]]},
  reef:{ray:['#e6fffb',.55],do:[['bubble',26,['#ffffff']],['glint',8,['#ffffff']]]},
  harbor:{ray:['#ffffff',.5],do:[['glint',14,['#ffffff','#fff3b0']],['bubble',7,['#ffffff']]]},
  island:{ray:['#ffe9a0',.7],do:[['glint',16,GOLD],['ember',12,['#ffd98a','#fff3c0']]]},
  beach:{ray:['#ffffff',.6],do:[['bubble',12,['#ffffff']],['glint',14,['#ffffff','#fff3b0']]]},
  party:{ray:['#ffffff',.65],do:[['conf',34,CONF],['glint',9,GOLD]]},
  fiesta:{ray:['#fff6c0',.65],do:[['conf',38,CONF],['glint',8,GOLD]]},
  snow:{ray:['#ffffff',.5],do:[['snow',44,['#ffffff']],['glint',7,['#ffffff']]]},
  choco:{ray:['#ffd9e6',.6],do:[['heart',16,['#ff4d7a','#ffb0c8','#ffffff']],['glint',8,['#ffffff']]]},
  blossom:{ray:['#ffffff',.55],do:[['petal',32,['#ffb3d1','#ffd6e6','#ff9cc2']],['glint',6,['#ffffff']]]},
  lab:{ray:['#b8fff4',.55],do:[['orb',18,['#8fffe0','#ffe07a','#9fd8ff']],['glint',10,['#ffffff']]]},
  candy:{ray:['#fff3b8',.85],do:[['gum',16,['#ff8fb8','#ffd451','#8fd0ff','#b7e58a','#d3a8ff']],['glint',18,GOLD],['orb',8,['#ffd6f2','#fff0a0']]]},
  magic:{ray:['#ffd6ff',.7],do:[['twinkle',16,['#ffe9a0','#ffb3ec']],['glint',18,['#ffffff','#ffe07a','#ff9ae0']],['orb',12,['#ffc0f4','#ffe9a0']]]}};
const memo={},make=(key,n,f)=>memo[key]??=(()=>{const c=document.createElement('canvas');c.width=c.height=n;f(c.getContext('2d'),n);return c})();
// 번지는 빛과 빛살은 한 번만 작게 그려 두고 늘려서 쓴다
const glow=c=>make('g'+c,64,x=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,c);g.addColorStop(.3,c+'99');g.addColorStop(1,c+'00');x.fillStyle=g;x.fillRect(0,0,64,64)}),
  beams=c=>make('b'+c,320,x=>{x.translate(160,160);for(let i=0;i<14;i++){const a=i*P/7,w=i%2?.1:.17;x.beginPath();x.moveTo(0,0);x.lineTo(Math.cos(a-w)*160,Math.sin(a-w)*160);x.lineTo(Math.cos(a+w)*160,Math.sin(a+w)*160);x.fillStyle=c;x.fill()}x.globalCompositeOperation='destination-in';const g=x.createRadialGradient(0,0,10,0,0,158);g.addColorStop(0,'#000');g.addColorStop(.5,'#0009');g.addColorStop(1,'#0000');x.fillStyle=g;x.fillRect(-160,-160,320,320)});
const spark=(x,r,pin=.22)=>{x.beginPath();for(let i=0;i<8;i++){const q=i%2?r*pin:r,a=i*P/4;x.lineTo(Math.sin(a)*q,-Math.cos(a)*q)}x.fill()},
  halo=(x,c,r,a)=>{const k=x.globalAlpha;x.globalAlpha=k*a;x.drawImage(glow(c),-r,-r,r*2,r*2);x.globalAlpha=k};
// 하나를 그린다. i: 차례, T: 시각, W H: 크기, u: 크기 단위, near: 앞쪽이면 1
const fall=(i,T,W,H,u,v,sway)=>{const p=(rnd(i)+T*v*(.7+rnd(i+3)*.6))%1;return[(rnd(i+9)*1.2-.1)*W+Math.sin(T*(.7+rnd(i+5))+i)*sway*u,(p*1.2-.1)*H,1]},
  rise=(i,T,W,H,u,v,sway)=>{const[x,y]=fall(i,T,W,H,u,v,sway);return[x,H-y,Math.min(1,cl(y/(H*.15)),cl((H-y)/(H*.25)))]};
const KIND={
  petal(x,i,T,W,H,u,c,near){const[X,Y]=fall(i,T,W,H,u,.1,22),r=(4+rnd(i+1)*3.4+near*3.5)*u;x.translate(X,Y);x.rotate(T*(rnd(i)-.5)*2.4+i);x.scale(1,.35+.65*Math.abs(Math.sin(T*1.5+i)));x.fillStyle=c;x.beginPath();x.moveTo(0,r);x.bezierCurveTo(-r*1.1,r*.2,-r*.7,-r,0,-r*.62);x.bezierCurveTo(r*.7,-r,r*1.1,r*.2,0,r);x.fill()},
  conf(x,i,T,W,H,u,c,near){const[X,Y]=fall(i,T,W,H,u,.14,14),r=(3.4+rnd(i+1)*2.4+near*2.6)*u;x.translate(X,Y);x.rotate(T*(rnd(i)-.5)*4+i);x.scale(1,Math.cos(T*(3+rnd(i)*2)+i));x.fillStyle=c;if(i%3)x.fillRect(-r,-r*.62,r*2,r*1.24);else{x.beginPath();x.arc(0,0,r*.85,0,7);x.fill()}},
  // 별사탕: 올록볼록한 작은 사탕
  gum(x,i,T,W,H,u,c,near){const[X,Y]=fall(i,T,W,H,u,.085,12),r=(4+rnd(i+1)*3+near*3)*u;x.translate(X,Y);x.rotate(T*(rnd(i)-.5)*2+i);x.fillStyle=c;x.beginPath();for(let k=0;k<8;k++){const a=k*P/4;x.moveTo(Math.cos(a)*r*.75+r*.36,Math.sin(a)*r*.75);x.arc(Math.cos(a)*r*.75,Math.sin(a)*r*.75,r*.36,0,7)}x.moveTo(r*.8,0);x.arc(0,0,r*.8,0,7);x.fill();x.fillStyle='#ffffffa8';x.beginPath();x.arc(-r*.28,-r*.3,r*.26,0,7);x.fill()},
  snow(x,i,T,W,H,u,c,near){const[X,Y]=fall(i,T,W,H,u,.09,16),r=(1.7+rnd(i+1)*2.4+near*2.6)*u;x.globalAlpha*=.92;x.fillStyle=c;x.beginPath();x.arc(X,Y,r,0,7);x.fill()},
  heart(x,i,T,W,H,u,c,near){const[X,Y,a]=rise(i,T,W,H,u,.09,14),r=(5+rnd(i+1)*4.5+near*3)*u*(1+.1*Math.sin(T*4+i));x.globalAlpha*=a;x.translate(X,Y);x.rotate(Math.sin(T+i)*.3);x.fillStyle=c;x.beginPath();x.moveTo(0,r);x.bezierCurveTo(-r*1.9,-r*.2,-r*.9,-r*1.35,0,-r*.42);x.bezierCurveTo(r*.9,-r*1.35,r*1.9,-r*.2,0,r);x.fill()},
  bubble(x,i,T,W,H,u,c,near){const[X,Y,a]=rise(i,T,W,H,u,.1,10),r=(3+rnd(i+1)*6+near*4)*u;x.globalAlpha*=a*.9;x.fillStyle='#ffffff2e';x.strokeStyle='#ffffffd9';x.lineWidth=1.3*u;x.beginPath();x.arc(X,Y,r,0,7);x.fill();x.stroke();x.strokeStyle='#fff';x.lineWidth=1.8*u;x.beginPath();x.arc(X,Y,r*.62,3.5,4.6);x.stroke()},
  orb(x,i,T,W,H,u,c,near){const[X,Y,a]=rise(i,T,W,H,u,.055,26),r=(5+rnd(i+1)*7+near*4)*u;x.globalAlpha*=a*(.6+.4*Math.sin(T*2.2+i*2));x.translate(X,Y);halo(x,c,r,.95);x.fillStyle='#fff';x.beginPath();x.arc(0,0,r*.17,0,7);x.fill()},
  ember(x,i,T,W,H,u,c,near){const[X,Y,a]=rise(i,T,W,H,u,.16,18),r=(3+rnd(i+1)*4+near*2)*u;x.globalAlpha*=a*(.7+.3*Math.sin(T*9+i*3));x.translate(X,Y);halo(x,c,r*1.7,.9);x.fillStyle=c;x.beginPath();x.arc(0,0,r*.32,0,7);x.fill()},
  zzz(x,i,T,W,H,u,c){const p=(T*.17+i/4)%1;x.globalAlpha*=Math.sin(p*P);x.translate(W*.66+p*W*.17+Math.sin(p*9)*5*u,H*.5-p*H*.42);x.rotate(.18);x.font=`${(13+p*20)*u}px "Black Han Sans",sans-serif`;x.lineWidth=4*u;x.lineJoin='round';x.strokeStyle='#5a4bb8';x.strokeText('Z',0,0);x.fillStyle=c;x.fillText('Z',0,0)},
  twinkle(x,i,T,W,H,u,c){const a=.5+.5*Math.sin(T*(1.2+rnd(i)*2)+i*2),r=(2+rnd(i+1)*4)*u;x.globalAlpha*=.2+.8*a;x.translate(rnd(i+9)*W,rnd(i+17)*H*.62);if(r>4*u)halo(x,c,r*2.2,.5);x.fillStyle=c;spark(x,r*(.6+.4*a))},
  // 반짝: 여기저기에서 한 번씩 피었다 진다. 가운데 얼굴은 피한다
  glint(x,i,T,W,H,u,c,near){const n=T*(.32+rnd(i)*.2)+rnd(i+2),k=Math.floor(n),p=(n-k)*2.2;if(p>=1)return;const s=Math.sin(p*P),a=rnd(i*7+k*13)*P*2,d=.6+rnd(i*3+k*5)*.55;x.translate(W/2+Math.cos(a)*d*W*.46,H*.47+Math.sin(a)*d*H*.45);x.rotate(p*.9);const r=(8+rnd(i+k)*9)*u*s;x.globalAlpha*=s;halo(x,c,r*1.5,.75);x.fillStyle='#fff';spark(x,r,.16)},
  shoot(x,i,T,W,H,u,c){const p=((T*.22+rnd(i+4)+i*.31)%1)*3.4;if(p>=1)return;const l=80*u,X=W*(1.05-p*1.1)+rnd(i)*W*.3,Y=H*(.02+rnd(i+6)*.25)+p*H*.45,g=x.createLinearGradient(X,Y,X+l,Y-l*.45);g.addColorStop(0,c);g.addColorStop(1,c+'00');x.globalAlpha*=Math.sin(p*P);x.strokeStyle=g;x.lineWidth=2.6*u;x.lineCap='round';x.beginPath();x.moveTo(X,Y);x.lineTo(X+l,Y-l*.45);x.stroke();x.translate(X,Y);halo(x,c,9*u,.9)}};
export const placeOf=id=>PLACE[id]||'meadow';
// box: 진열장, id: 스킨('?'는 비밀), yaw: 캐릭터가 돌아간 각도. 돌리면 배경도 조금 따라 움직인다
export function stage(box,id,yaw=()=>0){
  const at=placeOf(id),{ray,do:list}=SHOW[at],bg=new Image(),[B,F]=[0,1].map(i=>{const c=document.createElement('canvas');c.className='kfx'+(i?' fore':'');c.setAttribute('aria-hidden','true');return c}),b=B.getContext('2d'),f=F.getContext('2d');
  bg.className='kbg';bg.alt='';bg.decoding='async';bg.src=`art/b_${at}.webp`;box.prepend(bg);box.dataset.place=at;if(!b||!f)return;box.append(B,F);
  const sharp=Math.min(devicePixelRatio||1,gameSharp(),2),many=gameSharp()<2?.55:1,pace=createPace(),t0=performance.now();let W=0,H=0,lean=0;
  function draw(T){const w=box.clientWidth,h=box.clientHeight;if(!w)return;if(w!=W||h!=H){W=w;H=h;for(const c of[B,F]){c.width=w*sharp;c.height=h*sharp}}
    const u=cl(h/290,.6,1.15),turn=Math.sin(yaw());lean+=(turn-lean)*.12;bg.style.transform=`translate(${-lean*2.6+Math.sin(T*.35)*.9}%,${Math.sin(T*.27)*.5}%) scale(${1.03+.015*Math.sin(T*.4)})`;
    for(const x of[b,f]){x.setTransform(sharp,0,0,sharp,0,0);x.clearRect(0,0,W,H)}
    // 빛살 두 겹이 서로 반대로 돈다
    const cy=H*.46,R=Math.max(W,H)*.62;for(const[s,a]of[[.12,ray[1]*.55],[-.08,ray[1]*.35]]){b.save();b.globalAlpha=a*(.85+.15*Math.sin(T*1.3));b.translate(W/2,cy);b.rotate(T*s);b.drawImage(beams(ray[0]),-R,-R,R*2,R*2);b.restore()}
    b.save();b.globalAlpha=Math.min(1,ray[1]);b.translate(W/2,cy);halo(b,ray[0],H*(.52+.03*Math.sin(T*1.7)),.9);b.restore();
    for(const[k,n,C]of list){const m=Math.max(1,Math.round(n*many*cl(W/330,1,1.5)));for(let i=0;i<m;i++){const near=k!='twinkle'&&k!='shoot'&&i%5==0?1:0,x=near||k=='zzz'?f:b;x.save();x.translate(-lean*(near?16:7)*u,0);KIND[k](x,i+k.charCodeAt(0)*7+k.length*13,T,W,H,u,C[i%C.length],near);x.restore()}}
    // 열릴 때 한 번 터지는 반짝이
    const t=(performance.now()-t0)/1000;if(t<1.1&&!calm.matches)for(let i=0;i<18;i++){const p=1-(1-t/1.1)**3,a=i*P/9+rnd(i)*.3,d=(.18+.36*p*(.7+rnd(i+3)*.5))*W;f.save();f.globalAlpha=1-t/1.1;f.translate(W/2+Math.cos(a)*d,cy+Math.sin(a)*d*.85);f.rotate(t*3+i);f.fillStyle=i%2?'#fff':ray[0];spark(f,(5+rnd(i)*7)*u,.3);f.restore()}}
  let raf=0,gone=0;const loop=n=>{raf=0;if(!box.isConnected&&++gone>30)return;raf=requestAnimationFrame(loop);if(box.isConnected&&pace(n)&&!document.hidden)draw((n-t0)/1000+7)};
  // 움직임 줄이기: 한 장면만 그려 둔다
  if(calm.matches)requestAnimationFrame(()=>draw(7));else raf=requestAnimationFrame(loop)}

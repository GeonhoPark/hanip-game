// 새 스킨이 나올 때의 별밤(js/reveal.js): 밤하늘과 별똥별, 상자로 빨려 드는 빛, 빛 고리, 불꽃놀이, 캐릭터 둘레를 도는 별 띠.
// 캔버스 두 장에 그린다. back은 캐릭터 뒤, front는 캐릭터 앞(글과 단추보다는 뒤). 느린 휴대폰에서는 스스로 덜 촘촘하게 그린다
import {createPace} from './pace.js';
import {gameSharp} from './prefs.js';
const P=Math.PI,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},out=x=>1-(1-cl(x))**3,r=i=>{const x=Math.sin(i*127.1+11.7)*43758.5453;return x-Math.floor(x)};
const CONF=['#ffd23f','#ff6f9c','#5ec2ff','#8fdc6a','#ffffff','#ff9447'],FIRE=['#ffd23f','#ff8fc0','#7fe0ff','#b6f08a','#ffffff'];
const make=(n,f)=>{const c=document.createElement('canvas');c.width=c.height=n;f(c.getContext('2d'),n);return c};
// 빛 동그라미와 빛살은 색마다 한 번만 작게 그려 두고 늘려서 쓴다
function paint(){const G={},L={},ray=make(128,(x,n)=>{const m=x.createImageData(n,n);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const u=(i-63.5)/64,v=(j-63.5)/64,a=Math.atan2(v,u),q=(.5+.5*Math.sin(a*7+Math.sin(a*3)*1.2))**2.2*.75+(.5+.5*Math.sin(a*11+2))**3*.35,p=(j*n+i)*4;m.data.fill(255,p,p+3);m.data[p+3]=255*cl(q*cl(1-Math.hypot(u,v))**1.5)}x.putImageData(m,0,0)});
  return{glow(x,X,Y,R,c,a){if(R<=0||a<=0)return;const m=G[c]??=make(128,(q,n)=>{const g=q.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,c+'ff');g.addColorStop(.35,c+'88');g.addColorStop(1,c+'00');q.fillStyle=g;q.fillRect(0,0,n,n)});x.globalAlpha=cl(a);x.drawImage(m,X-R,Y-R,R*2,R*2);x.globalAlpha=1},
    ray(x,X,Y,R,turn,c,a){if(a<=0)return;const m=L[c]??=make(128,(q,n)=>{q.drawImage(ray,0,0);q.globalCompositeOperation='source-in';q.fillStyle=c;q.fillRect(0,0,n,n)});x.save();x.globalAlpha=cl(a);x.translate(X,Y);x.rotate(turn);x.drawImage(m,-R,-R,R*2,R*2);x.restore()}}}
function star(x,X,Y,R,turn,c,a,n=4,pin=.34){if(a<=0||R<=.2)return;x.globalAlpha=cl(a);x.fillStyle=c;x.beginPath();for(let i=0;i<n*2;i++){const q=i%2?R*pin:R,w=turn+i*P/n;x.lineTo(X+Math.sin(w)*q,Y-Math.cos(w)*q)}x.fill();x.globalAlpha=1}
const ring=(x,X,Y,R,w,c,a)=>{if(a<=0||R<=0)return;x.globalAlpha=cl(a);x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.arc(X,Y,R,0,7);x.stroke();x.globalAlpha=1};
// box: 창 전체, stage: 상자가 있는 자리(빛의 가운데), drum: 상자가 흔들리는 시간(초), still: 움직임 줄이기
export function night(box,stage,drum,still){
  const el=[0,1].map(i=>{const c=document.createElement('canvas');c.className=i?'kfront':'kback';c.setAttribute('aria-hidden','true');return c}),[B,F]=el.map(c=>c.getContext('2d'));if(!B||!F)return null;
  box.prepend(el[0]);box.append(el[1]);const art=paint(),pace=createPace();let W=0,H=0,cx=0,cy=0,U=1,sky=null,sharp=Math.min(devicePixelRatio||1,gameSharp(),2),many=gameSharp()<2?.55:1,raf=0,t0=performance.now(),open=null,last=0,slow=0,seen=0;
  const size=()=>{const b=box.getBoundingClientRect(),s=stage.getBoundingClientRect();if(!b.width)return;W=b.width;H=b.height;cx=s.left-b.left+s.width/2;cy=s.top-b.top+s.height/2;U=cl(s.height/320,.55,1.25);for(const c of el){c.width=W*sharp;c.height=H*sharp}sky=B.createLinearGradient(0,0,0,H);for(const[p,c]of[[0,'#0d1450'],[.45,'#3a2f9c'],[.75,'#a44fb0'],[1,'#ff8f9d']])sky.addColorStop(p,c)};
  function orbit(x,T,t,side){const o=out(t/.9);for(let i=0;i<18;i++){const a=i*P/9+T*1.25,d=Math.sin(a);if(d*side<0)continue;const X=cx+Math.cos(a)*168*U*o,Y=cy+(78+d*34-Math.cos(a)*26)*U,z=(.65+.35*d)*(i%3?6:12)*U;if(i%3==0)art.glow(x,X,Y,z*2.6,'#ffe58a',.6*o);star(x,X,Y,z,a*2,i%3?'#fff':'#ffd23f',(.55+.45*Math.abs(d))*o,5,.5)}}
  function back(x,T,t){x.fillStyle=sky;x.fillRect(-20,-20,W+40,H+40);const V=Math.max(1,W/500);art.glow(x,W*.2,H*.22,230*U*V,'#4fc3ff',.28);art.glow(x,W*.88,H*.36,240*U*V,'#ff6fc4',.3);
    for(let i=0,n=90*many*Math.min(2,V);i<n;i++)star(x,r(i)*W,r(i+31)*H*.8,(1.3+r(i+2)*3.2)*U,0,'#fff',.35+.55*Math.abs(Math.sin(T*(.8+r(i))+i)),4,.4);
    // 별똥별
    for(let i=0;i<3;i++){const p=((T*.32+i*.37)%1)*2.2;if(p>=1)continue;const X=W*(1.05-p*.9)+i*50,Y=H*(.02+i*.09)+p*200*U,g=x.createLinearGradient(X,Y,X+90*U,Y-50*U);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#ffffff00');x.strokeStyle=g;x.lineWidth=3*U;x.lineCap='round';x.globalAlpha=Math.sin(p*P);x.beginPath();x.moveTo(X,Y);x.lineTo(X+90*U,Y-50*U);x.stroke();x.globalAlpha=1}
    if(t<0){const q=cl(T/drum);x.globalCompositeOperation='lighter';art.glow(x,cx,cy,(80+q*160)*U,'#ff9a5c',q);art.ray(x,cx,cy,q*q*340*U,T*.6,'#ffc27a',q);x.globalCompositeOperation='source-over';return}
    // 불꽃놀이
    const n=Math.round(13*many);for(let i=0;i<n;i++){const w=t-.12-i*2.6/n;if(w<0)continue;const a=w%2.6;if(a>=1.7)continue;const j=Math.floor(w/2.6),X=W*(.08+.84*r(i*7+j*3)),Y=H*(.06+.42*r(i*3+j*11)),q=out(a),al=cl(1.7-a),R=(58+r(i)*62)*U,c=FIRE[(i+j)%5];x.globalCompositeOperation='lighter';art.glow(x,X,Y,R*.9*(1-a*.5),c,.22*al);x.globalCompositeOperation='source-over';x.strokeStyle=c;x.lineWidth=2.4*U;x.lineCap='round';
      const dot=m=>{const u=m*P/11+i,f=.7+.3*(m%2);return[Math.cos(u)*R*q*f,Math.sin(u)*R*q*f]};x.globalAlpha=al*.75;x.beginPath();for(let m=0;m<22;m++){const[u,v]=dot(m),k=.55+.3*q;x.moveTo(X+u*k,Y+v*k+a*a*12*U);x.lineTo(X+u,Y+v+a*a*17*U)}x.stroke();for(let m=0;m<22;m++){const[u,v]=dot(m);star(x,X+u,Y+v+a*a*17*U,5*U,m+T,'#fff',al,4,.35)}}
    const o=sm(0,.25,t);x.globalCompositeOperation='lighter';art.ray(x,cx,cy,430*U,T*.12,'#ffb86b',.6*o);art.ray(x,cx,cy,350*U,-T*.09,'#ff6fc8',.5*o);art.glow(x,cx,cy,230*U,'#ff9a5c',.75*o);x.globalCompositeOperation='source-over';art.glow(x,cx,cy,150*U,'#fff3c0',.8*o);orbit(x,T,t,-1)}
  function front(x,T,t){
    // 상자로 빨려 드는 빛
    if(t<0){for(let i=0,n=44*many;i<n;i++){const p=(T*1.15+r(i))%1,R=(1-p**1.5)*(170+r(i+4)*150)*U,a=r(i+8)*7+p*2.6;star(x,cx+Math.cos(a)*R,cy+Math.sin(a)*R*.95,(3+r(i+1)*6)*U,a,['#fff','#ffe58a','#9fe6ff'][i%3],sm(0,.25,p)*sm(.35,1,T/drum+.25)*(1-sm(.88,1,p)),4,.3)}return}
    if(!still){ring(x,cx,cy,out(t/.75)*330*U,cl(1-t/.75)*34*U+1,'#fff7c8',1-t/.75);if(t>.12)ring(x,cx,cy,out((t-.12)/.9)*400*U,16*U*cl(1-(t-.12)/.9)+1,'#ff9fd8',1-(t-.12)/.9)}
    orbit(x,T,t,1);
    // 색종이. 팔랑거리며 떨어지고 글이 나온 뒤에는 옅어진다
    if(t<5.4&&!still)for(let i=0,n=70*many;i<n;i++){const a=-1.57+(r(i)-.5)*6.28,q=1-Math.exp(-2.6*t),v=(520+r(i+50)*760)*U,X=cx+Math.cos(a)*v/2.6*q+Math.sin(t*2.4+i)*14*U*q,Y=cy+Math.sin(a)*v/2.6*q+(46+r(i+9)*70)*U*t*q*1.5,z=(5+r(i+3)*6)*U*.85,al=cl(3.6+r(i)*1.6-t);if(Y>H+20||al<=0)continue;x.save();x.globalAlpha=al;x.translate(X,Y);x.rotate(t*(r(i+7)-.5)*7+i);x.scale(1,Math.cos(t*(5+r(i+2)*6)+i));x.fillStyle=CONF[i%6];if(i%5)x.fillRect(-z*.6,-z*.85,z*1.2,z*1.7);else{x.beginPath();x.arc(0,0,z*.62,0,7);x.fill()}x.restore()}
    // 캐릭터 얼굴은 비켜서 반짝인다
    for(let i=0;i<12;i++){const w=t*.45+r(i+70),p=w%1,j=Math.floor(w),X=cx+(r(i*3+j*17)-.5)*350*U,Y=cy+(r(i*5+j*29)-.5)*340*U;if(Math.hypot(X-cx,(Y-cy-20*U)*.9)>100*U)star(x,X,Y,Math.sin(p*P)*(8+r(i)*13)*U,p*.9,['#fff','#ffe58a','#9fe6ff'][i%3],Math.sin(p*P),4,.16)}
    for(let i=0,n=22*many;i<n;i++){const p=(t*.22+r(i))%1;star(x,r(i+40)*W+Math.sin(p*7+i)*12,H*(1-p*.75),(3+r(i)*4)*U,p*4,'#ffe9a0',Math.sin(p*P)*.85*sm(.5,1.2,t),4,.35)}}
  function draw(now){const T=still?drum+3:(now-t0)/1000,t=still?3:open==null?-1:(now-open)/1000,k=!still&&t>=0&&t<.45?(1-t/.45)*9:0;
    for(const x of[B,F]){x.setTransform(sharp,0,0,sharp,0,0);x.clearRect(0,0,W,H);if(k){x.translate(W/2+Math.sin(t*90)*k,H/2+Math.cos(t*77)*k);x.scale(1.06,1.06);x.translate(-W/2,-H/2)}}back(B,T,t);front(F,T,t)}
  // 자꾸 늦어지면 한 번만 덜 촘촘하게, 덜 많이 그린다
  function loop(now){if(!box.isConnected){stop();return}raf=requestAnimationFrame(loop);if(!pace(now))return;const d=now-last;last=now;if(d<200&&++seen>12&&many==1&&(slow=slow*.94+d*.06)>26){many=.55;sharp=1;size()}draw(now)}
  const again=new ResizeObserver(()=>{size();if(still&&W)draw(0)});again.observe(box);again.observe(stage);size();
  function stop(){cancelAnimationFrame(raf);again.disconnect()}
  if(still)draw(0);else raf=requestAnimationFrame(loop);
  return{pop(){open=performance.now()},stop}}

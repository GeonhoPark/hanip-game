// 배경 음악. 소리 파일 없이 악보(SONGS)를 그 자리에서 연주한다. 홈, 한입타운, 게임이 이 하나를 같이 쓴다.
//  play(곡 이름이나 게임 id), level(크기 0~1), drive(빠르기, 신나는 때인지), refresh()는 설정을 바꾼 뒤에 부른다
//  휴대폰은 손을 한 번 대기 전에는 소리를 못 내서, 첫 손가락에 켠다. 다른 앱으로 가면 멈춘다
// 끄기: 'tofu-mute'='1'은 모든 소리, 'set-music'='1'은 음악만
import {korean} from './lang.js';
import {KART} from './kartsongs.js';
const get=k=>{try{return localStorage.getItem(k)||''}catch{return''}},off=()=>get('tofu-mute')=='1'||get('set-music')=='1';
// ---- 악보. 한 마디는 8칸(8분음표). 가락은 음 이름, '-'는 쉼. 화음은 한 마디에 하나
//  beat: 북 모양, soft: 가락의 악기(0 실로폰, 1 피리, 2 뜯는 줄, 3 유리 종, 4 클라리넷, 5 기타, 6 전자음, 7 쇠북), swing: 뒤 박을 늦추는 정도
export const SONGS={
  // 홈과 한입타운: 느긋한 산책
  home:{bpm:94,swing:.12,soft:0,beat:'walk',chords:'C Am F G C Em F G F G Em Am Dm G C C',lead:[
    'e5 - g5 - a5 g5 - e5','c5 - e5 - d5 - - -','f5 - a5 - g5 f5 - c5','d5 - e5 d5 b4 - - -','e5 - g5 - c6 - b5 a5','g5 - e5 - b4 - - -','a4 c5 f5 - c5 - d5 -','g5 - - d5 e5 d5 - -',
    'a5 - a5 g5 f5 - c5 -','b5 - b5 a5 g5 - d5 -','g5 - e5 - g5 b5 a5 g5','a5 - - - e5 - - -','f5 - a5 f5 d5 - f5 -','g5 - f5 d5 b4 - d5 -','c5 - e5 g5 c6 - g5 -','c6 - - - - - - -']},
  // 달리는 게임
  run:{bpm:138,swing:0,soft:2,beat:'drive',chords:'D D G A D Bm G A Bm F#m G D G D Em A',lead:[
    'd5 f#5 a5 - f#5 a5 - d6','- a5 - f#5 e5 d5 - -','b4 d5 g5 - b5 a5 g5 -','a5 - e5 - c#5 e5 a5 -','d5 f#5 a5 - d6 c#6 - a5','b5 - f#5 - d5 - - -','g5 b5 a5 g5 b4 - e5 -','a5 - - a5 g5 f#5 e5 -',
    'b5 - b5 a5 f#5 - d5 -','c#5 - f#5 - a5 - f#5 -','g5 - b5 - d6 b5 - g5','a5 f#5 - d5 - - - -','b5 a5 g5 - b5 a5 g5 -','a5 g5 f#5 - d5 - - -','e5 - g5 - b5 - a5 g5','a5 - e5 - a5 - - -']},
  // 피하고 숨는 게임: 살금살금
  sneak:{bpm:116,swing:.16,soft:0,beat:'tip',chords:'Am Am Dm Am F G Am E Dm Am E Am F Dm E E',lead:[
    'a4 - c5 - e5 - d#5 e5','- - c5 - a4 - - -','d5 - f5 - a5 - g#5 a5','- - e5 - c5 - - -','f5 - a5 - c6 - b5 a5','g5 - b5 - g5 - d5 -','e5 - a5 - g5 - e5 c5','b4 - - g#4 b4 - - -',
    'a5 - f5 d5 - - f5 -','e5 - c5 a4 - - c5 -','b4 c5 d5 - b4 - g#4 -','a4 - - - - - e5 -','f5 f5 - a5 f5 - c5 -','d5 d5 - f5 d5 - a4 -','e5 - g#5 - b5 - g#5 -','e5 - - - e4 - - -']},
  // 겨루는 게임: 북소리와 다섯 음
  duel:{bpm:128,swing:0,soft:1,beat:'taiko',chords:'Em Em G D Em C D Em Am Em C D Am C B B',lead:[
    'e5 - e5 g5 a5 - g5 -','e5 - d5 b4 - - - -','g5 - g5 a5 b5 - a5 -','a5 g5 - e5 d5 - - -','e5 - e5 g5 a5 - b5 -','c6 - b5 a5 g5 - e5 -','f#5 - a5 - d6 - a5 -','b5 - - - e5 - - -',
    'a5 - c6 - a5 - e5 -','g5 - b5 - g5 - e5 -','e5 g5 c6 - g5 - b5 -','a5 - f#5 - d5 - - -','c6 - a5 - e5 - a5 -','g5 - e5 - c5 - e5 -','d#5 - f#5 - b5 - f#5 -','b5 - a5 f#5 d#5 - b4 -']},
  // 톡톡 맞추고 쌓는 게임
  pop:{bpm:126,swing:.06,soft:0,beat:'clap',chords:'F C Dm Bb F C Bb C Dm Am Bb F Bb C F C',lead:[
    'a5 - c6 a5 - f5 - g5','- g5 - e5 c5 - - -','f5 - a5 f5 - d5 - e5','- f5 - d5 bb4 - - -','a5 - c6 a5 - f5 - a5','- g5 - c6 g5 - e5 -','d5 f5 bb5 - bb5 a5 f5 -','g5 - e5 - c5 - e5 g5',
    'a5 a5 - f5 a5 - d6 -','c6 c6 - a5 e5 - - -','bb5 bb5 - g5 bb5 - d6 -','c6 - a5 - f5 - - -','d6 - bb5 - f5 - bb5 -','c6 - g5 - e5 - g5 -','f5 - a5 - c6 - a5 -','g5 - c5 d5 e5 - g5 -']},
  ...KART};
const OF={farm:'home',tofu:'sneak',tteok:'sneak',fridge:'sneak',egg:'run',kimbap:'run',shrimp:'run',mandu:'duel',chef:'duel',pancake:'pop',pang:'pop',tok:'pop',bento:'pop',sushi:'pop',fruit:'pop',bung:'duel'};
// 카트는 고른 맵의 곡
export const songOf=id=>id=='kart'?(m=>KART[m]?m:'picnic')(get('kart-map')):SONGS[id]?id:OF[id]||'home';
const N={c:0,d:2,e:4,f:5,g:7,a:9,b:11},pitch=s=>{const m=/^([a-g])([#b]?)(\d)$/.exec(s);if(!m)throw Error(korean`음 이름: ${s}`);return N[m[1]]+(m[2]=='#'?1:m[2]=='b'?-1:0)+12*(m[3]-4)},hz=n=>261.63*2**(n/12);
const chord=s=>{const m=/^([A-G])([#b]?)(m?)(7?)$/.exec(s),r=N[m[1].toLowerCase()]+(m[2]=='#'?1:m[2]=='b'?-1:0);return[r,r+(m[3]?3:4),r+7,...m[4]?[r+10]:[]]};
const read=s=>s.sheet??={ch:s.chords.split(' ').map(chord),lead:s.lead.map(b=>b.split(' ').map(x=>x=='-'?null:pitch(x)))};
export const sheet=read;
// ---- 악기
export function band(A,out){
  const hush=A.createBuffer(1,A.sampleRate*.3,A.sampleRate),d=hush.getChannelData(0);let z=7;for(let i=0;i<d.length;i++){z=z*16807%2147483647;d[i]=z/1073741824-1}
  const note=(f,t,len,v,type='sine',f2=0)=>{const o=A.createOscillator(),g=A.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0006,t+len);o.connect(g).connect(out);o.start(t);o.stop(t+len+.02)};
  const puff=(t,len,v,f,type='highpass')=>{const s=A.createBufferSource(),q=A.createBiquadFilter(),g=A.createGain();s.buffer=hush;q.type=type;q.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0006,t+len);s.connect(q).connect(g).connect(out);s.start(t);s.stop(t+len+.02)};
  const lead=[(f,t,v)=>{note(f,t,.42,v);note(f*4,t,.09,v*.32);note(f*2,t,.2,v*.16,'triangle')},(f,t,v)=>{note(f,t,.36,v*.8,'triangle');note(f*2,t,.26,v*.14)},(f,t,v)=>{note(f,t,.3,v*.62,'triangle');note(f*2,t,.14,v*.3);note(f*3,t,.07,v*.12)},
    (f,t,v)=>{note(f,t,.7,v*.7);note(f*2.76,t,.24,v*.2);note(f*2,t,.5,v*.18)},(f,t,v)=>{note(f,t,.3,v*.42,'square');note(f*.996,t,.34,v*.5,'triangle')},(f,t,v)=>{note(f*.5,t,.32,v*.3,'sawtooth');note(f*.5035,t,.3,v*.26,'sawtooth');note(f,t,.24,v*.42,'triangle')},(f,t,v)=>{note(f,t,.3,v*.24,'sawtooth');note(f*1.006,t,.36,v*.24,'square');note(f*2,t,.16,v*.2)},(f,t,v)=>{note(f,t,.4,v*.75);note(f*2.01,t,.3,v*.42);note(f*3.02,t,.12,v*.18)}];
  const kick=(t,v)=>note(130,t,.15,v,'sine',46),drum=(t,v,f=150)=>{note(f,t,.24,v,'sine',f*.5);puff(t,.05,v*.25,500,'lowpass')},clap=(t,v)=>puff(t,.11,v,1400,'bandpass'),hat=(t,v,l=.035)=>puff(t,l,v,7500),wood=(t,v,f=900)=>note(f,t,.055,v,'sine',f*.7);
  const BEAT={walk:(i,t)=>{if(i==0)kick(t,.3);if(i==4)kick(t,.2);if(i%4==2)wood(t,.1);if(i%2)hat(t,.035)},drive:(i,t)=>{if(i%4==0)kick(t,.42);if(i%4==2)clap(t,.16);hat(t,i%2?.075:.04)},tip:(i,t)=>{if(i==0||i==5)kick(t,.32);if(i==2||i==6)wood(t,.16,i==2?760:1000);if(i%2)hat(t,.045)},taiko:(i,t)=>{if([0,3,4].includes(i))drum(t,i?.3:.46,i==3?110:92);if(i==6)drum(t,.2,170);if(i%4==2)wood(t,.1,1200);if(i%2)hat(t,.04)},clap:(i,t)=>{if(i%4==0)kick(t,.38);if(i%4==2)clap(t,.17);if(i%2)hat(t,.06)},
    skip:(i,t)=>{if(i==0||i==4)kick(t,.36);if(i==2||i==6)clap(t,.15);if(i==3||i==7)wood(t,.09,i==3?1100:1300);hat(t,i%2?.05:.02)},sleigh:(i,t)=>{if(i==0||i==5)kick(t,.32);if(i==4)puff(t,.1,.09,3000);puff(t,.09,i%2?.035:.06,9500)},
    jazz:(i,t)=>{if(i==0)kick(t,.22);if(i%4==2)hat(t,.09,.05);if(i%2==0||i%4==3)puff(t,.16,.032,6000);if(i==7)wood(t,.07,700)},rock:(i,t)=>{if([0,3,4].includes(i))kick(t,.46);if(i%4==2){drum(t,.16,210);clap(t,.2)}hat(t,i%2?.04:.07)},
    float:(i,t)=>{if(i==0)kick(t,.3);if(i==4)puff(t,.16,.07,2600);if(i%2)hat(t,.028,.06)},pulse:(i,t)=>{if(i%2==0)kick(t,i%4?.22:.42);if(i%4==2)clap(t,.15);if(i%2)hat(t,.07)},
    island:(i,t)=>{if(i==0||i==4)kick(t,.34);if(i==3||i==6)drum(t,.17,i==3?230:180);if([0,2,5].includes(i))wood(t,.08,1500);hat(t,i%2?.055:.03,.05)}};
  // n번째 8분음표를 t초에 연주한다. len은 한 칸의 길이
  return(s,n,t,len,hot)=>{const q=read(s),L=q.lead.length*8,k=n%L,i=k%8,b=k>>3,c=q.ch[b],round=Math.floor(n/L)%2,at=t+(i%2?len*s.swing:0),m=q.lead[b][i];
    if(m!=null){lead[s.soft](hz(m-(round&&b<8?12:0)),at,.2);if(hot)lead[s.soft](hz(m+12),at,.07)}
    // 저음과 뒷박 화음
    if(s.bass){for(const[j,x,up]of s.bass)if(i==j)note(hz(c[x]-(c[0]>5?24:12)+(up?12:0)),at,len*(s.bass.length>6?.9:1.6),s.bass.length>6?.17:.24,'triangle');if(s.comp.includes(i))for(const x of c)note(hz(x),at,len*.9,.045,'triangle');if(s.arp)for(const h of[0,1])note(hz(c[(i*2+h)%3]+((i*2+h)%6>2?24:12)),at+h*len/2,len*.8,s.arp)}else if(i==0||i==4||i==7&&s.beat!='walk')note(hz(c[i==4?2:0]-(c[0]>5?24:12)),at,len*1.7,.24,'triangle');
    if(!s.bass&&(i%4==2||s.beat=='walk'&&i%4==3))for(const x of c)note(hz(x),at,len*1.1,.05,'triangle');
    BEAT[s.beat](i,at);if(hot){hat(t+len/2,.05);if(i%4==2)clap(t,.1)}}}
// ---- 연주하기
let A=null,main=null,play=null,song='home',n=0,next=0,vol=.7,rate=1,hot=false,timer=0;
const LOUD=.42,aim=()=>{if(main)main.gain.setTargetAtTime(off()?0:LOUD*vol,A.currentTime,.12)};
function tick(){if(!A||A.state!='running'||off())return;const s=SONGS[song];if(next<A.currentTime)next=A.currentTime+.05;while(next<A.currentTime+.35){const len=30/(s.bpm*rate);play(s,n++,next,len,hot);next+=len}}
function wake(){if(off()||document.hidden)return;try{if(!A){A=new(window.AudioContext||window.webkitAudioContext)();main=A.createGain();main.gain.value=0;const c=A.createDynamicsCompressor();main.connect(c).connect(A.destination);play=band(A,main)}if(A.state!='running')A.resume?.().catch(()=>{});aim();timer||=setInterval(tick,110)}catch{A=null}}
if(typeof document!='undefined'){for(const e of['pointerup','click','keydown'])addEventListener(e,()=>{if(A?.state!='running')wake()},{capture:true,passive:true});document.addEventListener('visibilitychange',()=>{if(!A)return;document.hidden?A.suspend?.().catch(()=>{}):wake()})}
export const music={
  play(id){const s=songOf(id);rate=1;hot=false;vol=.7;if(s!=song){song=s;n=0;if(A)next=Math.max(next,A.currentTime+.25)}aim()},
  level(v){vol=v;aim()},drive(r,h=false){rate=r;hot=h},
  refresh(){if(off()){aim();if(A)setTimeout(()=>{if(off())A.suspend?.().catch(()=>{})},400)}else wake()},
  get now(){return{song,rate,hot,vol,on:!off(),notes:n,state:A?.state||'none'}}};

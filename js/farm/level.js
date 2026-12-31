// 마을 레벨과 작물 도감. 규칙과 숫자는 모두 여기 있고 화면과 상관없이 돌아간다(tests/level.mjs). 화면은 village.js
// 한입타운에서 하는 일마다 경험치가 쌓이고, 레벨이 오르면 새 작물과 장식이 열린다. 줄어드는 것은 없다
import {tr} from '../lang.js';
const int=(v,a,b,d=a)=>Number.isInteger(v)&&v>=a&&v<=b?v:d,has=(o,k)=>Object.hasOwn(o,k);
export const MAXLEVEL=20,GOLDPAY=5;
// 다음 레벨까지 모을 경험치. 1레벨은 20, 10레벨은 600쯤
export const needOf=l=>l>=MAXLEVEL?0:Math.round((14*l+4*l*l+2)/10)*10;
// 레벨이 오를 때 받는 동전
export const prizeOf=l=>l*50;
// 일마다 받는 경험치. 작물은 plan.js의 CROPS에 따로 있다
export const XP={fish:2,cook:6,serve:10,care:3,trade:12,water:4};
const luck=n=>{let a=Math.imul((n^n>>>15)>>>0,0x2c1b3c6d);a=Math.imul(a^a>>>12,0x297a2d39);return((a^a>>>15)>>>0)/4294967296};
// 황금 작물인지. 심은 시각과 자리로 정해져서 거두기 전에 새로고침해도 바뀌지 않는다
export const isGold=(t,x,y,p)=>luck(Math.floor(t/1000)*13+x*911+y*3571+77)<p;
// 황금을 모은 종류의 수마다 붙는 칭호. 선물은 plan.js의 THINGS에 gift(필요한 종류의 수)로 적혀 있다
export const TITLES=[[3,tr('황금 농부')],[5,tr('황금 박사')],[8,tr('황금 대장')]],titleOf=n=>TITLES.findLast(t=>n>=t[0])?.[1]||'';
// 레벨이 생기기 전부터 하던 사람은 넓힌 땅만큼 미리 올려 준다
export function readLevel(raw,land){const d=raw&&typeof raw=='object'?raw:null,l=int(d?.l,1,MAXLEVEL,1+land);return{l,x:int(d?.x,0,Math.max(0,needOf(l)-1),0)}}
// 도감: 작물마다 [거둔 수, 그 가운데 황금]
export function readBook(raw,crops){const b={};if(raw&&typeof raw=='object')for(const k in crops)if(has(raw,k)&&Array.isArray(raw[k])){const n=int(raw[k][0],0,1e6);if(n)b[k]=[n,int(raw[k][1],0,n,0)]}return b}
// 경험치를 더하고, 새로 오른 레벨들을 돌려준다
export function gain(v,n){const up=[];if(v.l>=MAXLEVEL)return up;v.x+=n;while(v.l<MAXLEVEL&&v.x>=needOf(v.l)){v.x-=needOf(v.l);v.l++;up.push(v.l)}if(v.l>=MAXLEVEL)v.x=0;return up}

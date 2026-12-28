// 게임 안에 떠 있는 아이템 방울. items.js의 그림을 그대로 쓰고 늘 카메라를 본다.
import {SIGN} from './lang.js';
import * as T from '../vendor/three.module.min.js';
import {ITEMS} from './items.js';
const RING={power:'#ffc62e',event:'#ff7a2e',bonus:'#fff',prank:'#a35cff'};
export function createBadges(id){const tx={};return(k,size=1.7)=>{
  if(!tx[k]){const x=ITEMS[id].find(i=>i.id==k),c=document.createElement('canvas');c.width=c.height=192;const g=c.getContext('2d'),t=tx[k]=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
    g.fillStyle='#ffffffe8';g.strokeStyle=RING[x.kind];g.lineWidth=13;g.beginPath();g.arc(96,96,86,0,7);g.fill();g.stroke();const im=new Image();im.onload=()=>{g.drawImage(im,36,36,120,120);t.needsUpdate=true};im.src='data:image/svg+xml,'+encodeURIComponent(x.icon)}
  const s=new T.Sprite(new T.SpriteMaterial({map:tx[k],transparent:true,depthWrite:false}));s.scale.setScalar(size);return s}}
// 곧 사라질 아이템 위에 뜨는 5, 4, 3, 2, 1. 게임을 가리지 않게 반투명하다
export const COUNT=5;
export function createCount(size=.8,op=.6){const tx=[],num=n=>{if(!tx[n]){const c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d');g.font=`76px ${SIGN},sans-serif`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=14;g.strokeStyle='#2b1512';g.strokeText(n,48,52);g.fillStyle='#fff';g.fillText(n,48,52);tx[n]=new T.CanvasTexture(c);tx[n].colorSpace=T.SRGBColorSpace}return tx[n]};
  return()=>{const s=new T.Sprite(new T.SpriteMaterial({transparent:true,depthWrite:false,opacity:op}));s.scale.setScalar(size);s.visible=false;s.show=left=>{const n=Math.ceil(left);s.visible=n>0&&n<=COUNT;if(s.visible&&s.n!=n){s.n=n;const first=!s.material.map;s.material.map=num(n);if(first)s.material.needsUpdate=true}};return s}}

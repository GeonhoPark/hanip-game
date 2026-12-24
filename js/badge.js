// 게임 안에 떠 있는 아이템 방울. items.js의 그림을 그대로 쓰고 늘 카메라를 본다.
import * as T from '../vendor/three.module.min.js';
import {ITEMS} from './items.js';
const RING={power:'#ffc62e',event:'#ff7a2e',bonus:'#fff',prank:'#a35cff'};
export function createBadges(id){const tx={};return(k,size=1.7)=>{
  if(!tx[k]){const x=ITEMS[id].find(i=>i.id==k),c=document.createElement('canvas');c.width=c.height=192;const g=c.getContext('2d'),t=tx[k]=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
    g.fillStyle='#ffffffe8';g.strokeStyle=RING[x.kind];g.lineWidth=13;g.beginPath();g.arc(96,96,86,0,7);g.fill();g.stroke();const im=new Image();im.onload=()=>{g.drawImage(im,36,36,120,120);t.needsUpdate=true};im.src='data:image/svg+xml,'+encodeURIComponent(x.icon)}
  const s=new T.Sprite(new T.SpriteMaterial({map:tx[k],transparent:true,depthWrite:false}));s.scale.setScalar(size);return s}}

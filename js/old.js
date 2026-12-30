// 오래된 휴대폰의 브라우저에 없는 기능을 채운다(크롬 85부터 96까지). index.html의 맨 위에서 모듈이 아닌 스크립트로 부른다. 확인은 tests/old.js
// 새 문법을 쓰면 예전 휴대폰에서는 파일을 읽지도 못하니, 함수만 여기서 채운다
{const put=(o,k,f)=>{if(!o[k])Object.defineProperty(o,k,{value:f,writable:true,configurable:true})},at=function(i){i=Math.trunc(i)||0;return this[i<0?this.length+i:i]};
for(const C of[Array,String,Object.getPrototypeOf(Uint8Array)])put(C.prototype,'at',at);
put(Object,'hasOwn',(o,k)=>Object.prototype.hasOwnProperty.call(o,k));
put(Array.prototype,'findLast',function(f,me){for(let i=this.length;i--;)if(f.call(me,this[i],i,this))return this[i]});
put(Array.prototype,'findLastIndex',function(f,me){for(let i=this.length;i--;)if(f.call(me,this[i],i,this))return i;return-1})}

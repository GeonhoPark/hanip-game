// 하루 방문과 플레이 수를 센다. 숫자만 하나씩 더하고, 누구인지는 보내지 않는다. 관리자 페이지(admin.html)가 보여준다.
// Realtime Database의 stats/<날짜 번호>에 둔다. 날짜 번호는 서울 날짜로 1970년 1월 1일부터 지난 날 수다
export const dayOf=t=>Math.floor((t+9*36e5)/864e5);
export function createStats({store,url,now=Date.now}){
  // 개발용 미리보기에서 실제 숫자를 올리지 않는다
  const on=!!url&&(!/^(localhost|127\.)/.test(location.hostname)||/^http:\/\/127\./.test(url));
  const hit=async(...keys)=>{if(!on)return false;try{return(await fetch(url.replace(/\?|$/,`/stats/${dayOf(now())}.json$&`)+(url.includes('?')?'&':'?')+'print=silent',{method:'PATCH',keepalive:true,body:JSON.stringify(Object.fromEntries(keys.map(k=>[k,{'.sv':{increment:1}}])))})).ok}catch{return false}};
  // 한 기기는 하루에 한 번만 센다. 처음 온 기기는 따로도 센다
  async function visit(){const d=String(dayOf(now()));if(!on||store.get('seen-day')==d)return;const fresh=!store.get('nick')&&!store.get('nick-was')&&!store.get('seen-day');if(await hit('visit',...fresh?['new']:[]))store.set('seen-day',d)}
  return{visit,played:(id,multi)=>hit('p-'+id,...multi?['multi']:[])}}

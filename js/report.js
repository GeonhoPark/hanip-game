// 휴대폰에서 난 오류를 모은다. 누구인지는 보내지 않는다: 닉네임, 계정, 방 번호, 친구 코드, 주소의 물음표 뒤는 뺀다.
// Realtime Database의 errors/<번호>에 둔다. 같은 오류는 번호가 같아서 한 칸에 횟수만 늘고, 칸은 4096개를 넘지 않는다.
// 모인 것은 tests에서 npm run errors로 본다. 인터넷이 끊겨 못 보낸 것은 저장해 두었다가 다음에 보낸다.
const LIMIT=5,json=s=>{try{const a=JSON.parse(s);return Array.isArray(a)?a:[]}catch{return[]}};
export const clean=s=>String(s??'').replace(/https?:\/\/[^\s/)]+/g,'').replace(/[?#][^\s:)]*/g,'').replace(/[\w.+-]+@[\w.-]+/g,'(메일)').replace(/visit-\w+|add-\w+/g,'').replace(/[\w-]{24,}/g,'(긴 글자)');
export const place=h=>/^#?(r\d+|multi)$/.test(h)?'room':h.replace(/^#/,'').split('-')[0].replace(/[^a-z]/g,'').slice(0,12)||'home';
export const slot=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.codePointAt(0),16777619);return((h^h>>>12^h>>>24)&4095).toString(16).padStart(3,'0')};
export const browser=ua=>[/(iPhone|iPad|Android|Mac|Windows)/.exec(ua)?.[1],/(?:iPhone OS|CPU OS|Android) ([\d_.]+)/.exec(ua)?.[1],/(KAKAOTALK|NAVER|SamsungBrowser|CriOS|Chrome|Version)\/?[ ]?([\d]+)?/i.exec(ua)?.slice(1,3).join(' ')].filter(Boolean).join(' ').slice(0,60);
const NOISE=/ResizeObserver loop|^Script error|AbortError|NotAllowedError|popup-closed|cancelled-popup/;
export function createReport({store,url,at=()=>location.hash}){
  const seen=new Set();let sending=null;const read=()=>json(store.get('errs')).slice(0,LIMIT);
  async function version(){try{return(await caches.keys()).find(k=>k.startsWith('hanip-'))?.slice(6)||''}catch{return''}}
  const send=()=>sending??=(async()=>{for(const x of read()){
      const r=await fetch(url.replace(/\?|$/,`/errors/${x.id}.json$&`)+(url.includes('?')?'&':'?')+'print=silent',{method:'PATCH',body:JSON.stringify({...x.d,n:{'.sv':{increment:1}},t:{'.sv':'timestamp'}})});
      if(!r.ok)return;store.set('errs',JSON.stringify(read().filter(y=>y.id!=x.id)))}})().catch(()=>{}).finally(()=>{sending=null});
  function add(kind,e){if(!url)return;const m=clean([e?.status||e?.code||(e?.name!='Error'&&e?.name)||'',e?.message??e].filter(Boolean).join(' ')).slice(0,300);if(!m||NOISE.test(m+' '+(e?.name||'')))return;
    const s=clean(e?.stack).split('\n').filter(l=>/\.js/.test(l)).slice(0,6).map(l=>l.trim()).join('\n').slice(0,600),id=slot(kind+m+s.split('\n')[0]);if(seen.has(id)||seen.size>=20)return;seen.add(id);
    version().then(v=>{const l=read();if(l.length<LIMIT&&!l.some(x=>x.id==id))store.set('errs',JSON.stringify([...l,{id,d:{k:kind,m,s,p:place(at()),v,b:browser(navigator.userAgent),o:navigator.onLine}}]));return send()})}
  addEventListener('error',e=>{if(e.error||e.message&&(!e.filename||e.filename.startsWith(location.origin)))add('error',e.error||e.message)});
  addEventListener('unhandledrejection',e=>add('promise',e.reason));
  addEventListener('online',send);setTimeout(send,6000);return add}

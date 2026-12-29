// 개발용 미리보기. 실제 순위와 방에는 연결하지 않는다.
//   npm run dev        혼자 하기만 (순위는 이 브라우저 안에서만)
//   npm run dev:multi  시험용 Firebase를 함께 띄워 친구와 함께까지
const http=require('http'),fs=require('fs'),path=require('path'),W=path.resolve(__dirname,'..'),multi=process.argv.includes('--multi'),PORT=+process.env.PORT||8000;
const mt={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.mp4':'video/mp4','.jpg':'image/jpeg'};
const cfg=multi?`{apiKey:'fake',projectId:'demo-game',databaseURL:'http://127.0.0.1:9000?ns=demo-game-default-rtdb',authEmulator:'http://127.0.0.1:9099'}`:'null';
http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]),f=path.join(W,u=='/'?'index.html':u);if(!f.startsWith(W+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){r.writeHead(404);return r.end()}
  r.writeHead(200,{'content-type':mt[path.extname(f)]||'text/plain','cache-control':'no-store'});r.end(u=='/js/config.js'?`export const firebase=${cfg};`:fs.readFileSync(f))}).listen(PORT,'127.0.0.1',()=>console.log(`http://localhost:${PORT} 에서 볼 수 있어요. 끝내려면 Ctrl+C`));

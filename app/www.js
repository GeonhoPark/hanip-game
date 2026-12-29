// 앱에 담을 게임 파일을 www에 모은다. 웹과 같은 파일이고, 글꼴만 앱 안의 것으로 바꾼다. viewport-fit=cover는 넣지 않는다(시계 줄 아래부터 그려야 게임 단추가 안 가려진다)
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process'),W=path.join(__dirname,'..'),OUT=path.join(__dirname,'www');
execFileSync(process.execPath,[path.join(W,'tests/pack.js'),'--check'],{stdio:'inherit'});
fs.rmSync(OUT,{recursive:true,force:true});
const put=f=>{const to=path.join(OUT,f);fs.mkdirSync(path.dirname(to),{recursive:true});fs.copyFileSync(path.join(W,f),to)};
for(const f of Object.keys(JSON.parse(fs.readFileSync(path.join(W,'files.json'))).files))if(f!='/')put(f.slice(1));
for(const f of['files.json','privacy.html','terms.html','privacy_ja.html','terms_ja.html','manifest.webmanifest','manifest_ja.webmanifest','icons/192.png','icons/180.png'])put(f);
// 게임을 고르는 창의 영상. 웹은 볼 때만 받아서 파일 목록에는 없다
for(const f of fs.readdirSync(path.join(W,'art')))if(f.endsWith('.mp4'))put('art/'+f);
const html=fs.readFileSync(path.join(W,'index.html'),'utf8');
// 글꼴도 앱에 담은 것을 쓴다. 그래야 인터넷이 없어도 똑같이 보인다
fs.cpSync(path.join(__dirname,'fonts'),path.join(OUT,'fonts'),{recursive:true});
const page=html.replace(/<link rel="preconnect"[^>]*>\n/,'').replace(/<link rel="stylesheet" href="https:\/\/fonts[^>]*>/,'<link rel="stylesheet" href="fonts/fonts.css">').replace(/ https:\/\/fonts\.[a-z.]+/g,'');
if(/fonts\.g/.test(page))throw new Error('index.html의 글꼴 줄이 바뀌었어요');
fs.writeFileSync(path.join(OUT,'index.html'),page);

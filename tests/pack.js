// 파일 목록(files.json)과 index.html의 미리 받기 줄을 채운다. node pack.js는 고치고, node pack.js --check는 맞는지만 본다
const fs=require('fs'),path=require('path'),{createHash}=require('crypto'),W=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(W,f));
const hash=b=>createHash('sha256').update(b).digest('hex').slice(0,16);
const walk=d=>fs.readdirSync(path.join(W,d),{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):path.join(d,e.name));
// 처음 화면에 늘 쓰이는 코드. app.js가 부르는 것과, 홈의 캐릭터가 쓰는 것
function first(f,s=new Set()){if(s.has(f))return s;s.add(f);for(const m of String(read(f)).matchAll(/(?:^|[;\n])\s*(?:import|export)\b[^'"();]*?from\s*['"](\.[^'"]+)['"]/g))first(path.join(path.dirname(f),m[1]),s);return s}
function pack(){const pre=[...first('js/lobby.js',first('js/app.js'))].filter(f=>f!='js/app.js').map(f=>`<link rel="modulepreload" href="${f}">`).join('');
  const html=String(read('index.html')).replace(/(<!--first-->)[^]*?(<!--\/first-->)/,`$1${pre}$2`);
  const files=[...fs.readdirSync(W).filter(f=>f.endsWith('.css')),...walk('js'),...walk('games'),...walk('art'),...walk('vendor')].filter(f=>/\.(css|js|webp)$/.test(f)&&!['js/moved.js','js/admin.js','js/watch.js'].includes(f)).sort();
  const list={'/':hash(html),...Object.fromEntries(files.map(f=>['/'+f,hash(read(f))]))},v=hash(JSON.stringify(list)).slice(0,8);return{html,v,list,json:JSON.stringify({v,files:list})+'\n'}}
module.exports={pack,hash};
if(require.main===module){const p=pack(),had=f=>{try{return String(read(f))}catch{return''}},same=had('index.html')==p.html&&had('files.json')==p.json;
  if(process.argv.includes('--check')){console.log(same?'ok   파일 목록이 맞음':'FAIL 파일 목록이 예전 것이에요. npm run pack을 해주세요');process.exit(same?0:1)}
  fs.writeFileSync(path.join(W,'index.html'),p.html);fs.writeFileSync(path.join(W,'files.json'),p.json);console.log('버전',p.v,Object.keys(p.list).length+'개 파일')}

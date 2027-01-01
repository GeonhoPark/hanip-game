// 번역이 빠짐없는지. 코드의 tr(...)에서 한국어를 모아 js/lang/ja.js와 견준다. 화면을 열지 않는다
//  node lang.js          시험
//  node lang.js --todo   아직 번역하지 않은 글을 파일별로 보여준다
const cp=require('child_process'),fs=require('fs'),path=require('path'),W=path.join(__dirname,'..');
// 코드를 정확히 읽으려고 노드 안에 들어 있는 해석기를 쓴다(따로 설치하지 않는다)
if(!process.execArgv.includes('--expose-internals')){process.exit(cp.spawnSync(process.execPath,['--expose-internals',__filename,...process.argv.slice(2)],{stdio:'inherit',env:{...process.env,NODE_OPTIONS:''}}).status)}
const ac=require('internal/deps/acorn/acorn/dist/acorn'),H={test:s=>/[가-힣ㄱ-ㅎ]/.test(s.replace(/가-힣/g,''))}; // 글자 범위를 적은 것은 글이 아니다
// 관리자 화면, 비속어 사전, 이사 안내는 번역하지 않는다
const SKIP=/^js\/(admin|admin-open|watch|badwords|moved|sky|tongue|cover|lang)\.js$|^js\/lang\//;
const walk=d=>fs.readdirSync(path.join(W,d),{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(d+'/'+e.name):d+'/'+e.name);
const found=new Map(),raw=[],/* josa(이름)을 넣는 자리: [글, 몇 번째] */josa=[],add=(k,f)=>{if(H.test(k)&&!found.has(k))found.set(k,f)};
for(const f of [...walk('js'),...walk('games')].filter(f=>f.endsWith('.js')&&!SKIP.test(f)).sort()){const s=fs.readFileSync(path.join(W,f),'utf8'),a=ac.parse(s,{ecmaVersion:'latest',sourceType:'module',locations:true});
  const go=(x,p)=>{if(!x||typeof x!='object')return;if(Array.isArray(x))return x.forEach(y=>go(y,p));if(!x.type)return;
    if(x.type=='TaggedTemplateExpression'&&x.tag.name=='tr'){x.quasi.expressions.forEach((e,i)=>{if(e.type=='CallExpression'&&e.callee.name=='josa')josa.push([x.quasi.quasis.map(q=>q.value.cooked).reduce((r,q,i)=>r+'{'+(i-1)+'}'+q),i])});add(x.quasi.quasis.map(q=>q.value.cooked).reduce((r,q,i)=>r+'{'+(i-1)+'}'+q),f);go(x.quasi.expressions,x);return}
    if(x.type=='TaggedTemplateExpression'&&x.tag.name=='korean')return;
    if(x.type=='CallExpression'&&['tr','later'].includes(x.callee.name)){const l=x.arguments[0];if(l.type=='Literal')add(l.value,f);else go(l,x);return}
    if(x.type=='CallExpression'&&(x.callee.object?.name=='console'||x.callee.name=='korean'))return;
    if(x.type=='Literal'&&typeof x.value=='string'&&H.test(x.value)||x.type=='TemplateLiteral'&&x.quasis.some(q=>H.test(q.value.cooked)))raw.push(f+':'+x.loc.start.line+' '+s.slice(x.start,x.end).slice(0,60));
    for(const k in x)if(k!='type'&&k!='loc')go(x[k],x)};go(a,{})}
// index.html에 바로 적힌 글
const body=fs.readFileSync(path.join(W,'index.html'),'utf8').split('<body>')[1].replace(/<!--[^]*?-->/g,'');for(const m of body.matchAll(/>([^<]+)<|(?:aria-label|placeholder|alt)="([^"]+)"/g))add((m[1]||m[2]).trim(),'index.html');
(async()=>{const ja=fs.existsSync(path.join(W,'js/lang/ja.js'))?(await import(path.join(W,'js/lang/ja.js'))).default:{},todo=[...found].filter(([k])=>!(k in ja));
  if(process.argv.includes('--todo')){let last='';for(const[k,f]of todo){if(f!=last)console.log('## '+(last=f));console.log(k.replace(/\n/g,'\\n'))}return}
  let bad=0;const o=(n,l)=>{if(l.length)bad++;console.log(l.length?'FAIL':'ok  ',n,...l.length?[l.length+'개',l.slice(0,8)]:[])},holes=s=>[...s.matchAll(/\{\d+\}/g)].map(m=>m[0]).sort().join();
  console.log('ok   글',found.size+'개');o('tr로 감싸지 않은 한국어 없음',raw);o('모두 일본어로 번역함',todo.map(x=>x[0]));o('쓰지 않는 번역 없음',Object.keys(ja).filter(k=>!found.has(k)));
  // 값이 들어갈 자리. 한국어 조사 때문에 둔 자리처럼 일본어에 필요 없으면 {-1}로 적어 뺐다고 알린다
  // josa는 일본어에서도 を, が를 붙여 준다. 번역에 또 적으면 두 번 나온다
  o('조사가 두 번 나오지 않음',josa.filter(([k,i])=>new RegExp(`\\{${i}\\}[をがはと]`).test(ja[k]||'')).map(x=>ja[x[0]]));
  o('값이 들어갈 자리가 같음',Object.entries(ja).filter(([k,v])=>holes(k)!=holes(v)).map(x=>x[1]));o('번역에 한글이 남지 않음',Object.entries(ja).filter(([k,v])=>H.test(v)).map(x=>x[1]));
  // 약관과 개인정보 안내도 항목 수가 같아야 한다. 한국어를 고치면 일본어도 고친다
  const count=f=>{const t=fs.readFileSync(path.join(W,f),'utf8');return['h2','p','li','tr'].map(x=>t.split('<'+x).length).join()};for(const f of['privacy','terms'])o(f+' 일본어 문서의 항목이 같음',count(f+'.html')==count(f+'_ja.html')?[]:[count(f+'.html'),count(f+'_ja.html')]);
  process.exit(bad?1:0)})();

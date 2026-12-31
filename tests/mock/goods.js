// 별사탕으로 사는 카트와 집의 그림(art/g_*.webp)을 만든다: node mock/goods.js
const fs=require('fs'),path=require('path'),{launch,srv,U}=require('../helper.js');
(async()=>{const b=await launch(),p=await b.newPage();p.on('pageerror',e=>{console.log('ERR',e.stack);process.exit(1)});await p.goto(U+'tests/mock/goods.html');await p.waitForFunction(()=>window.out,null,{timeout:90000});
const o=await p.evaluate(()=>window.out);for(const k in o)fs.writeFileSync(path.join(__dirname,'../../art',k+'.webp'),Buffer.from(o[k].split(',')[1],'base64'));console.log(Object.keys(o).length,'장');await b.close();srv.close()})().catch(e=>{console.log(e.message);process.exit(1)});

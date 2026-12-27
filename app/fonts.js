// 앱에 담을 글꼴을 구글 글꼴에서 받는다(둘 다 OFL이라 앱에 담아도 된다). index.html의 글꼴을 바꿨을 때만 다시 한다. node fonts.js
const fs=require('fs'),path=require('path'),OUT=path.join(__dirname,'fonts');
(async()=>{const url=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8').match(/https:\/\/fonts\.googleapis\.com\/css2[^"]+/)[0].replaceAll('&amp;','&');
  let css=await(await fetch(url,{headers:{'user-agent':'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36'}})).text();
  fs.rmSync(OUT,{recursive:true,force:true});fs.mkdirSync(OUT);const all=[...new Set(css.match(/https:\/\/fonts\.gstatic\.com\/[^)]+/g))],todo=all.map((u,i)=>[u,i+'.woff2']);let size=0;
  await Promise.all(Array.from({length:8},async()=>{let t;while(t=todo.shift()){const r=await fetch(t[0]);if(!r.ok)throw new Error(t[0]);const b=Buffer.from(await r.arrayBuffer());size+=b.length;fs.writeFileSync(path.join(OUT,t[1]),b)}}));
  all.forEach((u,i)=>{css=css.replaceAll(u,i+'.woff2')});fs.writeFileSync(path.join(OUT,'fonts.css'),css);console.log(all.length+'개',(size/1e6).toFixed(1)+'MB')})();

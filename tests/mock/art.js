// 시안에 쓸 그림을 만든다: node mock/art.js → tests/mock/art/*.webp
const fs=require('fs'),path=require('path'),{launch,srv,U,OUT}=require('../helper.js');
(async()=>{const b=await launch(),p=await(await b.newContext({viewport:{width:900,height:900}})).newPage();p.on('pageerror',e=>console.log('ERR',e.stack));await p.goto(U+'tests/mock/art.html');await p.waitForFunction(()=>window.out,null,{timeout:120000});const o=await p.evaluate(()=>window.out),D=path.join(__dirname,'art');let n=0;for(const[k,v]of Object.entries(o)){const d=Buffer.from(v.split(',')[1],'base64');n+=d.length;fs.writeFileSync(path.join(D,k+'.webp'),d)}
console.log(Object.keys(o).length,'장',Math.round(n/1024)+'KB');
// 한눈에 보는 그림
await p.setContent('<body style="margin:0;background:#fffef8;width:1200px">'+Object.keys(o).map(k=>`<img src="${o[k]}" height="${k[0]=='i'?96:k[0]=='f'?90:210}" style="margin:3px">`).join(''));await p.waitForTimeout(500);await p.setViewportSize({width:1200,height:1200});await p.screenshot({path:OUT+'art.png'});await b.close();srv.close()})().catch(e=>{console.log(e.message);process.exit(1)});

// 시험을 두 개씩 나란히 돌리고 실패를 모아 보여준다. node run.js solo|multi
// 앞에 LOOK=rich나 LOOK=basic을 붙이면 그래픽을 고정한다
const {spawn}=require('child_process');const G='tofu egg kimbap pancake tteok shrimp mandu fridge chef'.split(' '),ALL=[...G,'pang','tok'];
const SETS={
 solo:[['site.mjs'],['words.mjs'],['watch.mjs'],['back.js'],['app.js'],['pack.js','--check'],['login.mjs'],['farm.mjs'],['sea.mjs'],['items.mjs'],['titles.mjs'],['look.mjs'],['pang.mjs'],['tok.mjs'],['effects.js'],['settings.js'],['fit.js',...G.slice(0,3)],['fit.js',...G.slice(3,6)],['fit.js',...ALL.slice(6)],['ranking.js'],['sync.js',...G.slice(0,3)],['sync.js',...G.slice(3,6)],['sync.js',...G.slice(6)],['solo.js','nav'],['solo.js','hub','logic'],['solo.js','nick'],['solo.js','online'],['solo.js','tut_tofu','tut_egg','tut_kimbap','tut_pancake'],['solo.js','tut_tteok','tut_shrimp','tut_mandu','tut_fridge','tut_chef','tut_pang','tut_tok'],['touch.js'],['pang.js'],['tok.js'],['music.js'],['moved.js'],['offline.js','a'],['offline.js','b'],['home.js'],['mid.js'],['farm.js'],['sea.js']],
 multi:[['room-rules.mjs'],['error-rules.mjs'],['rank-rules.mjs'],['rank-list.mjs'],['friend-rules.mjs'],['name-rules.mjs'],['friends.js'],['account.js'],['admin.js'],['lobby.js','lobby'],['lobby.js','drop'],['version.js'],['yard.js'],['roomfit.js'],['duel.js'],['guard.js'],...G.map(g=>['crowd.js',g])]};
// ONLY=account,duel 처럼 주면 그 시험만 다시 돌린다
// 방 시험은 그래픽과 상관없으니 가볍게 돌리고, 고화질 여러 명은 여는 시간을 넉넉히 준다
const NEW={'crowd.js':{N:'3',LIM:'12',WAIT:'40000'},'yard.js':{LIM:'12'},'duel.js':{LIM:'40',LOOK:'basic'},'lobby.js':{LOOK:'basic'},'guard.js':{LOOK:'basic'},'version.js':{LOOK:'basic'},'roomfit.js':{LOOK:'basic'}},BAD=/\bFAIL\b|\bBAD\b|\bDIFF\b|same result:? false|^bad [1-9]/m;
const one=a=>new Promise(done=>{let o='';const p=spawn(process.execPath,a,{cwd:__dirname,env:{...process.env,...NEW[a[0]]}}),t=setTimeout(()=>{o+='\nFAIL 시간 초과';p.kill()},180000);p.stdout.on('data',d=>o+=d);p.stderr.on('data',d=>o+=d);p.on('close',c=>{clearTimeout(t);const ok=c===0&&o.trim()&&!BAD.test(o);console.log((ok?'통과  ':'실패  ')+a.join(' '));if(!ok)console.log(o.slice(0,2500));done(ok)})});
(async()=>{const set=SETS[process.argv[2]];if(!set)throw new Error('solo 또는 multi를 적어 주세요');
 // 규칙 시험은 빈 저장소에서 차례로 해야 한다
 let ok=true;const q=set.filter(a=>!process.env.ONLY||process.env.ONLY.split(',').some(k=>a.join(' ').startsWith(k)));while(q[0]?.[0].endsWith('.mjs'))ok=await one(q.shift())&&ok;await Promise.all([0,1].map(async()=>{let a;while(a=q.shift())ok=await one(a)&&ok}));console.log(ok?'\n모두 통과했어요':'\n실패한 시험이 있어요');process.exit(ok?0:1)})();

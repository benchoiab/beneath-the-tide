import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

function open(save=null) {
  let json=save;
  const ctx={window:{},localStorage:{getItem:()=>json,setItem:(_,v)=>{json=v;}}};
  const src=['story','progress','chapters'].map(f=>readFileSync(new URL('../Game/'+f+'.js',import.meta.url),'utf8')).join('\n');
  const {C,P,T}=runInNewContext(src+'\n;({C:TideChapters,P:TideProgress,T:TideStory})',ctx);
  const read=()=>{const s=P.read();C.restore(s);return s;};
  return {C,P,T,read};
}
// Replay the actual player inputs, not the stored puzzle solutions.
const moves={
 boxes:'0247',laces:'0125846',pegs:'31042',washload:'01 12 20 12 01 12 20',mat:'5171',rap:'10010',buzzer:'305417',
 ball:'1001',ring:'503',face:'213',first:'2',hose:'112',breath:'0110',second:'0',boat:'630147852',cross:'02120212',
 rice:'01 12 20 12 20 12 01 12 20',steam:'10201',sleeve:'2584630',mirror:'31024',machine:'549',bag:'024',stars:'012345678',pillow:'12',
 chart:'1302',ringbuoy:'036741258',valves:'205',pipe:'0112',chairs:'03458',board:'230',hatch:'240',wick:'001000',mike:'121',
 harbour:'010011',pendulum:'31747',receipt:'021',line:'221',lamp:'0001',hand:'121'
};
function input(C,p,w,move) {
  const play=(n,row)=>assert.equal(C.move(p,w,n,row),'',p.id);
  [...move.replaceAll(' ','')].forEach((n,i)=>{
    if(p.type==='wheel'||p.type==='pipes'){for(let k=0;k<Number(n);k++)play(i,1);}
    else play(Number(n),i);
    if(p.type==='pour')assert.equal(w.a.reduce((a,b)=>a+b),p.cups[0]);
  });
}
test('舊版結局紀錄會保留，接駁到覆寫室電話',()=>{
 const {C,P,read}=open({version:2,audited:true,spliced:true,gate:true,echo:true,ending:'release',endings:['release']});
 const s=read();
 assert.equal(s.ending,null);assert.equal(s.room,'archive');assert.deepEqual([...s.endings],['release']);
 assert.equal(C.job(s).key,'phone');assert.ok(!P.canChoose(s,'seal'));
 assert.ok(C.next(s));assert.equal(s.voyage.step,0);assert.equal(s.voyage.chapter,2);
});
for(const secret of [false,true])test(secret?'由電話到暗房，三種結局都可回帶':'略過暗房，先到結局再返轉頭',()=>{
 const {C,P,T,read}=open();let s=read();
 assert.equal(C.next(s),false);assert.equal(C.jump(s,6),false);
 Object.assign(s,{started:true,audited:true,spliced:true,gate:true,echo:true});
 for(let n=2;n<=6;n++){
   assert.ok(C.next(s));assert.equal(C.next(s),false);
   assert.equal(s.voyage.chapter,n);
   for(const p of Object.values(C.puzzles).filter(p=>p.chapter===n&&(secret||!p.optional))){
     let v=s.voyage;
     assert.equal(C.blocked(v,p),undefined,p.id);
     v.art=p.art;
     assert.ok(C.rooms[p.art].slice(1).find(([id])=>C.point(v,id)===p.id),'reachable '+p.id);
     v.focus=p.id;const w=v.work[p.id]=C.make(p);
     if(p.type!=='read'){
       assert.ok(!C.solve(s,p.id),'wrong input '+p.id);
       for(const h of C.job(s).hints)assert.ok(h?.length,p.id);
       if(p.use){assert.ok(C.puzzles[p.use].take);w.fitted=true;}
       input(C,p,w,moves[p.id]);
     }
     assert.ok(P.write(s));s=read();assert.equal(s.voyage.focus,p.id);
     assert.ok(C.solve(s,p.id),'solve '+p.id+' tried '+s.voyage.work[p.id].a.join(''));
     assert.ok(!C.solve(s,p.id));assert.ok(s.notes.includes(p.id));
     assert.ok(T.entries[p.id].lines.length);
     if(p.id!=='hand')assert.ok(!P.canChoose(s,'release'));
   }
   assert.equal(C.target(s.voyage),undefined);
 }
 assert.ok(P.choose(s,'seal'));assert.ok(P.choose(s,'release'));
 assert.equal(P.choose(s,'redact'),secret);
 assert.ok(C.jump(s,5));
 if(!secret)assert.equal(C.target(s.voyage,true).id,'hatch');
 assert.ok(C.jump(s,6));assert.ok(s.voyage.done.hand);
 assert.equal(s.endings.length,secret?3:2);
});
test('所有場景有本機圖，同一章冇不可達嘅道具',()=>{
 const {C}=open();
 for(const [art,[name,...points]] of Object.entries(C.rooms)){
   assert.ok(existsSync(new URL('../Game/assets/'+art+'.jpg',import.meta.url)),name);
   for(const [id,x,y] of points){assert.ok(C.title(id),id);assert.ok(x>0&&x<100&&y>0&&y<100);}
 }
 assert.equal(C.chapters.length-1,6);
 assert.equal(Object.values(C.puzzles).filter(p=>p.type!=='read').length,Object.keys(moves).length);
});

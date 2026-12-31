import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const source=f=>readFileSync(new URL('../Game/'+f,import.meta.url),'utf8');
const names=[...source('index.html').matchAll(/script defer src="([^"?]+)/g)].map(m=>m[1]);

// Exercise the real data, room and device renderers without touching a browser save.
function start() {
  let stored=null;
  const stub={clientWidth:390,clientHeight:720,addEventListener(){},querySelector(){return null;}};
  const ctx={document:{addEventListener(){},documentElement:{},getElementById:()=>stub},
    ResizeObserver:class{observe(){}},window:{addEventListener(){}},matchMedia:()=>({matches:true}),
    localStorage:{getItem:()=>stored,setItem:(_,json)=>{stored=json;}}};
  const program=names.filter(f=>f!=='game.js').map(source).join('\n');
  const data=runInNewContext(program+`
    const s=TideProgress.fresh(), v=TideChapters.restore(s);
    const api={state:()=>s,save:()=>{},selected:()=>null,render:()=>{},announce:()=>{}};
    ({s,v,C:TideChapters,S:TideStory,P:TideProgress,L:TideLang,book:TideClues,room:createVoyage(api),first:createOffice(api)})
  `,ctx);
  return data;
}
const checkEnglish=(html,id)=>assert.deepEqual(html.replaceAll('廣東話','').match(/[\p{Script=Han}]+/gu)||[],[],id);
test('English and Cantonese views keep one set of IDs, goals, notes and save data',()=>{
  const {C,P,S,L,s,v,room,first}=start();
  const originals=JSON.stringify(S.entries);
  s.language='en';L.set(s.language);
  checkEnglish(L.markup(first.cover()),'cover');
  for(const wall of S.rooms[0].walls){
    for(const detail of ['',...wall.objects]){
      for(const phase of ['present','submerged']){
        s.phase=phase;
        Object.assign(s.office,{detail,wall:wall.id,folded:true,turns:4});
        checkEnglish(L.markup(first.stage()),detail||wall.id);
      }
    }
  }
  checkEnglish(JSON.stringify([S.hints,S.entries,S.routes,S.endings,S.items,S.places]),'English story');
  v.furthest=6;
  for(let n=2;n<=6;n++){
    C.jump(s,n,true);
    checkEnglish(L.markup(room.stage()),'intro '+n);
    v.step=-1;
    for(const p of Object.values(C.puzzles).filter(p=>p.chapter===n)){
      v.art=p.art;v.frame=0;v.focus='';
      checkEnglish(L.markup(room.stage()),'room '+p.art);
      v.focus=p.id;
      const w=v.work[p.id]=C.make(p);
      if(p.type!=='read'){
        assert.ok(p.brief&&p.clue&&p.solution,p.id);
        checkEnglish(L.markup(room.stage()),p.id+' unfitted');
        w.fitted=true;
        checkEnglish(L.markup(room.stage()),p.id+' device');
        checkEnglish(JSON.stringify(C.job(s)),'hints '+p.id);
        w.a=[...p.goal].map(Number);
      }
      const before=JSON.stringify(s);
      L.set('yue');
      assert.ok(p.result&&p.result.length<=32,p.id);
      assert.equal(JSON.stringify(s),before);
      L.set('en');
      assert.ok(C.solve(s,p.id),p.id);
      assert.ok(p.result&&p.result.length<=65,p.id);
      const page=L.markup(room.stage());
      checkEnglish(page,p.id+' discovery');
      assert.equal((page.match(/<p>/g)||[]).length,1);
    }
  }
  assert.ok(P.write(s));assert.equal(P.read().language,'en');
  assert.equal(P.fresh(s).language,'en');
  L.set('yue');
  assert.equal(JSON.stringify(S.entries),originals);
  assert.equal(C.number(2),'第二章');
});
test('Old saves default to Cantonese and preserve partial device progress when switching',()=>{
  const {s,P,C,L,v}=start();
  delete s.language;
  v.furthest=2;C.jump(s,2);
  v.done.boxes=true;v.focus='laces';
  const w=v.work.laces=C.make(C.puzzles.laces);
  C.move(C.puzzles.laces,w,0);C.move(C.puzzles.laces,w,1);
  P.write(s);
  const saved=P.read();
  assert.equal(saved.language,'yue');
  saved.language='en';L.set(saved.language);
  P.write(saved);
  const loaded=P.read();C.restore(loaded);
  assert.equal(loaded.voyage.focus,'laces');
  assert.deepEqual([...loaded.voyage.work.laces.a],[0,1]);
  assert.equal(loaded.language,'en');
});
test('The envelope and stitch sketches follow exactly the same holes as the puzzles',()=>{
  const {book,C,L}=start();
  L.set('en');
  for(const [from,to] of Object.entries({boxes:'laces',rice:'sleeve',boat:'boat',ringbuoy:'ringbuoy'})){
    const expected=[...C.puzzles[to].goal].map(i=>Number(i)+1).join(' → ');
    assert.ok(book.picture(from).includes(expected),from);
  }
});

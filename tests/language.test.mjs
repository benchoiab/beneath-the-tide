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
    ({s,v,C:TideChapters,S:TideStory,P:TideProgress,L:TideLang,book:TideClues,R:TideRoom,room:createVoyage(api),first:createOffice(api)})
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
      assert.doesNotMatch(page,/class="(?:bench|gadget|workplane|letter)\b|<dialog/);
      assert.ok(page.includes(p.result),p.id+' in-scene caption');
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
test('The first chapter can be played on the painted mechanisms in both languages',()=>{
  for(const lang of ['yue','en']){
    const {s,v,R,L,P,room}=start();
    s.language=lang;L.set(lang);
    let held;
    const api={announce(){},selected:()=>held,select:id=>held=id};
    Object.assign(s,{machine:true,echo:true,phase:'submerged',room:'stairs'});
    s.office.turns=4;
    for(const id of ['gauge','gate','speaker','splicer','patch','drawer']){
      if(id==='splicer')s.room='archive';
      const w=v.work[id]={a:[]};
      v.focus=id;
      const draw=()=>L.markup(room.stage());
      const html=draw();
      assert.ok(html.includes('inlay part-'+id),id);
      assert.doesNotMatch(html,/<dialog|class="(?:gadget|bench|workplane|letter)\b/);
      if(lang==='en')checkEnglish(html,id);
      const tap=k=>R.operate(s,id,w,k,api);
      if(id==='gauge'){assert.ok(html.includes('5.1 m'));continue;}
      if(id==='gate'){
        for(const wrong of ['roof','stall','stairs'])tap(wrong);
        assert.ok(!s.gate);assert.equal(w.a.length,0);
        for(const k of ['laundry','stall','stairs'])tap(k);
      }
      if(id==='speaker'){tap('speaker');assert.equal(held,'tape');}
      if(id==='splicer'){
        tap('load');assert.equal(held,null);assert.ok(s.loaded);
        assert.match(draw(),/torn-tape/);
        for(const k of ['start','switch','return','sign'])tap(k);
      }
      if(id==='patch'){
        tap('B');tap('17');tap('rang');assert.equal(s.audited,false);
        assert.equal(w.a.join('/'),'B/17');
        assert.ok(P.phase(s,'present'));assert.match(draw(),/class="cord"/);
        tap('silent');assert.ok(P.phase(s,'submerged'));
      }
      if(id==='drawer')for(const k of ['shore','stair','lamp'])tap(k);
      assert.ok(R.complete(s,id),id);
    }
    assert.ok(s.audited&&s.mandate);
  }
});
test('The notice, water equation and torn plan each identify exactly one answer',()=>{
  const {C}=start(),lights=[],seats=[],pressure=[];
  for(let i=0;i<512;i++){
    const pattern=i.toString(2).padStart(9,'0'),a=[...pattern].map(Number);
    if([1,3,1].every((n,j)=>a[3*j]+a[3*j+1]+a[3*j+2]===n&&a[j]+a[j+3]+a[j+6]===n))lights.push(pattern);
    if(pattern.startsWith('1001')&&a.reduce((x,y)=>x+y)===5&&a.reverse().join('')===pattern)seats.push(pattern);
  }
  for(let a=0;a<10;a++)for(let b=0;b<10;b++)if(a+b===9&&a-b===5)pressure.push(''+a+b+(a-b));
  for(const [id,answers] of Object.entries({boxes:lights,chairs:seats,valves:pressure})){
    assert.deepEqual(answers,[C.puzzles[id].goal],id);
  }
});
test('The phone and tablet camera keeps every prop centre and both live mechanisms on screen',()=>{
  const {R}=start();
  for(const [W,H] of [[320,568],[375,812],[390,844],[844,390],[768,1024],[1180,820],[1440,900]]){
    for(const [id,[x,y]] of Object.entries(R.anchors)){
      const g=R.camera(W,H,'',id,50),X=g.offset+g.width*x/100,Y=g.top+g.height*y/100;
      assert.ok(X>0&&X<W&&Y>0&&Y<H,id+' '+W);
    }
    for(const [art,id] of [['mail','boxes'],['pump','valves']]){
      const [x,,span]=R.anchors[id],g=R.camera(W,H,art,'',50);
      const x0=g.offset+g.width*(x-span/2)/100,x1=x0+g.width*span/100;
      assert.ok(x0>=0&&x1<=W,id+' '+W);
    }
  }
});

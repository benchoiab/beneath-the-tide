import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

function openGame(existing = null) {
  let saved = existing;
  const env = {window:{},localStorage:{
    getItem: () => saved,
    setItem: (_, next) => { saved = next; },
  }};
  const src = ['story','progress'].map(f=>readFileSync(new URL('../Game/'+f+'.js',import.meta.url),'utf8')).join('\n');
  return runInNewContext(src + '\nTideProgress;',env);
}
test('舊存檔會保留銅柄、對讀機、已解鎖通路同結局', () => {
  for(const [machine,echo] of [[false,false],[true,false],[true,true]]){
    const p=openGame({version:1,started:true,cabinet:true,notes:['shiftLog','cabinet'],endings:['seal'],machine,echo});
    const state=p.read();
    assert.ok(state.office.opened && state.office.taken && state.office.folded);
    assert.equal(p.inventory(state).includes('handle'),!machine);
    assert.equal(state.office.doorOpen,echo);
    assert.equal(state.endings[0],'seal');
    assert.equal(state.office.turns, echo ? 4 : 0);
  }
});
test('解鎖、開門、拎柄同裝柄分別保存，各階段都有提示', () => {
  const p=openGame();
  let state=p.fresh();
  function step(key){
    assert.equal(p.write(state), true);
    state=p.read();
    assert.equal(p.objective(state).key,key);
  }
  assert.equal(p.solve(state,'safe','0313'),false);
  step('cabinet');
  assert.ok(p.solve(state,'safe','0317'));
  step('collect');
  assert.ok(!state.office.opened);
  state.office.opened=true;
  step('collect');
  assert.ok(!p.use(state,'handle','reader'));
  state.office.taken=true;
  step('reader');
  assert.ok(p.use(state,'handle','reader'));
  assert.ok(!p.use(state,'handle','reader'));
  step('submerged');
  state.office.turns=3;step('submerged');
  assert.ok(!p.phase(state,'submerged'));
  state.office.turns++;
  assert.ok(p.phase(state,'submerged'));
  step('count');
  assert.ok(!p.solve(state,'census','17'));
  assert.ok(p.phase(state,'present'));
  assert.ok(!p.solve(state,'census','18'));
  assert.ok(p.phase(state,'submerged'));
  assert.ok(p.solve(state,'census','18'));
  step('walk');
  state.office.crossed=true;
  step('gate');
  assert.ok(p.canEnter(state,'stairs'));
  assert.ok(p.solve(state,'gate',['laundry','stall','stairs']));
  assert.ok(p.canEnter(state,'archive'));
  assert.ok(p.collectTape(state));
  assert.ok(p.use(state,'tape','splicer'));
  assert.ok(p.solve(state,'splicer',['start','switch','return','sign']));
  assert.ok(p.solve(state,'patch',['B','17','silent']));
  assert.ok(!p.canChoose(state,'redact'));
  assert.ok(p.solve(state,'drawer',['shore','stair','lamp']));
  for(const outcome of ['seal','release','redact']) assert.ok(p.choose(state,outcome));
  assert.equal(state.endings.length,3);
});
test('重玩保留靜音選擇，清除今局物件狀態',()=>{
  const p=openGame();
  const state=p.fresh({sound:false});
  state.office.wiped=true;
  state.office.code='03';
  state.office.detail='safe';
  p.write(state);
  const reloaded=p.read();
  assert.equal(reloaded.office.code,'03');
  assert.equal(reloaded.office.detail,'safe');
  assert.ok(reloaded.office.wiped);
  const restart=p.fresh(reloaded);
  assert.equal(restart.sound,false);
  assert.equal(restart.office.wiped,false);
  assert.equal(restart.office.detail,'');
  assert.equal(restart.office.code,'');
});

function createVoyage(api) {
  const {word,t}=TideLang;
  let showClue=false;
  const C=TideChapters, S=api.state, V=()=>S().voyage;
  const {icon,series}=TideScenery, {save,render,announce}=api, play=TideSound.play;
  const root=document.getElementById('game');
  const ch=()=>C.chapters[V().chapter], artId=()=>V().chapter===1?S().room:V().art;
  const label=()=>C.number(V().chapter)+'　·　'+ch().name;
  const active=()=>!!root.querySelector('.voyage');
  let gesture,suppress=false,animation='',feedback='';
  const btn=(html,action,value='',cls='',attrs='')=>`<button data-action="${action}" data-value="${value}" class="${cls}" ${attrs}>${html}</button>`;
  const tool=(html,action,title,cls='',value='')=>btn(html,action,value,'room-tool '+cls,`aria-label="${title}"`);
  const artName=(art)=>C.rooms[art][0];
  function frames() {
    const v=V(), r=root.clientWidth/root.clientHeight;
    const narrow=r<1.19, phone=r<.77;
    if(v.chapter===1){
      const chain=narrow?[['stairs',16],['stairs',47],['stairs',84]]:[['stairs',50]];
      if(S().gate)chain.push(...(narrow?[['archive',22],['archive',57],['archive',82]]:[['archive',50]]));
      return chain;
    }
    return ch().rooms.flatMap(art=>{
      const range={gate:[50,77],sew:[49,83],desk:[50,30],door:[81]}[art];
      const x=phone&&range?range:narrow&&range?[(range[0]+range.at(-1))/2]:[50];
      return x.map(pos=>[art,pos]);
    });
  }
  function index(list){
    const candidates=list.map(([art],j)=>art===artId()?j:-1).filter(j=>j>=0);
    return candidates[Math.min(candidates.length-1,V().frame)]??0;
  }
  function look(dir) {
    const list=frames(),i=(index(list)+dir+list.length)%list.length;
    const [art,x]=list[i];return {art,x,frame:i-list.findIndex(([id])=>id===art)};
  }
  function update(fx='') {animation=fx;feedback='';announce('');save();render();}
  function observe(){
    const v=V(),art=artId();
    const lines={
      mail:['郵戳係聽日。','Tomorrow’s postmark.'], wash:['繩尾綁住隔籬座。','The line reaches the next block.'],
      gate:['有煎魚味。','Fried fish.'],loop:['我停咗，腳步聲冇停。','My footsteps keep walking.'],
      call:['電話冇駁線。','No cable.'],landing:['又係三樓。','Third floor. Again.'],
      kitchen:['阿雯最鍾意食魚腩。','She loves the belly of the fish.'],sew:['留多一寸。佢大得快。','An inch to grow into.'],
      bed:['冇衫改，都要踩空車氹佢瞓。','Even an empty sewing machine lulled her to sleep.'],
      deep:['冇氣泡。','No bubbles.'],pump:['多咗一個心跳。','Two heartbeats.'],
      hall:['又多咗張凳。','One more chair.'],secret:['條鯨同我一齊等。','The whale waits with me.'],
      window:['雨細咗。','The rain eases.'],desk:['壺蓋仲暖。','Still warm.'],door:['多咗幾粒鈕。','More buttons.'],vault:['鎖匙轉得郁。','The key turns.']
    }[art];
    if(!lines)return;
    const count=v.seen[art]||0;
    if(count%4===0)announce(t(...lines));v.seen[art]=count+1;save();
  }
  root.addEventListener('click',e=>{
    if(e.target.closest('.lens')&&!e.target.closest('button'))observe();
  });
  function turn(dir) {
    const v=V();if(v.focus||v.step>=0)return;
    if(artId()==='secret'){v.art='deep';v.frame=0;}
    else {
      const t=look(dir);v.frame=t.frame;
      if(v.chapter===1)S().room=t.art;
      else v.art=t.art;
    }
    play('turn',0,.63);update(dir>0?'pan-r':'pan-l');
  }
  function back(){
    const v=V();
    if(v.focus){v.focus='';update('away');return;}
    if(artId()==='secret')turn(-1);
  }
  function show(id) {
    const v=V(),p=C.puzzles[id];if(!p||p.art!==v.art)return;
    showClue=false;
    v.focus=id;
    if(!v.work[id])v.work[id]=C.make(p);
    if(p.type!=='read'&&v.work[id].fitted)C.solve(S(),id);
    if(p.type==='read')C.solve(S(),id);
    play(p.type==='read'?'page':p.type==='dial'?'radio':'open');
    update('toward');
  }
  function intro(){
    const v=V(), c=ch(), art=c.rooms[0];
    return `<section class="voyage between c${v.chapter}" aria-label="${label()}">
      <div class="inter-art" style="background-image:url('assets/${art}.jpg')"></div>
      <div class="inter-copy">
        <b>${C.number(v.chapter)} <i></i> ${c.time}</b>
        <h1>${c.name}</h1>
        <div class="script"><p class="speaking">${c.opening}</p></div>
        ${btn(c.enter,'v-talk','','enter-room')}
      </div>
      <div class="front-tools">${TideLang.toggle()}${audio()}</div></section>`;
  }
  const audio=()=>tool(icon(S().sound?'on':'off'),'audio',S().sound?t('關閉聲音','Mute'):t('開啟聲音','Sound on'),'sound-tool');
  function tools() {
    const v=V(),s=S(),art=artId(),atFirst=v.chapter===1;
    const turnBtn=d=>tool(icon(d<0?'left':'right'),'v-pan',(d<0?t('向左轉去','Turn left to '):t('向右轉去','Turn right to '))+artName(look(d).art),'turn turn-'+(d<0?'left':'right'),d);
    const backBtn=tool(icon('down'),'v-back','退後','retreat');
    let bottom='';
    if(atFirst){
      const wet=s.phase==='submerged';
      bottom=tool(`<i class="flip"></i>${wet?'沉夜':'今夜'}`,'phase',wet?'撥返今夜':'撥去沉夜','time-switch',wet?'present':'submerged')+
        `<div class="pocket">${TideProgress.inventory(s).map(id=>btn(TideStory.items[id].label,'item',id,'room-tool pocket-item',`aria-pressed="${api.selected()===id}"`)).join('')}</div>`;
    }
    const ready=atFirst?s.audited:v.done[ch().exit];
    if(ready&&!v.focus&&art!=='secret')bottom+=btn(atFirst?t('接電話','Answer'):v.chapter===6?t('交出檔案','File evidence'):t('去','')+C.number(v.chapter+1)+' ›','v-next','','room-tool passage');
    if(!v.focus&&!atFirst&&art!=='secret')bottom+=btn(artName(art)+(v.chapter===3?' · '+(v.done.second?3:v.done.first?2:1):''),'map','','room-tool street');
    return `<nav class="room-tools" aria-label="探索">
      ${tool(icon('journal')+'<span>手記</span>','fieldbook','打開手記同提示','notebook')}${audio()}
      ${v.focus||art==='secret'?backBtn:turnBtn(-1)+turnBtn(1)}${bottom}
    </nav>`;
  }
  function spots(art) {
    const v=V(),items=C.rooms[art].slice(1);
    return items.map(([original,x,y,w,h])=>{
      const id=C.point(v,original);if(!id)return '';
      const p=C.puzzles[id],done=v.done[id],need=p&&C.blocked(v,p);
      const blinking=(original==='first'&&v.done.ball)||(original==='hatch')||(id==='buzzer'&&!need)||(id==='lamp'&&!need);
      const glint=!done&&(!need||id==='first')?`<i class="fleck ${blinking?'signal':''}"></i>`:'';
      const attr=`style="left:${x}%;top:${y}%;width:${w}%;height:${h}%" aria-label="${C.title(id)}"`;
      return btn(glint,v.chapter===1?'inspect':'v-see',id,'tap-spot touch-prop',attr);
    }).join('');
  }
  function layer(art){
    const v=V(),d=v.done;
    let h='';
    if(v.chapter===3){
      if(art==='loop'){
        h+=`<i class="floor-number">3<i>F</i>${d.second?' ′′':d.first?' ′':''}</i>`;
        if(d.first)h+=`<div aria-hidden="true" class="steps">${series(d.second?7:4,i=>`<i style="--p:${i};--sign:${i%2?1:-1}"></i>`)}</div>`;
      }
      if(art==='call'&&d.hose&&!d.breath)h+='<i class="busy"></i>';
    }
    if(v.chapter===5)h+=`<div class="drift">${series(28,i=>`<i style="left:${(i*33.78)%100}%;animation-delay:-${i*.98}s;animation-duration:${5+i%7}s;width:${3+(i%5)*2}px"></i>`)}</div>`;
    if(v.chapter===6){
      if(art==='desk')h+=`<div class="last-clock">${TideScenery.dial()}</div><div class="lamplight ${d.line?'live':''}"></div>`;
      if(art==='window')h+=TideScenery.glass(true,false)+'<i class="distant-lamp"></i>';
    }
    if(art==='mail'&&d.boxes)h+=`<i class="letter-open"></i>`;
    if(art==='stairs'&&S().gate)h+='<i class="floor-light"></i>';
    return h;
  }
  function stage(){
    const v=V(),art=artId(),p=C.puzzles[v.focus],c=v.chapter;
    if(v.step>=0)return intro();
    const pass=v.done.second?3:v.done.first?2:1;
    const wet=c===1&&S().phase==='submerged';
    const stamp=artName(art)+(c===3?t('　／　第'+pass+'次',' / Pass '+pass):'');
    return `<section class="voyage c${c} ${c===3?'pass'+pass:''} ${wet?'high-tide':''} ${p?'closeup':''} ${animation}" aria-label="${label()}・${stamp}">
      <div class="room-fill" style="background-image:url('assets/${art}.jpg')"></div>
      <div class="lens"><div class="view">
        <img alt="" src="assets/${art}.jpg" class="wall-art" draggable="false">
        ${layer(art)}${!p?spots(art):''}
      </div></div>
      ${p?workbench(p):c===1||art==='secret'?`<div class="chapter-stamp">${stamp}</div>`:''}
      ${tools()}
    </section>`;
  }
  function layout(){
    const el=root.querySelector('.view');if(!el)return;
    const W=root.clientWidth,H=root.clientHeight,v=V();
    const width=Math.max(H*1.5,Math.min(W,H*1.57)), height=width/1.5;
    let x=look(0).x,y=50;
    if(artId()==='secret')x=50;
    const focus=C.rooms[artId()].slice(1).find(([id])=>C.point(v,id)===v.focus);
    if(focus){x=focus[1];y=focus[2];}
    const offset=width>W?Math.min(0,Math.max(W-width,W/2-width*x/100)):(W-width)/2;
    el.style.cssText=`width:${width}px;height:${height}px;top:${(H-height)/2}px;left:${offset}px;--u:${width/1536}px;transform-origin:${x}% ${y}%;`;
  }
  new ResizeObserver(layout).observe(root);
  function mounted(){
    animation='';
    if(!active())return;
    document.body.classList.add('immersed');
    layout();
    TideSound.place(artId(),V().focus,V().chapter===5||V().chapter===1&&S().phase==='submerged');
  }
  function workbench(p) {
    const v=V(),w=v.work[p.id],need=C.blocked(v,p),done=v.done[p.id];
    const finished=p.id===ch().exit;
    const read=done||need||!w.fitted;
    let html,actions;
    const close=btn(t('收起','Close'),'v-back','','screw-btn');
    if(done) {
      html=`<div class="evidence">${TideClues.picture(p.id,true)}<p>${p.result}</p>${p.take?`<strong>＋ ${p.take}</strong>`:''}</div>`;
      actions=(p.id==='hatch'?btn(t('入去','Enter'),'v-secret','','screw-btn confirm'):finished?btn(v.chapter===6?t('交出檔案','File evidence'):t('去','')+C.number(v.chapter+1),'v-next','','screw-btn confirm'):'')+close;
    } else if(need||!w.fitted){
      const item=C.puzzles[need||p.use];
      html=`<div class="evidence"><p>${need?'◇ '+artName(item.art)+' · '+item.name:p.brief}</p></div>`;
      actions=(need?'':btn(t('用','Use ')+item.take,'v-fit','','screw-btn confirm'))+close;
    } else {
      const source={laces:'boxes',sleeve:'rice',boat:'boat',ringbuoy:'ringbuoy',steam:'steam',valves:'valves',harbour:'harbour'}[p.id];
      const proof={boxes:'notice',mat:'pegs',rap:'washload',ball:'buzzer',face:'ring',breath:'hose',mirror:'sleeve',stars:'bag',chairs:'pipe',wick:'whale',lamp:'line',board:'machine'}[p.id];
      const peek=proof&&v.done[proof];
      const cue=source||(peek&&showClue?proof:'');
      const tools=btn('↺','v-zero','','screw-btn',`aria-label="${t('復位','Reset')}"`)+
        (['seq','thread','dial'].includes(p.type)?btn('↶','v-undo','','screw-btn',`aria-label="${t('退一格','Undo')}"`):'')+
        (peek?btn('◈','v-clue','','screw-btn',`aria-pressed="${showClue}" aria-label="${t('翻睇線索','Show clue')}"`):'')+
        btn('?','hint','','screw-btn',`aria-label="${t('提示','Hint')}"`);
      html=`<div class="inscription">${p.brief}${cue?TideClues.picture(cue,true):''}</div><div class="fixture">${mechanism(p,w)}</div>`;
      actions=tools;
    }
    return `<div class="bench"><article class="gadget ${read?'letter':'box'} model-${p.type} object-${p.id}" aria-label="${p.name}">
       <header><h2>${p.name}</h2></header>
       ${html}<footer><output aria-live="polite">${feedback}</output><div>${actions}</div></footer>
    </article></div>`;
  }
  function mechanism(p,w){
    const a=w.a;
    const key=(i,html,name,on=false,cls='',row=0,attr='')=>btn(html,'v-key',i,'key '+cls,`aria-label="${name}" aria-pressed="${!!on}" data-row="${row}" ${attr}`);
    const line=(a,fn)=>`<div class="grooves">${series(p.goal.length,i=>`<b>${i<a.length?fn(a[i]):'·'}</b>`)}</div>`;
    if(p.type==='seq') {
      if(p.id==='pegs'){
        const order=[...a,...p.choices.map((_,i)=>i).filter(i=>!a.includes(i))];
        return `<div class="keys rack">${order.map((n,i)=>key(n,TideClues.garment(n),p.choices[n],i<a.length,'garment')).join('')}</div><small>${t('拉件衫換位，或依次撳。','Drag to swap, or tap in order.')}</small>`;
      }
      const symbols={ball:['←','→'],first:['◉','▲','▼'],second:['◉','▲','▼'],cross:['L','R','Ⅱ'],steam:['ııı','ı','–'],rap:['•','●'],breath:['•','━'],lamp:['•','━'],harbour:['•','━'],wick:['•','━'],hatch:['✦','≋','⌒','◇','⌟'],chart:['◇','▽','◉','≋']};
      const mark=i=>p.id==='mirror'?TideClues.button([0,2,3,5,1][i]):symbols[p.id]?.[i]||p.choices[i];
      const side=a.length?(a.at(-1)===0?'left-wall':'right-wall'):'';
      const ball=p.id==='ball'?`<div class="rebound"><i class="${side}"></i>${p.choices.map((l,i)=>key(i,mark(i),l)).join('')}</div>`:'';
      const once=['mirror','chart','board','hatch'].includes(p.id);
      const controls=p.choices.map((l,i)=>{
        const glyph=p.id==='mirror'?mark(i):symbols[p.id]?`<b>${mark(i)}</b><span>${l}</span>`:l;
        return key(i,glyph,l,once&&a.includes(i));
      }).join('');
      const light=['wick','lamp','harbour'].includes(p.id)?`<div class="filament"><i></i></div>`:'';
      return light+line(a,mark)+(ball||`<div class="keys ${p.cloth||''} ${p.beats?'rhythm':''}">${controls}</div>`);
    }
    if(p.type==='thread'){
      return `<div class="embroider ${p.cloth||''}"><svg viewBox="0 0 200 200"><polyline points="${a.map(TideClues.pathPoint).join(' ')}"/></svg>${series(9,i=>key(i,i+1,t('孔 ','Hole ')+(i+1),a.includes(i),'eye',0,`style="left:${11.5+i%3*38.5}%;top:${11.5+Math.floor(i/3)*38.5}%"`))}</div>`;
    }
    if(p.type==='panel'||p.type==='lights'){
      return `<div class="keys ${p.grid||p.type==='lights'?'nine':''} ${p.night?'night':''} ${p.type}">${a.map((bit,i)=>key(i,p.night?'✦':p.grid?`<span class="chair"></span>`:p.choices?.[i]||`<i></i>${i+1}`,(p.night?t('星 ','Star '):p.type==='lights'?t('燈 ','Light '):p.grid?t('凳 ','Seat '):'')+(p.choices?.[i]||i+1),bit)).join('')}</div>`;
    }
    if(p.type==='wheel'){
      return `<div class="tumblers ${p.gauge?'gauges':''}">${a.map((n,i)=>`<div><small>${p.labels[i]}</small>${key(i,'＋',p.labels[i]+t('加一',' plus'),false,'',1)}<b>${p.gauge?`<i class="needle" style="--deg:${n*27-121}deg"></i>`:''}<span>${p.values[n]}</span></b>${key(i,'−',p.labels[i]+t('減一',' minus'),false,'',-1)}</div>`).join('')}</div>`;
    }
    if(p.type==='dial'){
      return line(a,n=>n)+`<div class="rotary">${series(10,i=>{
        const rad=(i*30-53)*Math.PI/180,n=(i+1)%10;
        return key(n,n,t('撥 ','Dial ')+n,false,'',0,`style="left:${50+40*Math.cos(rad)}%;top:${50+40*Math.sin(rad)}%"`);
      })}<i>${t('鯨灣<br>內線','WHALE<br>BAY')}</i></div>`;
    }
    if(p.type==='pipes'){
      return `<div class="plumbing"><span class="${p.ends[0]==='底'?'from-floor':''}">${t('入','In')} ${p.ends[0]==='底'?'↑':'↓'}</span>${a.map((n,i)=>key(i,`<svg viewBox="0 0 50 50" style="transform:rotate(${90*n}deg)"><path d="${p.shapes[i]==='I'?'M25 0V50':'M25 0V18Q25 25 32 25H50'}"/></svg>`,t('扭動喉管 ','Pipe ')+(i+1))).join('')}<span>${t('出','Out')} ↓</span></div>`;
    }
    if(p.type==='pour'){
      return `<div class="jugs">${a.map((n,i)=>key(i,`<i style="--level:${100*n/p.cups[i]}%;--capacity:${p.cups[i]}"><b>${n}</b></i>${p.labels[i]}<small>${'ABC'[i]} · ${p.cups[i]}</small>`,p.labels[i]+' '+n,w.source===i)).join('')}</div><small>${w.source===-1?t('拉去另一個缸，或逐個撳。','Drag or tap two vessels.'):p.labels[w.source]+' → ?'}</small>`;
    }
    return p.choices.map(([l,...options],r)=>`<div class="answers"><small>${l}</small><div class="keys">${options.map((o,i)=>key(i,o,l+' '+o,a[r]===i,'',r)).join('')}</div></div>`).join('');
  }

  // A finished mechanism releases immediately. A missed pattern can start again on the next tap.
  function settle(p,w) {
    if(C.solve(S(),p.id)){
      play('bolt');play(p.pass?'knock':'page',.26);
      showClue=false;
      if(p.id!==ch().exit&&p.id!=='hatch'&&!TideClues.picture(p.id)&&!['rap','ball','breath'].includes(p.id)){
        V().focus='';update('away');
        announce(p.result+(p.take?'　＋ '+p.take:''));
      }else update();
      return;
    }
    const full=w.a.length===p.goal.length&&!w.a.includes(-1);
    if(!feedback&&full&&p.id!=='pegs'&&['seq','thread','dial','rows'].includes(p.type)){
      feedback=p.type==='rows'?t('位置未啱。','Try another order.'):t('對唔上。再試。','No match. Try again.');
      play('slam',.11,.8);
    }
    paint();
  }
  function press(p,w,k,row){
    if(p.id==='pegs'){
      if(w.a.length===5)w.a=[];
      if(w.a.includes(k)){w.a.splice(w.a.indexOf(k),1);paint();return;}
    }else if(['thread','seq','dial'].includes(p.type)&&w.a.length===p.goal.length)w.a=[];
    feedback=word(C.move(p,w,k,row));
    if(p.id==='pegs'&&w.a.length===5&&w.a.join('')!==p.goal)feedback=t('再排一次。','Try a new order.');
    play(p.beats&&k===1?'slam':p.type==='pipes'?'scrape':p.type==='wheel'?'turn':p.type==='pour'?'radio':'tap',0,.92+k*.049);
    settle(p,w);
    if(['wick','lamp','harbour'].includes(p.id)){
      root.querySelector('.filament i')?.animate([{opacity:1},{opacity:1},{opacity:0}],{duration:k?560:180});
    }
  }
  let replayToken=0;
  function replay(){
    const strip=root.querySelector('.beat-strip');
    if(!strip)return;
    const buttons=[...strip.querySelectorAll('[data-beat]')], token=++replayToken;
    function beat(i){
      if(token!==replayToken||!strip.isConnected||api.modal())return;
      buttons.forEach(b=>b.classList.remove('lit'));
      const hit=buttons[i];if(!hit)return;
      const heavy=hit.dataset.beat==='1';
      play(heavy?'slam':'tap',0,heavy ? .76 : 1.18);
      hit.classList.add('lit');
      setTimeout(()=>beat(i+1),heavy?710:405);
    }
    beat(0);
  }
  // Preserve a live SVG line under the finger. Never replace the captured element mid-drag.
  let drag=null;
  root.addEventListener('pointerdown',e=>{
    const board=e.target.closest('.embroider,.jugs,.rack'),key=e.target.closest('.key');
    if(!board||!key||!e.isPrimary||e.button!==0)return;
    TideSound.unlock(S().sound);
    const p=C.puzzles[V().focus],w=V().work[p.id];
    drag={p,w,board,key,id:e.pointerId,rect:board.getBoundingClientRect(),from:+key.dataset.value,x:e.clientX,y:e.clientY,active:false};
    key.setPointerCapture(e.pointerId);
  });
  function stitch(g,x,y) {
    const a=g.w.a,px=(x-g.rect.left)*200/g.rect.width,py=(y-g.rect.top)*200/g.rect.height;
    const i=Math.round((px-23)/77),j=Math.round((py-23)/77),n=j*3+i;
    if(i>=0&&i<3&&j>=0&&j<3&&Math.hypot(23+i*77-px,23+j*77-py)<21&&a.at(-1)!==n){
      if(a.at(-2)===n){a.pop();play('tap');}
      else if(!a.includes(n)&&a.length<g.p.goal.length){C.move(g.p,g.w,n);play('pin',0,.86+n*.06);}
      g.board.querySelectorAll('button').forEach((key,k)=>key.setAttribute('aria-pressed',String(a.includes(k))));
    }
    g.board.querySelector('polyline').setAttribute('points',a.map(TideClues.pathPoint).concat([[px,py]]).join(' '));
  }
  root.addEventListener('pointermove',e=>{
    const g=drag;if(!g||g.id!==e.pointerId||!g.board.isConnected)return;
    const x=e.clientX,y=e.clientY;
    if(!g.active){
      if(Math.hypot(x-g.x,y-g.y)<7)return;
      g.active=true;feedback='';
      if(g.p.type==='thread'&&g.w.a.length===g.p.goal.length)g.w.a=[];
    }
    if(g.p.type==='thread'){
      const steps=Math.ceil(Math.hypot(x-g.x,y-g.y)/9);
      stitch(g,g.x,g.y);
      for(let k=1;k<=steps;k++)stitch(g,g.x+(x-g.x)*k/steps,g.y+(y-g.y)*k/steps);
      g.x=x;g.y=y;
    }else{
      g.key.classList.add('dragging');
      if(g.p.id==='pegs')g.key.style.transform=`translate(${x-g.x}px,${y-g.y}px) rotate(-8deg)`;
      else g.key.style.transform=`rotate(${x>g.x?21:-21}deg)`;
    }
  });
  function finishDrag(e) {
    const g=drag;if(!g||g.id!==e.pointerId)return;
    drag=null;if(!g.active||!g.board.isConnected)return;
    suppress=true;
    const {p,w,from,board}=g;
    if(e.type==='pointerup'){
      if(p.type==='thread')stitch(g,e.clientX,e.clientY);
      else {
        const order=[...board.querySelectorAll('button')].map(key=>+key.dataset.value);
        const index=Math.floor((e.clientX-g.rect.left)*order.length/g.rect.width);
        const to=order[index];
        if(to!=null&&to!==from){
          if(p.id==='pegs'){
            const old=order.indexOf(from);
            [order[index],order[old]]=[from,to];
            w.a=order;play('page');
          }else{
            w.source=-1;
            feedback=word(C.move(p,w,from)||C.move(p,w,to));play('radio');
          }
        }
      }
    }
    settle(p,w);
  }
  for(const type of ['pointerup','pointercancel'])root.addEventListener(type,finishDrag);

  function paint(){
    const el=root.querySelector('.bench');
    if(!el)return;
    const old=el.querySelector('.gadget').scrollTop;
    const prev=el.querySelector('button:focus-visible');
    el.outerHTML=TideLang.markup(workbench(C.puzzles[V().focus]));
    const fresh=root.querySelector('.gadget');
    fresh.scrollTop=old;
    if(prev) fresh.querySelector(`[data-action="${prev.dataset.action}"][data-value="${prev.dataset.value}"]${prev.dataset.row?'[data-row="'+prev.dataset.row+'"]':''}`)?.focus({preventScroll:true});
    save();
  }
  function act(action,value,row) {
    const v=V(),p=C.puzzles[v.focus],w=v.work[v.focus];
    feedback='';
    switch(action){
      case 'v-talk':v.step=-1;play('open');update('away');break;
      case 'v-clue':showClue=!showClue;play('page');paint();break;
      case 'v-play':replay();break;
      case 'v-pan':turn(Number(value));break;
      case 'v-back':back();break;
      case 'v-see':{
        const item=C.puzzles[value];
        if(['first','second','cross'].includes(value)&&C.blocked(v,item)){
          const el=root.querySelector('.lens');
          el.classList.remove('lost');
          void el.offsetWidth;
          el.classList.add('lost');
          play('slam',0,.64);play('open',.58);
          announce(t('又係三樓。','Still on 3. ')+C.title(C.blocked(v,item)));
        }else show(value);
        break;
      }
      case 'v-secret':
        if(!v.done.hatch)break;
        v.art='secret';v.focus='';play('open');update('away');break;
      case 'v-next':
        if(v.chapter===6&&v.done.hand){api.decision();break;}
        if(C.next(S())){play('radio');update();}
        break;
      case 'v-fit':w.fitted=true;play('bolt');paint();break;
      case 'v-key':press(p,w,Number(value),Number(row));break;
      case 'v-undo':w.a.pop();play('tap');paint();break;
      case 'v-zero':v.work[p.id]={...C.make(p),fitted:w.fitted};play('turn');paint();break;
    }
  }
  root.addEventListener('pointerdown',e=>{
    suppress=false;
    if(!e.isPrimary||!e.target.closest('.lens')||V().focus)return;
    gesture=[e.pointerId,e.clientX,e.clientY];
    e.target.setPointerCapture(e.pointerId);
  });
  root.addEventListener('pointercancel',()=>{gesture=null;});
  root.addEventListener('pointerup',e=>{
    if(!gesture||gesture[0]!==e.pointerId)return;
    const [,x,y]=gesture;gesture=null;
    const dist=e.clientX-x;
    if(Math.abs(dist)>50&&Math.abs(dist)>Math.abs(e.clientY-y)*1.3){
      suppress=true;turn(dist<0?1:-1);
    }
  });
  root.addEventListener('click',e=>{
    if(suppress&&e.detail){e.preventDefault();e.stopPropagation();suppress=false;}
  },true);
  document.addEventListener('keydown',e=>{
    if(!active()||api.modal()||e.altKey||e.ctrlKey||e.metaKey||V().step>=0)return;
    if(e.key==='Escape'&&V().focus)back();
    else if(!V().focus&&['ArrowRight','ArrowLeft'].includes(e.key))turn(e.key==='ArrowRight'?1:-1);
    else return;
    e.preventDefault();
  });
  return {stage,act,mounted,label};
}

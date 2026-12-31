function createVoyage(api) {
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
      mail:['呢堆信封，郵差一次過投咗三個月嘅份量。','郵戳係聽日。'],
      wash:['收衫嗰陣，婆婆一定會將木夾夾喺我件衫度。','條晾衫繩，綁住隔籬座一隻窗柄。'],
      gate:['門縫有煎魚味。','門後傳嚟筷子跌落地嘅聲。然後又係一次，一模一樣。'],
      loop:['有啲樓，越行越長。','我停低，腳步聲又行多咗兩步。'],
      call:['嗰年我打電話，仲要企上本電話簿。','呢部電話冇駁線。'],
      landing:['兩邊都有我隻腳印。','落咗一層，仲係三樓。'],
      kitchen:['阿雯以為我唔鍾意食魚腩。','我將塊魚腩翻轉咗。咁佢就以為我哋兩件一樣大。'],
      sew:['我改人哋啲衫，每次都預鬆一寸。','啲細路大得快。'],
      bed:['佢瞓覺一定要聽住衣車聲。','我冇衫改嗰晚，都會踩一陣空車。'],
      deep:['我張開口，冇氣泡出嚟。','頭頂啲窗一隻一隻閂埋。'],
      pump:['掹咗電線嗰條喉仲震緊。','有個心跳同我唔同步。'],
      hall:['坐滿人嗰排，張張凳都冇生鏽。','我數到第三排，最前面又多咗張。'],
      secret:['隔住塊玻璃，有一下好長嘅呼吸。','原來條鯨一直同我一齊等。'],
      window:['雨落咗廿七年，終於細咗。'],desk:['壺蓋仲暖。'],door:['黃褸上面，多咗幾粒鈕。'],vault:['條鎖匙轉得郁，我應該唔使再返嚟。']
    }[art];
    if(!lines)return;
    const count=v.seen[art]||0;
    announce(lines[count%lines.length]);v.seen[art]=count+1;save();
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
    v.focus=id;
    if(!v.work[id])v.work[id]=C.make(p);
    if(p.type==='read')C.solve(S(),id);
    play(p.type==='read'?'page':p.type==='dial'?'radio':'open');
    update('toward');
  }
  function intro(){
    const v=V(), c=ch(), art=c.rooms[0], end=v.step===c.intro.length;
    return `<section class="voyage between c${v.chapter}" aria-label="${label()}">
      <div class="inter-art" style="background-image:url('assets/${art}.jpg')"></div>
      <div class="inter-copy">
        <b>${C.number(v.chapter)} <i></i> ${c.time}</b>
        <h1>${c.name}</h1>
        <div class="script">${c.intro.map((line,i)=>`<p class="${i===v.step?'speaking':''}">${i===v.step||end?line:''}</p>`).join('')}</div>
        ${btn(end?c.enter:'繼續　›','v-talk','','enter-room')}
        ${!end?btn('睇全文','v-all','','skip'):''}
      </div>
      <div class="front-tools">${audio()}</div></section>`;
  }
  const audio=()=>tool(icon(S().sound?'on':'off'),'audio',S().sound?'關閉聲音':'開啟聲音','sound-tool');
  function tools() {
    const v=V(),s=S(),art=artId(),atFirst=v.chapter===1;
    const turnBtn=d=>tool(icon(d<0?'left':'right'),'v-pan','向'+(d<0?'左':'右')+'轉去'+artName(look(d).art),'turn turn-'+(d<0?'left':'right'),d);
    const backBtn=tool(icon('down'),'v-back','退後','retreat');
    let bottom='';
    if(atFirst){
      const wet=s.phase==='submerged';
      bottom=tool(`<i class="flip"></i>${wet?'沉夜':'今夜'}`,'phase',wet?'撥返今夜':'撥去沉夜','time-switch',wet?'present':'submerged')+
        `<div class="pocket">${TideProgress.inventory(s).map(id=>btn(TideStory.items[id].label,'item',id,'room-tool pocket-item',`aria-pressed="${api.selected()===id}"`)).join('')}</div>`;
    }
    const ready=atFirst?s.audited:v.done[ch().exit];
    if(ready&&!v.focus&&art!=='secret')bottom+=btn(atFirst?'接電話':v.chapter===6?'交出檔案':'去'+C.number(v.chapter+1)+'　›','v-next','','room-tool passage');
    if(!v.focus&&!atFirst&&art!=='secret')bottom+=btn(artName(art),'map','','room-tool street');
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
    const stamp=artName(art)+(c===3?'　／　第'+pass+'次':'');
    return `<section class="voyage c${c} ${c===3?'pass'+pass:''} ${wet?'high-tide':''} ${p?'closeup':''} ${animation}" aria-label="${label()}・${stamp}">
      <div class="room-fill" style="background-image:url('assets/${art}.jpg')"></div>
      <div class="lens"><div class="view">
        <img alt="" src="assets/${art}.jpg" class="wall-art" draggable="false">
        ${layer(art)}${!p?spots(art):''}
      </div></div>
      ${p?workbench(p):`<div class="chapter-stamp">${stamp}</div>`}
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
    const close=btn('收起','v-back','','screw-btn');
    if(done) {
      html=`<div class="evidence">${p.lines.map(line=>`<p>${line}</p>`).join('')}${p.take?`<strong>收好　·　${p.take}</strong>`:''}</div>`;
      actions=(p.id==='hatch'?btn('入去','v-secret','','screw-btn confirm'):finished?btn(v.chapter===6?'交出檔案':'去'+C.number(v.chapter+1),'v-next','','screw-btn confirm'):p.pass?btn('再望一眼','v-back','','screw-btn confirm'):'')+close;
    } else if(need||!w.fitted){
      html=need?`<div class="evidence"><p>${p.id==='first'||p.id==='second'||p.id==='cross'?'𨋢門打開。我行出去，又返到原地。':'仲差一樣嘢。'}</p><p>${C.title(need)}嗰邊好似有啲動靜。</p></div>`:
        `<div class="evidence"><p>${p.inscription}</p><p>我摸到袋入面嘅${C.puzzles[p.use].take}。</p></div>`;
      actions=(need?'':btn('用'+C.puzzles[p.use].take,'v-fit','','screw-btn confirm'))+close;
    } else {
      html=`<p class="inscription">${p.inscription}</p><div class="fixture">${mechanism(p,w)}</div>`;
      actions=btn('復位','v-zero','','screw-btn')+(['seq','thread','dial'].includes(p.type)?btn('退一格','v-undo','','screw-btn'):'')+btn(p.verb||'試吓','v-check','','screw-btn confirm');
    }
    return `<div class="bench"><article class="gadget ${read?'letter':'box'} model-${p.type}" aria-label="${p.name}">
       <header><small>${artName(p.art)}　/　${C.number(v.chapter)}</small><h2>${p.name}</h2></header>
       ${html}<footer><output aria-live="polite">${feedback}</output><div>${actions}</div></footer>
    </article></div>`;
  }
  function mechanism(p,w){
    const a=w.a;
    const key=(i,html,name,on=false,cls='',row=0,attr='')=>btn(html,'v-key',i,'key '+cls,`aria-label="${name}" aria-pressed="${!!on}" data-row="${row}" ${attr}`);
    const line=(a,fn)=>`<div class="grooves">${series(p.goal.length,i=>`<b>${i<a.length?fn(a[i]):'·'}</b>`)}</div>`;
    if(p.type==='seq') {
      const side=a.length?(a.at(-1)===0?'left-wall':'right-wall'):'';
      const ball=p.id==='ball'?`<div class="rebound"><i class="${side}"></i></div>`:'';
      const colors=['#92382a','#e8d8b6','#be8d28','#416b83','#54643c'],b=p.beats;
      return ball+(p.signal?`<div class="flashes"><i></i>${p.signal}</div>`:'')+line(a,n=>p.choices[n].slice(0,p.goal.length>5?1:2))+
        `<div class="keys ${p.cloth||''} ${b?'rhythm':''}">${p.choices.map((l,i)=>key(i,l,l,false,'',0,`style="--color:${colors['紅白黃藍綠黑'.indexOf(l[0])]||'#161814'}"`)).join('')}</div>`;
    }
    if(p.type==='thread'){
      const pt=n=>`${23+77*(n%3)},${23+77*Math.floor(n/3)}`;
      return `<div class="embroider ${p.cloth||''}"><svg viewBox="0 0 200 200"><polyline points="${a.map(pt).join(' ')}"/></svg>${series(9,i=>key(i,i+1,'孔 '+(i+1),a.includes(i),'eye',0,`style="left:${11.5+i%3*38.5}%;top:${11.5+Math.floor(i/3)*38.5}%"`))}</div>`;
    }
    if(p.type==='panel'||p.type==='lights'){
      return `<div class="keys ${p.grid||p.type==='lights'?'nine':''} ${p.night?'night':''} ${p.type}">${a.map((bit,i)=>key(i,p.night?'✦':p.choices?.[i]||`<i></i>${i+1}`,(p.night?'星 ':p.type==='lights'?'燈 ':'')+(p.choices?.[i]||i+1),bit)).join('')}</div>`;
    }
    if(p.type==='wheel'){
      return `<div class="tumblers">${a.map((n,i)=>`<div><small>${p.labels[i]}</small>${key(i,'＋',p.labels[i]+'加一',false,'',1)}<b>${p.gauge?`<i class="needle" style="--deg:${n*27-121}deg"></i>`:''}${p.values[n]}</b>${key(i,'−',p.labels[i]+'減一',false,'',-1)}</div>`).join('')}</div>`;
    }
    if(p.type==='dial'){
      return line(a,n=>n)+`<div class="rotary">${series(10,i=>{
        const rad=(i*30-53)*Math.PI/180,n=(i+1)%10;
        return key(n,n,'撥 '+n,false,'',0,`style="left:${50+40*Math.cos(rad)}%;top:${50+40*Math.sin(rad)}%"`);
      })}<i>鯨灣<br>內線</i></div>`;
    }
    if(p.type==='pipes'){
      return `<div class="plumbing"><span class="${p.ends[0]==='底'?'from-floor':''}">入 ${p.ends[0]==='底'?'↑':'↓'}</span>${a.map((n,i)=>key(i,`<svg viewBox="0 0 50 50" style="transform:rotate(${90*n}deg)"><path d="${p.shapes[i]==='I'?'M25 0V50':'M25 0V18Q25 25 32 25H50'}"/></svg>`,'扭動喉管 '+(i+1))).join('')}<span>出 ↓</span></div>`;
    }
    if(p.type==='pour'){
      return `<div class="jugs">${a.map((n,i)=>key(i,`<i style="--level:${100*n/p.cups[i]}%;--capacity:${p.cups[i]}"><b>${n}</b></i>${p.labels[i]}<small>最多 ${p.cups[i]}</small>`,p.labels[i]+' '+n,w.source===i)).join('')}</div><small>${w.source===-1?'先揀由邊度倒，再揀倒入邊度。':'由'+p.labels[w.source]+'倒去邊？'}</small>`;
    }
    return p.choices.map(([l,...options],r)=>`<div class="answers"><small>${l}</small><div class="keys">${options.map((o,i)=>key(i,o,l+' '+o,a[r]===i,'',r)).join('')}</div></div>`).join('');
  }

  function paint(){
    const el=root.querySelector('.bench');
    if(!el)return;
    const old=el.querySelector('.gadget').scrollTop;
    const prev=el.querySelector('button:focus-visible');
    el.outerHTML=workbench(C.puzzles[V().focus]);
    const fresh=root.querySelector('.gadget');
    fresh.scrollTop=old;
    if(prev) fresh.querySelector(`[data-action="${prev.dataset.action}"][data-value="${prev.dataset.value}"]${prev.dataset.row?'[data-row="'+prev.dataset.row+'"]':''}`)?.focus({preventScroll:true});
    save();
  }
  function act(action,value,row) {
    const v=V(),p=C.puzzles[v.focus],w=v.work[v.focus];
    feedback='';
    switch(action){
      case 'v-talk':
        if(v.step===ch().intro.length){v.step=-1;play('open');update('away');}
        else {v.step++;play('radio',0,.87);update();}
        break;
      case 'v-all':v.step=ch().intro.length;update();break;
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
          announce('又係三樓。'+C.title(C.blocked(v,item))+'嗰邊有啲動靜。');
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
      case 'v-key':
        feedback=C.move(p,w,Number(value),Number(row));
        play(p.beats&&Number(value)===1?'slam':p.type==='pipes'?'scrape':p.type==='wheel'?'turn':p.type==='pour'?'radio':'tap',0,.92+Number(value)*.049);
        paint();break;
      case 'v-undo':w.a.pop();play('tap');paint();break;
      case 'v-zero':v.work[p.id]={...C.make(p),fitted:w.fitted};play('turn');paint();break;
      case 'v-check':
        if(C.solve(S(),v.focus)){play('bolt');play(p.pass?'knock':'page',.35);update();}
        else {play('slam');feedback=w.a.length<p.goal.length||w.a.includes(-1)?'仲有空位。':'對唔上。再睇清楚手記。';paint();}
        break;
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

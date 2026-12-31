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
      const x=phone&&range?range:narrow&&range?[(range[0]+range.at(-1))/2]:[art==='mail'?54:50];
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
  function update(fx='',peek=false) {animation=fx;showClue=peek;feedback='';announce('');save();render();}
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
    if(!V().focus&&e.target.closest('.lens')&&!e.target.closest('button'))observe();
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
  const R=TideRoom;
  const beats=['rap','breath','harbour','lamp','wick'];
  const proof={boxes:'notice',laces:'boxes',mat:'pegs',rap:'washload',ball:'buzzer',face:'ring',breath:'hose',sleeve:'rice',mirror:'sleeve',stars:'bag',chairs:'pipe',wick:'whale',lamp:'line',board:'machine',harbour:'harbour',line:'receipt',buzzer:'mat',pendulum:'proof',hatch:'shiftLog'};
  const simple=['notice','book','date','whale'];
  function show(id) {
    const v=V(),p=C.puzzles[id];
    if(!C.rooms[artId()]?.slice(1).some(([key])=>C.point(v,key)===id))return;
    const need=p&&C.blocked(v,p);
    if(need){
      play('knock',0,.8);
      announce('◇ '+artName(C.puzzles[need].art)+' · '+C.title(need));
      return;
    }
    if(id==='hatch'&&v.done.hatch){act('v-secret');return;}
    v.focus=id;
    const w=v.work[id]??=p?C.make(p):{a:[]};
    let fitted='';
    if(!p)TideProgress.visit(S(),id);
    else{
      if(!w.fitted){w.fitted=true;fitted=C.puzzles[p.use]?.take||'';}
      // Saves from the edition with a separate confirm button may contain a complete answer.
      C.solve(S(),id);
    }
    play(p?.type==='read'?'page':p?.type==='dial'?'radio':fitted?'bolt':'open');
    update('toward',id==='chairs');
    if(fitted&&id!=='chairs')announce('✓ '+fitted);
  }
  function surface(id,preview=false){
    const v=V(), p=C.puzzles[id], w=v.work[id]||(p?C.make(p):{a:[]});
    let body;
    if(!p)body=R.legacy(S(),id,w);
    else if(v.done[id]){
      const paper=TideClues.picture(id,!preview);
      if(paper)body=`<div class="mark-found">${paper}</div>`;
      else if(id==='ball')body='<i class="old-coin">1</i>';
      else if(id==='date'||id==='book')body=`<span class="rubbed">${p.result}</span>`;
      else body='<span class="trace-light"></span>';
    }else body=mechanism(p,w);
    return R.mount(id,body,preview);
  }
  function directPart(id){
    const v=V(),p=C.puzzles[id],w=v.work[id]||C.make(p);
    const done=!!v.done[id];
    const label=id==='valves'&&!done?'<b class="valve-formula">A + B = 9　　A − B = C = 5</b>':'';
    return R.mount(id,mechanism(p,w).replaceAll('data-action="v-key"','data-action="v-direct"')+label,done);
  }
  function backgroundParts(art) {
    const d=V().done;
    const permanent={mail:['notice'],archive:['patch'],stairs:['gauge']};
    let html='';
    if(art==='mail')html+=directPart('boxes');
    if(art==='pump')html+=directPart('valves');
    for(const id of permanent[art]||[]){
      if(id==='notice'&&!d.notice)html+=R.mount(id,`<div class="mark-found">${TideClues.picture('notice')}</div>`,true);
      else html+=surface(id,true);
    }
    if(art==='mail'&&d.boxes)html+=`<span class="flap-open">305</span>`;
    if(art==='stairs'&&S().gate)html+='<div class="open-grate"></div>';
    return html;
  }
  function taskLine(id){
    if(!id)return '';
    const p=C.puzzles[id],v=V();
    if(!p)return R.prompt(S(),id);
    if(v.done[id]){
      if(simple.includes(id)||p.id!=='hand')return p.result+(p.take?'　＋ '+p.take:'');
      return p.result;
    }
    if(beats.includes(id))return t('短撳 ·　長撳 ━','Tap ·　Hold ━');
    if(id==='valves')return 'A + B = 9　　 A − B = C = 5';
    if(id==='steam')return 'Ⅰ　　 Ⅲ　　 −　　 Ⅲ　　 Ⅰ';
    if(id==='boat')return '◎　↑ ↑ → ↓ ↓ → ↑ ↑';
    if(id==='ringbuoy')return '◎　↓ ↓ → ↑ ↑ → ↓ ↓';
    return p.brief;
  }
  function edge(id){
    const v=V(),p=C.puzzles[id],done=p?v.done[id]:R.complete(S(),id);
    const desc=taskLine(id);
    const ctrl=(sym,a,n)=>btn(sym,a,'','room-tool rim',`aria-label="${n}"`);
    const reset=done||['speaker','gauge'].includes(id)?'':ctrl('↺','v-zero',t('復位','Reset'));
    const undo=!done&&['thread','dial','seq'].includes(p?.type)?ctrl('↶','v-undo',t('退一格','Undo')):'';
    const key=proof[id],peek=!done&&key&&(v.done[key]||S().notes.includes(key)||key===id);
    const pin=peek?ctrl('◈','v-clue',t('翻睇線索','Show clue')):'';
    const hint=done?'':ctrl('?','hint',t('提示','Hint'));
    const clue=peek&&showClue?TideClues.picture(key,true):'';
    const code=(!done&&p?.type==='seq'&&id!=='pegs')||(!done&&p?.type==='dial')?sequence(p,v.work[id].a):'';
    return `<div class="margins" aria-label="${C.title(id)}">
        <div class="rim-controls">${reset}${undo}${pin}${hint}</div>
        ${clue?`<aside class="pinned-sketch">${clue}</aside>`:''}
        <div class="subtitles">${code}<span role="status">${feedback||desc}</span></div>
      </div>`;
  }
  function sequence(p,a){
    const marks={ball:'←→',first:'◉▲▼',second:'◉▲▼',cross:['L','R','Ⅱ'],steam:['Ⅲ','Ⅰ','–'],hatch:'✦≋⌒◇⌟',chart:'◇▽◉≋'};
    const icon=n=>p.type==='dial'?n:beats.includes(p.id)?['•','━'][n]:marks[p.id]?.[n]??(p.id==='mirror'?TideClues.button([0,2,3,5,1][n]):p.choices[n]);
    return `<div class="echoes">${series(p.goal.length,i=>`<i>${i<a.length?icon(a[i]):'·'}</i>`)}</div>`;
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
    if(!v.focus&&(art==='mail'&&!v.done.boxes||art==='pump'&&!v.done.valves)){
      bottom+=tool('↺','v-reset-direct',art==='mail'?t('重設信箱','Reset lights'):t('重設水壓','Reset pressure'),'mail-reset');
    }
    if(!v.focus&&!atFirst&&art!=='secret')bottom+=btn(artName(art)+(v.chapter===3?' · '+(v.done.second?3:v.done.first?2:1):''),'map','','room-tool street');
    return `<nav class="room-tools" aria-label="探索">
      ${tool(icon('journal')+'<span>手記</span>','fieldbook','打開手記同提示','notebook')}${audio()}
      ${v.focus||art==='secret'?backBtn:turnBtn(-1)+turnBtn(1)}${bottom}
    </nav>`;
  }
  function spots(art) {
    const v=V(),items=C.rooms[art].slice(1);
    return items.map(([original,x,y,w,h])=>{
      const id=C.point(v,original);if(!id||id==='boxes'&&!v.done.boxes)return '';
      if(art==='pump'&&!v.done.valves)return '';
      const p=C.puzzles[id],done=v.done[id],need=p&&C.blocked(v,p);
      const blinking=(original==='first'&&v.done.ball)||(original==='hatch')||(id==='buzzer'&&!need)||(id==='lamp'&&!need);
      const glint=!done&&(!need||id==='first')?`<i class="fleck ${blinking?'signal':''}"></i>`:'';
      const attr=`style="left:${x}%;top:${y}%;width:${w}%;height:${h}%" aria-label="${C.title(id)}"`;
      return btn(glint,'v-see',id,'tap-spot touch-prop',attr);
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
      if(art==='window')h+=TideScenery.glass(true,false)+(v.focus?'':'<i class="distant-lamp"></i>');
    }
    
    if(art==='stairs'&&S().gate)h+='<i class="floor-light"></i>';
    return h;
  }
  function stage(){
    const v=V(),art=artId(),id=v.focus,c=v.chapter;
    if(v.step>=0)return intro();
    const pass=v.done.second?3:v.done.first?2:1;
    const wet=c===1&&S().phase==='submerged';
    const stamp=artName(art)+(c===3?t('　／　第'+pass+'次',' / Pass '+pass):'');
    return `<section class="voyage c${c} ${c===3?'pass'+pass:''} ${wet?'high-tide':''} ${id?'studying at-'+id:''} ${animation}" aria-label="${label()}・${stamp}">
      <div class="room-fill" style="background-image:url('assets/${art}.jpg')"></div>
      <div class="lens"><div class="view">
        <img alt="" src="assets/${art}.jpg" class="wall-art" draggable="false">
        ${layer(art)}${id?surface(id):backgroundParts(art)+spots(art)}
      </div></div>
      ${id?edge(id):c===1||art==='secret'?`<div class="chapter-stamp">${stamp}</div>`:''}
      ${tools()}
    </section>`;
  }
  let lastShot;
  function layout(){
    const el=root.querySelector('.view');if(!el)return;
    const W=root.clientWidth,H=root.clientHeight,v=V();
    const art=artId(),f=v.focus;
    const g=R.camera(W,H,art,f,art==='secret'?50:look(0).x);
    el.style.cssText=`width:${g.width}px;height:${g.height}px;top:${g.top}px;left:${g.offset}px;--u:${g.width/1536}px;--size:${g.size}px;--px:${g.size/100}px;`;
    el.classList.toggle('fit-y',g.height<H-1);
    el.classList.toggle('feather-bottom',g.height>=H&&g.top+g.height<H-1);
    el.classList.toggle('feather-top',g.height>=H&&g.top>1);
    el.classList.toggle('fit-x',g.width<W-1);
    const prev=lastShot;
    if(prev&&prev.art===art&&prev.id!==f&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      const move=`translate(${prev.offset-g.offset}px,${prev.top-g.top}px) scale(${prev.width/g.width})`;
      el.animate([{transform:move},{transform:'none'}],{duration:380,easing:'cubic-bezier(.18,.74,.27,1)'});
    }
    lastShot={...g,art,id:f};
  }
  new ResizeObserver(layout).observe(root);
  function mounted(){
    animation='';
    if(!active()){lastShot=null;return;}
    document.body.classList.add('immersed');
    layout();
    TideSound.place(artId(),V().focus,V().chapter===5||V().chapter===1&&S().phase==='submerged');
  }
  function mechanism(p,w){
    const a=w.a,id=p.id;
    const key=(i,html,name,on=false,cls='',row=0,attr='')=>btn(html,'v-key',i,'key '+cls,`aria-label="${name}" aria-pressed="${!!on}" data-row="${row}" ${attr}`);
    if(p.type==='seq'){
      if(id==='pegs'){
        const order=[...a,...[2,3,1,0,4].filter(i=>!a.includes(i))];
        const cuts=[[54,78],[40,54],[0,19],[19,40],[78,100]];
        return `<div class="rack">${order.map((n,i)=>{
          const [left,right]=cuts[n];
          return key(n,`<i class="cloth-paint" style="--x:${(25.3+left*.503)/(1-(right-left)*.00503)}%;--zoom:${10000/((right-left)*.503)}%"></i><b>${i<a.length?i+1:''}</b>`,p.choices[n],i<a.length,'garment');
        }).join('')}</div>`;
      }
      if(beats.includes(id))return `<div class="send-zone">
        ${btn('<i></i>','v-hold','','live-part',`aria-label="${p.name}"`)}
        <div class="short-long">${key(0,'•',p.choices[0])}${key(1,'━',p.choices[1])}</div></div>`;
      if(id==='ball'){
        const pos=a.length?(a.at(-1)?'east':'west'):'';
        return `<div class="corridor-walls ${pos}">${key(0,'‹',p.choices[0])}<i></i>${key(1,'›',p.choices[1])}</div>`;
      }
      const symbols={first:['◉','▲','▼'],second:['◉','▲','▼'],cross:['L','R','Ⅱ'],steam:['Ⅲ','Ⅰ','–'],hatch:['✦','≋','⌒','◇','⌟'],chart:['◇','▽','◉','≋']};
      return `<div class="engraved">${p.choices.map((l,i)=>{
        const glyph=id==='mirror'?TideClues.button([0,2,3,5,1][i]):symbols[id]?`<b>${symbols[id][i]}</b>${['chart','steam','first','second'].includes(id)?`<small>${l}</small>`:''}`:l;
        return key(i,glyph,l,['mirror','chart','board','hatch'].includes(id)&&a.includes(i));
      }).join('')}</div>`;
    }
    if(p.type==='thread'){
      return `<div class="embroider"><svg viewBox="0 0 200 200"><polyline points="${a.map(TideClues.pathPoint).join(' ')}"/></svg>${series(9,i=>key(i,'',t('孔 ','Hole ')+(i+1),a.includes(i),'eye'+(id==='boat'&&i===6||id==='ringbuoy'&&i===0?' start':''),0,`style="left:${11.5+i%3*38.5}%;top:${11.5+Math.floor(i/3)*38.5}%"`))}</div>`;
    }
    if(id==='bag'){
      const icons=['M7 5H41V43H7Z M30 18A6 6 0 1 1 18 18A6 6 0 1 1 30 18M14 35Q24 15 34 35Z','M5 12L34 6L42 39L13 43ZM12 19L30 14M14 27L31 23M16 34L34 30','M6 19Q6 11 13 11H35Q42 11 42 19V36Q42 39 38 39H10Q6 39 6 36ZM6 22H42M17 11V7H31V11','M10 15H38V43H10ZM14 5L24 18L34 5M16 25H31M16 32H25','M3 35Q0 29 14 25L22 15L39 18L44 35L37 40H6ZM19 18L26 24M12 24L17 28'];
      return `<div class="bag-items">${p.choices.map((l,i)=>key(i,`<svg viewBox="0 0 48 48"><path d="${icons[i]}"/></svg><small>${l}</small>`,l,a[i])).join('')}</div>`;
    }
    if(p.type==='panel'||p.type==='lights'){
      const chair=`<svg viewBox="0 0 94 77" class="seat">
        <ellipse cx="48" cy="70" rx="39" ry="5" fill="#10090087"/>
        <g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M19 63L16 12Q16 4 24 4H69Q77 4 77 12L74 63M15 71L23 39H70L80 71M20 60H74" stroke="#25180e" stroke-width="7"/><path d="M19 63L16 12Q16 4 24 4H69Q77 4 77 12L74 63M15 71L23 39H70L80 71M20 60H74" stroke="#988467" stroke-width="3"/></g>
        <g stroke="#281508" stroke-width="2">
        <path d="M19 7Q47 3 75 7L74 27Q46 24 20 27Z" fill="#80512f"/>
        <path d="M19 7Q47 3 75 7L74 13Q46 10 19 13Z" fill="#d4a567" stroke="none"/>
        <path d="M20 35H73L81 51V56Q45 61 13 56V51Z" fill="#4e2818"/>
        <path d="M20 34H73L81 51Q46 55 13 51Z" fill="#b47a43"/></g>
        <path d="M24 11H70M23 15H68M19 48H75M21 44H73" fill="none" stroke="#6632123a" stroke-width="2"/>
        <g class="cross-mark" stroke-linecap="round" fill="none" stroke="#fff3b2"><path d="M31 4L62 30M32 30L61 4" stroke-width="5"/><path d="M32 2L63 30M34 30L59 3" stroke-width="2"/></g></svg>`;
      return `<div class="grid-nine">${a.map((on,i)=>key(i,p.night?'✦':p.grid?chair:'<i class="pilot"></i>',(p.night?t('星 ','Star '):p.grid?t('凳 ','Seat '):t('燈 ','Light '))+(i+1),on)).join('')}</div>`;
    }
    if(id==='valves'){
      return `<div class="three-pumps">${a.map((n,i)=>`<div>
        <div class="pressure"><svg viewBox="-50 -50 100 100">${series(10,k=>`<path d="M0 -38V-43" transform="rotate(${27*k-121})"/>`)}
          <path class="pressure-hand" d="M-2 6L0 -37L2 6Z" transform="rotate(${27*n-121})"/><circle r="5"/><text y="31">${'ABC'[i]} ${n}</text></svg></div>
        ${key(i,`<svg viewBox="-50 -50 100 100" style="transform:rotate(${n*36}deg)"><circle r="40"/>${series(5,k=>`<path transform="rotate(${k*72})" d="M0 -41V0"/>`)}<circle class="nut" r="10"/></svg>`,'ABC'[i]+' '+p.labels[i],false,'valve',1)}
      </div>`).join('')}</div>`;
    }
    if(p.type==='wheel'){
      return `<div class="rollers">${a.map((n,i)=>`<div class="barrel"><small>${p.labels[i]}</small>${key(i,'⌃',p.labels[i]+t('加一',' plus'),false,'',1)}<b>${p.values[n]}</b>${key(i,'⌄',p.labels[i]+t('減一',' minus'),false,'',-1)}</div>`).join('')}</div>`;
    }
    if(p.type==='dial'){
      return `<div class="rotary">${series(10,i=>{
        const rad=(i*30-53)*Math.PI/180,n=(i+1)%10;
        return key(n,n,t('撥 ','Dial ')+n,false,'',0,`style="left:${50+40*Math.cos(rad)}%;top:${50+40*Math.sin(rad)}%"`);
      })}<i>${t('鯨灣','WHALE BAY')}</i></div>`;
    }
    if(p.type==='pipes'){
      return `<div class="plumbing"><span class="${p.ends[0]==='底'?'from-floor':''}">${p.ends[0]==='底'?'↑':'↓'}</span>${a.map((n,i)=>{
        const straight=p.shapes[i]==='I',path=straight?'M25 0V50':'M25 0V17Q25 25 33 25H50';
        const copper=['#331809','#794323','#b77a3d','#cd9559','#edc083'].map((color,j)=>`<path d="${path}" transform="translate(${-.63*j} ${.53*j})" stroke="${color}" stroke-width="${14-2.4*j}"/>`).join('');
        const collar='<path d="M17 4H33" stroke="#46200d" stroke-width="7"/><path d="M17 3H33" stroke="#e4b56d" stroke-width="2"/>';
        return key(i,`<svg viewBox="0 0 50 50" style="transform:rotate(${90*n}deg)">${copper}${collar}<g transform="rotate(${straight?180:90} 25 25)">${collar}</g></svg>`,t('扭動喉管 ','Pipe ')+(i+1));
      }).join('')}<span>↓</span></div>`;
    }
    if(p.type==='pour'){
      return `<div class="jugs">${a.map((n,i)=>key(i,`<i style="--level:${100*n/p.cups[i]}%;--capacity:${p.cups[i]}"><b>${n}</b></i><small>${'ABC'[i]} · ${p.cups[i]}</small>`,p.labels[i]+' '+n,w.source===i)).join('')}</div>`;
    }
    if(['mike','hand','line'].includes(id)){
      return `<div class="tuning">${p.choices.map(([l,...options],r)=>{
        const i=a[r],setting=options[i]||'—',angle=i<0?-135:-72+i*144/(options.length-1);
        return key((i+1)%options.length,`<small>${l}</small><i style="--angle:${angle}deg"></i><b>${setting}</b>`,l+' · '+(options[i]||t('轉動','Turn')),i!==-1,'contact',r);
      }).join('')}</div>`;
    }
    return `<div class="switchbank">${p.choices.map(([l,...options],r)=>key((a[r]+1)%options.length,`<small>${l}</small><b>${options[a[r]]||'—'}</b><i>↻</i>`,l+' · '+(options[a[r]]||t('轉動','Turn')),a[r]!==-1,'switch',r)).join('')}</div>`;
  }

  // A finished mechanism releases immediately. A missed pattern can start again on the next tap.
  function settle(p,w) {
    if(C.solve(S(),p.id)){
      play('bolt');play(p.pass?'knock':'page',.26);
      showClue=false;
      const v=V();v.focus='';
      if(p.id==='hatch'){act('v-secret');return;}
      if(p.pass)v.frame=0;
      update('away');
      announce(p.result+(p.take?'　＋ '+p.take:''));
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
    play(p.beats&&k===1?'slam':p.type==='pipes'?'scrape':p.type==='wheel'||p.type==='rows'?'turn':p.type==='pour'?'radio':'tap',0,.92+k*.049);
    settle(p,w);
    if(beats.includes(p.id)){
      root.querySelector('.live-part i')?.animate([{opacity:1},{opacity:1},{opacity:0}],{duration:k?560:180});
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
    // Undo the scene zoom, perspective and cloth rotation before testing the holes.
    const svg=g.board.querySelector('svg'),matrix=svg.getScreenCTM();
    if(!matrix)return;
    const point=svg.createSVGPoint();
    point.x=x;point.y=y;
    const {x:px,y:py}=point.matrixTransform(matrix.inverse()),a=g.w.a;
    const i=Math.round((px-23)/77),j=Math.round((py-23)/77),n=j*3+i;
    if(i>=0&&i<3&&j>=0&&j<3&&Math.hypot(23+i*77-px,23+j*77-py)<21&&a.at(-1)!==n){
      if(a.at(-2)===n){a.pop();play('tap');}
      else if(!a.includes(n)&&a.length<g.p.goal.length){C.move(g.p,g.w,n);play('pin',0,.86+n*.06);}
      g.board.querySelectorAll('button').forEach((key,k)=>key.setAttribute('aria-pressed',String(a.includes(k))));
    }
    svg.querySelector('polyline').setAttribute('points',a.map(TideClues.pathPoint).concat([[px,py]]).join(' '));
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
    const id=V().focus,el=root.querySelector('.inlay');
    if(!id||!el)return;
    const prev=el.querySelector('button:focus-visible');
    el.outerHTML=TideLang.markup(surface(id));
    const hud=root.querySelector('.margins');
    if(hud)hud.outerHTML=TideLang.markup(edge(id));
    if(prev)root.querySelector(`[data-action="${prev.dataset.action}"][data-value="${prev.dataset.value}"]${prev.dataset.row?'[data-row="'+prev.dataset.row+'"]':''}`)?.focus({preventScroll:true});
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
      case 'v-machine':{
        if(value==='answer'){act('v-next');break;}
        const id=v.focus;
        play('tap');
        if(R.operate(S(),id,w,value,api)){
          const msg=R.prompt(S(),id);
          v.focus='';update('away');announce(msg);
        }else {save();render();}
        break;
      }
      case 'v-reset-direct':
      case 'v-direct':{
        const id=artId()==='mail'?'boxes':'valves',m=C.puzzles[id];
        if(v.done[id]||v.focus||artId()!==m.art)return;
        if(action==='v-reset-direct'){
          v.work[id]=C.make(m);play('turn');update();break;
        }
        const work=v.work[id]??=C.make(m);
        const previous=work.a.slice();
        C.move(m,work,+value,+row||0);
        play(id==='boxes'?'tap':'turn',0,.86+Number(value)*.065);
        if(C.solve(S(),id)){play('bolt');update();announce(m.result);}
        else {
          const el=root.querySelector('.part-'+id);
          if(el&&id==='boxes'){
            el.querySelectorAll('button').forEach((key,i)=>key.setAttribute('aria-pressed',String(!!work.a[i])));
          }else if(el){
            el.querySelectorAll('.pressure').forEach((dial,i)=>{
              const n=work.a[i],needle=dial.querySelector('.pressure-hand');
              const was=previous[i];
              if(n===was)return;
              dial.querySelector('text').textContent='ABC'[i]+' '+n;
              needle.setAttribute('transform','rotate('+(27*n-121)+')');
              const wheel=dial.nextElementSibling.querySelector('svg');
              wheel.style.transform='rotate('+(36*n)+'deg)';
              if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
                needle.animate([{transform:'rotate('+(27*was-121)+'deg)'},{transform:'rotate('+(27*n-121)+'deg)'}],{duration:245,easing:'ease-out'});
              }
            });
          }
          save();
        }
        break;
      }
      case 'v-key':press(p,w,Number(value),Number(row));break;
      case 'v-hold':press(p,w,0,0);break;
      case 'v-undo':w.a.pop();play('tap');paint();break;
      case 'v-zero':v.work[v.focus]=p?{...C.make(p),fitted:w.fitted}:{a:[]};play('turn');paint();break;
    }
  }
  let hold=null;
  root.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    const b=e.target.closest('.live-part,.terminals button');
    if(!b)return;
    TideSound.unlock(S().sound);
    b.setPointerCapture(e.pointerId);
    const kind=b.classList.contains('live-part')?'pulse':'wire';
    hold={b,kind,id:e.pointerId,start:e.timeStamp};
    if(kind==='pulse'){
      b.classList.add('sending');
      hold.timer=setTimeout(()=>{b.classList.add('long');play('pin');},380);
    }
  });
  root.addEventListener('pointermove',e=>{
    if(!hold||hold.kind!=='wire'||e.pointerId!==hold.id)return;
    const el=hold.b.closest('.terminals');
    if(!el)return;
    const r=el.getBoundingClientRect(),s=hold.b.getBoundingClientRect();
    const x=s.x+s.width/2-r.x,y=s.y+s.height/2-r.y,dx=e.clientX-r.x-x,dy=e.clientY-r.y-y;
    let wire=el.querySelector('.drag-cord');
    if(!wire){wire=document.createElement('i');wire.className='drag-cord';el.append(wire);}
    wire.style.cssText=`left:${x}px;top:${y}px;width:${Math.hypot(dx,dy)}px;transform:rotate(${Math.atan2(dy,dx)}rad)`;
  });
  function endHold(e){
    if(!hold||hold.id!==e.pointerId)return;
    const h=hold;hold=null;clearTimeout(h.timer);
    h.b.closest('.terminals')?.querySelector('.drag-cord')?.remove();
    h.b.classList.remove('sending','long');
    if(e.type==='pointercancel'||!h.b.isConnected)return;
    if(h.kind==='pulse'){
      suppress=true;act('v-key',e.timeStamp-h.start>=380?1:0,0);
    }else{
      const to=document.elementFromPoint(e.clientX,e.clientY)?.closest('.terminals button');
      if(to&&to.parentElement!==h.b.parentElement){
        suppress=true;
        const w=V().work.patch;
        w.a=[h.b.dataset.value,to.dataset.value].sort((a,b)=>Number(/^\d/.test(a))-Number(/^\d/.test(b)));
        play('bolt');paint();
      }
    }
  }
  for(const type of ['pointerup','pointercancel'])root.addEventListener(type,endHold);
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

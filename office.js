function createOffice(api) {
  const {hit, decor, icon, glass, mist, reflect, crank, defs, dial, rain, surface, series} = TideScenery;
  const {save, render, announce} = api;
  const walls = TideStory.rooms[0].walls;
  const S = api.state, {t,word}=TideLang;
  const O = () => S().office;
  const wet = () => S().phase === 'submerged';
  const play = TideSound.play;
  const remember = id => TideProgress.remember(S(), id);
  const root = document.getElementById('game');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const titles = {clock:'掛鐘', log:'交更簿', glass:'窗玻璃', safe:'封存櫃', reader:'對讀機', exit:'鐵門', landing:'沉梯間'};
  const focus = {
    // x and y refer to the 1536 x 1024 art. The last two values bound the visible object.
    clock: [766,237,386,415], log: [761,635,590,370],
    glass: [766,260,380,372], reader: [801,614,474,409],
    safe: [759,479,512,514], exit: [775,526,480,600],
  };
  let stopReflection, gesture, streak, suppressClick = false, freshMark = false, revealing, effect = '', seenSpot = null;
  function tool(id,label,art,cls='',attrs='') {
    return `<button class="room-tool ${cls}" aria-label="${label}" data-action="${id}" ${attrs}>${art}</button>`;
  }
  function soundButton() {
    return tool('audio',S().sound ? '關閉聲音':'開啟聲音',icon(S().sound?'on':'off'),'sound-tool',`aria-pressed="${S().sound}"`);
  }
  function cover() {
    return `<section class="threshold" aria-label="潮痕以下">
      <div class="shore"></div>${rain(72)}<div class="shore-shadow"></div>
      <div class="front-tools">${TideLang.toggle()}${tool('instructions','點樣玩',icon('help'),'help-tool')}${soundButton()}</div>
      <div class="front-title">
        <div class="episode"><i></i>鯨灣邨<span>全六章</span></div>
        <h1>${t('潮痕以下','Beneath<br>the Tide')}</h1>
        <p class="subtitle" lang="en">BENEATH THE TIDE</p>
        <p class="preamble">${t('報訊室傳出我細個把聲。','That voice on the radio.<br>It’s mine. I’m nine.')} </p>
        <div class="enter-buttons">
          <button data-action="begin" class="enter-room">${icon('key')}${S().started?'繼續調查':'推門入去'}</button>
          ${S().started ? '<button data-action="reset-prompt" class="front-reset">重新開始</button>':''}
        </div>
      </div>
      <div class="shore-date"><span>鯨灣邨</span>2026 &nbsp;·&nbsp; 09 &nbsp;·&nbsp; 16</div>
      <button aria-label="報訊室入口" data-action="begin" class="threshold-door"></button>
    </section>`;
  }
  function note() {
    const o=O();
    const crest=`<div class="paper-head">鯨灣邨　報訊室 <small>16 / 09 / 99</small></div>`;
    const slip=o.list?`<div class="paper-print"><h2>沉梯間　留守名冊</h2>
      <p>15　周伯　　天台屋</p><p>16　周太　　天台屋</p><p>17　陳婆婆　洗衣房</p>
      <b>共十七名街坊，等候通知。</b>
      <p class="pen">畀映雯帶隊。<br>佢話今晚要自己點名。</p></div>`:`
      <div class="paper-print"><h2>夜更　交更簿</h2>
        <p>警報一響，鐘就停。</p>
        <p>封存櫃　發報原時<br><span class="time-sample">H H　M M</span></p>
        <button data-action="prop" data-value="fold" class="carbon ${o.folded?'lifted':''}" aria-label="${o.folded?'校鐘記錄':'揭開校鐘紙'}">
          ${o.folded ? '<span class="pen">慢 4 分鐘<br><span>⌒　⌟　✦</span><br>岸　梯　燈</span>':'<span>校 鐘 記 錄</span><i></i>'}
        </button></div>`;
    return `<section class="ledger" aria-label="交更簿">${crest}${slip}
      <div class="paper-foot"><span>何素蓮</span>
        <button data-action="prop" data-value="list">${o.list?'睇交更簿':'翻去名冊'}</button>
      </div></section>`;
  }
  function safePad() {
    const code=O().code;
    const keys=['1','2','3','4','5','6','7','8','9','del','0','ok'];
    return `<div class="lock-pad brass-plate">
      <span class="plate-title">停 錄 原 時</span>
      <div class="code-strip" aria-label="${code||'四格空位'}">${series(4,i=>`<b>${code[i]??'·'}</b>`)}</div>
      <div class="pad-keys">${keys.map(n=>`<button data-action="keypad" data-value="${n}" aria-label="${n==='del'?'刪除一位':n==='ok'?'開鎖':n}">${n==='del'?icon('delete'):n==='ok'?'開':n}</button>`).join('')}</div>
    </div>`;
  }
  function census() {
    return `<div class="census brass-plate"><span class="plate-title">沉梯間　點名</span>
      <div class="drums">${series(2, i => `<div class="wheel">
        <button data-action="wheel" aria-label="${i?'個位':'十位'}加一" data-value="${i}">＋</button>
        <output>${O().counter[i]}</output>
        <button data-action="wheel" aria-label="${i?'個位':'十位'}減一" data-value="${i+2}">−</button>
        </div>`)}</div><span>在場總人數</span>
      <button class="press-latch" data-action="prop" data-value="pull">壓 低 門 柄</button>
    </div>`;
  }
  function safe(wide) {
    const o=O();
    const hollow = decor('hollow',[541,266,434,430],`<div class="velvet-slot ${o.taken?'empty-cradle':''}">${crank()}</div><div class="inner-label">對讀機　回帶柄</div>`);
    const doorLeaf = decor('steel-front '+(o.opened?'swung':''),[541,266,434,430]);
    let html = (o.opened?hollow:'')+doorLeaf;
    if (o.unlocked && !o.opened) html+=decor('greenlight',[738,376,55,12]);
    if (wide) return html+hit('safe','行近封存櫃',[500,224,523,520]);
    if (!o.unlocked) return html;
    if (!o.opened) return html+hit('open','拉開櫃門',[551,362,408,249],'<i class="glint"></i>','grip');
    if (!o.taken) return html+hit('take','攞起回帶柄',[610,304,305,308]);
    return html+hit('empty','摸吓凹痕',[597,301,302,298]);
  }
  function door(wide) {
    const o=O();
    const visible=o.doorOpen;
    let html='';
    if (visible) {
      html=decor('corridor',[555,151,427,766])+decor('hinged',[555,151,427,766]);
    } else if (wet()) {
      html=decor('door-light',[545,893,433,56])+(wide?decor('door-digits',[692,472,153,127],`<span>${o.counter.split('').join(' ')}</span>`):'');
    }
    if (visible) return html+hit('walk','行入沉梯間',[562,161,416,742]);
    if (!wide) return html+hit('pull',wet()?'鐵門把手':'試吓門柄',[797,423,210,232]);
    return html+(wide?hit('exit','行近鐵門',[554,154,428,764]):'');
  }
  function windowProps(wide) {
    const o=O(), machine=S().machine;
    let html=glass(o.wiped, freshMark);
    html+=decor('gauge-needle',[815,494,124,57],`<i style="transform:rotate(${-48+o.turns*24}deg)"></i>`);
    const slot = decor('axle',[844,576,75,75],'<i></i>');
    html+=slot;
    if(machine) html+=decor('installed',[783,515,197,197],`<div class="lever-rotor" style="transform:rotate(${o.turns*90}deg)">${crank()}</div>`);
    if(o.turns) html+=decor('paper-ribbon',[778,723,226,202],`<div style="--feed:${o.turns}"><span>16·09·1999</span><span>03 : 17　已發</span><span>− 47 s</span><span>樓 梯　⋯</span></div>`);
    if(wide) return html+hit('glass','行近玻璃',[334,96,865,329])+hit('reader','行近對讀機',[505,435,524,356]);
    if(o.detail==='glass') return html+hit('wipe',o.wiped?'再睇刻痕':'抹開玻璃上嘅水氣',[334,96,865,329]);
    return html+(o.turns?hit('paper','睇吓紙帶',[800,722,185,151]):'')+hit('mic','聽喇叭',[592,455,186,213])+
      hit('crank',machine?'轉動回帶柄':'半月形銅槽',[791,525,196,185],machine?'':'<i class="glint"></i>','drive');
  }
  function adjustClock(minute){
    const o=O();
    o.minute=(minute+60)%60;
    root.querySelector('.minute-arm')?.setAttribute('transform','rotate('+6*o.minute+')');
    root.querySelector('.hour-arm')?.setAttribute('transform','rotate('+(90+o.minute/2)+')');
    const readout=root.querySelector('.clock-adjust output');
    if(readout)readout.textContent='03:'+String(o.minute).padStart(2,'0');
    play(o.minute===17?'pin':'tap',0,o.minute===17?1.5:1);
  }
  function calibration(){
    return `<div class="clock-adjust">
      <button data-action="adjust" data-value="-1" aria-label="${t('慢一分鐘','Back one minute')}">−</button>
      <output>03:${String(O().minute??13).padStart(2,'0')}</output>
      <button data-action="adjust" data-value="1" aria-label="${t('快一分鐘','Forward one minute')}">＋</button>
      <button data-action="adjust" data-value="0" aria-label="${t('復位','Reset')}">↺</button>
    </div>`;
  }
  function desk(wide) {
    const o=O();
    let html=dial(o.folded?o.minute:13)+decor('ledger-ink',[516,586,488,98],'<span>鯨灣邨　交更記錄</span><i></i><i></i><i></i>');
    if(!o.folded) html+=decor('dogear',[859,596,110,66]);
    if(wide) return html+hit('log','行近交更簿',[440,542,627,195])+hit('clock','行近掛鐘',[601,77,331,336])+
      hit('flask','摸暖水壺',[981,342,98,200])+hit('lamp','望向枱燈',[307,267,257,184]);
    if(o.detail==='clock') return html+hit('listen',o.folded?t('撥動分針','Turn minute hand'):'貼近掛鐘聽',[601,74,334,325]);
    return html;
  }
  function hud(detail) {
    const o=O(), s=S(), held=TideProgress.inventory(s);
    const direction=offset=>walls[(walls.findIndex(w=>w.id===o.wall)+offset+4)%4];
    const nav=detail ? tool('retreat','退後',icon('down'),'retreat') :
      tool('turn',t('向左轉去','Turn left to ')+direction(-1).name,icon('left'),'turn turn-left','data-value="-1"')+
      tool('turn',t('向右轉去','Turn right to ')+direction(1).name,icon('right'),'turn turn-right','data-value="1"');
    const phase=s.echo && detail!=='landing' ? tool('switch-time',wet()?'撥返今夜':'撥去沉夜',`<i class="flip"></i>${wet()?'沉夜':'今夜'}`,'time-switch') : '';
    const items=held.map(id=>tool('item',TideStory.items[id].label,id==='handle'?crank():TideStory.items[id].label,
      'pocket-item',`data-value="${id}" aria-pressed="${api.selected()===id}"`)).join('');
    return `<nav class="room-tools" aria-label="探索">
      ${tool('fieldbook','打開手記同提示',icon('journal')+'<span>手記</span>','notebook')}
      ${soundButton()}${nav}${phase}${items?`<div class="pocket">${items}</div>`:''}
    </nav>`;
  }
  function stage() {
    const o=O(), wide=!o.detail, landing=o.detail==='landing';
    const art=landing?'stairs':o.wall;
    const title=word(titles[o.detail])||walls.find(w=>w.id===o.wall).name;
    const props=landing?'':({window:windowProps,desk,vault:safe,door})[o.wall](wide);
    const device=o.detail==='log'?note():o.detail==='safe'&&!o.unlocked?safePad():
      o.detail==='exit'&&wet()&&!o.doorOpen?census():'';
    const end=landing?`<div class="chapter-end"><p>第一章　／　潮痕以下</p><h2>沉梯間</h2>
      <p>「媽，今次我數埋自己喇。」</p>
      <button class="enter-room" data-action="stairs">繼續落樓</button></div>`:'';
    const meta=(wet()?t('沉夜','1999'):t('今夜','2026'))+' · '+title;
    return `<section aria-label="${meta}" class="office ${wet()?'high-tide':''} ${wide?'wide':'near'} ${o.detail} ${device?'use-device':''} ${effect}">
      ${defs}
      <div class="room-fill" style="background-image:url('assets/${art}.jpg')"></div>
      <div class="camera">
        <div class="world">
          <img class="wall-art" draggable="false" alt="" src="assets/${art}.jpg">
          ${props}
          ${wet()&&!landing?surface():''}
          ${wide?decor('pool-light',({desk:[197,133,560,542],window:[720,421,296,186],vault:[470,32,540,394],door:[540,-9,475,228]})[art]):''}
        </div>
      </div>
      ${device?`<div class="workplane">${device}</div>`:''}
      ${o.detail==='clock'&&o.folded?calibration():''}${end}${hud(o.detail)}
      <div class="chapter-stamp" aria-hidden="true">${wet()?t('一九九九','1999'):t('二〇二六','2026')}　·　${title}</div>
    </section>`;
  }

  function layout() {
    const el = root.querySelector('.world');
    if(!el) return;
    const W=root.clientWidth, H=root.clientHeight;
    const o=O();
    let x=768,y=512,s=Math.max(H/1024, Math.min(W/1536, H/794));
    let destY=H/2;
    if(focus[o.detail]) {
      const [cx,cy,w,h]=focus[o.detail];
      x=cx;y=cy;
      const narrow=W/H<.8;
      s=Math.min(W/w,(H-(narrow?120:40))/h);
      if(o.detail==='glass') s=Math.max(s,Math.min(H/490,W/338));
      if(o.detail==='reader') {
        x=800; y=651;
        s=Math.min(W/365,(H-(narrow?132:12))/466);
      }
      if(o.detail==='safe') {
        s=o.unlocked?Math.min(W/426,(H-16)/473):Math.max(s,Math.min(W/230,H/214));
      }
      if(o.detail==='exit') {
        if (wet()) {x=772; y=533;s=Math.min(W/311,H/260);}
        else {x=931; y=533;s=Math.min(W/215,H/212);}
      }
      destY=(H-(narrow?24:0))/2;
    } else if (o.wall==='desk') y=465;
    const left=(W/2-x*s), top=destY-y*s;
    el.style.cssText=`width:${1536*s}px;height:${1024*s}px;left:${Math.round(left)}px;top:${Math.round(top)}px;--u:${s}px`;
    // Extend the edge of a close shot on extreme aspect ratios without clipping its controls.
    el.classList.toggle('blend-x',left>1||left+1536*s<W-1);
    el.classList.toggle('blend-y',top>1||top+1024*s<H-1);
  }
  new ResizeObserver(layout).observe(root);
  window.addEventListener('resize',layout);
  function mounted(active, coverScreen) {
    stopReflection?.();
    stopReflection=null;
    document.body.classList.toggle('immersed',active || coverScreen);
    if (!active) {
      clearTimeout(revealing);
      gesture=streak=null;
      TideSound.place(coverScreen?'shore':null);
      seenSpot=null;
      return;
    }
    const o=O();
    const spot=o.wall+':'+o.detail;
    if(seenSpot!==spot) {
      clearTimeout(revealing);
      if(seenSpot && !effect && !reduce.matches) root.querySelector('.office').classList.add(o.detail?'approach':'recede');
      seenSpot=spot;
    }
    layout();
    const canvas=root.querySelector('.moisture canvas');
    streak=canvas?mist(canvas,o.wiped):null;
    const water=root.querySelector('canvas.water');
    if(water)stopReflection=reflect(water,root.querySelector('.wall-art'),reduce.matches);
    TideSound.place(o.wall,o.detail,wet());
    effect=''; freshMark=false;
  }
  function update(animation='') {
    effect=reduce.matches?'':animation;
    save(); render();
  }
  function turn(dir) {
    const o=O();
    if(o.detail) return;
    const idx=walls.findIndex(w=>w.id===o.wall);
    o.wall=walls[(idx+dir+4)%4].id;
    announce('');
    update(dir>0?'turning-right':'turning-left');
  }
  function back() {
    if(!O().detail) return;
    O().detail='';
    announce('');
    update();
  }
  function approach(id) {
    const o=O();
    o.detail=id;
    announce('');
    if(id==='clock') remember('stoppedClock');
    if(id==='log') play('page');
    update();
    if(id==='glass'&&!o.wiped) announce('玻璃起晒霧。');
    if(id==='exit'&&!wet()) announce(S().echo?'把鎖喺另一晚先郁。':'道門反鎖咗。門罅有風吹入嚟。');
    if(id==='reader'&&o.taken&&!S().machine) announce(api.selected()==='handle'?'軸心都係半月形。':'個銅柄應該啱用。');
  }
  function wipe() {
    if(O().wiped) { announce('最後嗰一劃，刻喺玻璃出面。');return; }
    O().wiped=true;
    remember('glass');
    play('scrape');
    freshMark=true;
    announce('');
    update();
    play('pin',.70,.73);
    revealing=setTimeout(()=>{
      if(!document.querySelector('.office.glass')||api.modal())return;
      announce('……我已經停咗手。');
    },1540);
  }
  function key(value) {
    const o=O();
    if(o.unlocked) return;
    const pad=root.querySelector('.lock-pad');
    if(value==='ok') {
      if(TideProgress.solve(S(),'safe',o.code)) {
        play('bolt'); update();
        announce('門栓鬆咗。');
        return;
      }
      play('slam');
      announce(o.code.length<4?'仲有空格。':'門栓卡住咗。');
      if(o.code.length===4)o.code='';
      if(!reduce.matches) pad.animate([{transform:'translateX(-6px)'},{transform:'translateX(5px)'},{transform:'none'}],{duration:165});
    } else {
      if(value==='del')o.code=o.code.slice(0,-1);
      else if(o.code.length<4)o.code+=value;
      else{announce('四位數字齊喇。');return;}
      play('tap',0,1+o.code.length*.04);
      announce('');
    }
    const strip=pad.querySelector('.code-strip');
    strip.setAttribute('aria-label',o.code||word('四格空位'));
    [...strip.children].forEach((el,i)=>el.textContent=o.code[i]||'·');
    save();
  }
  function wind(steps=1, dragged=0) {
    const s=S(),o=O();
    if(!s.machine) {
      if(api.selected()==='handle'&&TideProgress.use(s,'handle','reader')) {
        api.select(null);
        play('bolt'); update();
        announce('咬合咗。順時針轉，或者逐格撳。');
      } else announce(o.taken?'先揀右下角嘅銅柄。':'軸心有個半月形嘅凹槽。');
      return;
    }
    if(s.echo) {toggleTime();return;}
    const start=o.turns;
    o.turns=Math.min(4,o.turns+steps);
    play('turn',0,1+o.turns*.06);
    const done=o.turns===4;
    if(done) {
      TideProgress.phase(s,'submerged');
      remember('child');
      play('radio',.12); play('knock',1.05);
      announce('「阿雯，數齊人先好開門。」');
    } else {
      announce(['','「喂？媽，聽唔聽到？」','「樓梯冇鐘聲呀。」','「三個五，仲有兩個……」'][o.turns]);
    }
    update(done?'surge':'');
    if(!reduce.matches) {
      const rotor=root.querySelector('.lever-rotor');
      rotor?.animate([{transform:`rotate(${start*90+dragged}deg)`},{transform:`rotate(${o.turns*90}deg)`}],{duration:290,easing:'ease-out'});
      root.querySelector('.gauge-needle i')?.animate([{transform:`rotate(${-48+start*24}deg)`},{transform:`rotate(${-48+o.turns*24}deg)`}],{duration:260});
    }
    if(done) revealing=setTimeout(()=>{
      if(!api.modal() && root.querySelector('.office.reader.high-tide'))announce('背後，鐵門響咗幾下。');
    },3200);
  }
  function toggleTime() {
    if(!S().echo || !TideProgress.phase(S(),wet()?'present':'submerged'))return;
    play('radio'); update('surge');
    announce(wet()?'一九九九年。水又湧返入嚟。':'二〇二六年。地下得返一條水痕。');
  }
  function pull() {
    const o=O();
    if(!wet()) {play('slam');announce('鎖死咗。門柄冰凍。');return;}
    if(!TideProgress.solve(S(),'census',o.counter)){
      play('knock');
      announce(o.counter==='17'?'「阿雯，攞住支筆嗰個呢？」':'人數對唔上。窗邊傳嚟一下刮玻璃聲。');
      return;
    }
    o.detail='';
    play('bolt');play('open',.27);
    update('opening-door');
    announce('「十八。媽，齊人喇。」');
  }
  function prop(id) {
    const o=O();
    if(Object.hasOwn(focus,id)){approach(id);return;}
    switch(id) {
      case 'wipe': wipe();break;
      case 'fold':
        if(o.folded){announce('阿媽個「蓮」字，永遠少一點。');break;}
        play('page');o.folded=true;remember('shiftLog');update('folding');break;
      case 'list':
        play('page');o.list=!o.list;if(o.list)remember('roster');update('flipping');break;
      case 'open':
        if(!o.unlocked)return;
        play('open');o.opened=true;remember('cabinet');announce('');update('opening-safe');break;
      case 'take':
        if(!o.opened||o.taken)return;
        o.taken=S().cabinet=true;play('pin');api.select('handle');update('picked');announce('攞到回帶柄。柄身刻住「對讀」。');break;
      case 'crank': wind();break;
      case 'pull': pull(); break;
      case 'walk':
        if(!o.doorOpen)return;
        play('open'); o.crossed=true; approach('landing');break;
      case 'paper':
        play('page');
        announce(['','一九九九年九月十六號。','凌晨三點十七分，已發出。','中間唔見咗四十七秒。','已發出。但係樓梯嗰欄……點解係空白？'][o.turns]);
        break;
      case 'mic':
        play('radio');
        if(S().echo) {remember('child');save();announce('「攞住支筆嗰個呢？」');}
        else announce('喇叭入面有電流聲。');
        break;
      case 'listen': if(o.folded){adjustClock((o.minute??13)+1);save();break;}if(wet())play('tap');announce(wet()?'秒針郁緊……但係行唔出嗰一秒。':'停咗。連一下滴答聲都冇。');break;
      case 'flask': announce(wet()?'壺蓋燙手。阿媽啱啱裝過水。':'上次飲過呢壺涼茶，係廿七年前。');break;
      case 'lamp': play('tap');remember('lampshade');save();announce('枱燈明明冇插蘇。電線點解駁去牆鐘？');break;
      case 'empty': announce('絨布畀個銅柄壓到褪晒色。');break;
    }
  }
  function act(id,value) {
    switch(id) {
      case 'prop': prop(value);break;
      case 'retreat':back();break;
      case 'turn':turn(Number(value));break;
      case 'switch-time':toggleTime();break;
      case 'keypad':key(value);break;
      case 'adjust':adjustClock(Number(value)?(O().minute??13)+Number(value):13);save();break;
      case 'wheel':{
        const n=Number(value), i=n%2, digits=O().counter.split('');
        digits[i]=String((Number(digits[i])+(n<2?1:9))%10);
        O().counter=digits.join('');
        root.querySelectorAll('.wheel output')[i].textContent=digits[i];
        play('tap',0,.9+i*.29);save();break;
      }
      case 'stairs':
        O().detail='';api.go('stairs');break;
    }
  }
  function keys(e) {
    if(e.metaKey||e.ctrlKey||e.altKey||api.modal()||!root.querySelector('.office'))return;
    const k=e.key, o=O();
    if(!o.detail && ['ArrowLeft','ArrowRight'].includes(k)) turn(k==='ArrowLeft'?-1:1);
    else if(o.detail && ['Escape','ArrowDown'].includes(k))back();
    else if(o.detail==='safe'&&!o.unlocked){
      if(/^\d$/.test(k)) key(k);
      else if(k==='Backspace')key('del');
      else if(k==='Enter'&&!e.target.closest('button'))key('ok');
      else return;
    } else return;
    e.preventDefault();
  }
  function pos(e,rect) { return [(e.clientX-rect.left)*1024/rect.width,(e.clientY-rect.top)*380/rect.height]; }
  function angle(e,r) { return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2); }
  root.addEventListener('pointerdown', e=>{
    suppressClick=false;
    if(!e.isPrimary||e.button!==0||!e.target.closest('.camera'))return;
    const target=e.target.closest('.touch-prop');
    const id=target?.dataset.value;
    const swipe=!O().detail;
    const erase=id==='wipe'&&!O().wiped;
    const spin=id==='crank'&&S().machine&&!S().echo;
    const clock=id==='listen'&&O().folded;
    if(!swipe&&!erase&&!spin&&!clock)return;
    const rect=target?.getBoundingClientRect();
    gesture={id:e.pointerId, x:e.clientX, y:e.clientY, rect, spin, erase, swipe, clock, total:0,
      prev:erase?pos(e,rect):spin?angle(e,rect):null};
    (target||e.target).setPointerCapture(e.pointerId);
  });
  root.addEventListener('pointermove',e=>{
    const g=gesture;
    if(!g||e.pointerId!==g.id)return;
    if(g.clock&&Math.hypot(e.clientX-g.x,e.clientY-g.y)>6){
      g.moved=true;
      const m=(Math.round(angle(e,g.rect)*30/Math.PI)+75)%60;
      if(m!==O().minute)adjustClock(m);
    }
    if(g.erase&&streak) {
      const p=pos(e,g.rect);
      streak(g.prev,p);g.prev=p;
    }
    if(g.spin) {
      const a=angle(e,g.rect);
      const delta=a-g.prev;g.prev=a;
      g.total=Math.max(0,g.total+Math.atan2(Math.sin(delta),Math.cos(delta)));
      root.querySelector('.lever-rotor').style.transform=`rotate(${O().turns*90+g.total*180/Math.PI}deg)`;
    }
  });
  root.addEventListener('pointercancel',()=>{
    if(gesture?.spin||gesture?.erase)render();
    gesture=null;
  });
  root.addEventListener('pointerup',e=>{
    const g=gesture;
    if(!g||e.pointerId!==g.id)return;
    gesture=null;
    const dx=e.clientX-g.x,dy=e.clientY-g.y;
    if(g.clock&&g.moved){suppressClick=true;save();}
    else if(g.swipe && Math.abs(dx)>49 && Math.abs(dx)>Math.abs(dy)*1.3) {
      suppressClick=true;turn(dx<0?1:-1);
    } else if(g.erase) {
      suppressClick=true;wipe();
    } else if(g.spin) {
      suppressClick=true;wind(Math.max(1,Math.round(g.total/(Math.PI/2))),g.total*180/Math.PI);
    }
  });
  root.addEventListener('click',e=>{
    if(!suppressClick||e.detail===0)return;
    suppressClick=false;e.stopPropagation();e.preventDefault();
  },true);
  return {cover,stage,act,keys,mounted};
}

(() => {
  'use strict';

  const root = document.getElementById('game');
  const overlay = document.getElementById('overlay');
  const panel = document.getElementById('panel');
  const status = document.getElementById('message');
  const story = TideStory;
  const progress = TideProgress;

  const seals = [
    { id: 'lamp', label: '燈', symbol: '✦' },
    { id: 'shore', label: '岸', symbol: '⌒' },
    { id: 'stair', label: '梯', symbol: '⌟' },
  ];
  const blankInputs = () => ({ gate: [], splicer: [], patch: ['', '', ''], drawer: [] });

  let state = progress.read();
  const {t,word}=TideLang;
  TideLang.set(state.language);
  let screen = 'cover';
  let currentPanel = null;
  let selected = null;
  let journalSelection = null;
  let hintKey = null;
  let hintLevels = {};
  let input = blankInputs();
  let feedback = '';
  let toastTimer;

  let missingSave = false;
  let queuedEnding = null;

  function save() {
    missingSave = !progress.write(state);
  }

  function announce(message) {
    clearTimeout(toastTimer);
    status.textContent = word(message);
    if (!message) { status.classList.remove('show'); return; }
    status.classList.add('show');
    toastTimer = setTimeout(() => {
      status.classList.remove('show');
      status.textContent = '';
    }, 3300);
  }

  function action(label, name, extra = '') {
    return `<button type="button" data-action="${name}" ${extra}>${label}</button>`;
  }

  function writeReplacing(target, html) {
    const focused = document.activeElement;
    const hadFocus = target.contains(focused) && focused.matches('button');
    const key = hadFocus ? [focused.dataset.action, focused.dataset.value, focused.dataset.row] : null;
    target.innerHTML = TideLang.markup(html);
    if (!key) return;
    const match = [...target.querySelectorAll('button:not(:disabled)')].find(button =>
      button.dataset.action === key[0] && button.dataset.value === key[1] && button.dataset.row === key[2]);
    match?.focus({ preventScroll: true });
  }

  const office = createOffice({
    state: () => state, selected: () => selected, select: item => { selected = item; },
    modal: () => overlay.open, save, render, announce, go: changeRoom,
  });

  function phaseSwitch() {
    return `<div class="phase-switch" role="group" aria-label="對讀房間">
      ${action('今夜', 'phase', `data-value="present" aria-pressed="${state.phase === 'present'}"`)}
      ${action('沉夜', 'phase', `data-value="submerged" aria-pressed="${state.phase === 'submerged'}"`)}
    </div>`;
  }

  const C=TideChapters;
  C.restore(state);
  const voyage=createVoyage({state:()=>state,selected:()=>selected,save,render,announce,modal:()=>overlay.open,decision:()=>open('decision')});
  const inOffice=()=>state.voyage.chapter===1 && state.room==='office';
  function mapPanel(){
    const v=state.voyage,idx=v.chapter;
    const chapters=C.chapters.map((c,i)=>!i?'':action('<small>'+C.number(i)+'</small>'+c.name,'jump',
      'class="utility '+(i===idx?'active':'')+'" data-value="'+i+'" '+(i>v.furthest?'disabled':''))).join('');
    const list=idx===1?C.chapters[1].rooms.filter(id=>id==='office'||(state.office.crossed&&progress.canEnter(state,id))):
      C.chapters[idx].rooms.concat(idx===5&&v.done.hatch?['secret']:[]);
    const places=list.map(id=>action(id==='office'?'報訊室':C.rooms[id][0],'visit','class="utility" data-value="'+id+'"')).join('');
    return description('鯨灣邨　·　行過嘅路','章節同地點','<div class="map-grid">'+chapters+'</div><p>'+voyage.label()+'</p><div class="map-grid">'+places+'</div><p class="muted-text">可以返去搵線索。已解開嘅機關會保持原樣。</p>');
  }

  function endingScreen() {
    const ending = story.endings[state.ending];
    return `<section class="cover ending" aria-label="遊戲結局">
      <div class="cover-picture dawn-picture"></div><div class="cover-shading"></div>
      <div class="cover-layout">
        <header class="cover-header">${TideLang.toggle()}<div class="fieldmark"><span class="fieldmark-icon" aria-hidden="true">≋</span> 潮痕以下</div></header>
        <div class="cover-copy ending-copy"><p class="eyebrow">${t('結局','Ending')} ${ending.number} · ${state.endings.length} / ${Object.keys(story.endings).length} ${t('已發現','found')}</p>
          <h1>${ending.title}</h1>${paragraphs(ending.lines)}
          <div class="ending-actions">${action('返回交檔前', 'rewind', 'class="primary"')}${action('返回封面', 'cover', 'class="quiet-button"')}</div>
        </div>
        <footer class="cover-footer"><span>鯨灣邨 · 凌晨過後</span></footer>
      </div>
    </section>`;
  }

  function render() {
    const active = screen === 'play' && inOffice();
    writeReplacing(root, screen === 'cover' ? office.cover() : screen === 'ending' ? endingScreen() : active ? office.stage() : voyage.stage());
    office.mounted(active, screen === 'cover');
    voyage.mounted();
  }

  function paragraphs(lines) {
    return lines.map(line => `<p>${line}</p>`).join('');
  }

  function record(id,full=false) {
    if(!full) {
      const briefs={
        revisedNotice:t('03:17　全邨已通知。','03:17 · All floors notified.'),
        floodHeights:'',gateSlip:t('17 張求助單。冇回覆。','17 calls. No reply.'),
        speakerMark:t('「我換咗卷白紙畀佢哋。」','“I gave them a blank roll.”'),
        proof:t('「媽，樓梯冇鐘聲。」','“Mum, no bell on the stairs.”'),
        ports:t('A 主線　B 後備　C 人手<br>11 天台　17 校驗　24 樓梯','A Main　B Backup　C Manual<br>11 Roof　17 Tester　24 Stairs'),
        contactMarks:t('24 冇通過電。','No current at 24.'),
        audit:t('警報播返畀發報嗰個。','The warning went back to its sender.'),
        envelope:t('「我哋把聲，留返畀我哋。」','“Let us keep our voices.”')
      };
      if(Object.hasOwn(briefs,id))return briefs[id]?`<p class="quick-line">${briefs[id]}</p>`:'';
    }
    const entry = story.entries[id];
    return `<div class="record">${TideClues.picture(id)}<p class="record-meta">${entry.meta}</p>${paragraphs(entry.lines)}</div>`;
  }

  function description(eyebrow, title, body) {
    return { eyebrow, title, body };
  }

  function rowActions(puzzle) {
    return `<div class="panel-actions">${action('清除', 'clear', `class="quiet-button" data-value="${puzzle}"`)}
      ${action({ gate: '拉閘', splicer: '接合紙帶', drawer: '打開抽屜', patch: '提交查核' }[puzzle], 'solve', `class="primary" data-value="${puzzle}"`)}</div>`;
  }

  function tokens(puzzle, options, slotCount) {
    const selectedOptions = input[puzzle];
    const slots = Array.from({ length: slotCount }, (_, index) => {
      const option = options.find(item => item.id === selectedOptions[index]);
      return `<span class="token-slot ${option ? 'filled' : ''}">${option ? option.label : '—'}</span>`;
    }).join('');
    return `<div class="token-slots" aria-label="輸入次序">${slots}</div>
      <div class="token-grid">${options.map(option => action(`<span aria-hidden="true">${option.symbol}</span>${option.label}`, 'token',
        `class="token" data-value="${option.id}" aria-pressed="${selectedOptions.includes(option.id)}"`)).join('')}</div>${rowActions(puzzle)}`;
  }

  function useButton(id, label) {
    if (selected === id) return action(label, 'use', 'class="primary"');
    if (!selected && progress.inventory(state).includes(id)) return `<p class="muted-text">睇吓物件欄有冇啱用嘅嘢。</p>`;
    return selected ? '<p class="muted-text">手上呢件物件唔啱個接口。</p>' : '';
  }

  function gaugePanel() {
    if (state.phase === 'present') return description('沉梯間 · 今夜', '潮位板', `${record('revisedNotice')}${phaseSwitch()}`);
    const levels = story.places.map(place => `<div class="ruler-row ${Number(place.height) < 5.1 ? 'below-mark' : ''}">
      <span class="ruler-symbol" aria-hidden="true">${place.symbol}</span><span>${place.label}</span><span class="ruler-height">${place.height} m</span></div>`);
    levels.splice(1, 0, '<div class="water-mark">最高水位 <strong>5.1 m</strong></div>');
    return description('沉梯間 · 沉夜', '潮位板', `<div class="ruler">${levels.join('')}</div>${record('floodHeights')}${phaseSwitch()}`);
  }

  function gatePanel() {
    if (state.gate) return description('沉梯間 · 閘門已開', '分流閘', `${record('gateSlip')}${action('入覆寫室', 'room', 'class="primary" data-value="archive"')}`);
    return description('沉梯間 · 水位回條', '分流閘', `<p>${t('水浸到邊？由低至高。','Flooded places, lowest first.')}</p>${tokens('gate', story.places, 3)}`);
  }

  function speakerPanel() {
    if (state.tape) return description('沉梯間', '喇叭箱', record('speakerMark'));
    if (state.phase === 'present') return description('沉梯間 · 今夜', '喇叭箱', t('<p>焊死咗。</p>','<p>Welded shut.</p>') + phaseSwitch());
    return description('沉梯間 · 沉夜', '喇叭箱', `<p>${t('紙帶仲係乾嘅。','The tape is dry.')}</p>
      ${action('攞起原始紙帶', 'take-tape', 'class="primary"')}`);
  }

  function splicePanel() {
    if (state.spliced) return description('覆寫室 · 原稿已復原', '四十七秒', record('proof'));
    if (!state.loaded) return description('覆寫室 · 穿孔讀取器', '紙帶機', `<div class="reel-art" aria-hidden="true"><i></i><i></i></div>
      <p>${t('穿孔紙帶','Punched tape')}</p>${useButton('tape', '裝入原始紙帶')}`);
    const slots = input.splicer.map(id => story.fragments.find(fragment => fragment.id === id).label);
    while (slots.length < 4) slots.push('—');
    return description('覆寫室 · 四段紀錄', '接合紙帶', `<p>${t('由 03:17 開始，接返兩邊記號。','Start at 03:17. Match the cut edges.')}</p>
      <div class="token-slots" aria-label="紙帶次序">${slots.map(label => `<span class="token-slot ${label === '—' ? '' : 'filled'}">${label}</span>`).join('')}</div>
      <div class="tape-options">${story.fragments.map(fragment => action(`<span class="tape-meta"><strong>${fragment.label}</strong><span>${fragment.duration.slice(0,2)}s</span></span>${TideClues.strip(fragment.id)}`, 'token',
        `class="tape-fragment" data-value="${fragment.id}" aria-pressed="${input.splicer.includes(fragment.id)}"`)).join('')}</div>
      ${rowActions('splicer')}`);
  }

  function patchPanel() {
    if (state.audited) return description('覆寫室 · 已查核', '回路板', `${record('audit')}${action('接電話', 'answer', 'class="primary"')}`);
    const wet = state.phase === 'submerged';
    const note = wet ? 'contactMarks' : 'ports';
    const map = wet ? '<div class="circuit wet-circuit"><strong>B</strong><span>→</span><strong>17</strong><span>／</span><strong>24 ○</strong></div>' :
      '<div class="circuit"><strong>A B C</strong><span>／</span><strong>11 17 24</strong></div>';
    const rows = story.routes.map((route, index) => `<div class="route-row"><p>${route.label}</p><div>${route.options.map(([id, label]) => action(label, 'route',
      `class="route-option" data-row="${index}" data-value="${id}" aria-pressed="${input.patch[index] === id}"`)).join('')}</div></div>`).join('');
    const auditForm = state.spliced ? `<div class="route-form">${rows}${rowActions('patch')}</div>` : t('<p>先接好紙帶。</p>','<p>Splice the tape first.</p>');
    return description(`覆寫室 · ${wet ? '沉夜' : '今夜'}`, '回路板', `${phaseSwitch()}${map}${record(note)}${auditForm}`);
  }

  function drawerPanel() {
    if (state.mandate) return description('覆寫室 · 住戶授權', '私人抽屜', record('envelope'));
    if (state.phase === 'present') return description('覆寫室 · 今夜', '私人抽屜', `<p>${t('扭扣生鏽。','Rusted shut.')}</p>` + phaseSwitch());
    return description('覆寫室 · 沉夜', '私人抽屜', `<p>${t('「映雯收」　過海嗰陣點數？','“For Ying-man.” The ferry rhyme.')}</p>${tokens('drawer', seals, 3)}`);
  }

  function journal() {
    const pages = [...state.notes].reverse();
    for(let n=state.voyage.furthest;n>=2;n--){
      const last=pages.findLastIndex(id=>C.puzzles[id]?.chapter===n);
      pages.splice(last+1,0,'scene'+n);
    }
    const active = pages.includes(journalSelection) ? journalSelection : pages[0];
    const entries = pages.map(id => action(story.entries[id].label, 'read-note',
      `class="note-tab" data-value="${id}" aria-pressed="${id === active}"`)).join('');
    const body = active ? `<div class="journal-layout"><div class="journal-list" aria-label="已收集線索">${entries}</div>
      <section class="journal-entry" aria-label="${story.entries[active].label}"><h3>${story.entries[active].label}</h3>${record(active,true)}</section></div>` : '<p>你仲未記低線索。</p>';
    return description(`${state.notes.length} ${t("項線索","clues")}`, '調查手記', body);
  }

  function hintPanel() {
    const job=C.job(state,hintKey==='optional');
    const key=hintKey==='letter'?'letter':job.key;
    const lines=key==='letter'?story.hints.letter:job.hints;
    const level = hintLevels[key] ?? 0;
    const body = level === 0 ? t('<p>位置 → 提示 → 解法</p>','<p>Place → Hint → Answer</p>') :
      `<ol class="hint-list">${lines.slice(0, level).map(line => `<li>${line}</li>`).join('')}</ol>`;
    const optional = state.voyage.chapter===5 && !state.voyage.done.wick && state.voyage.done.board && hintKey!=='optional' ? action('暗門提示','hint-extra','class="quiet-button"') : state.voyage.chapter===1 && state.gate && !state.mandate && key !== 'letter' ? action('私人抽屜提示', 'hint-letter', 'class="quiet-button"') : '';
    return description('分層提示', key === 'letter' ? '私人抽屜' : voyage.label(),
      `${body}<div class="panel-actions">${optional}${level < lines.length ? action(level === 2 ? '顯示解法' : '睇下一層提示', 'hint-next', 'class="primary"') : ''}</div>`);
  }

  function decision() {
    const options = Object.entries(story.endings).filter(([id]) => progress.canChoose(state, id));
    return description('查核回條 · 等候交檔', '點樣留下四十七秒？', `<div class="decision-options">
      ${options.map(([id, ending]) => action(`<strong>${ending.label}</strong><span>${ending.description}</span>`, 'queue-ending', `class="decision-card" data-value="${id}"`)).join('')}</div>
      ${state.voyage.done.wick ? '' : t('<p>第五章嘅暗門後，仲有一個選擇。</p>','<p>Another choice lies behind the hidden door in Chapter 5.</p>')+action('返回水底站牌','return-deep','class="utility"')}`);
  }

  function panelContent(id) {
    switch (id) {
      case 'gauge': return gaugePanel();
      case 'gate': return gatePanel();
      case 'speaker': return speakerPanel();
      case 'splicer': return splicePanel();
      case 'patch': return patchPanel();
      case 'drawer': return drawerPanel();
      case 'journal': return journal();
      case 'hint': return hintPanel();
      case 'decision': return decision();
      case 'confirm-ending': {
        const ending = story.endings[queuedEnding];
        return description('最後一次核對', ending.label, `<p>${ending.description}</p><div class="panel-actions">
          ${action('返回', 'decision', 'class="quiet-button"')}${action('確認交檔', 'choose-ending', 'class="primary"')}</div>`);
      }
      case 'item-detail': return description('隨身物件', '住戶授權書', record('envelope',true));
      case 'map':return mapPanel();
      case 'fieldbook': return description(voyage.label(),state.voyage.chapter===4?'素蓮嘅手記':'映雯嘅手記', `<p>${C.job(state).text}</p>
        <div class="menu-actions">
          ${action('繼續探索','close','class="primary"')}
          ${action(t('翻查線索 ','Clues ')+state.notes.length,'journal','class="utility"')}
          ${action('逐層提示','hint','class="utility"')}
          ${action('顯示觸點','highlight','class="utility"')}
          ${action('章節同地點','map','class="utility"')}
          ${action('點樣玩','instructions','class="utility"')}
          ${action('返回封面','cover','class="utility"')}
          ${TideLang.toggle()}
        </div><p class="muted-text autosave">${missingSave?'未能儲存進度，離開前請留意。':'進度已自動儲存'}</p>`);
      case 'instructions': return description('潮痕以下', '點樣玩', `<ol class="instructions-list">
        <li>${t('撳物件行近，左右掃轉身，⌄ 退後。','Tap to inspect. Swipe to turn. Use ⌄ to step back.')}</li>
        <li>${t('試吓抹、扭、拉線。逐下撳都得。','Wipe, turn or trace. Tapping works too.')}</li>
        <li>${t('右下揀道具，左下轉時間。','Items on the right. Time switch on the left.')}</li>
        <li>${t('左上手記有線索圖、提示同地圖。','Open Notes for sketches, hints and places.')}</li></ol>`);
      case 'menu': return description('潮痕以下', '暫停調查', `<div class="menu-actions">
        ${action('繼續探索', 'close', 'class="primary"')}
        ${action(`物件標記 <span>${state.markers ? t('開','On') : '關'}</span>`, 'markers', `class="utility" aria-pressed="${state.markers}"`)}
        ${action(state.sound?'關閉聲音':'開啟聲音', 'audio', 'class="utility"')}
        ${action('點樣玩', 'instructions', 'class="utility"')}${action('返回封面', 'cover', 'class="utility"')}${action('重新開始', 'reset-prompt', 'class="utility"')}</div>`);
      case 'reset': return description('重新調查', '清除今次進度？', `<p>已發現嘅結局會保留。房間、線索同隨身物件會回到初始狀態。</p>
        <div class="panel-actions">${action('取消', 'close', 'class="quiet-button"')}${action('重新開始', 'reset', 'class="primary"')}</div>`);
      default: return description('', '', '');
    }
  }

  function paintPanel(keepScroll = true) {
    const content = panelContent(currentPanel);
    const priorScroll = panel.scrollTop;
    writeReplacing(panel, `<header class="panel-header"><div><p class="eyebrow">${content.eyebrow}</p><h2 id="overlay-title" tabindex="-1">${content.title}</h2></div>
      ${action('×', 'close', 'class="icon-button close-button" aria-label="關閉近鏡"')}</header>
      <div class="panel-body">${content.body}<div class="feedback" role="status" aria-live="polite">${feedback}</div></div>`);
    panel.scrollTop = keepScroll ? priorScroll : 0;
  }

  function open(id) {
    announce('');
    currentPanel = id;
    feedback = '';
    paintPanel(false);
    if (!overlay.open) overlay.showModal();
    document.getElementById('overlay-title').focus({ preventScroll: true });
  }

  function close() {
    if (overlay.open) overlay.close();
    currentPanel = null;
    feedback = '';
    queuedEnding = null;
  }

  function refresh(keepScroll = true) {
    render();
    if (overlay.open) paintPanel(keepScroll);
  }

  function inspect(id) {
    if (progress.visit(state, id)) { save(); render(); }
    TideSound.play(id==='speaker'?'radio':'tap');
    open(id);
  }

  function changeRoom(id) {
    if (!progress.canEnter(state, id)) return;
    state.voyage.frame=id==='stairs'?1:0;
    state.room = id;
    if (id === 'office') { state.office.wall = 'door'; state.office.detail = ''; }
    announce('');
    close();
    save();
    render();
  }

  function changePhase(next) {
    const firstEcho = !state.echo;
    if (!progress.phase(state, next)) return;
    if (currentPanel) progress.visit(state, currentPanel);
    save();
    refresh(false);
    if (firstEcho) announce('沉梯間嘅通路出現咗。');
  }

  function check(puzzle) {
    const messages = {
      gate: ['揀足三個位置先拉閘。', '回條彈返出嚟。水位或者先後次序對唔上。', '分流閘開咗。覆寫室有路行。'],
      splicer: ['仲有紙帶未接上。', '讀頭卡住。試吓跟返講嘢嗰陣嘅先後。', '接好四十七秒原稿。已加到手記。'],
      patch: ['三行都要填。', '回路同回條未吻合。對照兩個時間層嘅記錄。', '查核完成。樓梯冇收到警報。'],
      drawer: ['仲有扣未扭。', '個扣彈返原位。諗吓過海嗰陣點數。', '搵到住戶授權書。'],
    };
    const required = { gate: 3, splicer: 4, patch: 3, drawer: 3 };
    const value = input[puzzle];
    const length = Array.isArray(value) ? value.filter(Boolean).length : value.length;
    if (length !== required[puzzle]) feedback = messages[puzzle][0];
    else if (!progress.solve(state, puzzle, value)) feedback = messages[puzzle][1];
    else {
      input[puzzle] = blankInputs()[puzzle];
      feedback = '';
      save();
      refresh(false);
      if(puzzle==='patch'){TideSound.play('radio');TideSound.play('knock',.6,1.37);}else TideSound.play('bolt');
      announce(messages[puzzle][2]);
      document.getElementById('overlay-title').focus({ preventScroll: true });
      return;
    }
    paintPanel();
    panel.querySelector('.feedback').scrollIntoView({ block: 'nearest' });
  }

  function startFresh() {
    state = progress.fresh(state, state.endings);
    C.restore(state);
    selected = null;
    journalSelection = null;
    input = blankInputs();
    hintLevels = {};
    begin();
  }

  function begin() {
    const first = !state.started;
    if (first) {
      state.started = true;
      progress.remember(state, 'arrival');
      save();
    }
    screen = state.ending ? 'ending' : 'play';
    close();
    render();
    if (first) {
      root.querySelector('.office').classList.add('entered');
      TideSound.play('open'); TideSound.play('slam', .95);
      announce('阿媽，聽朝就拆喇。我返嚟攞卷帶。');
    }
  }

  function token(id) {
    const list = input[currentPanel];
    const index = list.indexOf(id);
    if (index >= 0) list.splice(index, 1);
    else if (list.length < (currentPanel === 'splicer' ? 4 : 3)) list.push(id);
    else {
      feedback = '填滿咗。撳返已揀嘅一項可以移走。';
      paintPanel();
      return;
    }
    feedback = '';
    if(list.length===(currentPanel==='splicer'?4:3)&&progress.solve(state,currentPanel,list)){
      input[currentPanel]=[];save();TideSound.play('bolt');refresh(false);return;
    }
    paintPanel();
  }

  function handleAction(button) {
    const { action: kind, value, row } = button.dataset;
    if (kind !== 'audio') TideSound.unlock(state.sound);
    if(kind.startsWith('v-')){voyage.act(kind,value,row);return;}
    switch (kind) {
      case 'language':
        state.language=TideLang.en?'yue':'en';
        TideLang.set(state.language);
        announce('');feedback='';save();refresh(false);break;
      case 'audio':
        state.sound = !state.sound;
        TideSound.unlock(state.sound);
        if (state.sound) TideSound.play('tap');
        save(); refresh(); break;
      case 'fieldbook': open('fieldbook'); break;
      case 'map':open('map');break;
      case 'visit':
        if(state.voyage.chapter===1){changeRoom(value);break;}
        state.voyage.art=value;state.voyage.focus='';state.voyage.step=-1;state.voyage.frame=0;
        close();save();render();break;
      case 'jump':
        if(Number(value)===state.voyage.chapter){close();break;}
        if(!C.jump(state,Number(value)))break;
        selected=null;close();save();render();break;
      case 'return-deep':
        if(C.jump(state,5)){close();save();render();}break;
      case 'answer':
        close();voyage.act('v-next');break;
      case 'highlight': {
        close();
        const current = root.querySelector('.office,.voyage');
        if(state.voyage.focus)announce('退後先可以睇到場景觸點。');
        if (current) {
          current.classList.add('show-points');
          setTimeout(() => current.classList.remove('show-points'), 3200);
        }
        break;
      }
      case 'begin': begin(); break;
      case 'close': close(); break;
      case 'cover': screen = 'cover'; announce(''); close(); render(); break;
      case 'menu': open('menu'); break;
      case 'instructions': open('instructions'); break;
      case 'markers': state.markers = !state.markers; save(); refresh(); break;
      case 'room': changeRoom(value); break;
      case 'inspect': inspect(value); break;
      case 'phase': changePhase(value); break;
      case 'journal': journalSelection = null; open('journal'); break;
      case 'read-note': journalSelection = value; paintPanel(false); break;
      case 'hint': hintKey = null; open('hint'); break;
      case 'hint-extra': hintKey='optional';open('hint');break;
      case 'hint-letter': hintKey = 'letter'; open('hint'); break;
      case 'hint-next': {
        const key=hintKey==='letter'?'letter':C.job(state,hintKey==='optional').key;
        hintLevels[key]=Math.min((hintLevels[key]??0)+1,3);
        paintPanel(false);
        break;
      }
      case 'item':
        if (value === 'mandate') { open('item-detail'); break; }
        selected = selected === value ? null : value;
        if (selected) announce(story.items[value].description);
        render();
        break;
      case 'use': {
        if (!progress.use(state, selected, currentPanel)) break;
        selected = null;
        save();
        refresh(false);
        announce('紙帶讀到四段斷開嘅紀錄。');
        break;
      }
      case 'take-tape':
        if (progress.collectTape(state)) {
          save();
          refresh(false);
          announce('攞到原始紙帶。');
        }
        break;
      case 'token': TideSound.play('tap');token(value); break;
      case 'route': input.patch[Number(row)] = value; feedback = ''; paintPanel(); break;
      case 'clear': input[value] = blankInputs()[value]; feedback = ''; paintPanel(false); break;
      case 'solve': check(value); break;
      case 'decision': open('decision'); break;
      case 'queue-ending':
        if (progress.canChoose(state, value)) { queuedEnding = value; open('confirm-ending'); }
        break;
      case 'choose-ending':
        if (progress.choose(state, queuedEnding)) {
          screen = 'ending';
          close();
          save();
          render();
        }
        break;
      case 'rewind':
        state.ending = null;
        screen = 'play';
        save();
        render();
        open('decision');
        break;
      case 'reset-prompt': open('reset'); break;
      case 'reset': startFresh(); break;
      default: if (screen === 'play' && inOffice()) office.act(kind, value);
    }
  }

  document.addEventListener('click', event => {
    const button = event.target.closest('button[data-action]');
    if (button && !button.disabled) handleAction(button);
    if (event.target === overlay) close();
  });
  overlay.addEventListener('cancel', event => { event.preventDefault(); close(); });
  document.addEventListener('keydown', office.keys);

  render();
})();

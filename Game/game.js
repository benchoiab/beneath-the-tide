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
  let screen = 'cover';
  let currentPanel = null;
  let selected = null;
  let journalSelection = null;
  let hintKey = null;
  let hintLevels = {};
  let input = blankInputs();
  let feedback = '';
  let toastTimer;
  let startedSwipe = null;
  let missingSave = false;
  let queuedEnding = null;

  function save() {
    missingSave = !progress.write(state);
  }

  function announce(message) {
    clearTimeout(toastTimer);
    status.textContent = message;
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
    target.innerHTML = html;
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

  function inventory() {
    const held = progress.inventory(state);
    const slots = held.map(id => {
      const item = story.items[id];
      return action(`<span class="item-art item-${item.icon}" aria-hidden="true"></span><span>${item.label}</span>`, 'item',
        `class="inventory-slot" data-value="${id}" aria-pressed="${selected === id}"`);
    });
    while (slots.length < 3) slots.push('<div class="inventory-slot empty" aria-hidden="true"><span>·</span></div>');
    return `<section class="inventory" aria-label="隨身物件"><div class="section-kicker">隨身物件 <span>${held.length} / 3</span></div>
      <div class="inventory-slots">${slots.join('')}</div>
      ${selected ? `<p class="item-caption">已揀 ${story.items[selected].label}。撳你想使用嘅裝置。</p>` : ''}
    </section>`;
  }

  function stage() {
    const room = story.rooms.find(value => value.id === state.room);
    const objective = progress.objective(state);
    const wet = state.phase === 'submerged';
    const roomIndex = story.rooms.indexOf(room);
    const roomButtons = story.rooms.map((destination, index) => {
      const locked = !progress.canEnter(state, destination.id);
      return action(`<span class="room-index">0${index + 1}</span> ${destination.name}${locked ? '<span class="room-lock" aria-hidden="true">◇</span>' : ''}`,
        'room', `class="room-button" data-value="${destination.id}" aria-current="${destination.id === room.id ? 'location' : 'false'}"
        ${locked ? 'disabled aria-label="' + destination.name + '，暫未開通"' : ''}`);
    }).join('');
    const hotspots = room.points.map(point => action(`<span class="hotspot-reticle" aria-hidden="true"></span><span class="hotspot-name">${point.name}</span>`, 'inspect',
      `class="hotspot ${point.x >= 80 ? 'near-right' : ''}" style="--x:${point.x}%;--y:${point.y}%" data-value="${point.id}" aria-label="查看${point.name}"`)).join('');
    return `<div class="game-layout ${wet ? 'wet' : ''}">
      <header class="game-header">
        ${action('<span class="fieldmark-icon" aria-hidden="true">≋</span><span>潮痕以下</span>', 'menu', 'class="game-brand" aria-label="潮痕以下選單"')}
        <div class="right-tools">${action('選單', 'menu', 'class="quiet-button"')}</div>
      </header>
      <div class="game-grid">
        <section class="scene-column" aria-label="探索房間">
          <div class="scene-head"><div class="scene-heading"><p class="eyebrow">0${roomIndex + 1} <span aria-hidden="true">/</span> <span lang="en">${room.english}</span></p><h1>${room.name}</h1></div>
            ${state.machine ? phaseSwitch() : '<span class="date-tag">二〇二六 · 09.16</span>'}</div>
          <div class="scene ${state.markers ? '' : 'hide-markers'}" data-scene="${room.id}" aria-label="${room.name}場景">
            <img class="scene-art" src="assets/${room.id}.jpg" alt="" draggable="false">
            <div class="scene-glass" aria-hidden="true"></div>
            <div class="angle angle-top" aria-hidden="true"></div><div class="angle angle-bottom" aria-hidden="true"></div>
            ${hotspots}
            <div class="scene-caption"><span class="pulse" aria-hidden="true"></span>${room[state.phase]}</div>
          </div>
          <nav class="room-nav" aria-label="房間">${roomButtons}</nav>
        </section>
        <aside class="desk" aria-label="調查資料">
          <section class="objective"><div class="section-kicker">調查進度</div><h2>${objective.chapter}</h2><p>${objective.text}</p></section>
          ${inventory()}
          <div class="desk-actions">
            ${action(`手記 <span>${state.notes.length}</span>`, 'journal', 'class="utility"')}
            ${action('提示 <span aria-hidden="true">?</span>', 'hint', 'class="utility"')}
          </div>
          ${state.audited ? action('處理檔案 <span aria-hidden="true">↗</span>', 'decision', 'class="primary decision-shortcut"') : ''}
          <div class="save-status"><span class="pulse" aria-hidden="true"></span><span>${missingSave ? '今次未能寫入存檔' : '進度自動保存'}</span></div>
        </aside>
      </div>
    </div>`;
  }

  function endingScreen() {
    const ending = story.endings[state.ending];
    return `<section class="cover ending" aria-label="遊戲結局">
      <div class="cover-picture dawn-picture"></div><div class="cover-shading"></div>
      <div class="cover-layout">
        <header class="cover-header"><div class="fieldmark"><span class="fieldmark-icon" aria-hidden="true">≋</span> 潮痕以下</div></header>
        <div class="cover-copy ending-copy"><p class="eyebrow">結局 ${ending.number} · ${state.endings.length} / ${Object.keys(story.endings).length} 已發現</p>
          <h1>${ending.title}</h1>${paragraphs(ending.lines)}
          <div class="ending-actions">${action('返回交檔前', 'rewind', 'class="primary"')}${action('返回封面', 'cover', 'class="quiet-button"')}</div>
        </div>
        <footer class="cover-footer"><span>鯨灣邨 · 凌晨過後</span></footer>
      </div>
    </section>`;
  }

  function render() {
    const active = screen === 'play' && state.room === 'office';
    writeReplacing(root, screen === 'cover' ? office.cover() : screen === 'ending' ? endingScreen() : active ? office.stage() : stage());
    office.mounted(active, screen === 'cover');
  }

  function paragraphs(lines) {
    return lines.map(line => `<p>${line}</p>`).join('');
  }

  function record(id) {
    const entry = story.entries[id];
    return `<div class="record"><p class="record-meta">${entry.meta}</p>${paragraphs(entry.lines)}</div>`;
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
    return description('沉梯間 · 水位回條', '分流閘', `<p>壓印前先登記水確實浸到嘅地方，由最低一層開始。每處蓋一格。</p>${tokens('gate', story.places, 3)}`);
  }

  function speakerPanel() {
    if (state.tape) return description('沉梯間', '喇叭箱', record('speakerMark'));
    if (state.phase === 'present') return description('沉梯間 · 今夜', '喇叭箱', '<p>罩外焊咗兩點錫。鐵網後面好似有一截紙邊。喺呢一晚，已經打唔開。</p>' + phaseSwitch());
    return description('沉梯間 · 沉夜', '喇叭箱', `<p>喇叭網仲未焊死。入面夾住一圈打滿小孔嘅紙，乾得出奇。</p>
      ${action('攞起原始紙帶', 'take-tape', 'class="primary"')}`);
  }

  function splicePanel() {
    if (state.spliced) return description('覆寫室 · 原稿已復原', '四十七秒', record('proof'));
    if (!state.loaded) return description('覆寫室 · 穿孔讀取器', '紙帶機', `<div class="reel-art" aria-hidden="true"><i></i><i></i></div>
      <p>機身有兩個空輪。紙帶擺入去，讀頭就會印出每段收咗咩。</p>${useButton('tape', '裝入原始紙帶')}`);
    const slots = input.splicer.map(id => story.fragments.find(fragment => fragment.id === id).label);
    while (slots.length < 4) slots.push('—');
    return description('覆寫室 · 四段紀錄', '接合紙帶', `<p>時碼花咗。讀返四段文字，按時間先後接合。</p>
      <div class="token-slots" aria-label="紙帶次序">${slots.map(label => `<span class="token-slot ${label === '—' ? '' : 'filled'}">${label}</span>`).join('')}</div>
      <div class="tape-options">${story.fragments.map(fragment => action(`<span class="tape-meta"><strong>${fragment.label}</strong><span>${fragment.duration}</span></span><span>${fragment.line}</span>`, 'token',
        `class="tape-fragment" data-value="${fragment.id}" aria-pressed="${input.splicer.includes(fragment.id)}"`)).join('')}</div>
      ${rowActions('splicer')}`);
  }

  function patchPanel() {
    if (state.audited) return description('覆寫室 · 已查核', '回路板', `${record('audit')}${action('處理檔案', 'decision', 'class="primary"')}`);
    const wet = state.phase === 'submerged';
    const note = wet ? 'contactMarks' : 'ports';
    const map = wet ? '<div class="circuit wet-circuit"><strong>B</strong><span>→</span><strong>17</strong><span>／</span><strong>24 ○</strong></div>' :
      '<div class="circuit"><strong>A B C</strong><span>／</span><strong>11 17 24</strong></div>';
    const rows = story.routes.map((route, index) => `<div class="route-row"><p>${route.label}</p><div>${route.options.map(([id, label]) => action(label, 'route',
      `class="route-option" data-row="${index}" data-value="${id}" aria-pressed="${input.patch[index] === id}"`)).join('')}</div></div>`).join('');
    const auditForm = state.spliced ? `<div class="route-form">${rows}${rowActions('patch')}</div>` : '<p class="muted-text">等原始紙帶接好，先可以查核一次完整傳送。</p>';
    return description(`覆寫室 · ${wet ? '沉夜' : '今夜'}`, '回路板', `${phaseSwitch()}${map}${record(note)}${auditForm}`);
  }

  function drawerPanel() {
    if (state.mandate) return description('覆寫室 · 住戶授權', '私人抽屜', record('envelope'));
    if (state.phase === 'present') return description('覆寫室 · 今夜', '私人抽屜', '<p>抽屜擋板留住發黃嘅信角。三個扭扣鏽住咗，唔知入面寫咗畀邊個。</p>' + phaseSwitch());
    return description('覆寫室 · 沉夜', '私人抽屜', `<p>信封角露出「映雯收」。鎖上三個圖案，好似以前有人教過你咁數。</p>${tokens('drawer', seals, 3)}`);
  }

  function journal() {
    const active = journalSelection && state.notes.includes(journalSelection) ? journalSelection : state.notes.at(-1);
    const entries = [...state.notes].reverse().map(id => action(story.entries[id].label, 'read-note',
      `class="note-tab" data-value="${id}" aria-pressed="${id === active}"`)).join('');
    const body = active ? `<div class="journal-layout"><div class="journal-list" aria-label="已收集線索">${entries}</div>
      <section class="journal-entry" aria-label="${story.entries[active].label}"><h3>${story.entries[active].label}</h3>${record(active)}</section></div>` : '<p>你仲未記低線索。</p>';
    return description(`${state.notes.length} 項線索`, '調查手記', body);
  }

  function hintPanel() {
    const key = hintKey ?? progress.objective(state).key;
    const lines = story.hints[key];
    const level = hintLevels[key] ?? 0;
    const body = level === 0 ? '<p>提示會先指向一件物件，再俾推理方向。第三層先會講解法。</p>' :
      `<ol class="hint-list">${lines.slice(0, level).map(line => `<li>${line}</li>`).join('')}</ol>`;
    const optional = state.audited && !state.mandate && key !== 'letter' ? action('私人抽屜提示', 'hint-letter', 'class="quiet-button"') : '';
    return description('分層提示', key === 'letter' ? '私人抽屜' : progress.objective(state).chapter,
      `${body}<div class="panel-actions">${optional}${level < lines.length ? action(level === 2 ? '顯示解法' : '睇下一層提示', 'hint-next', 'class="primary"') : ''}</div>`);
  }

  function decision() {
    const options = Object.entries(story.endings).filter(([id]) => progress.canChoose(state, id));
    return description('查核回條 · 等候交檔', '點樣留下四十七秒？', `<div class="decision-options">
      ${options.map(([id, ending]) => action(`<strong>${ending.label}</strong><span>${ending.description}</span>`, 'queue-ending', `class="decision-card" data-value="${id}"`)).join('')}</div>
      ${state.mandate ? '' : '<p class="muted-text">覆寫室個私人抽屜，仲有一封未讀嘅信。</p>'}`);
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
      case 'item-detail': return description('隨身物件', '住戶授權書', record('envelope'));
      case 'fieldbook': return description('第一章　／　報訊室', '映雯嘅手記', `<p>${progress.objective(state).text}</p>
        <div class="menu-actions">
          ${action('繼續探索','close','class="primary"')}
          ${action('翻查線索　'+state.notes.length,'journal','class="utility"')}
          ${action('逐層提示','hint','class="utility"')}
          ${action('顯示觸點','highlight','class="utility"')}
          ${action('點樣玩','instructions','class="utility"')}
          ${action('返回封面','cover','class="utility"')}
        </div><p class="muted-text autosave">${missingSave?'未能儲存進度，離開前請留意。':'進度已自動儲存'}</p>`);
      case 'instructions': return description('潮痕以下', '點樣玩', `<ol class="instructions-list">
        <li>撳房入面嘅嘢行近。左右掃或撳畫面兩邊轉身，撳向下記號退後。</li>
        <li>試吓抹窗、揭紙、扭柄。掃動嘅地方亦可以直接撳。</li>
        <li>右下角揀道具，再撳要用嘅位置。揀中嘅道具有金邊。</li>
        <li>左上角手記可以翻查線索、開提示。打通對讀機後，撳左下角切換時間。</li>
        <li>離開報訊室之後，可以用房間列換位置。</li></ol>`);
      case 'menu': return description('潮痕以下', '暫停調查', `<div class="menu-actions">
        ${action('繼續探索', 'close', 'class="primary"')}
        ${action(`物件標記 <span>${state.markers ? '開' : '關'}</span>`, 'markers', `class="utility" aria-pressed="${state.markers}"`)}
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
    open(id);
  }

  function changeRoom(id) {
    if (!progress.canEnter(state, id)) return;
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
      announce(messages[puzzle][2]);
      document.getElementById('overlay-title').focus({ preventScroll: true });
      return;
    }
    paintPanel();
    panel.querySelector('.feedback').scrollIntoView({ block: 'nearest' });
  }

  function startFresh() {
    state = progress.fresh(state, state.endings);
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
    paintPanel();
  }

  function handleAction(button) {
    const { action: kind, value, row } = button.dataset;
    if (kind !== 'audio') TideSound.unlock(state.sound);
    switch (kind) {
      case 'audio':
        state.sound = !state.sound;
        TideSound.unlock(state.sound);
        if (state.sound) TideSound.play('tap');
        save(); refresh(); break;
      case 'fieldbook': open('fieldbook'); break;
      case 'highlight': {
        close();
        const current = root.querySelector('.office');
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
      case 'hint-letter': hintKey = 'letter'; open('hint'); break;
      case 'hint-next': {
        const key = hintKey ?? progress.objective(state).key;
        hintLevels[key] = Math.min((hintLevels[key] ?? 0) + 1, story.hints[key].length);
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
      case 'token': token(value); break;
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
      default: if (screen === 'play' && state.room === 'office') office.act(kind, value);
    }
  }

  document.addEventListener('click', event => {
    const button = event.target.closest('button[data-action]');
    if (button && !button.disabled) handleAction(button);
    if (event.target === overlay) close();
  });
  overlay.addEventListener('cancel', event => { event.preventDefault(); close(); });
  document.addEventListener('keydown', office.keys);

  root.addEventListener('pointerdown', event => {
    if (event.pointerType === 'mouse' || !event.target.closest('.scene') || event.target.closest('button')) return;
    startedSwipe = { id: event.pointerId, x: event.clientX, y: event.clientY };
  });
  root.addEventListener('pointercancel', () => { startedSwipe = null; });
  root.addEventListener('pointerup', event => {
    if (!startedSwipe || startedSwipe.id !== event.pointerId) return;
    const dx = event.clientX - startedSwipe.x;
    const dy = event.clientY - startedSwipe.y;
    startedSwipe = null;
    if (Math.abs(dx) < 59 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
    const index = story.rooms.findIndex(room => room.id === state.room);
    const next = story.rooms[index + (dx < 0 ? 1 : -1)];
    if (next) changeRoom(next.id);
  });

  render();
})();

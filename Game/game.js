(() => {
  'use strict';

  const root = document.getElementById('game');
  const overlay = document.getElementById('overlay');
  const panel = document.getElementById('panel');
  const status = document.getElementById('message');
  const story = TideStory;
  const progress = TideProgress;

  let state = progress.read();
  const {t,word}=TideLang;
  TideLang.set(state.language);
  let screen = 'cover';
  let currentPanel = null;
  let selected = null;
  let journalSelection = null;
  let hintKey = null;
  let hintLevels = {};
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

  const C=TideChapters;
  C.restore(state);
  if(state.office.detail==='landing'){state.room='stairs';state.office.detail='';state.office.crossed=true;}
  const voyage=createVoyage({state:()=>state,selected:()=>selected,select:id=>{selected=id;},save,render,announce,modal:()=>overlay.open,decision:()=>open('decision')});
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

  function record(id) {
    const entry = story.entries[id];
    return `<div class="record">${TideClues.picture(id)}<p class="record-meta">${entry.meta}</p>${paragraphs(entry.lines)}</div>`;
  }

  function description(eyebrow, title, body) {
    return { eyebrow, title, body };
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
      <section class="journal-entry" aria-label="${story.entries[active].label}"><h3>${story.entries[active].label}</h3>${record(active)}</section></div>` : '<p>你仲未記低線索。</p>';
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
      case 'journal': return journal();
      case 'hint': return hintPanel();
      case 'decision': return decision();
      case 'confirm-ending': {
        const ending = story.endings[queuedEnding];
        return description('最後一次核對', ending.label, `<p>${ending.description}</p><div class="panel-actions">
          ${action('返回', 'decision', 'class="quiet-button"')}${action('確認交檔', 'choose-ending', 'class="primary"')}</div>`);
      }
      case 'item-detail': return description('隨身物件', '住戶授權書', record('envelope'));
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
        <li>${t('直接撳物件操作，左右掃轉身，⌄ 退後。','Tap objects to use them. Swipe to turn. Use ⌄ to step back.')}</li>
        <li>${t('抹窗、拉線、轉動滾輪。短撳或長撳回應訊號。','Wipe glass, trace a thread, spin a drum. Tap or hold to signal.')}</li>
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

  function changeRoom(id) {
    if (!progress.canEnter(state, id)) return;
    state.voyage.focus='';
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
    if (state.voyage.focus) progress.visit(state,state.voyage.focus);
    save();
    refresh(false);
    if (firstEcho) announce('沉梯間嘅通路出現咗。');
  }

  function startFresh() {
    state = progress.fresh(state, state.endings);
    C.restore(state);
    selected = null;
    journalSelection = null;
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
        if (value === 'mandate') { announce(story.items.mandate.description);break; }
        selected = selected === value ? null : value;
        if (selected) announce(story.items[value].description);
        render();
        break;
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
      default: if (screen === 'play' && inOffice()) office.act(kind, value,button.dataset.step);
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

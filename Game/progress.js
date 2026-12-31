const TideProgress = (() => {
  const storageKey = 'beneath-the-tide.progress.v1';
  const version = 3;
  const phaseNotes = {
    clock: 'stoppedClock',
    log: 'shiftLog',
    gauge: { present: 'revisedNotice', submerged: 'floodHeights' },
    patch: { present: 'ports', submerged: 'contactMarks' },
  };

  function fresh(preferences = {}, endings = []) {
    return {
      version, started: false, room: 'office', phase: 'present',
      cabinet: false, machine: false, echo: false, gate: false,
      tape: false, loaded: false, spliced: false, audited: false, mandate: false,
      ending: null, endings: [...endings], notes: [],
      language: preferences.language === 'en' ? 'en' : 'yue',
      markers: preferences.markers ?? true,
      sound: preferences.sound ?? true,
      office: {
        wall: 'window', detail: '', wiped: false, folded: false, list: false,
        unlocked: false, opened: false, taken: false, code: '', turns: 0,
        counter: '00', doorOpen: false, crossed: false,
      },
    };
  }

  function read() {
    try {
      const stored = window.TideNative ? window.TideNativeSave : localStorage.getItem(storageKey);
      const saved = typeof stored === 'string' ? JSON.parse(stored) : stored;
      if (![1, 2, version].includes(saved?.version)) return fresh();
      const initial = fresh();
      const office = { ...initial.office, ...saved.office };
      if (saved.version === 1) {
        // In the original edition the code collected the crank in the same step.
        office.unlocked = office.opened = office.taken = !!saved.cabinet;
        office.turns = saved.echo ? 4 : 0;
        office.folded = saved.notes.includes('shiftLog');
        office.doorOpen = office.crossed = !!saved.echo;
      }
      if (saved.version < 3 && saved.audited) {
        // The old ending is now the first chapter's telephone call.
        saved.room = 'archive';
        saved.ending = null;
        saved.started = true;
      }
      return { ...initial, ...saved, version, office };
    } catch {
      return fresh();
    }
  }

  function write(state) {
    try {
      const json = JSON.stringify(state);
      if (window.TideNative) {
        window.webkit.messageHandlers.saveProgress.postMessage(json);
      } else {
        localStorage.setItem(storageKey, json);
      }
      return true;
    } catch {
      return false;
    }
  }

  function remember(state, id) {
    if (!id || state.notes.includes(id)) return false;
    state.notes.push(id);
    return true;
  }

  function visit(state, id) {
    const note = phaseNotes[id];
    return remember(state, typeof note === 'object' ? note[state.phase] : note);
  }

  function canEnter(state, room) {
    return room === 'office' || (room === 'stairs' && state.echo) || (room === 'archive' && state.gate);
  }

  function inventory(state) {
    const available = [];
    if (state.office.taken && !state.machine) available.push('handle');
    if (state.tape && !state.loaded) available.push('tape');
    if (state.mandate) available.push('mandate');
    return available;
  }

  function phase(state, next) {
    if (!state.machine || state.office.turns < 4 || state.phase === next) return false;
    state.phase = next;
    if (next === 'submerged') {
      state.echo = true;
      remember(state, 'firstEcho');
    }
    return true;
  }

  function use(state, item, target) {
    if (!inventory(state).includes(item)) return false;
    if (item === 'handle' && target === 'reader') {
      state.machine = true;
      return true;
    }
    if (item === 'tape' && target === 'splicer') {
      state.loaded = true;
      return true;
    }
    return false;
  }

  function collectTape(state) {
    if (state.phase !== 'submerged' || state.tape) return false;
    state.tape = true;
    remember(state, 'speakerMark');
    return true;
  }

  function solve(state, puzzle, input) {
    switch (puzzle) {
      case 'safe':
        if (state.office.unlocked || input !== '0317') return false;
        state.office.unlocked = true;
        return true;
      case 'census':
        if (!state.echo || state.phase !== 'submerged' || input !== '18') return false;
        state.office.doorOpen = true;
        remember(state, 'eighteen');
        return true;
      case 'gate':
        if (!state.echo || state.gate || input.join('/') !== 'laundry/stall/stairs') return false;
        state.gate = true;
        remember(state, 'gateSlip');
        return true;
      case 'splicer':
        if (!state.loaded || state.spliced || input.join('/') !== 'start/switch/return/sign') return false;
        state.spliced = true;
        remember(state, 'proof');
        return true;
      case 'patch':
        if (!state.spliced || state.audited || input.join('/') !== 'B/17/silent') return false;
        state.audited = true;
        remember(state, 'audit');
        return true;
      case 'drawer':
        if (state.phase !== 'submerged' || state.mandate || input.join('/') !== 'shore/stair/lamp') return false;
        state.mandate = true;
        remember(state, 'envelope');
        return true;
      default:
        return false;
    }
  }

  function canChoose(state, id) {
    return state.audited && (!state.voyage || state.voyage.done.hand) && Object.hasOwn(TideStory.endings, id) && (id !== 'redact' || (state.mandate && (!state.voyage || state.voyage.done.wick)));
  }

  function choose(state, id) {
    if (!canChoose(state, id)) return false;
    state.ending = id;
    if (!state.endings.includes(id)) state.endings.push(id);
    return true;
  }

  function objective(state) {
    const first = (key, text) => ({ key, chapter: '留低嗰一格', text });
    if (!state.office.unlocked) return first('cabinet', '查清楚停錄嗰一刻，打開封存櫃。');
    if (!state.office.taken) return first('collect', '門栓鬆咗。櫃入面收埋咗啲咩？');
    if (!state.machine) return first('reader', '搵到回帶柄合用嘅裝置。');
    if (!state.echo) return first('submerged', '試吓用對讀機倒帶。');
    if (!state.office.doorOpen) return first('count', '沉夜入面，鐵門後面有人等緊我。');
    if (!state.office.crossed) return first('walk', '穿過鐵門，落沉梯間。');
    if (!state.gate) return { key: 'gate', chapter: '兩邊嘅水', text: '沿沉梯間搵受浸紀錄，打開分流閘。' };
    if (!state.tape) return { key: 'tape', chapter: '失去嘅四十七秒', text: '搵返阿媽藏起嘅原始紙帶。' };
    if (!state.spliced) return { key: 'splice', chapter: '失去嘅四十七秒', text: '喺覆寫室接返斷開嘅報訊紀錄。' };
    if (!state.audited) return { key: 'audit', chapter: '失去嘅四十七秒', text: '查明訊號去向，核對樓梯有冇收到警報。' };
    return { key: 'ending', chapter: '留聲', text: '決定點樣交出四十七秒。' };
  }

  return { fresh, read, write, remember, visit, canEnter, inventory, phase, use, collectTape, solve, canChoose, choose, objective };
})();

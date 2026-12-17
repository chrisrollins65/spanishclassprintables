/* ¡Descríbelo!, projected at the front of the room.
 *
 * One student describes the word on the card and their team guesses, without
 * the banned words. The card is on the projector, so the game is in who faces
 * which way, and the teacher picks one of two ways at setup:
 *
 *   front    The team comes to the front, backs to the board, except the
 *            describer, who faces it. The other teams can see the card too, so
 *            they are the judges: they call out a banned word.
 *   hotseat  One student sits with their back to the board and guesses. Their
 *            team describes, one clue each, in turn.
 *
 * No student devices, on purpose: many schools ban phones, and getting thirty
 * laptops onto one page costs the lesson it was meant to save. The teacher (or
 * a student helper) presses the buttons; nothing else needs a screen.
 *
 * The deck is the printed pack's own (the builder publishes it), so a card on
 * screen says exactly what the card in the box says, level by level:
 *   1  helper words and the five frames
 *   2  the best helper word banned, the other four, and two more frames
 *   3  three banned words
 *   4  five banned words
 *
 * The screens are in the language the deck teaches (Spanish, or English for
 * the English deck), with the translation small beside them, as on the cards.
 */
(function () {
  'use strict';

  const { el, howToButton, brandMark, moreGames, afterGame, feedbackLink } = window.RoomUI;
  const { COLORS: TEAM_COLORS, mascotFor, mascotName, teamList, teamBadge } = window.RoomTeams;
  const fx = window.RoomFX;

  /* Turn lengths. "3 cards" is the printed guide's grades 3–5 turn: no clock,
   * three cards each, so a slow reader is never beaten by a timer. */
  const TURNS = [60, 90, 120, 0];
  const DEFAULT_TURN = 90;
  const CARDS_PER_UNTIMED_TURN = 3;
  // The last seconds of a turn tick and go red, as the quiz's writing clock does.
  const URGENT_SECONDS = 5;
  /* Time the teacher can hand back: a little at a time on the clock, more
   * when a turn that already ended is reopened. A team that lost time to a
   * fire drill or a visitor at the door should not lose its turn for it. */
  const ADD_SECONDS = 15;
  const REOPEN_SECONDS = 30;
  // Cards the end screen offers for review: the ones the class missed most.
  const REVIEW_MAX = 10;

  /* What the screens say, in the language the deck teaches, each with its
   * translation into the students' own language where the screen shows one.
   * The how-to stays Spanish + English for both decks (openHowTo's shape). */
  const STR = {
    es: {
      lead: ['Escribe los nombres de los equipos. Toca el animal para cambiarlo.', 'Type the team names. Tap the animal to change it.'],
      howPlay: ['¿Cómo vais a jugar?', 'How will you play?'],
      modes: {
        front: ['El equipo al frente', 'Team at the front', 'El equipo, de espaldas a la pizarra. Uno describe; los otros equipos vigilan las palabras prohibidas.', 'The team stands with their backs to the board. One student describes; the other teams listen for banned words.'],
        hotseat: ['La silla caliente', 'Hot seat', 'Un alumno, de espaldas a la pizarra, adivina. Su equipo describe: una pista cada uno, por turnos.', 'One student, back to the board, guesses. Their team describes: one clue each, in turn.'],
      },
      level: ['Nivel', 'Level'],
      levelPick: ['¿Cuánta ayuda?', 'How much help?'],
      levelCards: {
        1: ['Con ayuda', 'With help', '5 palabras de ayuda y frases para empezar. Solo la palabra está prohibida. Con gestos.'],
        2: ['Una prohibida', 'One banned word', 'La mejor palabra de ayuda está prohibida: quedan 4, y dos frases más. Con gestos.'],
        3: ['Tres prohibidas', 'Three banned words', 'Sin frases. 3 palabras prohibidas y 2 pistas que sí se pueden decir. Sin gestos.'],
        4: ['Cinco prohibidas', 'Five banned words', 'Sin frases. 5 palabras prohibidas. Sin gestos.'],
      },
      endTurn: 'Terminar turno',
      addTime: s => `+${s} s`,
      addTimeTitle: s => `Dar ${s} segundos más`,
      keepGoing: s => `Seguir el turno: +${s} s`,
      oneMore: 'Una tarjeta más',
      allowed: 'Sí puedes decir:',
      pickTeam: 'Toca un equipo para darle el turno',
      turnLength: ['Cada turno', 'Each turn'],
      cardsTurn: n => `${n} tarjetas`,
      coreOnly: ['Solo las tarjetas ★', 'Only the ★ cards'],
      recycle: ['Si se acaban las tarjetas, barajar y seguir', 'When the cards run out, shuffle and keep going'],
      addTeam: '+ Añadir equipo',
      start: '¡Empezar!',
      teamFallback: n => `Equipo ${n}`,
      yourTurn: 'Le toca a',
      ready: {
        front: ['¡Al frente, de espaldas a la pizarra! El que describe mira la pantalla.', 'Come to the front, backs to the board. The describer faces the screen.'],
        hotseat: ['Uno se sienta de espaldas a la pizarra. El equipo describe: una pista cada uno.', 'One student sits with their back to the board. The team describes: one clue each.'],
      },
      show: 'Mostrar la tarjeta',
      got: '✓ ¡Correcto!',
      skip: 'Pasar',
      banned: '✕ Palabra prohibida',
      dontSay: 'No digas',
      useFrames: 'Usa:',
      cardOf: (n, of) => `Tarjeta ${n} de ${of}`,
      pause: 'Pausa',
      resume: 'Seguir',
      paused: 'En pausa',
      timeUp: '¡Tiempo!',
      turnOver: '¡Fin del turno!',
      thisTurn: n => (n === 1 ? '1 punto' : `${n} puntos`),
      nextTeam: 'Siguiente:',
      anotherTurn: 'Otro turno',
      reshuffled: '¡Todas las tarjetas! Barajamos y seguimos.',
      end: 'Terminar',
      sure: '¿Seguro?',
      reset: 'Reiniciar',
      finalTitle: '¡Fin del juego!',
      review: ['Para repasar', 'Words to review'],
      playAgain: 'Jugar otra vez',
      wordList: '📖 Palabras',
      bank: ['Banco de palabras', 'Word bank'],
      close: 'Cerrar',
    },
    en: {
      lead: ['Type the team names. Tap the animal to change it.', 'Escribe los nombres de los equipos. Toca el animal para cambiarlo.'],
      howPlay: ['How will you play?', '¿Cómo vais a jugar?'],
      modes: {
        front: ['Team at the front', 'El equipo al frente', 'The team stands with their backs to the board. One student describes; the other teams listen for banned words.', 'El equipo, de espaldas a la pizarra. Uno describe; los otros equipos vigilan las palabras prohibidas.'],
        hotseat: ['Hot seat', 'La silla caliente', 'One student, back to the board, guesses. Their team describes: one clue each, in turn.', 'Un alumno, de espaldas a la pizarra, adivina. Su equipo describe: una pista cada uno, por turnos.'],
      },
      level: ['Level', 'Nivel'],
      levelPick: ['How much help?', '¿Cuánta ayuda?'],
      levelCards: {
        1: ['With help', 'Con ayuda', '5 helper words and sentence starters. Only the word itself is banned. Gestures OK.'],
        2: ['One banned word', 'Una prohibida', 'The best helper word is banned: 4 are left, plus two more starters. Gestures OK.'],
        3: ['Three banned words', 'Tres prohibidas', 'No starters. 3 banned words, and 2 hints you may say. No gestures.'],
        4: ['Five banned words', 'Cinco prohibidas', 'No starters. 5 banned words. No gestures.'],
      },
      endTurn: 'End turn',
      addTime: s => `+${s} s`,
      addTimeTitle: s => `Give ${s} more seconds`,
      keepGoing: s => `Keep going: +${s} s`,
      oneMore: 'One more card',
      allowed: 'You can say:',
      pickTeam: 'Tap a team to give them the turn',
      turnLength: ['Each turn', 'Cada turno'],
      cardsTurn: n => `${n} cards`,
      coreOnly: ['Only the ★ cards', 'Solo las tarjetas ★'],
      recycle: ['When the cards run out, shuffle and keep going', 'Si se acaban las tarjetas, barajar y seguir'],
      addTeam: '+ Add a team',
      start: 'Start!',
      teamFallback: n => `Team ${n}`,
      yourTurn: 'Your turn',
      ready: {
        front: ['Come to the front, backs to the board. The describer faces the screen.', '¡Al frente, de espaldas a la pizarra! El que describe mira la pantalla.'],
        hotseat: ['One student sits with their back to the board. The team describes: one clue each.', 'Uno se sienta de espaldas a la pizarra. El equipo describe: una pista cada uno.'],
      },
      show: 'Show the card',
      got: '✓ Got it!',
      skip: 'Pass',
      banned: '✕ Banned word',
      dontSay: 'Don’t say',
      useFrames: 'Use:',
      cardOf: (n, of) => `Card ${n} of ${of}`,
      pause: 'Pause',
      resume: 'Go on',
      paused: 'Paused',
      timeUp: 'Time’s up!',
      turnOver: 'End of the turn!',
      thisTurn: n => (n === 1 ? '1 point' : `${n} points`),
      nextTeam: 'Next:',
      anotherTurn: 'Another turn',
      reshuffled: 'All the cards are done! Shuffling for another round.',
      end: 'End game',
      sure: 'Sure?',
      reset: 'Restart',
      finalTitle: 'Game over!',
      review: ['Words to review', 'Para repasar'],
      playAgain: 'Play again',
      wordList: '📖 Words',
      bank: ['Word bank', 'Banco de palabras'],
      close: 'Close',
    },
  };

  let root, room, game, S, state;
  // The running clock: the interval, and when this turn's time runs out.
  let ticker = null;
  // Set by the turn that just used the deck up, so the ready screen says so once.
  let justReshuffled = false;

  /* ---------- storage ---------- */

  function storageKey() {
    return `scp-describelo-${room.gameId || room.code}`;
  }

  function save() {
    try { localStorage.setItem(storageKey(), JSON.stringify(state)); } catch {}
  }

  function load() {
    try {
      const raw = localStorage.getItem(storageKey());
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  }

  function clearSaved() {
    try { localStorage.removeItem(storageKey()); } catch {}
  }

  function rememberFeedback(answer) {
    state.feedback = answer;
    save();
  }

  /* ---------- entry ---------- */

  function mount(container, payload) {
    root = container;
    room = payload;
    game = payload.games.describelo;
    S = STR[game.lang] || STR.es;
    document.documentElement.lang = game.lang || 'es';
    state = load();
    // Only a game in progress resumes. A finished one, or the teams kept by
    // "Play again", opens on setup with those teams already filled in.
    if (state && Array.isArray(state.queue) && !state.over) {
      window.RoomAnalytics.track('game_resumed');
      // A card left on screen when the page closed goes back on top of the
      // pile, and the turn starts again from "get ready": the clock that was
      // running cannot be trusted across a reload.
      if (state.current != null) {
        state.queue.unshift(state.current);
        state.current = null;
      }
      state.phase = state.phase === 'turnEnd' ? 'turnEnd' : 'ready';
      save();
      render();
    } else {
      renderSetup();
    }
  }

  function title() {
    const theme = game.title || room.theme;
    return game.game ? `${game.game} · ${theme}` : theme;
  }

  function hasCore() {
    return game.cards.some(c => c.core);
  }

  /* ---------- setup ---------- */

  function renderSetup() {
    stopClock();
    const saved = load();
    const prefs = (saved && saved.prefs) || {};
    const teams = saved && saved.teams
      ? saved.teams.map(t => ({ name: t.name, mascot: t.mascot }))
      : [null, null, null];

    root.innerHTML = '';
    const wrap = el('section', 'centered dsc-setup');
    wrap.append(brandMark(), el('h1', null, title()));

    /* Two cards per choice that changes the game: how the class stands, and
     * how much help the card gives. Each says what it means, so a teacher
     * picks from the screen and not from the guide. */
    const choiceCard = ([name, gloss, what], onPick) => {
      const btn = el('button', 'dsc-mode', null, [
        el('span', 'dsc-mode-name', name), el('span', 'dsc-mode-gloss', gloss), el('span', 'dsc-mode-what', what),
      ]);
      btn.type = 'button';
      btn.onclick = onPick;
      return btn;
    };

    let mode = prefs.mode || 'front';
    const modeBtns = {};
    const modeRow = el('div', 'dsc-modes');
    Object.keys(S.modes).forEach(key => {
      modeBtns[key] = choiceCard(S.modes[key], () => { mode = key; paint(); });
      modeRow.append(modeBtns[key]);
    });

    let level = prefs.level || 1;
    const levelGrid = el('div', 'dsc-modes dsc-levels');
    const levelBtns = [1, 2, 3, 4].map(n => {
      const [name, gloss, what] = S.levelCards[n];
      const btn = choiceCard([`${S.level[0]} ${n} · ${name}`, gloss, what], () => { level = n; paint(); });
      levelGrid.append(btn);
      return btn;
    });

    let turn = TURNS.includes(prefs.turn) ? prefs.turn : DEFAULT_TURN;
    const turnRow = el('div', 'timer-choice', null, [el('span', 'hint', S.turnLength[0] + ':')]);
    const turnBtns = TURNS.map(sec => {
      const btn = el('button', 'small', sec ? `${sec} s` : S.cardsTurn(CARDS_PER_UNTIMED_TURN));
      btn.type = 'button';
      btn.onclick = () => { turn = sec; paint(); };
      turnRow.append(btn);
      return btn;
    });

    function paint() {
      Object.keys(modeBtns).forEach(k => modeBtns[k].classList.toggle('chosen', k === mode));
      levelBtns.forEach((b, i) => b.classList.toggle('chosen', i + 1 === level));
      turnBtns.forEach((b, i) => b.classList.toggle('chosen', TURNS[i] === turn));
    }
    paint();

    /* Teams, one to eight. One team is a class playing together for a total,
     * with the teacher as judge. */
    const { rows, addBtn } = teamList(teams, game.lang, S.addTeam);

    const core = checkbox('dsc-core', S.coreOnly, prefs.coreOnly === true);
    core.row.hidden = !hasCore();
    const recycle = checkbox('dsc-recycle', S.recycle, prefs.recycle !== false);

    const start = el('button', 'primary', S.start);
    start.onclick = () => {
      const picked = [...rows.children].map((row, i) => {
        const mascot = mascotFor(row.dataset.mascot);
        return {
          name: row.querySelector('input').value.trim() || (mascot ? mascotName(mascot, game.lang) : S.teamFallback(i + 1)),
          color: TEAM_COLORS[i % TEAM_COLORS.length],
          mascot: row.dataset.mascot,
          score: 0,
        };
      });
      if (!picked.length) return;
      const coreOnly = core.box.checked && !core.row.hidden;
      const prefsNow = { mode, level, turn, coreOnly, recycle: recycle.box.checked };
      state = {
        prefs: prefsNow, ...prefsNow,
        teams: picked, turnTeam: 0,
        queue: shuffled(eligible(coreOnly)), current: null, phase: 'ready',
        turnLog: [], missed: {}, guessed: 0, rounds: 1,
        startedAt: Date.now(),
      };
      save();
      // How many teams and which settings, never who: names may be children's.
      window.RoomAnalytics.track('game_started', { mode, teams: picked.length, level });
      fx.play('start');
      render();
    };

    const rules = () => howToSteps({ mode, level, turn, teams: rows.children.length });
    wrap.append(
      el('div', 'dsc-setup-grid', null, [
        el('div', 'dsc-col', null, [
          el('p', 'muted', S.howPlay.join(' · ')), modeRow,
          el('p', 'muted', S.levelPick.join(' · ')), levelGrid,
          turnRow,
        ]),
        el('div', 'dsc-col', null, [
          el('p', 'muted', S.lead[0]), rows, addBtn,
          el('div', 'dsc-options', null, [core.row, recycle.row]),
        ]),
      ]),
      el('div', 'award-row', null, [howToButton(root, rules, { lang: game.lang }), wordListButton(), start]),
      el('div', 'dsc-links', null, [moreGames(), feedbackLink(root, room), window.RoomUI.backToMyGames(room)].filter(Boolean))
    );
    root.append(wrap);
  }

  function checkbox(id, [name, gloss], checked) {
    const box = el('input');
    box.type = 'checkbox';
    box.id = id;
    box.checked = checked;
    const label = el('label', null, null, [el('span', 'option-name', name), el('span', 'option-terms', gloss)]);
    label.htmlFor = id;
    return { box, row: el('div', 'dsc-option', null, [box, label]) };
  }

  /* The rules, Spanish and English as openHowTo shows them, for the game as
   * it is set up: how the class stands, the level, the clock, how many teams.
   * They match the printed How to Play, level for level. */
  function howToSteps({ mode, level, turn, teams }) {
    const front = mode !== 'hotseat';
    const english = game.lang === 'en';
    // The language the describer must not fall back on is the class's own.
    const noL1 = english
      ? { es: 'Sin español y sin sonidos de animales.', en: 'No Spanish, and no animal sounds.' }
      : { es: 'Sin inglés y sin sonidos de animales.', en: 'No English, and no animal sounds.' };
    const starter = game.framesLevel2[0] || { text: '', gloss: '' };
    const starterEs = english ? starter.gloss : starter.text;
    const starterEn = english ? starter.text : starter.gloss;
    const describe = {
      1: { es: 'Describe con las frases y las palabras de ayuda de la tarjeta, sin decir la palabra. Puedes usar gestos.', en: 'Describe with the sentence starters and helper words on the card, without saying the word. Gestures are OK.' },
      2: { es: `Una palabra de ayuda está prohibida (en rojo). Usa las otras y las frases nuevas, como «${starterEs}». Puedes usar gestos.`, en: `One helper word is banned (in red). Use the others and the new starters, like "${starterEn}". Gestures are OK.` },
      3: { es: 'No digas la palabra ni las 3 palabras prohibidas. Las 2 palabras de abajo sí se pueden decir. Sin gestos.', en: 'Don\'t say the word or the 3 banned words. The 2 words below them are allowed. No gestures.' },
      4: { es: 'No digas la palabra ni las 5 palabras prohibidas. Sin gestos.', en: 'Don\'t say the word or any of the 5 banned words. No gestures.' },
    }[level] || {};
    const guessQ = english ? '"Is it a…?"' : '«¿Es el / la…?»';
    const judge = teams > 1
      ? { es: 'Los otros equipos también ven la tarjeta: si oyen una palabra prohibida, ¡lo dicen!', en: 'The other teams can see the card too: if they hear a banned word, they call it out!' }
      : { es: 'El profesor vigila las palabras prohibidas.', en: 'The teacher listens for banned words.' };
    const end = turn
      ? { es: `Cada turno dura ${turn} segundos.`, en: `Each turn lasts ${turn} seconds.` }
      : { es: `Cada turno son ${CARDS_PER_UNTIMED_TURN} tarjetas, sin reloj.`, en: `Each turn is ${CARDS_PER_UNTIMED_TURN} cards, with no clock.` };
    const win = teams > 1
      ? { es: ' Gana el equipo con más puntos.', en: ' The team with the most points wins.' }
      : { es: ' ¿Cuántos puntos consigue la clase?', en: ' How many points can the class get?' };
    return [
      front
        ? { icon: '🧍', es: 'Cuando le toca a un equipo, sale al frente y se pone de espaldas a la pizarra. Uno describe: él sí mira la pantalla.', en: 'When it is a team\'s turn, they come to the front with their backs to the board. One student describes, facing the screen.' }
        : { icon: '🪑', es: 'Cuando le toca a un equipo, uno se sienta de espaldas a la pizarra y adivina. El resto del equipo describe: una pista cada uno, por turnos.', en: 'When it is a team\'s turn, one student sits with their back to the board and guesses. The rest of the team describes: one clue each, in turn.' },
      { icon: '🗣️', es: `${describe.es} ${noL1.es}`, en: `${describe.en} ${noL1.en}` },
      { icon: '❓', es: `Para adivinar: ${guessQ} Una respuesta después de cada pista.`, en: `To guess: ${guessQ} One guess after each clue.` },
      { icon: '👀', ...judge },
      { icon: '✅', es: '¿Correcto? Un punto. ¿Palabra prohibida o «Pasar»? La tarjeta vuelve al montón, sin perder puntos.', en: 'Right? One point. A banned word, or a pass? The card goes back in the pile, and nobody loses points.' },
      { icon: '⏱️', es: end.es + win.es, en: end.en + win.en },
    ];
  }

  /* ---------- the deck ---------- */

  function eligible(coreOnly) {
    const all = game.cards.map((c, i) => i);
    const picked = coreOnly ? all.filter(i => game.cards[i].core) : all;
    return picked.length ? picked : all;
  }

  function shuffled(list) {
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  /* The next card, or null when the game is out of cards. A spent deck starts
   * again shuffled if the teacher allowed it — never with the card just seen,
   * which would read as the same card twice. */
  function draw() {
    if (!state.queue.length) {
      if (!state.recycle) return null;
      const last = state.lastCard;
      let fresh = shuffled(eligible(state.coreOnly));
      if (fresh.length > 1 && fresh[0] === last) fresh.push(fresh.shift());
      state.queue = fresh;
      state.rounds += 1;
      justReshuffled = true;
    }
    return state.queue.shift();
  }

  /* ---------- screens ---------- */

  function render() {
    if (state.over) return renderFinal();
    if (state.phase === 'turnEnd') return renderTurnEnd();
    if (state.phase === 'card') return renderCard();
    return renderReady();
  }

  function team() {
    return state.teams[state.turnTeam];
  }

  function screenWith(left, body) {
    root.innerHTML = '';
    const screen = el('section', 'board-screen dsc-screen');
    const controls = el('div', 'award-row');
    controls.append(fx.muteButton(), coveringButton(howToButton(root, () => howToSteps({ mode: state.mode, level: state.level, turn: state.turn, teams: state.teams.length }), { compact: true, lang: game.lang }), '.howto-screen'),
      wordListButton(true), endButton());
    screen.append(window.RoomUI.topBar(left, title(), controls), body, scoreStrip());
    root.append(screen);
    return screen;
  }

  function turnPill() {
    const t = team();
    const pill = el('div', 'turn-pill', null, [el('span', 'label', S.yourTurn), teamBadge(t), el('span', 'name', t.name)]);
    pill.style.borderColor = t.color;
    return pill;
  }

  function renderReady() {
    stopClock();
    const t = team();
    const body = el('div', 'dsc-ready');
    if (justReshuffled) {
      body.append(el('p', 'dsc-toast', S.reshuffled));
      justReshuffled = false;
    }
    const big = el('div', 'dsc-ready-team', null, [teamBadge(t), el('span', null, t.name)]);
    big.style.borderColor = t.color;
    const [line, gloss] = S.ready[state.mode] || S.ready.front;
    const show = el('button', 'primary big', S.show);
    show.onclick = startTurn;
    body.append(el('p', 'dsc-ready-label', S.yourTurn), big, el('p', 'dsc-ready-line', line), el('p', 'dsc-gloss', gloss), show);
    screenWith(el('div'), body);
    show.focus();
  }

  function startTurn() {
    state.turnLog = [];
    state.phase = 'card';
    state.turnSeconds = state.turn;
    state.timeLeft = state.turn * 1000;
    state.turnCards = CARDS_PER_UNTIMED_TURN;
    if (!nextCard()) return;
    fx.play('step');
    renderCard();
    if (state.turn) runClock();
  }

  /* Puts the next card up; false when the deck is spent and the game is over. */
  function nextCard() {
    const card = draw();
    if (card == null) {
      finish('deck');
      return false;
    }
    state.current = card;
    state.lastCard = card;
    save();
    return true;
  }

  function renderCard() {
    const card = game.cards[state.current];
    const body = el('div', 'dsc-card-screen');

    const face = el('div', 'dsc-face', null, [
      el('div', 'dsc-pic', card.pic || ''),
      el('div', 'dsc-word', card.word),
      el('div', 'dsc-word-gloss', card.gloss || ''),
    ]);
    const side = el('div', 'dsc-side');
    side.append(...cardSide(card));
    const cardBox = el('div', 'dsc-card', null, [face, side]);
    cardBox.style.setProperty('--team', team().color);

    const clock = el('div', 'dsc-clock');
    clock.id = 'dsc-clock';
    const pause = el('button', 'ghost small', S.pause);
    pause.id = 'dsc-pause';
    pause.onclick = togglePause;
    // Not only when the clock runs out: a turn can end early (the bell rang,
    // the team is stuck), and an untimed turn has no clock to end it.
    const endTurnBtn = el('button', 'ghost small', S.endTurn);
    endTurnBtn.onclick = () => endTurn(false);
    // Pressed as often as it is needed, paused or running.
    const addTime = el('button', 'ghost small', S.addTime(ADD_SECONDS));
    addTime.title = S.addTimeTitle(ADD_SECONDS);
    addTime.onclick = () => {
      state.timeLeft += ADD_SECONDS * 1000;
      if (ticker) runClock();
      else save();
      paintClock();
    };
    const status = el('div', 'dsc-status', null, state.turn
      ? [clock, addTime, pause, endTurnBtn]
      : [el('div', 'dsc-count', S.cardOf(state.turnLog.length + 1, turnCards())), endTurnBtn]);

    const got = el('button', 'dsc-got big', S.got);
    got.onclick = () => resolve('got');
    const skip = el('button', 'big', S.skip);
    skip.onclick = () => resolve('skip');
    const banned = el('button', 'dsc-banned big', S.banned);
    banned.onclick = () => resolve('banned');

    body.append(cardBox, el('div', 'dsc-actions', null, [status, el('div', 'award-row', null, [got, skip, banned])]));
    screenWith(turnPill(), body);
    paintClock();
  }

  /* The card's right-hand side, by level: what the describer may lean on, or
   * what they may not say. */
  function cardSide(card) {
    const word = (w, cls) => el('li', cls, null, [el('b', null, w.text), el('i', null, w.gloss || '')]);
    const chips = frames => el('div', 'dsc-frames', null, frames.map(f => el('span', 'dsc-chip' + (f.level2 ? ' level2' : ''), f.text)));
    const level = state.level;
    if (level === 1) {
      return [el('ul', 'dsc-helpers', null, card.words.map(w => word(w))), chips(game.frames)];
    }
    if (level === 2) {
      const banned = card.words[card.ban2];
      return [
        el('div', 'dsc-ban-line', null, [el('span', 'x', '✕'), el('span', null, S.dontSay + ': '), el('b', null, banned.text), el('i', null, banned.gloss || '')]),
        el('ul', 'dsc-helpers', null, card.words.filter((_, i) => i !== card.ban2).map(w => word(w))),
        chips([...game.frames, ...game.framesLevel2.map(f => ({ ...f, level2: true }))]),
      ];
    }
    const count = level === 3 ? 3 : 5;
    const side = [
      el('div', 'dsc-taboo-head', S.dontSay + ':'),
      el('ul', 'dsc-taboo', null, card.taboo.slice(0, count).map(w => word(w))),
    ];
    const hints = card.taboo.slice(count);
    if (hints.length) side.push(el('div', 'dsc-allowed-head', S.allowed), el('ul', 'dsc-helpers dsc-allowed', null, hints.map(w => word(w))));
    return side;
  }

  function resolve(result) {
    if (state.current == null) return;
    const index = state.current;
    const card = game.cards[index];
    state.turnLog.push({ card: index, result });
    if (result === 'got') {
      team().score += 1;
      state.guessed += 1;
      fx.play('correct');
      fx.confetti({ count: 40 });
    } else {
      // Back to the bottom of the pile, as on paper.
      state.queue.push(index);
      state.missed[index] = (state.missed[index] || 0) + 1;
      fx.play(result === 'banned' ? 'buzzer' : 'none');
    }
    state.current = null;
    window.RoomAnalytics.track('card_resolved', { card: card.word, result });

    const untimedDone = !state.turn && state.turnLog.length >= turnCards();
    if (untimedDone) return endTurn(false);
    if (!nextCard()) return;
    renderCard();
  }

  // How many cards this untimed turn runs to: three, plus any the teacher
  // handed back. A game saved before the allowance existed has the three.
  function turnCards() {
    return state.turnCards || CARDS_PER_UNTIMED_TURN;
  }

  /* The same team's turn again, after it ended: more seconds on a timed turn,
   * one more card on an untimed one. The cards already played stay in the
   * turn, so the summary afterwards is the whole turn. */
  function reopenTurn() {
    state.phase = 'card';
    if (state.turn) state.timeLeft = REOPEN_SECONDS * 1000;
    else state.turnCards = state.turnLog.length + 1;
    if (!nextCard()) return;
    fx.play('step');
    renderCard();
    if (state.turn) runClock();
  }

  /* ---------- the clock ---------- */

  function runClock() {
    stopClock();
    state.paused = false;
    const endsAt = Date.now() + state.timeLeft;
    ticker = setInterval(() => {
      const before = Math.ceil(state.timeLeft / 1000);
      state.timeLeft = Math.max(0, endsAt - Date.now());
      const now = Math.ceil(state.timeLeft / 1000);
      if (now !== before && now > 0 && now <= URGENT_SECONDS) fx.play('tick');
      paintClock();
      if (state.timeLeft <= 0) endTurn(true);
    }, 200);
  }

  function stopClock() {
    if (ticker) clearInterval(ticker);
    ticker = null;
  }

  function togglePause() {
    if (state.paused) {
      runClock();
    } else {
      stopClock();
      state.paused = true;
      save();
    }
    paintClock();
  }

  function paintClock() {
    const clock = document.getElementById('dsc-clock');
    const pause = document.getElementById('dsc-pause');
    if (!clock) return;
    const secs = Math.ceil(state.timeLeft / 1000);
    clock.textContent = state.paused ? S.paused : `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
    clock.classList.toggle('urgent', !state.paused && secs <= URGENT_SECONDS);
    if (pause) pause.textContent = state.paused ? S.resume : S.pause;
  }

  /* ---------- between turns ---------- */

  function endTurn(timedOut) {
    stopClock();
    // A card still up when the clock ran out was never answered: it goes back
    // on the pile, and it counts as neither a pass nor a miss.
    if (state.current != null) {
      state.queue.push(state.current);
      state.current = null;
    }
    state.timedOut = timedOut;
    state.phase = 'turnEnd';
    save();
    fx.play(timedOut ? 'buzzer' : 'stamp');
    renderTurnEnd();
  }

  function renderTurnEnd() {
    stopClock();
    const t = team();
    const points = state.turnLog.filter(e => e.result === 'got').length;
    const body = el('div', 'dsc-ready dsc-turn-end');

    const total = el('span', 'dsc-total', String(t.score));
    const minus = el('button', 'small', '−');
    minus.title = minus.ariaLabel = '−1';
    minus.onclick = () => { t.score = Math.max(0, t.score - 1); total.textContent = String(t.score); save(); paintScores(); };
    const plus = el('button', 'small', '+');
    plus.title = plus.ariaLabel = '+1';
    plus.onclick = () => { t.score += 1; total.textContent = String(t.score); save(); paintScores(); };

    const log = el('ul', 'dsc-log', null, state.turnLog.map(e => {
      const card = game.cards[e.card];
      const mark = e.result === 'got' ? '✓' : (e.result === 'banned' ? '✕' : '↷');
      return el('li', 'dsc-log-' + e.result, null, [el('span', 'mark', mark), el('span', null, `${card.pic || ''} ${card.word}`)]);
    }));

    const next = state.teams[(state.turnTeam + 1) % state.teams.length];
    // One team plays again; more hand the turn on, named, so the right team stands up.
    const go = state.teams.length > 1
      ? el('button', 'primary big', null, [el('span', null, S.nextTeam + ' '), teamBadge(next), el('span', null, ' ' + next.name)])
      : el('button', 'primary big', S.anotherTurn);
    go.onclick = () => {
      state.turnTeam = (state.turnTeam + 1) % state.teams.length;
      state.phase = 'ready';
      save();
      renderReady();
    };

    const more = el('button', 'ghost big', state.turn ? S.keepGoing(REOPEN_SECONDS) : S.oneMore);
    more.onclick = reopenTurn;

    const head = el('div', 'dsc-ready-team', null, [teamBadge(t), el('span', null, t.name), el('span', 'dsc-plus', `+${S.thisTurn(points)}`)]);
    head.style.borderColor = t.color;
    body.append(
      el('p', 'dsc-ready-label', state.timedOut ? S.timeUp : S.turnOver),
      head, log,
      el('div', 'award-row dsc-adjust', null, [minus, total, plus]),
      el('div', 'award-row', null, [more, go])
    );
    screenWith(el('div'), body);
    go.focus();
  }

  /* ---------- scores ---------- */

  function scoreStrip() {
    const strip = el('div', 'scores');
    strip.id = 'dsc-scores';
    fillScores(strip);
    return strip;
  }

  function fillScores(strip) {
    strip.innerHTML = '';
    state.teams.forEach((t, i) => {
      const chip = el('div', 'score' + (i === state.turnTeam && !state.over ? ' active' : ''), null, [
        teamBadge(t), el('span', null, t.name), el('span', 'pts', String(t.score)),
      ]);
      chip.style.borderColor = t.color;
      if (state.phase === 'ready' && !state.over && state.teams.length > 1) {
        chip.title = S.pickTeam;
        chip.onclick = () => {
          state.turnTeam = i;
          save();
          renderReady();
        };
      }
      strip.append(chip);
    });
  }

  function paintScores() {
    const strip = document.getElementById('dsc-scores');
    if (strip) fillScores(strip);
  }

  /* ---------- the end ---------- */

  function endButton() {
    const btn = el('button', 'ghost small', S.end);
    let armed = false;
    btn.onclick = () => {
      if (!armed) {
        armed = true;
        btn.textContent = S.sure;
        setTimeout(() => { armed = false; btn.textContent = S.end; }, 4000);
        return;
      }
      finish('ended');
    };
    return btn;
  }

  function finish(how) {
    stopClock();
    if (state.current != null) {
      state.queue.unshift(state.current);
      state.current = null;
    }
    state.over = true;
    save();
    window.RoomAnalytics.track('game_finished', {
      teams: state.teams.length,
      how,
      guessed: state.guessed,
      duration: state.startedAt ? Math.round((Date.now() - state.startedAt) / 1000) : undefined,
    });
    window.RoomUI.noteFeedbackOwed(room);
    fx.play('victory');
    fx.confetti();
    renderFinal();
  }

  function renderFinal() {
    stopClock();
    root.innerHTML = '';
    const wrap = el('section', 'centered dsc-final');
    const ranked = state.teams.slice().sort((a, b) => b.score - a.score);
    const best = ranked[0].score;

    const podium = el('ol', 'dsc-podium', null, ranked.map(t => {
      const row = el('li', t.score === best && best > 0 ? 'winner' : '', null, [
        t.score === best && best > 0 ? el('span', 'crown', '👑') : el('span', 'crown', ''),
        teamBadge(t), el('span', 'name', t.name), el('span', 'pts', String(t.score)),
      ]);
      row.style.borderColor = t.color;
      return row;
    }));

    wrap.append(brandMark(), el('h1', null, S.finalTitle), podium);

    const missed = Object.keys(state.missed)
      .map(Number)
      .sort((a, b) => state.missed[b] - state.missed[a])
      .slice(0, REVIEW_MAX);
    if (missed.length) {
      wrap.append(
        el('h2', null, `${S.review[0]} · ${S.review[1]}`),
        el('ul', 'dsc-review', null, missed.map(i => {
          const c = game.cards[i];
          return el('li', null, null, [el('span', 'pic', c.pic || ''), el('b', null, c.word), el('i', null, c.gloss || '')]);
        }))
      );
    }

    const again = el('button', 'primary', S.playAgain);
    again.onclick = () => {
      // Same teams and settings, scores back to nothing.
      const keep = { prefs: state.prefs, teams: state.teams };
      state = keep;
      save();
      renderSetup();
    };
    wrap.append(again, afterGame(room, state.feedback, rememberFeedback));
    root.append(wrap);
  }

  /* ---------- word list ---------- */

  /* Everything the guessers may need, for a teacher who printed the cards and
   * projects the lists instead: every animal, then the describing words. */
  function wordListButton(compact) {
    const btn = el('button', compact ? 'ghost small' : null, S.wordList);
    btn.onclick = openWordList;
    return btn;
  }

  function openWordList() {
    window.RoomAnalytics.track('vocab_reviewed');
    const screen = el('section', 'clue-screen dsc-list-screen');
    const bank = el('ul', 'dsc-bank', null, game.cards.map(c =>
      el('li', null, null, [el('span', 'pic', c.pic || ''), el('b', null, (c.core ? '★ ' : '') + c.word), el('i', null, c.gloss || '')])));
    const groups = (game.describeWords || []).map(g => el('section', 'dsc-dw', null, [
      el('h3', null, null, [el('span', null, g.frame), el('i', null, g.gloss || '')]),
      el('ul', null, null, g.words.map(w => el('li', null, null, [el('b', null, w.text), el('i', null, w.gloss || '')]))),
    ]));
    const close = el('button', 'primary', S.close);
    function onKey(e) {
      if (e.key !== 'Escape') return;
      if (!screen.isConnected) return document.removeEventListener('keydown', onKey, true);
      e.stopImmediatePropagation();
      close.click();
    }
    close.onclick = () => {
      document.removeEventListener('keydown', onKey, true);
      screen.remove();
    };
    document.addEventListener('keydown', onKey, true);
    screen.append(
      el('div', 'clue-head', null, [el('div', 'where', `${S.bank[0]} · ${S.bank[1]}`)]),
      el('div', 'dsc-list-body', null, [bank, ...groups]),
      el('div', 'clue-controls', null, [close])
    );
    root.append(screen);
    holdClockWhile(screen);
    close.focus();
  }

  /* An overlay over a running turn stops its clock, and closing it starts the
   * clock again: the class should not lose seconds to the teacher checking a
   * rule. Only a clock the overlay stopped is restarted; one the teacher had
   * paused stays paused. */
  function holdClockWhile(overlay) {
    if (!ticker || !overlay || !overlay.parentNode) return;
    stopClock();
    state.paused = true;
    save();
    paintClock();
    const watch = new MutationObserver(() => {
      if (overlay.isConnected) return;
      watch.disconnect();
      if (state.phase === 'card' && state.paused && document.getElementById('dsc-clock')) runClock();
      paintClock();
    });
    watch.observe(overlay.parentNode, { childList: true });
  }

  // A button from ui.js that opens an overlay: the clock waits while it is up.
  function coveringButton(btn, selector) {
    btn.addEventListener('click', () => holdClockWhile(root.querySelector(selector)));
    return btn;
  }

  window.Describelo = { mount };
})();

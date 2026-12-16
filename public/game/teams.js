/* Teams for the projected games: a colour each, an animal dealt at random,
 * and the setup row a teacher types the name into.
 *
 * Shared by the team quiz and ¡Descríbelo!, so a class meets the same teams,
 * colours and animals in both, and a fix to one is a fix to both.
 */
(function () {
  'use strict';

  const { el } = window.RoomUI;

  /* One colour per team, and so the team limit: setup stops adding rows when
   * these run out. Eight, for a class split into pairs or threes.
   *
   * The logo's pink, teal and gold lead, so the common case — two or three
   * teams — is the brand's own colours; the rest fill the hue gaps those leave.
   * The order matters as much as the list: adjacent entries land side by side on
   * the score strip, so no two neighbours may read as the same team from the
   * back of the room. None of them may stray into --bad's orange-red either,
   * which on this site means a wrong answer.
   */
  const TEAM_COLORS = ['#E71F69', '#00A89F', '#F8B31A', '#5B8DD9', '#BE0087', '#63BE5A', '#8C6FD9', '#C9713A'];

  /* Every team gets an animal, dealt at random.
   *
   * Dealt, not chosen: a class asked to pick mascots spends ten minutes voting
   * and the teacher never gets them back. Setup opens with the teams already
   * named, so the quick path is still one press of ¡Empezar!; a tap on the
   * animal deals another, for the group that really minds.
   *
   * The names are real Spanish — article, plural, gender — so even the team
   * name is a bit of vocabulary. Left out on purpose: any animal a child gets
   * called as an insult (cerdos, burros, vacas, ratas, monos, ballenas). A team
   * name is shouted across the room all period.
   *
   * `en` is the same animal for a deck that teaches English, where the team
   * name is a bit of English instead.
   */
  const MASCOTS = [
    { emoji: '🐯', name: 'Los Tigres', en: 'The Tigers' },
    { emoji: '🦊', name: 'Los Zorros', en: 'The Foxes' },
    { emoji: '🐸', name: 'Las Ranas', en: 'The Frogs' },
    { emoji: '🐙', name: 'Los Pulpos', en: 'The Octopuses' },
    { emoji: '🦁', name: 'Los Leones', en: 'The Lions' },
    { emoji: '🐢', name: 'Las Tortugas', en: 'The Turtles' },
    { emoji: '🐧', name: 'Los Pingüinos', en: 'The Penguins' },
    { emoji: '🦉', name: 'Los Búhos', en: 'The Owls' },
    { emoji: '🐬', name: 'Los Delfines', en: 'The Dolphins' },
    { emoji: '🐼', name: 'Los Pandas', en: 'The Pandas' },
    { emoji: '🦄', name: 'Los Unicornios', en: 'The Unicorns' },
    { emoji: '🦈', name: 'Los Tiburones', en: 'The Sharks' },
    { emoji: '🦒', name: 'Las Jirafas', en: 'The Giraffes' },
    { emoji: '🦋', name: 'Las Mariposas', en: 'The Butterflies' },
    { emoji: '🐨', name: 'Los Koalas', en: 'The Koalas' },
    { emoji: '🐉', name: 'Los Dragones', en: 'The Dragons' },
    { emoji: '🐝', name: 'Las Abejas', en: 'The Bees' },
    { emoji: '🐺', name: 'Los Lobos', en: 'The Wolves' },
  ];

  function mascotFor(emoji) {
    return MASCOTS.find(m => m.emoji === emoji) || null;
  }

  // Any animal no other row on the setup screen already has.
  function dealMascot(rows, except) {
    const taken = new Set([...rows.children].map(r => r.dataset.mascot));
    const free = MASCOTS.filter(m => !taken.has(m.emoji) && m.emoji !== except);
    const pool = free.length ? free : MASCOTS;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  /* The name an animal is dealt under, in the language the deck teaches. */
  function mascotName(mascot, lang = 'es') {
    return lang === 'en' ? mascot.en : mascot.name;
  }

  /* One team on the setup screen. `team` is a saved team, or null to deal a
   * fresh one. The row is dealt before it joins the list so the deal can see
   * which animals the other rows already hold. */
  function teamRow(rows, i, team, lang = 'es') {
    const row = el('div', 'team-row');
    const mascot = (team && mascotFor(team.mascot)) || dealMascot(rows);
    row.dataset.mascot = mascot.emoji;

    const badge = el('button', 'team-badge reroll', mascot.emoji);
    badge.style.background = TEAM_COLORS[i % TEAM_COLORS.length];
    const other = lang === 'en' ? 'Another animal' : 'Otro animal';
    badge.title = other;
    badge.setAttribute('aria-label', other);

    const input = document.createElement('input');
    input.type = 'text';
    input.value = team ? team.name : mascotName(mascot, lang);
    input.maxLength = 24;

    badge.onclick = () => {
      const old = mascotFor(row.dataset.mascot);
      const next = dealMascot(rows, row.dataset.mascot);
      row.dataset.mascot = next.emoji;
      badge.textContent = next.emoji;
      // A name the teacher typed is theirs; only the dealt name follows the
      // animal, or "Los Tigres" would end up with a frog on it.
      if (old && input.value.trim() === mascotName(old, lang)) input.value = mascotName(next, lang);
      badge.classList.remove('spin');
      void badge.offsetWidth;
      badge.classList.add('spin');
    };

    row.append(badge, input);
    return row;
  }

  /* The setup screen's whole list of teams: the rows, a ✕ on each, and the
   * add button. `teams` are saved teams, or nulls to deal fresh ones.
   *
   * One team up to eight. One team is a whole class playing together for a
   * total, which is a real way to run either game, so a teacher may take the
   * list down that far; the last row's ✕ stays disabled. Colours follow the
   * position, not the row, so taking a team out of the middle never leaves two
   * neighbours on the strip in the same colour.
   */
  function teamList(teams, lang = 'es', addLabel = null) {
    const en = lang === 'en';
    const rows = el('div', 'team-rows');
    const addBtn = el('button', 'ghost small', addLabel || (en ? '+ Add team' : '+ Añadir equipo'));
    addBtn.type = 'button';
    const removeLabel = en ? 'Remove team' : 'Quitar equipo';

    function refresh() {
      [...rows.children].forEach((row, i) => {
        row.querySelector('.team-badge').style.background = TEAM_COLORS[i % TEAM_COLORS.length];
        row.querySelector('.team-remove').disabled = rows.children.length <= 1;
      });
      addBtn.disabled = rows.children.length >= TEAM_COLORS.length;
    }
    function add(team) {
      const row = teamRow(rows, rows.children.length, team, lang);
      const remove = el('button', 'ghost small team-remove', '✕');
      remove.type = 'button';
      remove.title = removeLabel;
      remove.setAttribute('aria-label', removeLabel);
      remove.onclick = () => {
        if (rows.children.length <= 1) return;
        row.remove();
        refresh();
      };
      row.append(remove);
      rows.append(row);
    }

    teams.forEach(t => add(t));
    addBtn.onclick = () => {
      if (rows.children.length >= TEAM_COLORS.length) return;
      add(null);
      refresh();
    };
    refresh();
    return { rows, addBtn };
  }

  /* A team's colour with its animal on it, everywhere the team is named. A
   * team saved before mascots existed still gets its plain colour dot. */
  function teamBadge(team) {
    const badge = el('span', 'team-badge', team.mascot || '');
    badge.style.background = team.color;
    return badge;
  }

  window.RoomTeams = { COLORS: TEAM_COLORS, MASCOTS, mascotFor, mascotName, dealMascot, teamRow, teamList, teamBadge };
})();

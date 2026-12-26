import { t, registerStrings, el, api, loadCSS, fmtDateTime, fmtDate, fmtNum, getUser, getLang } from '../core.js';
import { miniCard } from './roster.js';

registerStrings({
  es: {
    'home.title': 'Inicio', 'home.heroKicker': 'Mavs desde Sudamérica', 'home.heroTitle': 'Día de partido todos los días',
    'home.heroLive': 'Los Mavs están jugando', 'home.heroToday': 'Hoy juegan los Mavs', 'home.heroTomorrow': 'Mañana hay Mavs',
    'home.heroDays': 'Faltan {n} días para ver a los Mavs', 'home.heroFallback': 'Dallas se vive desde el sur',
    'home.heroText': 'Estadísticas, foro, diario, prode y juegos para los hinchas de Dallas en Sudamérica.',
    'home.next': 'Próximo partido', 'home.last': 'Último resultado', 'home.noNext': 'Todavía no hay un próximo partido cargado.',
    'home.noLast': 'Todavía no hay resultados.', 'home.predict': 'Hacer mi prode', 'home.discuss': 'Foro del partido', 'home.boxscore': 'Ver estadísticas',
    'home.leaders': 'Líderes de Dallas', 'home.pts': 'Puntos', 'home.reb': 'Rebotes', 'home.ast': 'Asistencias',
    'home.days': 'días', 'home.hours': 'hs', 'home.min': 'min', 'home.sec': 'seg', 'home.tipoff': 'Salta la pelota', 'home.live': 'En juego o por empezar',
    'home.diary': 'Diario del partido', 'home.diaryAll': 'Ver todo el diario', 'home.noDiary': 'El diario se estrena pronto.',
    'home.play': 'Jugá y sumá', 'home.tStats': 'Estadísticas', 'home.tStatsD': 'Temporada por temporada, jugador por jugador',
    'home.tTateti': 'Tateti', 'home.tTatetiD': 'Ganále a la máquina con jugadores de Dallas',
    'home.tGuess': 'Adiviná el jugador', 'home.tGuessD': 'Un desafío nuevo cada día',
    'home.tRanking': 'Ranking', 'home.tRankingD': 'Quién manda en la comunidad',
    'home.top5': 'Top 5 del prode', 'home.topAll': 'Ver ranking completo', 'home.noTop': 'Nadie sumó puntos todavía. ¡Sé el primero!',
    'home.dallas': 'Dallas partido a partido', 'home.dLast': 'Último', 'home.dNext': 'Próximo', 'home.dNone': 'Sin partidos programados', 'home.dLive': 'EN VIVO', 'home.dNoLast': 'Sin resultados', 'home.final': 'Final', 'home.home': 'Local', 'home.away': 'Visitante', 'home.matchday': 'Matchday', 'home.comments': 'comentarios',
    'home.sRecord': 'Récord', 'home.sSeed': 'en el Oeste', 'home.sStreak': 'Racha',
    'home.cmp.title': 'Cara a cara', 'home.cmp.win_pct': '% victorias', 'home.cmp.ppg': 'Puntos a favor', 'home.cmp.opp_ppg': 'Puntos en contra', 'home.cmp.diff': 'Diferencia +/-', 'home.cmp.fg_pct': '% de campo', 'home.cmp.tp_pct': '% de triples', 'home.cmp.tpm': 'Triples por partido', 'home.cmp.reb': 'Rebotes', 'home.cmp.ast': 'Asistencias', 'home.cmp.stl': 'Robos', 'home.cmp.blk': 'Tapones', 'home.cmp.pace': 'Ritmo de juego', 'home.cmp.est': 'est.',
  },
  en: {
    'home.title': 'Home', 'home.heroKicker': 'Mavs from South America', 'home.heroTitle': 'Matchday every day',
    'home.heroLive': 'The Mavs are playing', 'home.heroToday': 'Mavs play tonight', 'home.heroTomorrow': 'Mavs tomorrow',
    'home.heroDays': '{n} days until the Mavs play', 'home.heroFallback': 'Dallas, lived from the South',
    'home.heroText': 'Stats, forum, diary, prode and games for Dallas fans across South America.',
    'home.next': 'Next game', 'home.last': 'Last result', 'home.noNext': 'No upcoming game loaded yet.',
    'home.noLast': 'No results yet.', 'home.predict': 'Make my prode', 'home.discuss': 'Game forum', 'home.boxscore': 'Box score',
    'home.leaders': 'Dallas leaders', 'home.pts': 'Points', 'home.reb': 'Rebounds', 'home.ast': 'Assists',
    'home.days': 'days', 'home.hours': 'hrs', 'home.min': 'min', 'home.sec': 'sec', 'home.tipoff': 'Tip-off', 'home.live': 'Live or about to start',
    'home.diary': 'Game diary', 'home.diaryAll': 'See the whole diary', 'home.noDiary': 'The diary opens soon.',
    'home.play': 'Play and score', 'home.tStats': 'Stats', 'home.tStatsD': 'Season by season, player by player',
    'home.tTateti': 'Tic-tac-toe', 'home.tTatetiD': 'Beat the machine with Dallas players',
    'home.tGuess': 'Guess the player', 'home.tGuessD': 'A new challenge every day',
    'home.tRanking': 'Ranking', 'home.tRankingD': 'Who rules the community',
    'home.top5': 'Prode top 5', 'home.topAll': 'See full ranking', 'home.noTop': 'Nobody has scored yet. Be the first!',
    'home.dallas': 'Dallas game by game', 'home.dLast': 'Last', 'home.dNext': 'Next', 'home.dNone': 'No games scheduled', 'home.dLive': 'LIVE', 'home.dNoLast': 'No results', 'home.final': 'Final', 'home.home': 'Home', 'home.away': 'Away', 'home.matchday': 'Matchday', 'home.comments': 'comments',
    'home.sRecord': 'Record', 'home.sSeed': 'in the West', 'home.sStreak': 'Streak',
    'home.cmp.title': 'Head to head', 'home.cmp.win_pct': 'Win %', 'home.cmp.ppg': 'Points for', 'home.cmp.opp_ppg': 'Points against', 'home.cmp.diff': 'Point diff +/-', 'home.cmp.fg_pct': 'FG %', 'home.cmp.tp_pct': '3P %', 'home.cmp.tpm': '3PM per game', 'home.cmp.reb': 'Rebounds', 'home.cmp.ast': 'Assists', 'home.cmp.stl': 'Steals', 'home.cmp.blk': 'Blocks', 'home.cmp.pace': 'Pace', 'home.cmp.est': 'est.',
  },
  pt: {
    'home.title': 'Início', 'home.heroKicker': 'Mavs da América do Sul', 'home.heroTitle': 'Dia de jogo todos os dias',
    'home.heroLive': 'Os Mavs estão jogando', 'home.heroToday': 'Hoje tem Mavs', 'home.heroTomorrow': 'Amanhã tem Mavs',
    'home.heroDays': 'Faltam {n} dias para ver os Mavs', 'home.heroFallback': 'Dallas se vive do sul',
    'home.heroText': 'Estatísticas, fórum, diário, bolão e jogos para os torcedores de Dallas na América do Sul.',
    'home.next': 'Próximo jogo', 'home.last': 'Último resultado', 'home.noNext': 'Ainda não há próximo jogo cadastrado.',
    'home.noLast': 'Ainda não há resultados.', 'home.predict': 'Fazer meu bolão', 'home.discuss': 'Fórum do jogo', 'home.boxscore': 'Ver estatísticas',
    'home.leaders': 'Líderes de Dallas', 'home.pts': 'Pontos', 'home.reb': 'Rebotes', 'home.ast': 'Assistências',
    'home.days': 'dias', 'home.hours': 'h', 'home.min': 'min', 'home.sec': 'seg', 'home.tipoff': 'Bola ao alto', 'home.live': 'Ao vivo ou por começar',
    'home.diary': 'Diário do jogo', 'home.diaryAll': 'Ver todo o diário', 'home.noDiary': 'O diário estreia em breve.',
    'home.play': 'Jogue e pontue', 'home.tStats': 'Estatísticas', 'home.tStatsD': 'Temporada por temporada, jogador por jogador',
    'home.tTateti': 'Jogo da velha', 'home.tTatetiD': 'Vença a máquina com jogadores de Dallas',
    'home.tGuess': 'Adivinhe o jogador', 'home.tGuessD': 'Um desafio novo por dia',
    'home.tRanking': 'Ranking', 'home.tRankingD': 'Quem manda na comunidade',
    'home.top5': 'Top 5 do bolão', 'home.topAll': 'Ver ranking completo', 'home.noTop': 'Ninguém pontuou ainda. Seja o primeiro!',
    'home.dallas': 'Dallas jogo a jogo', 'home.dLast': 'Último', 'home.dNext': 'Próximo', 'home.dNone': 'Sem jogos agendados', 'home.dLive': 'AO VIVO', 'home.dNoLast': 'Sem resultados', 'home.final': 'Final', 'home.home': 'Casa', 'home.away': 'Fora', 'home.matchday': 'Matchday', 'home.comments': 'comentários',
    'home.sRecord': 'Recorde', 'home.sSeed': 'no Oeste', 'home.sStreak': 'Sequência',
    'home.cmp.title': 'Frente a frente', 'home.cmp.win_pct': '% de vitórias', 'home.cmp.ppg': 'Pontos a favor', 'home.cmp.opp_ppg': 'Pontos contra', 'home.cmp.diff': 'Saldo +/-', 'home.cmp.fg_pct': '% de arremessos', 'home.cmp.tp_pct': '% de três', 'home.cmp.tpm': 'Bolas de três por jogo', 'home.cmp.reb': 'Rebotes', 'home.cmp.ast': 'Assistências', 'home.cmp.stl': 'Roubos', 'home.cmp.blk': 'Tocos', 'home.cmp.pace': 'Ritmo de jogo', 'home.cmp.est': 'est.',
  },
});

const first = async path => { try { return await api(path); } catch { return null; } };

function countdown(iso) {
  const nums = {};
  const box = el('div', { class: 'cd', role: 'timer' });
  const parts = ['days', 'hours', 'min', 'sec'].map(k => { const v = el('b', {}, '00'); nums[k] = v; return el('div', {}, v, el('small', {}, t('home.' + k))); });
  box.append(...parts);
  const tick = () => {
    let s = Math.floor((new Date(iso) - Date.now()) / 1000);
    if (s <= 0) { box.replaceChildren(el('span', { class: 'cd-live' }, t('home.live'))); return false; }
    const p = n => String(n).padStart(2, '0');
    nums.days.textContent = p(Math.floor(s / 86400)); nums.hours.textContent = p(Math.floor(s % 86400 / 3600));
    nums.min.textContent = p(Math.floor(s % 3600 / 60)); nums.sec.textContent = p(s % 60);
    return true;
  };
  const h = setInterval(() => { if (!tick()) clearInterval(h); }, 1000); tick();
  return { box, stop: () => clearInterval(h) };
}

function dallasCard(x) {
  const vsTxt = home => home ? t('common.vs') : t('common.at');
  const last = x.result && x.score != null
    ? el('div', { class: 'dx-line' }, el('small', {}, t('home.dLast')),
      el('span', { class: `badge ${x.result === 'W' ? 'badge-win' : x.result === 'T' ? '' : 'badge-loss'}` }, x.result),
      el('b', { class: 'mono' }, `${x.score}-${x.opp_score}`),
      el('span', { class: 'dx-opp' }, `${vsTxt(x.home)} ${x.opponent}`),
      el('span', { class: 'dx-date mono' }, fmtDate(x.date, { day: 'numeric', month: 'short' })))
    : el('div', { class: 'dx-line muted' }, el('small', {}, t('home.dLast')), t('home.dNoLast'));
  const n = x.next;
  const next = n
    ? el('div', { class: 'dx-line' }, el('small', {}, t('home.dNext')),
      n.live ? el('span', { class: 'badge badge-loss' }, t('home.dLive')) : null,
      el('span', { class: 'dx-opp' }, `${vsTxt(n.home)} ${n.opponent}`),
      el('span', { class: 'dx-date mono' }, fmtDateTime(n.date)))
    : el('div', { class: 'dx-line muted' }, el('small', {}, t('home.dNext')), t('home.dNone'));
  return el('div', { class: `dx-card dx-${x.key}` },
    el('div', { class: 'dx-head' }, el('b', {}, x.name), el('span', { class: 'dx-lg mono' }, x.league)), last, next);
}

function summaryStrip(s) {
  const chip = (value, label, attrs) => el('div', { class: 'ms-chip', ...attrs },
    el('b', { class: 'ms-num' }, value), el('small', { class: 'ms-label' }, label));
  const chips = [chip(s.record, t('home.sRecord'),
    s.home && s.road ? { title: `${t('home.home')} ${s.home} · ${t('home.away')} ${s.road}` } : {})];
  if (s.seed != null) chips.push(chip(`${s.seed}°`, t('home.sSeed')));
  if (s.streak) {
    const w = s.streak > 0;
    chips.push(chip([el('span', { class: w ? 'ms-w' : 'ms-l' }, w ? 'W' : 'L'), String(Math.abs(s.streak))], t('home.sStreak')));
  }
  return el('div', { class: 'ms-strip' }, chips);
}

const PCT_KEYS = new Set(['win_pct', 'fg_pct', 'tp_pct']);

function cmpValue(key, v) {
  if (v == null) return '—';
  if (PCT_KEYS.has(key)) return fmtNum(v) + '%';
  if (key === 'diff') return (v > 0 ? '+' : v < 0 ? '−' : '') + fmtNum(Math.abs(v));
  return fmtNum(v);
}

function compareBlock(data) {
  const side = (s, who) => (s.better == null ? '' : s.better === who ? ' best' : ' worse');
  const rows = data.stats.map(s => {
    // the point differential can be negative, so it is shifted before splitting the bars
    const w = v => (v == null ? 0 : s.key === 'diff' ? Math.max(v + 15, 1) : Math.max(v, 0));
    const total = w(s.dal) + w(s.opp);
    const bar = (who) => el('span', { class: `cmp-half cmp-${who}${side(s, who)}` },
      el('i', { style: `width:${total ? (w(s[who]) / total * 100).toFixed(1) : 0}%` }));
    return el('li', { class: 'cmp-row' },
      el('b', { class: `mono cmp-val${side(s, 'dal')}` }, cmpValue(s.key, s.dal)),
      el('div', { class: 'cmp-mid' },
        el('span', { class: 'cmp-name' }, t('home.cmp.' + s.key), s.key === 'pace' ? el('small', {}, ` (${t('home.cmp.est')})`) : null),
        el('div', { class: 'cmp-bars', 'aria-hidden': 'true' }, bar('dal'), bar('opp'))),
      el('b', { class: `mono cmp-val${side(s, 'opp')}` }, cmpValue(s.key, s.opp)));
  });
  return el('div', { class: 'cmp' },
    el('div', { class: 'cmp-head' }, el('b', {}, data.dal.abbr), el('h3', {}, t('home.cmp.title')), el('b', {}, data.opp.abbr)),
    el('ul', {}, rows));
}

function tile(href, num, title, desc) {
  return el('a', { class: 'tile', href }, el('span', { class: 'tile-n outline-num', 'aria-hidden': 'true' }, num), el('h3', {}, title), el('p', {}, desc));
}

export default {
  path: '/', titleKey: 'home.title',
  async render(container) {
    loadCSS('/css/pages/home.css'); loadCSS('/css/pages/roster.css');
    const stops = [];
    container.classList.add('home');
    const heroH1 = el('h1', {}, t('home.heroFallback'));
    const heroStamp = el('span', { class: 'stamp' }, t('home.matchday'));
    container.append(el('section', { class: 'hero' },
      el('div', { class: 'hero-copy' },
        el('span', { class: 'kicker' }, t('home.heroKicker')),
        heroH1,
        el('p', {}, t('home.heroText'))),
      el('div', { class: 'hero-art', 'aria-hidden': 'true' }, el('span', { class: 'outline-num' }, 'MS'), heroStamp)));

    const nextBox = el('div', { class: 'ticket ticket-dark next' }, el('div', { class: 'spinner' }));
    const lastBox = el('div', { class: 'ticket last' }, el('div', { class: 'spinner' }));
    const diaryBox = el('div', { class: 'stack' });
    const topBox = el('div', { class: 'card' });
    const summaryBox = el('div', { class: 'ms-slot' });
    container.append(summaryBox);
    container.append(el('div', { class: 'grid-2 match-row' }, nextBox, lastBox));
    const dallasBox = el('div', { class: 'dx-grid' });
    container.append(el('section', { class: 'stack home-dallas' }, el('h2', {}, t('home.dallas')), dallasBox));
    const rosterBox = el('div', { class: 'rs-strip', role: 'list' });
    container.append(el('section', { class: 'stack home-roster' },
      el('div', { class: 'row-between' }, el('h2', {}, t('roster.home')), el('a', { class: 'btn btn-ghost btn-sm', href: '#/roster' }, t('roster.all-link'))),
      rosterBox));
    container.append(el('section', { class: 'tiles' },
      tile('#/stats', 'A', t('home.tStats'), t('home.tStatsD')), tile('#/tateti', 'B', t('home.tTateti'), t('home.tTatetiD')),
      tile('#/guess', 'C', t('home.tGuess'), t('home.tGuessD')), tile('#/ranking', 'D', t('home.tRanking'), t('home.tRankingD'))));
    container.append(el('div', { class: 'grid-2 lower' },
      el('section', { class: 'stack' }, el('h2', {}, t('home.diary')), diaryBox),
      el('section', { class: 'stack' }, el('h2', {}, t('home.top5')), topBox)));

    const [nx, ls, di, lb, ro, sm, lv] = await Promise.all([
      first('/games?status=scheduled&limit=1'), first('/games?status=final&limit=1'), first(`/diary?limit=3&lang=${getLang()}`), first('/prode/leaderboard'),
      first('/roster'), first('/mavs/summary'), first('/games?status=live&limit=1')]);
    // hero title: live > today > tomorrow > N days > fallback (calendar days, local timezone)
    const dayStart = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const g0 = nx?.games?.[0];
    const isLive = !!lv?.games?.[0];
    const daysAway = g0 ? Math.round((dayStart(new Date(g0.date)) - dayStart(new Date())) / 86400000) : null;
    const isToday = daysAway === 0;
    if (isLive) heroH1.textContent = t('home.heroLive');
    else if (isToday) heroH1.textContent = t('home.heroToday');
    else if (daysAway === 1) heroH1.textContent = t('home.heroTomorrow');
    else if (daysAway != null && daysAway >= 2) heroH1.textContent = t('home.heroDays', { n: daysAway });
    else heroH1.textContent = t('home.heroFallback');
    heroStamp.style.display = (isLive || isToday) ? '' : 'none';
    if (sm?.summary) summaryBox.append(summaryStrip(sm.summary)); else summaryBox.remove();
    // Dallas teams: last result + next game
    const dteams = (await first('/dallas'))?.teams || [];
    if (!dteams.length) dallasBox.closest('section').remove();
    else dallasBox.append(...dteams.map(dallasCard));
    // roster strip
    const squad = ro?.details || [];
    if (squad.length) rosterBox.append(...squad.map(miniCard));
    else rosterBox.closest('section').remove();

    // next
    const g = nx?.games?.[0];
    nextBox.replaceChildren();
    nextBox.append(el('span', { class: 'label' }, t('home.next')));
    if (!g) nextBox.append(el('p', { class: 'muted-light' }, t('home.noNext')));
    else {
      const cd = countdown(g.date); stops.push(cd.stop);
      nextBox.append(
        el('h2', { class: 'vs' }, el('span', {}, 'DAL'), el('i', {}, g.home ? t('common.vs') : t('common.at')), el('span', {}, g.opponent_abbr || g.opponent)),
        el('p', { class: 'opp' }, g.opponent + ' · ' + (g.home ? t('home.home') : t('home.away'))),
        el('p', { class: 'mono when' }, t('home.tipoff') + ': ' + fmtDateTime(g.date)), cd.box);
      const cmpSlot = el('div');
      first(`/games/${g.id}/compare`).then(d => { if (d?.stats) cmpSlot.replaceWith(compareBlock(d)); else cmpSlot.remove(); });
      nextBox.append(cmpSlot,
        el('div', { class: 'row' }, el('a', { class: 'btn btn-primary', href: '#/prode' }, t('home.predict')),
          el('a', { class: 'btn', href: '#/forum/' + g.id }, t('home.discuss'))));
    }
    // last
    const l = ls?.games?.[0];
    lastBox.replaceChildren(el('span', { class: 'label' }, t('home.last')));
    if (!l) lastBox.append(el('p', { class: 'muted' }, t('home.noLast')));
    else {
      const win = l.mavs_score > l.opp_score;
      lastBox.append(
        el('div', { class: 'score' }, el('span', { class: 'sc' }, el('small', {}, 'DAL'), l.mavs_score), el('span', { class: 'dash' }, '–'),
          el('span', { class: 'sc' }, el('small', {}, l.opponent_abbr), l.opp_score),
          el('span', { class: 'badge ' + (win ? 'badge-win' : 'badge-loss') }, win ? 'W' : 'L')),
        el('p', { class: 'muted' }, `${l.opponent} · ${fmtDate(l.date)}`));
      const ld = l.leaders;
      if (ld) lastBox.append(el('div', { class: 'leaders' }, [['points', 'home.pts'], ['rebounds', 'home.reb'], ['assists', 'home.ast']].filter(([k]) => ld[k]).map(([k, lab]) =>
        el('div', {}, el('b', { class: 'num' }, ld[k].value), el('small', {}, t(lab)), el('span', {}, ld[k].player)))));
      lastBox.append(el('div', { class: 'row' },
        el('a', { class: 'btn btn-sm btn-primary', href: '#/game/' + l.id }, t('home.boxscore')),
        el('a', { class: 'btn btn-sm', href: '#/forum/' + l.id }, t('home.discuss'))));
    }
    // diary
    const es = di?.entries || [];
    if (!es.length) diaryBox.append(el('div', { class: 'empty' }, t('home.noDiary')));
    else es.forEach(e => diaryBox.append(el('a', { class: 'card diary-item', href: '#/diary/' + e.id },
      el('span', { class: 'mono muted' }, fmtDate(e.created_at)), el('h3', {}, e.title), e.subtitle ? el('p', { class: 'muted' }, e.subtitle) : null)));
    if (es.length) diaryBox.append(el('a', { class: 'btn btn-ghost btn-sm', href: '#/diary' }, t('home.diaryAll')));
    // top 5
    const rows = (lb?.rows || []).slice(0, 5);
    if (!rows.length) topBox.append(el('p', { class: 'muted' }, t('home.noTop')));
    else topBox.append(el('ol', { class: 'mini-lb' }, rows.map((r, i) => el('li', { class: getUser()?.username === r.username ? 'me' : '' },
      el('span', { class: 'pos' }, i + 1), el('span', { class: 'nm' }, r.username), el('span', { class: 'num' }, r.points + ' ' + t('common.pts'))))));
    topBox.append(el('a', { class: 'btn btn-ghost btn-sm', href: '#/ranking' }, t('home.topAll')));
    return () => stops.forEach(f => f());
  },
};

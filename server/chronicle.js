// Automatic game chronicles ("Diario del partido"), written from ESPN box scores with templates.
// No AI: every sentence is a template filled with real numbers, picked deterministically per game
// so recaps don't all read the same. One entry per language (es/en/pt), flagged auto = 1.
import { db, kvGet, kvSet, getGame } from './db.js';
import { getBoxScore } from './espn.js';

const LANGS = ['es', 'en', 'pt'];
const AUTHOR = 'MavSudamerica';
const WINDOW_DAYS = 10;

// ---------- helpers ----------
const pick = (arr, seed, salt = 0) => arr[Math.abs((seed * 31 + salt * 17) % arr.length)];
const madeAtt = s => { const m = String(s || '').match(/^(\d+)-(\d+)$/); return m ? [Number(m[1]), Number(m[2])] : null; };
const pct = (m, a) => (a ? Math.round((m / a) * 1000) / 10 : null);
const fill = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => (v[k] ?? ''));

const DATE_LOCALE = { es: 'es-AR', en: 'en-US', pt: 'pt-BR' };
function fmtDay(iso, lang) {
  try {
    return new Date(iso).toLocaleDateString(DATE_LOCALE[lang], { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'America/Argentina/Buenos_Aires' });
  } catch { return iso.slice(0, 10); }
}

// ---------- texts ----------
const T = {
  es: {
    titleWin: ['Dallas venció a {opp} {a}-{b}', 'Triunfo de los Mavs ante {opp}: {a}-{b}', 'Los Mavs le ganaron a {opp} {a}-{b}'],
    titleWinBig: ['Paliza de Dallas: {a}-{b} a {opp}', 'Dallas aplastó a {opp} {a}-{b}'],
    titleWinClose: ['Dallas lo sacó en el final ante {opp}: {a}-{b}', 'Infarto y victoria: Dallas {a}, {opp} {b}'],
    titleLoss: ['Derrota de Dallas ante {opp}: {a}-{b}', 'Dallas cayó ante {opp} {a}-{b}', '{opp} le ganó a los Mavs {b}-{a}'],
    titleLossBig: ['Noche para el olvido: {opp} {b}, Dallas {a}', 'Dallas sufrió una dura caída ante {opp}: {a}-{b}'],
    titleLossClose: ['Dallas lo perdió en el final ante {opp}: {a}-{b}', 'Se escapó por poco: {opp} {b}, Dallas {a}'],
    subtitle: '{star} terminó con {pts} puntos. Récord de Dallas: {rec}.',
    subtitleNoRec: '{star} terminó con {pts} puntos.',
    leadWin: ['Los Mavericks vencieron {where} a {oppFull} por {a} a {b}', 'Dallas se quedó con el partido {where} ante {oppFull}, {a} a {b}'],
    leadLoss: ['Los Mavericks perdieron {where} ante {oppFull} por {b} a {a}', 'Dallas cayó {where} frente a {oppFull}, {b} a {a}'],
    home: 'en casa', away: 'de visitante',
    recAfter: 'Con este resultado el récord queda en **{rec}**', streakW: n => (n > 1 ? `y suma ${n} triunfos seguidos` : 'y corta la mala racha'), streakL: n => (n > 1 ? `y acumula ${n} derrotas seguidas` : 'y se corta la racha positiva'),
    ot: 'Hizo falta tiempo extra ({n} OT).',
    hQuarters: '## Cuarto por cuarto',
    qLine: 'Q{q}: Dallas {a} – {b} {opp}',
    otLine: 'OT{q}: Dallas {a} – {b} {opp}',
    bestQ: 'El mejor tramo de Dallas fue el {q}, que ganó por {d}.',
    worstQ: 'El momento más flojo llegó en el {q}, perdido por {d}.',
    qName: n => (n <= 4 ? `${['primer', 'segundo', 'tercer', 'cuarto'][n - 1]} cuarto` : `tiempo extra ${n - 4}`),
    comeback: 'Dallas llegó perdiendo por {d} al final del {q} y lo dio vuelta.',
    blown: 'Dallas ganaba por {d} al final del {q} y se le escapó.',
    wire: 'Dallas fue de punta a punta: ganó todos los cuartos.',
    half: 'Al descanso el marcador estaba {a}-{b}.',
    hStars: '## Las figuras de Dallas',
    pLine: '**{name}**: {pts} pts ({fg} TC, {tp} triples), {reb} reb, {ast} ast',
    dd: ' — doble-doble', td: ' — triple-doble',
    bench: 'El banco aportó {n} puntos.',
    hOpp: '## Del otro lado',
    oppStar: 'En {opp} el goleador fue **{name}** con {pts} puntos, {reb} rebotes y {ast} asistencias.',
    hKeys: '## Las claves',
    kFg: 'Tiros de campo: Dallas {a}% contra {b}% de {opp}.',
    kTp: 'Triples: Dallas metió {a} ({ap}%) y {opp} {b} ({bp}%).',
    kReb: ['Dallas ganó la pelea del rebote {a}-{b}.', 'En los tableros mandó Dallas: {a}-{b}.'],
    kRebL: ['{opp} dominó el rebote {b}-{a}.', 'Los tableros fueron de {opp}: {b}-{a}.'],
    kRebEq: 'El rebote quedó parejo: {a}-{b}.',
    kAst: 'Asistencias: {a} de Dallas contra {b} del rival.',
    kTov: 'Pérdidas: Dallas {a}, {opp} {b}.',
    kTovGood: 'Dallas cuidó mejor la pelota: {a} pérdidas contra {b}.',
    kTovBad: 'Las pérdidas pesaron: {a} de Dallas contra {b} de {opp}.',
    kPaint: 'En la pintura: Dallas {a}, {opp} {b}.',
    kFast: 'Puntos de contraataque: Dallas {a}, {opp} {b}.',
    kLead: 'Máxima ventaja de Dallas: {n}.',
    hNext: '## Lo que viene',
    next: 'El próximo partido es {where} {vs} {opp}, el {date}.',
    vsHome: 'contra', vsAway: 'contra', nextHome: 'en casa', nextAway: 'de visitante',
    noNext: 'Todavía no hay próximo partido confirmado.',
    outro: ['Seguí la charla en el foro del partido.', 'Dejá tu opinión en el foro del partido.'],
    footer: 'Crónica automática con datos de ESPN.',
  },
  en: {
    titleWin: ['Dallas beats {opp} {a}-{b}', 'Mavs top {opp}, {a}-{b}', 'Dallas takes down {opp} {a}-{b}'],
    titleWinBig: ['Dallas routs {opp} {a}-{b}', 'Mavs blow out {opp}, {a}-{b}'],
    titleWinClose: ['Dallas edges {opp} {a}-{b}', 'Mavs survive {opp} in a thriller, {a}-{b}'],
    titleLoss: ['Dallas falls to {opp} {a}-{b}', '{opp} beat the Mavs {b}-{a}', 'Mavs drop one to {opp}, {a}-{b}'],
    titleLossBig: ['Rough night: {opp} {b}, Dallas {a}', '{opp} roll past Dallas {b}-{a}'],
    titleLossClose: ['Dallas comes up just short against {opp}, {a}-{b}', 'So close: {opp} {b}, Dallas {a}'],
    subtitle: '{star} finished with {pts} points. Dallas is {rec}.',
    subtitleNoRec: '{star} finished with {pts} points.',
    leadWin: ['The Mavericks beat the {oppFull} {where}, {a}-{b}', 'Dallas got the win {where} against the {oppFull}, {a}-{b}'],
    leadLoss: ['The Mavericks lost {where} to the {oppFull}, {b}-{a}', 'Dallas fell {where} to the {oppFull}, {b}-{a}'],
    home: 'at home', away: 'on the road',
    recAfter: 'That leaves the record at **{rec}**', streakSep: ',', streakW: n => (n > 1 ? `with ${n} straight wins` : 'snapping a losing streak'), streakL: n => (n > 1 ? `with ${n} straight losses` : 'ending a winning streak'),
    ot: 'It took overtime ({n} OT).',
    hQuarters: '## Quarter by quarter',
    qLine: 'Q{q}: Dallas {a} – {b} {opp}',
    otLine: 'OT{q}: Dallas {a} – {b} {opp}',
    bestQ: 'Dallas’ best stretch was the {q}, won by {d}.',
    worstQ: 'The low point came in the {q}, lost by {d}.',
    qName: n => (n <= 4 ? `${['first', 'second', 'third', 'fourth'][n - 1]} quarter` : `overtime ${n - 4}`),
    comeback: 'Dallas trailed by {d} after the {q} and came all the way back.',
    blown: 'Dallas led by {d} after the {q} and let it slip.',
    wire: 'Wire to wire: Dallas won every quarter.',
    half: 'It was {a}-{b} at halftime.',
    hStars: '## Dallas standouts',
    pLine: '**{name}**: {pts} pts ({fg} FG, {tp} 3PT), {reb} reb, {ast} ast',
    dd: ' — double-double', td: ' — triple-double',
    bench: 'The bench chipped in {n} points.',
    hOpp: '## On the other side',
    oppStar: '{name} led {opp} with {pts} points, {reb} rebounds and {ast} assists.',
    hKeys: '## Keys to the game',
    kFg: 'Field goals: Dallas {a}% vs {b}% for {opp}.',
    kTp: 'Threes: Dallas made {a} ({ap}%), {opp} made {b} ({bp}%).',
    kReb: ['Dallas won the battle of the boards {a}-{b}.', 'Dallas owned the glass, {a}-{b}.'],
    kRebL: ['{opp} controlled the boards {b}-{a}.', 'The glass belonged to {opp}, {b}-{a}.'],
    kRebEq: 'Rebounding was even at {a}-{b}.',
    kAst: 'Assists: {a} for Dallas, {b} for the opponent.',
    kTov: 'Turnovers: Dallas {a}, {opp} {b}.',
    kTovGood: 'Dallas took better care of the ball: {a} turnovers to {b}.',
    kTovBad: 'Turnovers hurt: {a} for Dallas against {b} for {opp}.',
    kPaint: 'Points in the paint: Dallas {a}, {opp} {b}.',
    kFast: 'Fast-break points: Dallas {a}, {opp} {b}.',
    kLead: 'Dallas’ largest lead: {n}.',
    hNext: '## Up next',
    next: 'Next up: {where} {vs} {opp} on {date}.',
    vsHome: 'vs', vsAway: 'at', nextHome: '', nextAway: '',
    noNext: 'No next game confirmed yet.',
    outro: ['Join the conversation in the game forum.', 'Share your take in the game forum.'],
    footer: 'Automatic recap with ESPN data.',
  },
  pt: {
    titleWin: ['Dallas vence {opp} por {a}-{b}', 'Vitória dos Mavs sobre {opp}: {a}-{b}', 'Os Mavs bateram {opp} por {a}-{b}'],
    titleWinBig: ['Atropelo de Dallas: {a}-{b} em {opp}', 'Dallas massacra {opp} por {a}-{b}'],
    titleWinClose: ['Dallas vence {opp} no detalhe: {a}-{b}', 'Emoção até o fim: Dallas {a}, {opp} {b}'],
    titleLoss: ['Derrota de Dallas para {opp}: {a}-{b}', 'Dallas perde para {opp} por {a}-{b}', '{opp} vence os Mavs por {b}-{a}'],
    titleLossBig: ['Noite para esquecer: {opp} {b}, Dallas {a}', 'Dallas sofre derrota pesada para {opp}: {a}-{b}'],
    titleLossClose: ['Dallas perde no fim para {opp}: {a}-{b}', 'Por pouco: {opp} {b}, Dallas {a}'],
    subtitle: '{star} terminou com {pts} pontos. Campanha de Dallas: {rec}.',
    subtitleNoRec: '{star} terminou com {pts} pontos.',
    leadWin: ['Os Mavericks venceram o {oppFull} {where} por {a} a {b}', 'Dallas ficou com a vitória {where} contra o {oppFull}, {a} a {b}'],
    leadLoss: ['Os Mavericks perderam {where} para o {oppFull} por {b} a {a}', 'Dallas caiu {where} diante do {oppFull}, {b} a {a}'],
    home: 'em casa', away: 'fora de casa',
    recAfter: 'Com o resultado a campanha fica em **{rec}**', streakW: n => (n > 1 ? `com ${n} vitórias seguidas` : 'encerrando a sequência ruim'), streakL: n => (n > 1 ? `com ${n} derrotas seguidas` : 'encerrando a sequência positiva'),
    ot: 'Foi preciso prorrogação ({n} OT).',
    hQuarters: '## Quarto a quarto',
    qLine: 'Q{q}: Dallas {a} – {b} {opp}',
    otLine: 'OT{q}: Dallas {a} – {b} {opp}',
    bestQ: 'O melhor momento de Dallas foi o {q}, vencido por {d}.',
    worstQ: 'O pior momento veio no {q}, perdido por {d}.',
    qName: n => (n <= 4 ? `${['primeiro', 'segundo', 'terceiro', 'quarto'][n - 1]} quarto` : `prorrogação ${n - 4}`),
    comeback: 'Dallas perdia por {d} ao fim do {q} e virou o jogo.',
    blown: 'Dallas vencia por {d} ao fim do {q} e deixou escapar.',
    wire: 'De ponta a ponta: Dallas venceu todos os quartos.',
    half: 'No intervalo o placar era {a}-{b}.',
    hStars: '## Os destaques de Dallas',
    pLine: '**{name}**: {pts} pts ({fg} arremessos, {tp} de três), {reb} reb, {ast} ast',
    dd: ' — duplo-duplo', td: ' — triplo-duplo',
    bench: 'O banco somou {n} pontos.',
    hOpp: '## Do outro lado',
    oppStar: 'No {opp} o cestinha foi **{name}** com {pts} pontos, {reb} rebotes e {ast} assistências.',
    hKeys: '## As chaves do jogo',
    kFg: 'Arremessos de quadra: Dallas {a}% contra {b}% do {opp}.',
    kTp: 'Bolas de três: Dallas acertou {a} ({ap}%) e o {opp} {b} ({bp}%).',
    kReb: ['Dallas venceu a briga pelos rebotes {a}-{b}.', 'Nos rebotes, mandou Dallas: {a}-{b}.'],
    kRebL: ['O {opp} dominou os rebotes {b}-{a}.', 'Os rebotes foram do {opp}: {b}-{a}.'],
    kRebEq: 'Os rebotes ficaram equilibrados: {a}-{b}.',
    kAst: 'Assistências: {a} de Dallas contra {b} do adversário.',
    kTov: 'Erros: Dallas {a}, {opp} {b}.',
    kTovGood: 'Dallas cuidou melhor da bola: {a} erros contra {b}.',
    kTovBad: 'Os erros pesaram: {a} de Dallas contra {b} do {opp}.',
    kPaint: 'No garrafão: Dallas {a}, {opp} {b}.',
    kFast: 'Pontos de contra-ataque: Dallas {a}, {opp} {b}.',
    kLead: 'Maior vantagem de Dallas: {n}.',
    hNext: '## O que vem',
    next: 'O próximo jogo é {where} contra o {opp}, {date}.',
    vsHome: '', vsAway: '', nextHome: 'em casa', nextAway: 'fora de casa',
    noNext: 'Ainda não há próximo jogo confirmado.',
    outro: ['Continue a conversa no fórum do jogo.', 'Deixe sua opinião no fórum do jogo.'],
    footer: 'Crônica automática com dados da ESPN.',
  },
};

// ---------- context from the DB ----------
function recordContext(game) {
  // Regular-season finals of the same season up to (and including) this game, oldest first.
  const rows = db.prepare(`SELECT id, mavs_score, opp_score FROM games
    WHERE season = ? AND status = 'final' AND demo = 0 AND mavs_score IS NOT NULL AND date <= ? ORDER BY date ASC`).all(game.season, game.date);
  if (!rows.some(r => r.id === game.id)) return null;
  let w = 0, l = 0;
  for (const r of rows) (r.mavs_score > r.opp_score ? w++ : l++);
  const last = rows[rows.length - 1];
  const won = last.mavs_score > last.opp_score;
  let streak = 0;
  for (let i = rows.length - 1; i >= 0 && (rows[i].mavs_score > rows[i].opp_score) === won; i--) streak++;
  // prev: the game before this one went the other way (a streak was broken).
  const prev = streak === 1 && rows.length > 1;
  return { rec: `${w}-${l}`, streak, won, prev };
}

function nextGame(game) {
  return db.prepare(`SELECT * FROM games WHERE date > ? AND demo = 0 ORDER BY date ASC LIMIT 1`).get(game.date) || null;
}

// ---------- builder ----------
/** Build one chronicle. `box` is getBoxScore() output; returns { title, subtitle, body } or null. */
export function buildChronicle(game, box, lang = 'es', ctx = {}) {
  const L = T[lang] || T.es;
  const [dal, opp] = box?.teams || [];
  if (!dal || !opp || dal.score == null || opp.score == null) return null;
  const seed = Number(game.id) || 1;
  const a = dal.score, b = opp.score, margin = a - b, win = margin > 0;
  const oppShort = game.opponent || opp.name;
  const v = { a, b, opp: oppShort, oppFull: opp.name };

  const played = dal.players.filter(p => !p.dnp && p.pts != null).sort((x, y) => (y.pts - x.pts) || ((y.reb || 0) - (x.reb || 0)));
  const star = played[0];
  const rec = ctx.record;

  // title
  const close = Math.abs(margin) <= 5, big = Math.abs(margin) >= 18;
  const titles = win ? (big ? L.titleWinBig : close ? L.titleWinClose : L.titleWin) : (big ? L.titleLossBig : close ? L.titleLossClose : L.titleLoss);
  const title = fill(pick(titles, seed), v);
  const subtitle = star ? fill(rec ? L.subtitle : L.subtitleNoRec, { star: star.name, pts: star.pts, rec: rec?.rec }) : '';

  const out = [];
  // lead paragraph
  let lead = fill(pick(win ? L.leadWin : L.leadLoss, seed, 1), { ...v, where: dal.home ? L.home : L.away }) + '.';
  if (rec) lead += ' ' + fill(L.recAfter, { rec: rec.rec }) + (rec.streak > 1 || rec.prev ? (L.streakSep || '') + ' ' + (rec.won ? L.streakW : L.streakL)(rec.streak) : '') + '.';
  const nq = Math.min(dal.linescores.length, opp.linescores.length);
  if (nq > 4) lead += ' ' + fill(L.ot, { n: nq - 4 });
  out.push(lead);

  // quarters
  if (nq >= 4) {
    out.push(L.hQuarters);
    const lines = [];
    let ca = 0, cb = 0, minDiff = 0, minQ = 0, maxDiff = 0, maxQ = 0, best = null, worst = null, allWon = true;
    for (let i = 0; i < nq; i++) {
      const qa = dal.linescores[i], qb = opp.linescores[i];
      lines.push('- ' + fill(i < 4 ? L.qLine : L.otLine, { q: i < 4 ? i + 1 : i - 3, a: qa, b: qb, opp: oppShort }));
      const d = qa - qb;
      if (d <= 0) allWon = false;
      if (!best || d > best.d) best = { q: i + 1, d };
      if (!worst || d < worst.d) worst = { q: i + 1, d };
      ca += qa; cb += qb;
      if (i < 3) { // state after Q1..Q3
        if (ca - cb < minDiff) { minDiff = ca - cb; minQ = i + 1; }
        if (ca - cb > maxDiff) { maxDiff = ca - cb; maxQ = i + 1; }
      }
      if (i === 1) lines.push('');
    }
    out.push(lines.filter(Boolean).join('\n'));
    const notes = [];
    const ha = dal.linescores[0] + dal.linescores[1], hb = opp.linescores[0] + opp.linescores[1];
    notes.push(fill(L.half, { a: ha, b: hb }));
    if (allWon && win) notes.push(L.wire);
    else if (win && minDiff <= -6) notes.push(fill(L.comeback, { d: -minDiff, q: L.qName(minQ) }));
    else if (!win && maxDiff >= 6) notes.push(fill(L.blown, { d: maxDiff, q: L.qName(maxQ) }));
    if (best && best.d > 0 && !allWon) notes.push(fill(L.bestQ, { q: L.qName(best.q), d: best.d }));
    if (worst && worst.d < 0) notes.push(fill(L.worstQ, { q: L.qName(worst.q), d: -worst.d }));
    out.push(notes.join(' '));
  }

  // Dallas stars
  if (played.length) {
    out.push(L.hStars);
    const top = played.slice(0, 3).map(p => {
      const cats = [p.pts, p.reb, p.ast, p.stl, p.blk].filter(x => (x || 0) >= 10).length;
      return '- ' + fill(L.pLine, { name: p.name, pts: p.pts, fg: p.fg || '-', tp: p.tp || '-', reb: p.reb ?? 0, ast: p.ast ?? 0 })
        + (cats >= 3 ? L.td : cats === 2 ? L.dd : '');
    });
    out.push(top.join('\n'));
    const bench = played.filter(p => !p.starter).reduce((s, p) => s + (p.pts || 0), 0);
    if (bench > 0 && played.some(p => p.starter)) out.push(fill(L.bench, { n: bench }));
  }

  // opponent
  const ost = opp.players.filter(p => !p.dnp && p.pts != null).sort((x, y) => y.pts - x.pts)[0];
  if (ost) { out.push(L.hOpp); out.push(fill(L.oppStar, { opp: oppShort, name: ost.name, pts: ost.pts, reb: ost.reb ?? 0, ast: ost.ast ?? 0 })); }

  // keys
  const s1 = dal.stats || {}, s2 = opp.stats || {};
  const keys = [];
  if (s1.fgp != null && s2.fgp != null) keys.push(fill(L.kFg, { ...v, a: s1.fgp, b: s2.fgp }));
  const t1 = madeAtt(s1.tp), t2 = madeAtt(s2.tp);
  if (t1 && t2) keys.push(fill(L.kTp, { ...v, a: t1[0], ap: pct(...t1), b: t2[0], bp: pct(...t2) }));
  if (s1.reb != null && s2.reb != null) {
    const rv = { ...v, a: s1.reb, b: s2.reb };
    keys.push(s1.reb === s2.reb ? fill(L.kRebEq, rv) : fill(pick(s1.reb > s2.reb ? L.kReb : L.kRebL, seed, 2), rv));
  }
  if (s1.ast != null && s2.ast != null) keys.push(fill(L.kAst, { a: s1.ast, b: s2.ast }));
  if (s1.tov != null && s2.tov != null) {
    const d = s1.tov - s2.tov, tv = { ...v, a: s1.tov, b: s2.tov };
    keys.push(fill(d <= -4 ? L.kTovGood : d >= 4 ? L.kTovBad : L.kTov, tv));
  }
  if (s1.paint != null && s2.paint != null && Math.abs(s1.paint - s2.paint) >= 8) keys.push(fill(L.kPaint, { ...v, a: s1.paint, b: s2.paint }));
  if (s1.fastbreak != null && s2.fastbreak != null && Math.abs(s1.fastbreak - s2.fastbreak) >= 6) keys.push(fill(L.kFast, { ...v, a: s1.fastbreak, b: s2.fastbreak }));
  if (s1.largest_lead != null && s1.largest_lead >= 10) keys.push(fill(L.kLead, { n: s1.largest_lead }));
  if (keys.length) { out.push(L.hKeys); out.push(keys.map(k => '- ' + k).join('\n')); }

  // next
  out.push(L.hNext);
  const nx = ctx.next;
  out.push(nx
    ? fill(L.next, { where: nx.home ? L.nextHome : L.nextAway, vs: nx.home ? L.vsHome : L.vsAway, opp: nx.opponent, date: fmtDay(nx.date, lang) }).replace(/\s{2,}/g, ' ').replace(' ,', ',')
    : L.noNext);
  out.push(pick(L.outro, seed, 3));
  out.push(L.footer);
  return { title, subtitle, body: out.join('\n\n') };
}

// ---------- auto-publishing ----------
let running = null;

/** Write chronicles for recent final games that don't have one yet. Never throws. */
export function autoDiary() {
  if (process.env.AUTO_DIARY === '0') return Promise.resolve({ created: 0 });
  if (running) return running;
  running = (async () => {
    let created = 0;
    const since = new Date(Date.now() - WINDOW_DAYS * 864e5).toISOString();
    const games = db.prepare(`SELECT id FROM games WHERE status = 'final' AND demo = 0 AND espn_id IS NOT NULL
      AND mavs_score IS NOT NULL AND date >= ? ORDER BY date ASC`).all(since);
    for (const { id } of games) {
      const key = `diary_auto:${id}`;
      if (kvGet(key)) continue;
      const game = getGame(id);
      const box = await getBoxScore(game.espn_id, 'final');
      if (!box || box.status !== 'final') continue;
      const ctx = { record: recordContext(game), next: nextGame(game) };
      const entries = LANGS.map(lang => ({ lang, c: buildChronicle(game, box, lang, ctx) })).filter(x => x.c);
      if (!entries.length) continue;
      // Place the entry ~3 h after tip-off (never in the future) so the diary reads in game order.
      const ts = new Date(Math.min(Date.now(), new Date(game.date).getTime() + 3 * 3600e3)).toISOString();
      const ins = db.prepare(`INSERT INTO diary (game_id, title, subtitle, body, lang, author, auto, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?)`);
      db.exec('BEGIN');
      try {
        for (const { lang, c } of entries) ins.run(id, c.title, c.subtitle, c.body, lang, AUTHOR, ts, ts);
        kvSet(key, { at: new Date().toISOString() });
        db.exec('COMMIT');
        created++;
      } catch (e) { db.exec('ROLLBACK'); console.error('[diary] auto failed', e.message); }
    }
    if (created) console.log(`[diary] ${created} automatic chronicle(s) published`);
    return { created };
  })().catch(e => { console.error('[diary] auto error', e.message); return { created: 0 }; }).finally(() => { running = null; });
  return running;
}

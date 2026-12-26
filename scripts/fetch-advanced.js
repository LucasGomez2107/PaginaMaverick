#!/usr/bin/env node
// Adds how each season ended (`series`) and per-player advanced stats (`adv`) to
// public/data/seasons/<season>.json, from 2009-10 on, then rebuilds index.json.
//
//   node scripts/fetch-advanced.js            # 2009-10 .. last finished season
//   node scripts/fetch-advanced.js 2010-11    # only some seasons
//
// Advanced numbers come from ESPN's core API (PER, TS%, eFG%, USG%, REB%, AST%, TOV%, RPM).
// They cover the player's whole season: if he also played for another team that year,
// `adv.full` is false and the site marks him with an asterisk.
import fs from 'node:fs';
import path from 'node:path';
import { SEASONS_DIR, buildIndexes } from './build-seasons-index.js';

const FROM = '2009-10';

// Playoff results, Dallas first. Play-in games carry the score instead of a series record.
const R1 = 'first_round', R2 = 'second_round', CF = 'conf_finals', F = 'finals';
export const SERIES = {
  '2009-10': [{ round: R1, opp: 'SAS', w: 2, l: 4 }],
  '2010-11': [{ round: R1, opp: 'POR', w: 4, l: 2 }, { round: R2, opp: 'LAL', w: 4, l: 0 }, { round: CF, opp: 'OKC', w: 4, l: 1 }, { round: F, opp: 'MIA', w: 4, l: 2 }],
  '2011-12': [{ round: R1, opp: 'OKC', w: 0, l: 4 }],
  '2012-13': [],
  '2013-14': [{ round: R1, opp: 'SAS', w: 3, l: 4 }],
  '2014-15': [{ round: R1, opp: 'HOU', w: 1, l: 4 }],
  '2015-16': [{ round: R1, opp: 'OKC', w: 1, l: 4 }],
  '2016-17': [], '2017-18': [], '2018-19': [],
  '2019-20': [{ round: R1, opp: 'LAC', w: 2, l: 4 }],
  '2020-21': [{ round: R1, opp: 'LAC', w: 3, l: 4 }],
  '2021-22': [{ round: R1, opp: 'UTA', w: 4, l: 2 }, { round: R2, opp: 'PHX', w: 4, l: 3 }, { round: CF, opp: 'GSW', w: 1, l: 4 }],
  '2022-23': [],
  '2023-24': [{ round: R1, opp: 'LAC', w: 4, l: 2 }, { round: R2, opp: 'OKC', w: 4, l: 2 }, { round: CF, opp: 'MIN', w: 4, l: 1 }, { round: F, opp: 'BOS', w: 1, l: 4 }],
  '2024-25': [{ round: 'play_in', opp: 'SAC', score: '120-106', won: true }, { round: 'play_in', opp: 'MEM', score: '106-120', won: false }],
  '2025-26': [],
};
const PLAYOFF_OVERRIDE = { '2024-25': 'play_in' };

const sleep = ms => new Promise(r => setTimeout(r, ms));
async function getJson(url) {
  for (let i = 0; i < 3; i++) {
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 15000);
      const res = await fetch(url, { signal: ctrl.signal });
      clearTimeout(timer);
      if (res.status === 404) return null;
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return await res.json();
    } catch { await sleep(800 * (i + 1)); }
  }
  return null;
}

const num = (v, { zeroIsNull = true } = {}) => {
  const n = Number(v);
  if (!Number.isFinite(n) || (zeroIsNull && n === 0)) return null;
  return Math.round(n * 100) / 100;
};

/** Advanced stats for one player-season (season = end year, e.g. 2011). null if ESPN has nothing. */
export async function fetchAdvanced(espnId, endYear) {
  const url = `https://sports.core.api.espn.com/v2/sports/basketball/leagues/nba/seasons/${endYear}/types/2/athletes/${espnId}/statistics`;
  const d = await getJson(url);
  const m = {};
  for (const c of d?.splits?.categories || []) for (const s of c.stats || []) m[s.name] = s.value;
  if (!Object.keys(m).length) return null;
  const adv = {
    per: num(m.PER), ts: num(m.trueShootingPct), efg: num(m.effectiveFGPct), usg: num(m.usageRate),
    reb_pct: num(m.reboundRate), ast_pct: num(m.assistRatio), tov_pct: num(m.turnoverRatio),
    rpm: num(m.RPM, { zeroIsNull: false }),
  };
  if (Object.values(adv).every(v => v == null)) return null;
  return { adv, gp: Number(m.gamesPlayed) || null };
}

async function main() {
  const only = process.argv.slice(2);
  const files = fs.readdirSync(SEASONS_DIR).filter(f => /^\d{4}-\d{2}\.json$/.test(f)).sort()
    .filter(f => f.slice(0, 7) >= FROM && (!only.length || only.includes(f.slice(0, 7))));
  for (const f of files) {
    const file = path.join(SEASONS_DIR, f);
    const s = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (s.playoff === 'in_progress') { console.log(`${s.season}: in progress, skipped (the server fills it live)`); continue; }
    if (SERIES[s.season]) s.series = SERIES[s.season];
    if (PLAYOFF_OVERRIDE[s.season]) s.playoff = PLAYOFF_OVERRIDE[s.season];
    const endYear = Number(s.season.slice(0, 4)) + 1;
    let ok = 0, partial = 0;
    for (const p of s.players || []) {
      if (!p.espn_id) continue;
      const r = await fetchAdvanced(p.espn_id, endYear);
      await sleep(120);
      if (!r) { delete p.adv; continue; }
      // ESPN's season covers all teams: if his games don't match his Dallas games, flag it.
      r.adv.full = !(r.gp && p.gp && r.gp > p.gp);
      if (!r.adv.full) partial++;
      p.adv = r.adv;
      ok++;
    }
    fs.writeFileSync(file, JSON.stringify(s, null, 1) + '\n');
    console.log(`${s.season}: ${ok}/${s.players.length} players with advanced stats (${partial} with other teams)`);
  }
  buildIndexes();
  console.log('index.json rebuilt');
}

if (import.meta.url === `file://${process.argv[1]}`) main();

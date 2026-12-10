import { clearRoster, incomeAndXp, makeBot, releaseUnits, shopBot, type Bot } from "./bots";
import { simulate, type CombatResult, type Placed } from "./combat";
import { missionBoard, missionHp, MISSION_BY_ID, type MissionId, type MissionStar } from "./missions";
import { makeRng } from "./rng";
import type { MatchPlayer } from "./matchmaking";
import {
  addXp, BENCH_SIZE, BOARD_ROWS, cost, makePool, REROLL_COST, rollShop,
  roundIncome, sellValue, starCopies, START_GOLD, START_HP, START_LEVEL, XP_COST, XP_PER_BUY, XP_PER_ROUND,
  type Pool, type UnitInst,
} from "./rules";

export type Loc = { zone: "bench"; i: number } | { zone: "board"; row: number; col: number };

export type { Bot };

export interface Digivolution {
  id: string;
  defId: number;
  fromStar: 1 | 2;
  toStar: 2 | 3;
}

export interface GameState {
  phase: "title" | "missions" | "planning" | "combat" | "over";
  mode: "standard" | "mission" | "online";
  onlineMatchId: string | null;
  missionId: MissionId | null;
  missionStar: MissionStar;
  missionStage: number;
  missionCleared: boolean;
  round: number;
  seed: number;
  pool: Pool;
  shop: (number | null)[];
  locked: boolean;
  gold: number;
  level: number;
  xp: number;
  hp: number;
  streak: number; // +win streak, -loss streak
  bench: (UnitInst | null)[];
  board: Placed[];
  bots: Bot[];
  opponent: number | null;
  combat: CombatResult | null;
  log: string | null;
  nextUid: number;
  digivolutions: Digivolution[];
}

const BOT_NAMES = ["Taichi", "Yamato", "Sora", "Koushiro", "Mimi", "Jou", "Takeru"];

export function initialState(): GameState {
  return {
    phase: "title", mode: "standard", onlineMatchId: null, missionId: null, missionStar: 1, missionStage: 0, missionCleared: false,
    round: 1, seed: 1, pool: makePool(), shop: [], locked: false,
    gold: 0, level: START_LEVEL, xp: 0, hp: START_HP, streak: 0,
    bench: Array(BENCH_SIZE).fill(null), board: [], bots: [], opponent: null,
    combat: null, log: null, nextUid: 1, digivolutions: [],
  };
}

export function newGame(seed: number, opponentNames: string[] = BOT_NAMES): GameState {
  const rng = makeRng(seed);
  const pool = makePool();
  const s = initialState();
  const bots = opponentNames.map((name, i) => shopBot(makeBot(name, 0.35 + ((i * 37) % 60) / 100), pool, rng, 1));
  return {
    ...s,
    phase: "planning",
    pool,
    gold: START_GOLD,
    bots,
    shop: rollShop(START_LEVEL, pool, rng),
    seed: rng.seed(),
  };
}

export function newOnlineGame(seed: number, matchId: string, players: MatchPlayer[], playerSlot: number): GameState {
  const opponents = players.filter((player) => player.slot !== playerSlot).map((player) => player.displayName);
  return { ...newGame(seed, opponents), mode: "online", onlineMatchId: matchId };
}

export function startMission(id: MissionId, star: MissionStar, seed: number): GameState {
  const rng = makeRng(seed);
  const pool = makePool();
  return {
    ...initialState(),
    phase: "planning",
    mode: "mission",
    missionId: id,
    missionStar: star,
    missionStage: 0,
    missionCleared: false,
    pool,
    gold: START_GOLD,
    hp: missionHp(star),
    shop: rollShop(START_LEVEL, pool, rng),
    seed: rng.seed(),
  };
}

function nextStreak(streak: number, won: boolean) {
  return won ? (streak > 0 ? streak + 1 : 1) : streak < 0 ? streak - 1 : -1;
}

function allUnits(s: GameState) {
  return [...s.bench.filter(Boolean) as UnitInst[], ...s.board];
}

/** Combine any 3 identical units of the same star into one higher star. */
export function mergeUnits(s: GameState): GameState {
  let changed = true;
  let state = s;
  while (changed) {
    changed = false;
    const groups = new Map<string, UnitInst[]>();
    for (const u of allUnits(state)) {
      if (u.star >= 3) continue;
      const k = `${u.defId}-${u.star}`;
      groups.set(k, [...(groups.get(k) ?? []), u]);
    }
    for (const group of groups.values()) {
      if (group.length < 3) continue;
      const three = group.slice(0, 3);
      // keep the one on board if any, else first
      const keep = state.board.find((b) => three.some((t) => t.uid === b.uid)) ?? three[0];
      const remove = new Set(three.map((t) => t.uid));
      const upgraded = { ...keep, star: (keep.star + 1) as 2 | 3 };
      const keepOnBoard = state.board.some((b) => b.uid === keep.uid);
      let bench = state.bench.map((b) => (b && remove.has(b.uid) ? null : b));
      let board = state.board.filter((b) => !remove.has(b.uid));
      if (keepOnBoard) board = [...board, upgraded as Placed];
      else {
        const idx = state.bench.findIndex((b) => b?.uid === keep.uid);
        bench = bench.map((b, i) => (i === idx ? { uid: upgraded.uid, defId: upgraded.defId, star: upgraded.star } : b));
      }
      state = {
        ...state, bench, board,
        digivolutions: [...state.digivolutions, {
          id: `${keep.uid}-${upgraded.star}`,
          defId: keep.defId,
          fromStar: keep.star as 1 | 2,
          toStar: upgraded.star,
        }],
      };
      changed = true;
      break;
    }
  }
  return state;
}

export type Action =
  | { type: "NEW_GAME"; seed: number }
  | { type: "START_ONLINE"; seed: number; matchId: string; players: MatchPlayer[]; playerSlot: number }
  | { type: "OPEN_MISSIONS" }
  | { type: "START_MISSION"; id: MissionId; star: MissionStar; seed: number }
  | { type: "MAIN_MENU" }
  | { type: "DIGIVOLUTION_DONE"; id: string }
  | { type: "BUY"; index: number; to?: Loc }
  | { type: "REROLL" }
  | { type: "BUY_XP" }
  | { type: "TOGGLE_LOCK" }
  | { type: "MOVE"; from: Loc; to: Loc }
  | { type: "SELL"; from: Loc }
  | { type: "FIGHT" }
  | { type: "COMBAT_DONE" };

function getAt(s: GameState, loc: Loc): UnitInst | null {
  if (loc.zone === "bench") return s.bench[loc.i];
  return s.board.find((b) => b.row === loc.row && b.col === loc.col) ?? null;
}

function removeAt(s: GameState, loc: Loc): GameState {
  if (loc.zone === "bench") return { ...s, bench: s.bench.map((b, i) => (i === loc.i ? null : b)) };
  return { ...s, board: s.board.filter((b) => !(b.row === loc.row && b.col === loc.col)) };
}

function putAt(s: GameState, loc: Loc, u: UnitInst): GameState {
  const unit = { uid: u.uid, defId: u.defId, star: u.star };
  if (loc.zone === "bench") return { ...s, bench: s.bench.map((b, i) => (i === loc.i ? unit : b)) };
  return { ...s, board: [...s.board, { ...unit, row: loc.row, col: loc.col }] };
}

function returnToPool(pool: Pool, u: UnitInst) {
  return { ...pool, [u.defId]: (pool[u.defId] ?? 0) + starCopies(u.star) };
}

export function reducer(s: GameState, a: Action): GameState {
  switch (a.type) {
    case "NEW_GAME":
      return newGame(a.seed);

    case "START_ONLINE":
      return newOnlineGame(a.seed, a.matchId, a.players, a.playerSlot);

    case "OPEN_MISSIONS":
      return { ...initialState(), phase: "missions" };

    case "MAIN_MENU":
      return initialState();

    case "START_MISSION":
      return startMission(a.id, a.star, a.seed);

    case "DIGIVOLUTION_DONE":
      return s.digivolutions[0]?.id === a.id
        ? { ...s, digivolutions: s.digivolutions.slice(1) }
        : s;

    case "BUY": {
      if (s.phase !== "planning" && s.phase !== "combat") return s;
      const id = s.shop[a.index];
      if (id == null) return s;
      const c = cost(id);
      if (s.gold < c) return s;
      const slot = s.bench.findIndex((b) => b === null);
      const sameCount = allUnits(s).filter((u) => u.defId === id && u.star === 1).length;
      if (slot === -1 && sameCount < 2) {
        // Full bench, one owned copy, and a second copy in the shop: buy both to complete the merge.
        const other = sameCount === 1 ? s.shop.findIndex((x, i) => i !== a.index && x === id) : -1;
        if (other === -1 || s.gold < c * 2) return { ...s, log: "Bench is full" };
        const pair: UnitInst[] = [
          { uid: `p${s.nextUid}`, defId: id, star: 1 },
          { uid: `p${s.nextUid + 1}`, defId: id, star: 1 },
        ];
        const merged = mergeUnits({
          ...s, gold: s.gold - c * 2, nextUid: s.nextUid + 2, log: null,
          shop: s.shop.map((x, i) => (i === a.index || i === other ? null : x)),
          bench: [...s.bench, ...pair],
        });
        return { ...merged, bench: compactBench(merged.bench) };
      }
      const unit: UnitInst = { uid: `p${s.nextUid}`, defId: id, star: 1 };
      let next: GameState = {
        ...s, gold: s.gold - c, nextUid: s.nextUid + 1,
        shop: s.shop.map((x, i) => (i === a.index ? null : x)), log: null,
      };
      if (slot === -1) {
        // completes a merge: temporarily place on bench overflow
        next = mergeUnits({ ...next, bench: [...next.bench, unit] });
        next = { ...next, bench: compactBench(next.bench) };
      } else {
        next = mergeUnits(putAt(next, { zone: "bench", i: slot }, unit));
      }
      // Dropped from the shop onto a specific empty spot: move it there if it still exists unmerged.
      if (a.to && !getAt(next, a.to)) {
        const at = next.bench.findIndex((b) => b?.uid === unit.uid);
        if (at !== -1) {
          const moved = reducer(next, { type: "MOVE", from: { zone: "bench", i: at }, to: a.to });
          next = moved.log && moved.log !== next.log ? { ...next, log: moved.log } : moved;
        }
      }
      return next;
    }

    case "REROLL": {
      if (s.gold < REROLL_COST) return s;
      const rng = makeRng(s.seed);
      let pool = { ...s.pool };
      for (const id of s.shop) if (id != null) pool[id]++;
      const shop = rollShop(s.level, pool, rng);
      return { ...s, gold: s.gold - REROLL_COST, pool, shop, seed: rng.seed(), locked: false };
    }

    case "BUY_XP": {
      if (s.gold < XP_COST || s.level >= 9) return s;
      const lx = addXp(s.level, s.xp, XP_PER_BUY);
      return { ...s, gold: s.gold - XP_COST, ...lx };
    }

    case "TOGGLE_LOCK":
      return { ...s, locked: !s.locked };

    case "MOVE": {
      if (s.phase !== "planning" && a.to.zone === "board") return s;
      if (s.phase !== "planning" && a.from.zone === "board") return s;
      const unit = getAt(s, a.from);
      if (!unit) return s;
      if (a.to.zone === "board" && (a.to.row < 0 || a.to.row >= BOARD_ROWS)) return s;
      const target = getAt(s, a.to);
      if (a.from.zone === a.to.zone && JSON.stringify(a.from) === JSON.stringify(a.to)) return s;
      // team size limit
      if (a.from.zone === "bench" && a.to.zone === "board" && !target && s.board.length >= s.level) {
        return { ...s, log: `Team limit is ${s.level} — level up to add more` };
      }
      let next = removeAt(s, a.from);
      if (target) next = removeAt(next, a.to);
      next = putAt(next, a.to, unit);
      if (target) next = putAt(next, a.from, target);
      return { ...next, log: null };
    }

    case "SELL": {
      if (s.phase !== "planning" && a.from.zone === "board") return s;
      const unit = getAt(s, a.from);
      if (!unit) return s;
      const next = removeAt(s, a.from);
      return {
        ...next,
        gold: s.gold + sellValue(cost(unit.defId), unit.star),
        pool: returnToPool(s.pool, unit),
      };
    }

    case "FIGHT": {
      if (s.phase !== "planning") return s;
      const rng = makeRng(s.seed);
      if (s.mode === "mission" && s.missionId) {
        const combat = simulate(s.board, missionBoard(s.missionId, s.missionStage, s.missionStar), rng.seed());
        return { ...s, phase: "combat", opponent: null, combat, seed: rng.seed() };
      }
      const alive = s.bots.map((b, i) => ({ b, i })).filter((x) => x.b.hp > 0);
      const pick = alive[rng.int(alive.length)];
      const combat = simulate(s.board, pick.b.board, rng.seed());
      return { ...s, phase: "combat", opponent: pick.i, combat, seed: rng.seed() };
    }

    case "COMBAT_DONE": {
      if (s.phase !== "combat" || !s.combat) return s;
      if (s.mode === "mission") return finishMission(s);
      if (s.opponent == null) return s;
      const rng = makeRng(s.seed);
      const won = s.combat.winner === 0;
      const stageDmg = 1 + Math.floor(s.round / 3);
      const dmg = stageDmg + s.combat.survivors.reduce((t, u) => t + u.star, 0);
      const hp = won ? s.hp : s.hp - (s.combat.winner === null ? stageDmg : dmg);
      const bots = s.bots.map((b) => ({ ...b, board: b.board.map((u) => ({ ...u })), bench: b.bench.map((u) => (u ? { ...u } : null)) }));
      const opponent = bots[s.opponent];
      if (won) opponent.hp -= Math.max(2, stageDmg + s.board.length);
      opponent.streak = nextStreak(opponent.streak, !won && s.combat.winner !== null);
      const others = bots.map((b, i) => ({ b, i })).filter((x) => x.b.hp > 0 && x.i !== s.opponent);
      for (let k = 0; k + 1 < others.length; k += 2) {
        const left = others[k].b;
        const right = others[k + 1].b;
        const fight = simulate(left.board, right.board, rng.int(0x7fffffff));
        const hit = stageDmg + fight.survivors.reduce((total, unit) => total + unit.star, 0);
        if (fight.winner === 0) right.hp -= hit;
        else if (fight.winner === 1) left.hp -= hit;
        else { left.hp -= stageDmg; right.hp -= stageDmg; }
        left.streak = nextStreak(left.streak, fight.winner === 0);
        right.streak = nextStreak(right.streak, fight.winner === 1);
      }
      let pool: Pool = { ...s.pool };
      if (!s.locked) for (const id of s.shop) if (id != null) pool[id] = (pool[id] ?? 0) + 1;
      const upcoming = s.round + 1;
      for (let i = 0; i < bots.length; i++) {
        if (bots[i].hp > 0) continue;
        pool = releaseUnits(pool, bots[i]);
        bots[i] = clearRoster(bots[i]);
      }
      for (let i = 0; i < bots.length; i++) {
        if (bots[i].hp <= 0) continue;
        const paid = incomeAndXp(bots[i]);
        bots[i] = shopBot(paid, pool, rng, upcoming);
      }
      const streak = nextStreak(s.streak, won);
      const income = roundIncome(s.gold, streak);
      const lx = addXp(s.level, s.xp, XP_PER_ROUND);
      const shop = s.locked ? s.shop : rollShop(lx.level, pool, rng);
      const aliveBots = bots.filter((b) => b.hp > 0).length;
      const over = hp <= 0 || aliveBots === 0;
      const name = s.bots[s.opponent].name;
      return {
        ...s,
        phase: over ? "over" : "planning",
        round: upcoming,
        hp: Math.max(0, hp),
        bots,
        streak,
        gold: s.gold + income,
        ...lx,
        pool,
        shop,
        seed: rng.seed(),
        combat: null,
        opponent: null,
        log: won
          ? `You beat ${name}! +${income} gold`
          : `${name} won — you lost ${s.hp - Math.max(0, hp)} HP. +${income} gold`,
      };
    }
  }
}

function finishMission(s: GameState): GameState {
  if (!s.combat || !s.missionId) return s;
  const mission = MISSION_BY_ID[s.missionId];
  const stage = mission.stages[s.missionStage];
  const rng = makeRng(s.seed);
  const won = s.combat.winner === 0;
  const stageDmg = 2 + Math.floor(s.missionStage / 2);
  const survivorDmg = s.combat.survivors.reduce((total, unit) => total + unit.star, 0);
  const raw = s.combat.winner === null ? stageDmg : stageDmg + survivorDmg;
  const loss = s.missionStar === 1 ? raw : s.missionStar === 2 ? Math.ceil(raw * 1.35) : Math.ceil(raw * 1.65);
  const hp = won ? s.hp : s.hp - loss;
  let pool: Pool = { ...s.pool };
  if (!s.locked) for (const id of s.shop) if (id != null) pool[id] = (pool[id] ?? 0) + 1;
  const streak = nextStreak(s.streak, won);
  const income = roundIncome(s.gold, streak);
  const lx = addXp(s.level, s.xp, XP_PER_ROUND);
  const shop = s.locked ? s.shop : rollShop(lx.level, pool, rng);
  const cleared = won && s.missionStage + 1 >= mission.stages.length;
  const title = stage?.title ?? mission.boss;
  return {
    ...s,
    phase: !won && hp <= 0 ? "over" : cleared ? "over" : "planning",
    missionStage: won && !cleared ? s.missionStage + 1 : s.missionStage,
    missionCleared: cleared,
    hp: Math.max(0, hp),
    streak,
    gold: s.gold + income,
    ...lx,
    pool,
    shop,
    seed: rng.seed(),
    combat: null,
    opponent: null,
    log: cleared
      ? `${mission.boss} is defeated.`
      : won
        ? `${title} cleared. +${income} gold`
        : hp <= 0
          ? `${title} was too much.`
          : `${title} held. -${s.hp - Math.max(0, hp)} HP.`,
  };
}

function compactBench(bench: (UnitInst | null)[]) {
  const units = bench.filter(Boolean);
  const out: (UnitInst | null)[] = Array(BENCH_SIZE).fill(null);
  units.slice(0, BENCH_SIZE).forEach((u, i) => (out[i] = u));
  return out;
}

export function placement(s: GameState) {
  return 1 + s.bots.filter((b) => b.hp > 0).length;
}

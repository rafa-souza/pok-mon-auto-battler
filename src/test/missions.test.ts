import { describe, expect, it } from "vitest";
import { simulate } from "@/game/combat";
import { baseStats, formName, DEF_BY_ID } from "@/game/data";
import { missionBoard, MISSIONS, starUnlocked } from "@/game/missions";
import { activeTiers, cost } from "@/game/rules";
import { newGame, reducer, startMission } from "@/game/state";

/** Level for a player who also spends gold on XP, so the bench reaches 7 or 8 by the finale. */
function playedLevel(stage: number) {
  const need: Record<number, number> = { 1: 2, 2: 2, 3: 6, 4: 10, 5: 20, 6: 36, 7: 56, 8: 80 };
  let level = 1;
  let xp = 0;
  for (let i = 0; i < stage; i++) {
    xp += 6;
    while (level < 9 && xp >= need[level]) {
      xp -= need[level];
      level++;
    }
  }
  return level;
}

/** Shop-legal team: cost 2 once the shop sells it, cost 3 later, and a nature core. No 4-cost or 5-cost luck. */
function modestTeam(stage: number) {
  const level = playedLevel(stage);
  const star = (twoAt: number, threeAt = 99): 1 | 2 | 3 =>
    stage >= threeAt ? 3 : stage >= twoAt ? 2 : 1;
  const plan = [
    { defId: 3, star: star(4, 16), from: 0 },
    { defId: 9, star: star(5, 18), from: 0 },
    { defId: 15, star: star(12), from: 3 },
    { defId: 25, star: star(12), from: 5 },
    { defId: 30, star: star(16), from: 10 },
    { defId: 19, star: star(14), from: 10 },
    { defId: 2, star: star(10), from: 0 },
    { defId: 6, star: star(12), from: 0 },
    { defId: 5, star: 1 as const, from: 0 },
  ].filter((unit) => unit.from <= stage);
  const chosen = plan.slice(0, level);
  const rows: (typeof chosen)[] = [[], [], [], []];
  for (const unit of chosen) {
    const def = DEF_BY_ID.get(unit.defId);
    if (!def) throw new Error(`Missing Digimon ${unit.defId}`);
    const range = baseStats(def, unit.star).range;
    rows[range >= 3 ? 3 : range === 2 ? 2 : 0].push(unit);
  }
  const placed: { uid: string; defId: number; star: 1 | 2 | 3; row: number; col: number }[] = [];
  rows.forEach((group, row) => {
    group.forEach((unit, index) => {
      const col = group.length === 1 ? 3 : Math.round((index * 6) / (group.length - 1));
      placed.push({
        uid: `hero-${placed.length}`,
        defId: unit.defId,
        star: unit.star as 1 | 2 | 3,
        row,
        col,
      });
    });
  });
  return placed;
}

describe("story missions", () => {
  it("offers three anime campaigns of about thirty stages", () => {
    expect(MISSIONS.map((mission) => mission.id)).toEqual(["devimon", "etemon", "myotismon"]);
    for (const mission of MISSIONS) {
      expect(mission.stages.length).toBeGreaterThanOrEqual(24);
      expect(mission.stages.length).toBeLessThanOrEqual(30);
      const lastIndex = mission.stages.length - 1;
      const returns = mission.id === "devimon" ? null : lastIndex - 1;
      const bossStage = returns ?? lastIndex;
      const shown = missionBoard(mission.id, bossStage, 1);
      const boss = shown.find(
        (unit) => unit.defId === mission.bossPiece.defId && unit.star === mission.bossPiece.star,
      );
      expect(boss, mission.boss).toBeTruthy();
      const def = DEF_BY_ID.get(mission.bossPiece.defId);
      expect(def && formName(def, mission.bossPiece.star)).toBe(
        mission.id === "myotismon" ? "Vamdemon" : mission.boss,
      );
      if (returns != null) {
        const returned = missionBoard(mission.id, lastIndex, 1).find(
          (unit) => unit.defId === mission.bossPiece.defId && unit.star === 3,
        );
        expect(returned && def && formName(def, 3)).toBe(
          mission.id === "etemon" ? "MetalEtemon" : "VenomMyotismon",
        );
      }
    }
  });

  it("keeps every enemy on a free hex, and raises later stars without replacing the boss", () => {
    for (const mission of MISSIONS) {
      for (const star of [1, 2, 3] as const) {
        mission.stages.forEach((_, index) => {
          const board = missionBoard(mission.id, index, star);
          const hexes = new Set(board.map((unit) => `${unit.row},${unit.col}`));
          expect(hexes.size, `${mission.id} ${star} ${index}`).toBe(board.length);
          expect(
            board.every((unit) => unit.row >= 0 && unit.row < 4 && unit.col >= 0 && unit.col < 7),
          ).toBe(true);
        });
      }
      const easy = missionBoard(mission.id, 0, 1);
      const hard = missionBoard(mission.id, 0, 3);
      expect(hard).toEqual(easy);
      const finale = mission.stages.length - 1;
      const starred = missionBoard(mission.id, finale, 3);
      expect(starred.length).toBeGreaterThan(missionBoard(mission.id, finale, 1).length);
      const bossStar = mission.id === "devimon" ? mission.bossPiece.star : 3;
      expect(
        starred.some((unit) => unit.defId === mission.bossPiece.defId && unit.star === bossStar),
      ).toBe(true);
    }
  });

  it("opens every mission against one 1-cost Digimon", () => {
    for (const mission of MISSIONS) {
      const board = missionBoard(mission.id, 0, 1);
      expect(board, mission.id).toHaveLength(1);
      expect(cost(board[0].defId), mission.id).toBe(1);
      expect(board[0].star).toBe(1);
    }
  });

  it("fills later boards and keeps evolved forms in the squads", () => {
    for (const mission of MISSIONS) {
      expect(missionBoard(mission.id, 9, 1).length, mission.id).toBeGreaterThanOrEqual(6);
      expect(missionBoard(mission.id, 17, 1).length, mission.id).toBeGreaterThanOrEqual(7);
      const finale = missionBoard(mission.id, mission.stages.length - 1, 1);
      expect(finale.length, mission.id).toBeGreaterThanOrEqual(8);
      const evolved = mission.stages.filter((stage) => stage.units.some((unit) => unit.star >= 2));
      const ultimates = mission.stages.filter((stage) =>
        stage.units.some((unit) => unit.star === 3),
      );
      expect(evolved.length, mission.id).toBeGreaterThanOrEqual(12);
      expect(ultimates.length, mission.id).toBeGreaterThanOrEqual(2);
    }
    const andromon = MISSIONS[0].stages.find((stage) => stage.title === "Andromon");
    expect(andromon?.units.filter((unit) => unit.defId === 30 && unit.star === 3)).toHaveLength(1);
    expect(
      andromon?.units.filter((unit) => unit.defId === 30 && unit.star === 2).length,
    ).toBeGreaterThanOrEqual(2);
    expect(
      andromon?.units.filter((unit) => unit.defId === 30 && unit.star === 1).length,
    ).toBeGreaterThanOrEqual(4);
    const hard = missionBoard("devimon", 26, 3);
    const easy = missionBoard("devimon", 26, 1);
    expect(hard.filter((unit) => unit.star >= 2).length).toBeGreaterThan(
      easy.filter((unit) => unit.star >= 2).length,
    );
  });

  it("lets a modest team win the 1-star stories", () => {
    const seeds = 12;
    const walls: string[] = [];
    for (const mission of MISSIONS) {
      mission.stages.forEach((stage, index) => {
        const enemy = missionBoard(mission.id, index, 1);
        const home = modestTeam(index);
        let wins = 0;
        for (let seed = 0; seed < seeds; seed++)
          if (simulate(home, enemy, seed).winner === 0) wins++;
        if (wins < 4) walls.push(`${mission.id} ${index + 1} ${stage.title} ${wins}/${seeds}`);
      });
    }
    expect(walls).toEqual([]);
  });

  it("unlocks the next star only after the previous clear", () => {
    expect(starUnlocked(0, 1)).toBe(true);
    expect(starUnlocked(0, 2)).toBe(false);
    expect(starUnlocked(1, 2)).toBe(true);
    expect(starUnlocked(1, 3)).toBe(false);
    expect(starUnlocked(2, 3)).toBe(true);
  });

  it("repeats a lost stage and advances a won one", () => {
    let state = startMission("devimon", 1, 3);
    state = reducer(state, { type: "FIGHT" });
    const lost = reducer(state, { type: "COMBAT_DONE" });
    expect(lost.missionStage).toBe(0);
    expect(lost.hp).toBeLessThan(state.hp);
    expect(lost.phase === "planning" || lost.phase === "over").toBe(true);

    let winning = startMission("devimon", 1, 5);
    winning = {
      ...winning,
      level: 3,
      board: [{ uid: "hero", defId: 65, star: 3, row: 0, col: 3 }],
    };
    winning = reducer(winning, { type: "FIGHT" });
    expect(winning.combat?.winner).toBe(0);
    const cleared = reducer(winning, { type: "COMBAT_DONE" });
    expect(cleared.missionStage).toBe(1);
    expect(cleared.phase).toBe("planning");
  });
});

describe("rival drafting", () => {
  it("fields a real trait once the lobby has had time to buy", () => {
    for (const seed of [1, 7, 42]) {
      let state = newGame(seed);
      for (let round = 0; round < 10; round++) {
        state = reducer(state, { type: "FIGHT" });
        state = reducer(state, { type: "COMBAT_DONE" });
      }
      const active = state.bots.filter(
        (bot) =>
          bot.hp > 0 &&
          Object.values(activeTiers(bot.board.map((unit) => unit.defId))).some((tier) => tier >= 0),
      );
      expect(active.length, `seed ${seed}`).toBeGreaterThan(0);
    }
  });
});

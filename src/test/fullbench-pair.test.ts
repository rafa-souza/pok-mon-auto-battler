import { describe, it, expect } from "vitest";
import { newGame, reducer, type GameState } from "@/game/state";
import { cost } from "@/game/rules";

function full(gold: number, ownedOnBoard: boolean): GameState {
  const s = newGame(7);
  const bench = s.bench.map((_, i) => ({ uid: `b${i}`, defId: 30 + i, star: 1 as const }));
  const board = ownedOnBoard ? [{ uid: "own", defId: 10, star: 1 as const, row: 0, col: 0 }] : [];
  if (!ownedOnBoard) bench[0] = { uid: "own", defId: 10, star: 1 };
  return { ...s, phase: "planning", level: 3, gold, bench, board, shop: [10, 11, 10, 13, 14] };
}

describe("full bench with one owned copy and two in the shop", () => {
  for (const onBoard of [false, true]) {
    it(`buys both and digivolves (owned on ${onBoard ? "board" : "bench"})`, () => {
      const c = cost(10);
      const next = reducer(full(c * 2, onBoard), { type: "BUY", index: 0 });
      expect(next.gold).toBe(0);
      expect(next.shop[0]).toBeNull();
      expect(next.shop[2]).toBeNull();
      const all = [...next.bench.filter(Boolean), ...next.board];
      expect(all.filter((u) => u?.defId === 10)).toEqual([expect.objectContaining({ star: 2 })]);
    });
  }
  it("refuses when only one copy is affordable", () => {
    const next = reducer(full(cost(10) * 2 - 1, false), { type: "BUY", index: 0 });
    expect(next.log).toBe("Bench is full");
    expect(next.shop[0]).toBe(10);
  });
});

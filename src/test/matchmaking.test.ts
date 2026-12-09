import { describe, expect, it } from "vitest";
import { newOnlineGame } from "@/game/state";
import {
  lobbySecondsRemaining,
  MATCH_SIZE,
  QUEUE_TIMEOUT_SECONDS,
  queueSecondsRemaining,
  readyMatch,
  type MatchmakingState,
} from "@/game/matchmaking";

const players = Array.from({ length: MATCH_SIZE }, (_, slot) => ({
  slot, displayName: `Tamer ${slot + 1}`, avatarId: slot + 1, isBot: false, hp: 100, level: 1,
}));

function state(overrides: Partial<MatchmakingState> = {}): MatchmakingState {
  return { status: "playing", matchId: crypto.randomUUID(), seed: 42, slot: 0, players, queueSize: 8, ...overrides };
}

describe("normal matchmaking rules", () => {
  it("fills empty seats with bots after exactly 20 seconds", () => {
    expect(QUEUE_TIMEOUT_SECONDS).toBe(20);
    const now = Date.parse("2026-12-08T10:00:00.000Z");
    expect(queueSecondsRemaining("2026-12-08T10:00:20.000Z", now)).toBe(20);
    expect(queueSecondsRemaining("2026-12-08T10:00:20.000Z", now + 19_100)).toBe(1);
    expect(queueSecondsRemaining("2026-12-08T10:00:20.000Z", now + 20_000)).toBe(0);
  });

  it("launches only a complete eight-player match", () => {
    expect(MATCH_SIZE).toBe(8);
    expect(readyMatch(state())).toMatchObject({ seed: 42, slot: 0 });
    expect(readyMatch(state({ players: players.slice(0, 7) }))).toBeNull();
    expect(readyMatch(state({ status: "countdown" }))).toBeNull();
  });

  it("uses the same five-second countdown for the whole lobby", () => {
    const now = Date.parse("2026-12-08T10:00:00.000Z");
    expect(lobbySecondsRemaining("2026-12-08T10:00:05.000Z", now)).toBe(5);
    expect(lobbySecondsRemaining("2026-12-08T10:00:05.000Z", now + 2_100)).toBe(3);
    expect(lobbySecondsRemaining("2026-12-08T10:00:05.000Z", now + 5_000)).toBe(0);
  });

  it("starts seven opponents from the same match seed and preserves the player's slot", () => {
    const matchId = crypto.randomUUID();
    const first = newOnlineGame(42, matchId, players, 0);
    const replay = newOnlineGame(42, matchId, players, 0);
    expect(first.mode).toBe("online");
    expect(first.onlineMatchId).toBe(matchId);
    expect(first.bots).toHaveLength(7);
    expect(first.bots.map((bot) => bot.name)).toEqual(players.slice(1).map((player) => player.displayName));
    expect(first.shop).toEqual(replay.shop);
    expect(first.bots.map((bot) => bot.board)).toEqual(replay.bots.map((bot) => bot.board));
  });
});

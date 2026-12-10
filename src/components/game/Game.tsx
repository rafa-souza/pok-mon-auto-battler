import { useCallback, useEffect, useReducer, useState } from "react";
import { Heart, Lock, Swords } from "lucide-react";
import { useAuth } from "@/components/auth/auth-context";
import { syncClears } from "@/game/mission-sync";
import { Button } from "@/components/ui/button";
import { AccountButton } from "@/components/auth/AccountButton";
import { COMBAT_FRAME_MS } from "@/game/combat";
import {
  MISSIONS,
  readClears,
  recordClear,
  stageLabel,
  starUnlocked,
  type MissionId,
  type MissionStar,
} from "@/game/missions";
import { initialState, placement, reducer } from "@/game/state";
import { Board } from "./Board";
import { ImpactHold } from "./impact-hold";
import { Bench, MissionTrack, Opponents, Shop, Synergies } from "./Panels";
import { Sprite, Stars } from "./bits";
import { Digivolution } from "./Digivolution";
import type { PokeType } from "@/game/data";
import { Matchmaking } from "./Matchmaking";
import type { readyMatch } from "@/game/matchmaking";
import { leaveMatchmaking } from "@/game/matchmaking.functions";
import { useServerFn } from "@tanstack/react-start";

export function Game() {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);
  // Frame is tied to the combat it belongs to, so a new fight never renders a stale frame from the last one.
  const [frameState, setFrameState] = useState<{ owner: unknown; f: number }>({ owner: null, f: 0 });
  const [highlightField, setHighlightField] = useState<PokeType | null>(null);
  const [highlightLine, setHighlightLine] = useState<number | null>(null);
  const [matchmakingOpen, setMatchmakingOpen] = useState(false);
  const [clears, setClears] = useState(readClears);
  const { user, loading: authLoading } = useAuth();
  const leaveOnlineMatch = useServerFn(leaveMatchmaking);
  const userId = user?.id;
  const combat = state.combat;
  const frame = frameState.owner === combat ? frameState.f : 0;
  const done = combat ? frame >= combat.frames.length - 1 : false;
  const evolution = state.digivolutions[0];
  const completeEvolution = useCallback(
    (id: string) => dispatch({ type: "DIGIVOLUTION_DONE", id }),
    [],
  );
  const startOnlineMatch = useCallback((match: NonNullable<ReturnType<typeof readyMatch>>) => {
    dispatch({
      type: "START_ONLINE",
      seed: match.seed,
      matchId: match.matchId,
      players: match.players,
      playerSlot: match.slot,
    });
    setMatchmakingOpen(false);
  }, []);
  const exitToMenu = useCallback(async () => {
    if (state.mode === "online") {
      try { await leaveOnlineMatch(); } catch { /* The local menu remains available offline. */ }
    }
    dispatch({ type: "MAIN_MENU" });
  }, [state.mode, leaveOnlineMatch]);

  useEffect(() => {
    if (!combat) return;
    setFrameState({ owner: combat, f: 0 });
    const id = setInterval(
      () => setFrameState((p) => ({ owner: combat, f: Math.min((p.owner === combat ? p.f : 0) + 1, combat.frames.length - 1) })),
      COMBAT_FRAME_MS,
    );
    return () => clearInterval(id);
  }, [combat]);

  useEffect(() => {
    if (state.phase !== "over" || !state.missionCleared || !state.missionId) return;
    const next = recordClear(state.missionId, state.missionStar);
    setClears(next);
    if (userId) void syncClears(userId, next).then(setClears);
  }, [state.phase, state.missionCleared, state.missionId, state.missionStar, userId]);

  useEffect(() => {
    if (userId) void syncClears(userId, readClears()).then(setClears);
  }, [userId]);

  if (state.phase === "title") {
    return (
      <main className="flex min-h-dvh flex-col items-center px-6 pb-4 pt-6">
        <div className="self-end"><AccountButton /></div>
        <div className="flex flex-1 flex-col items-center justify-center text-center">
          <div className="mb-6 flex justify-center gap-2">
            {[
              { id: 2, star: 3 },
              { id: 3, star: 3 },
              { id: 1, star: 3 },
              { id: 15, star: 2 },
              { id: 27, star: 2 },
            ].map(({ id, star }) => (
              <Sprite key={id} id={id} star={star} size={80} />
            ))}
          </div>
          <p className="digi-code mb-2 text-xs">01000100 · DIGITAL WORLD · 01010100</p>
          <h1 className="digi-title font-display text-5xl md:text-7xl">Digi Tactics</h1>
          <p className="mx-auto mt-4 max-w-md text-muted-foreground">
            Build a team, stack field bonuses, merge three of a kind, and outlast the Digital World.
          </p>
          <div className="mt-8 flex flex-col items-center gap-3">
            <Button
              size="lg"
              className="font-display"
              onClick={() => user
                ? setMatchmakingOpen(true)
                : dispatch({ type: "NEW_GAME", seed: Date.now() >>> 0 })}
            >
              Normal game
            </Button>
            <p className="-mt-1 text-xs text-muted-foreground">
              {user ? "Online · 8 tamers · bots after 20s" : "Offline practice against bots"}
            </p>
            <Button
              size="lg"
              variant="secondary"
              className="font-display"
              onClick={() => dispatch({ type: "OPEN_MISSIONS" })}
            >
              Missions
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="font-display"
              disabled={authLoading || !user}
              title={user ? "Ranked matches are coming soon" : "Sign in to play ranked"}
            >
              {!user && <Lock className="h-4 w-4" />}
              Ranked game
            </Button>
            {!authLoading && !user && (
              <p className="text-xs text-muted-foreground">Sign in to play ranked</p>
            )}
          </div>
        </div>
        <p className="max-w-xl text-center text-[11px] leading-relaxed text-muted-foreground/70">
          Digi Tactics is a free fan-made game, shared for fun and not for profit. Digimon and its
          characters are the property of Toei Animation, Bandai, and their partners. This project is
          not affiliated with or endorsed by them.
        </p>
        {user && (
          <Matchmaking
            userId={user.id}
            open={matchmakingOpen}
            onClose={() => setMatchmakingOpen(false)}
            onStart={startOnlineMatch}
          />
        )}
      </main>
    );
  }

  if (state.phase === "missions") {
    return (
      <main className="grid h-dvh place-items-center overflow-hidden p-6">
        <div className="w-full max-w-4xl">
          <div className="mb-6 text-center">
            <p className="digi-code mb-2 text-xs">FILE ISLAND · SERVER · ODAIBA</p>
            <h1 className="digi-title font-display text-4xl md:text-5xl">Missions</h1>
            <p className="mx-auto mt-3 max-w-xl text-sm text-muted-foreground">
              Fixed battles from the anime. Clear a star to unlock the next. You keep your team
              between stages.
            </p>
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            {MISSIONS.map((mission) => (
              <MissionCard
                key={mission.id}
                id={mission.id}
                title={mission.title}
                boss={mission.boss}
                text={mission.text}
                defId={mission.bossPiece.defId}
                star={mission.bossPiece.star}
                stages={mission.stages.length}
                cleared={clears[mission.id]}
                onStart={(star) =>
                  dispatch({ type: "START_MISSION", id: mission.id, star, seed: Date.now() >>> 0 })
                }
              />
            ))}
          </div>
          <div className="mt-6 text-center">
            <Button variant="ghost" onClick={() => dispatch({ type: "MAIN_MENU" })}>
              Back
            </Button>
          </div>
        </div>
      </main>
    );
  }

  if (state.phase === "over") {
    if (state.mode === "mission" && state.missionId) {
      const mission = MISSIONS.find((item) => item.id === state.missionId);
      const stage = stageLabel(state.missionId, state.missionStage);
      return (
        <main className="grid min-h-screen place-items-center p-6 text-center">
          <div className="panel p-10">
            <h1 className="font-display text-5xl text-accent">
              {state.missionCleared ? "Mission clear" : "Mission failed"}
            </h1>
            <p className="mt-3 text-muted-foreground">
              {state.missionCleared
                ? `${mission?.boss ?? "The boss"} falls on ${state.missionStar} star.`
                : `${stage.title} was as far as the team got.`}
            </p>
            <div className="mt-6 flex flex-col items-center gap-3">
              <Button
                size="lg"
                className="font-display"
                onClick={() =>
                  dispatch({
                    type: "START_MISSION",
                    id: state.missionId!,
                    star: state.missionStar,
                    seed: Date.now() >>> 0,
                  })
                }
              >
                Try again
              </Button>
              <Button variant="secondary" onClick={() => dispatch({ type: "OPEN_MISSIONS" })}>
                Missions
              </Button>
            </div>
          </div>
        </main>
      );
    }
    const place = state.hp > 0 ? 1 : placement(state);
    return (
      <main className="grid min-h-screen place-items-center p-6 text-center">
        <div className="panel p-10">
          <h1 className="font-display text-5xl text-accent">
            {place === 1 ? "Digi Champion!" : `#${place} place`}
          </h1>
          <p className="mt-3 text-muted-foreground">You lasted {state.round - 1} rounds.</p>
          <div className="mt-6 flex flex-col items-center gap-3">
            <Button
              size="lg"
              className="font-display"
              onClick={() => state.mode === "online"
                ? void exitToMenu()
                : dispatch({ type: "NEW_GAME", seed: Date.now() >>> 0 })}
            >
              {state.mode === "online" ? "Find another match" : "Play again"}
            </Button>
            <Button variant="secondary" onClick={() => dispatch({ type: "MAIN_MENU" })}>
              Main menu
            </Button>
          </div>
        </div>
      </main>
    );
  }

  const oppName = state.opponent != null ? state.bots[state.opponent].name : null;
  const won = combat?.winner === 0;

  return (
    <main className="mx-auto flex h-dvh max-h-dvh w-full max-w-[1400px] flex-col gap-2 overflow-hidden p-2">
      <header className="panel grid shrink-0 grid-cols-[1fr_auto_1fr] items-center px-4 py-1.5">
        <span className="flex items-baseline gap-3">
          <button
            type="button"
            className="digi-title font-display text-lg"
            onClick={() => void exitToMenu()}
          >
            Digi Tactics
          </button>
          <span className="digi-code hidden text-[10px] md:inline">
            {state.mode === "online" ? "ONLINE PREVIEW" : "DIGITAL WORLD"}
          </span>
        </span>
        <span className="text-center font-display">
          {state.mode === "mission" && state.missionId
            ? `Stage ${state.missionStage + 1}/${MISSIONS.find((mission) => mission.id === state.missionId)?.stages.length ?? 0}`
            : `Round ${state.round}`}
        </span>
        <span className="flex items-center justify-end gap-1 font-semibold">
          <Heart className="h-4 w-4 text-primary" /> {state.hp}
        </span>
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-[11rem_minmax(0,1fr)_10.5rem] gap-2">
        <Synergies state={state} onHighlight={setHighlightField} />
        <div className="relative flex min-h-0 min-w-0 flex-col">
          <div className="shrink-0 text-center text-xs text-muted-foreground">
            {state.mode === "mission" && state.missionId ? (
              <>
                vs{" "}
                <span className="font-semibold text-foreground">
                  {stageLabel(state.missionId, state.missionStage).title}
                </span>
              </>
            ) : oppName ? (
              <>
                vs <span className="font-semibold text-foreground">{oppName}</span>
              </>
            ) : (
              "Drag Digimon onto the green tiles"
            )}
            <span className="ml-3">
              Team {state.board.length}/{state.level}
            </span>
          </div>
          <ImpactHold combat={combat} frame={frame}>
            <Board
              state={state}
              dispatch={dispatch}
              combat={combat}
              frame={frame}
              highlightField={highlightField}
              highlightLine={highlightLine}
              onHighlightLine={setHighlightLine}
            />
          </ImpactHold>
          {state.phase === "planning" && (
            <div className="flex shrink-0 flex-col items-center gap-1">
              {state.log && <p className="max-w-full truncate text-xs text-gold">{state.log}</p>}
              <Button
                className="font-display"
                disabled={state.board.length === 0}
                onClick={() => dispatch({ type: "FIGHT" })}
              >
                <Swords /> Fight!
              </Button>
            </div>
          )}
          {combat && done && (
            <div className="absolute inset-0 grid place-items-center">
              <div className="panel p-6 text-center">
                <h2 className="font-display text-3xl text-accent">
                  {combat.winner === null ? "Draw" : won ? "Victory!" : "Defeat"}
                </h2>
                <Button className="mt-4" onClick={() => dispatch({ type: "COMBAT_DONE" })}>
                  Continue
                </Button>
              </div>
            </div>
          )}
        </div>
        {state.mode === "mission" && state.missionId ? (
          <MissionTrack state={state} />
        ) : (
          <Opponents state={state} />
        )}
      </div>

      <Bench
        state={state}
        dispatch={dispatch}
        highlightField={highlightField}
        highlightLine={highlightLine}
        onHighlightLine={setHighlightLine}
      />
      <Shop
        state={state}
        dispatch={dispatch}
        highlightField={highlightField}
        highlightLine={highlightLine}
        onHighlightLine={setHighlightLine}
      />
      {evolution && (
        <Digivolution key={evolution.id} evolution={evolution} onComplete={completeEvolution} />
      )}
    </main>
  );
}

function MissionCard({
  id,
  title,
  boss,
  text,
  defId,
  star,
  stages,
  cleared,
  onStart,
}: {
  id: MissionId;
  title: string;
  boss: string;
  text: string;
  defId: number;
  star: number;
  stages: number;
  cleared: number;
  onStart: (star: MissionStar) => void;
}) {
  return (
    <article className="panel flex flex-col items-center p-4 text-center">
      <Sprite id={defId} star={star} size={72} />
      <h2 className="mt-2 font-display text-xl text-accent">{title}</h2>
      <p className="text-sm font-semibold">{boss}</p>
      <p className="mt-2 min-h-12 text-xs text-muted-foreground">{text}</p>
      <p className="mt-2 text-[10px] uppercase tracking-wide text-muted-foreground">
        {stages} stages
      </p>
      <div className="mt-3 flex gap-2">
        {([1, 2, 3] as MissionStar[]).map((rank) => {
          const open = starUnlocked(cleared, rank);
          return (
            <Button
              key={rank}
              size="sm"
              variant={open ? "default" : "secondary"}
              disabled={!open}
              title={open ? `Play ${title} on ${rank} star` : `Clear ${rank - 1} star first`}
              onClick={() => onStart(rank)}
              data-mission={id}
              data-star={rank}
            >
              <Stars n={rank} />
            </Button>
          );
        })}
      </div>
    </article>
  );
}

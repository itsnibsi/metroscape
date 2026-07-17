import React, {
  createContext,
  useCallback,
  useContext, useEffect, useReducer, useRef, useState,
} from "react";
import { toast } from "sonner";
import { SKILL_MAP } from "./data/skills";
import { simulateOffline, type OfflineReport } from "./engine";
import { playSound, setSfxMuted, setSfxVolume } from "./sfx";
import { gameReducer, initialState, loadGame, saveGame } from "./state";
import type { GameEvent, GameState } from "./types";
import { formatNumber } from "./xp";

interface GameCtx {
  state: GameState;
  dispatch: React.Dispatch<Parameters<typeof gameReducer>[1]>;
  offlineReport: OfflineReport | null;
  dismissOffline: () => void;
}

const Ctx = createContext<GameCtx | null>(null);

let lastBlockToast = 0;

function handleEvents(events: GameEvent[], muted: boolean) {
  for (const e of events) {
    switch (e.type) {
      case "levelup": {
        const skill = SKILL_MAP[e.skill];
        toast(
          <div className="flex flex-col gap-1">
            <div className="font-bold text-sm" style={{ color: skill.color }}>
              {skill.name} level {e.level}!
            </div>
            {e.unlocks.length > 0 && (
              <div className="text-xs text-zinc-400">
                Unlocked: {e.unlocks.join(", ")}
              </div>
            )}
          </div>,
          { duration: 4000 }
        );
        break;
      }
      case "contractComplete":
        toast.success(
          `Contract complete: ${e.name} — +${formatNumber(e.credits)} credits, +${formatNumber(e.xp)} XP`,
          { duration: 5000 }
        );
        break;
      case "death":
        toast.error(
          e.lost > 0
            ? `You got knocked out! The medics skimmed ${formatNumber(e.lost)} credits.`
            : "You got knocked out! You wake up in the alley clinic.",
          { duration: 5000 }
        );
        break;
      case "worldEvent":
        toast(
          <div className="flex flex-col gap-1">
            <div className="font-bold text-sm text-amber-300">⚡ {e.name}</div>
            <div className="text-xs text-zinc-400">{e.desc}</div>
          </div>,
          { duration: 6000 }
        );
        break;
      case "prestige":
        toast.success(`Prestiged! +${e.gained} legacy points banked for next run.`, { duration: 6000 });
        break;
      case "loginBonus":
        toast(
          <div className="flex flex-col gap-1">
            <div className="font-bold text-sm text-cyan-300">Day {e.streak} streak</div>
            <div className="text-xs text-zinc-400">+{e.credits} credits, +XP boost for 10 min</div>
          </div>,
          { duration: 5000 }
        );
        break;
      case "achievement":
        toast(
          <div className="flex flex-col gap-1">
            <div className="font-bold text-sm text-yellow-300">🏆 Achievement: {e.name}</div>
            <div className="text-xs text-zinc-400">Title unlocked: "{e.title}"</div>
          </div>,
          { duration: 6000 }
        );
        break;
      case "actionBlocked": {
        const now = Date.now();
        if (now - lastBlockToast > 4000) {
          lastBlockToast = now;
          toast.warning(e.reason, { duration: 3000 });
        }
        break;
      }
      case "sound":
        if (!muted) playSound(e.sound);
        break;
      default:
        break;
    }
  }
}

export function GameProvider({ children }: { children: React.ReactNode }) {
  const eventsRef = useRef<GameEvent[]>([]);
  const boundReducer = useRef(
    (s: GameState, a: Parameters<typeof gameReducer>[1]) =>
      gameReducer(s, a, eventsRef.current)
  ).current;
  const [state, dispatch] = useReducer(boundReducer, undefined, initialState);
  const [offlineReport, setOfflineReport] = useState<OfflineReport | null>(null);
  const stateRef = useRef(state);
  stateRef.current = state;

  // load save + offline progress (once)
  useEffect(() => {
    const saved = loadGame();
    if (saved) {
      const elapsed = (Date.now() - saved.lastSaved) / 1000;
      if (elapsed > 90) {
        const report = simulateOffline(saved, elapsed);
        if (report.completions > 0 || report.droneCompletions > 0 || report.credits > 0) {
          setOfflineReport(report);
        }
      }
      dispatch({ type: "LOAD", state: saved });
    }
    dispatch({ type: "CHECK_STREAK" });
  }, []);

  // tick loop
  useEffect(() => {
    let last = performance.now();
    const id = setInterval(() => {
      const now = performance.now();
      const dt = Math.min((now - last) / 1000, 5);
      last = now;
      dispatch({ type: "TICK", dt });
    }, 100);
    return () => clearInterval(id);
  }, []);

  // autosave
  useEffect(() => {
    const id = setInterval(() => saveGame(stateRef.current), 5000);
    const onUnload = () => saveGame(stateRef.current);
    const onVis = () => {
      if (document.visibilityState === "hidden") saveGame(stateRef.current);
    };
    window.addEventListener("beforeunload", onUnload);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      clearInterval(id);
      window.removeEventListener("beforeunload", onUnload);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  // drain events → toasts / sfx
  useEffect(() => {
    if (eventsRef.current.length === 0) return;
    const evts = eventsRef.current.splice(0, eventsRef.current.length);
    handleEvents(evts, state.muted);
  }, [state]);

  useEffect(() => setSfxMuted(state.muted), [state.muted]);
  useEffect(() => setSfxVolume(state.sfxVolume), [state.sfxVolume]);

  const dismissOffline = useCallback(() => setOfflineReport(null), []);

  return (
    <Ctx.Provider value={{ state, dispatch, offlineReport, dismissOffline }}>
      {children}
    </Ctx.Provider>
  );
}

export function useGame(): GameCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useGame outside provider");
  return ctx;
}

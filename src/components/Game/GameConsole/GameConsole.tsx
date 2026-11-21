import { useRef, useEffect } from "react";
import styles from "./GameConsole.module.css";
import { Game } from "../../../game/Game.ts";
import { WORLD_WIDTH, WORLD_HEIGHT } from "../../../game/constants.ts";
import { Panel } from "../../UI/Panel/Panel.tsx";
import { Screen } from "../../UI/Screen/Screen.tsx";
import { Needs } from "../Needs/Needs.tsx";
import { Terminal } from "../Terminal/Terminal.tsx";
import { ControlButtons } from "../ControlButtons/ControlButtons.tsx";
import { NEEDS } from "../../../game/constants.ts";
import { useUserStore } from "../../../store/UserStore.ts";
import { useHabitStore } from "../../../store/HabitStore.ts";
import { getValueOfNeed } from "../../../utils/utils.ts";
import sadIcon from "../../../assets/icons/Sad.png";
import okayIcon from "../../../assets/icons/Okay.png";
import fineIcon from "../../../assets/icons/Fine.png";
import happyIcon from "../../../assets/icons/Happy.png";
import superHappyIcon from "../../../assets/icons/SuperHappy.png";

// return average score based on needs
function getMoodScore(needValues: number[]): number {
  let total = 0;
  for (const value of needValues) {
    total += value;
  }
  const score = Math.round(total / needValues.length);

  return score;
}

function getMoodIcon(score: number): string {
  if (score < 20) return sadIcon;
  if (score < 40) return okayIcon;
  if (score < 60) return fineIcon;
  if (score < 80) return happyIcon;
  return superHappyIcon;
}

export function GameConsole() {
  const needValues = useUserStore((state) => state.needs);
  const habits = useHabitStore((state) => state.habits);
  const completetions = useHabitStore((state) => state.completions);
  const coins = useUserStore((state) => state.coins);

  const today = new Date();
  const mood = getMoodScore(NEEDS.map((need) => getValueOfNeed(need, needValues[need], habits, completetions)));

  const gameRef = useRef<Game | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Start one game when the canvas appears on the page.
  useEffect(() => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;

    ctx.imageSmoothingEnabled = false;

    const game = new Game(ctx);
    gameRef.current = game;

    game.gameloop();
    return () => {
      game.destroy();
      gameRef.current = null;
    };

  }, []);

  return (
    <Panel variant="solid" className={styles.panel}>
      <Screen className={styles.screen}>
        <div className={styles.game}>
          <div className={styles.dataOverlay}>
            <span>{today.toLocaleDateString()}</span>
            <span>{coins} coins</span>
            <span className={styles.mood}>Mood:{mood} <img src={getMoodIcon(mood)} alt="Mood" /></span>
          </div>

          <canvas
            ref={canvasRef}
            width={WORLD_WIDTH}
            height={WORLD_HEIGHT}
            className={styles.canvas}          
          />
        </div>
      </Screen>

      <div className={styles.needsStrip}>
        <Needs />
      </div>

      <div className={styles.terminalAndControls}>
        <Terminal />
        <ControlButtons gameRef={gameRef} />
      </div>
    </Panel>
  );
}

import styles from "./Game.module.css";
import { GameConsole } from "../../components/Game/GameConsole/GameConsole";

export default function Game() {
  return (
    <div className={styles.gameContainer}>
      <GameConsole />
    </div>
  );
}

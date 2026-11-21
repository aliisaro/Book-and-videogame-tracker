import type { RefObject } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCaretLeft, faCaretRight, faCaretUp, faCaretDown } from "@fortawesome/free-solid-svg-icons";
import styles from "./ControlButtons.module.css";
import { touchDirection } from "../../../game/Game.ts";
import type { Game } from "../../../game/Game.ts";
import { useInteractionStore } from "../../../store/InteractionStore.ts";

function stopMoving() {
  touchDirection.x = 0;
  touchDirection.y = 0;
}

function holdToMove(x: number, y: number) {
  return {
    onPointerDown: (event: React.PointerEvent<HTMLButtonElement>) => {
      // keep receiving this finger's events, even if it slides off the button
      event.currentTarget.setPointerCapture(event.pointerId);
      touchDirection.x = x;
      touchDirection.y = y;
    },
    onPointerUp: stopMoving,
    onPointerCancel: stopMoving,
    // a long press opens the context menu on touch screens, which would cancel the movement
    onContextMenu: (event: React.MouseEvent) => event.preventDefault(),
  };
}

export function ControlButtons({ gameRef }: { gameRef: RefObject<Game | null> }) {
  const autoCompleteInteractions = useInteractionStore((state) => state.autoCompleteInteractions);

  return (
    <div className={styles.buttonsContainer}>
      <div className={styles.arrowButtons}>
        <button className={styles.gameButton} {...holdToMove(-1, 0)}><FontAwesomeIcon icon={faCaretLeft} /></button>

        <div className={styles.upAndDownArrows}>
          <button className={styles.gameButton} {...holdToMove(0, -1)}><FontAwesomeIcon icon={faCaretUp} /></button>
          <button className={styles.gameButton} {...holdToMove(0, 1)}><FontAwesomeIcon icon={faCaretDown} /></button>
        </div>

        <button className={styles.gameButton} {...holdToMove(1, 0)}><FontAwesomeIcon icon={faCaretRight} /></button>
      </div>

      <div className={styles.toggleButtons}>
        <button className={`${styles.gameButton} ${styles.toggleButton}`} onClick={() => gameRef.current?.mapEditor.toggleEditing()}>E</button>
        <button className={`${styles.gameButton} ${styles.toggleButton}`} onClick={() => gameRef.current?.mapEditor.toggleGrid()}>G</button>
      </div>

      <button className={`${styles.gameButton} ${styles.toggleButton}`} onClick={autoCompleteInteractions}>A</button>
    </div>
  );
}

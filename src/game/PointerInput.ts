import { WORLD_WIDTH, WORLD_HEIGHT } from "./constants.ts";

type PointerHandler = (x: number, y: number) => void;

// Listens for mouse, touch and pen on the canvas and reports where they are in game pixels.
// Create one with new PointerInput(canvas, onMove, onTapOrClick), call destroy() when it's no longer needed
export class PointerInput {
  private canvas: HTMLCanvasElement;
  private onMove: PointerHandler;
  private onTapOrClick: PointerHandler;

  // Position in game pixels.
  // The 160x160 canvas is shown bigger (or smaller) on screen, so screen pixels are scaled down to game pixels
  private getPosition(event: PointerEvent | MouseEvent) {
    const rect = this.canvas.getBoundingClientRect();

    return {
      x: (event.clientX - rect.left) * (WORLD_WIDTH / rect.width),
      y: (event.clientY - rect.top) * (WORLD_HEIGHT / rect.height),
    };
  }

  private handlePointerMove = (event: PointerEvent) => {
    const { x, y } = this.getPosition(event);
    this.onMove(x, y);
  };

  // click also fires for a tap on a touch screen
  private handleTapOrClick = (event: MouseEvent) => {
    const { x, y } = this.getPosition(event);
    this.onTapOrClick(x, y);
  };

  constructor(canvas: HTMLCanvasElement, onMove: PointerHandler, onTapOrClick: PointerHandler) {
    this.canvas = canvas;
    this.onMove = onMove;
    this.onTapOrClick = onTapOrClick;

    canvas.addEventListener("pointermove", this.handlePointerMove);
    canvas.addEventListener("click", this.handleTapOrClick);
  }

  destroy() {
    this.canvas.removeEventListener("pointermove", this.handlePointerMove);
    this.canvas.removeEventListener("click", this.handleTapOrClick);
  }
}

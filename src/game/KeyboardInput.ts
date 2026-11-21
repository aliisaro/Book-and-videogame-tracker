// Keeps track of which keys are being held down.
// Create one with new KeyboardInput(), call destroy() when it's no longer needed
export class KeyboardInput {
  private keysPressed = new Set<string>();

  private handleKeyDown = (event: KeyboardEvent) => {
    this.keysPressed.add(event.code);

    // stops the arrow keys from scrolling the page
    if (event.code.startsWith("Arrow")) {
      event.preventDefault();
    }
  };

  private handleKeyUp = (event: KeyboardEvent) => {
    this.keysPressed.delete(event.code);
  };

  // when the window loses focus, forget all held keys
  private releaseAllKeys = () => {
    this.keysPressed.clear();
  };

  constructor() {
    window.addEventListener("keydown", this.handleKeyDown);
    window.addEventListener("keyup", this.handleKeyUp);
    window.addEventListener("blur", this.releaseAllKeys);
  }

  destroy() {
    window.removeEventListener("keydown", this.handleKeyDown);
    window.removeEventListener("keyup", this.handleKeyUp);
    window.removeEventListener("blur", this.releaseAllKeys);
  }

  // Which way the held keys point on each axis: -1 (left/up), 0 (none) or 1 (right/down)
  getDirection() {
    let x = 0;
    let y = 0;

    if (this.keysPressed.has("ArrowLeft") || this.keysPressed.has("KeyA"))
      x -= 1;
    if (this.keysPressed.has("ArrowRight") || this.keysPressed.has("KeyD"))
      x += 1;
    if (this.keysPressed.has("ArrowUp") || this.keysPressed.has("KeyW")) y -= 1;
    if (this.keysPressed.has("ArrowDown") || this.keysPressed.has("KeyS"))
      y += 1;

    return { x, y };
  }
}

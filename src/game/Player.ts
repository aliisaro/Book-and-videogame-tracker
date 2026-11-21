import { Sprite } from "./Sprite.ts";
import type { Position } from "./types/Position.ts";
import { Animations } from "./Animations.ts";

// Animation rows in the walk sprite sheet.
// Each direction corresponds to a different row.
const Direction = {
  Down: 0,
  Up: 1,
  Left: 2,
  Right: 3,
} as const;

export class Player extends Sprite {
  isMoving = false;

  // How many pixels the player moves per frame while a key is held
  speed = 1;

  // Size of one frame in the sprite sheet
  frameWidth = 16;
  frameHeight = 25;

  // Size of the player when rendered on the canvas
  renderWidth = this.frameWidth;
  renderHeight = this.frameHeight;

  // Only the bottom 8px (the feet) collide, so the head can go over objects
  ignoredTopHeight = 17;

  constructor(src: string, position: Position) {
    // Call the Sprite constructor to get the properties and setup defined by the parent Sprite class
    super(src, position);

    this.setAnimation(Animations.Idle);
  }

  // Turn the player to face the direction they are trying to move in (-1, 0 or 1 on each axis).
  // Player faces left or right when when moving diagonally
  faceDirection(horizontalDirection: number, verticalDirection: number) {
    if (horizontalDirection > 0) this.animationRow = Direction.Right;
    else if (horizontalDirection < 0) this.animationRow = Direction.Left;
    else if (verticalDirection > 0) this.animationRow = Direction.Down;
    else if (verticalDirection < 0) this.animationRow = Direction.Up;
  }
}

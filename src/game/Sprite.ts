import type { Position } from "./types/Position.ts";
import type { Wall } from "./types/Wall.ts";
import type { Animation } from "./Animations";
import { getImage } from "./Images.ts";

export class Sprite {
  image = new Image();
  position: Position = { x: 0, y: 0 };

  // Size of one frame inside the sprite sheet
  frameWidth = 16;
  frameHeight = 16;

  // Size to render the sprite on the canvas
  renderWidth = this.frameWidth;
  renderHeight = this.frameHeight;

  // How many pixels at the top of the sprite don't count for collisions
  ignoredTopHeight = 0;

  // Which row of the sprite sheet grid to read from
  animationRow = 0;

  // Which column of the sprite sheet grid to read from
  animationColumn = 0;

  // Counts rendered game frames (how many times draw() has been called)
  gameFrame = 0;

  // Current index in the animation's frame array
  animationIndex = 0;

  // The Animation object currently playing, null until setAnimation() is called
  currentAnimation: Animation | null = null;

  constructor(src: string, position: Position) {
    this.position = position;
    this.image = getImage(src);
  }

  checkCollision(otherSprite: Sprite) {
    return (
      // Check that the sprites overlap horizontally
      this.position.x < otherSprite.position.x + otherSprite.frameWidth &&
      this.position.x + this.renderWidth > otherSprite.position.x &&
      // Check that the sprites overlap vertically
      this.position.y + this.ignoredTopHeight < otherSprite.position.y + otherSprite.frameHeight &&
      this.position.y + this.renderHeight > otherSprite.position.y
    );
  }

  checkWallCollision(wall: Wall) {
    return (
      // Check that the sprite and walls overlap horizontally
      this.position.x < wall.x + wall.width &&
      this.position.x + this.renderWidth > wall.x &&
      // Check that the sprite and walls overlap vertically
      this.position.y + this.ignoredTopHeight < wall.y + wall.height &&
      this.position.y + this.renderHeight > wall.y
    );
  }

  setAnimation(animation: Animation) {
    // Don't restart the same animation every game frame
    if (this.currentAnimation === animation) {
      return;
    }

    // Store the current animation
    this.currentAnimation = animation;

    // Load the sprite sheet used by this animation
    this.image = getImage(animation.image);

    // Set the size of one frame in the sprite sheet
    this.frameWidth = animation.frameWidth;
    this.frameHeight = animation.frameHeight;

    // Draw the frame at its real size
    this.renderWidth = animation.frameWidth;
    this.renderHeight = animation.frameHeight;

    // Start from the first animation frame
    this.animationIndex = 0;
    this.animationColumn = animation.frames[0];
    this.animationRow = animation.row ?? 0;
  }

  // Draws sprite onto canvas
  draw(ctx: CanvasRenderingContext2D) {
    // naturalWidth is 0 until the image has loaded (and stays 0 if the image can't be found), so skip drawing until then
    if (!ctx || this.image.naturalWidth === 0) return;

    // Calculate which frame of the sprite sheet to cut out.
    const sourceFrameX = this.animationColumn * this.frameWidth;
    const sourceFrameY = this.animationRow * this.frameHeight;

    ctx.drawImage(
      this.image,
      // SOURCE: Where to cut the current animation frame from the sprite sheet
      sourceFrameX,
      sourceFrameY,
      this.frameWidth,
      this.frameHeight,

      // DESTINATION: Where to draw the sprite on the canvas
      this.position.x,
      this.position.y,
      this.renderWidth,
      this.renderHeight,
    );

    // Get the current animation
    const animation = this.currentAnimation;

    // Advance animation only if an animation exists and has multiple frames, delay controls speed
    if (
      animation &&
      animation.frames.length > 1 &&
      this.gameFrame % animation.delay === 0
    ) {
      // Move to the next frame if there are still frames remaining.
      if (this.animationIndex < animation.frames.length - 1) {
        this.animationIndex++;
        // Go back to the first frame when the animation loop is reached
      } else if (animation.loop) {
        this.animationIndex = 0;
      }

      // Use the current animation frame from the sprite sheet
      this.animationColumn = animation.frames[this.animationIndex];
    }

    // Count how many game frames have passed to control animation speed
    this.gameFrame++;
  }
}

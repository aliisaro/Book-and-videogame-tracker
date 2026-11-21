import { Sprite } from "./Sprite.ts";
import type { Player } from "./Player.ts";
import type { ItemData } from "./Items";
import type { Position } from "./types/Position.ts";
import { INTERACTION_RANGE } from "./constants.ts";

// A WorldObject inherits position, frameWidth, frameHeight, renderWidth, renderHeight, 
// ignoredTopHeight, image and draw()) from Sprite
export class WorldObject extends Sprite {
  id: string;
  isWalkable: boolean;
  interactions: string[];
  interactionOffset?: Position;
  hideWhileUsed: boolean;
  baseHeight: number; 
  isHidden = false;
  hasSurface: boolean;
  isStackable: boolean;

  constructor(id: string, data: ItemData, position: Position) {
    super(`/game/sprites/${data.sprite}`, position);

    this.id = id;
    this.frameWidth = data.frameWidth;
    this.frameHeight = data.frameHeight;
    this.renderWidth = data.frameWidth;
    this.renderHeight = data.frameHeight;
    this.isWalkable = data.isWalkable;
    this.interactions = data.interactions ?? [];
    this.interactionOffset = data.interactionOffset;
    this.hideWhileUsed = data.hideWhileUsed ?? false;
    this.baseHeight = data.baseHeight ?? data.frameHeight;
    this.hasSurface = data.hasSurface ?? false;
    this.isStackable = data.isStackable ?? false;
    this.ignoredTopHeight = data.frameHeight - this.baseHeight;
  }

  // Where the player stands while interacting
  // undefined = stand still
  getInteractionPosition() {
    if (!this.interactionOffset) return undefined;

    return {
      x: this.position.x + this.interactionOffset.x,
      y: this.position.y + this.interactionOffset.y,
    };
  }

  // Checks if the mouse's position inside this object's box
  containsMouse(mouseX: number, mouseY: number) {
    return (
      mouseX >= this.position.x &&
      mouseX <= this.position.x + this.renderWidth &&
      mouseY >= this.position.y &&
      mouseY <= this.position.y + this.renderHeight
    );
  }

  // Is the player's feet box within INTERACTION_RANGE of this object's box?
  isNearInteractiveObject(player: Player) {
    return (
      player.position.x <
        this.position.x + this.renderWidth + INTERACTION_RANGE &&
      player.position.x + player.renderWidth >
        this.position.x - INTERACTION_RANGE &&
      player.position.y + player.ignoredTopHeight <
        this.position.y + this.renderHeight + INTERACTION_RANGE &&
      player.position.y + player.renderHeight >
        this.position.y - INTERACTION_RANGE
    );
  }
}

import type { OverworldMapData, FixedObject } from "./OverworldMaps";
import { WorldObject } from "./WorldObject";
import type { Sprite } from "./Sprite";
import type { Wall } from "./types/Wall";
import type { Exit } from "./types/Exit";
import { getImage } from "./Images";
import { useItemStore } from "../store/ItemStore";
import { Items } from "./Items";

export class Overworld {
  name: string;
  lowerImg: HTMLImageElement;
  upperImg?: HTMLImageElement;
  worldObjects: WorldObject[] = [];
  walls: Wall[] = [];
  exits: Exit[] = [];

  constructor(name: string, data: OverworldMapData) {
    this.name = name;

    // cached images, so a room's background shows right away
    this.lowerImg = getImage(data.lowerImgSrc);

    if (data.upperImgSrc) {
      this.upperImg = getImage(data.upperImgSrc);
    }

    this.walls = data.walls;
    this.exits = data.exits ?? [];

    this.init(data.fixedObjects ?? []);
  }

  init(fixedObjects: FixedObject[]) {
    // add fixed objects to map's objects
    for (const object of fixedObjects) {
      this.worldObjects.push(
        new WorldObject(object.id, Items[object.itemType], {
          ...object.position,
        }),
      );
    }

    // go through owned items and add to to map's objects
    const ownedItems = useItemStore.getState().ownedItems;
    for (const item of ownedItems) {
      if (item.room !== this.name || !item.position) continue; // in another room or in the inventory
      this.worldObjects.push(
        new WorldObject(item.id, Items[item.itemType], { ...item.position }),
      );
    }
  }

  // The surface a stackable object is sitting on, undefined if there is none
  getSurfaceUnder(object: WorldObject) {
    if (!object.isStackable) return undefined;

    return this.worldObjects.find(
      (other) => other.hasSurface && object.checkCollision(other),
    );
  }

  // The stackable objects sitting on a surface
  getObjectsOn(surface: WorldObject) {
    return this.worldObjects.filter(
      (object) =>
        object !== surface &&
        object.isStackable &&
        object.checkCollision(surface),
    );
  }

  // Sort by sprite's bottom edge value for drawing (higher value = in front)
  getDrawOrder(sprite: Sprite) {
    let drawOrder = sprite.position.y + sprite.renderHeight; // the bottom edge

    // an object stacked on a surface counts as in front of it
    if (sprite instanceof WorldObject) {
      const surface = this.getSurfaceUnder(sprite);

      if (surface) {
        const surfaceBottom = surface.position.y + surface.renderHeight; // the surface's bottom edge
        drawOrder = Math.max(drawOrder, surfaceBottom + 0.1); // use whichever is larger, +0.1 puts it just in front of the surface
      }
    }

    return drawOrder;
  }

  // checks if the sprite overlapping a wall or a solid (unwalkable) object
  isColliding(sprite: Sprite) {
    return (
      this.walls.some((wall) => sprite.checkWallCollision(wall)) ||
      this.worldObjects.some(
        (object) => !object.isWalkable && sprite.checkCollision(object),
      )
    );
  }

  // An object can't be placed inside a wall or on a solid object,
  // unless current one is stackable and the other is a surface (a computer on a desk)
  canBePlaced(currentObject: WorldObject) {
    const touchesWall = this.walls.some((wall) =>
      currentObject.checkWallCollision(wall),
    );

    // true if any other solid object overlaps it and they are not stacked,
    // false if nothing overlaps it, or it is stacked on a surface
    const blockedByObject = this.worldObjects.some((otherObject) => {
      const isSolidAndTouching =
        otherObject !== currentObject &&
        !otherObject.isWalkable &&
        currentObject.checkCollision(otherObject);
      const isStackedOnSurface =
        (currentObject.isStackable && otherObject.hasSurface) ||
        (currentObject.hasSurface && otherObject.isStackable);

      return isSolidAndTouching && !isStackedOnSurface;
    });

    // true if it touches no wall and nothing blocks it
    return !touchesWall && !blockedByObject;
  }

  findExit(player: Sprite) {
    return this.exits.find((exit) => player.checkWallCollision(exit));
  }

  drawLowerImg(ctx: CanvasRenderingContext2D) {
    // naturalWidth is 0 until the image has loaded
    if (this.lowerImg.naturalWidth === 0) return;
    ctx.drawImage(this.lowerImg, 0, 0);
  }

  drawUpper(ctx: CanvasRenderingContext2D) {
    if (!this.upperImg || this.upperImg.naturalWidth === 0) return;
    ctx.drawImage(this.upperImg, 0, 0);
  }
}

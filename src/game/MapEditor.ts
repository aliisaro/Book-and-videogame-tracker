import type { WorldObject } from "./WorldObject";
import type { Overworld } from "./Overworld";
import { useItemStore } from "../store/ItemStore.ts";
import { TILE_SIZE, WORLD_WIDTH, WORLD_HEIGHT } from "./constants.ts";

const SNAP_SIZE = 2; // pixels

export class MapEditor {
  isEditing = false;
  showGrid = false;
  private pickedObject: WorldObject | undefined;

  // Objects sitting on top of the picked up object, with their distance from it
  private carriedObjects: { object: WorldObject; offsetX: number; offsetY: number;}[] = [];

  toggleEditing() {
    this.isEditing = !this.isEditing;
    if (!this.isEditing) this.cancelPickUp();
  }

  toggleGrid() {
    this.showGrid = !this.showGrid;
  }

  private keyDown = (event: KeyboardEvent) => {
    if (event.code === "KeyE" && !event.repeat) this.toggleEditing();
    if (event.code === "KeyG" && !event.repeat) this.toggleGrid();
  };

  // First click picks up an object, second click drops it
  handleTapOrClick(clickedObject: WorldObject | undefined, overworld: Overworld) {
    if (this.pickedObject) {
      this.drop(this.pickedObject, overworld);
    } else {
      this.pickUp(clickedObject, overworld);
    }
  }

  private pickUp(objectToPick: WorldObject | undefined, overworld: Overworld) {
    // check if object is in ownedItems array, if not prevent picking up
    const isOwned = useItemStore.getState().ownedItems.some((item) => item.id === objectToPick?.id);
    if (!isOwned) return;

    this.pickedObject = objectToPick;

    // object with surface takes the objects on it along with it
    if (objectToPick && objectToPick.hasSurface) {
      this.carriedObjects = overworld
        .getObjectsOn(objectToPick)
        .map((carriedObject) => ({
          object: carriedObject,
          offsetX: carriedObject.position.x - objectToPick.position.x,
          offsetY: carriedObject.position.y - objectToPick.position.y,
        }));
    }
  }

  private drop(pickedObject: WorldObject, overworld: Overworld) {
    // the picked up object and anything possibly sitting on it
    const objectsToPlace = [pickedObject, ...this.carriedObjects.map((carried) => carried.object)];

    const canDrop = objectsToPlace.every((object) => overworld.canBePlaced(object));

    // If object (s) can be placed, save the position and cancel pick up
    if (canDrop) {
      const placeItem = useItemStore.getState().placeItem;

      for (const object of objectsToPlace) {
        placeItem(object.id, { room: overworld.name, position: object.position });
      }

      this.cancelPickUp();
    }
  }

  cancelPickUp() {
    this.pickedObject = undefined;
    this.carriedObjects = [];
  }

  handlePointerMove(x: number, y: number) {
    const pickedObject = this.pickedObject;

    if (pickedObject) {
      // An object's position is its top left corner, so go back half its size to centre it on the pointer
      const topLeftX = x - pickedObject.renderWidth / 2;
      const topLeftY = y - pickedObject.renderHeight / 2;

      // Snap to the grid (also keeps the pixels whole)
      pickedObject.position.x = Math.round(topLeftX / SNAP_SIZE) * SNAP_SIZE;
      pickedObject.position.y = Math.round(topLeftY / SNAP_SIZE) * SNAP_SIZE;

      // Carried objects keep their distance from the picked up object
      for (const { object, offsetX, offsetY } of this.carriedObjects) {
        object.position.x = pickedObject.position.x + offsetX;
        object.position.y = pickedObject.position.y + offsetY;
      }
    }
  }

  drawEditMode(ctx: CanvasRenderingContext2D) {
    if (this.isEditing) {
      // red border around the whole canvas
      ctx.strokeStyle = "red";
      ctx.lineWidth = 2;
      ctx.strokeRect(1, 1, WORLD_WIDTH - 2, WORLD_HEIGHT - 2);

      // label in the top left corner
      ctx.fillStyle = "red";
      ctx.font = '8px "Press Start 2P"';
      ctx.fillText("EDIT MODE", 4, 12);
    }
  }

  // grid overlay: tile grid, walls in red, exits in green
  drawGrid(ctx: CanvasRenderingContext2D, overworld: Overworld) {
    if (this.showGrid) {
      for (const wall of overworld.walls) {
        ctx.fillStyle = "rgba(255, 0, 0, 0.35)";
        ctx.fillRect(wall.x, wall.y, wall.width, wall.height);
      }

      for (const exit of overworld.exits) {
        ctx.fillStyle = "rgba(0, 255, 0, 0.5)";
        ctx.fillRect(exit.x, exit.y, exit.width, exit.height);
      }

      ctx.strokeStyle = "rgba(255, 255, 255, 0.4)";
      ctx.lineWidth = 0.5;

      for (let tile = 0; tile < WORLD_WIDTH / TILE_SIZE; tile++) {
        const pixel = tile * TILE_SIZE;
        ctx.strokeRect(pixel, 0, 0, WORLD_HEIGHT); // vertical line
        ctx.strokeRect(0, pixel, WORLD_WIDTH, 0); // horizontal line
      }

      for (const object of overworld.worldObjects) {
        ctx.fillStyle = "rgba(0, 0, 255, 0.4)"; // blue, to tell it apart from the green exits
        ctx.fillRect(
          object.position.x, // same left edge as the sprite
          object.position.y + object.ignoredTopHeight, // start below the ignored top
          object.renderWidth, // same width as the sprite
          object.renderHeight - object.ignoredTopHeight, // the rest of the height = the base
        );
      }
    }
  }

  constructor() {
    window.addEventListener("keydown", this.keyDown);
  }

  destroy() {
    window.removeEventListener("keydown", this.keyDown);
  }
}

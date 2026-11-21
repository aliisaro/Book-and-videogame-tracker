import { Player } from "./Player.ts";
import { Overworld } from "../game/Overworld.ts";
import { OverworldMaps } from "./OverworldMaps.ts";
import { Items } from "./Items.ts";
import { Animations } from "./Animations.ts";
import { type Sprite } from "./Sprite.ts";
import type { WorldObject } from "./WorldObject.ts";
import { useInteractionStore } from "../store/InteractionStore.ts";
import { Interactions } from "./Interactions.ts";
import { KeyboardInput } from "./KeyboardInput.ts";
import { PointerInput } from "./PointerInput.ts";
import { MapEditor } from "./MapEditor.ts";
import { preloadImages } from "./Images.ts"

// The direction the on-screen arrows are holding: -1, 0 or 1 for each axis (left/up = -1, right/down = 1).
// The terminal's arrows set it, movePlayer() reads it every frame
export const touchDirection = { x: 0, y: 0 };
export class Game {
  ctx: CanvasRenderingContext2D;
  player: Player;
  overworld: Overworld;

  private keyboard = new KeyboardInput();
  readonly mapEditor = new MapEditor(); // public, so the edit mode / grid buttons can toggle it
  private interacting = false; // true while an interaction animation plays

  private pointer: PointerInput; // mouse / touch position and clicks on the canvas
  private gameloopStopped = false; // true when destroy() is called

  constructor(ctx: CanvasRenderingContext2D) {
    this.ctx = ctx;

    // load every animation's sprite sheet, so switching animations never leaves the player invisible
    preloadImages(Object.values(Animations).map((animation) => animation.image));

    // preload every map's background and object sprites
    for (const map of Object.values(OverworldMaps)) {
      preloadImages([map.lowerImgSrc]);

      if (map.upperImgSrc) {
        preloadImages([map.upperImgSrc]);
      }
    }

    // preload every item's sprite
    preloadImages(Object.values(Items).map((item) => `/game/sprites/${item.sprite}`));

    this.player = new Player("/game/animations/BearWalking.png", {x: 80, y: 100});
    this.overworld = new Overworld("Bedroom", OverworldMaps.Bedroom)
    this.pointer = new PointerInput(ctx.canvas, this.handlePointerMove, this.handleTapOrClick);
  }

  // Loads another map and puts the player at the given position
  changeMap(mapName: string, spawn: { x: number; y: number }) {
    this.overworld = new Overworld(mapName, OverworldMaps[mapName as keyof typeof OverworldMaps]);
    this.player.position = { ...spawn };

    // cancel any selection when switching map
    useInteractionStore.setState({selectedObject: null, selectedInteraction: null,});
    this.mapEditor.cancelPickUp();
  }

  // Takes the player to the next map if they walk into a doorway
  checkExits() {
    const exit = this.overworld.findExit(this.player);

    if (exit) {
      this.changeMap(exit.toMap, exit.spawn);
    }
  }

  // Stops the game when the canvas leaves the page (for example when navigating to another page)
  // to prevent the gameloop and the event listeners running by themselves
  destroy() {
    this.gameloopStopped = true; // gameloop() sees this and stops
    this.pointer.destroy();
    this.keyboard.destroy();
    this.mapEditor.destroy();
  }

  // Find the object at a position in game pixels (undefined if there is none)
  getObjectAt(x: number, y: number) {
    // While playing, only objects with interactions can be selected, while editing, any object can be picked up.
    const objectsAtPosition = this.overworld.worldObjects.filter((object) =>
      object.containsMouse(x, y) && (this.mapEditor.isEditing || object.interactions.length > 0),
    );

    // If several are at the position, pick the one drawn in front
    return objectsAtPosition.sort((a, b) => this.overworld.getDrawOrder(b) - this.overworld.getDrawOrder(a))[0];
  }

  private handlePointerMove = (x: number, y: number) => {
    this.mapEditor.handlePointerMove(x, y);

    const object = this.getObjectAt(x, y);

    // Use the pointer cursor over an object when player is close enough to interact
    if (object?.isNearInteractiveObject(this.player)) {
      this.ctx.canvas.style.cursor = "pointer";
    } else {
      this.ctx.canvas.style.cursor = "default";
    }
  };

  // Select an object the player is close enough to interact with
  private handleTapOrClick = (x: number, y: number) => {
    const object = this.getObjectAt(x, y);

    if (this.mapEditor.isEditing) {
      // in edit mode, clicks pick up / drop objects instead of interacting
      this.mapEditor.handleTapOrClick(object, this.overworld);
    } else {
      const store = useInteractionStore.getState();

      if (object?.isNearInteractiveObject(this.player) && store.selectedObject !== object.id) {
        store.setSelectedObject(object.id);
      } else {
        // clicking the already selected object, or anywhere else, deselects
        useInteractionStore.setState({selectedObject: null, selectedInteraction: null});
      }
    }
  };

  // Moves the player based on the held keys
  movePlayer() {
    this.player.isMoving = false;

    // no moving while the interaction animation plays
    if (!this.interacting) {
      // Direction = -1, 0 or 1 for each axis (left/up = -1, right/down = 1) 
      const keys = this.keyboard.getDirection();

      // use keys or the on-screen arrows to get the direction
      const direction = { x: keys.x || touchDirection.x, y: keys.y || touchDirection.y };

      // Remember where the player started, so a step can be undone
      const startX = this.player.position.x;
      const startY = this.player.position.y;

      this.player.faceDirection(direction.x, direction.y);

      // take a step left/right, return to original position if player ends up inside a wall or solid object
      this.player.position.x += direction.x * this.player.speed;
      if (this.overworld.isColliding(this.player)) {
        this.player.position.x = startX;
      }

      // Same for up/down.
      this.player.position.y += direction.y * this.player.speed;
      if (this.overworld.isColliding(this.player)) {
        this.player.position.y = startY;
      }

      // The player is moving (walk animation) if the position changed on the x or y axis
      this.player.isMoving = this.player.position.x !== startX || this.player.position.y !== startY;
    }
  }

  // Handle players interactions with interactable objects
  handleInteraction() {
    const store = useInteractionStore.getState();

    // only when nothing is playing and an object and an interaction have been selected
    if (!this.interacting && store.selectedObject && store.selectedInteraction) {
      const object = this.overworld.worldObjects.find(
        (object) => object.id === store.selectedObject,
      )!;


      if (object.isNearInteractiveObject(this.player)) {
        this.startInteraction(object, store.selectedInteraction);
      } else {
        // cancel the selection if player walked away after clicking the object
        useInteractionStore.setState({ selectedObject: null, selectedInteraction: null });
      }
    }
  }

  // Plays the interaction's animation, then completes the interaction
  startInteraction(object: WorldObject, interactionName: string) {
    this.interacting = true;
    const interaction = Interactions[interactionName];

    // Remember where the player stood
    const positionBeforeInteraction = { ...this.player.position };

    // move player to the object's interaction position for the animation
    const interactionPosition = object.getInteractionPosition();
    if (interactionPosition) {
      this.player.position = { ...interactionPosition };
    }

    // Uses the interaction's animation, or idle if it has none
    const animation = Animations[interaction.animation ?? "Idle"]
    this.player.setAnimation(animation);

    // Hides the object while its animation plays (if object has hideWhileUsed)
    if (object.hideWhileUsed) {
      object.isHidden = true;
    }

    // After the animation's duration, save the completed the interaction's id,
    // return to player original position and unhide hidden object
    setTimeout(() => {
      useInteractionStore.getState().completeInteraction(interactionName);
      this.player.position = positionBeforeInteraction;
      this.interacting = false;
      object.isHidden = false;
    }, animation.duration);
  }

  // runs once per frame, before drawing
  update() {
    this.movePlayer();
    this.checkExits();
    this.handleInteraction();

    // play animation while interacting, walk while moving, otherwise stand still
    if (!this.interacting) {
      this.player.setAnimation(
        this.player.isMoving ? Animations.Walk : Animations.Idle,
      );
    }
  }

  // Draw background, objects and player
  render() {
    // Draw lower map
    this.overworld.drawLowerImg(this.ctx);

    // Make a list of every object that isn't currently hidden + the player
    const sprites: Sprite[] = [
      ...this.overworld.worldObjects.filter((object) => !object.isHidden),
      this.player,
    ];

    // Sort sprites based on their bottom edge, whatever is lower on the screen is in front
    // While interacting, don't sort, so the player stays last and is drawn on top of the object
    if (!this.interacting) {
      sprites.sort((a, b) => this.overworld.getDrawOrder(a) - this.overworld.getDrawOrder(b));
    }

    // draw sprites based on the sorted list
    for (const sprite of sprites) {
      sprite.draw(this.ctx);
    }

    // Draw the upper map image, for things the player walks under
    this.overworld.drawUpper(this.ctx);

    // Show grid
    this.mapEditor.drawGrid(this.ctx, this.overworld);

    // Show edit mode
    this.mapEditor.drawEditMode(this.ctx);
  }

  // gameloop is repeated about 60 times per second
  gameloop() {
    if (!this.gameloopStopped) {
      this.ctx.clearRect(0, 0, this.ctx.canvas.width, this.ctx.canvas.height); // wipes the canvas clean before redrawing
      this.update(); // updates player movement and interactions
      this.render(); // draws a frame on the canvas
      requestAnimationFrame(() => this.gameloop()); // schedules the next frame
    }
  }
}

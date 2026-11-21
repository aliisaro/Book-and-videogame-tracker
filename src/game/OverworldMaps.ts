import { utils } from "./utils";
import type { Position } from "./types/Position";
import type { Wall } from "./types/Wall";
import type { Exit } from "./types/Exit";

export type FixedObject = {
  id: string;
  itemType: string;
  position: Position;
};

// add fixedObjects to maps: [{ id: "tree-1", itemId: "Tree", position: { x: 0, y: 0 } }],

// What a room is like
export type OverworldMapData = {
  lowerImgSrc: string;
  upperImgSrc?: string;
  fixedObjects?: FixedObject[];
  walls: Wall[];
  exits?: Exit[];
};

// An object of all rooms/areas, looked up by name: OverworldMaps["Bedroom"] or OverworldMaps.Bedroom
// key = room name, value = the room's data (shape defined by OverworldMapData type)
export const OverworldMaps: Record<string, OverworldMapData> = {
  Bedroom: {
    lowerImgSrc: "/game/maps/RoomLeft.png",
    upperImgSrc: undefined,
    walls: [
      // area(starting column, starting row, tiles wide, tiles tall)
      utils.area(0, 0, 10, 3.5), // Top
      utils.area(0, 9, 10, 1), // Bottom
      utils.area(0, 0, 1, 10), // Left
      utils.area(9, 0, 1, 6), // Right, above the door
      utils.area(9, 7, 1, 3), // Right, below the door
    ],
    exits: [
      { ...utils.area(9.5, 6, 1, 1), toMap: "LivingRoom", spawn: { x: 20, y: 100 } }, // door on the right
    ],
  },
  LivingRoom: {
    lowerImgSrc: "/game/maps/RoomMiddle.png",
    upperImgSrc: undefined,
    walls: [
      utils.area(0, 0, 10, 3.5), // Top
      utils.area(0, 9, 10, 1), // Bottom
      utils.area(0, 0, 1, 6), // Left, above the door
      utils.area(0, 7, 1, 3), // Left, below the door
      utils.area(9, 0, 1, 6), // Right, above the door
      utils.area(9, 7, 1, 3), // Right, below the door
    ],
    exits: [
      { ...utils.area(0, 6, 0.5, 1), toMap: "Bedroom", spawn: { x: 120, y: 100 } }, // door on the left
      { ...utils.area(9.5, 6, 0.5, 1), toMap: "Bathroom", spawn: { x: 20, y: 100 } }, // door on the right
      { ...utils.area(2, 3, 1, 1.5), toMap: "Kitchen", spawn: { x: 20, y: 120 } }, // door at the top left
    ],
  },
  Bathroom: {
    lowerImgSrc: "/game/maps/BathroomRight.png",
    upperImgSrc: undefined,
    walls: [
      utils.area(0, 0, 10, 3.5), // Top
      utils.area(0, 9, 10, 1), // Bottom
      utils.area(0, 0, 1, 6), // Left, above the door
      utils.area(0, 7, 1, 3), // Left, below the door
      utils.area(9, 0, 1, 10), // Right
    ],
    exits: [
      { ...utils.area(0, 6, 0.5, 1), toMap: "LivingRoom", spawn: { x: 120, y: 100 } }, // door on the left
    ],
  },
  Kitchen: {
    lowerImgSrc: "/game/maps/RoomTop.png",
    upperImgSrc: undefined,
    walls: [
      utils.area(0, 0, 10, 3.5), // Top
      utils.area(0, 9, 2, 1), // Bottom, left of the door
      utils.area(3, 9, 7, 1), // Bottom, right of the door
      utils.area(0, 0, 1, 10), // Left
      utils.area(9, 0, 1, 10), // Right
    ],
    exits: [
      { ...utils.area(2, 9.5, 1, 1), toMap: "LivingRoom", spawn: { x: 20, y: 100 } },
    ],
  },
}
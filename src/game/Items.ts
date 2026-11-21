import type { Position } from "./types/Position.ts";

// What a kind of item is like (one per item type, e.g. Bed)
export type ItemData = {
  sprite: string;
  frameWidth: number;
  frameHeight: number;
  interactionOffset?: Position; // where the player stands while interacting, measured from the object's position
  isWalkable: boolean;
  interactions?: string[];
  hideWhileUsed?: boolean;
  baseHeight?: number; // pixels at the bottom that count when placing it
  hasSurface?: boolean;
  isStackable?: boolean;
  price?: number; // no price = not sold in the shop
};

// An object of all item types looked up by name: Items["Bed"] or Items.Bed
// key = item name, value = the item's data (shape defined by ItemData type)
// Where an item is placed lives elsewhere: owned items in ItemStore, fixed objects in OverworldMaps
export const Items: Record<string, ItemData> = {
  // Bedroom
  Bed: {
    sprite: "Bed.png",
    frameWidth: 24,
    frameHeight: 32,
    interactionOffset: { x: 4, y: 0 },
    isWalkable: false,
    interactions: ["Sleep", "Nap"],
  },
  Notes: {
    sprite: "Notes.png",
    frameWidth: 16,
    frameHeight: 16,
    interactionOffset: { x: 0, y: 0 },
    isWalkable: false,
    interactions: ["Read"],
  },
  Computer: {
    sprite: "Computer.png",
    frameWidth: 25,
    frameHeight: 20,
    isWalkable: false,
    interactions: ["Chat online"],
    isStackable: true,
    baseHeight: 8,
  },
  Desk: {
    sprite: "Desk.png",
    frameWidth: 32,
    frameHeight: 23,
    isWalkable: false,
    hasSurface: true,
  },

  // Living room
  Broom: {
    sprite: "Broom.png",
    frameWidth: 12,
    frameHeight: 26,
    interactionOffset: { x: -10, y: 0 },
    isWalkable: false,
    interactions: ["Clean up"],
    hideWhileUsed: true,
    baseHeight: 8,
  },
  Treadmill: {
    sprite: "Treadmill.png",
    frameWidth: 23,
    frameHeight: 42,
    interactionOffset: { x: 4, y: 4 },
    isWalkable: false,
    interactions: ["Run"],
    baseHeight: 30,
  },
  Dumbbell: {
    sprite: "Dumbbell.png",
    frameWidth: 14,
    frameHeight: 7,
    interactionOffset: { x: 0, y: -10 },
    isWalkable: false,
    interactions: ["Lift"],
    hideWhileUsed: true,
  },

  // Bathroom
  Bathtub: {
    sprite: "Bathtub-horizontal-full.png",
    frameWidth: 34,
    frameHeight: 27,
    interactionOffset: { x: 10, y: -7 },
    isWalkable: false,
    interactions: ["Bathe"],
  },

  // Kitchen
  Apple: {
    sprite: "Apple.png",
    frameWidth: 16,
    frameHeight: 16,
    interactionOffset: { x: 0, y: 0 },
    isWalkable: false,
    interactions: ["Eat"],
    hideWhileUsed: true,
  },
  Fridge: {
    sprite: "Fridge.png",
    frameWidth: 20,
    frameHeight: 34,
    interactionOffset: { x: 0, y: 0 },
    isWalkable: false,
    baseHeight: 18,
  },
  Oven: {
    sprite: "Oven.png",
    frameWidth: 16,
    frameHeight: 24,
    interactionOffset: { x: 0, y: 0 },
    isWalkable: false,
    baseHeight: 18,
  },
  KitchenCounters: {
    sprite: "KitchenCounters.png",
    frameWidth: 30,
    frameHeight: 23,
    interactionOffset: { x: 0, y: 0 },
    isWalkable: false,
    baseHeight: 16,
  },
}

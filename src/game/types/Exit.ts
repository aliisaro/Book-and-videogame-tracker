import type { Wall } from "./Wall";
import type { Position } from "./Position";

// An area of the map (like a doorway) that takes the player to another map
export type Exit = Wall & {
  toMap: string; // name of the map in OverworldMaps
  spawn: Position; // where the player appears in that map
};

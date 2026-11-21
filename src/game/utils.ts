import { TILE_SIZE } from "./constants";

export const utils = {
  // A rectangle on the map, given in tiles.
  // Used for walls and for exits.
  // Use the debug overlay (press G) to see the tiles.
  area(column: number, row: number, tilesWide: number, tilesTall: number) {
    return {
      x: column * TILE_SIZE,
      y: row * TILE_SIZE,
      width: tilesWide * TILE_SIZE,
      height: tilesTall * TILE_SIZE,
    };
  },
};

// The game's internal coordinate space - camera centering, movement bounds, mouse-click mapping 
export const WORLD_WIDTH = 160;
export const WORLD_HEIGHT = 160;

// The size of one tile in pixels
export const TILE_SIZE = 16;

// While testing: every interaction is available, and doing one doesn't change needs or use up habit completions
// Set to false to play normally
export const TEST_MODE = false;

// How close (in pixels) the player has to be to an object to interact with it
export const INTERACTION_RANGE = 16;

export const FREQUENCIES = ["Daily", "Weekly", "NotSpecified"] as const;
export type Frequency = (typeof FREQUENCIES)[number];

// How many coins completing one habit gives based on frequency
export const HABIT_REWARDS: Record<string, number> = { Daily: 10, Weekly: 50, NotSpecified: 100};

// How many % of a need one completed extra habit (no frequency) adds, enough to fill the need
export const EXTRA_HABIT_BOOST = 100;

export const NEEDS = [
  "Energy",
  "Satiety",
  "Social",
  "Enrichment",
  "Activity",
  "Hygiene",
  "Environment",
] as const;

export type NeedName = (typeof NEEDS)[number];
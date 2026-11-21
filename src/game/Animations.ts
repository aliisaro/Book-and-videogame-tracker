export type Animation = {
  image: string;
  frameWidth: number;
  frameHeight: number;
  frames: number[];
  delay: number;
  loop: boolean;
  duration?: number;
  row?: number; // which row of the sprite sheet to use (for example the direction the player faces), 0 if not set
};

// An object of all animations looked up by name: Animations["Walk"] or Animations.Walk
// key = animation name, value = the animation's data (shape defined by Animation type)
export const Animations: Record<string, Animation> = {
  Idle: {
    image: "/game/animations/BearWalking.png",
    frameWidth: 16,
    frameHeight: 25,
    frames: [0],
    delay: 12,
    loop: false,
  },
  Walk: {
    image: "/game/animations/BearWalking.png",
    frameWidth: 16,
    frameHeight: 25,
    frames: [0, 1, 0, 2],
    delay: 12,
    loop: true,
  },
  Run: {
    image: "/game/animations/BearWalking.png",
    frameWidth: 16,
    frameHeight: 25,
    frames: [0, 1, 0, 2],
    delay: 6, // Walk uses 12, so this plays twice as fast
    loop: true,
    duration: 10000,
    row: 1, // the "Up" row, so the bear's back faces the player
  },
  Sleep: {
    image: "/game/animations/BearSleeping.png",
    frameWidth: 16,
    frameHeight: 25,
    frames: [0],
    delay: 12,
    loop: false,
    duration: 3000,
  },
  Bathe: {
    image: "/game/animations/BearBathing.png",
    frameWidth: 16,
    frameHeight: 24,
    frames: [0, 1, 2, 3, 4, 5, 6],
    delay: 12,
    loop: true,
    duration: 10000,
  },
  Lift: {
    image: "/game/animations/BearLifting.png",
    frameWidth: 19,
    frameHeight: 25,
    frames: [0, 1, 0, 2, 3, 2],
    delay: 12,
    loop: true,
    duration: 10000,
  },
};
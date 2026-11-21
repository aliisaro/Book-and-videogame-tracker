import type { NeedName } from "./constants";

export type Interaction = {
  animation?: string;
  need?: NeedName; // the need it affects, an interaction without one is always available and can be repeated
  unlockedByDefault?: boolean;
};

// An object of all interactions looked up by name: Interactions["Sleep"] or Interactions["Clean up"]
// key = interaction name, value = the interaction's data (shape defined by Interaction type)
// Names with spaces need quotes, so use Interactions["Clean up"], not Interactions.Clean up
// Every interaction by name, e.g. Interactions.Sleep
export const Interactions: Record<string, Interaction> = {
  Sleep: {
    animation: "Sleep",
    need: "Energy",
  },
  Nap: {
    animation: "Sleep",
    need: "Energy",
    unlockedByDefault: true,
  },
  Snack: {
    need: "Satiety",
    unlockedByDefault: true,
  },
  Eat: {
    need: "Satiety",
  },
  Bathe: {
    animation: "Bathe",
    need: "Hygiene",
  },
  Lift: {
    animation: "Lift",
    need: "Activity",
  },
  Run: {
    animation: "Run",
    need: "Activity",
  },
  "Clean up": {
    need: "Environment",
  },
  Play: {
    need: "Enrichment",
  },
  Hug: {
    need: "Social",
  },
  Read: {
    need: "Enrichment",
  },
  "Chat online": {
    need: "Social",
  },
};
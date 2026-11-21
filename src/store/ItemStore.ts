import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Position } from "../game/types/Position.ts";

export type OwnedItem = {
  id: string;                // unique per item
  itemType: string;          // e.g. "Bed"
  room: string | null;       // map name, e.g. "Bedroom"; null = in the inventory
  position: Position | null; // null when in the inventory
};

export type ItemUpdate = { room: string | null; position: Position | null };

interface ItemStore {
  ownedItems: OwnedItem[];
  placeItem: (id: string, update: ItemUpdate) => void;
  storeItem: (id: string) => void; // moves the item to the inventory (room and position are set to null)
  // TODO : buyItem(itemId)
  // check useUserStore coins >= Items[itemId].price,
  // subtract coins, add a new OwnedItem with room: null
}

export const useItemStore = create<ItemStore>()(
  persist(
    (set) => ({
      // the furniture the player starts with
      ownedItems: [
        // Bedroom
        { id: "Bed-1", itemType: "Bed", room: "Bedroom", position: { x: 20, y: 55 } },
        { id: "Notes-1", itemType: "Notes", room: "Bedroom", position: { x: 20, y: 110 } },
        { id: "Computer-1", itemType: "Computer", room: "Bedroom", position: { x: 90, y: 55 } },
        { id: "Desk-1", itemType: "Desk", room: "Bedroom", position: { x: 85, y: 55 } },

        // LivingRoom
        { id: "Broom-1", itemType: "Broom", room: "LivingRoom", position: { x: 120, y: 50 } },
        { id: "Treadmill-1", itemType: "Treadmill", room: "LivingRoom", position: { x: 58, y: 45 } },
        { id: "Dumbbell-1", itemType: "Dumbbell", room: "LivingRoom", position: { x: 20, y: 130 } },

        // Bathroom
        { id: "Bathtub-1", itemType: "Bathtub", room: "Bathroom", position: { x: 108, y: 62 } },

        // Kitchen
        { id: "Apple-1", itemType: "Apple", room: "Kitchen", position: { x: 20, y: 90 } },
        { id: "Fridge-1", itemType: "Fridge", room: "Kitchen", position: { x: 20, y: 40 } },
        { id: "Oven-1", itemType: "Oven", room: "Kitchen", position: { x: 40, y: 50 } },
        { id: "KitchenCounters-1", itemType: "KitchenCounters", room: "Kitchen", position: { x: 55, y: 50 } },
      ],

      // puts the item in a room at the given position
      placeItem: (id, update) => {
        set((state) => ({
          ownedItems: state.ownedItems.map((item) =>
            item.id === id ? { ...item, ...update } : item,
          ),
        }));
      },

      // takes the item out of the room and into the inventory
      storeItem: (id) => {
        set((state) => ({
          ownedItems: state.ownedItems.map((item) =>
            item.id === id ? { ...item, room: null, position: null } : item,
          ),
        }));
      },
    }),
    { name: "inventory-storage" },
  ),
);

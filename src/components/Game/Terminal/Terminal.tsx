import styles from "./Terminal.module.css";
import { Screen } from "../../UI/Screen/Screen.tsx";
import { useItemStore } from "../../../store/ItemStore.ts";
import { useInteractionStore } from "../../../store/InteractionStore.ts";
import { Items } from "../../../game/Items.ts";
import type { ItemData } from "../../../game/Items.ts";

export function Terminal() {
  // Get currently selected object's id
  const selectedObjectId = useInteractionStore((state) => state.selectedObject);

  // Find the selected object by id that is in owned items array, and its type data from Items
  const selectedOwnedItem = useItemStore((state) =>
    state.ownedItems.find((item) => item.id === selectedObjectId),
  );

  // what kind of item it is, e.g. Items.Bed (sprite, interactions...)
  let selectedItemType: ItemData | undefined = undefined;

  if (selectedOwnedItem) {
    selectedItemType = Items[selectedOwnedItem.itemType];
  }

  // Find all interactions belonging to item
  const interactions = selectedItemType?.interactions ?? [];

  const isInteractionAvailable = useInteractionStore((state) => state.isInteractionAvailable);

  const setSelectedInteraction = useInteractionStore((state) => state.setSelectedInteraction);

  return (
    <Screen>
      <div className={styles.terminalContainer}>
      {!selectedObjectId ? (
        <ul>
          <li>Use W A S D, arrow keys or arrow buttons to move.</li>
          <li>Move near an object and click to select and interaction.</li>
          <li>Press E to toggle edit mode.</li>
          <li>Press G to show grid.</li>
          <li>Press A to auto-fill needs.</li>
        </ul>
      ) : (
        <>
          <span>Selected object: {selectedOwnedItem?.itemType}</span>
          <ul>
            {interactions.map((interaction) => {
              const available = isInteractionAvailable(interaction);

              return (
                <li
                  key={interaction}
                  onClick={() => available && setSelectedInteraction(interaction)}
                  className={available ? styles.available : styles.unavailable}
                >
                  {interaction} ({available ? "Available" : "Locked"})
                </li>
              );
            })}
          </ul>
        </>
      )}
      </div>
    </Screen>
  );
}

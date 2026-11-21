import { useEffect, useRef, useState } from "react";
import { useItemStore } from "../../../store/ItemStore";
import styles from "./Inventory.module.css";

const MIN_SLOT_SIZE = 45;

export function Inventory() {
  const ownedItems = useItemStore((state) => state.ownedItems);
  const gridRef = useRef<HTMLDivElement>(null);
  const [slotCount, setSlotCount] = useState(0);

  const storedItems = ownedItems.filter((item) => item.room === null);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;

    function updateSlotCount() {
      if (!grid) return;
      const gap = parseFloat(getComputedStyle(grid).columnGap) || 0;

      const columns = Math.max(1, Math.floor((grid.clientWidth + gap) / (MIN_SLOT_SIZE + gap)));
      const slotSize = (grid.clientWidth - gap * (columns - 1)) / columns; // slots are square
      const rows = Math.max(1, Math.floor((grid.clientHeight + gap) / (slotSize + gap)));

      setSlotCount(columns * rows);
    }

    updateSlotCount();
    const observer = new ResizeObserver(updateSlotCount);
    observer.observe(grid);
    return () => observer.disconnect();
  }, []);

  const totalSlots = Math.max(slotCount, storedItems.length);

  return (
    <div ref={gridRef} className={styles.grid}>
      {Array.from({ length: totalSlots }).map((_, index) => {
        const item = storedItems[index];

        return (
          <div key={index} className={styles.slot}>
            {item ? <span>{item.itemType}</span> : <span></span>}
          </div>
        );
      })}
    </div>
  );
}

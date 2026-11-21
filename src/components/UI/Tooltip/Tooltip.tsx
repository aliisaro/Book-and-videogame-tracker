import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import styles from "./Tooltip.module.css";

export function Tooltip() {
  const [target, setTarget] = useState<Element | null>(null);

  useEffect(() => {
    const handleMouseOver = (e: MouseEvent) => setTarget((e.target as Element).closest("[data-tooltip]"));
    const hide = () => setTarget(null);

    document.addEventListener("mouseover", handleMouseOver);
    document.documentElement.addEventListener("mouseleave", hide); // mouse left the browser window
    window.addEventListener("scroll", hide, true); // true: also catch scrolling inside windows
    return () => {
      document.removeEventListener("mouseover", handleMouseOver);
      document.documentElement.removeEventListener("mouseleave", hide);
      window.removeEventListener("scroll", hide, true);
    };
  }, []);

  const text = target?.getAttribute("data-tooltip");
  if (!target || !text) return null;

  // where the element is on screen; only JS can know this, the CSS module places the tooltip from it
  const rect = target.getBoundingClientRect();
  const position = {
    "--target-left": `${rect.left}px`,
    "--target-top": `${rect.top}px`,
    "--target-width": `${rect.width}px`,
  } as React.CSSProperties;

  return createPortal(
    <div className={styles.tooltip} style={position}>
      {text}
    </div>,
    document.body,
  );
}

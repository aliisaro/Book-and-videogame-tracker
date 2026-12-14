import styles from "./DateField.module.css";
import { useId } from "react";

type DateFieldProps = {
  label: string;
  value: string | null;
  onChange: (value: string | null) => void;
};

export function DateField({ label, value, onChange }: DateFieldProps) {
  const id = useId();

  return (
    <div className={styles.wrapper}>
      <div className={styles.dateHeader}>
        <label htmlFor={id} className={styles.fieldLabel}>{label}</label>
        {value && (
          <button type="button" className={styles.clearDate} onClick={() => onChange(null)}>
            Clear
          </button>
        )}
      </div>
      <input id={id} type="date" value={value ?? ""} onChange={(e) => onChange(e.target.value || null)} />
    </div>
  );
}
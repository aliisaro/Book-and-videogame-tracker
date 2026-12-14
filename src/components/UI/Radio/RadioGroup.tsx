import styles from "./RadioGroup.module.css";

type RadioGroupProps = {
  options: string[];
  current: string;
  onChange:(option: string) => void;
}

export function RadioGroup({options, current, onChange} : RadioGroupProps) {

  return (
    <div className={styles.sections}>
      {options.map((option) => ( 
        <label key={option} className={styles.sectionRadio}>
          <input
            type="radio"
            name="section"
            checked={current === option}
            onChange={() => onChange(option)} 
          />
          <span className={styles.sectionName}>{option}</span>
        </label>
        ))}
    </div>
  );
}
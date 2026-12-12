import styles from "./Button.module.css";

type ButtonProps = {
  type?: "button" | "submit";
  variant?: "default" | "ghost";
  size?: "medium" | "small"
  active?: boolean;
  disabled?: boolean;
  icon?: string;
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  children?: React.ReactNode;
  link?: string;
  className?: string;
}

export function Button({ type, variant = "default", size= "medium", active, disabled, icon, onClick, children, className }: ButtonProps) {
  const classes = `${styles.button} ${styles[variant]} ${styles[size]} ${active ? styles.active : ""} ${className ?? ""}`;

  return (
    <button type={type} onClick={onClick} disabled={disabled} className={classes}>
      <>
        {icon && <img src={icon} alt="icon" />}
        <span>{children}</span>
      </>
    </button>
  );
}
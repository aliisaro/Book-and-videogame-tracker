import styles from "./Button.module.css";

type ButtonProps = {
  type?: "button" | "submit";
  variant?: "default" | "ghost";
  active?: boolean;
  disabled?: boolean;
  icon?: string;
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  children?: React.ReactNode;
  link?: string;
  className?: string;
}

export function Button({ variant = "default", active, disabled, icon, onClick, children, type, className }: ButtonProps) {
  const classes = `${styles.button} ${styles[variant]} ${active ? styles.active : ""} ${className ?? ""}`;

  return (
    <button type={type} onClick={onClick} disabled={disabled} className={classes}>
      <>
        {icon && <img src={icon} alt="icon" />}
        <span>{children}</span>
      </>
    </button>
  );
}
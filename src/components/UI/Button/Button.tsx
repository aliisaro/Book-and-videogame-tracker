import styles from "./Button.module.css";

type ButtonProps = {
  variant?: "default" | "ghost";
  color?: "accent" | "secondary"
  active?: boolean;
  icon?: string;
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  children?: React.ReactNode;
  link?: string;
}

export function Button({ variant = "default", color = "accent", active, icon, onClick, children }: ButtonProps) {
  const classes = `${styles.button} ${styles[variant]} ${styles[color]}  ${active ? styles.active : ""}`;

  return (
    <button onClick={onClick} className={classes}>
      <>
        {icon && <img src={icon} alt="icon" />}
        <span>{children}</span>
      </>
    </button>
  );
}
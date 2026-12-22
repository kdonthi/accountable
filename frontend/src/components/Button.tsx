import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  small?: boolean;
}

export function Button({ variant = "secondary", small, className = "", type = "button", ...rest }: Props) {
  return <button type={type} className={`btn ${variant}${small ? " small" : ""} ${className}`} {...rest} />;
}

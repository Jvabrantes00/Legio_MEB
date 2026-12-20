import type { HTMLAttributes } from "react";

type CardProps = HTMLAttributes<HTMLDivElement> & { grande?: boolean; flutuante?: boolean };
export function Card({ grande = false, flutuante = false, className = "", ...props }: CardProps) {
  return <div {...props} className={`border border-sia-linha bg-sia-branco ${grande ? "rounded-sia-card-g" : "rounded-sia-card"} ${flutuante ? "shadow-flutuante" : ""} ${className}`} />;
}

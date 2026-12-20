import Image from "next/image";

interface SiaSimboloProps {
  variante?: "cor" | "mono-navy" | "negativo";
  tamanho: number;
  label?: string;
}

export function SiaSimbolo({ variante = "cor", tamanho, label }: SiaSimboloProps) {
  return (
    <Image src={`/brand/sia-simbolo-${variante}.svg`} width={tamanho} height={tamanho}
      alt={label ?? ""} aria-hidden={label ? undefined : true} unoptimized />
  );
}

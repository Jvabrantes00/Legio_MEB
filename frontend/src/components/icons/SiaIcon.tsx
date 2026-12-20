import { siaIconPaths, type SiaIconElement, type SiaIconName } from "./sia-icon-paths";

interface SiaIconProps {
  name: SiaIconName;
  ativo?: boolean;
  sobreNavy?: boolean;
  label?: string;
  className?: string;
}

export function SiaIcon({ name, ativo = false, sobreNavy = false, label, className = "h-5 w-5" }: SiaIconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"
      strokeLinecap="round" strokeLinejoin="round" className={className}
      role={label ? "img" : undefined} aria-hidden={label ? undefined : true}>
      {label ? <title>{label}</title> : null}
      {(siaIconPaths[name] as SiaIconElement[]).map((element, index) => {
        const { type, destaque, ...geometry } = element;
        const check = "check" in geometry && geometry.check;
        if ("check" in geometry) delete geometry.check;
        const props = {
          ...geometry,
          fill: destaque && ativo ? (sobreNavy ? "var(--sia-acao-noturno)" : "var(--sia-acao)") : undefined,
          stroke: check && ativo ? "var(--sia-branco)" : undefined,
        };
        if (type === "path") return <path key={index} {...props as React.SVGProps<SVGPathElement>} />;
        if (type === "circle") return <circle key={index} {...props as React.SVGProps<SVGCircleElement>} />;
        return <rect key={index} {...props as React.SVGProps<SVGRectElement>} />;
      })}
    </svg>
  );
}

import { SiaIcon } from "./SiaIcon";

interface EncounterCategoryIconProps {
  className?: string;
  label?: string;
}

export function EncounterCategoryIcon({ className = "h-5 w-5", label }: EncounterCategoryIconProps) {
  return <SiaIcon name="encontros" className={className} label={label} />;
}

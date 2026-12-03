import {
  Compass,
  Cloud,
  FileCheck2,
  Target,
  Link2,
  RefreshCw,
  GraduationCap,
  Landmark,
  Users,
  ShieldAlert,
  Database,
  Trees,
  Scale,
  Leaf,
  type LucideProps,
} from "lucide-react";

const ICON_MAP: Record<string, React.ComponentType<LucideProps>> = {
  Compass,
  Cloud,
  FileCheck2,
  Target,
  Link2,
  RefreshCw,
  GraduationCap,
  Landmark,
  Users,
  ShieldAlert,
  Database,
  Trees,
  Scale,
  Leaf,
};

export function ServiceIcon({
  name,
  className = "w-5 h-5",
}: {
  name: string;
  className?: string;
}) {
  const Icon = ICON_MAP[name] ?? Leaf;
  return <Icon className={className} />;
}

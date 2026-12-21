import {
  Boxes,
  Braces,
  Building2,
  Code2,
  Cpu,
  Database,
  FileCode,
  FileCode2,
  FileText,
  Gauge,
  GitBranch,
  Github,
  KeyRound,
  Layers,
  LayoutDashboard,
  LayoutTemplate,
  MonitorSmartphone,
  MousePointerClick,
  Package,
  Palette,
  PenTool,
  Rocket,
  Route,
  Search,
  Server,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Table2,
  Terminal,
  UserRound,
  Workflow,
  Wrench,
  Atom,
  type LucideIcon,
} from "lucide-react";

const icons: Record<string, LucideIcon> = {
  Atom,
  Boxes,
  Braces,
  Building2,
  Code2,
  Cpu,
  Database,
  FileCode,
  FileCode2,
  FileText,
  Gauge,
  GitBranch,
  Github,
  KeyRound,
  Layers,
  LayoutDashboard,
  LayoutTemplate,
  MonitorSmartphone,
  MousePointerClick,
  Package,
  Palette,
  PenTool,
  Rocket,
  Route,
  Search,
  Server,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Table2,
  Terminal,
  UserRound,
  Workflow,
  Wrench,
};

export const availableIconNames = Object.keys(icons).sort();

export default function ServiceIcon({
  name,
  size = 20,
  className = "",
}: {
  name: string;
  size?: number;
  className?: string;
}) {
  const Icon = icons[name] ?? LayoutTemplate;
  return <Icon size={size} strokeWidth={1.5} className={className} aria-hidden="true" />;
}

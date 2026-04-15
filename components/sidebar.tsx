import Link from "next/link";
import { Activity, Cable, Building2, AlertTriangle, DatabaseZap } from "lucide-react";

const navItems = [
  { href: "/dashboard", label: "儀表板", icon: Activity },
  { href: "/cables", label: "海纜", icon: Cable },
  { href: "/companies", label: "公司", icon: Building2 },
  { href: "/incidents", label: "事件", icon: AlertTriangle },
  { href: "/sources", label: "來源", icon: DatabaseZap }
] as const;

export function Sidebar() {
  return (
    <aside className="hidden w-64 shrink-0 border-r bg-slate-950 text-slate-100 lg:block">
      <div className="p-6">
        <p className="text-xs uppercase tracking-[0.3em] text-slate-400">作業導覽</p>
        <nav className="mt-6 space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-slate-200 transition-colors hover:bg-slate-900"
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}

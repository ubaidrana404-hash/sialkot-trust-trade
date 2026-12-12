import type { LucideIcon } from "lucide-react";

type PortalAction = {
  label: string;
  onClick: () => void;
  icon?: LucideIcon;
};

export function PortalActionToolbar({ actions }: { actions: PortalAction[] }) {
  return (
    <nav aria-label="Portal quick actions" className="mb-5 flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      {actions.map(({ label, onClick, icon: Icon }, index) => (
        <button
          key={label}
          type="button"
          onClick={onClick}
          className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-left text-sm font-semibold text-slate-700 transition hover:border-[#FF6A00] hover:text-[#C94F00] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6A00] dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:text-orange-300"
        >
          <span className="grid size-6 shrink-0 place-items-center rounded-full bg-orange-50 text-xs font-extrabold text-[#C94F00] dark:bg-orange-950 dark:text-orange-300">{index + 1}</span>
          {Icon && <Icon className="size-4" />}
          {label}
        </button>
      ))}
    </nav>
  );
}

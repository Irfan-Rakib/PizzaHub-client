export default function StatCard({ icon: Icon, label, value, hint, accent = "red" }) {
  const accentMap = {
    red: "bg-[#fff0e9] text-[#e63924] dark:bg-[#2f1814] dark:text-[#ff6b57]",
    amber: "bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400",
    green: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400",
    blue: "bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400",
    purple: "bg-purple-50 text-purple-600 dark:bg-purple-950/50 dark:text-purple-400",
  };

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
            {label}
          </p>
          <p className="mt-2 text-3xl font-black text-[var(--foreground)]">
            {value}
          </p>
          {hint && <p className="mt-1 text-xs text-[var(--muted)]">{hint}</p>}
        </div>
        {Icon && (
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${accentMap[accent] || accentMap.red}`}
          >
            <Icon size={22} />
          </div>
        )}
      </div>
    </div>
  );
}


import { Search, Plus, MoreHorizontal } from "lucide-react";

export function PageHeader({ title, description, action, onAction }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold text-white md:text-3xl">{title}</h1>
        <p className="mt-2 text-sm text-gray-400">{description}</p>
      </div>

      {action && (
        <button
          onClick={onAction}
          className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-500"
        >
          <Plus size={18} />
          {action}
        </button>
      )}
    </div>
  );
}

export function StatCard({ title, value, change, icon: Icon }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#151521] p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-400">{title}</p>
        {Icon && (
          <div className="rounded-xl bg-violet-500/15 p-3 text-violet-400">
            <Icon size={20} />
          </div>
        )}
      </div>
      <h2 className="mt-4 text-3xl font-bold text-white">{value}</h2>
      {change && <p className="mt-2 text-xs text-emerald-400">{change}</p>}
    </div>
  );
}

export function Panel({ title, children, action }) {
  return (
    <section className="rounded-2xl border border-white/10 bg-[#151521] p-5">
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 className="font-semibold text-white">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function SearchBox({ value, onChange, placeholder = "Search..." }) {
  return (
    <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#151521] px-4 py-3">
      <Search size={18} className="text-gray-500" />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-transparent text-sm text-white outline-none placeholder:text-gray-500"
      />
    </div>
  );
}

export function StatusBadge({ status }) {
  const styles = {
    Active: "bg-emerald-500/10 text-emerald-400",
    Published: "bg-emerald-500/10 text-emerald-400",
    Completed: "bg-emerald-500/10 text-emerald-400",
    Draft: "bg-yellow-500/10 text-yellow-400",
    Pending: "bg-yellow-500/10 text-yellow-400",
    Blocked: "bg-red-500/10 text-red-400",
    Inactive: "bg-gray-500/10 text-gray-400",
  };

  return (
    <span className={`rounded-full px-3 py-1 text-xs font-medium ${styles[status] || "bg-gray-500/10 text-gray-400"}`}>
      {status}
    </span>
  );
}

export function Table({ headers, children }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[650px] text-left text-sm">
        <thead>
          <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-gray-500">
            {headers.map((header) => (
              <th key={header} className="px-4 py-4 font-medium">{header}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">{children}</tbody>
      </table>
    </div>
  );
}

export function TableActions({ onEdit, onDelete }) {
  return (
    <div className="flex items-center gap-2">
      {onEdit && (
        <button onClick={onEdit} className="rounded-lg px-3 py-2 text-xs text-violet-400 hover:bg-violet-500/10">
          Edit
        </button>
      )}
      {onDelete && (
        <button onClick={onDelete} className="rounded-lg px-3 py-2 text-xs text-red-400 hover:bg-red-500/10">
          Delete
        </button>
      )}
    </div>
  );
}

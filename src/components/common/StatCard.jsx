export default function StatCard({ label, value, detail, icon: Icon, accent = 'blue' }) {
  return (
    <section className="stat-card">
      <div className="flex items-start justify-between">
        <div>
          <p className="stat-label">{label}</p>
          <p className="mt-3 text-[32px] font-semibold leading-none tracking-tight text-slate-50">{value}</p>
        </div>
        <span className={`stat-icon stat-icon-${accent}`}>
          {Icon && <Icon size={18} strokeWidth={1.8} />}
        </span>
      </div>
      <p className="mt-4 text-xs text-slate-500">{detail}</p>
    </section>
  )
}

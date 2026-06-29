export default function KpiCard({ title, value, subtitle }) {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-white p-5 shadow-sm border border-slate-200">
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#F7C600] via-[#F7C600] to-[#E7334B]" />
      <p className="text-sm text-slate-500">{title}</p>
      <p className="mt-2 text-3xl font-semibold text-slate-950">{value}</p>
      {subtitle ? <p className="mt-1 text-xs text-slate-500">{subtitle}</p> : null}
    </div>
  );
}

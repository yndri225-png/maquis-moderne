export default function AdminLoading() {
  return (
    <div className="space-y-6 animate-pulse" aria-busy="true" aria-label="Chargement">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="h-7 w-56 rounded-lg bg-[#2A2420]/10" />
          <div className="h-4 w-72 rounded-lg bg-[#2A2420]/5" />
        </div>
        <div className="h-10 w-36 rounded-xl bg-[#E8792B]/20" />
      </div>

      <div className="grid gap-3">
        {[1, 2, 3, 4, 5].map((n) => (
          <div
            key={n}
            className="h-20 rounded-2xl border border-[#2A2420]/10 bg-white/80 p-4"
          />
        ))}
      </div>
    </div>
  );
}

export default function Loading() {
  return (
    <div
      className="min-h-screen bg-[#F1F5F9] pt-36 pb-20 px-6 sm:px-8"
      aria-busy="true"
      aria-live="polite"
    >
      <div className="mx-auto max-w-7xl space-y-8 animate-pulse">
        <div className="space-y-3 max-w-xl">
          <div className="h-6 w-32 rounded-full bg-slate-200" />
          <div className="h-12 w-3/4 rounded-2xl bg-slate-200" />
          <div className="h-4 w-full rounded-full bg-slate-200/80" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="rounded-2xl bg-white p-3 border border-slate-200/70 space-y-4"
            >
              <div className="aspect-[16/11] rounded-xl bg-slate-200" />
              <div className="space-y-2 px-1 pb-2">
                <div className="h-3 w-1/2 rounded-full bg-slate-200" />
                <div className="h-5 w-4/5 rounded-full bg-slate-200" />
                <div className="h-3 w-full rounded-full bg-slate-200/80" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

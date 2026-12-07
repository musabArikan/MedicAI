export const DoctorCardSkeleton = ({ count = 8 }) => (
  <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
    {Array.from({ length: count }).map((_, idx) => (
      <div
        key={idx}
        className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden animate-pulse"
      >
        <div className="aspect-[4/3] bg-slate-200/70" />
        <div className="p-4 space-y-3">
          <div className="h-4 w-24 bg-slate-200 rounded-full" />
          <div className="h-5 w-3/4 bg-slate-200 rounded" />
          <div className="h-4 w-1/2 bg-slate-100 rounded" />
          <div className="pt-2 border-t border-slate-100 flex justify-between">
            <div className="h-4 w-16 bg-slate-100 rounded" />
            <div className="h-4 w-12 bg-slate-200 rounded" />
          </div>
        </div>
      </div>
    ))}
  </div>
);

export const AppointmentDetailSkeleton = () => (
  <div className="py-6 animate-pulse space-y-8">
    <div className="flex flex-col md:flex-row gap-6">
      <div className="w-full md:w-72 h-72 rounded-2xl bg-slate-200" />
      <div className="flex-1 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="h-7 w-56 bg-slate-200 rounded" />
        <div className="h-4 w-44 bg-slate-100 rounded" />
        <div className="space-y-2 pt-2">
          <div className="h-4 w-full bg-slate-100 rounded" />
          <div className="h-4 w-5/6 bg-slate-100 rounded" />
        </div>
        <div className="h-6 w-36 bg-slate-200 rounded pt-2" />
      </div>
    </div>
    <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
      <div className="h-5 w-32 bg-slate-200 rounded" />
      <div className="flex gap-3">
        {Array.from({ length: 7 }).map((_, i) => (
          <div key={i} className="w-16 h-20 rounded-2xl bg-slate-200 shrink-0" />
        ))}
      </div>
      <div className="flex gap-2.5 flex-wrap">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="w-20 h-9 rounded-full bg-slate-100" />
        ))}
      </div>
    </div>
  </div>
);

export const AppointmentRowSkeleton = ({ count = 3 }) => (
  <div className="space-y-4">
    {Array.from({ length: count }).map((_, idx) => (
      <div
        key={idx}
        className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col sm:flex-row gap-5 animate-pulse"
      >
        <div className="w-24 h-24 rounded-xl bg-slate-200 shrink-0" />
        <div className="flex-1 space-y-2.5">
          <div className="h-5 w-48 bg-slate-200 rounded" />
          <div className="h-4 w-32 bg-slate-100 rounded" />
          <div className="h-4 w-64 bg-slate-100 rounded" />
        </div>
        <div className="flex flex-col justify-end gap-2 sm:w-44">
          <div className="h-9 w-full bg-slate-200 rounded-xl" />
          <div className="h-9 w-full bg-slate-100 rounded-xl" />
        </div>
      </div>
    ))}
  </div>
);

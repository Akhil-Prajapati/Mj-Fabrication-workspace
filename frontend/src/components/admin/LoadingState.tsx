import { Skeleton } from "@/components/ui/skeleton";

export const KpiGridSkeleton = ({ count = 4 }: { count?: number }) => (
  <div
    className={`grid grid-cols-1 sm:grid-cols-2 ${
      count === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4"
    } gap-4`}
  >
    {Array.from({ length: count }).map((_, idx) => (
      <div
        key={idx}
        className="rounded-xl border border-border bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-2.5 flex-1">
            <Skeleton className="h-3.5 w-24 rounded-md" />
            <Skeleton className="h-7 w-32 rounded-md" />
            <Skeleton className="h-3 w-28 rounded-md" />
          </div>
          <Skeleton className="h-9 w-9 rounded-lg shrink-0" />
        </div>
      </div>
    ))}
  </div>
);

export const TableRowsSkeleton = ({
  rows = 5,
  cols = 6,
}: {
  rows?: number;
  cols?: number;
}) => (
  <>
    {Array.from({ length: rows }).map((_, rIdx) => (
      <tr key={rIdx} className="border-b border-[#EEF0F3] last:border-b-0">
        {Array.from({ length: cols }).map((__, cIdx) => (
          <td key={cIdx} className="px-4 py-3.5">
            <Skeleton
              className={`h-4 rounded-md ${
                cIdx === 0 ? "w-28" : cIdx === cols - 1 ? "w-16 ml-auto" : "w-20"
              }`}
            />
          </td>
        ))}
      </tr>
    ))}
  </>
);

export const CardGridSkeleton = ({ count = 4 }: { count?: number }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
    {Array.from({ length: count }).map((_, idx) => (
      <div
        key={idx}
        className="rounded-xl border border-border bg-white p-5 space-y-3 shadow-[0_1px_2px_rgba(16,24,40,0.04)]"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 flex-1">
            <Skeleton className="h-9 w-9 rounded-full shrink-0" />
            <div className="space-y-1.5 flex-1">
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-3 w-48" />
            </div>
          </div>
          <Skeleton className="h-5 w-16 rounded-full" />
        </div>
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-2/3" />
        <div className="pt-3 border-t border-[#EEF0F3] flex justify-between items-center">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-8 w-36 rounded-lg" />
        </div>
      </div>
    ))}
  </div>
);

export const DashboardSkeleton = () => (
  <div className="space-y-6">
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
      <div className="space-y-2">
        <Skeleton className="h-7 w-64" />
        <Skeleton className="h-4 w-80" />
      </div>
      <div className="flex gap-2">
        <Skeleton className="h-9 w-28 rounded-lg" />
        <Skeleton className="h-9 w-32 rounded-lg" />
      </div>
    </div>
    <KpiGridSkeleton count={4} />
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
      <div className="xl:col-span-8 space-y-5">
        <div className="rounded-xl border border-border bg-white p-5">
          <Skeleton className="h-5 w-48 mb-4" />
          <Skeleton className="h-[260px] w-full rounded-lg" />
        </div>
        <div className="rounded-xl border border-border bg-white p-5">
          <Skeleton className="h-5 w-40 mb-4" />
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full rounded-lg" />
            ))}
          </div>
        </div>
      </div>
      <div className="xl:col-span-4 space-y-5">
        <div className="rounded-xl border border-border bg-white p-5 space-y-3">
          <Skeleton className="h-5 w-36" />
          <Skeleton className="h-16 w-full rounded-lg" />
          <Skeleton className="h-16 w-full rounded-lg" />
        </div>
        <div className="rounded-xl border border-border bg-white p-5 space-y-3">
          <Skeleton className="h-5 w-36" />
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-14 w-full rounded-lg" />
          ))}
        </div>
      </div>
    </div>
  </div>
);

export const FormSkeleton = () => (
  <div className="space-y-5">
    <div className="space-y-2">
      <Skeleton className="h-7 w-48" />
      <Skeleton className="h-4 w-72" />
    </div>
    <div className="rounded-xl border border-border bg-white p-6 space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="space-y-1.5">
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="h-10 w-full rounded-lg" />
          </div>
        ))}
      </div>
    </div>
  </div>
);

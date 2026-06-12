// Animated skeleton primitives
function Bone({ className = '' }) {
  return <div className={`animate-pulse rounded-md bg-muted/40 ${className}`} />;
}

// 6-card grid skeleton (Browse Assets page)
export function SkeletonAssetGrid() {
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="rounded-xl border border-border/40 overflow-hidden bg-card/60">
          <Bone className="aspect-video w-full rounded-none" />
          <div className="p-4 space-y-3">
            <div className="flex gap-2">
              <Bone className="h-5 w-16" />
              <Bone className="h-5 w-20" />
            </div>
            <Bone className="h-5 w-3/4" />
            <Bone className="h-3 w-full" />
            <Bone className="h-3 w-2/3" />
            <Bone className="h-1.5 w-full mt-2" />
            <Bone className="h-9 w-full mt-2" />
          </div>
        </div>
      ))}
    </div>
  );
}

// Table rows skeleton (Bookings / Audit pages)
export function SkeletonTable({ rows = 6, cols = 5 }) {
  return (
    <div className="divide-y divide-border/40">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 px-4 py-3">
          {Array.from({ length: cols }).map((_, j) => (
            <Bone key={j} className={`h-4 ${j === 0 ? 'w-32' : j === cols - 1 ? 'w-16' : 'flex-1'}`} />
          ))}
        </div>
      ))}
    </div>
  );
}

// Stat cards skeleton (Dashboard home / Admin home)
export function SkeletonStatCards({ count = 4 }) {
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="rounded-xl border border-border/40 bg-card/60 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <Bone className="h-4 w-24" />
            <Bone className="h-8 w-8 rounded-lg" />
          </div>
          <Bone className="h-8 w-16" />
          <Bone className="h-3 w-28" />
        </div>
      ))}
    </div>
  );
}

// Single asset detail skeleton
export function SkeletonAssetDetail() {
  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <div className="space-y-4">
        <Bone className="aspect-video w-full rounded-lg" />
        <div className="flex gap-2"><Bone className="h-5 w-16" /><Bone className="h-5 w-20" /></div>
        <Bone className="h-8 w-2/3" />
        <Bone className="h-4 w-full" />
        <Bone className="h-4 w-4/5" />
      </div>
      <div className="rounded-xl border border-border/40 bg-card/60 p-6 space-y-4 h-fit">
        <Bone className="h-6 w-40" />
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="space-y-2">
            <Bone className="h-3 w-20" />
            <Bone className="h-9 w-full" />
          </div>
        ))}
        <Bone className="h-10 w-full mt-2" />
      </div>
    </div>
  );
}
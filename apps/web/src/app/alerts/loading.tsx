export default function Loading() {
  return (
    <div
      aria-busy="true"
      aria-label="Load ho raha hai"
      className="w-full max-w-[1140px] mx-auto px-4 md:px-8 py-6 flex flex-col gap-4 min-h-[calc(100dvh-3.5rem)]"
      role="status"
    >
      <div className="h-8 w-2/3 max-w-md rounded-lg bg-surface-container-low" />
      <div className="h-4 w-1/3 max-w-xs rounded-lg bg-surface-container-low" />
      <div className="border-t border-outline-variant">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="py-4 border-b border-outline-variant flex flex-col gap-2">
            <div className="h-4 w-1/4 rounded-lg bg-surface-container-low" />
            <div className="h-5 w-3/4 rounded-lg bg-surface-container-low" />
            <div className="h-4 w-1/2 rounded-lg bg-surface-container-low" />
          </div>
        ))}
      </div>
      <span className="sr-only">Listings load ho rahi hain…</span>
    </div>
  );
}

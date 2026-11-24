export default function ShopLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="h-3 w-24 rounded bg-sand" />
      <div className="mt-4 h-12 w-72 rounded bg-sand" />
      <div className="mt-6 h-16 rounded-[20px] border border-sand bg-card" />
      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div key={index} className="overflow-hidden rounded-[20px] border border-sand bg-card">
            <div className="aspect-[4/5] animate-pulse bg-sand" />
            <div className="space-y-2 p-4">
              <div className="h-4 w-3/4 rounded bg-sand" />
              <div className="h-4 w-1/2 rounded bg-sand" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

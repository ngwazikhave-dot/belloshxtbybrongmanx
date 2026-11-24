export default function ProductLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="aspect-[4/5] animate-pulse rounded-[20px] bg-sand" />
        <div className="space-y-4 py-2">
          <div className="h-3 w-24 rounded bg-sand" />
          <div className="h-12 w-4/5 rounded bg-sand" />
          <div className="h-6 w-40 rounded bg-sand" />
          <div className="h-24 w-full rounded bg-sand" />
          <div className="h-12 w-full rounded-full bg-sand" />
        </div>
      </div>
    </div>
  );
}

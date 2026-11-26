export default function ProductLoading() {
  return (
    <div className="mx-auto max-w-[1600px] px-4 pb-24 pt-2 sm:px-8 lg:pb-16">
      <div className="grid gap-8 lg:grid-cols-[58fr_42fr] lg:gap-10">
        <div className="mx-auto aspect-[4/5] w-full max-w-[900px] animate-pulse bg-sand/60 lg:aspect-[3/4]" />
        <div className="mx-auto w-full max-w-[420px] space-y-4 py-2 lg:mx-0">
          <div className="h-3 w-20 bg-sand" />
          <div className="h-12 w-4/5 bg-sand" />
          <div className="h-5 w-32 bg-sand" />
          <div className="flex gap-2 pt-4">
            <div className="h-12 w-12 bg-sand" />
            <div className="h-12 w-12 bg-sand" />
            <div className="h-12 w-12 bg-sand" />
          </div>
          <div className="grid grid-cols-[116px_1fr] gap-3 pt-4">
            <div className="h-12 bg-sand" />
            <div className="h-12 bg-sand" />
          </div>
        </div>
      </div>
    </div>
  );
}

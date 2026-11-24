import Link from "next/link";

export default function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center bg-paper px-4">
      <div className="max-w-md text-center">
        <p className="font-display text-6xl">404</p>
        <h1 className="mt-3 font-display text-4xl">That find is not on the floor.</h1>
        <p className="mt-3 text-stone">The page may have sold, moved, or never existed. The shop is still open.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/shop" className="rounded-full bg-ink px-5 py-3 text-sm font-semibold text-paper">Shop the edit</Link>
          <Link href="/" className="rounded-full border border-ink px-5 py-3 text-sm font-semibold">Home</Link>
        </div>
      </div>
    </div>
  );
}

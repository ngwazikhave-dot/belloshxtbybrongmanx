import NotFound from "@/app/not-found";

export const metadata = { robots: { index: false, follow: false } };

export default function NotFoundRoute() {
  return <NotFound />;
}

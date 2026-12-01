import { adminGetSlides } from "@/lib/admin-data";
import { HomepageManager } from "@/components/admin/homepage-manager";

export const metadata = { title: "Homepage" };

export default async function AdminHomepagePage() {
  const slides = await adminGetSlides();
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold tracking-[.18em] text-brass">HOMEPAGE</p>
        <h1 className="mt-1 font-display text-4xl">Homepage campaigns.</h1>
        <p className="mt-2 max-w-2xl text-sm text-stone">
          Edit campaign imagery, copy and links here. Active Hero slides appear in the homepage carousel; the first active Closing campaign appears at the bottom. Upload a dedicated wide image, not a full-size product photo.
        </p>
      </div>
      <HomepageManager slides={slides} />
    </div>
  );
}

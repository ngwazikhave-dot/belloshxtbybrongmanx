import type { HomepageSlide, StoreSettings } from "@/lib/catalog-types";
import { HomepageHero } from "@/components/store/homepage-hero";

export function LandingStage({ settings, slides }: { settings: StoreSettings; slides: HomepageSlide[] }) {
  return <HomepageHero settings={settings} slides={slides} />;
}

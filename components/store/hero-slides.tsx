import Image from "next/image";
import Link from "next/link";
import type { HomepageSlide } from "@/lib/catalog-types";
import { FlexCarousel } from "@/components/store/flex-carousel";

export function HeroSlides({ slides }: { slides: HomepageSlide[] }) {
  if (!slides.length) return null;

  if (slides.length === 1) {
    const slide = slides[0];
    const image = (
      <div className="relative h-[480px] w-full overflow-hidden sm:h-[560px]">
        <Image src={slide.image_url} alt={slide.alt} fill priority sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/10 to-transparent" />
        {slide.title || slide.subtitle ? (
          <div className="absolute inset-x-0 bottom-0 p-6 text-paper sm:p-10">
            {slide.title ? <p className="font-display text-3xl sm:text-4xl">{slide.title}</p> : null}
            {slide.subtitle ? <p className="mt-2 max-w-lg text-sm text-paper/80">{slide.subtitle}</p> : null}
          </div>
        ) : null}
      </div>
    );
    return <div className="relative">{slide.href ? <Link href={slide.href} className="block">{image}</Link> : image}</div>;
  }

  return <FlexCarousel items={slides} preset="liquid" intro="rise" cardHeight={480} gap={16} squeeze={0.86} captions autoplay={false} captureWheel={false} dispersion={1} />;
}

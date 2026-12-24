import Image from "next/image";
import HeroIntro from "@/components/hero-intro";

export default function HeroSection({ imageUrl }: { imageUrl?: string | null }) {
  return (
    <section className="w-full">
      <HeroIntro>
        <Image
          data-animate
          src={imageUrl || "/bg.png"}
          alt="FDSA campus and students"
          width={1920}
          height={1240}
          sizes="(max-width: 767px) 160vw, 100vw"
          quality={90}
          loading="eager"
          fetchPriority="high"
          // Phones: a taller 16:9 frame that trims the sides. md and up: full picture.
          className="aspect-[16/9] w-full object-cover md:aspect-[auto_1920/1240] md:h-auto"
        />
      </HeroIntro>
    </section>
  );
}
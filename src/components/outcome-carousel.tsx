"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

export default function OutcomeCarousel({ photos, alt }: { photos: string[]; alt: string }) {
  const count = photos.length;
  const [step, setStep] = useState(0);
  const [animate, setAnimate] = useState(true);
  // A copy of the first photo sits at the end, so the loop keeps sliding forward.
  const slides = count > 1 ? [...photos, photos[0]] : photos;
  const current = step % count;

  useEffect(() => {
    if (count < 2) return;
    const timer = setInterval(() => {
      setAnimate(true);
      setStep((s) => (s >= count ? 1 : s + 1));
    }, 5000);
    return () => clearInterval(timer);
  }, [count]);

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={alt}
      className="relative aspect-[4/3] w-full overflow-hidden bg-ink/5"
    >
      <div
        className={`flex h-full ${animate ? "transition-transform duration-1000 ease-in-out" : ""}`}
        style={{ transform: `translateX(-${step * 100}%)` }}
        onTransitionEnd={(event) => {
          // After sliding onto the copy, jump back to the real first photo unseen.
          if (event.target === event.currentTarget && step >= count) {
            setAnimate(false);
            setStep(0);
          }
        }}
      >
        {slides.map((src, i) => (
          <div key={i} className="relative h-full w-full shrink-0" aria-hidden={i !== step}>
            <Image
              src={src}
              alt={`${alt} ${(i % count) + 1} of ${count}`}
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              loading="eager"
              className="object-cover"
            />
          </div>
        ))}
      </div>

      {/* Indicators only: they show how many photos there are and which one is showing. */}
      {count > 1 && (
        <div aria-hidden className="absolute inset-x-0 bottom-3 flex justify-center gap-2">
          {photos.map((src, i) => (
            <span
              key={src}
              className={`h-2.5 w-2.5 rounded-full shadow transition-colors duration-500 ${
                i === current ? "bg-brass" : "bg-parchment/80"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

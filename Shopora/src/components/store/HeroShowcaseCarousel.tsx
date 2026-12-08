"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

export interface HeroSlide {
  id: string;
  badge: string;
  title: string;
  price?: number;
  href: string;
  image: string;
}

interface HeroShowcaseCarouselProps {
  slides: HeroSlide[];
}

export function HeroShowcaseCarousel({ slides }: HeroShowcaseCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartXRef = useRef<number | null>(null);

  const count = slides.length;

  useEffect(() => {
    if (count <= 1 || isPaused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, 3500);
    return () => clearInterval(timer);
  }, [count, isPaused]);

  if (count === 0) return null;

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + count) % count);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % count);
  };

  return (
    <div
      className="group relative mx-auto aspect-square max-w-md overflow-hidden rounded-3xl border border-white/15 bg-slate-900 shadow-2xl select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={(e) => {
        touchStartXRef.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchStartXRef.current === null) return;
        const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
        const diff = touchStartXRef.current - endX;
        touchStartXRef.current = null;
        if (Math.abs(diff) > 40) {
          if (diff > 0) handleNext();
          else handlePrev();
        }
      }}
    >
      {/* Horizontal Scrolling Slide Track */}
      <div
        className="flex h-full transition-transform duration-500 ease-out"
        style={{ transform: `translateX(-${activeIndex * 100}%)` }}
      >
        {slides.map((slide, idx) => (
          <Link
            key={slide.id}
            href={slide.href}
            aria-label={slide.title}
            className="relative block h-full w-full shrink-0"
          >
            <Image
              src={slide.image}
              alt={slide.title}
              fill
              priority={idx === 0}
              sizes="(max-width: 1024px) 100vw, 450px"
              className="object-cover"
            />
          </Link>
        ))}
      </div>

      {/* Prev / Next Scroll Buttons */}
      {count > 1 && (
        <>
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous featured product"
            className="absolute left-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-slate-900/60 text-white backdrop-blur-md transition-all hover:bg-slate-900/90 sm:opacity-0 sm:group-hover:opacity-100 cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label="Next featured product"
            className="absolute right-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-slate-900/60 text-white backdrop-blur-md transition-all hover:bg-slate-900/90 sm:opacity-0 sm:group-hover:opacity-100 cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </>
      )}
    </div>
  );
}

import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface RatingStarsProps {
  rating: number;
  max?: number;
  size?: "sm" | "md" | "lg";
  interactive?: boolean;
  onSelect?: (value: number) => void;
}

export function RatingStars({
  rating,
  max = 5,
  size = "sm",
  interactive = false,
  onSelect,
}: RatingStarsProps) {
  const sizeClass =
    size === "lg" ? "h-5 w-5" : size === "md" ? "h-4 w-4" : "h-3.5 w-3.5";

  return (
    <div
      className="inline-flex items-center gap-0.5"
      aria-label={`Rated ${rating} out of ${max} stars`}
    >
      {Array.from({ length: max }).map((_, idx) => {
        const starVal = idx + 1;
        const filled = starVal <= Math.round(rating);

        if (interactive && onSelect) {
          return (
            <button
              key={starVal}
              type="button"
              onClick={() => onSelect(starVal)}
              aria-label={`Rate ${starVal} stars`}
              className="rounded p-0.5 transition-transform hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer"
            >
              <Star
                className={cn(
                  sizeClass,
                  filled
                    ? "fill-amber-400 text-amber-400"
                    : "fill-slate-100 text-slate-300"
                )}
              />
            </button>
          );
        }

        return (
          <Star
            key={starVal}
            className={cn(
              sizeClass,
              filled
                ? "fill-amber-400 text-amber-400"
                : "fill-slate-100 text-slate-300"
            )}
          />
        );
      })}
    </div>
  );
}

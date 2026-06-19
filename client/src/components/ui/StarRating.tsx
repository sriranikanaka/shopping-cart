import { Star } from "lucide-react";

interface Props { rating: number; size?: number; showCount?: boolean; count?: number }

export function StarRating({ rating, size = 14, showCount, count }: Props) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          size={size}
          className={s <= Math.round(rating) ? "fill-amber-400 text-amber-400" : "text-slate-300"}
        />
      ))}
      {showCount && count !== undefined && (
        <span className="text-xs text-slate-500 ml-1">({count})</span>
      )}
    </div>
  );
}

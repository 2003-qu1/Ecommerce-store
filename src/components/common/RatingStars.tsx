import { Star } from 'lucide-react';

interface RatingStarsProps {
  rating: number;
  count?: number;
  size?: 'sm' | 'md';
}

export function RatingStars({ rating, count, size = 'sm' }: RatingStarsProps) {
  const iconClass = size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4';
  const rounded = Math.round(rating);

  return (
    <div className="inline-flex items-center gap-1.5">
      <div className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
        {[1, 2, 3, 4, 5].map((index) => (
          <Star
            key={index}
            className={`${iconClass} ${
              index <= rounded
                ? 'fill-accent text-accent'
                : 'fill-sand text-sand-dark'
            }`}
          />
        ))}
      </div>
      <span className="text-xs font-medium text-muted tabular-nums">
        {rating.toFixed(1)}
        {count !== undefined ? ` (${count})` : ''}
      </span>
    </div>
  );
}

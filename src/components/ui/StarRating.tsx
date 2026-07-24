import { Star, StarHalf } from 'lucide-react';
import { Icon } from './Icon';
import type { IconSize } from './Icon';
import { Text } from './Text';
import './StarRating.css';

export interface StarRatingProps {
  rating: number;
  reviewCount?: number;
  size?: IconSize;
  /** Show the numeric rating and review count beside the stars. Default true. */
  showCount?: boolean;
}

/**
 * Five-star rating rendered with lucide star icons. A partial star (remainder
 * ≥ 0.5) overlays a filled `StarHalf` on an empty `Star` so the right-half
 * outline stays visible, avoiding clip-path math at any icon size.
 */
export function StarRating({ rating, reviewCount, size = 'sm', showCount = true }: StarRatingProps) {
  const full = Math.floor(rating);
  const half = rating - full >= 0.5;
  const empty = 5 - full - (half ? 1 : 0);

  return (
    <div className="ui-star-rating">
      <span className="ui-star-rating-stars">
        {Array.from({ length: full }).map((_, i) => (
          <Icon key={`full-${i}`} icon={Star} size={size} tone="star" filled />
        ))}
        {half && (
          <span className="ui-star-rating-half">
            <Icon icon={Star} size={size} tone="star" />
            <Icon className="ui-star-rating-half-fill" icon={StarHalf} size={size} tone="star" filled />
          </span>
        )}
        {Array.from({ length: empty }).map((_, i) => (
          <Icon key={`empty-${i}`} icon={Star} size={size} tone="star" />
        ))}
      </span>
      {showCount && (
        <Text as="span" variant="caption" tone="muted">
          {rating.toFixed(1)}{reviewCount ? ` (${reviewCount.toLocaleString()})` : ''}
        </Text>
      )}
    </div>
  );
}

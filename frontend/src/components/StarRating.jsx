import { Star } from 'lucide-react';

export default function StarRating({ value = 0, onChange, size = 18 }) {
  const interactive = typeof onChange === 'function';

  return (
    <div className="star-group" role={interactive ? 'radiogroup' : undefined} aria-label="Rating">
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= Math.round(value);
        if (!interactive) {
          return (
            <Star
              key={star}
              size={size}
              fill={filled ? '#f59e0b' : 'none'}
              color={filled ? '#f59e0b' : '#cbd5e1'}
            />
          );
        }
        return (
          <button
            key={star}
            type="button"
            className={`star-btn ${filled ? 'filled' : ''}`}
            onClick={() => onChange(star)}
            aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
          >
            <Star size={size} fill={filled ? '#f59e0b' : 'none'} />
          </button>
        );
      })}
    </div>
  );
}

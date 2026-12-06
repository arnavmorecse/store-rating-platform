// Read-only stars for an average, e.g. 3.5 -> ★★★⯪☆ (rounded to the nearest half).
export function StarDisplay({ value, count }) {
  if (value === null || value === undefined) {
    return <span className="muted">No ratings yet</span>;
  }
  const rounded = Math.round(value * 2) / 2;
  return (
    <span className="star-display" title={`${value} out of 5`}>
      <span className="stars" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((n) => (
          <span key={n} className={n <= rounded ? 'on' : n - 0.5 === rounded ? 'half' : ''}>
            ★
          </span>
        ))}
      </span>
      <span className="star-value">{Number(value).toFixed(1)}</span>
      {count !== undefined && <span className="muted"> ({count})</span>}
    </span>
  );
}

// Clickable 1-5 picker. Arrow keys work because these are real radio inputs.
export function StarPicker({ value, onChange, name, disabled }) {
  return (
    <div className="star-picker" role="radiogroup" aria-label="Your rating">
      {[1, 2, 3, 4, 5].map((n) => (
        <label key={n} className={n <= (value || 0) ? 'on' : ''} title={`${n} star${n > 1 ? 's' : ''}`}>
          <input
            type="radio"
            name={name}
            value={n}
            checked={value === n}
            disabled={disabled}
            onChange={() => onChange(n)}
          />
          <span aria-hidden="true">★</span>
          <span className="sr-only">{n} stars</span>
        </label>
      ))}
    </div>
  );
}

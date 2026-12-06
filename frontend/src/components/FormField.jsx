// Label + input/textarea/select + error message, wired for screen readers.
export default function FormField({ label, name, error, as = 'input', maxCount, value, children, ...props }) {
  const Tag = as;
  const id = `field-${name}`;
  const count = typeof value === 'string' ? value.trim().length : 0;
  return (
    <div className={`field ${error ? 'has-error' : ''}`}>
      <div className="field-label">
        <label htmlFor={id}>{label}</label>
        {maxCount && (
          <span className={`counter ${count > maxCount ? 'over' : ''}`}>
            {count}/{maxCount}
          </span>
        )}
      </div>
      <Tag
        id={id}
        name={name}
        value={value}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        {...props}
      >
        {children}
      </Tag>
      {error && (
        <p className="field-error" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}

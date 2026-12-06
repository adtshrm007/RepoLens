import Button from "./Button.jsx";

export function ErrorState({
  title = "Something went wrong",
  message = "We couldn't load this data. Please try again.",
  onRetry,
  action,
  className = "",
}) {
  return (
    <div
      role="alert"
      className={`flex flex-col items-center justify-center text-center py-10 px-6 border border-[var(--danger-border)] rounded-[var(--radius-lg)] bg-[var(--danger-bg)] ${className}`}
    >
      <div className="w-9 h-9 rounded-[var(--radius-md)] bg-[var(--surface-1)] border border-[var(--danger-border)] flex items-center justify-center text-[var(--danger)] mb-3">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
        </svg>
      </div>
      <h3 className="font-display text-sm font-bold text-[var(--text-primary)] m-0">
        {title}
      </h3>
      {message && (
        <p className="font-sans text-xs text-[var(--text-secondary)] mt-1 mb-0 max-w-md leading-relaxed">
          {message}
        </p>
      )}
      {(onRetry || action) && (
        <div className="mt-4 flex items-center gap-2">
          {onRetry && (
            <Button variant="secondary" size="sm" onClick={onRetry}>
              Retry
            </Button>
          )}
          {action}
        </div>
      )}
    </div>
  );
}

export default ErrorState;

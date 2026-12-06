export function LoadingState({ message = "Loading…" }) {
  return <div className="state-box"><span className="spinner" />{message}</div>;
}

export function ErrorState({ error, onRetry }) {
  return (
    <div className="notice notice-error" role="alert">
      <span>{error?.message || "Unable to load this page."}</span>
      {onRetry && <button className="text-button" onClick={onRetry}>Try again</button>}
    </div>
  );
}

export function EmptyState({ children }) {
  return <div className="empty-state"><span className="empty-icon">✳</span><p>{children}</p></div>;
}

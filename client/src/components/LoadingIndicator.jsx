export default function LoadingIndicator({ message = 'Loading...' }) {
  return (
    <div className="loading-state" role="status" aria-live="polite">
      {message}
    </div>
  );
}

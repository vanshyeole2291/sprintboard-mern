export default function EmptyState({ title, description, action }) {
  return (
    <div className="empty-state">
      <h3 style={{ color: 'var(--text-navy)', marginBottom: '6px', fontSize: '16px' }}>{title}</h3>
      {description && <p style={{ fontSize: '14px', marginBottom: action ? '14px' : 0 }}>{description}</p>}
      {action}
    </div>
  );
}

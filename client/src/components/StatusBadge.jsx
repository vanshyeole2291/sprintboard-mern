const STATUS_CLASS = {
  'To Do': 'badge-todo',
  'In Progress': 'badge-progress',
  Completed: 'badge-completed',
};

export default function StatusBadge({ status }) {
  return <span className={`badge ${STATUS_CLASS[status] || 'badge-todo'}`}>{status}</span>;
}

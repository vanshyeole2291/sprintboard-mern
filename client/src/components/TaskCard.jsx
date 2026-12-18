import { Pencil, Trash2 } from 'lucide-react';
import PriorityBadge from './PriorityBadge';
import StatusBadge from './StatusBadge';

const STATUSES = ['To Do', 'In Progress', 'Completed'];

export default function TaskCard({ task, onStatusChange, onEdit, onDelete }) {
  const isOverdue =
    task.dueDate && task.status !== 'Completed' && new Date(task.dueDate) < new Date();

  return (
    <div className="card" style={{ padding: '14px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
        <h4 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-navy)' }}>{task.title}</h4>
        <PriorityBadge priority={task.priority} />
      </div>

      {task.description && (
        <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{task.description}</p>
      )}

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center', fontSize: '12px', color: 'var(--text-light)' }}>
        {task.project?.name && <span>Project: {task.project.name}</span>}
        {task.dueDate && (
          <span style={{ color: isOverdue ? 'var(--danger)' : 'inherit', fontWeight: isOverdue ? 600 : 400 }}>
            Due: {new Date(task.dueDate).toLocaleDateString()}
            {isOverdue ? ' (Overdue)' : ''}
          </span>
        )}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
        {onStatusChange ? (
          <select
            aria-label={`Change status for ${task.title}`}
            className="form-control"
            style={{ padding: '4px 8px', fontSize: '12px', width: 'auto' }}
            value={task.status}
            onChange={(e) => onStatusChange(task._id, e.target.value)}
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        ) : (
          <StatusBadge status={task.status} />
        )}

        <div style={{ display: 'flex', gap: '6px' }}>
          {onEdit && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onEdit(task)}
              aria-label={`Edit ${task.title}`}
            >
              <Pencil size={13} />
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onDelete(task)}
              aria-label={`Delete ${task.title}`}
            >
              <Trash2 size={13} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

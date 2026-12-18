import { Link } from 'react-router-dom';
import { Pencil, Trash2 } from 'lucide-react';

export default function ProjectCard({ project, onEdit, onDelete }) {
  const created = new Date(project.createdAt).toLocaleDateString();

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px' }}>
        <Link
          to={`/projects/${project._id}`}
          style={{ fontSize: '17px', fontWeight: 700, color: 'var(--accent)' }}
        >
          {project.name}
        </Link>
        <div style={{ display: 'flex', gap: '6px' }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onEdit(project)}
            aria-label={`Edit ${project.name}`}
          >
            <Pencil size={14} />
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onDelete(project)}
            aria-label={`Delete ${project.name}`}
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      <p style={{ fontSize: '14px', color: 'var(--text-muted)', minHeight: '40px' }}>
        {project.description || 'No description provided.'}
      </p>

      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px' }}>
          <span style={{ color: 'var(--text-light)' }}>
            {project.completedTasks || 0} / {project.totalTasks || 0} tasks completed
          </span>
          <span style={{ fontWeight: 600 }}>{project.progress || 0}%</span>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${project.progress || 0}%` }} />
        </div>
      </div>

      <div style={{ fontSize: '12px', color: 'var(--text-light)' }}>Created {created}</div>
    </div>
  );
}

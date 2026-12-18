import { useState, useEffect } from 'react';

const STATUSES = ['To Do', 'In Progress', 'Completed'];
const PRIORITIES = ['Low', 'Medium', 'High'];

export default function TaskForm({
  initialData,
  projects = [],
  defaultProjectId = '',
  onSubmit,
  onCancel,
  isSubmitting = false,
}) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [project, setProject] = useState('');
  const [status, setStatus] = useState('To Do');
  const [priority, setPriority] = useState('Medium');
  const [dueDate, setDueDate] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setTitle(initialData?.title || '');
    setDescription(initialData?.description || '');
    const projId =
      initialData?.project?._id || initialData?.project || defaultProjectId || projects[0]?._id || '';
    setProject(projId);
    setStatus(initialData?.status || 'To Do');
    setPriority(initialData?.priority || 'Medium');
    setDueDate(initialData?.dueDate ? initialData.dueDate.slice(0, 10) : '');
    setErrors({});
  }, [initialData, defaultProjectId, projects]);

  function handleSubmit(e) {
    e.preventDefault();
    const nextErrors = {};
    if (title.trim().length < 2) {
      nextErrors.title = 'Task title must be at least 2 characters.';
    }
    if (!project) {
      nextErrors.project = 'Please select a project.';
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    onSubmit({
      title: title.trim(),
      description: description.trim(),
      project,
      status,
      priority,
      dueDate: dueDate || null,
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="form-group">
        <label htmlFor="task-title" className="form-label">
          Task Title *
        </label>
        <input
          id="task-title"
          type="text"
          className="form-control"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g., Configure CI/CD pipeline"
          required
        />
        {errors.title && <span className="form-error">{errors.title}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="task-project" className="form-label">
          Project *
        </label>
        <select
          id="task-project"
          className="form-control"
          value={project}
          onChange={(e) => setProject(e.target.value)}
          required
        >
          <option value="">Select a project</option>
          {projects.map((p) => (
            <option key={p._id} value={p._id}>
              {p.name}
            </option>
          ))}
        </select>
        {errors.project && <span className="form-error">{errors.project}</span>}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
        <div className="form-group">
          <label htmlFor="task-status" className="form-label">
            Status
          </label>
          <select
            id="task-status"
            className="form-control"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="task-priority" className="form-label">
            Priority
          </label>
          <select
            id="task-priority"
            className="form-control"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
          >
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="task-due-date" className="form-label">
          Due Date
        </label>
        <input
          id="task-due-date"
          type="date"
          className="form-control"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
        />
      </div>

      <div className="form-group">
        <label htmlFor="task-description" className="form-label">
          Description
        </label>
        <textarea
          id="task-description"
          className="form-control"
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Add details or acceptance criteria..."
        />
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '18px' }}>
        <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : initialData ? 'Save Changes' : 'Create Task'}
        </button>
      </div>
    </form>
  );
}

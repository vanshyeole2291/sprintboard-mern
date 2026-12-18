import { useState, useEffect } from 'react';

export default function ProjectForm({ initialData, onSubmit, onCancel, isSubmitting = false }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setName(initialData?.name || '');
    setDescription(initialData?.description || '');
    setError('');
  }, [initialData]);

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setError('Project name must be at least 2 characters.');
      return;
    }
    setError('');
    onSubmit({ name: trimmed, description: description.trim() });
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="form-group">
        <label htmlFor="project-name" className="form-label">
          Project Name *
        </label>
        <input
          id="project-name"
          type="text"
          className="form-control"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g., Cloud Migration Q4"
          required
        />
        {error && <span className="form-error">{error}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="project-description" className="form-label">
          Description
        </label>
        <textarea
          id="project-description"
          className="form-control"
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Brief summary of project goals..."
        />
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '18px' }}>
        <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : initialData ? 'Save Changes' : 'Create Project'}
        </button>
      </div>
    </form>
  );
}

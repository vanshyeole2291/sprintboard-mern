import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import Header from '../components/Header';
import PriorityBadge from '../components/PriorityBadge';
import TaskForm from '../components/TaskForm';
import ConfirmDialog from '../components/ConfirmDialog';
import LoadingIndicator from '../components/LoadingIndicator';
import EmptyState from '../components/EmptyState';
import { projectsApi, tasksApi, getErrorMessage } from '../services/api';

const STATUSES = ['To Do', 'In Progress', 'Completed'];

export default function TaskListPage() {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [search, setSearch] = useState('');
  const [projectFilter, setProjectFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [sortBy, setSortBy] = useState('');

  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [deletingTask, setDeletingTask] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function loadData() {
    try {
      setLoading(true);
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (projectFilter) params.project = projectFilter;
      if (statusFilter) params.status = statusFilter;
      if (priorityFilter) params.priority = priorityFilter;
      if (sortBy) params.sortBy = sortBy;

      const [tasksRes, projectsRes] = await Promise.all([
        tasksApi.list(params),
        projectsApi.list(),
      ]);
      setTasks(tasksRes.tasks || []);
      setProjects(projectsRes.projects || []);
      setError('');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load tasks.'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [search, projectFilter, statusFilter, priorityFilter, sortBy]);

  async function handleStatusChange(taskId, status) {
    try {
      await tasksApi.update(taskId, { status });
      setSuccess(`Task status updated to ${status}.`);
      await loadData();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update status.'));
    }
  }

  async function handleSaveTask(formData) {
    try {
      setSubmitting(true);
      if (editingTask) {
        await tasksApi.update(editingTask._id, formData);
        setSuccess('Task updated.');
      } else {
        await tasksApi.create(formData);
        setSuccess('Task created.');
      }
      setShowTaskModal(false);
      setEditingTask(null);
      await loadData();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to save task.'));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteTask() {
    if (!deletingTask) return;
    try {
      setDeleting(true);
      await tasksApi.remove(deletingTask._id);
      setSuccess('Task deleted.');
      setDeletingTask(null);
      await loadData();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete task.'));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      <Header
        title="Task List"
        subtitle="Search, filter, and sort all tasks across your projects"
        actions={
          <button
            type="button"
            className="btn btn-primary"
            disabled={projects.length === 0}
            onClick={() => {
              setEditingTask(null);
              setShowTaskModal(true);
            }}
          >
            <Plus size={16} /> New Task
          </button>
        }
      />

      <div className="page-content">
        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <div className="filters-bar">
          <input
            type="search"
            aria-label="Search tasks by title"
            className="form-control"
            placeholder="Search by task title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            aria-label="Filter by project"
            className="form-control"
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
          >
            <option value="">All Projects</option>
            {projects.map((p) => (
              <option key={p._id} value={p._id}>
                {p.name}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter by status"
            className="form-control"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter by priority"
            className="form-control"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
          >
            <option value="">All Priorities</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
          <select
            aria-label="Sort tasks"
            className="form-control"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="">Newest First</option>
            <option value="dueDateAsc">Due Date (Earliest)</option>
            <option value="dueDateDesc">Due Date (Latest)</option>
          </select>
        </div>

        {loading ? (
          <LoadingIndicator message="Loading tasks..." />
        ) : tasks.length === 0 ? (
          <EmptyState
            title="No matching tasks"
            description="Try adjusting your filters or create a new task."
          />
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Project</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Due Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map((task) => {
                  const isOverdue =
                    task.dueDate &&
                    task.status !== 'Completed' &&
                    new Date(task.dueDate) < new Date();
                  return (
                    <tr key={task._id}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{task.title}</div>
                        {task.description && (
                          <div style={{ fontSize: '12px', color: 'var(--text-light)' }}>
                            {task.description}
                          </div>
                        )}
                      </td>
                      <td>{task.project?.name || '—'}</td>
                      <td>
                        <PriorityBadge priority={task.priority} />
                      </td>
                      <td>
                        <select
                          aria-label={`Change status for ${task.title}`}
                          className="form-control"
                          style={{ padding: '4px 8px', fontSize: '13px', width: 'auto' }}
                          value={task.status}
                          onChange={(e) => handleStatusChange(task._id, e.target.value)}
                        >
                          {STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td style={{ color: isOverdue ? 'var(--danger)' : 'inherit', fontWeight: isOverdue ? 600 : 400 }}>
                        {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : '—'}
                        {isOverdue ? ' (Overdue)' : ''}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => {
                              setEditingTask(task);
                              setShowTaskModal(true);
                            }}
                            aria-label={`Edit ${task.title}`}
                          >
                            <Pencil size={13} />
                          </button>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => setDeletingTask(task)}
                            aria-label={`Delete ${task.title}`}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showTaskModal && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="list-task-modal-title">
          <div className="modal-panel">
            <div className="modal-header">
              <h2 id="list-task-modal-title" className="modal-title">
                {editingTask ? 'Edit Task' : 'New Task'}
              </h2>
            </div>
            <TaskForm
              initialData={editingTask}
              projects={projects}
              onSubmit={handleSaveTask}
              onCancel={() => {
                setShowTaskModal(false);
                setEditingTask(null);
              }}
              isSubmitting={submitting}
            />
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(deletingTask)}
        title="Delete Task"
        message={`Are you sure you want to delete "${deletingTask?.title}"?`}
        onConfirm={handleDeleteTask}
        onCancel={() => setDeletingTask(null)}
        isLoading={deleting}
      />
    </div>
  );
}

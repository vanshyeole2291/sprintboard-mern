import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import Header from '../components/Header';
import TaskCard from '../components/TaskCard';
import TaskForm from '../components/TaskForm';
import ConfirmDialog from '../components/ConfirmDialog';
import LoadingIndicator from '../components/LoadingIndicator';
import EmptyState from '../components/EmptyState';
import { projectsApi, tasksApi, getErrorMessage } from '../services/api';

const COLUMNS = ['To Do', 'In Progress', 'Completed'];

export default function TaskBoardPage() {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [projectFilter, setProjectFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [deletingTask, setDeletingTask] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function loadBoard() {
    try {
      setLoading(true);
      const params = projectFilter ? { project: projectFilter } : {};
      const [tasksRes, projectsRes] = await Promise.all([
        tasksApi.list(params),
        projectsApi.list(),
      ]);
      setTasks(tasksRes.tasks || []);
      setProjects(projectsRes.projects || []);
      setError('');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load task board.'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBoard();
  }, [projectFilter]);

  async function handleStatusChange(taskId, status) {
    try {
      await tasksApi.update(taskId, { status });
      setSuccess(`Task moved to ${status}.`);
      await loadBoard();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update task status.'));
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
      await loadBoard();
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
      await loadBoard();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete task.'));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      <Header
        title="Task Board"
        subtitle="Kanban view of tasks across To Do, In Progress, and Completed"
        actions={
          <>
            <select
              aria-label="Filter board by project"
              className="form-control"
              style={{ minWidth: '180px' }}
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
          </>
        }
      />

      <div className="page-content">
        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        {loading ? (
          <LoadingIndicator message="Loading task board..." />
        ) : projects.length === 0 ? (
          <EmptyState
            title="Create a project first"
            description="Tasks must belong to a project. Head to Projects to create one."
          />
        ) : (
          <div className="kanban-grid">
            {COLUMNS.map((col) => {
              const colTasks = tasks.filter((t) => t.status === col);
              return (
                <section key={col} className="kanban-column" aria-label={`${col} column`}>
                  <div className="kanban-column-header">
                    <span>{col}</span>
                    <span className="badge badge-todo">{colTasks.length}</span>
                  </div>
                  <div className="kanban-cards">
                    {colTasks.length === 0 ? (
                      <p style={{ fontSize: '13px', color: 'var(--text-light)', textAlign: 'center', padding: '16px 0' }}>
                        No tasks
                      </p>
                    ) : (
                      colTasks.map((task) => (
                        <TaskCard
                          key={task._id}
                          task={task}
                          onStatusChange={handleStatusChange}
                          onEdit={(t) => {
                            setEditingTask(t);
                            setShowTaskModal(true);
                          }}
                          onDelete={(t) => setDeletingTask(t)}
                        />
                      ))
                    )}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>

      {showTaskModal && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="board-task-modal-title">
          <div className="modal-panel">
            <div className="modal-header">
              <h2 id="board-task-modal-title" className="modal-title">
                {editingTask ? 'Edit Task' : 'New Task'}
              </h2>
            </div>
            <TaskForm
              initialData={editingTask}
              projects={projects}
              defaultProjectId={projectFilter}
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

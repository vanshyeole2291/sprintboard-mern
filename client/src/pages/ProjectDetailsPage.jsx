import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Plus } from 'lucide-react';
import Header from '../components/Header';
import TaskCard from '../components/TaskCard';
import TaskForm from '../components/TaskForm';
import ConfirmDialog from '../components/ConfirmDialog';
import LoadingIndicator from '../components/LoadingIndicator';
import EmptyState from '../components/EmptyState';
import { projectsApi, tasksApi, getErrorMessage } from '../services/api';

export default function ProjectDetailsPage() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [allProjects, setAllProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [deletingTask, setDeletingTask] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function loadDetails() {
    try {
      setLoading(true);
      const [detailRes, listRes] = await Promise.all([
        projectsApi.get(id),
        projectsApi.list(),
      ]);
      setProject(detailRes.project);
      setTasks(detailRes.tasks || []);
      setAllProjects(listRes.projects || []);
      setError('');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load project details.'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDetails();
  }, [id]);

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
      await loadDetails();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to save task.'));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStatusChange(taskId, status) {
    try {
      await tasksApi.update(taskId, { status });
      setSuccess(`Task moved to ${status}.`);
      await loadDetails();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update task status.'));
    }
  }

  async function handleDeleteTask() {
    if (!deletingTask) return;
    try {
      setDeleting(true);
      await tasksApi.remove(deletingTask._id);
      setSuccess('Task deleted.');
      setDeletingTask(null);
      await loadDetails();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete task.'));
    } finally {
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <div className="page-content">
        <LoadingIndicator message="Loading project details..." />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="page-content">
        {error && <div className="alert alert-error">{error}</div>}
        <Link to="/projects" className="btn btn-secondary">
          <ArrowLeft size={16} /> Back to Projects
        </Link>
      </div>
    );
  }

  return (
    <div>
      <Header
        title={project.name}
        subtitle={project.description || 'No description provided.'}
        actions={
          <>
            <Link to="/projects" className="btn btn-secondary">
              <ArrowLeft size={16} /> Back
            </Link>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setEditingTask(null);
                setShowTaskModal(true);
              }}
            >
              <Plus size={16} /> Add Task
            </button>
          </>
        }
      />

      <div className="page-content">
        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <div className="card" style={{ marginBottom: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '14px' }}>
            <span style={{ fontWeight: 600 }}>
              Progress: {project.completedTasks} of {project.totalTasks} tasks completed
            </span>
            <span style={{ fontWeight: 700, color: 'var(--accent)' }}>{project.progress}%</span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${project.progress}%` }} />
          </div>
        </div>

        {tasks.length === 0 ? (
          <EmptyState
            title="No tasks in this project"
            description="Add a task to start tracking work for this project."
            action={
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setEditingTask(null);
                  setShowTaskModal(true);
                }}
              >
                Add First Task
              </button>
            }
          />
        ) : (
          <div className="projects-grid">
            {tasks.map((task) => (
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
            ))}
          </div>
        )}
      </div>

      {showTaskModal && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="proj-task-modal-title">
          <div className="modal-panel">
            <div className="modal-header">
              <h2 id="proj-task-modal-title" className="modal-title">
                {editingTask ? 'Edit Task' : 'New Task'}
              </h2>
            </div>
            <TaskForm
              initialData={editingTask}
              projects={allProjects}
              defaultProjectId={project._id}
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

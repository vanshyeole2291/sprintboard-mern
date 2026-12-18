import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import Header from '../components/Header';
import ProjectCard from '../components/ProjectCard';
import ProjectForm from '../components/ProjectForm';
import ConfirmDialog from '../components/ConfirmDialog';
import LoadingIndicator from '../components/LoadingIndicator';
import EmptyState from '../components/EmptyState';
import { projectsApi, getErrorMessage } from '../services/api';

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [showFormModal, setShowFormModal] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [deletingProject, setDeletingProject] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function loadProjects() {
    try {
      setLoading(true);
      const data = await projectsApi.list();
      setProjects(data.projects || []);
      setError('');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load projects.'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProjects();
  }, []);

  async function handleSave(formData) {
    try {
      setSubmitting(true);
      if (editingProject) {
        await projectsApi.update(editingProject._id, formData);
        setSuccess('Project updated.');
      } else {
        await projectsApi.create(formData);
        setSuccess('Project created.');
      }
      setShowFormModal(false);
      setEditingProject(null);
      await loadProjects();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to save project.'));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!deletingProject) return;
    try {
      setDeleting(true);
      await projectsApi.remove(deletingProject._id);
      setSuccess(`Deleted "${deletingProject.name}" and its associated tasks.`);
      setDeletingProject(null);
      await loadProjects();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete project.'));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      <Header
        title="Projects"
        subtitle="Create and manage projects, track completion, and organize tasks"
        actions={
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setEditingProject(null);
              setShowFormModal(true);
            }}
          >
            <Plus size={16} />
            New Project
          </button>
        }
      />

      <div className="page-content">
        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        {loading ? (
          <LoadingIndicator message="Loading projects..." />
        ) : projects.length === 0 ? (
          <EmptyState
            title="No projects found"
            description="Create your first project to start organizing tasks."
            action={
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setEditingProject(null);
                  setShowFormModal(true);
                }}
              >
                Create Project
              </button>
            }
          />
        ) : (
          <div className="projects-grid">
            {projects.map((project) => (
              <ProjectCard
                key={project._id}
                project={project}
                onEdit={(p) => {
                  setEditingProject(p);
                  setShowFormModal(true);
                }}
                onDelete={(p) => setDeletingProject(p)}
              />
            ))}
          </div>
        )}
      </div>

      {showFormModal && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="project-modal-title">
          <div className="modal-panel">
            <div className="modal-header">
              <h2 id="project-modal-title" className="modal-title">
                {editingProject ? 'Edit Project' : 'New Project'}
              </h2>
            </div>
            <ProjectForm
              initialData={editingProject}
              onSubmit={handleSave}
              onCancel={() => {
                setShowFormModal(false);
                setEditingProject(null);
              }}
              isSubmitting={submitting}
            />
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(deletingProject)}
        title="Delete Project"
        message={`Are you sure you want to delete "${deletingProject?.name}"? All tasks associated with this project will also be permanently deleted.`}
        onConfirm={handleDelete}
        onCancel={() => setDeletingProject(null)}
        isLoading={deleting}
      />
    </div>
  );
}

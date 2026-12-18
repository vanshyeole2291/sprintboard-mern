import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import LoadingIndicator from '../components/LoadingIndicator';
import EmptyState from '../components/EmptyState';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import { dashboardApi, getErrorMessage } from '../services/api';

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        setLoading(true);
        const res = await dashboardApi.get();
        if (active) setData(res);
      } catch (err) {
        if (active) setError(getErrorMessage(err, 'Failed to load dashboard.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <Header
        title="Dashboard"
        subtitle="Overview of your projects, task progress, and upcoming deadlines"
        actions={
          <Link to="/board" className="btn btn-primary">
            Open Task Board
          </Link>
        }
      />

      <div className="page-content">
        {error && <div className="alert alert-error">{error}</div>}
        {loading ? (
          <LoadingIndicator message="Loading dashboard metrics..." />
        ) : data ? (
          <>
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-label">Total Projects</div>
                <div className="stat-value">{data.summary.totalProjects}</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Total Tasks</div>
                <div className="stat-value">{data.summary.totalTasks}</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Completed Tasks</div>
                <div className="stat-value accent">{data.summary.completedTasks}</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">In Progress</div>
                <div className="stat-value">{data.summary.inProgressTasks}</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Overdue Tasks</div>
                <div className={`stat-value ${data.summary.overdueTasks > 0 ? 'danger' : ''}`}>
                  {data.summary.overdueTasks}
                </div>
              </div>
            </div>

            <div className="grid-2">
              <div className="card">
                <h2 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '14px' }}>
                  Project Completion Progress
                </h2>
                {data.projectProgress.length === 0 ? (
                  <EmptyState
                    title="No projects yet"
                    description="Create a project to start tracking completion progress."
                  />
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    {data.projectProgress.map((proj) => (
                      <div key={proj._id}>
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            fontSize: '14px',
                            marginBottom: '6px',
                          }}
                        >
                          <Link
                            to={`/projects/${proj._id}`}
                            style={{ fontWeight: 600, color: 'var(--accent)' }}
                          >
                            {proj.name}
                          </Link>
                          <span style={{ color: 'var(--text-muted)' }}>
                            {proj.completedTasks}/{proj.totalTasks} ({proj.progress}%)
                          </span>
                        </div>
                        <div className="progress-track">
                          <div className="progress-fill" style={{ width: `${proj.progress}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="card">
                <h2 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '14px' }}>
                  Recent Tasks
                </h2>
                {data.recentTasks.length === 0 ? (
                  <EmptyState
                    title="No tasks yet"
                    description="Add tasks to see recent activity here."
                  />
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {data.recentTasks.map((task) => (
                      <div
                        key={task._id}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: '10px',
                          paddingBottom: '10px',
                          borderBottom: '1px solid var(--border)',
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: 600, fontSize: '14px' }}>{task.title}</div>
                          <div style={{ fontSize: '12px', color: 'var(--text-light)' }}>
                            {task.project?.name || 'Unassigned'}
                            {task.dueDate
                              ? ` • Due ${new Date(task.dueDate).toLocaleDateString()}`
                              : ''}
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
                          <PriorityBadge priority={task.priority} />
                          <StatusBadge status={task.status} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}

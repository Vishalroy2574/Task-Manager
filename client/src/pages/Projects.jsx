import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { projectService, taskService } from '../services/api';
import { useProjectStore, useAuthStore } from '../store';
import { toast } from 'react-toastify';
import '../styles/projects.css';

export default function Projects() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [showForm, setShowForm] = useState(searchParams.get('compose') === '1');
  const [formData, setFormData] = useState({ name: '', description: '', color: '#6a8f8b' });
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [projectMetrics, setProjectMetrics] = useState({});
  const projects = useProjectStore((state) => state.projects);
  const setProjects = useProjectStore((state) => state.setProjects);
  const user = useAuthStore((state) => state.user);
  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    const loadProjects = async () => {
      try {
        const { data } = await projectService.getAll();
        setProjects(data);

        const metricsEntries = await Promise.all(
          data.map(async (project) => {
            const { data: tasks } = await taskService.getByProject(project._id);
            const completedTasks = tasks.filter((task) => task.status === 'done').length;

            return [
              project._id,
              {
                taskCount: tasks.length,
                completedTasks,
                progress: tasks.length ? Math.round((completedTasks / tasks.length) * 100) : 0
              }
            ];
          })
        );

        setProjectMetrics(Object.fromEntries(metricsEntries));
      } catch (error) {
        toast.error('Failed to load projects');
      } finally {
        setLoading(false);
      }
    };

    loadProjects();
  }, [setProjects]);

  useEffect(() => {
    setShowForm(searchParams.get('compose') === '1');
  }, [searchParams]);

  const openComposer = () => {
    if (!isAdmin) {
      toast.info('Only admin can create projects');
      return;
    }

    setShowForm(true);
    setSearchParams({ compose: '1' });
  };

  const closeComposer = () => {
    setShowForm(false);
    setSearchParams({});
  };

  const handleCreateProject = async (event) => {
    event.preventDefault();

    try {
      const { data } = await projectService.create(formData);
      setProjects([...projects, data.project]);
      setProjectMetrics((current) => ({
        ...current,
        [data.project._id]: {
          taskCount: 0,
          completedTasks: 0,
          progress: 0
        }
      }));
      setFormData({ name: '', description: '', color: '#6a8f8b' });
      closeComposer();
      toast.success('Project created');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create project');
    }
  };

  const handleDeleteProject = async (projectId) => {
    if (!window.confirm('Delete this project?')) {
      return;
    }

    try {
      await projectService.delete(projectId);
      setProjects(projects.filter((project) => project._id !== projectId));
      setProjectMetrics((current) => {
        const next = { ...current };
        delete next[projectId];
        return next;
      });
      toast.success('Project deleted');
    } catch (error) {
      toast.error('Failed to delete project');
    }
  };

  if (loading) {
    return <div className="loading">Loading projects...</div>;
  }

  const visibleProjects = projects.filter((project) =>
    [project.name, project.description, project.admin?.name]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="workspace-page">
      <section className="page-hero">
        <div className="page-title-block">
          <span className="eyebrow">Project studio</span>
          <h2>{isAdmin ? 'Shape each board with its own feel.' : 'Your assigned project spaces.'}</h2>
          <p>
            {isAdmin
              ? 'Create, organize, and monitor every project from one place.'
              : 'Browse the projects you are part of and jump straight into the tasks assigned to you.'}
          </p>
        </div>
        <div className="page-actions">
          <input
            type="search"
            className="page-search"
            placeholder="Search projects"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          {isAdmin && (
            <button type="button" className="solid-button" onClick={openComposer}>
              New project
            </button>
          )}
        </div>
      </section>

      {showForm && isAdmin && (
        <form className="panel project-form-shell" onSubmit={handleCreateProject}>
          <div className="section-heading">
            <div>
              <span className="section-kicker">Create project</span>
              <h3>Start a fresh board</h3>
            </div>
          </div>

          <div className="project-form-grid">
            <input
              type="text"
              placeholder="Project name"
              value={formData.name}
              onChange={(event) => setFormData({ ...formData, name: event.target.value })}
              required
            />
            <input
              type="color"
              className="color-picker"
              value={formData.color}
              onChange={(event) => setFormData({ ...formData, color: event.target.value })}
              aria-label="Pick project accent color"
            />
            <textarea
              placeholder="Describe the project focus"
              value={formData.description}
              onChange={(event) => setFormData({ ...formData, description: event.target.value })}
            />
          </div>

          <div className="form-actions">
            <button type="button" className="outline-button" onClick={closeComposer}>
              Cancel
            </button>
            <button type="submit" className="solid-button">
              Create project
            </button>
          </div>
        </form>
      )}

      <section className="project-board-grid">
        {visibleProjects.length ? (
          visibleProjects.map((project) => {
            const metrics = projectMetrics[project._id] || { taskCount: 0, progress: 0 };
            const isAdmin = user?._id === project.admin?._id;

            return (
              <article key={project._id} className="panel project-story-card">
                <div className="project-story-head">
                  <span className="project-accent" style={{ backgroundColor: project.color }} />
                  <div>
                    <h3>{project.name}</h3>
                    <p>{project.description || 'No description added yet.'}</p>
                  </div>
                </div>

                <div className="project-story-meta">
                  <span>{project.members?.length || 0} teammates</span>
                  <span>{metrics.taskCount} tasks</span>
                  <span>{metrics.progress}% complete</span>
                </div>

                <div className="progress-track wide">
                  <span style={{ width: `${metrics.progress}%`, backgroundColor: project.color }} />
                </div>

                <div className="member-strip">
                  {(project.members || []).slice(0, 4).map((member) => (
                    <span key={member._id} title={`${member.name} (${member.role})`}>
                      {member.name.slice(0, 1).toUpperCase()}
                    </span>
                  ))}
                  <small>Led by {project.admin?.name}</small>
                </div>

                <div className="card-actions">
                  <button
                    type="button"
                    className="outline-button small"
                    onClick={() => navigate(`/tasks?project=${project._id}`)}
                  >
                    Review tasks
                  </button>
                  <button
                    type="button"
                    className="solid-button small"
                    onClick={() => navigate(`/projects/${project._id}`)}
                  >
                    Open board
                  </button>
                </div>

                {isAdmin && (
                  <button
                    type="button"
                    className="text-button danger"
                    onClick={() => handleDeleteProject(project._id)}
                  >
                    Delete project
                  </button>
                )}
              </article>
            );
          })
        ) : (
          <div className="panel empty-card">
            <p>No projects match that search yet.</p>
            {isAdmin ? (
              <button type="button" className="solid-button" onClick={openComposer}>
                Start a new one
              </button>
            ) : (
              <button type="button" className="solid-button" onClick={() => navigate('/dashboard')}>
                Back to dashboard
              </button>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

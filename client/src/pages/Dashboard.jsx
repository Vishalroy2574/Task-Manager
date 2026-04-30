import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { projectService, taskService } from '../services/api';
import { useAuthStore } from '../store';
import { toast } from 'react-toastify';
import {
  STATUS_LABELS,
  formatTaskDate,
  getNextStatus,
  isTaskOverdue
} from '../utils/taskMeta';
import '../styles/dashboard.css';

const taskFilters = ['all', 'todo', 'in-progress', 'done', 'overdue'];

export default function Dashboard() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const isAdmin = user?.role === 'admin';
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOverview();
  }, []);

  const fetchOverview = async () => {
    try {
      const { data: projectData } = await projectService.getAll();
      const taskCollections = await Promise.all(
        projectData.map(async (project) => {
          const { data } = await taskService.getByProject(project._id);

          return data.map((task) => ({
            ...task,
            projectId: project._id,
            projectName: project.name,
            projectColor: project.color,
            members: project.members || []
          }));
        })
      );

      setProjects(projectData);
      setTasks(taskCollections.flat());
    } catch (error) {
      toast.error('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleAdvanceTask = async (task) => {
    try {
      const nextStatus = getNextStatus(task.status);
      const { data } = await taskService.updateStatus(task._id, nextStatus);

      setTasks((currentTasks) =>
        currentTasks.map((entry) =>
          entry._id === task._id ? { ...entry, ...data.task, projectId: task.projectId, projectName: task.projectName } : entry
        )
      );
      toast.success(`Task moved to ${STATUS_LABELS[nextStatus].toLowerCase()}`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update task');
    }
  };

  const handleCreateTask = () => {
    if (!projects.length) {
      toast.info(isAdmin ? 'Create a project before adding tasks' : 'No assigned projects yet');
      navigate(isAdmin ? '/projects?compose=1' : '/tasks');
      return;
    }

    navigate(`/projects/${projects[0]._id}?composeTask=1`);
  };

  if (loading) {
    return <div className="loading">Loading workspace...</div>;
  }

  const totalTasks = tasks.length;
  const todoTasks = tasks.filter((task) => task.status === 'todo').length;
  const inProgressTasks = tasks.filter((task) => task.status === 'in-progress').length;
  const doneTasks = tasks.filter((task) => task.status === 'done').length;
  const overdueTasks = tasks.filter((task) => isTaskOverdue(task)).length;
  const activeTasks = tasks.filter((task) => task.status !== 'done').length;

  const projectSummaries = projects.map((project) => {
    const projectTasks = tasks.filter((task) => task.projectId === project._id);
    const completedTasks = projectTasks.filter((task) => task.status === 'done').length;
    const progress = projectTasks.length ? Math.round((completedTasks / projectTasks.length) * 100) : 0;

    return {
      ...project,
      taskCount: projectTasks.length,
      progress,
      members: project.members || []
    };
  });

  const filteredTasks = tasks
    .filter((task) => {
      if (filter === 'all') {
        return true;
      }

      if (filter === 'overdue') {
        return isTaskOverdue(task);
      }

      return task.status === filter;
    })
    .sort((left, right) => {
      const leftOverdue = isTaskOverdue(left);
      const rightOverdue = isTaskOverdue(right);

      if (leftOverdue !== rightOverdue) {
        return leftOverdue ? -1 : 1;
      }

      if (!left.dueDate && !right.dueDate) {
        return 0;
      }

      if (!left.dueDate) {
        return 1;
      }

      if (!right.dueDate) {
        return -1;
      }

      return new Date(left.dueDate) - new Date(right.dueDate);
    })
    .slice(0, 6);

  const ringBase = totalTasks || 1;
  const todoArc = (todoTasks / ringBase) * 360;
  const inProgressArc = (inProgressTasks / ringBase) * 360;
  const donutStyle = {
    background: `conic-gradient(
      #6c7c92 0deg ${todoArc}deg,
      #7ba7a1 ${todoArc}deg ${todoArc + inProgressArc}deg,
      #f0b25f ${todoArc + inProgressArc}deg 360deg
    )`
  };

  return (
    <div className="workspace-page dashboard-page">
      <section className="page-hero dashboard-hero">
        <div className="page-title-block">
          <span className="eyebrow">Fresh daily view</span>
          <h2>Welcome back, {user?.name}.</h2>
          <p>
            {isAdmin
              ? 'You can review every project, assign work, and keep delivery on track from one command view.'
              : 'This space focuses on your assigned projects and tasks so you can move work forward without noise.'}
          </p>
        </div>
        <div className="page-actions">
          <button type="button" className="outline-button" onClick={() => navigate('/projects')}>
            {isAdmin ? 'View all projects' : 'View my projects'}
          </button>
          {isAdmin ? (
            <button type="button" className="solid-button" onClick={handleCreateTask}>
              Add task
            </button>
          ) : (
            <button type="button" className="solid-button" onClick={() => navigate('/tasks')}>
              Open my tasks
            </button>
          )}
        </div>
      </section>

      <div className="dashboard-grid">
        <div className="dashboard-primary">
          <section className="panel">
            <div className="section-heading">
              <div>
                <span className="section-kicker">{isAdmin ? 'Workspace projects' : 'Assigned projects'}</span>
                <h3>{isAdmin ? 'Priority boards' : 'Where your tasks live'}</h3>
              </div>
              <button type="button" className="text-button" onClick={() => navigate('/projects')}>
                View all
              </button>
            </div>

            <div className="project-rail">
              {projectSummaries.length ? (
                projectSummaries.slice(0, 3).map((project) => (
                  <button
                    key={project._id}
                    type="button"
                    className="project-highlight-card"
                    onClick={() => navigate(`/projects/${project._id}`)}
                  >
                    <div className="project-card-header">
                      <span className="project-dot" style={{ backgroundColor: project.color }} />
                      <strong>{project.name}</strong>
                    </div>
                    <p>{project.description || 'A focused board ready for your next milestone.'}</p>
                    <div className="avatar-stack">
                      {project.members.slice(0, 3).map((member) => (
                        <span key={member._id} title={member.name}>
                          {member.name.slice(0, 1).toUpperCase()}
                        </span>
                      ))}
                      <small>{project.members.length} people</small>
                    </div>
                    <div className="progress-row">
                      <div className="progress-track">
                        <span style={{ width: `${project.progress}%`, backgroundColor: project.color }} />
                      </div>
                      <strong>{project.progress}%</strong>
                    </div>
                  </button>
                ))
              ) : (
                <div className="empty-card">
                  <p>
                    {isAdmin
                      ? 'No projects yet. Start with a new board and your dashboard will fill in automatically.'
                      : 'No assigned projects yet. Once an admin adds you to work, it will appear here.'}
                  </p>
                  {isAdmin && (
                    <button type="button" className="solid-button" onClick={() => navigate('/projects?compose=1')}>
                      Create project
                    </button>
                  )}
                </div>
              )}
            </div>
          </section>

          <section className="panel">
            <div className="section-heading">
              <div>
                <span className="section-kicker">{isAdmin ? 'Tasks overview' : 'My worklist'}</span>
                <h3>{isAdmin ? 'What needs attention now' : 'Your next moves'}</h3>
              </div>
              {isAdmin ? (
                <button type="button" className="solid-button small" onClick={handleCreateTask}>
                  New task
                </button>
              ) : (
                <button type="button" className="outline-button small" onClick={() => navigate('/tasks')}>
                  View all
                </button>
              )}
            </div>

            <div className="filter-row">
              {taskFilters.map((entry) => (
                <button
                  key={entry}
                  type="button"
                  className={`filter-chip ${filter === entry ? 'active' : ''}`}
                  onClick={() => setFilter(entry)}
                >
                  {STATUS_LABELS[entry] || 'All'}
                </button>
              ))}
            </div>

            <div className="task-overview-list">
              {filteredTasks.length ? (
                filteredTasks.map((task) => (
                  <article key={task._id} className={`task-overview-card status-${task.status}`}>
                    <div className="task-copy">
                      <div className="task-meta-line">
                        <span className={`status-pill ${isTaskOverdue(task) ? 'overdue' : task.status}`}>
                          {isTaskOverdue(task) ? 'Overdue' : STATUS_LABELS[task.status]}
                        </span>
                        <span className="task-project-label">{task.projectName}</span>
                      </div>
                      <h4>{task.title}</h4>
                      <p>{task.description || 'No extra notes added yet.'}</p>
                      <div className="task-detail-line">
                        <span>{task.assignedTo?.name || task.createdBy?.name || 'Unassigned'}</span>
                        <span>{formatTaskDate(task.dueDate)}</span>
                      </div>
                    </div>
                    <div className="task-actions">
                      {task.status !== 'done' && (
                        <button type="button" className="outline-button small" onClick={() => handleAdvanceTask(task)}>
                          Advance
                        </button>
                      )}
                      <button
                        type="button"
                        className="text-button"
                        onClick={() => navigate(`/projects/${task.projectId}`)}
                      >
                        Open
                      </button>
                    </div>
                  </article>
                ))
              ) : (
                <div className="empty-inline">
                  No tasks match this filter yet. Switch filters or add a new task to keep the board moving.
                </div>
              )}
            </div>
          </section>
        </div>

        <aside className="dashboard-secondary">
          <section className="stat-grid">
            <article className="metric-card">
              <span>Total projects</span>
              <strong>{projects.length}</strong>
            </article>
            <article className="metric-card">
              <span>{isAdmin ? 'Active tasks' : 'My active tasks'}</span>
              <strong>{activeTasks}</strong>
            </article>
            <article className="metric-card">
              <span>{isAdmin ? 'Completed' : 'My completed'}</span>
              <strong>{doneTasks}</strong>
            </article>
            <article className="metric-card warning">
              <span>{isAdmin ? 'Overdue' : 'My overdue'}</span>
              <strong>{overdueTasks}</strong>
            </article>
          </section>

          <section className="panel breakdown-panel">
            <div className="section-heading">
              <div>
                <span className="section-kicker">Task status breakdown</span>
                <h3>Flow split</h3>
              </div>
            </div>

            <div className="donut-wrap">
              <div className="donut-chart" style={donutStyle}>
                <div className="donut-center">
                  <strong>{totalTasks}</strong>
                  <span>Total tasks</span>
                </div>
              </div>
            </div>

            <div className="breakdown-legend">
              <div>
                <span className="legend-dot todo" />
                <p>To do</p>
                <strong>{todoTasks}</strong>
              </div>
              <div>
                <span className="legend-dot progress" />
                <p>In progress</p>
                <strong>{inProgressTasks}</strong>
              </div>
              <div>
                <span className="legend-dot done" />
                <p>Done</p>
                <strong>{doneTasks}</strong>
              </div>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}

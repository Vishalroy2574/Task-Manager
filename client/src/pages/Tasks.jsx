import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { projectService, taskService } from '../services/api';
import { useAuthStore } from '../store';
import { toast } from 'react-toastify';
import {
  PRIORITY_LABELS,
  STATUS_LABELS,
  STATUS_OPTIONS,
  formatTaskDate,
  isTaskOverdue
} from '../utils/taskMeta';
import '../styles/tasks.css';

const filters = ['all', 'todo', 'in-progress', 'done', 'overdue'];

export default function Tasks() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const isAdmin = user?.role === 'admin';
  const [searchParams, setSearchParams] = useSearchParams();
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [projectFilter, setProjectFilter] = useState(searchParams.get('project') || 'all');
  const [assigneeFilter, setAssigneeFilter] = useState(searchParams.get('assignee') || 'all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const { data: projectData } = await projectService.getAll();
      const taskCollections = await Promise.all(
        projectData.map(async (project) => {
          const { data } = await taskService.getByProject(project._id);
          return data.map((task) => ({
            ...task,
            projectId: project._id,
            projectName: project.name
          }));
        })
      );

      setProjects(projectData);
      setTasks(taskCollections.flat());
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  const updateFilters = (nextProject, nextAssignee) => {
    const params = {};

    if (nextProject && nextProject !== 'all') {
      params.project = nextProject;
    }

    if (nextAssignee && nextAssignee !== 'all') {
      params.assignee = nextAssignee;
    }

    setSearchParams(params);
  };

  const handleStatusChange = async (taskId, status) => {
    try {
      const { data } = await taskService.updateStatus(taskId, status);
      setTasks(tasks.map((task) => (task._id === taskId ? { ...task, ...data.task } : task)));
      toast.success('Task status updated');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update task');
    }
  };

  const handleCreateTask = () => {
    const targetProject =
      projectFilter !== 'all'
        ? projectFilter
        : projects[0]?._id;

    if (!targetProject) {
      toast.info('Create a project before adding tasks');
      navigate(isAdmin ? '/projects?compose=1' : '/projects');
      return;
    }

    navigate(`/projects/${targetProject}?composeTask=1`);
  };

  if (loading) {
    return <div className="loading">Loading tasks...</div>;
  }

  const assigneeOptions = Array.from(
    new Map(
      tasks
        .filter((task) => task.assignedTo)
        .map((task) => [task.assignedTo._id, task.assignedTo.name])
    )
  );

  const visibleTasks = tasks.filter((task) => {
    if (statusFilter === 'overdue' && !isTaskOverdue(task)) {
      return false;
    }

    if (statusFilter !== 'all' && statusFilter !== 'overdue' && task.status !== statusFilter) {
      return false;
    }

    if (projectFilter !== 'all' && task.projectId !== projectFilter) {
      return false;
    }

    if (assigneeFilter !== 'all' && task.assignedTo?._id !== assigneeFilter) {
      return false;
    }

    return true;
  });

  return (
    <div className="workspace-page">
      <section className="page-hero">
        <div className="page-title-block">
          <span className="eyebrow">Task desk</span>
          <h2>{isAdmin ? 'Track every active card from one screen.' : 'Stay focused on your assigned work.'}</h2>
          <p>
            {isAdmin
              ? 'Review all project tasks, change statuses, and jump into any board instantly.'
              : 'Review your task queue, update status, and keep your progress moving.'}
          </p>
        </div>
        <div className="page-actions">
          <button type="button" className="outline-button" onClick={() => navigate('/dashboard')}>
            Back to dashboard
          </button>
          {isAdmin && (
            <button type="button" className="solid-button" onClick={handleCreateTask}>
              Add task
            </button>
          )}
        </div>
      </section>

      <section className="panel task-toolbar">
        <div className="filter-row">
          {filters.map((filter) => (
            <button
              key={filter}
              type="button"
              className={`filter-chip ${statusFilter === filter ? 'active' : ''}`}
              onClick={() => setStatusFilter(filter)}
            >
              {STATUS_LABELS[filter] || 'All'}
            </button>
          ))}
        </div>

        <div className="toolbar-selects">
          <select
            value={projectFilter}
            onChange={(event) => {
              const nextValue = event.target.value;
              setProjectFilter(nextValue);
              updateFilters(nextValue, assigneeFilter);
            }}
          >
            <option value="all">All projects</option>
            {projects.map((project) => (
              <option key={project._id} value={project._id}>
                {project.name}
              </option>
            ))}
          </select>

          {isAdmin && (
            <select
              value={assigneeFilter}
              onChange={(event) => {
                const nextValue = event.target.value;
                setAssigneeFilter(nextValue);
                updateFilters(projectFilter, nextValue);
              }}
            >
              <option value="all">All assignees</option>
              {assigneeOptions.map(([id, name]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          )}
        </div>
      </section>

      <section className="task-list-stack">
        {visibleTasks.length ? (
          visibleTasks.map((task) => (
            <article key={task._id} className="panel task-list-card">
              <div className="task-copy">
                <div className="task-meta-line">
                  <span className={`status-pill ${isTaskOverdue(task) ? 'overdue' : task.status}`}>
                    {isTaskOverdue(task) ? 'Overdue' : STATUS_LABELS[task.status]}
                  </span>
                  <span className={`priority-pill priority-${task.priority}`}>{PRIORITY_LABELS[task.priority]}</span>
                </div>
                <h3>{task.title}</h3>
                <p>{task.description || 'No description added yet.'}</p>
                <div className="task-detail-line">
                  <span>{task.projectName}</span>
                  <span>{task.assignedTo?.name || 'Unassigned'}</span>
                  <span>{formatTaskDate(task.dueDate)}</span>
                </div>
              </div>

              <div className="task-list-actions">
                <select
                  value={task.status}
                  onChange={(event) => handleStatusChange(task._id, event.target.value)}
                  disabled={isAdmin}
                >
                  {STATUS_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className="outline-button small"
                  onClick={() => navigate(`/projects/${task.projectId}`)}
                >
                  Open project
                </button>
              </div>
            </article>
          ))
        ) : (
          <div className="panel empty-card">
            <p>No tasks match the current filters.</p>
            {isAdmin ? (
              <button type="button" className="solid-button" onClick={handleCreateTask}>
                Add a task
              </button>
            ) : (
              <button type="button" className="solid-button" onClick={() => navigate('/projects')}>
                View projects
              </button>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

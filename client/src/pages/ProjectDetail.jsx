import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { projectService, taskService } from '../services/api';
import { useAuthStore } from '../store';
import { toast } from 'react-toastify';
import {
  STATUS_LABELS,
  STATUS_OPTIONS,
  PRIORITY_LABELS,
  buildTaskPayload,
  buildTaskUpdatePayload,
  formatTaskDate,
  isTaskOverdue
} from '../utils/taskMeta';
import '../styles/projectDetail.css';

export default function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [showTaskForm, setShowTaskForm] = useState(searchParams.get('composeTask') === '1');
  const [showMemberForm, setShowMemberForm] = useState(false);
  const [newMemberEmail, setNewMemberEmail] = useState('');
  const [taskData, setTaskData] = useState({
    title: '',
    description: '',
    priority: 'medium',
    dueDate: '',
    assignedTo: ''
  });
  const [loading, setLoading] = useState(true);
  const user = useAuthStore((state) => state.user);
  const isAdmin = user?.role === 'admin';
  const assignableMembers = (project?.members || []).filter((member) => member.role === 'member');

  useEffect(() => {
    const loadProject = async () => {
      try {
        const [projectRes, tasksRes] = await Promise.all([
          projectService.getById(id),
          taskService.getByProject(id)
        ]);
        setProject(projectRes.data);
        setTasks(tasksRes.data);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load project');
    } finally {
      setLoading(false);
    }
    };

    loadProject();
  }, [id]);

  useEffect(() => {
    setShowTaskForm(searchParams.get('composeTask') === '1');
  }, [searchParams]);

  useEffect(() => {
    if (showTaskForm && !taskData.assignedTo && assignableMembers.length) {
      setTaskData((current) => ({
        ...current,
        assignedTo: assignableMembers[0]._id
      }));
    }
  }, [assignableMembers, showTaskForm, taskData.assignedTo]);

  const openTaskComposer = () => {
    if (!assignableMembers.length) {
      toast.info('Add at least one team member before assigning a task');
      return;
    }

    setTaskData((current) => ({
      ...current,
      assignedTo: current.assignedTo || assignableMembers[0]._id
    }));
    setShowTaskForm(true);
    setSearchParams({ composeTask: '1' });
  };

  const closeTaskComposer = () => {
    setShowTaskForm(false);
    setSearchParams({});
  };

  const handleCreateTask = async (event) => {
    event.preventDefault();

    try {
      const { data } = await taskService.create(id, buildTaskPayload(taskData));
      setTasks([...tasks, data.task]);
      setTaskData({
        title: '',
        description: '',
        priority: 'medium',
        dueDate: '',
        assignedTo: assignableMembers[0]?._id || ''
      });
      closeTaskComposer();
      toast.success('Task created');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create task');
    }
  };

  const handleAddMember = async (event) => {
    event.preventDefault();

    try {
      const { data } = await projectService.addMember(id, newMemberEmail);
      setProject(data.project);
      setNewMemberEmail('');
      setShowMemberForm(false);
      toast.success('Member added');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add member');
    }
  };

  const handleRemoveMember = async (memberId) => {
    if (!window.confirm('Remove this member from the project?')) {
      return;
    }

    try {
      const { data } = await projectService.removeMember(id, memberId);
      setProject(data.project);
      toast.success('Member removed');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to remove member');
    }
  };

  const handleUpdateTaskStatus = async (taskId, status) => {
    try {
      const { data } = await taskService.updateStatus(taskId, status);
      setTasks(tasks.map((task) => (task._id === taskId ? data.task : task)));
      toast.success('Task updated');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update task');
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Delete this task?')) {
      return;
    }

    try {
      await taskService.delete(taskId);
      setTasks(tasks.filter((task) => task._id !== taskId));
      toast.success('Task deleted');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete task');
    }
  };

  const handleUpdateTaskAssignment = async (task, assignedTo) => {
    try {
      const payload = buildTaskUpdatePayload(task, { assignedTo });
      const { data } = await taskService.update(task._id, payload);
      setTasks(tasks.map((entry) => (entry._id === task._id ? data.task : entry)));
      toast.success(assignedTo ? 'Task assigned successfully' : 'Task unassigned');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update assignee');
    }
  };

  if (loading) {
    return <div className="loading">Loading project...</div>;
  }

  if (!project) {
    return <div className="error">Project not found</div>;
  }

  const completionRate = tasks.length
    ? Math.round((tasks.filter((task) => task.status === 'done').length / tasks.length) * 100)
    : 0;

  return (
    <div className="workspace-page">
      <section className="page-hero project-hero">
        <div className="page-title-block">
          <span className="eyebrow">Project board</span>
          <h2>{project.name}</h2>
          <p>{project.description || 'No description added for this board yet.'}</p>
        </div>
        <div className="page-actions">
          <button type="button" className="outline-button" onClick={() => navigate('/projects')}>
            Back to projects
          </button>
          {isAdmin && (
            <button type="button" className="solid-button" onClick={openTaskComposer}>
              New task
            </button>
          )}
        </div>
      </section>

      <div className="project-detail-grid">
        <aside className="project-sidebar panel">
          <div className="section-heading">
            <div>
              <span className="section-kicker">Team</span>
              <h3>People on this board</h3>
            </div>
          </div>

          <div className="mini-stats">
            <div>
              <span>Members</span>
              <strong>{project.members?.length || 0}</strong>
            </div>
            <div>
              <span>Completion</span>
              <strong>{completionRate}%</strong>
            </div>
          </div>

          <div className="member-list">
            {project.members?.map((member) => (
              <article key={member._id} className="member-card">
                <div className="member-badge">{member.name.slice(0, 1).toUpperCase()}</div>
                <div className="member-copy">
                  <strong>{member.name}</strong>
                  <span>{member._id === project.admin._id ? 'Project admin' : member.role}</span>
                </div>
                {isAdmin && member._id !== project.admin._id && (
                  <button
                    type="button"
                    className="text-button danger"
                    onClick={() => handleRemoveMember(member._id)}
                  >
                    Remove
                  </button>
                )}
              </article>
            ))}
          </div>

          {isAdmin && (
            <div className="member-form-wrap">
              {showMemberForm ? (
                <form className="member-form" onSubmit={handleAddMember}>
                  <input
                    type="email"
                    placeholder="Invite by email"
                    value={newMemberEmail}
                    onChange={(event) => setNewMemberEmail(event.target.value)}
                    required
                  />
                  <div className="form-actions split">
                    <button type="button" className="outline-button small" onClick={() => setShowMemberForm(false)}>
                      Cancel
                    </button>
                    <button type="submit" className="solid-button small">
                      Add member
                    </button>
                  </div>
                </form>
              ) : (
                <button type="button" className="outline-button" onClick={() => setShowMemberForm(true)}>
                  Add member
                </button>
              )}
            </div>
          )}
        </aside>

        <section className="project-task-column panel">
          <div className="section-heading">
            <div>
              <span className="section-kicker">Tasks</span>
              <h3>{isAdmin ? 'Board activity' : 'Your assigned tasks'}</h3>
            </div>
          </div>

          {showTaskForm && isAdmin && (
            <form className="task-composer" onSubmit={handleCreateTask}>
              <div className="task-composer-grid">
                <label className="field-stack">
                  <span>Task title</span>
                  <input
                    type="text"
                    placeholder="Task title"
                    value={taskData.title}
                    onChange={(event) => setTaskData({ ...taskData, title: event.target.value })}
                    required
                  />
                </label>
                <label className="field-stack">
                  <span>Priority</span>
                  <select
                    value={taskData.priority}
                    onChange={(event) => setTaskData({ ...taskData, priority: event.target.value })}
                  >
                    {Object.entries(PRIORITY_LABELS).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="field-stack">
                  <span>Deadline</span>
                  <input
                    type="date"
                    value={taskData.dueDate}
                    onChange={(event) => setTaskData({ ...taskData, dueDate: event.target.value })}
                  />
                </label>
                <label className="field-stack">
                  <span>Assign to member</span>
                  <select
                    value={taskData.assignedTo}
                    onChange={(event) => setTaskData({ ...taskData, assignedTo: event.target.value })}
                    required
                  >
                    {assignableMembers.map((member) => (
                      <option key={member._id} value={member._id}>
                        {member.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="field-stack full-width">
                  <span>Description</span>
                  <textarea
                    placeholder="Add a short task description"
                    value={taskData.description}
                    onChange={(event) => setTaskData({ ...taskData, description: event.target.value })}
                  />
                </label>
              </div>
              <div className="form-actions">
                <button type="button" className="outline-button" onClick={closeTaskComposer}>
                  Cancel
                </button>
                <button type="submit" className="solid-button">
                  Create task
                </button>
              </div>
            </form>
          )}

          <div className="project-task-list">
            {tasks.length ? (
              tasks.map((task) => (
                <article key={task._id} className={`project-task-card status-${task.status}`}>
                  <div className="task-copy">
                    <div className="task-meta-line">
                      <span className={`status-pill ${isTaskOverdue(task) ? 'overdue' : task.status}`}>
                        {isTaskOverdue(task) ? 'Overdue' : STATUS_LABELS[task.status]}
                      </span>
                      <span className={`priority-pill priority-${task.priority}`}>{PRIORITY_LABELS[task.priority]}</span>
                    </div>
                    <h4>{task.title}</h4>
                    <p>{task.description || 'No description added yet.'}</p>
                    <div className="task-detail-line">
                      <span>{task.assignedTo?.name || 'Unassigned'}</span>
                      <span>{formatTaskDate(task.dueDate)}</span>
                    </div>
                  </div>

                  <div className="task-side-actions">
                    <select
                      value={task.status}
                      onChange={(event) => handleUpdateTaskStatus(task._id, event.target.value)}
                      disabled={isAdmin}
                    >
                      {STATUS_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                    {isAdmin && (
                      <select
                        value={task.assignedTo?._id || ''}
                        onChange={(event) => handleUpdateTaskAssignment(task, event.target.value)}
                      >
                        {assignableMembers.map((member) => (
                          <option key={member._id} value={member._id}>
                            {member.name}
                          </option>
                        ))}
                      </select>
                    )}
                    {isAdmin && (
                      <button
                        type="button"
                        className="text-button danger"
                        onClick={() => handleDeleteTask(task._id)}
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </article>
              ))
            ) : (
              <div className="empty-inline">
                {isAdmin
                  ? 'No tasks yet. Add the first one to bring this project board to life.'
                  : 'No tasks are assigned to you in this project yet.'}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

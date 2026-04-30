import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { projectService, taskService } from '../services/api';
import { useAuthStore } from '../store';
import { toast } from 'react-toastify';
import '../styles/team.css';

export default function Team() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const isAdmin = user?.role === 'admin';
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadTeam = async () => {
      try {
        const { data: projects } = await projectService.getAll();
        const taskCollections = await Promise.all(
          projects.map(async (project) => {
            const { data } = await taskService.getByProject(project._id);
            return { project, tasks: data };
          })
        );

        const memberMap = new Map();

        projects.forEach((project) => {
          (project.members || []).forEach((member) => {
            if (!memberMap.has(member._id)) {
              memberMap.set(member._id, {
                ...member,
                projectIds: [],
                projectNames: [],
                activeTasks: 0,
                completedTasks: 0
              });
            }

            const current = memberMap.get(member._id);
            current.projectIds.push(project._id);
            current.projectNames.push(project.name);
          });
        });

        taskCollections.forEach(({ tasks }) => {
          tasks.forEach((task) => {
            if (!task.assignedTo || !memberMap.has(task.assignedTo._id)) {
              return;
            }

            const current = memberMap.get(task.assignedTo._id);
            if (task.status === 'done') {
              current.completedTasks += 1;
            } else {
              current.activeTasks += 1;
            }
          });
        });

        const nextMembers = Array.from(memberMap.values());
        setMembers(isAdmin ? nextMembers : nextMembers.filter((member) => member._id === user?._id));
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to load team');
      } finally {
        setLoading(false);
      }
    };

    loadTeam();
  }, [isAdmin, user?._id]);

  if (loading) {
    return <div className="loading">Loading team...</div>;
  }

  return (
    <div className="workspace-page">
      <section className="page-hero">
        <div className="page-title-block">
          <span className="eyebrow">Team board</span>
          <h2>{isAdmin ? 'See who is carrying what across the workspace.' : 'Track your contribution and progress.'}</h2>
          <p>
            {isAdmin
              ? 'Review team workload across every project and jump into the right board when needed.'
              : 'This view focuses on your own workload and the projects where you are contributing.'}
          </p>
        </div>
        <div className="page-actions">
          <button type="button" className="outline-button" onClick={() => navigate('/tasks')}>
            View tasks
          </button>
          <button type="button" className="solid-button" onClick={() => navigate('/settings')}>
            Open profile
          </button>
        </div>
      </section>

      <section className="team-grid">
        {members.length ? (
          members.map((member) => (
            <article key={member._id} className="panel team-card">
              <div className="team-card-header">
                <div className="team-avatar">{member.name.slice(0, 1).toUpperCase()}</div>
                <div>
                  <h3>{member.name}</h3>
                  <p>{member.email}</p>
                </div>
              </div>

              <div className="team-stat-strip">
                <div>
                  <span>Projects</span>
                  <strong>{member.projectNames.length}</strong>
                </div>
                <div>
                  <span>Active</span>
                  <strong>{member.activeTasks}</strong>
                </div>
                <div>
                  <span>Done</span>
                  <strong>{member.completedTasks}</strong>
                </div>
              </div>

              <div className="team-project-tags">
                {member.projectNames.map((projectName) => (
                  <span key={`${member._id}-${projectName}`}>{projectName}</span>
                ))}
              </div>

              <div className="card-actions">
                <button
                  type="button"
                  className="outline-button small"
                  onClick={() => navigate(isAdmin ? `/tasks?assignee=${member._id}` : '/tasks')}
                >
                  {isAdmin ? 'View tasks' : 'Open my tasks'}
                </button>
                <button
                  type="button"
                  className="solid-button small"
                  onClick={() => navigate(`/projects/${member.projectIds[0]}`)}
                >
                  Open board
                </button>
              </div>
            </article>
          ))
        ) : (
          <div className="panel empty-card">
            <p>No team members are attached to projects yet.</p>
            <button type="button" className="solid-button" onClick={() => navigate('/projects')}>
              Go to projects
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

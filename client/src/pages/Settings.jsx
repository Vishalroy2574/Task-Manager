import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/api';
import { useAuthStore } from '../store';
import { toast } from 'react-toastify';
import '../styles/settings.css';

export default function Settings() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const updateUser = useAuthStore((state) => state.updateUser);
  const logout = useAuthStore((state) => state.logout);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    avatar: user?.avatar || ''
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);

    try {
      const { data } = await authService.updateProfile(formData);
      updateUser(data.user);
      toast.success('Profile updated');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="workspace-page">
      <section className="page-hero">
        <div className="page-title-block">
          <span className="eyebrow">Settings</span>
          <h2>Keep your workspace identity tidy.</h2>
          <p>
            This page gives the new settings navigation a real destination with profile updates and
            quick account actions.
          </p>
        </div>
        <div className="page-actions">
          <button type="button" className="outline-button" onClick={() => navigate('/team')}>
            View team
          </button>
          <button type="button" className="solid-button" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </section>

      <section className="settings-grid">
        <article className="panel profile-summary-card">
          <div className="profile-circle">{user?.name?.slice(0, 1)?.toUpperCase() || 'U'}</div>
          <h3>{user?.name}</h3>
          <p>{user?.email}</p>
          <span className="role-badge">{user?.role === 'admin' ? 'Workspace admin' : 'Member'}</span>
        </article>

        <form className="panel settings-form-card" onSubmit={handleSubmit}>
          <div className="section-heading">
            <div>
              <span className="section-kicker">Profile details</span>
              <h3>Update your display info</h3>
            </div>
          </div>

          <label>
            <span>Name</span>
            <input
              type="text"
              value={formData.name}
              onChange={(event) => setFormData({ ...formData, name: event.target.value })}
              required
            />
          </label>

          <label>
            <span>Avatar URL</span>
            <input
              type="url"
              value={formData.avatar}
              onChange={(event) => setFormData({ ...formData, avatar: event.target.value })}
              placeholder="https://example.com/avatar.png"
            />
          </label>

          <label>
            <span>Email</span>
            <input type="email" value={user?.email || ''} disabled />
          </label>

          <div className="form-actions">
            <button type="submit" className="solid-button" disabled={saving}>
              {saving ? 'Saving...' : 'Save changes'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

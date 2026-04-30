import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useAuthStore } from './store';
import { authService } from './services/api';
import Navigation from './components/Navigation';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Projects from './pages/Projects';
import ProjectDetail from './pages/ProjectDetail';
import Tasks from './pages/Tasks';
import Team from './pages/Team';
import Settings from './pages/Settings';
import './styles/index.css';

function ProtectedRoute({ children }) {
  const token = useAuthStore((state) => state.token);
  return token ? children : <Navigate to="/login" />;
}

function LayoutWrapper({ children }) {
  const token = useAuthStore((state) => state.token);
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const showWorkspaceShell = token && !['/login', '/signup'].includes(location.pathname);

  return (
    <div
      className={`app-layout ${showWorkspaceShell ? 'with-shell' : 'auth-shell'} ${
        sidebarOpen ? 'sidebar-open' : 'sidebar-closed'
      }`}
    >
      {showWorkspaceShell && (
        <Navigation sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
      )}
      <main className={`main-content ${showWorkspaceShell ? 'with-nav' : 'auth-content'}`}>
        {children}
      </main>
    </div>
  );
}

export default function App() {
  const token = useAuthStore((state) => state.token);
  const updateUser = useAuthStore((state) => state.updateUser);
  const logout = useAuthStore((state) => state.logout);
  const [authReady, setAuthReady] = useState(!token);

  useEffect(() => {
    const syncProfile = async () => {
      if (!token) {
        setAuthReady(true);
        return;
      }

      try {
        const { data } = await authService.getProfile();
        updateUser(data);
      } catch (error) {
        logout();
      } finally {
        setAuthReady(true);
      }
    };

    syncProfile();
  }, [logout, token, updateUser]);

  if (!authReady) {
    return <div className="loading">Refreshing session...</div>;
  }

  return (
    <BrowserRouter>
      <ToastContainer position="bottom-right" autoClose={3000} />
      <LayoutWrapper>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/projects" element={<ProtectedRoute><Projects /></ProtectedRoute>} />
          <Route path="/projects/:id" element={<ProtectedRoute><ProjectDetail /></ProtectedRoute>} />
          <Route path="/tasks" element={<ProtectedRoute><Tasks /></ProtectedRoute>} />
          <Route path="/team" element={<ProtectedRoute><Team /></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
          <Route path="/" element={<Navigate to="/dashboard" />} />
        </Routes>
      </LayoutWrapper>
    </BrowserRouter>
  );
}

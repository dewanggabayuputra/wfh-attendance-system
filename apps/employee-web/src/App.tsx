import { useState } from 'react';
import AttendancePage from './pages/AttendancePage';
import ProfilePage from './pages/ProfilePage';
import LoginPage from './pages/LoginPage';
import { isAuthenticated, clearToken } from './services/auth.service';
import './index.css';

type Page = 'attendance' | 'profile';

export default function App() {
  const [loggedIn, setLoggedIn] = useState(isAuthenticated());
  const [page, setPage] = useState<Page>('attendance');

  function handleLogout() {
    clearToken();
    setLoggedIn(false);
    setPage('attendance');
  }

  if (!loggedIn) {
    return <LoginPage onLogin={() => setLoggedIn(true)} />;
  }

  const navItems: { key: Page; label: string; icon: string }[] = [
    { key: 'attendance', label: 'Kehadiran', icon: '📋' },
    { key: 'profile',    label: 'Profil Saya', icon: '👤' },
  ];

  return (
    <div className="app-layout">
      {/* Navbar */}
      <nav className="navbar">
        <div className="navbar-brand">
          <div className="navbar-brand-icon">🏢</div>
          <span className="navbar-brand-text">WorkFlow HRIS</span>
        </div>

        <div className="navbar-nav">
          {navItems.map(({ key, label, icon }) => (
            <button
              key={key}
              id={`nav-${key}`}
              className={`nav-btn${page === key ? ' active' : ''}`}
              onClick={() => setPage(key)}
            >
              <span>{icon}</span>
              {label}
            </button>
          ))}
        </div>

        <div className="navbar-actions">
          <div className="user-avatar" title="Profil">
            {/* Initials placeholder */}
            👤
          </div>
          <button
            id="logout-btn"
            className="btn btn-secondary btn-sm"
            onClick={handleLogout}
          >
            Keluar
          </button>
        </div>
      </nav>

      {/* Page content */}
      <div className="page-wrapper">
        {page === 'attendance' && <AttendancePage />}
        {page === 'profile'    && <ProfilePage />}
      </div>
    </div>
  );
}
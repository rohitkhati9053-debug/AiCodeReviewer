import { LogOut, Menu, Moon, Sun } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../hooks/useTheme';

export default function Topbar({ onMenu, stats }) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="topbar">
      <button className="icon-button mobile-only" type="button" onClick={onMenu} aria-label="Open menu">
        <Menu size={20} />
      </button>
      <div className="stats-strip" aria-label="Review stats">
        <span>{stats.totalReviews} reviews</span>
        <span>{stats.averageScore} avg score</span>
        <span>{stats.mostReviewedLanguage}</span>
      </div>
      <div className="profile-menu">
        <div>
          <strong>{user?.name}</strong>
          <small>{user?.email}</small>
        </div>
        <button className="icon-button" type="button" onClick={toggleTheme} aria-label="Toggle theme">
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        <button className="icon-button" type="button" onClick={logout} aria-label="Logout">
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
}

import { NavLink } from 'react-router-dom';
import { LayoutDashboard, FolderKanban, KanbanSquare, ListTodo } from 'lucide-react';

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/projects', label: 'Projects', icon: FolderKanban },
  { to: '/board', label: 'Task Board', icon: KanbanSquare },
  { to: '/tasks', label: 'Task List', icon: ListTodo },
];

export default function Sidebar() {
  return (
    <aside className="sidebar" aria-label="Main navigation">
      <div className="brand">
        <div className="brand-mark" aria-hidden="true">
          S
        </div>
        <span className="brand-name">SprintBoard</span>
      </div>

      <nav className="nav-list">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <Icon size={18} aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

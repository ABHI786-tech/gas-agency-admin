import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, FileText, LogOut, Flame } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { ThemeToggle } from './theme-toggle';

const Layout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Failed to log out', error);
    }
  };

  const menuItems = [
    { path: '/', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    { path: '/bookings', label: 'Bookings', icon: <FileText size={20} /> },
    { path: '/users', label: 'Users', icon: <Users size={20} /> },
    { path: '/inventory', label: 'Inventory', icon: <Flame size={20} /> },
  ];

  return (
    <div className="flex h-screen bg-background text-foreground">
      {/* Sidebar */}
      <aside className="w-64 bg-card border-r border-border flex flex-col shadow-sm">
        {/* Logo */}
        <div className="h-16 flex items-center px-6 border-b border-border gap-2">
          <div className="bg-primary rounded-lg p-1.5">
            <Flame size={22} className="text-primary-foreground fill-primary-foreground" />
          </div>
          <span className="font-bold text-xl text-foreground tracking-tight">GasAdmin</span>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 flex flex-col gap-1 px-3">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150 font-medium text-sm ${
                location.pathname === item.path
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              }`}
            >
              {item.icon}
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Sign Out */}
        <div className="p-4 border-t border-border">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-3 py-2 text-sm font-medium text-destructive rounded-lg hover:bg-destructive/10 transition-colors"
          >
            <LogOut size={18} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-card border-b border-border flex items-center justify-between px-8 shadow-sm">
          <h2 className="text-lg font-semibold text-foreground">
            {menuItems.find((m) => m.path === location.pathname)?.label || 'Gas Agency Portal'}
          </h2>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <div className="text-sm font-medium text-primary-foreground bg-primary px-4 py-1.5 rounded-full">
              Admin
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto p-8 bg-background">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;


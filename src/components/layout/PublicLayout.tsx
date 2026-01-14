import { ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Home, BarChart3, Users, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

interface PublicLayoutProps {
  children: ReactNode;
}

const PublicLayout = ({ children }: PublicLayoutProps) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, coach } = useAuth();

  const navItems = [
    { path: '/', label: 'Feeds', icon: Home },
    { path: '/team-stats', label: 'Team Stats', icon: BarChart3 },
    { path: '/player-stats', label: 'Player Stats', icon: Users },
  ];

  const dashboardItems = [
    { path: '/dashboard', label: 'Dashboard' },
    { path: '/dashboard/teams', label: 'My Teams' },
    { path: '/dashboard/players', label: 'Players' },
    { path: '/dashboard/matches', label: 'Matches' },
    { path: '/dashboard/match-requests', label: 'Requests' },
    { path: '/dashboard/stats', label: 'Statistics' },
    { path: '/dashboard/settings', label: 'Settings' },
  ];

  const isAuthenticated = !!user;
  const isDashboardRoute = location.pathname.startsWith('/dashboard');

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card border-b shadow-card">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            {/* Logo - Just Title */}
            <Link to="/" className="flex items-center">
              <span className="font-display text-2xl text-primary tracking-wide">PlayerSphere</span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-2">
              {navItems.map(({ path, label }) => (
                <Link key={path} to={path}>
                  <Button
                    variant="ghost"
                    className={`nav-btn ${
                      location.pathname === path 
                        ? 'nav-btn-active' 
                        : 'nav-btn-inactive'
                    }`}
                  >
                    {label}
                  </Button>
                </Link>
              ))}
            </nav>

            {/* Auth/Profile Button */}
            {isAuthenticated ? (
              <button 
                onClick={() => navigate('/dashboard')}
                className="profile-btn"
              >
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                    {coach?.full_name?.slice(0, 2).toUpperCase() || 'CO'}
                  </AvatarFallback>
                </Avatar>
                <span className="hidden sm:block text-sm font-medium">{coach?.full_name?.split(' ')[0] || 'Coach'}</span>
              </button>
            ) : (
              <Link to="/login">
                <Button className="nav-btn nav-btn-active flex items-center gap-2">
                  <User className="h-4 w-4" />
                  <span className="hidden sm:inline">Coach Login</span>
                </Button>
              </Link>
            )}
          </div>
        </div>

        {/* Mobile Navigation Scroll */}
        <div className="md:hidden border-t bg-background/50">
          <div className="container mx-auto px-4 py-2">
            <div className="nav-scroll">
              {(isDashboardRoute && isAuthenticated ? dashboardItems : navItems).map(({ path, label }) => (
                <Link key={path} to={path}>
                  <Button
                    size="sm"
                    variant="ghost"
                    className={`whitespace-nowrap rounded-full px-4 ${
                      location.pathname === path 
                        ? 'bg-primary text-primary-foreground' 
                        : 'bg-card border border-border'
                    }`}
                  >
                    {label}
                  </Button>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-6">
        {children}
      </main>

      {/* Minimal Footer */}
      <footer className="bg-card border-t py-4">
        <div className="container mx-auto px-4 text-center">
          <p className="text-xs text-muted-foreground">© 2024 PlayerSphere. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default PublicLayout;

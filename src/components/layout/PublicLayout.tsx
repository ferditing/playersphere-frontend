import { ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Home, BarChart3, Users, User, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface PublicLayoutProps {
  children: ReactNode;
}

const PublicLayout = ({ children }: PublicLayoutProps) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, coach, signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut();
    window.history.pushState({}, '', '/');
    navigate('/');
  };

  const navItems = [
    { path: '/', label: 'Feeds', icon: Home },
    { path: '/team-stats', label: 'Team Stats', icon: BarChart3 },
    { path: '/player-stats', label: 'Player Stats', icon: Users },
  ];

  const isAuthenticated = !!user;

  const getInitials = () => {
    if (!coach?.full_name) return 'CO';
    const names = coach.full_name.split(' ');
    if (names.length >= 2) {
      return `${names[0][0]}${names[1][0]}`.toUpperCase();
    }
    return names[0].slice(0, 2).toUpperCase();
  };

  // Instant navigation handler with URL refresh
  const handleNavClick = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    window.history.pushState({}, '', path);
    navigate(path);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header (scrolls away on public pages to give more space) */}
      <header className="bg-card border-b shadow-card">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <a href="/" onClick={(e) => handleNavClick(e, '/')} className="flex items-center">
              <span className="font-display text-2xl md:text-3xl text-primary font-bold tracking-wide">
                PlayerSphere
              </span>
            </a>

            {/* Desktop Navigation (visible on md+) */}
            <nav className="hidden md:flex items-center gap-2">
              {navItems.map(({ path, label }) => (
                <a key={path} href={path} onClick={(e) => handleNavClick(e, path)}>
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
                </a>
              ))}
            </nav>

            {/* Auth/Profile Button */}
            {isAuthenticated ? (
              <button 
                onClick={() => {
                  window.history.pushState({}, '', '/dashboard');
                  navigate('/dashboard');
                }}
                className="profile-btn"
              >
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="bg-primary text-primary-foreground text-xs font-semibold">
                    {getInitials()}
                  </AvatarFallback>
                </Avatar>
              </button>
            ) : (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="rounded-full">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="bg-muted text-muted-foreground">
                        <User className="h-4 w-4" />
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem onClick={() => {
                    window.history.pushState({}, '', '/login');
                    navigate('/login');
                  }}>
                    <User className="h-4 w-4 mr-2" />
                    Coach Login
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </div>

        {/* Top mobile nav removed: public nav lives in bottom fixed nav */}
      </header>

      {/* Main Content (add bottom padding to avoid fixed bottom nav overlap) */}
      <main className="flex-1 container mx-auto px-4 py-6 pb-28">
        {children}
      </main>

      {/* Minimal Footer */}
      <footer className="bg-card border-t py-4">
        <div className="container mx-auto px-4 text-center">
          <p className="text-xs text-muted-foreground">© 2024 PlayerSphere. All rights reserved.</p>
        </div>
      </footer>

      {/* Fixed bottom phone-style navigation (mobile only) */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden pointer-events-auto">
        <div className="w-full max-w-3xl mx-auto px-4">
          <div className="bg-card/95 backdrop-blur-sm border border-border rounded-t-2xl shadow-lg flex justify-between items-center py-2 px-3">
            {navItems.map(({ path, label, icon: Icon }) => {
              const active = location.pathname === path;
              return (
                <a
                  key={path}
                  href={path}
                  onClick={(e) => handleNavClick(e, path)}
                  className={
                    `flex flex-col items-center justify-center gap-1 px-3 py-1 rounded-md transition-colors ${
                      active ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
                    }`
                  }
                  aria-label={label}
                >
                  <Icon className={`h-6 w-6 ${active ? 'text-primary' : ''}`} />
                  <span className="text-[11px] font-medium">{label}</span>
                </a>
              );
            })}
          </div>
        </div>
      </nav>
    </div>
  );
};

export default PublicLayout;

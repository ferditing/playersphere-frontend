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
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card border-b shadow-card">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <a href="/" onClick={(e) => handleNavClick(e, '/')} className="flex items-center">
              <span className="font-display text-2xl md:text-3xl text-primary font-bold tracking-wide">
                PlayerSphere
              </span>
            </a>

            {/* Desktop Navigation */}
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

        {/* Mobile Navigation Scroll */}
        <div className="md:hidden border-t bg-background/50">
          <div className="container mx-auto px-4 py-2">
            <div className="nav-scroll">
              {navItems.map(({ path, label }) => (
                <a key={path} href={path} onClick={(e) => handleNavClick(e, path)}>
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
                </a>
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

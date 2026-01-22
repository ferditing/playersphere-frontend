import { ReactNode, useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Home, BarChart3, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import footballVideo from '@/assets/football-hero.mp4';

interface AuthLayoutProps {
  children: ReactNode;
}

const AuthLayout = ({ children }: AuthLayoutProps) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isReady, setIsReady] = useState(true); // Start as true for instant display

  const navItems = [
    { path: '/', label: 'Feeds', icon: Home },
    { path: '/team-stats', label: 'Team Stats', icon: BarChart3 },
    { path: '/player-stats', label: 'Player Stats', icon: Users },
  ];

  // Instant navigation handler with URL refresh
  const handleNavClick = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    // Force URL update in browser
    window.history.pushState({}, '', path);
    navigate(path, { replace: true });
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card border-b shadow-card">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" onClick={(e) => handleNavClick(e, '/')} className="flex items-center">
              <span className="font-display text-2xl md:text-3xl text-primary font-bold tracking-wide">
                PlayerSphere
              </span>
            </Link>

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
          </div>
        </div>

        {/* Bottom fixed phone-style navigation for auth pages (mobile only) */}
        <main className="pb-28" />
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
      </header>

      {/* Main Content - Render immediately without animations */}
      <div className="flex-1 flex">
        {/* Video Section - Desktop Only with lazy loading */}
        <div className="hidden lg:block lg:w-1/2 relative overflow-hidden bg-primary/10">
          <video
            autoPlay
            muted
            loop
            playsInline
            preload="none"
            className="absolute inset-0 w-full h-full object-cover"
          >
            <source src={footballVideo} type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-gradient-to-r from-primary/60 to-transparent" />
        </div>

        {/* Form Section - Display immediately */}
        <div className="flex-1 flex items-center justify-center p-6 md:p-8 overflow-y-auto">
          {children}
        </div>
      </div>

      {/* Minimal Footer */}
      <footer className="bg-card border-t py-4">
        <div className="container mx-auto px-4 text-center">
          <p className="text-xs text-muted-foreground">© 2024 PlayerSphere. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default AuthLayout;

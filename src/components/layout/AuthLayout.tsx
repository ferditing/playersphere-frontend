import { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, BarChart3, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import footballVideo from '@/assets/football-hero.mp4';

interface AuthLayoutProps {
  children: ReactNode;
}

const AuthLayout = ({ children }: AuthLayoutProps) => {
  const location = useLocation();

  const navItems = [
    { path: '/', label: 'Feeds', icon: Home },
    { path: '/team-stats', label: 'Team Stats', icon: BarChart3 },
    { path: '/player-stats', label: 'Player Stats', icon: Users },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card border-b shadow-card">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center">
              <span className="font-display text-2xl md:text-3xl text-primary font-bold tracking-wide">
                PlayerSphere
              </span>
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
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="md:hidden border-t bg-background/50">
          <div className="container mx-auto px-4 py-2">
            <div className="nav-scroll">
              {navItems.map(({ path, label }) => (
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
      <div className="flex-1 flex">
        {/* Video Section - Desktop Only */}
        <div className="hidden lg:block lg:w-1/2 relative overflow-hidden">
          <video
            autoPlay
            muted
            loop
            playsInline
            className="absolute inset-0 w-full h-full object-cover"
          >
            <source src={footballVideo} type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-gradient-to-r from-primary/80 to-primary/40" />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center text-white p-8">
              <h1 className="font-display text-5xl font-bold mb-4 drop-shadow-lg">
                PlayerSphere
              </h1>
              <p className="text-xl opacity-90 max-w-md drop-shadow-md">
                Your Football Life, Connected.
              </p>
            </div>
          </div>
        </div>

        {/* Form Section */}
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

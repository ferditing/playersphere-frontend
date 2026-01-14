import { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, BarChart3, Users, LogIn } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface PublicLayoutProps {
  children: ReactNode;
}

const PublicLayout = ({ children }: PublicLayoutProps) => {
  const location = useLocation();

  const navItems = [
    { path: '/', label: 'Feeds', icon: Home },
    { path: '/team-stats', label: 'Team Stats', icon: BarChart3 },
    { path: '/player-stats', label: 'Player Stats', icon: Users },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-primary text-primary-foreground shadow-lg">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                <span className="font-display text-xl">PS</span>
              </div>
              <span className="font-display text-2xl hidden sm:block">PlayerSphere</span>
            </Link>

            {/* Navigation */}
            <nav className="flex items-center gap-1">
              {navItems.map(({ path, label, icon: Icon }) => (
                <Link key={path} to={path}>
                  <Button
                    variant={location.pathname === path ? 'secondary' : 'ghost'}
                    className={location.pathname === path 
                      ? 'bg-white/20 text-white hover:bg-white/30' 
                      : 'text-white/80 hover:text-white hover:bg-white/10'
                    }
                  >
                    <Icon className="h-4 w-4 mr-2" />
                    <span className="hidden sm:inline">{label}</span>
                  </Button>
                </Link>
              ))}
            </nav>

            {/* Auth Button */}
            <Link to="/login">
              <Button variant="secondary" className="bg-white text-primary hover:bg-white/90">
                <LogIn className="h-4 w-4 mr-2" />
                Coach Login
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-card border-t py-8 mt-12">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p className="font-display text-lg text-primary mb-2">PlayerSphere</p>
          <p className="text-sm">Your Football Life, Connected. Play, Post, Progress.</p>
          <p className="text-xs mt-4">© 2024 PlayerSphere. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default PublicLayout;

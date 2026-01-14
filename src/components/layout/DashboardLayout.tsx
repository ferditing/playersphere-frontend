import { ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  Home, 
  Users, 
  Calendar, 
  BarChart3, 
  Settings, 
  LogOut, 
  Bell,
  Trophy,
  UserPlus,
  User
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useAuth } from '@/contexts/AuthContext';
import { usePendingInterests } from '@/hooks/useMatchInterests';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface DashboardLayoutProps {
  children: ReactNode;
}

const DashboardLayout = ({ children }: DashboardLayoutProps) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { coach, signOut, user } = useAuth();

  const { data: pendingInterests } = usePendingInterests(user?.id || '');

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  const publicNavItems = [
    { path: '/', label: 'Feeds', icon: Home },
    { path: '/team-stats', label: 'Team Stats', icon: BarChart3 },
    { path: '/player-stats', label: 'Player Stats', icon: Users },
  ];

  const dashboardNavItems = [
    { path: '/dashboard', label: 'Dashboard', icon: Home },
    { path: '/dashboard/teams', label: 'My Teams', icon: Trophy },
    { path: '/dashboard/players', label: 'Players', icon: Users },
    { path: '/dashboard/matches', label: 'Matches', icon: Calendar },
    { path: '/dashboard/match-requests', label: 'Requests', icon: UserPlus, badge: pendingInterests?.length },
    { path: '/dashboard/stats', label: 'Statistics', icon: BarChart3 },
    { path: '/dashboard/settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card border-b shadow-card">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            {/* Logo - Just Title */}
            <Link to="/dashboard" className="flex items-center">
              <span className="font-display text-2xl text-primary tracking-wide">PlayerSphere</span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-2">
              {publicNavItems.map(({ path, label }) => (
                <Link key={path} to={path}>
                  <Button
                    variant="ghost"
                    size="sm"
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
              <div className="w-px h-6 bg-border mx-2" />
              {dashboardNavItems.slice(0, 5).map(({ path, label, badge }) => (
                <Link key={path} to={path}>
                  <Button
                    variant="ghost"
                    size="sm"
                    className={`nav-btn relative ${
                      location.pathname === path 
                        ? 'nav-btn-active' 
                        : 'nav-btn-inactive'
                    }`}
                  >
                    {label}
                    {badge && badge > 0 && (
                      <span className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground text-xs w-5 h-5 rounded-full flex items-center justify-center">
                        {badge}
                      </span>
                    )}
                  </Button>
                </Link>
              ))}
            </nav>

            {/* Right Side - Notifications & Profile */}
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon" className="relative rounded-full">
                <Bell className="h-5 w-5" />
                {pendingInterests && pendingInterests.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground text-xs w-5 h-5 rounded-full flex items-center justify-center">
                    {pendingInterests.length}
                  </span>
                )}
              </Button>

              {/* Profile Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="profile-btn">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                        {coach?.full_name?.slice(0, 2).toUpperCase() || 'CO'}
                      </AvatarFallback>
                    </Avatar>
                    <div className="hidden sm:block text-left">
                      <p className="text-sm font-medium leading-none">{coach?.full_name?.split(' ')[0] || 'Coach'}</p>
                      <p className="text-xs text-muted-foreground">{coach?.city || 'Location'}</p>
                    </div>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <div className="px-3 py-2">
                    <p className="font-medium">{coach?.full_name}</p>
                    <p className="text-sm text-muted-foreground">{coach?.city}, {coach?.country}</p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => navigate('/dashboard/settings')}>
                    <User className="h-4 w-4 mr-2" />
                    Profile Settings
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate('/dashboard/stats')}>
                    <BarChart3 className="h-4 w-4 mr-2" />
                    Statistics
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleSignOut} className="text-destructive focus:text-destructive">
                    <LogOut className="h-4 w-4 mr-2" />
                    Sign Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>

        {/* Mobile/Tablet Scroll Navigation */}
        <div className="lg:hidden border-t bg-background/50">
          <div className="container mx-auto px-4 py-2">
            <div className="nav-scroll">
              {dashboardNavItems.map(({ path, label, badge }) => (
                <Link key={path} to={path}>
                  <Button
                    size="sm"
                    variant="ghost"
                    className={`whitespace-nowrap rounded-full px-4 relative ${
                      location.pathname === path 
                        ? 'bg-primary text-primary-foreground' 
                        : 'bg-card border border-border'
                    }`}
                  >
                    {label}
                    {badge && badge > 0 && (
                      <span className="ml-1 bg-destructive text-destructive-foreground text-xs px-1.5 rounded-full">
                        {badge}
                      </span>
                    )}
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

export default DashboardLayout;

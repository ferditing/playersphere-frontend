import { ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  Home, 
  Users, 
  Calendar, 
  BarChart3, 
  LogOut,
  MessageSquare,
  Trophy,
  UserPlus,
  Settings
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useAuth } from '@/contexts/AuthContext';
import { usePendingInterests } from '@/hooks/useMatchInterests';
import DashboardSidebar from './DashboardSidebar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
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
    window.history.pushState({}, '', '/login');
    navigate('/login');
  };

  // Instant navigation handler with URL refresh
  const handleNavClick = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    window.history.pushState({}, '', path);
    navigate(path);
  };

  const publicNavItems = [
    { path: '/', label: 'Feeds', icon: Home },
    { path: '/team-stats', label: 'Team Stats', icon: BarChart3 },
    { path: '/player-stats', label: 'Player Stats', icon: Users },
  ];

  const mobileNavItems = [
    { path: '/dashboard', label: 'Dashboard', icon: Home },
    { path: '/dashboard/teams', label: 'My Teams', icon: Trophy },
    { path: '/dashboard/players', label: 'Players', icon: Users },
    { path: '/dashboard/matches', label: 'Matches', icon: Calendar },
    { path: '/dashboard/match-requests', label: 'Requests', icon: UserPlus, badge: pendingInterests?.length },
    { path: '/dashboard/stats', label: 'Statistics', icon: BarChart3 },
    { path: '/dashboard/settings', label: 'Settings', icon: Settings },
  ];

  const getInitials = () => {
    if (!coach?.full_name) return 'CO';
    const names = coach.full_name.split(' ');
    if (names.length >= 2) {
      return `${names[0][0]}${names[1][0]}`.toUpperCase();
    }
    return names[0].slice(0, 2).toUpperCase();
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card border-b shadow-card">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <a href="/dashboard" onClick={(e) => handleNavClick(e, '/dashboard')} className="flex items-center">
              <span className="font-display text-2xl md:text-3xl text-primary font-bold tracking-wide">
                PlayerSphere
              </span>
            </a>

            {/* Desktop Navigation for public pages (visible on md+) */}
            <nav className="hidden md:flex items-center gap-2">
              {publicNavItems.map(({ path, label }) => (
                <a key={path} href={path} onClick={(e) => handleNavClick(e, path)}>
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
                </a>
              ))}
            </nav>

            {/* Right Side - Messages & Profile */}
            <div className="flex items-center gap-3">
              {/* Messages Button */}
              <Button 
                variant="ghost" 
                size="icon" 
                className="relative rounded-full"
                onClick={() => {
                  window.history.pushState({}, '', '/dashboard/messages');
                  navigate('/dashboard/messages');
                }}
              >
                <MessageSquare className="h-5 w-5" />
                {pendingInterests && pendingInterests.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground text-xs w-5 h-5 rounded-full flex items-center justify-center">
                    {pendingInterests.length}
                  </span>
                )}
              </Button>

              {/* Profile - Initials Only (Desktop) */}
              <div className="hidden lg:block">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Avatar className="h-9 w-9 cursor-pointer">
                      <AvatarFallback className="bg-primary text-primary-foreground text-sm font-semibold">
                        {getInitials()}
                      </AvatarFallback>
                    </Avatar>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuItem onClick={handleSignOut} className="text-destructive focus:text-destructive">
                      <LogOut className="h-4 w-4 mr-2" />
                      Sign Out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              {/* Profile with Sign Out - Mobile */}
              <div className="lg:hidden">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="profile-btn">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                          {getInitials()}
                        </AvatarFallback>
                      </Avatar>
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuItem onClick={handleSignOut} className="text-destructive focus:text-destructive">
                      <LogOut className="h-4 w-4 mr-2" />
                      Sign Out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile/Tablet Scroll Navigation */}
        <div className="lg:hidden border-t bg-background/50">
          <div className="container mx-auto px-4 py-2">
            <div className="nav-scroll">
              {mobileNavItems.map(({ path, label, badge }) => (
                <a key={path} href={path} onClick={(e) => handleNavClick(e, path)}>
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
                </a>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content with Sidebar */}
      <div className="flex-1 flex">
        {/* Desktop Sidebar */}
        <DashboardSidebar />

        {/* Content Area */}
        <main className="flex-1 container mx-auto px-4 py-6 lg:max-w-none lg:px-6">
          {children}
        </main>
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

export default DashboardLayout;

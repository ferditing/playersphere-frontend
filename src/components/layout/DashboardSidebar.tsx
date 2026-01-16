import { useLocation, useNavigate } from 'react-router-dom';
import { 
  Home, 
  Users, 
  Calendar, 
  BarChart3, 
  Settings, 
  LogOut, 
  Trophy,
  UserPlus,
  Gamepad2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { usePendingInterests } from '@/hooks/useMatchInterests';
import { cn } from '@/lib/utils';

const DashboardSidebar = () => {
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

  const pendingCount = pendingInterests?.length || 0;

  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: Home },
    { path: '/dashboard/teams', label: 'My Teams', icon: Trophy },
    { path: '/dashboard/players', label: 'Players', icon: Users },
    { path: '/dashboard/matches', label: 'Matches', icon: Calendar },
    { path: '/dashboard/live-control', label: 'Live Control', icon: Gamepad2 },
    { path: '/dashboard/match-requests', label: 'Requests', icon: UserPlus, badge: pendingCount },
    { path: '/dashboard/stats', label: 'Statistics', icon: BarChart3 },
    { path: '/dashboard/settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside className="hidden lg:flex w-64 bg-card border-r flex-col h-[calc(100vh-4rem)] sticky top-16">
      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map(({ path, label, icon: Icon, badge }) => {
          const isActive = location.pathname === path;
          const hasBadge = typeof badge !== 'undefined';
          
          return (
            <a key={path} href={path} onClick={(e) => handleNavClick(e, path)}>
              <Button
                variant="ghost"
                className={cn(
                  "w-full justify-start gap-3 h-11 text-base font-medium relative",
                  isActive 
                    ? "bg-primary/10 text-primary hover:bg-primary/15 border-l-4 border-primary rounded-l-none" 
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                )}
              >
                <Icon className="h-5 w-5" />
                <span className="relative">
                  {label}
                  {/* Badge positioned at top-end of the word */}
                  {hasBadge && (
                    <span className={cn(
                      "absolute -top-2 -right-5 min-w-[18px] h-[18px] flex items-center justify-center",
                      "text-[10px] font-bold rounded-full px-1",
                      "transform translate-x-full",
                      badge > 0 
                        ? 'bg-destructive text-destructive-foreground animate-pulse shadow-lg shadow-destructive/30' 
                        : 'bg-muted text-muted-foreground'
                    )}>
                      {badge}
                    </span>
                  )}
                </span>
              </Button>
            </a>
          );
        })}
      </nav>

      {/* Sign Out */}
      <div className="p-4 border-t">
        <Button
          variant="ghost"
          onClick={handleSignOut}
          className="w-full justify-start gap-3 h-11 text-destructive hover:text-destructive hover:bg-destructive/10"
        >
          <LogOut className="h-5 w-5" />
          Sign Out
        </Button>
      </div>
    </aside>
  );
};

export default DashboardSidebar;

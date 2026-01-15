import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  Home, 
  Users, 
  Calendar, 
  BarChart3, 
  Settings, 
  LogOut, 
  Trophy,
  UserPlus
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
    navigate('/login');
  };

  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: Home },
    { path: '/dashboard/teams', label: 'My Teams', icon: Trophy },
    { path: '/dashboard/players', label: 'Players', icon: Users },
    { path: '/dashboard/matches', label: 'Matches', icon: Calendar },
    { path: '/dashboard/match-requests', label: 'Requests', icon: UserPlus, badge: pendingInterests?.length },
    { path: '/dashboard/stats', label: 'Statistics', icon: BarChart3 },
    { path: '/dashboard/settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside className="hidden lg:flex w-64 bg-card border-r flex-col h-[calc(100vh-4rem)] sticky top-16">
      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map(({ path, label, icon: Icon, badge }) => {
          const isActive = location.pathname === path;
          return (
            <Link key={path} to={path}>
              <Button
                variant="ghost"
                className={cn(
                  "w-full justify-start gap-3 h-11 text-base font-medium",
                  isActive 
                    ? "bg-primary/10 text-primary hover:bg-primary/15 border-l-4 border-primary rounded-l-none" 
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                )}
              >
                <Icon className="h-5 w-5" />
                {label}
                {typeof badge !== 'undefined' && (
                  <span className={`
                    ml-auto min-w-[20px] h-5 flex items-center justify-center text-xs font-bold rounded-full
                    ${badge > 0 
                      ? 'bg-primary text-primary-foreground animate-pulse' 
                      : 'bg-muted text-muted-foreground'
                    }
                  `}>
                    {badge}
                  </span>
                )}
              </Button>
            </Link>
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

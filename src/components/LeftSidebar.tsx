import { 
  User, 
  Users, 
  Clock, 
  Bookmark, 
  Users2, 
  PlayCircle, 
  Store, 
  Newspaper,
  Calendar,
  ChevronDown,
  Trophy,
  Tv
} from "lucide-react";

const menuItems = [
  { icon: User, label: "Charlie Kartel", isProfile: true },
  { icon: Users, label: "Friends", badge: "15+" },
  { icon: Clock, label: "Memories" },
  { icon: Bookmark, label: "Saved" },
  { icon: Users2, label: "Groups" },
  { icon: PlayCircle, label: "Video" },
  { icon: Store, label: "Marketplace" },
  { icon: Newspaper, label: "Feeds" },
  { icon: Calendar, label: "Events" },
];

const shortcuts = [
  { label: "FC Thunder Fans", icon: "⚽" },
  { label: "Local Football League", icon: "🏆" },
  { label: "Player Trading Community", icon: "💼" },
];

const LeftSidebar = () => {
  return (
    <aside className="hidden lg:block w-[280px] fixed left-0 top-14 bottom-0 overflow-y-auto p-2">
      <nav className="space-y-1">
        {menuItems.map((item, index) => (
          <div
            key={index}
            className="sidebar-item"
          >
            {item.isProfile ? (
              <div className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center">
                <User className="h-5 w-5 text-muted-foreground" />
              </div>
            ) : (
              <div className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center">
                <item.icon className="h-5 w-5 text-primary" />
              </div>
            )}
            <span className="font-medium text-foreground text-sm">{item.label}</span>
            {item.badge && (
              <span className="ml-auto bg-destructive text-destructive-foreground text-xs px-2 py-0.5 rounded-full">
                {item.badge}
              </span>
            )}
          </div>
        ))}
        
        <div className="sidebar-item">
          <div className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center">
            <ChevronDown className="h-5 w-5 text-foreground" />
          </div>
          <span className="font-medium text-foreground text-sm">See more</span>
        </div>
      </nav>

      <div className="border-t border-border my-3" />

      {/* Your shortcuts */}
      <div className="px-2">
        <h3 className="text-muted-foreground font-semibold text-sm mb-2">Your shortcuts</h3>
        <div className="space-y-1">
          {shortcuts.map((item, index) => (
            <div key={index} className="sidebar-item">
              <div className="w-9 h-9 rounded-lg bg-secondary flex items-center justify-center text-lg">
                {item.icon}
              </div>
              <span className="font-medium text-foreground text-sm">{item.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-border my-3" />

      {/* Live Matches Shortcut */}
      <div className="px-2">
        <h3 className="text-muted-foreground font-semibold text-sm mb-2 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-destructive animate-pulse" />
          Live Now
        </h3>
        <div className="sidebar-item bg-destructive/10">
          <div className="w-9 h-9 rounded-lg bg-destructive/20 flex items-center justify-center">
            <Tv className="h-5 w-5 text-destructive" />
          </div>
          <div className="flex-1">
            <span className="font-medium text-foreground text-sm block">2 Live Matches</span>
            <span className="text-xs text-muted-foreground">Watch now</span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="px-2 py-4 mt-4 text-xs text-muted-foreground">
        Privacy · Terms · Advertising · Cookies · © 2026 PlayerSphere
      </div>
    </aside>
  );
};

export default LeftSidebar;

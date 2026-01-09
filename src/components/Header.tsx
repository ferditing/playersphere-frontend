import { useState } from "react";
import { Button } from "@/components/ui/button";
import { 
  Search, 
  Menu, 
  Home, 
  Users, 
  PlayCircle, 
  Store, 
  Bell, 
  MessageCircle,
  Plus,
  User
} from "lucide-react";
import { cn } from "@/lib/utils";

const Header = () => {
  const [activeTab, setActiveTab] = useState("home");

  const navTabs = [
    { id: "home", icon: Home, label: "Home" },
    { id: "friends", icon: Users, label: "Friends" },
    { id: "watch", icon: PlayCircle, label: "Watch" },
    { id: "marketplace", icon: Store, label: "Marketplace" },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-card shadow-sm border-b border-border">
      <div className="flex items-center justify-between h-14 px-4">
        {/* Left - Logo & Search */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
            <span className="font-display text-xl text-primary-foreground">PS</span>
          </div>
          
          <div className="hidden md:flex items-center bg-secondary rounded-full px-3 py-2">
            <Search className="h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search PlayerSphere"
              className="bg-transparent border-none outline-none ml-2 text-sm w-48 placeholder:text-muted-foreground"
            />
          </div>
          
          <Button variant="ghost" size="icon" className="md:hidden bg-secondary rounded-full">
            <Search className="h-5 w-5 text-muted-foreground" />
          </Button>
        </div>

        {/* Center - Navigation Tabs (Desktop) */}
        <nav className="hidden md:flex items-center justify-center flex-1 max-w-lg mx-auto">
          {navTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex-1 flex items-center justify-center py-3 border-b-3 transition-colors",
                activeTab === tab.id
                  ? "text-primary border-b-[3px] border-primary"
                  : "text-muted-foreground hover:bg-secondary border-b-[3px] border-transparent rounded-lg"
              )}
            >
              <tab.icon className="h-6 w-6" />
            </button>
          ))}
        </nav>

        {/* Right - Actions */}
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="bg-secondary rounded-full hidden sm:flex">
            <Plus className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon" className="bg-secondary rounded-full hidden sm:flex relative">
            <MessageCircle className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon" className="bg-secondary rounded-full relative">
            <Bell className="h-5 w-5" />
            <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-destructive text-[11px] font-bold flex items-center justify-center text-destructive-foreground">
              3
            </span>
          </Button>
          <Button variant="ghost" size="icon" className="bg-secondary rounded-full">
            <User className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon" className="md:hidden">
            <Menu className="h-6 w-6" />
          </Button>
        </div>
      </div>

      {/* Mobile Navigation */}
      <nav className="md:hidden flex items-center justify-around border-t border-border">
        {navTabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "flex-1 flex items-center justify-center py-2 border-b-[3px] transition-colors",
              activeTab === tab.id
                ? "text-primary border-primary"
                : "text-muted-foreground border-transparent"
            )}
          >
            <tab.icon className="h-6 w-6" />
          </button>
        ))}
      </nav>
    </header>
  );
};

export default Header;

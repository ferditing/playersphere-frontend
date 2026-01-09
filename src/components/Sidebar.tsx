import { Trophy, TrendingUp, Flame, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import TopPlayerCard from "./TopPlayerCard";
import UpcomingMatchCard from "./UpcomingMatchCard";

const topPlayers = [
  { rank: 1, name: "Marcus Rodriguez", team: "FC Thunder", goals: 23, assists: 12 },
  { rank: 2, name: "Ahmed Salah", team: "United Stars", goals: 19, assists: 8 },
  { rank: 3, name: "James Okonkwo", team: "Metro FC", goals: 17, assists: 15 },
  { rank: 4, name: "Carlos Mendes", team: "Dynamo Kings", goals: 16, assists: 9 },
  { rank: 5, name: "David Osei", team: "Phoenix FC", goals: 15, assists: 11 },
];

const upcomingMatches = [
  { homeTeam: "FC Thunder", awayTeam: "Metro FC", date: "Today", time: "19:00", venue: "Thunder Arena" },
  { homeTeam: "United Stars", awayTeam: "Phoenix FC", date: "Tomorrow", time: "15:30", venue: "Stars Stadium" },
  { homeTeam: "Dynamo Kings", awayTeam: "Royal Athletic", date: "Jan 12", time: "20:00", venue: "Kings Park" },
];

const Sidebar = () => {
  return (
    <aside className="space-y-6">
      {/* Top Scorers */}
      <div className="gradient-card rounded-xl border border-border overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-gold" />
            <h3 className="font-semibold text-foreground">Top Scorers</h3>
          </div>
          <Button variant="ghost" size="sm" className="text-xs text-primary gap-1">
            View All <ArrowRight className="h-3 w-3" />
          </Button>
        </div>
        <div className="p-3 space-y-2">
          {topPlayers.map((player) => (
            <TopPlayerCard key={player.rank} {...player} />
          ))}
        </div>
      </div>

      {/* Upcoming Matches */}
      <div className="gradient-card rounded-xl border border-border overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <div className="flex items-center gap-2">
            <Flame className="h-5 w-5 text-live" />
            <h3 className="font-semibold text-foreground">Upcoming</h3>
          </div>
          <Button variant="ghost" size="sm" className="text-xs text-primary gap-1">
            Schedule <ArrowRight className="h-3 w-3" />
          </Button>
        </div>
        <div className="p-3 space-y-3">
          {upcomingMatches.map((match, index) => (
            <UpcomingMatchCard key={index} {...match} />
          ))}
        </div>
      </div>

      {/* CTA Card */}
      <div className="gradient-primary rounded-xl p-6 text-center shadow-glow">
        <h3 className="font-display text-2xl text-primary-foreground mb-2">Join a Team</h3>
        <p className="text-sm text-primary-foreground/80 mb-4">
          Connect with local teams and start your football journey today.
        </p>
        <Button variant="glass" className="w-full font-semibold">
          Find Teams Near You
        </Button>
      </div>
    </aside>
  );
};

export default Sidebar;

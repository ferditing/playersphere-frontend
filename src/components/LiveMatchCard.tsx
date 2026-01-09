import { Circle, Play, Users } from "lucide-react";
import { Button } from "@/components/ui/button";

interface MatchEvent {
  minute: number;
  type: "goal" | "yellow" | "red" | "sub";
  player: string;
  team: "home" | "away";
}

interface LiveMatchCardProps {
  homeTeam: string;
  awayTeam: string;
  homeScore: number;
  awayScore: number;
  minute: number;
  homeTeamLogo?: string;
  awayTeamLogo?: string;
  venue?: string;
  viewers?: number;
  events?: MatchEvent[];
  hasStream?: boolean;
}

const LiveMatchCard = ({
  homeTeam,
  awayTeam,
  homeScore,
  awayScore,
  minute,
  venue = "Local Stadium",
  viewers = 1234,
  events = [],
  hasStream = true,
}: LiveMatchCardProps) => {
  const getEventIcon = (type: string) => {
    switch (type) {
      case "goal":
        return "⚽";
      case "yellow":
        return "🟨";
      case "red":
        return "🟥";
      case "sub":
        return "🔄";
      default:
        return "•";
    }
  };

  return (
    <div className="gradient-card rounded-xl border border-border overflow-hidden shadow-card hover:shadow-glow transition-shadow duration-300 group">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2 bg-secondary/50 border-b border-border">
        <div className="flex items-center gap-2">
          <Circle className="h-2 w-2 fill-live text-live animate-pulse" />
          <span className="text-xs font-bold uppercase tracking-wider text-live">Live</span>
          <span className="text-xs text-muted-foreground ml-2">{minute}'</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Users className="h-3 w-3" />
          <span>{viewers.toLocaleString()} watching</span>
        </div>
      </div>

      {/* Score Display */}
      <div className="p-6">
        <div className="flex items-center justify-between">
          {/* Home Team */}
          <div className="flex-1 text-center">
            <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-secondary flex items-center justify-center border border-border">
              <span className="font-display text-2xl text-foreground">{homeTeam.slice(0, 2).toUpperCase()}</span>
            </div>
            <h3 className="font-semibold text-foreground text-sm">{homeTeam}</h3>
          </div>

          {/* Score */}
          <div className="px-6">
            <div className="font-display text-5xl text-foreground score-glow tracking-wider">
              {homeScore} <span className="text-muted-foreground">-</span> {awayScore}
            </div>
          </div>

          {/* Away Team */}
          <div className="flex-1 text-center">
            <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-secondary flex items-center justify-center border border-border">
              <span className="font-display text-2xl text-foreground">{awayTeam.slice(0, 2).toUpperCase()}</span>
            </div>
            <h3 className="font-semibold text-foreground text-sm">{awayTeam}</h3>
          </div>
        </div>

        {/* Recent Events */}
        {events.length > 0 && (
          <div className="mt-4 pt-4 border-t border-border">
            <div className="flex flex-wrap gap-2">
              {events.slice(0, 3).map((event, index) => (
                <div
                  key={index}
                  className="flex items-center gap-1 px-2 py-1 rounded-full bg-secondary text-xs"
                >
                  <span>{event.minute}'</span>
                  <span>{getEventIcon(event.type)}</span>
                  <span className="text-muted-foreground">{event.player}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Venue & Actions */}
        <div className="mt-4 pt-4 border-t border-border flex items-center justify-between">
          <span className="text-xs text-muted-foreground">{venue}</span>
          {hasStream && (
            <Button variant="hero" size="sm" className="gap-2">
              <Play className="h-4 w-4" />
              Watch Live
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default LiveMatchCard;

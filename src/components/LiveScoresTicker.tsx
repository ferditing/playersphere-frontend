import { Circle } from "lucide-react";

interface LiveMatch {
  id: string;
  homeTeam: string;
  awayTeam: string;
  homeScore: number;
  awayScore: number;
  minute: number;
  isLive: boolean;
}

const liveMatches: LiveMatch[] = [
  { id: "1", homeTeam: "FC Thunder", awayTeam: "City Wolves", homeScore: 2, awayScore: 1, minute: 67, isLive: true },
  { id: "2", homeTeam: "United Stars", awayTeam: "Metro FC", homeScore: 0, awayScore: 0, minute: 23, isLive: true },
  { id: "3", homeTeam: "Dynamo Kings", awayTeam: "Striker FC", homeScore: 3, awayScore: 2, minute: 88, isLive: true },
  { id: "4", homeTeam: "Phoenix FC", awayTeam: "Golden Eagles", homeScore: 1, awayScore: 1, minute: 45, isLive: true },
  { id: "5", homeTeam: "Royal Athletic", awayTeam: "North United", homeScore: 2, awayScore: 0, minute: 55, isLive: true },
];

const LiveScoresTicker = () => {
  return (
    <div className="w-full bg-secondary/50 border-y border-border overflow-hidden">
      <div className="flex items-center">
        {/* Live Label */}
        <div className="flex-shrink-0 px-4 py-2 gradient-live flex items-center gap-2">
          <Circle className="h-2 w-2 fill-current animate-pulse" />
          <span className="font-bold text-sm uppercase tracking-wider text-primary-foreground">Live</span>
        </div>

        {/* Scrolling Ticker */}
        <div className="flex-1 overflow-hidden">
          <div className="flex animate-ticker whitespace-nowrap">
            {[...liveMatches, ...liveMatches].map((match, index) => (
              <div
                key={`${match.id}-${index}`}
                className="flex items-center gap-4 px-6 py-2 border-r border-border cursor-pointer hover:bg-secondary/50 transition-colors"
              >
                <span className="text-sm text-muted-foreground">{match.minute}'</span>
                <div className="flex items-center gap-3">
                  <span className="font-medium text-foreground">{match.homeTeam}</span>
                  <span className="font-display text-xl text-primary score-glow">
                    {match.homeScore} - {match.awayScore}
                  </span>
                  <span className="font-medium text-foreground">{match.awayTeam}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveScoresTicker;

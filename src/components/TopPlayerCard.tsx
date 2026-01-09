import { TrendingUp, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface TopPlayerCardProps {
  rank: number;
  name: string;
  team: string;
  goals: number;
  assists: number;
  isVerified?: boolean;
}

const TopPlayerCard = ({
  rank,
  name,
  team,
  goals,
  assists,
  isVerified = true,
}: TopPlayerCardProps) => {
  return (
    <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors group cursor-pointer">
      {/* Rank */}
      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-display text-lg ${
        rank === 1 ? "bg-gold/20 text-gold" :
        rank === 2 ? "bg-foreground/20 text-foreground" :
        rank === 3 ? "bg-live/20 text-live" :
        "bg-secondary text-muted-foreground"
      }`}>
        {rank}
      </div>

      {/* Avatar */}
      <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center flex-shrink-0">
        <span className="text-sm font-bold text-primary-foreground">
          {name.split(" ").map(n => n[0]).join("")}
        </span>
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1">
          <span className="font-medium text-foreground text-sm truncate">{name}</span>
          {isVerified && <CheckCircle className="h-3 w-3 text-primary fill-primary flex-shrink-0" />}
        </div>
        <span className="text-xs text-muted-foreground">{team}</span>
      </div>

      {/* Stats */}
      <div className="text-right flex-shrink-0">
        <div className="flex items-center gap-1 text-sm">
          <span className="font-bold text-primary">{goals}</span>
          <span className="text-muted-foreground text-xs">G</span>
          <span className="text-muted-foreground mx-1">/</span>
          <span className="font-bold text-accent">{assists}</span>
          <span className="text-muted-foreground text-xs">A</span>
        </div>
      </div>
    </div>
  );
};

export default TopPlayerCard;

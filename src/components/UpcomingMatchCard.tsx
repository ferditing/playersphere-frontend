import { Calendar, Clock, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";

interface UpcomingMatchCardProps {
  homeTeam: string;
  awayTeam: string;
  date: string;
  time: string;
  venue: string;
}

const UpcomingMatchCard = ({
  homeTeam,
  awayTeam,
  date,
  time,
  venue,
}: UpcomingMatchCardProps) => {
  return (
    <div className="gradient-card rounded-lg border border-border p-4 hover:border-primary/50 transition-colors group">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Calendar className="h-3 w-3" />
          <span>{date}</span>
          <Clock className="h-3 w-3 ml-2" />
          <span>{time}</span>
        </div>
      </div>

      <div className="flex items-center justify-between gap-4">
        <div className="flex-1 text-center">
          <div className="w-10 h-10 mx-auto mb-2 rounded-full bg-secondary flex items-center justify-center border border-border group-hover:border-primary/30 transition-colors">
            <span className="font-display text-sm text-foreground">{homeTeam.slice(0, 2).toUpperCase()}</span>
          </div>
          <span className="text-xs font-medium text-foreground line-clamp-1">{homeTeam}</span>
        </div>

        <div className="font-display text-lg text-muted-foreground">VS</div>

        <div className="flex-1 text-center">
          <div className="w-10 h-10 mx-auto mb-2 rounded-full bg-secondary flex items-center justify-center border border-border group-hover:border-primary/30 transition-colors">
            <span className="font-display text-sm text-foreground">{awayTeam.slice(0, 2).toUpperCase()}</span>
          </div>
          <span className="text-xs font-medium text-foreground line-clamp-1">{awayTeam}</span>
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-border flex items-center justify-between">
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <MapPin className="h-3 w-3" />
          <span className="line-clamp-1">{venue}</span>
        </div>
        <Button variant="outline" size="sm" className="text-xs h-7">
          Set Reminder
        </Button>
      </div>
    </div>
  );
};

export default UpcomingMatchCard;

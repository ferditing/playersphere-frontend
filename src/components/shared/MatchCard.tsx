import { format } from 'date-fns';
import { Calendar, MapPin, Clock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import type { Match } from '@/types';

interface MatchCardProps {
  match: Match;
  onClick?: () => void;
}

const MatchCard = ({ match, onClick }: MatchCardProps) => {
  const isLive = match.status === 'live';
  const isFinished = match.status === 'finished';
  const isScheduled = match.status === 'scheduled';

  const getStatusBadge = () => {
    if (isLive) {
      return (
        <Badge className="bg-destructive text-destructive-foreground animate-pulse">
          🔴 LIVE {match.current_minute}'
        </Badge>
      );
    }
    if (isFinished) {
      return <Badge variant="secondary">FT</Badge>;
    }
    return (
      <Badge variant="outline">
        {format(new Date(match.match_date), 'MMM d, HH:mm')}
      </Badge>
    );
  };

  return (
    <div 
      className={`
        bg-card rounded-lg border p-4 transition-all cursor-pointer
        ${isLive ? 'border-destructive shadow-lg' : 'hover:shadow-md hover:border-primary/50'}
      `}
      onClick={onClick}
    >
      {/* Status Badge */}
      <div className="flex items-center justify-between mb-4">
        {getStatusBadge()}
        {match.competition && (
          <span className="text-xs text-muted-foreground">{match.competition}</span>
        )}
      </div>

      {/* Teams and Score */}
      <div className="flex items-center justify-between gap-4">
        {/* Home Team */}
        <div className="flex-1 text-center">
          <div className="w-12 h-12 mx-auto mb-2 rounded-full bg-secondary flex items-center justify-center border-2 border-border">
            <span className="font-display text-lg">
              {match.home_team?.name?.slice(0, 2).toUpperCase() || 'HM'}
            </span>
          </div>
          <p className="font-medium text-sm truncate">
            {match.home_team?.name || 'Home Team'}
          </p>
        </div>

        {/* Score */}
        <div className="flex flex-col items-center">
          {isScheduled ? (
            <div className="text-center">
              <Clock className="h-5 w-5 text-muted-foreground mx-auto mb-1" />
              <span className="text-lg font-display">VS</span>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <span className={`text-3xl font-display ${isLive ? 'text-destructive' : ''}`}>
                {match.home_score}
              </span>
              <span className="text-muted-foreground">-</span>
              <span className={`text-3xl font-display ${isLive ? 'text-destructive' : ''}`}>
                {match.away_score}
              </span>
            </div>
          )}
        </div>

        {/* Away Team */}
        <div className="flex-1 text-center">
          <div className="w-12 h-12 mx-auto mb-2 rounded-full bg-secondary flex items-center justify-center border-2 border-border">
            <span className="font-display text-lg">
              {match.away_team?.name?.slice(0, 2).toUpperCase() || 'AW'}
            </span>
          </div>
          <p className="font-medium text-sm truncate">
            {match.away_team?.name || 'Away Team'}
          </p>
        </div>
      </div>

      {/* Match Info */}
      <div className="flex items-center justify-center gap-4 mt-4 pt-4 border-t text-xs text-muted-foreground">
        {match.venue && (
          <div className="flex items-center gap-1">
            <MapPin className="h-3 w-3" />
            <span>{match.venue}</span>
          </div>
        )}
        {!isScheduled && (
          <div className="flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            <span>{format(new Date(match.match_date), 'MMM d, yyyy')}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default MatchCard;

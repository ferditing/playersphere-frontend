import { format } from 'date-fns';
import { MapPin, ChevronRight, Clock, Trophy } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import type { Match } from '@/types';

interface MatchListItemProps {
  match: Match;
  onClick: () => void;
}

const MatchListItem = ({ match, onClick }: MatchListItemProps) => {
  const isLive = match.status === 'live';
  const isFinished = match.status === 'finished';
  const isScheduled = match.status === 'scheduled';

  return (
    <button
      onClick={onClick}
      className={`
        w-full p-4 flex items-center gap-4 bg-card border rounded-lg transition-all
        hover:shadow-md hover:border-primary/50 text-left group
        ${isLive ? 'border-destructive shadow-lg ring-1 ring-destructive/20' : ''}
      `}
    >
      {/* Status Indicator */}
      <div className="flex-shrink-0 w-16 text-center">
        {isLive ? (
          <div className="flex flex-col items-center">
            <Badge className="bg-destructive text-destructive-foreground animate-pulse text-xs mb-1">
              LIVE
            </Badge>
            <span className="text-xs text-muted-foreground">{match.current_minute}'</span>
          </div>
        ) : isFinished ? (
          <div className="flex flex-col items-center">
            <Badge variant="secondary" className="mb-1">FT</Badge>
            <span className="text-xs text-muted-foreground">
              {format(new Date(match.match_date), 'MMM d')}
            </span>
          </div>
        ) : (
          <div className="flex flex-col items-center">
            <Clock className="h-4 w-4 text-primary mb-1" />
            <span className="text-xs font-medium">
              {format(new Date(match.match_date), 'HH:mm')}
            </span>
            <span className="text-xs text-muted-foreground">
              {format(new Date(match.match_date), 'MMM d')}
            </span>
          </div>
        )}
      </div>

      {/* Teams */}
      <div className="flex-1 min-w-0">
        {/* Home Team */}
        <div className="flex items-center gap-3 mb-2">
          <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center border flex-shrink-0">
            <span className="text-xs font-medium">
              {match.home_team?.name?.slice(0, 2).toUpperCase() || 'HM'}
            </span>
          </div>
          <span className={`font-medium text-sm truncate ${
            isFinished && (match.home_score || 0) > (match.away_score || 0) ? 'text-primary' : ''
          }`}>
            {match.home_team?.name || 'Home Team'}
          </span>
        </div>

        {/* Away Team */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center border flex-shrink-0">
            <span className="text-xs font-medium">
              {match.away_team?.name?.slice(0, 2).toUpperCase() || 'AW'}
            </span>
          </div>
          <span className={`font-medium text-sm truncate ${
            isFinished && (match.away_score || 0) > (match.home_score || 0) ? 'text-primary' : ''
          }`}>
            {match.away_team?.name || 'Away Team'}
          </span>
        </div>
      </div>

      {/* Score */}
      {!isScheduled && (
        <div className="flex-shrink-0 text-center">
          <div className={`font-display text-xl leading-tight ${isLive ? 'text-destructive' : ''}`}>
            <div>{match.home_score ?? 0}</div>
            <div>{match.away_score ?? 0}</div>
          </div>
        </div>
      )}

      {/* Venue & Arrow */}
      <div className="flex-shrink-0 flex items-center gap-2">
        {match.venue && (
          <div className="hidden sm:flex items-center gap-1 text-xs text-muted-foreground max-w-24">
            <MapPin className="h-3 w-3 flex-shrink-0" />
            <span className="truncate">{match.venue}</span>
          </div>
        )}
        <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
      </div>
    </button>
  );
};

export default MatchListItem;

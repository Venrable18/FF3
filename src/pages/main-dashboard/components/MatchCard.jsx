import { useNavigate } from 'react-router-dom';
import Icon from '../../../components/AppIcon';
import Image from '../../../components/AppImage';
import Button from '../../../components/ui/Button';

const MatchCard = ({ match, onPlaceBet, className = '' }) => {
  const navigate = useNavigate();

  const handlePlaceBet = () => {
    if (onPlaceBet) {
      onPlaceBet(match);
    } else {
      navigate('/place-bet-modal', { state: { match } });
    }
  };

  const formatMatchTime = (dateString) => {
    const date = new Date(dateString);
    return date?.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getMatchStatus = () => {
    const now = new Date();
    const matchDate = new Date(match.date);
    
    if (matchDate > now) {
      return { status: 'upcoming', color: 'text-warning', icon: 'Clock' };
    } else if (matchDate < now && !match?.isFinished) {
      return { status: 'live', color: 'text-error', icon: 'Radio' };
    } else {
      return { status: 'finished', color: 'text-muted-foreground', icon: 'CheckCircle' };
    }
  };

  const matchStatus = getMatchStatus();

  return (
    <div className={`bg-card rounded-lg border border-border p-6 hover:shadow-elevation-2 transition-smooth theme-transition ${className}`}>
      {/* Match Status */}
      <div className="flex items-center justify-between mb-4">
        <div className={`flex items-center space-x-2 ${matchStatus?.color}`}>
          <Icon name={matchStatus?.icon} size={14} />
          <span className="text-xs font-medium uppercase tracking-wide">
            {matchStatus?.status}
          </span>
        </div>
        <div className="text-xs text-muted-foreground">
          {formatMatchTime(match?.date)}
        </div>
      </div>
      {/* Teams */}
      <div className="flex items-center justify-between mb-6">
        {/* Home Team */}
        <div className="flex flex-col items-center space-y-2 flex-1">
          <div className="w-12 h-12 rounded-full overflow-hidden bg-muted flex items-center justify-center">
            <Image
              src={match?.homeTeam?.logo}
              alt={`${match?.homeTeam?.name} logo`}
              className="w-10 h-10 object-contain"
            />
          </div>
          <span className="text-sm font-medium text-card-foreground text-center">
            {match?.homeTeam?.name}
          </span>
        </div>

        {/* VS Divider */}
        <div className="flex flex-col items-center mx-4">
          <div className="text-xs text-muted-foreground mb-1">VS</div>
          {match?.score && (
            <div className="text-lg font-bold text-card-foreground">
              {match?.score?.home} - {match?.score?.away}
            </div>
          )}
        </div>

        {/* Away Team */}
        <div className="flex flex-col items-center space-y-2 flex-1">
          <div className="w-12 h-12 rounded-full overflow-hidden bg-muted flex items-center justify-center">
            <Image
              src={match?.awayTeam?.logo}
              alt={`${match?.awayTeam?.name} logo`}
              className="w-10 h-10 object-contain"
            />
          </div>
          <span className="text-sm font-medium text-card-foreground text-center">
            {match?.awayTeam?.name}
          </span>
        </div>
      </div>
      {/* Match Details */}
      <div className="space-y-2 mb-4">
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">League:</span>
          <span className="text-card-foreground font-medium">{match?.league}</span>
        </div>
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">Stadium:</span>
          <span className="text-card-foreground">{match?.stadium}</span>
        </div>
        {match?.odds && (
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Best Odds:</span>
            <div className="flex items-center space-x-2">
              <span className="text-card-foreground">
                {match?.odds?.home} / {match?.odds?.draw} / {match?.odds?.away}
              </span>
            </div>
          </div>
        )}
      </div>
      {/* Action Button */}
      <Button
        variant={matchStatus?.status === 'finished' ? 'outline' : 'success'}
        fullWidth
        onClick={handlePlaceBet}
        disabled={matchStatus?.status === 'finished'}
        iconName="Target"
        iconPosition="left"
        className="cursor-pointer"
      >
        {matchStatus?.status === 'finished' ? 'Match Finished' : 'Place Bet'}
      </Button>
    </div>
  );
};

export default MatchCard;
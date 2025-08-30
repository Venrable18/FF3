import Icon from '../../../components/AppIcon';

const BettingHistoryCard = ({ bet, onClick }) => {
  const getBetStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'won':
        return 'bg-success/10 border-success/20';
      case 'lost':
        return 'bg-error/10 border-error/20';
      case 'pending':
        return 'bg-warning/10 border-warning/20';
      case 'insured':
        return 'bg-primary/10 border-primary/20';
      default:
        return 'bg-muted/10 border-border';
    }
  };

  const getBetStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case 'won':
        return 'TrendingUp';
      case 'lost':
        return 'TrendingDown';
      case 'pending':
        return 'Clock';
      case 'insured':
        return 'Shield';
      default:
        return 'Circle';
    }
  };

  const getBetStatusTextColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'won':
        return 'text-success';
      case 'lost':
        return 'text-error';
      case 'pending':
        return 'text-warning';
      case 'insured':
        return 'text-primary';
      default:
        return 'text-muted-foreground';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString)?.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div 
      className={`p-3 rounded-lg border cursor-pointer transition-smooth hover:shadow-elevation-1 theme-transition ${getBetStatusColor(bet?.status)}`}
      onClick={() => onClick && onClick(bet)}
    >
      <div className="flex items-start justify-between mb-2">
        <div className="flex-1 min-w-0">
          <h4 className="font-medium text-foreground text-sm truncate">
            {bet?.match}
          </h4>
          <p className="text-xs text-muted-foreground truncate">
            {bet?.betType}
          </p>
        </div>
        <div className={`flex items-center space-x-1 ml-2 ${getBetStatusTextColor(bet?.status)}`}>
          <Icon name={getBetStatusIcon(bet?.status)} size={12} />
          <span className="text-xs font-medium capitalize">
            {bet?.status}
          </span>
        </div>
      </div>
      <div className="space-y-1">
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">
            Stake: <span className="font-mono text-foreground">{bet?.amount} FLARE</span>
          </span>
          <span className="text-muted-foreground">
            Odds: <span className="text-foreground">{bet?.odds}</span>
          </span>
        </div>
        
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">
            {formatDate(bet?.date)}
          </span>
          <div className={`font-mono ${getBetStatusTextColor(bet?.status)}`}>
            {bet?.status === 'won' ? '+' : bet?.status === 'lost' ? '-' : '~'}{bet?.payout} FLARE
          </div>
        </div>
      </div>
    </div>
  );
};

export default BettingHistoryCard;
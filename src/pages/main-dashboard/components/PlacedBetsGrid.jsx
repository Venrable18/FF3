import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const PlacedBetsGrid = ({ placedBets, onViewDetails, className = '' }) => {
  if (!placedBets || placedBets.length === 0) {
    return (
      <div className={`bg-card rounded-lg border border-border p-6 text-center ${className}`}>
        <div className="w-16 h-16 bg-muted/20 rounded-full flex items-center justify-center mx-auto mb-4">
          <Icon name="Target" size={24} className="text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold text-card-foreground mb-2">
          No Bets Placed Yet
        </h3>
        <p className="text-sm text-muted-foreground mb-4">
          Start betting on matches to see your active bets here
        </p>
        <Button
          variant="outline"
          size="sm"
          iconName="Plus"
          iconPosition="left"
        >
          Place Your First Bet
        </Button>
      </div>
    );
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'won':
        return 'bg-success/10 text-success border-success/20';
      case 'lost':
        return 'bg-destructive/10 text-destructive border-destructive/20';
      case 'pending':
        return 'bg-warning/10 text-warning border-warning/20';
      default:
        return 'bg-muted/20 text-muted-foreground border-muted/30';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'won':
        return 'CheckCircle';
      case 'lost':
        return 'XCircle';
      case 'pending':
        return 'Clock';
      default:
        return 'HelpCircle';
    }
  };

  return (
    <div className={`space-y-4 ${className}`}>
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-card-foreground">
          Your Active Bets
        </h3>
        <span className="text-sm text-muted-foreground">
          {placedBets.length} bet{placedBets.length !== 1 ? 's' : ''}
        </span>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {placedBets.map((bet) => (
          <div
            key={bet.id}
            className="bg-card rounded-lg border border-border p-4 hover:shadow-md transition-shadow cursor-pointer"
            onClick={() => onViewDetails(bet)}
          >
            {/* Match Info */}
            <div className="mb-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-muted-foreground font-medium">
                  {bet.league}
                </span>
                <span className="text-xs text-muted-foreground">
                  {new Date(bet.matchDate).toLocaleDateString()}
                </span>
              </div>
              <h4 className="font-semibold text-card-foreground text-sm mb-1">
                {bet.match}
              </h4>
              <p className="text-xs text-muted-foreground">
                {bet.stadium}
              </p>
            </div>

            {/* Bet Details */}
            <div className="space-y-2 mb-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Bet Type:</span>
                <span className="text-xs font-medium text-card-foreground">
                  {bet.betType}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Selection:</span>
                <span className="text-xs font-medium text-primary">
                  {bet.selectedTeam}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Stake:</span>
                <span className="text-xs font-medium text-card-foreground">
                  {bet.amount} FLARE
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Odds:</span>
                <span className="text-xs font-medium text-card-foreground">
                  {bet.odds}x
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Potential Payout:</span>
                <span className="text-xs font-medium text-success">
                  {bet.payout} FLARE
                </span>
              </div>
            </div>

            {/* Status */}
            <div className="flex items-center justify-between">
              <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(bet.status)}`}>
                <Icon name={getStatusIcon(bet.status)} size={12} className="mr-1" />
                {bet.status.charAt(0).toUpperCase() + bet.status.slice(1)}
              </div>
              <span className="text-xs text-muted-foreground">
                {new Date(bet.date).toLocaleDateString()}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PlacedBetsGrid;

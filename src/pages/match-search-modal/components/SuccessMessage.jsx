import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const SuccessMessage = ({ 
  title = 'Match Found!', 
  message, 
  matchData,
  onProceed,
  onSearchAgain,
  className = '' 
}) => {
  return (
    <div className={`text-center space-y-4 ${className}`}>
      <div className="w-16 h-16 bg-success/10 rounded-full flex items-center justify-center mx-auto">
        <Icon name="CheckCircle" size={24} className="text-success" />
      </div>
      <div className="space-y-2">
        <h3 className="text-lg font-semibold text-card-foreground">
          {title}
        </h3>
        {message && (
          <p className="text-sm text-muted-foreground">
            {message}
          </p>
        )}
      </div>
      
      {/* Enhanced Match Preview */}
      {matchData && (
        <div className="bg-muted/20 rounded-lg p-4 space-y-3">
          <div className="flex items-center justify-center space-x-4">
            <div className="text-center">
              <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center mb-2">
                <Icon name="Home" size={20} className="text-primary" />
              </div>
              <div className="text-sm font-medium text-card-foreground">
                {matchData?.homeTeam?.name || matchData?.homeTeam}
              </div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-muted-foreground">VS</div>
              <div className="text-xs text-muted-foreground">Match ID: {matchData?.id}</div>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center mb-2">
                <Icon name="Plane" size={20} className="text-primary" />
              </div>
              <div className="text-sm font-medium text-card-foreground">
                {matchData?.awayTeam?.name || matchData?.awayTeam}
              </div>
            </div>
          </div>
          
          <div className="border-t border-border pt-3 space-y-2">
            <div className="text-xs text-muted-foreground">
              {new Date(matchData?.date).toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })} • {matchData?.time}
            </div>
            <div className="text-xs text-primary font-medium">
              {matchData?.league} • {matchData?.stadium}
            </div>
            
            {/* Odds Preview */}
            <div className="grid grid-cols-3 gap-2 pt-2">
              <div className="text-center p-2 bg-background rounded">
                <div className="text-xs text-muted-foreground">Home</div>
                <div className="text-sm font-bold text-success">{matchData?.odds?.home || matchData?.homeOdds}x</div>
              </div>
              <div className="text-center p-2 bg-background rounded">
                <div className="text-xs text-muted-foreground">Draw</div>
                <div className="text-sm font-bold text-secondary">{matchData?.odds?.draw || matchData?.drawOdds}x</div>
              </div>
              <div className="text-center p-2 bg-background rounded">
                <div className="text-xs text-muted-foreground">Away</div>
                <div className="text-sm font-bold text-destructive">{matchData?.odds?.away || matchData?.awayOdds}x</div>
              </div>
            </div>
          </div>
        </div>
      )}
      
      <div className="space-y-2">
        <Button
          variant="default"
          fullWidth
          onClick={onProceed}
          iconName="ArrowRight"
          iconPosition="right"
        >
          Place Bet on This Match
        </Button>
        
        <Button
          variant="ghost"
          fullWidth
          onClick={onSearchAgain}
          iconName="Search"
          iconPosition="left"
        >
          Search Another Match
        </Button>
      </div>
    </div>
  );
};

export default SuccessMessage;
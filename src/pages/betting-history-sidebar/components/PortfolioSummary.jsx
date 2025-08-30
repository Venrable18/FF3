import Icon from '../../../components/AppIcon';

const PortfolioSummary = ({ 
  totalActiveBets = 0, 
  totalStakeAmount = '0.00', 
  tokenBalance = '0.00',
  totalWinnings = '0.00',
  winRate = '0'
}) => {
  return (
    <div className="p-4 bg-card border border-border rounded-lg theme-transition">
      <div className="flex items-center space-x-2 mb-3">
        <Icon name="PieChart" size={18} className="text-primary" />
        <h3 className="text-sm font-semibold text-card-foreground">
          Portfolio Summary
        </h3>
      </div>
      
      <div className="grid grid-cols-2 gap-3">
        <div className="text-center p-2 bg-background/50 rounded-md">
          <div className="text-lg font-bold text-primary font-mono">
            {totalActiveBets}
          </div>
          <div className="text-xs text-muted-foreground">
            Active Bets
          </div>
        </div>
        
        <div className="text-center p-2 bg-background/50 rounded-md">
          <div className="text-lg font-bold text-warning font-mono">
            {totalStakeAmount}
          </div>
          <div className="text-xs text-muted-foreground">
            Total Stake
          </div>
        </div>
        
        <div className="text-center p-2 bg-background/50 rounded-md">
          <div className="text-lg font-bold text-success font-mono">
            {totalWinnings}
          </div>
          <div className="text-xs text-muted-foreground">
            Winnings
          </div>
        </div>
        
        <div className="text-center p-2 bg-background/50 rounded-md">
          <div className="text-lg font-bold text-card-foreground font-mono">
            {winRate}%
          </div>
          <div className="text-xs text-muted-foreground">
            Win Rate
          </div>
        </div>
      </div>
      
      <div className="mt-3 pt-3 border-t border-border">
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground">Available Balance:</span>
          <span className="text-sm font-mono font-semibold text-success">
            {tokenBalance} FLARE
          </span>
        </div>
      </div>
    </div>
  );
};

export default PortfolioSummary;
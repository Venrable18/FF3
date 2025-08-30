import Icon from '../../../components/AppIcon';


const BetSummary = ({ 
  selectedBet, 
  stakeAmount, 
  tokenBalance, 
  potentialPayout,
  walletConnected 
}) => {
  if (!walletConnected) {
    return (
      <div className="p-6 border-t border-border bg-muted/10">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 bg-muted/20 rounded-full flex items-center justify-center mx-auto">
            <Icon name="Wallet" size={20} className="text-muted-foreground" />
          </div>
          <div>
            <h4 className="font-medium text-card-foreground mb-1">
              Wallet Not Connected
            </h4>
            <p className="text-sm text-muted-foreground">
              Connect your wallet to see bet summary and place bets
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!selectedBet) {
    return (
      <div className="p-6 border-t border-border bg-muted/10">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 bg-muted/20 rounded-full flex items-center justify-center mx-auto">
            <Icon name="Target" size={20} className="text-muted-foreground" />
          </div>
          <div>
            <h4 className="font-medium text-card-foreground mb-1">
              No Bet Selected
            </h4>
            <p className="text-sm text-muted-foreground">
              Choose a betting option above to see your bet summary
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 border-t border-border bg-muted/10">
      <h4 className="font-medium text-card-foreground mb-4 text-center">
        Bet Summary
      </h4>
      
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-sm text-muted-foreground">Selected Outcome:</span>
          <span className="text-sm font-medium text-card-foreground">
            {selectedBet?.label} ({selectedBet?.team})
          </span>
        </div>
        
        <div className="flex justify-between items-center">
          <span className="text-sm text-muted-foreground">Stake Amount:</span>
          <span className="text-sm font-medium text-card-foreground">
            {stakeAmount} FLARE
          </span>
        </div>
        
        <div className="flex justify-between items-center">
          <span className="text-sm text-muted-foreground">Odds:</span>
          <span className="text-sm font-medium text-card-foreground">
            {selectedBet?.odds}x
          </span>
        </div>
        
        <div className="flex justify-between items-center">
          <span className="text-sm text-muted-foreground">Potential Payout:</span>
          <span className="text-sm font-medium text-success">
            {potentialPayout} FLARE
          </span>
        </div>
        
        <div className="flex justify-between items-center">
          <span className="text-sm text-muted-foreground">Your Balance:</span>
          <span className={`text-sm font-medium ${tokenBalance >= stakeAmount ? 'text-success' : 'text-destructive'}`}>
            {tokenBalance} FLARE
          </span>
        </div>
      </div>
      
      {tokenBalance < stakeAmount && (
        <div className="mt-4 p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
          <div className="flex items-center space-x-2 text-destructive">
            <Icon name="AlertTriangle" size={14} />
            <span className="text-xs">
              Insufficient balance. You need at least {stakeAmount} FLARE to place this bet.
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default BetSummary;
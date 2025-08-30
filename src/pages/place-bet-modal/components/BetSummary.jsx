import React from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';


const BetSummary = ({ selectedBet, stakeAmount, tokenBalance, potentialPayout }) => {
  const hasInsufficientFunds = tokenBalance < stakeAmount;

  return (
    <div className="p-6 bg-muted/5 bg-gray-200 border-t border-border">
      <h4 className="font-semibold text-card-foreground mb-4">
        Bet Summary
      </h4>
      <div className="space-y-3">
        {/* Selected Bet */}
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Selected Bet:</span>
          <span className="text-sm font-medium text-card-foreground">
            {selectedBet ? `${selectedBet?.label} (${selectedBet?.odds}x)` : 'None selected'}
          </span>
        </div>
        
        {/* Stake Amount */}
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Stake Amount:</span>
          <div className="flex items-center space-x-1">
            <Icon name="Coins" size={14} className="text-warning" />
            <span className="text-sm font-medium text-card-foreground font-mono">
              {stakeAmount} FLARE
            </span>
          </div>
        </div>
        
        {/* Potential Payout */}
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Potential Payout:</span>
          <div className="flex items-center space-x-1">
            <Icon name="TrendingUp" size={14} className="text-success" />
            <span className="text-sm font-medium text-success font-mono">
              {potentialPayout} FLARE
            </span>
          </div>
        </div>
        
        <div className="border-t border-border pt-3 mt-4">
          {/* Token Balance */}
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">Your Balance:</span>
            <div className="flex items-center space-x-1">
              <Icon name="Wallet" size={14} className="text-primary" />
              <span className={`text-sm font-medium font-mono ${
                hasInsufficientFunds ? 'text-destructive' : 'text-card-foreground'
              }`}>
                {tokenBalance} FLARE
              </span>
            </div>
          </div>
          
          {/* Insufficient Funds Warning */}
          {hasInsufficientFunds && (
            <div className="flex items-center space-x-2 p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
              <Icon name="AlertTriangle" size={16} className="text-destructive" />
              <span className="text-sm text-destructive">
                Insufficient funds. You need {stakeAmount - tokenBalance} more FLARE tokens.
              </span>
            </div>
          )}
          
          {/* Success Indicator */}
          {!hasInsufficientFunds && selectedBet && (
            <div className="flex items-center space-x-2 p-3 bg-success/10 border border-success/20 rounded-lg">
              <Icon name="CheckCircle" size={16} className="text-success" />
              <span className="text-sm text-success">
                Ready to place bet
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BetSummary;
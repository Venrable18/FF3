import Button from '../../../components/ui/Button';

const ActionButtons = ({ 
  selectedBet, 
  hasInsufficientFunds, 
  isLoading, 
  walletConnected,
  onConfirmBet, 
  onConnectWallet,
  onCancel 
}) => {
  const canPlaceBet = selectedBet && !hasInsufficientFunds && !isLoading && walletConnected;

  return (
    <div className="p-6 border-t border-border bg-card">
      <div className="flex flex-col sm:flex-row gap-3">
        <Button
          variant="destructive"
          fullWidth
          onClick={onCancel}
          disabled={isLoading}
          className="order-2 sm:order-1"
        >
          Cancel
        </Button>
        
        {!walletConnected ? (
          <Button
            variant="warning"
            fullWidth
            onClick={onConnectWallet}
            disabled={isLoading}
            iconName="Wallet"
            iconPosition="left"
            className="order-1 sm:order-2"
          >
            Connect Wallet
          </Button>
        ) : (
          <Button
            variant={canPlaceBet ? "success" : "success"}
            fullWidth
            onClick={onConfirmBet}
            disabled={!canPlaceBet}
            loading={isLoading}
            iconName={isLoading ? undefined : "Zap"}
            iconPosition="left"
            className="order-1 sm:order-2 text-white"
          >
            {isLoading ? 'Processing...' : 'Confirm Bet'}
          </Button>
        )}
      </div>
      
      {!walletConnected && (
        <p className="text-xs text-warning text-center mt-3">
          You must connect your wallet to place bets
        </p>
      )}
      
      {walletConnected && !selectedBet && (
        <p className="text-xs text-muted-foreground text-center mt-3">
          Please select a betting option to continue
        </p>
      )}
      
      {walletConnected && selectedBet && hasInsufficientFunds && (
        <p className="text-xs text-destructive text-center mt-3">
          Insufficient FLARE tokens. You need at least 1 FLARE to place this bet.
        </p>
      )}
    </div>
  );
};

export default ActionButtons;
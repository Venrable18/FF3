import Button from '../../../components/ui/Button';

const ActionButtons = ({ 
  selectedBet, 
  hasInsufficientFunds, 
  isLoading, 
  onConfirmBet, 
  onCancel 
}) => {
  const canPlaceBet = selectedBet && !hasInsufficientFunds && !isLoading;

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
      </div>
      
      {!selectedBet && (
        <p className="text-xs text-muted-foreground text-center mt-3">
          Please select a betting option to continue
        </p>
      )}
    </div>
  );
};

export default ActionButtons;
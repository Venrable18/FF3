import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const WalletStatusCard = ({ 
  walletConnected = false,
  tokenBalance = '0.00',
  onConnectWallet,
  onDisconnectWallet,
  className = ''
}) => {

  const formatBalance = (balance) => {
    const num = parseFloat(balance);
    if (num >= 1000000) {
      return `${(num / 1000000)?.toFixed(2)}M`;
    } else if (num >= 1000) {
      return `${(num / 1000)?.toFixed(2)}K`;
    }
    return num?.toFixed(2);
  };

  return (
    <div className={`bg-card rounded-lg border border-border p-6 theme-transition ${className}`}>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
            walletConnected 
              ? 'bg-success/10 text-success' :'bg-warning/10 text-warning'
          }`}>
            <Icon 
              name={walletConnected ? 'Wallet' : 'WalletX'} 
              size={24} 
            />
          </div>
          <div>
            <h3 className="text-xl font-semibold text-card-foreground">
              {walletConnected ? 'Wallet Connected' : 'Connect Your Wallet'}
            </h3>
            <p className="text-sm text-muted-foreground">
              {walletConnected 
                ? 'Wallet connected successfully'
                : 'Connect your Web3 wallet to start betting'
              }
            </p>
          </div>
        </div>

        {walletConnected && (
          <div className="text-right">
            <div className="text-3xl font-bold text-success font-mono">
              {formatBalance(tokenBalance)}
            </div>
            <div className="text-sm text-muted-foreground">
              FLARE Tokens
            </div>
          </div>
        )}
      </div>

      {walletConnected ? (
        <div className="space-y-4">
          {/* Wallet Benefits */}
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center space-x-3 p-3 bg-success/5 rounded-lg border border-success/10">
              <div className="w-8 h-8 bg-success/10 rounded-lg flex items-center justify-center">
                <Icon name="Shield" size={16} className="text-success" />
              </div>
              <div>
                <h4 className="font-medium text-card-foreground text-sm">Secure Identity</h4>
                <p className="text-xs text-muted-foreground">Verified ownership</p>
              </div>
            </div>
            <div className="flex items-center space-x-3 p-3 bg-accent/5 rounded-lg border border-accent/10">
              <div className="w-8 h-8 bg-accent/10 rounded-lg flex items-center justify-center">
                <Icon name="Target" size={16} className="text-accent" />
              </div>
              <div>
                <h4 className="font-medium text-card-foreground text-sm">Insured Betting</h4>
                <p className="text-xs text-muted-foreground">Match protection</p>
              </div>
            </div>
            <div className="flex items-center space-x-3 p-3 bg-primary/5 rounded-lg border border-primary/10">
              <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                <Icon name="Coins" size={16} className="text-primary" />
              </div>
              <div>
                <h4 className="font-medium text-card-foreground text-sm">Token Rewards</h4>
                <p className="text-xs text-muted-foreground">Earn FLARE</p>
              </div>
            </div>
            <div className="flex items-center space-x-3 p-3 bg-secondary/5 rounded-lg border border-secondary/10">
              <div className="w-8 h-8 bg-secondary/10 rounded-lg flex items-center justify-center">
                <Icon name="TrendingUp" size={16} className="text-secondary" />
              </div>
              <div>
                <h4 className="font-medium text-card-foreground text-sm">Instant Payouts</h4>
                <p className="text-xs text-muted-foreground">Quick rewards</p>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-border">
            <div className="text-center">
              <div className="text-lg font-semibold text-card-foreground">
                12
              </div>
              <div className="text-xs text-muted-foreground">
                Active Bets
              </div>
            </div>
            <div className="text-center">
              <div className="text-lg font-semibold text-success">
                +24.5
              </div>
              <div className="text-xs text-muted-foreground">
                Total Winnings
              </div>
            </div>
            <div className="text-center">
              <div className="text-lg font-semibold text-card-foreground">
                89%
              </div>
              <div className="text-xs text-muted-foreground">
                Win Rate
              </div>
            </div>
          </div>

          {/* Disconnect Button */}
          <div className="pt-4">
            <Button
              variant="danger"
              onClick={onDisconnectWallet}
              iconName="LogOut"
              iconPosition="left"
              className="w-full cursor-pointer"
            >
              Disconnect Wallet
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Why Connect Benefits */}
          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-success/10 rounded-lg flex items-center justify-center">
                <Icon name="Shield" size={16} className="text-success" />
              </div>
              <div>
                <h4 className="font-medium text-card-foreground text-sm">Secure Identity</h4>
                <p className="text-xs text-muted-foreground">Verify ownership without sharing personal data</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-accent/10 rounded-lg flex items-center justify-center">
                <Icon name="Target" size={16} className="text-accent" />
              </div>
              <div>
                <h4 className="font-medium text-card-foreground text-sm">Insured Betting</h4>
                <p className="text-xs text-muted-foreground">Place bets with match insurance protection</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                <Icon name="Coins" size={16} className="text-primary" />
              </div>
              <div>
                <h4 className="font-medium text-card-foreground text-sm">Token Rewards</h4>
                <p className="text-xs text-muted-foreground">Earn FLARE tokens for successful predictions</p>
              </div>
            </div>
          </div>

          {/* Connect Button */}
          <Button
            variant="success"
            onClick={onConnectWallet}
            iconName="Wallet"
            iconPosition="left"
            className="w-full cursor-pointer"
          >
            Connect Wallet
          </Button>
        </div>
      )}
    </div>
  );
};

export default WalletStatusCard;
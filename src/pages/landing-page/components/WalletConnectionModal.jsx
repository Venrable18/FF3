import { useEffect, useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const WalletConnectionModal = ({ 
  isOpen = false, 
  onClose, 
  onWalletConnect,
  isConnecting = false 
}) => {
  const [selectedWallet, setSelectedWallet] = useState(null);

  const walletProviders = [
    {
      id: 'metamask',
      name: 'MetaMask',
      icon: 'Wallet',
      description: 'Connect using MetaMask wallet',
      popular: true,
      available: typeof window !== 'undefined' && window.ethereum
    },
    {
      id: 'walletconnect',
      name: 'WalletConnect',
      icon: 'Smartphone',
      description: 'Connect using WalletConnect protocol',
      popular: false,
      available: true
    },
    {
      id: 'coinbase',
      name: 'Coinbase Wallet',
      icon: 'CreditCard',
      description: 'Connect using Coinbase Wallet',
      popular: false,
      available: true
    },
    {
      id: 'trust',
      name: 'Trust Wallet',
      icon: 'Shield',
      description: 'Connect using Trust Wallet',
      popular: false,
      available: true
    }
  ];

  const handleWalletSelect = async (walletId) => {
    setSelectedWallet(walletId);
    
    // Simulate wallet connection process
    if (onWalletConnect) {
      await onWalletConnect(walletId);
    }
  };

  useEffect(() => {
    const handleEscape = (e) => {
      if (e?.key === 'Escape' && isOpen) {
        onClose && onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-1000 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm theme-transition"
        onClick={onClose}
      />
      {/* Modal */}
      <div className="relative w-full max-w-md bg-card rounded-2xl border border-border shadow-elevation-2 overflow-hidden theme-transition">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div>
            <h2 className="text-xl font-semibold text-card-foreground">
              Connect Wallet
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              Choose your preferred wallet to continue
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="w-8 h-8"
          >
            <Icon name="X" size={16} />
          </Button>
        </div>

        {/* Wallet Options */}
        <div className="p-6 space-y-3">
          {walletProviders?.map((wallet) => (
            <button
              key={wallet?.id}
              onClick={() => handleWalletSelect(wallet?.id)}
              disabled={!wallet?.available || isConnecting}
              className={`w-full p-4 rounded-xl border transition-all duration-200 text-left ${
                wallet?.available
                  ? 'border-border hover:border-primary hover:bg-primary/5 cursor-pointer' :'border-border/50 opacity-50 cursor-not-allowed'
              } ${
                selectedWallet === wallet?.id && isConnecting
                  ? 'border-primary bg-primary/10' :''
              }`}
            >
              <div className="flex items-center space-x-4">
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                  wallet?.available ? 'bg-muted' : 'bg-muted/50'
                }`}>
                  {selectedWallet === wallet?.id && isConnecting ? (
                    <Icon name="Loader2" size={20} className="animate-spin text-primary" />
                  ) : (
                    <Icon name={wallet?.icon} size={20} className="text-card-foreground" />
                  )}
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <h3 className="font-medium text-card-foreground">
                      {wallet?.name}
                    </h3>
                    {wallet?.popular && (
                      <span className="px-2 py-1 text-xs bg-primary/10 text-primary rounded-full">
                        Popular
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {wallet?.description}
                  </p>
                  {!wallet?.available && (
                    <p className="text-xs text-error mt-1">
                      Not available in this browser
                    </p>
                  )}
                </div>

                <Icon 
                  name="ChevronRight" 
                  size={16} 
                  className={wallet?.available ? 'text-muted-foreground' : 'text-muted-foreground/50'} 
                />
              </div>
            </button>
          ))}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-border bg-muted/5">
          <div className="flex items-center space-x-2 text-xs text-muted-foreground mb-4">
            <Icon name="Info" size={14} />
            <span>
              By connecting a wallet, you agree to FlareFootball's Terms of Service and Privacy Policy.
            </span>
          </div>
          
          {/* Action Buttons */}
          <div className="flex space-x-3">
            <Button
              variant="danger"
              size="sm"
              onClick={onClose}
              iconName="X"
              iconPosition="left"
              className="flex-1 cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              variant="success"
              size="sm"
              onClick={onClose}
              iconName="HelpCircle"
              iconPosition="left"
              className="flex-1 cursor-pointer"
            >
              Help
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WalletConnectionModal;
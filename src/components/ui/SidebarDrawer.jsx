import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Icon from '../AppIcon';
import Button from './Button';

const SidebarDrawer = ({ 
  isOpen = false, 
  onClose, 
  className = '',
  bettingHistory = [],
  onRefreshHistory,
  totalWinnings = '0.00',
  totalBets = 0
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isLoading, setIsLoading] = useState(false);

  const handleNavigation = (path) => {
    navigate(path);
    if (window.innerWidth < 1024) {
      onClose && onClose();
    }
  };

  const handleRefresh = async () => {
    setIsLoading(true);
    if (onRefreshHistory) {
      await onRefreshHistory();
    }
    setTimeout(() => setIsLoading(false), 500);
  };

  const formatDate = (dateString) => {
    return new Date(dateString)?.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getBetStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'won':
        return 'text-success';
      case 'lost':
        return 'text-error';
      case 'pending':
        return 'text-warning';
      default:
        return 'text-muted-foreground';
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
      default:
        return 'Circle';
    }
  };

  // Sample betting history data if none provided
  const sampleHistory = bettingHistory?.length > 0 ? bettingHistory : [
    {
      id: '1',
      match: 'Arsenal vs Chelsea',
      betType: 'Match Winner',
      amount: '0.05',
      odds: '2.50',
      status: 'won',
      payout: '0.125',
      date: '2025-08-29T10:30:00Z'
    },
    {
      id: '2',
      match: 'Liverpool vs Man City',
      betType: 'Over 2.5 Goals',
      amount: '0.02',
      odds: '1.85',
      status: 'lost',
      payout: '0.00',
      date: '2025-08-28T15:45:00Z'
    },
    {
      id: '3',
      match: 'Barcelona vs Real Madrid',
      betType: 'Both Teams to Score',
      amount: '0.03',
      odds: '1.75',
      status: 'pending',
      payout: '0.0525',
      date: '2025-08-29T18:00:00Z'
    }
  ];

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

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-[1100] lg:hidden"
          onClick={onClose}
          role="presentation"
          aria-hidden="true"
        />
      )}
      {/* Sidebar */}
      <aside className={`
        fixed top-0 right-0 h-full w-80 bg-card border-l border-border z-[1100]
        transform transition-transform duration-300 ease-smooth theme-transition
        ${isOpen ? 'translate-x-0' : 'translate-x-full'}
        lg:translate-x-0 lg:static lg:z-auto
        ${className}
      `}
        role="complementary"
        aria-label="Betting history sidebar"
        aria-modal={window.innerWidth < 1024 ? true : undefined}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-5 border-b border-border">
            <div className="flex items-center space-x-2">
              <Icon name="History" size={20} className="text-primary" />
              <h2 className="text-lg font-semibold text-card-foreground">
                Betting History
              </h2>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={handleRefresh}
                disabled={isLoading}
                className="w-8 h-8 cursor-pointer"
                title="Refresh history"
                aria-label="Refresh history"
              >
                <Icon 
                  name="RefreshCw" 
                  size={16} 
                  className={isLoading ? 'animate-spin' : ''} 
                />
              </Button>
              
              <Button
                variant="ghost"
                size="icon"
                onClick={onClose}
                className="w-8 h-8 lg:hidden"
                title="Close sidebar"
                aria-label="Close sidebar"
              >
                <Icon name="X" size={16} />
              </Button>
            </div>
          </div>

          {/* Portfolio Summary */}
          <div className="p-5 border-b border-border bg-muted/5">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-success font-mono">
                  {totalWinnings} ETH
                </div>
                <div className="text-xs text-muted-foreground">
                  Total Winnings
                </div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-card-foreground">
                  {totalBets}
                </div>
                <div className="text-xs text-muted-foreground">
                  Total Bets
                </div>
              </div>
            </div>
          </div>

          {/* Betting History List */}
          <div className="flex-1 overflow-y-auto" role="list">
            {isLoading ? (
              <div className="p-5 space-y-4">
                {[1, 2, 3]?.map((i) => (
                  <div key={i} className="animate-pulse" role="listitem" aria-busy="true">
                    <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-muted rounded w-1/2 mb-2"></div>
                    <div className="h-3 bg-muted rounded w-1/4"></div>
                  </div>
                ))}
              </div>
            ) : sampleHistory?.length > 0 ? (
              <div className="p-5 space-y-4">
                {sampleHistory?.map((bet) => (
                  <div 
                    key={bet?.id}
                    className="p-4 rounded-lg border border-border bg-background/50 hover:bg-background/80 transition-smooth cursor-pointer"
                    onClick={() => handleNavigation('/betting-history-sidebar')}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') handleNavigation('/betting-history-sidebar'); }}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <h4 className="font-medium text-card-foreground text-sm">
                          {bet?.match}
                        </h4>
                        <p className="text-xs text-muted-foreground">
                          {bet?.betType}
                        </p>
                      </div>
                      <div className={`flex items-center space-x-1 ${getBetStatusColor(bet?.status)}`}>
                        <Icon name={getBetStatusIcon(bet?.status)} size={12} />
                        <span className="text-xs font-medium capitalize">
                          {bet?.status}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center space-x-4">
                        <span className="text-muted-foreground">
                          Stake: <span className="font-mono text-card-foreground">{bet?.amount} ETH</span>
                        </span>
                        <span className="text-muted-foreground">
                          Odds: <span className="text-card-foreground">{bet?.odds}</span>
                        </span>
                      </div>
                      <div className="text-right">
                        <div className={`font-mono ${bet?.status === 'won' ? 'text-success' : bet?.status === 'lost' ? 'text-error' : 'text-warning'}`}>
                          {bet?.status === 'won' ? '+' : bet?.status === 'lost' ? '-' : '~'}{bet?.payout} ETH
                        </div>
                      </div>
                    </div>
                    
                    <div className="mt-2 text-xs text-muted-foreground">
                      {formatDate(bet?.date)}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full p-5 text-center">
                <Icon name="FileText" size={48} className="text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium text-card-foreground mb-2">
                  No Betting History
                </h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Your betting history will appear here once you place your first bet.
                </p>
                <Button
                  variant="success"
                  onClick={() => handleNavigation('/match-search-modal')}
                  iconName="Plus"
                  iconPosition="left"
                  aria-label="Browse matches to place first bet"
                  className="cursor-pointer"
                >
                  Browse Matches
                </Button>
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="p-5 border-t border-border">
            <Button
              variant="success"
              fullWidth
              onClick={() => handleNavigation('/betting-history-sidebar')}
              iconName="ExternalLink"
              iconPosition="right"
              className="cursor-pointer"
            >
              View Full History
            </Button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default SidebarDrawer;
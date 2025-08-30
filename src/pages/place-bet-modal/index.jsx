import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Icon from '../../components/AppIcon';
import WalletConnectionModal from '../landing-page/components/WalletConnectionModal';
import ActionButtons from './components/ActionButtons';
import BetSummary from './components/BetSummary';
import BettingOptions from './components/BettingOptions';
import MatchHeader from './components/MatchHeader';
import SuccessAnimation from './components/SuccessAnimation';

const PlaceBetModal = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [selectedBet, setSelectedBet] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [tokenBalance, setTokenBalance] = useState(15.75);
  const [walletConnected, setWalletConnected] = useState(false);
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);

  // Enhanced match data handling
  const match = location?.state?.match || {
    id: 'match_001',
    homeTeam: {
      name: 'Arsenal',
      logo: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=100&h=100&fit=crop&crop=center'
    },
    awayTeam: {
      name: 'Chelsea',
      logo: 'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=100&h=100&fit=crop&crop=center'
    },
    date: '2025-08-30T15:00:00Z',
    league: 'Premier League',
    stadium: 'Emirates Stadium',
    odds: { home: 2.50, draw: 2.80, away: 3.20 }
  };

  // Use match odds if available, otherwise fallback to mock odds
  const odds = match?.odds || {
    home: 2.50,
    away: 3.20,
    draw: 2.80
  };

  const stakeAmount = 1; // Fixed 1 FLARE token per bet
  const potentialPayout = selectedBet ? (stakeAmount * selectedBet?.odds)?.toFixed(2) : '0.00';
  const hasInsufficientFunds = tokenBalance < stakeAmount;

  // Enhanced wallet connection management with route state priority
  useEffect(() => {
    // First, check if wallet state was passed from navigation
    if (location?.state?.walletConnected !== undefined) {
      setWalletConnected(location.state.walletConnected);
      if (location.state.tokenBalance) {
        setTokenBalance(parseFloat(location.state.tokenBalance));
      }
    } else {
      // Fallback to localStorage check
      const checkWalletConnection = () => {
        const savedWalletState = localStorage.getItem('flareFootballWallet');
        if (savedWalletState) {
          const { connected } = JSON.parse(savedWalletState);
          if (connected) {
            setWalletConnected(connected);
            const savedBalance = localStorage.getItem('flareTokenBalance');
            if (savedBalance) {
              setTokenBalance(parseFloat(savedBalance));
            }
          }
        }
      };

      checkWalletConnection();
    }
    
    // Listen for custom wallet connection events
    const handleWalletEvent = (e) => {
      if (e.detail?.type === 'walletConnected') {
        setWalletConnected(true);
        setTokenBalance(e.detail.balance || 125.50);
      } else if (e.detail?.type === 'walletDisconnected') {
        setWalletConnected(false);
        setTokenBalance(0);
      }
    };

    // Listen for storage changes (for cross-tab sync)
    const handleStorageChange = (e) => {
      if (e.key === 'flareFootballWallet') {
        const savedWalletState = localStorage.getItem('flareFootballWallet');
        if (savedWalletState) {
          const { connected } = JSON.parse(savedWalletState);
          setWalletConnected(connected);
        } else {
          setWalletConnected(false);
        }
      }
      if (e.key === 'flareTokenBalance') {
        const savedBalance = localStorage.getItem('flareTokenBalance');
        if (savedBalance) {
          setTokenBalance(parseFloat(savedBalance));
        }
      }
    };

    window.addEventListener('walletStateChange', handleWalletEvent);
    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      window.removeEventListener('walletStateChange', handleWalletEvent);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [location?.state]);

  // Handle escape key and backdrop click
  useEffect(() => {
    const handleEscape = (e) => {
      if (e?.key === 'Escape' && !isLoading && !showSuccess) {
        handleClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isLoading, showSuccess]);

  const handleClose = () => {
    if (!isLoading && !showSuccess) {
      // Navigate back to the page we came from
      const from = location?.state?.from || '/main-dashboard';
      navigate(from);
    }
  };

  const handleBackdropClick = (e) => {
    if (e?.target === e?.currentTarget) {
      handleClose();
    }
  };

  const handleSelectBet = (betOption) => {
    if (!isLoading && walletConnected) {
      setSelectedBet(betOption);
    }
  };

  const handleConnectWallet = () => {
    setShowWalletModal(true);
  };

  const handleWalletConnect = async (walletId) => {
    setIsConnecting(true);
    
    try {
      // Simulate wallet connection delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setWalletConnected(true);
      setTokenBalance(125.50);
      setShowWalletModal(false);
      
      // Save wallet state to localStorage
      localStorage.setItem('flareFootballWallet', JSON.stringify({
        connected: true,
        provider: walletId
      }));
      
      // Save token balance
      localStorage.setItem('flareTokenBalance', '125.50');
      
      // Dispatch custom event for other components
      window.dispatchEvent(new CustomEvent('walletStateChange', {
        detail: {
          type: 'walletConnected',
          balance: '125.50',
          provider: walletId
        }
      }));
      
      // Check if we need to redirect after wallet connection
      if (location?.state?.returnTo === '/match-search-modal' && location?.state?.returnMatch) {
        navigate('/place-bet-modal', { 
          state: { 
            match: location.state.returnMatch,
            from: '/match-search-modal',
            walletConnected: true,
            tokenBalance: '125.50'
          } 
        });
      }
      
    } catch (error) {
      console.error('Wallet connection failed:', error);
    } finally {
      setIsConnecting(false);
    }
  };

  const handleCloseWalletModal = () => {
    setShowWalletModal(false);
    setIsConnecting(false);
  };

  const handleConfirmBet = async () => {
    if (!walletConnected) {
      handleConnectWallet();
      return;
    }
    
    if (!selectedBet || hasInsufficientFunds || isLoading) return;

    setIsLoading(true);

    try {
      // Simulate Web3 transaction
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Simulate successful transaction
      const newBalance = tokenBalance - stakeAmount;
      setTokenBalance(newBalance);
      localStorage.setItem('flareTokenBalance', newBalance.toString());
      setShowSuccess(true);
      
      // Store bet in localStorage for betting history
      const newBet = {
        id: `bet_${Date.now()}`,
        matchId: match?.id,
        match: `${match?.homeTeam?.name || match?.homeTeam} vs ${match?.awayTeam?.name || match?.awayTeam}`,
        betType: selectedBet?.label,
        selectedTeam: selectedBet?.team,
        amount: stakeAmount?.toString(),
        odds: selectedBet?.odds?.toString(),
        status: 'pending',
        payout: potentialPayout,
        date: new Date()?.toISOString(),
        matchDate: match?.date,
        league: match?.league,
        stadium: match?.stadium
      };
      
      const existingBets = JSON.parse(localStorage.getItem('bettingHistory') || '[]');
      localStorage.setItem('bettingHistory', JSON.stringify([newBet, ...existingBets]));
      
      // Also store in a separate key for dashboard display
      const dashboardBets = JSON.parse(localStorage.getItem('dashboardBets') || '[]');
      localStorage.setItem('dashboardBets', JSON.stringify([newBet, ...dashboardBets]));
      
    } catch (error) {
      console.error('Bet placement failed:', error);
      // In real app, show error notification
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuccessComplete = () => {
    setShowSuccess(false);
    // Navigate back to the page we came from
    const from = location?.state?.from || '/main-dashboard';
    navigate(from);
  };

  return (
    <>
      <div 
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-1000 flex items-center justify-center p-4 theme-transition"
        onClick={handleBackdropClick}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-md bg-card rounded-lg shadow-elevation-2 overflow-hidden theme-transition"
          onClick={(e) => e?.stopPropagation()}
        >
          {/* Match Header */}
          <MatchHeader 
            match={match} 
            onClose={handleClose}
          />

          {/* Wallet Connection Warning */}
          {!walletConnected && (
            <div className="p-4 bg-warning/10 border-b border-warning/20">
              <div className="flex items-center space-x-2 text-warning">
                <Icon name="AlertTriangle" size={16} />
                <span className="text-sm font-medium">
                  Wallet not connected. Connect your wallet to place bets.
                </span>
              </div>
            </div>
          )}

          {/* Betting Options */}
          <BettingOptions
            match={match}
            selectedBet={selectedBet}
            onSelectBet={handleSelectBet}
            odds={odds}
            walletConnected={walletConnected}
          />

          {/* Bet Summary */}
          <BetSummary
            selectedBet={selectedBet}
            stakeAmount={stakeAmount}
            tokenBalance={tokenBalance}
            potentialPayout={potentialPayout}
            walletConnected={walletConnected}
          />

          {/* Action Buttons */}
          <ActionButtons
            selectedBet={selectedBet}
            hasInsufficientFunds={hasInsufficientFunds}
            isLoading={isLoading}
            walletConnected={walletConnected}
            onConfirmBet={handleConfirmBet}
            onConnectWallet={handleConnectWallet}
            onCancel={handleClose}
          />

          {/* Success Animation Overlay */}
          <AnimatePresence>
            <SuccessAnimation
              isVisible={showSuccess}
              onComplete={handleSuccessComplete}
              betDetails={selectedBet ? {
                label: selectedBet?.label,
                stake: stakeAmount,
                potentialPayout: potentialPayout
              } : null}
            />
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Wallet Connection Modal */}
      <WalletConnectionModal
        isOpen={showWalletModal}
        onClose={handleCloseWalletModal}
        onWalletConnect={handleWalletConnect}
        isConnecting={isConnecting}
      />
    </>
  );
};

export default PlaceBetModal;
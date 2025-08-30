import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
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

  // Mock match data - in real app this would come from props or route state
  const mockMatch = location?.state?.match || {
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
    league: 'Premier League'
  };

  const mockOdds = {
    home: 2.50,
    away: 3.20,
    draw: 2.80
  };

  const stakeAmount = 1; // Fixed 1 FLARE token per bet
  const potentialPayout = selectedBet ? (stakeAmount * selectedBet?.odds)?.toFixed(2) : '0.00';
  const hasInsufficientFunds = tokenBalance < stakeAmount;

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
      navigate('/main-dashboard');
    }
  };

  const handleBackdropClick = (e) => {
    if (e?.target === e?.currentTarget) {
      handleClose();
    }
  };

  const handleSelectBet = (betOption) => {
    if (!isLoading) {
      setSelectedBet(betOption);
    }
  };

  const handleConfirmBet = async () => {
    if (!selectedBet || hasInsufficientFunds || isLoading) return;

    setIsLoading(true);

    try {
      // Simulate Web3 transaction
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Simulate successful transaction
      setTokenBalance(prev => prev - stakeAmount);
      setShowSuccess(true);
      
      // Store bet in localStorage for betting history
      const newBet = {
        id: `bet_${Date.now()}`,
        match: `${mockMatch?.homeTeam?.name} vs ${mockMatch?.awayTeam?.name}`,
        betType: selectedBet?.label,
        amount: stakeAmount?.toString(),
        odds: selectedBet?.odds?.toString(),
        status: 'pending',
        payout: potentialPayout,
        date: new Date()?.toISOString(),
        matchDate: mockMatch?.date
      };
      
      const existingBets = JSON.parse(localStorage.getItem('bettingHistory') || '[]');
      localStorage.setItem('bettingHistory', JSON.stringify([newBet, ...existingBets]));
      
    } catch (error) {
      console.error('Bet placement failed:', error);
      // In real app, show error notification
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuccessComplete = () => {
    setShowSuccess(false);
    navigate('/main-dashboard');
  };

  return (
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
          match={mockMatch} 
          onClose={handleClose}
        />

        {/* Betting Options */}
        <BettingOptions
          match={mockMatch}
          selectedBet={selectedBet}
          onSelectBet={handleSelectBet}
          odds={mockOdds}
        />

        {/* Bet Summary */}
        <BetSummary
          selectedBet={selectedBet}
          stakeAmount={stakeAmount}
          tokenBalance={tokenBalance}
          potentialPayout={potentialPayout}
        />

        {/* Action Buttons */}
        <ActionButtons
          selectedBet={selectedBet}
          hasInsufficientFunds={hasInsufficientFunds}
          isLoading={isLoading}
          onConfirmBet={handleConfirmBet}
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
  );
};

export default PlaceBetModal;
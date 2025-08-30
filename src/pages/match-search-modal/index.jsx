import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import ErrorMessage from './components/ErrorMessage';
import LoadingSpinner from './components/LoadingSpinner';
import MatchSearchForm from './components/MatchSearchForm';
import ModalOverlay from './components/ModalOverlay';
import SuccessMessage from './components/SuccessMessage';

const MatchSearchModal = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(true);
  const [searchState, setSearchState] = useState('form'); // 'form', 'loading', 'success', 'error'
  const [searchError, setSearchError] = useState('');
  const [foundMatch, setFoundMatch] = useState(null);
  const [walletConnected, setWalletConnected] = useState(false);
  const [tokenBalance, setTokenBalance] = useState('0.00');

  // Enhanced mock match database with comprehensive data
  const mockMatches = {
    'MATCH-2024-001': {
      id: 'MATCH-2024-001',
      homeTeam: {
        name: 'Arsenal',
        logo: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=100&h=100&fit=crop&crop=center'
      },
      awayTeam: {
        name: 'Chelsea',
        logo: 'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=100&h=100&fit=crop&crop=center'
      },
      league: 'Premier League',
      date: '2025-08-30T15:00:00Z',
      time: '15:00 GMT',
      status: 'upcoming',
      stadium: 'Emirates Stadium',
      odds: { home: 2.10, draw: 3.40, away: 3.20 },
      isFinished: false
    },
    'MATCH-2024-015': {
      id: 'MATCH-2024-015',
      homeTeam: {
        name: 'Liverpool',
        logo: 'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=100&h=100&fit=crop&crop=center'
      },
      awayTeam: {
        name: 'Manchester City',
        logo: 'https://images.unsplash.com/photo-1579952363873-27d3bfad9c0d?w=100&h=100&fit=crop&crop=center'
      },
      league: 'Premier League',
      date: '2025-09-01T17:30:00Z',
      time: '17:30 GMT',
      status: 'upcoming',
      stadium: 'Anfield',
      odds: { home: 2.85, draw: 3.10, away: 2.45 },
      isFinished: false
    },
    'MATCH-2024-032': {
      id: 'MATCH-2024-032',
      homeTeam: {
        name: 'Barcelona',
        logo: 'https://images.unsplash.com/photo-1579952363873-27d3bfad9c0d?w=100&h=100&fit=crop&crop=center'
      },
      awayTeam: {
        name: 'Real Madrid',
        logo: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=100&h=100&fit=crop&crop=center'
      },
      league: 'La Liga',
      date: '2025-09-05T20:00:00Z',
      time: '20:00 GMT',
      status: 'upcoming',
      stadium: 'Camp Nou',
      odds: { home: 2.20, draw: 3.60, away: 3.10 },
      isFinished: false
    },
    'EPL2024001': {
      id: 'EPL2024001',
      homeTeam: {
        name: 'Arsenal',
        logo: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=100&h=100&fit=crop&crop=center'
      },
      awayTeam: {
        name: 'Chelsea',
        logo: 'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=100&h=100&fit=crop&crop=center'
      },
      league: 'Premier League',
      date: '2025-08-30T15:00:00Z',
      time: '15:00 GMT',
      status: 'upcoming',
      stadium: 'Emirates Stadium',
      odds: { home: 2.10, draw: 3.40, away: 3.20 },
      isFinished: false
    },
    'LAL2024002': {
      id: 'LAL2024002',
      homeTeam: {
        name: 'Barcelona',
        logo: 'https://images.unsplash.com/photo-1579952363873-27d3bfad9c0d?w=100&h=100&fit=crop&crop=center'
      },
      awayTeam: {
        name: 'Real Madrid',
        logo: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=100&h=100&fit=crop&crop=center'
      },
      league: 'La Liga',
      date: '2025-08-31T20:00:00Z',
      time: '20:00 GMT',
      status: 'upcoming',
      stadium: 'Camp Nou',
      odds: { home: 2.50, draw: 3.10, away: 2.80 },
      isFinished: false
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    // Navigate back to the page we came from
    const from = location?.state?.from || '/main-dashboard';
    navigate(from);
  };

  const handleSearch = async (matchId) => {
    setSearchState('loading');
    setSearchError('');

    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Check if match exists in mock database
      const match = mockMatches?.[matchId];
      
      if (match) {
        setFoundMatch(match);
        setSearchState('success');
      } else {
        setSearchError(`Match "${matchId}" not found. Please check the ID and try again.`);
        setSearchState('error');
      }
    } catch (error) {
      setSearchError('Failed to search for match. Please try again.');
      setSearchState('error');
    }
  };

  const handleProceedToMatch = () => {
    if (foundMatch) {
      // Check wallet connection before proceeding
      if (!walletConnected) {
        // Navigate to main dashboard to connect wallet first
        navigate('/main-dashboard', { 
          state: { 
            showWalletModal: true,
            returnTo: '/match-search-modal',
            returnMatch: foundMatch
          } 
        });
        return;
      }
      
      // Navigate to place bet modal with match data and wallet state
      navigate('/place-bet-modal', { 
        state: { 
          match: foundMatch,
          from: '/match-search-modal',
          walletConnected,
          tokenBalance
        } 
      });
    }
  };

  const handleSearchAgain = () => {
    setSearchState('form');
    setFoundMatch(null);
    setSearchError('');
  };

  const handleRetry = () => {
    setSearchState('form');
    setSearchError('');
  };

  const renderContent = () => {
    switch (searchState) {
      case 'loading':
        return (
          <LoadingSpinner 
            size={32}
            message="Searching for match..."
            className="py-8"
          />
        );

      case 'success':
        return (
          <SuccessMessage
            title="Match Found!"
            message="Ready to place your bet on this match?"
            matchData={foundMatch}
            onProceed={handleProceedToMatch}
            onSearchAgain={handleSearchAgain}
          />
        );

      case 'error':
        return (
          <ErrorMessage
            title="Match Not Found"
            message={searchError}
            onRetry={handleRetry}
            onCancel={handleClose}
          />
        );

      default:
        return (
          <MatchSearchForm
            onSearch={handleSearch}
            onCancel={handleClose}
            isLoading={searchState === 'loading'}
            error={searchError}
          />
        );
    }
  };

  // Handle browser back button
  useEffect(() => {
    const handlePopState = () => {
      handleClose();
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Check wallet connection status and get state from navigation
  useEffect(() => {
    // First check if wallet state was passed from navigation
    if (location?.state?.walletConnected !== undefined) {
      setWalletConnected(location.state.walletConnected);
      if (location.state.tokenBalance) {
        setTokenBalance(location.state.tokenBalance);
      }
    } else {
      // Fallback to localStorage check
      const checkWalletConnection = () => {
        const savedWalletState = localStorage.getItem('flareFootballWallet');
        if (savedWalletState) {
          const { connected } = JSON.parse(savedWalletState);
          setWalletConnected(connected);
          const savedBalance = localStorage.getItem('flareTokenBalance');
          if (savedBalance) {
            setTokenBalance(savedBalance);
          }
        }
      };

      checkWalletConnection();
    }
    
    // Listen for custom wallet connection events
    const handleWalletEvent = (e) => {
      if (e.detail?.type === 'walletConnected') {
        setWalletConnected(true);
        setTokenBalance(e.detail.balance || '125.50');
      } else if (e.detail?.type === 'walletDisconnected') {
        setWalletConnected(false);
        setTokenBalance('0.00');
      }
    };

    window.addEventListener('walletStateChange', handleWalletEvent);
    return () => window.removeEventListener('walletStateChange', handleWalletEvent);
  }, [location?.state]);

  return (
    <ModalOverlay
      isOpen={isOpen}
      onClose={handleClose}
      className="animate-in fade-in-0 zoom-in-95 duration-300"
    >
      {renderContent()}
    </ModalOverlay>
  );
};

export default MatchSearchModal;
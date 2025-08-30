import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import ModalOverlay from './components/ModalOverlay';
import MatchSearchForm from './components/MatchSearchForm';
import LoadingSpinner from './components/LoadingSpinner';
import ErrorMessage from './components/ErrorMessage';
import SuccessMessage from './components/SuccessMessage';

const MatchSearchModal = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(true);
  const [searchState, setSearchState] = useState('form'); // 'form', 'loading', 'success', 'error'
  const [searchError, setSearchError] = useState('');
  const [foundMatch, setFoundMatch] = useState(null);

  // Mock match database for demonstration
  const mockMatches = {
    'MATCH-2024-001': {
      id: 'MATCH-2024-001',
      homeTeam: 'Arsenal',
      awayTeam: 'Chelsea',
      league: 'Premier League',
      date: 'Aug 30, 2024',
      time: '15:00 GMT',
      status: 'upcoming',
      homeOdds: 2.10,
      drawOdds: 3.40,
      awayOdds: 3.20
    },
    'MATCH-2024-015': {
      id: 'MATCH-2024-015',
      homeTeam: 'Liverpool',
      awayTeam: 'Manchester City',
      league: 'Premier League',
      date: 'Sep 01, 2024',
      time: '17:30 GMT',
      status: 'upcoming',
      homeOdds: 2.85,
      drawOdds: 3.10,
      awayOdds: 2.45
    },
    'MATCH-2024-032': {
      id: 'MATCH-2024-032',
      homeTeam: 'Barcelona',
      awayTeam: 'Real Madrid',
      league: 'La Liga',
      date: 'Sep 05, 2024',
      time: '20:00 GMT',
      status: 'upcoming',
      homeOdds: 2.20,
      drawOdds: 3.60,
      awayOdds: 3.10
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    // Navigate back to previous page or dashboard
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
      // Navigate to place bet modal with match data
      navigate('/place-bet-modal', { 
        state: { 
          match: foundMatch,
          from: '/match-search-modal'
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
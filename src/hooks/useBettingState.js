import { useEffect, useState } from 'react';

export const useBettingState = () => {
  const [placedBets, setPlacedBets] = useState([]);
  const [tokenBalance, setTokenBalance] = useState(15.75);

  useEffect(() => {
    // Load initial state from localStorage
    const loadBets = () => {
      const savedBets = JSON.parse(localStorage.getItem('dashboardBets') || '[]');
      setPlacedBets(savedBets);
    };

    const loadBalance = () => {
      const savedBalance = localStorage.getItem('flareTokenBalance');
      if (savedBalance) {
        setTokenBalance(parseFloat(savedBalance));
      }
    };

    loadBets();
    loadBalance();

    // Listen for storage changes
    const handleStorageChange = (e) => {
      if (e.key === 'dashboardBets') {
        loadBets();
      }
      if (e.key === 'flareTokenBalance') {
        loadBalance();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const placeBet = (betData) => {
    const newBet = {
      ...betData,
      id: `bet_${Date.now()}`,
      date: new Date().toISOString(),
      status: 'pending'
    };

    const updatedBets = [newBet, ...placedBets];
    setPlacedBets(updatedBets);
    
    // Update localStorage
    localStorage.setItem('dashboardBets', JSON.stringify(updatedBets));
    
    // Update token balance
    const newBalance = tokenBalance - parseFloat(betData.amount);
    setTokenBalance(newBalance);
    localStorage.setItem('flareTokenBalance', newBalance.toString());
    
    return newBet;
  };

  const updateBetStatus = (betId, newStatus) => {
    const updatedBets = placedBets.map(bet => 
      bet.id === betId ? { ...bet, status: newStatus } : bet
    );
    setPlacedBets(updatedBets);
    localStorage.setItem('dashboardBets', JSON.stringify(updatedBets));
  };

  const refreshBets = () => {
    const savedBets = JSON.parse(localStorage.getItem('dashboardBets') || '[]');
    setPlacedBets(savedBets);
  };

  return {
    placedBets,
    tokenBalance,
    placeBet,
    updateBetStatus,
    refreshBets
  };
};

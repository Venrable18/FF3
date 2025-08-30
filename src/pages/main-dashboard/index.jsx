import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Icon from '../../components/AppIcon';
import Button from '../../components/ui/Button';
import SidebarDrawer from '../../components/ui/SidebarDrawer';
import TopNavigationBar from '../../components/ui/TopNavigationBar';
import { ThemeProvider } from '../../contexts/ThemeContext';
import WalletConnectionModal from '../landing-page/components/WalletConnectionModal';
import MatchGrid from './components/MatchGrid';
import MatchSearchSection from './components/MatchSearchSection';
import PlacedBetsGrid from './components/PlacedBetsGrid';
import QuickStatsCard from './components/QuickStatsCard';
import WalletStatusCard from './components/WalletStatusCard';

const MainDashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [walletConnected, setWalletConnected] = useState(false);
  const [tokenBalance, setTokenBalance] = useState('125.50');
  const [matches, setMatches] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [bettingHistory, setBettingHistory] = useState([]);
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false); 
  const [placedBets, setPlacedBets] = useState([]);

  // Mock data for matches
  const mockMatches = [
    {
      id: 'EPL2024001',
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
      odds: { home: '2.10', draw: '3.40', away: '3.20' },
      isFinished: false
    },
    {
      id: 'LAL2024002',
      homeTeam: {
        name: 'Barcelona',
        logo: 'https://images.unsplash.com/photo-1579952363873-27d3bfad9c0d?w=100&h=100&fit=crop&crop=center'
      },
      awayTeam: {
        name: 'Real Madrid',
        logo: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=100&h=100&fit=crop&crop=center'
      },
      date: '2025-08-31T20:00:00Z',
      league: 'La Liga',
      stadium: 'Camp Nou',
      odds: { home: '2.50', draw: '3.10', away: '2.80' },
      isFinished: false
    },
    {
      id: 'UCL2024003',
      homeTeam: {
        name: 'Liverpool',
        logo: 'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=100&h=100&fit=crop&crop=center'
      },
      awayTeam: {
        name: 'Man City',
        logo: 'https://images.unsplash.com/photo-1579952363873-27d3bfad9c0d?w=100&h=100&fit=crop&crop=center'
      },
      date: '2025-09-01T19:45:00Z',
      league: 'Champions League',
      stadium: 'Anfield',
      odds: { home: '2.75', draw: '3.20', away: '2.60' },
      isFinished: false
    },
    {
      id: 'BUN2024004',
      homeTeam: {
        name: 'Bayern Munich',
        logo: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=100&h=100&fit=crop&crop=center'
      },
      awayTeam: {
        name: 'Borussia Dortmund',
        logo: 'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=100&h=100&fit=crop&crop=center'
      },
      date: '2025-09-02T17:30:00Z',
      league: 'Bundesliga',
      stadium: 'Allianz Arena',
      odds: { home: '1.95', draw: '3.60', away: '3.80' },
      isFinished: false
    },
    {
      id: 'SER2024005',
      homeTeam: {
        name: 'Juventus',
        logo: 'https://images.unsplash.com/photo-1579952363873-27d3bfad9c0d?w=100&h=100&fit=crop&crop=center'
      },
      awayTeam: {
        name: 'AC Milan',
        logo: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=100&h=100&fit=crop&crop=center'
      },
      date: '2025-09-03T20:45:00Z',
      league: 'Serie A',
      stadium: 'Allianz Stadium',
      odds: { home: '2.20', draw: '3.30', away: '3.10' },
      isFinished: false
    },
    {
      id: 'EPL2024006',
      homeTeam: {
        name: 'Manchester United',
        logo: 'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=100&h=100&fit=crop&crop=center'
      },
      awayTeam: {
        name: 'Tottenham',
        logo: 'https://images.unsplash.com/photo-1579952363873-27d3bfad9c0d?w=100&h=100&fit=crop&crop=center'
      },
      date: '2025-09-04T16:30:00Z',
      league: 'Premier League',
      stadium: 'Old Trafford',
      odds: { home: '2.40', draw: '3.25', away: '2.90' },
      isFinished: false
    }
  ];

  const mockBettingHistory = [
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
    }
  ];

  const popularLeagues = [
    { name: 'Premier League', matchCount: 8 },
    { name: 'Champions League', matchCount: 6 },
    { name: 'La Liga', matchCount: 5 }
  ];

  // Simulate loading matches
  useEffect(() => {
    const loadMatches = async () => {
      setIsLoading(true);
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      setMatches(mockMatches);
      setBettingHistory(mockBettingHistory);
      setIsLoading(false);
    };

    loadMatches();
  }, []);

  // Enhanced wallet connection management with custom event
  useEffect(() => {
    const checkWalletConnection = () => {
      const savedWalletState = localStorage.getItem('flareFootballWallet');
      if (savedWalletState) {
        const { connected } = JSON.parse(savedWalletState);
        if (connected) {
          setWalletConnected(true);
          const savedBalance = localStorage.getItem('flareTokenBalance');
          if (savedBalance) {
            setTokenBalance(savedBalance);
          } else {
            setTokenBalance('125.50');
            localStorage.setItem('flareTokenBalance', '125.50');
          }
        }
      }
    };

    checkWalletConnection();
    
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

    // Listen for storage changes (for cross-tab sync)
    const handleStorageChange = (e) => {
      if (e.key === 'flareFootballWallet') {
        checkWalletConnection();
      }
      if (e.key === 'flareTokenBalance') {
        const savedBalance = localStorage.getItem('flareTokenBalance');
        if (savedBalance) {
          setTokenBalance(savedBalance);
        }
      }
    };

    window.addEventListener('walletStateChange', handleWalletEvent);
    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      window.removeEventListener('walletStateChange', handleWalletEvent);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  // Load placed bets from localStorage
  useEffect(() => {
    const loadPlacedBets = () => {
      const savedBets = JSON.parse(localStorage.getItem('dashboardBets') || '[]');
      setPlacedBets(savedBets);
    };

    loadPlacedBets();
    
    // Listen for storage changes to update bets in real-time
    const handleStorageChange = (e) => {
      if (e.key === 'dashboardBets') {
        loadPlacedBets();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Handle return navigation from other pages and wallet state
  useEffect(() => {
    // Check if returning from match search with wallet connection needed
    if (location?.state?.showWalletModal) {
      setShowWalletModal(true);
    }
    
    // Check if returning from match search with a match to bet on
    if (location?.state?.returnTo === '/match-search-modal' && location?.state?.returnMatch) {
      // After wallet connection, navigate to place bet modal
      const timer = setTimeout(() => {
        navigate('/place-bet-modal', { 
          state: { 
            match: location.state.returnMatch,
            from: '/match-search-modal',
            walletConnected: true,
            tokenBalance: localStorage.getItem('flareTokenBalance') || '125.50'
          } 
        });
      }, 100);
      
      return () => clearTimeout(timer);
    }
  }, [location?.state, navigate]);

  const handleConnectWallet = () => {
    setShowWalletModal(true);
  };

  const handleWalletConnect = async (walletId) => {
    setIsConnecting(true);
    
    try {
      // Simulate wallet connection delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setWalletConnected(true);
      setTokenBalance('125.50');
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

  const handleDisconnectWallet = () => {
    setWalletConnected(false);
    setTokenBalance('0.00');
    localStorage.removeItem('flareFootballWallet');
    localStorage.removeItem('flareTokenBalance');
    
    // Dispatch custom event for other components
    window.dispatchEvent(new CustomEvent('walletStateChange', {
      detail: {
        type: 'walletDisconnected'
      }
    }));
  };

  const handlePlaceBet = (match) => {
    if (!walletConnected) {
      handleConnectWallet();
      return;
    }
    // Pass wallet state to the place bet modal
    navigate('/place-bet-modal', { 
      state: { 
        match,
        walletConnected,
        tokenBalance,
        from: '/main-dashboard'
      } 
    });
  };

  const handleSearchMatch = (matchId) => {
    navigate('/match-search-modal', { 
      state: { 
        matchId,
        from: '/main-dashboard',
        walletConnected,
        tokenBalance
      } 
    });
  };

  const handleRefreshMatches = async () => {
    setIsLoading(true);
    // Simulate API refresh
    await new Promise(resolve => setTimeout(resolve, 1000));
    setMatches([...mockMatches]);
    setIsLoading(false);
  };

  const handleRefreshHistory = async () => {
    // Simulate history refresh
    await new Promise(resolve => setTimeout(resolve, 500));
    setBettingHistory([...mockBettingHistory]);
  };

  const handleViewBetDetails = (bet) => {
    // Navigate to bet details or show modal
    console.log('View bet details:', bet);
    // You can implement a bet details modal here
  };

  const handleRefreshBets = async () => {
    // Simulate refresh
    await new Promise(resolve => setTimeout(resolve, 500));
    const savedBets = JSON.parse(localStorage.getItem('dashboardBets') || '[]');
    setPlacedBets(savedBets);
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const totalMatches = matches?.length;
  const liveMatches = matches?.filter(m => {
    const now = new Date();
    const matchDate = new Date(m.date);
    return matchDate < now && !m?.isFinished;
  })?.length;
  const upcomingMatches = matches?.filter(m => {
    const now = new Date();
    const matchDate = new Date(m.date);
    return matchDate > now;
  })?.length;

  return (
    <ThemeProvider>
      <div className="min-h-screen bg-background theme-transition">
        {/* Top Navigation */}
        <TopNavigationBar
          isAuthenticated={walletConnected}
          walletConnected={walletConnected}
          tokenBalance={tokenBalance}
          onWalletConnect={handleConnectWallet}
          onWalletDisconnect={handleDisconnectWallet}
          onNavigate={navigate}
          sidebarOpen={sidebarOpen}
          onToggleSidebar={toggleSidebar}
          className="theme-transition"
        />
        {/* Main Content */}
        <div className="flex theme-transition">
          {/* Main Dashboard Content */}
          <main className="flex-1 pt-16  lg:pr-80 page-padding theme-transition">
            <div className="space-y-6">
              {/* Welcome Section */}
              <div className="bg-gradient-to-r from-primary/10 to-accent/10 rounded-lg p-6 border border-border theme-transition">
                <div className="flex items-center justify-between">
                  <div>
                    <h1 className="text-3xl font-bold text-foreground mb-2">
                      Welcome to FlareFootball
                    </h1>
                    <p className="text-muted-foreground">
                      Discover and bet on football matches with Flare tokens
                    </p>
                  </div>
                  <div className="hidden md:block flex items-center space-x-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => navigate('/landing-page')}
                      iconName="Home"
                      iconPosition="left"
                      className="cursor-pointer"
                    >
                      Back to Home
                    </Button>
                    <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center">
                      <Icon name="Zap" size={32} className="text-primary" />
                    </div>
                  </div>
                </div>
              </div>

            {/* Top Cards Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 gutter">
              <WalletStatusCard
                walletConnected={walletConnected}
                tokenBalance={tokenBalance}
                onConnectWallet={handleConnectWallet}
                onDisconnectWallet={handleDisconnectWallet}
              />
              <QuickStatsCard
                totalMatches={totalMatches}
                liveMatches={liveMatches}
                upcomingMatches={upcomingMatches}
                popularLeagues={popularLeagues}
              />
            </div>

            {/* Search Section */}
            <MatchSearchSection
              onSearchMatch={handleSearchMatch}
            />

            {/* Matches Grid */}
            <MatchGrid
              matches={matches}
              isLoading={isLoading}
              onPlaceBet={handlePlaceBet}
              onRefresh={handleRefreshMatches}
            />

            {/* Placed Bets Grid */}
            <PlacedBetsGrid
              placedBets={placedBets}
              onViewDetails={handleViewBetDetails}
              className="mt-6"
            />

            {/* Quick Actions */}
            {!isLoading && (matches?.length > 0 || placedBets?.length > 0) && (
              <div className="bg-card rounded-lg border border-border p-6 theme-transition">
                <h3 className="text-lg font-semibold text-card-foreground mb-4">
                  Quick Actions
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <Button
                    variant="outline"
                    fullWidth
                    onClick={() => navigate('/match-search-modal')}
                    iconName="Search"
                    iconPosition="left"
                    className="cursor-pointer"
                  >
                    Search Match
                  </Button>
                  <Button
                    variant="outline"
                    fullWidth
                    onClick={() => setSidebarOpen(true)}
                    iconName="History"
                    iconPosition="left"
                    className="cursor-pointer"
                  >
                    Betting History
                  </Button>
                  <Button
                    variant="success"
                    fullWidth
                    onClick={() => {
                      handleRefreshMatches();
                      handleRefreshBets();
                    }}
                    iconName="RefreshCw"
                    iconPosition="left"
                    className="cursor-pointer"
                  >
                    Refresh All
                  </Button>
                </div>
              </div>
            )}
          </div>
        </main>

        {/* Sidebar */}
        <SidebarDrawer
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          bettingHistory={bettingHistory}
          onRefreshHistory={handleRefreshHistory}
          totalWinnings="24.75"
          totalBets={bettingHistory?.length}
          className='mt-20 cursor-pointer theme-transition'
        />

        {/* Wallet Connection Modal */}
        <WalletConnectionModal
          isOpen={showWalletModal}
          onClose={handleCloseWalletModal}
          onWalletConnect={handleWalletConnect}
          isConnecting={isConnecting}
        />
      </div>
    </div>
      </ThemeProvider>
  );
};

export default MainDashboard;
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import ApiConfigModal from '../../components/ApiConfigModal';
import Icon from '../../components/AppIcon';
import DateFilter from '../../components/DateFilter';
import RapidApiDemo from '../../components/RapidApiDemo';
import Button from '../../components/ui/Button';
import SidebarDrawer from '../../components/ui/SidebarDrawer';
import TopNavigationBar from '../../components/ui/TopNavigationBar';
import { ThemeProvider } from '../../contexts/ThemeContext';
import { useRapidApi } from '../../hooks/useRapidApi';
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
  const [bettingHistory, setBettingHistory] = useState([]);
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false); 
  const [placedBets, setPlacedBets] = useState([]);
  const [showApiConfig, setShowApiConfig] = useState(false);

  // RapidAPI integration
  const {
    matches,
    isLoading,
    error,
    selectedDate,
    isApiConfigured,
    fetchMatchesByDate,
    fetchLiveMatches,
    fetchUpcomingMatches,
    setApiKey,
    getAvailableDates,
    clearError
  } = useRapidApi();





  // Load betting history from localStorage
  useEffect(() => {
    const savedHistory = localStorage.getItem('flareBettingHistory');
    if (savedHistory) {
      setBettingHistory(JSON.parse(savedHistory));
    }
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
    if (isApiConfigured && selectedDate) {
      await fetchMatchesByDate(selectedDate);
    }
  };

  const handleRefreshHistory = async () => {
    // Load betting history from localStorage
    const savedHistory = localStorage.getItem('flareBettingHistory');
    if (savedHistory) {
      setBettingHistory(JSON.parse(savedHistory));
    }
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
  const liveMatches = matches?.filter(m => m.status === 'live')?.length;
  const upcomingMatches = matches?.filter(m => m.status === 'upcoming')?.length;
  
  // Popular leagues from current matches
  const popularLeagues = matches?.reduce((acc, match) => {
    const existing = acc.find(l => l.name === match.league);
    if (existing) {
      existing.matchCount++;
    } else {
      acc.push({ name: match.league, matchCount: 1 });
    }
    return acc;
  }, [])?.sort((a, b) => b.matchCount - a.matchCount)?.slice(0, 3) || [];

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

              {/* API Configuration and Date Filter */}
              <div className="bg-card rounded-lg border border-border p-6 theme-transition">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold text-card-foreground">
                    Match Data
                  </h2>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowApiConfig(true)}
                    iconName="Settings"
                    iconPosition="left"
                  >
                    {isApiConfigured ? 'Configure API' : 'Setup RapidAPI'}
                  </Button>
                </div>

                {!isApiConfigured ? (
                  <div className="text-center py-8">
                    <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                      <Icon name="Database" size={32} className="text-muted-foreground" />
                    </div>
                    <h3 className="text-lg font-medium text-card-foreground mb-2">
                      No API Key Configured
                    </h3>
                    <p className="text-muted-foreground mb-4">
                      Add your RapidAPI key to get real football match data
                    </p>
                    <Button
                      onClick={() => setShowApiConfig(true)}
                      iconName="Plus"
                      iconPosition="left"
                    >
                      Add API Key
                    </Button>
                  </div>
                ) : (
                  <>
                    <DateFilter
                      selectedDate={selectedDate}
                      onDateChange={fetchMatchesByDate}
                      availableDates={getAvailableDates()}
                      isLoading={isLoading}
                      onLiveClick={fetchLiveMatches}
                      onUpcomingClick={fetchUpcomingMatches}
                    />

                    {error && (
                      <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md mb-4">
                        <div className="flex items-center justify-between">
                          <span>{error}</span>
                          <button
                            onClick={clearError}
                            className="text-red-500 hover:text-red-700"
                          >
                            ✕
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* RapidAPI Demo */}
              <RapidApiDemo />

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

        {/* API Configuration Modal */}
        <ApiConfigModal
          isOpen={showApiConfig}
          onClose={() => setShowApiConfig(false)}
          onApiKeySet={setApiKey}
          currentApiKey={localStorage.getItem('rapidApiKey') || ''}
        />
      </div>
    </div>
      </ThemeProvider>
  );
};

export default MainDashboard;
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Icon from '../../components/AppIcon';
import Button from '../../components/ui/Button';
import BettingHistoryList from './components/BettingHistoryList';
import InsureMatchForm from './components/InsureMatchForm';
import PortfolioSummary from './components/PortfolioSummary';

const BettingHistorySidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isLoading, setIsLoading] = useState(false);
  const [isInsuring, setIsInsuring] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);

  // Mock betting history data
  const [bettingHistory] = useState([
    {
      id: 'BET001',
      match: 'Arsenal vs Chelsea',
      betType: 'Match Winner - Arsenal',
      amount: '1.00',
      odds: '2.50',
      status: 'won',
      payout: '2.50',
      date: '2025-08-29T10:30:00Z'
    },
    {
      id: 'BET002',
      match: 'Liverpool vs Man City',
      betType: 'Over 2.5 Goals',
      amount: '0.50',
      odds: '1.85',
      status: 'lost',
      payout: '0.00',
      date: '2025-08-28T15:45:00Z'
    },
    {
      id: 'BET003',
      match: 'Barcelona vs Real Madrid',
      betType: 'Both Teams to Score',
      amount: '0.75',
      odds: '1.75',
      status: 'pending',
      payout: '1.31',
      date: '2025-08-29T18:00:00Z'
    },
    {
      id: 'BET004',
      match: 'PSG vs Bayern Munich',
      betType: 'Match Winner - PSG',
      amount: '1.25',
      odds: '3.20',
      status: 'insured',
      payout: '4.00',
      date: '2025-08-29T20:00:00Z'
    },
    {
      id: 'BET005',
      match: 'Juventus vs AC Milan',
      betType: 'Draw',
      amount: '0.80',
      odds: '3.50',
      status: 'pending',
      payout: '2.80',
      date: '2025-08-30T16:30:00Z'
    },
    {
      id: 'BET006',
      match: 'Manchester United vs Tottenham',
      betType: 'Under 2.5 Goals',
      amount: '0.60',
      odds: '2.10',
      status: 'won',
      payout: '1.26',
      date: '2025-08-27T14:00:00Z'
    }
  ]);

  // Calculate portfolio statistics
  const portfolioStats = {
    totalActiveBets: bettingHistory?.filter(bet => bet?.status === 'pending' || bet?.status === 'insured')?.length,
    totalStakeAmount: bettingHistory?.reduce((sum, bet) => sum + parseFloat(bet?.amount), 0)?.toFixed(2),
    totalWinnings: bettingHistory?.filter(bet => bet?.status === 'won')?.reduce((sum, bet) => sum + parseFloat(bet?.payout), 0)?.toFixed(2),
    tokenBalance: '15.75',
    winRate: Math.round((bettingHistory?.filter(bet => bet?.status === 'won')?.length / bettingHistory?.filter(bet => bet?.status !== 'pending' && bet?.status !== 'insured')?.length) * 100) || 0
  };

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 1024);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleRefreshHistory = async () => {
    setIsLoading(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsLoading(false);
  };

  const handleBetClick = (bet) => {
    console.log('Bet clicked:', bet);
    // Navigate to bet details or show modal
  };

  const handleInsureMatch = async (matchId) => {
    setIsInsuring(true);
    try {
      // Simulate insurance API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Show success message (in real app, use toast/notification)
      alert(`Insurance added successfully for match ${matchId}!`);
      
      // Refresh history to show updated status
      handleRefreshHistory();
    } catch (error) {
      alert('Failed to add insurance. Please try again.');
    } finally {
      setIsInsuring(false);
    }
  };

  const handleNavigateToDashboard = () => {
    navigate('/main-dashboard', { 
      state: { 
        from: '/betting-history-sidebar'
      } 
    });
  };

  const handleNavigateToLanding = () => {
    navigate('/landing-page', { 
      state: { 
        from: '/betting-history-sidebar'
      } 
    });
  };

  return (
    <div className="min-h-screen bg-background theme-transition">
      {/* Mobile Header */}
      {isMobile && (
        <div className="sticky top-0 z-50 bg-card border-b border-border p-4 theme-transition">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Button
                variant="ghost"
                size="icon"
                onClick={handleNavigateToDashboard}
                className="w-8 h-8"
              >
                <Icon name="ArrowLeft" size={16} />
              </Button>
              <div className="flex items-center space-x-2">
                <Icon name="History" size={20} className="text-primary" />
                <h1 className="text-lg font-semibold text-card-foreground">
                  Betting History
                </h1>
              </div>
            </div>
          </div>
        </div>
      )}
      <div className="flex h-screen theme-transition">
        {/* Desktop Back Button */}
        {!isMobile && (
          <div className="fixed top-4 left-4 z-50">
            <Button
              variant="outline"
              onClick={handleNavigateToDashboard}
              iconName="ArrowLeft"
              iconPosition="left"
            >
              Back to Dashboard
            </Button>
          </div>
        )}

        {/* Main Content */}
        <div className={`flex-1 ${isMobile ? '' : 'ml-16'} theme-transition`}>
          <div className="max-w-md mx-auto h-full flex flex-col theme-transition">
            {/* Desktop Header */}
            {!isMobile && (
              <div className="p-6 border-b border-border bg-card theme-transition">
                <div className="flex items-center space-x-2 mb-2">
                  <Icon name="History" size={24} className="text-primary" />
                  <h1 className="text-xl font-semibold text-card-foreground">
                    Betting History
                  </h1>
                </div>
                <p className="text-sm text-muted-foreground">
                  Track your bets and manage match insurance
                </p>
              </div>
            )}

            {/* Content */}
            <div className="flex-1 overflow-hidden theme-transition">
              <div className="h-full flex flex-col p-4 space-y-4 theme-transition">
                {/* Portfolio Summary */}
                <PortfolioSummary
                  totalActiveBets={portfolioStats?.totalActiveBets}
                  totalStakeAmount={portfolioStats?.totalStakeAmount}
                  tokenBalance={portfolioStats?.tokenBalance}
                  totalWinnings={portfolioStats?.totalWinnings}
                  winRate={portfolioStats?.winRate}
                />

                {/* Betting History List */}
                <div className="flex-1 min-h-0">
                  <BettingHistoryList
                    bettingHistory={bettingHistory}
                    onRefresh={handleRefreshHistory}
                    onBetClick={handleBetClick}
                    isLoading={isLoading}
                  />
                </div>

                {/* Insure Match Form */}
                <InsureMatchForm
                  onInsureMatch={handleInsureMatch}
                  isLoading={isInsuring}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BettingHistorySidebar;
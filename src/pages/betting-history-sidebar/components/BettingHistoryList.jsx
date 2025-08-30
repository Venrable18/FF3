import { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import BettingHistoryCard from './BettingHistoryCard';

const BettingHistoryList = ({ 
  bettingHistory = [], 
  onRefresh, 
  onBetClick,
  isLoading = false 
}) => {
  const [filter, setFilter] = useState('all');

  const filterOptions = [
    { value: 'all', label: 'All Bets', icon: 'List' },
    { value: 'pending', label: 'Pending', icon: 'Clock' },
    { value: 'won', label: 'Won', icon: 'TrendingUp' },
    { value: 'lost', label: 'Lost', icon: 'TrendingDown' },
    { value: 'insured', label: 'Insured', icon: 'Shield' }
  ];

  const filteredHistory = bettingHistory?.filter(bet => 
    filter === 'all' || bet?.status?.toLowerCase() === filter
  );

  const handleRefresh = () => {
    if (onRefresh) {
      onRefresh();
    }
  };

  return (
    <div className="flex flex-col h-full theme-transition">
      {/* Header with filters */}
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-foreground">
          Placed Matches ({filteredHistory?.length})
        </h3>
        <Button
          variant="ghost"
          size="icon"
          onClick={handleRefresh}
          disabled={isLoading}
          className="w-7 h-7"
          title="Refresh history"
        >
          <Icon 
            name="RefreshCw" 
            size={14} 
            className={isLoading ? 'animate-spin' : ''} 
          />
        </Button>
      </div>
      {/* Filter tabs */}
      <div className="flex flex-wrap gap-1 mb-3">
        {filterOptions?.map((option) => (
          <button
            key={option?.value}
            onClick={() => setFilter(option?.value)}
            className={`flex items-center space-x-1 px-2 py-1 rounded-md text-xs font-medium transition-smooth ${
              filter === option?.value
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted/20 text-muted-foreground hover:bg-muted/40 hover:text-foreground'
            }`}
          >
            <Icon name={option?.icon} size={12} />
            <span>{option?.label}</span>
          </button>
        ))}
      </div>
      {/* History list */}
      <div className="flex-1 overflow-y-auto space-y-2">
        {isLoading ? (
          <div className="space-y-2">
            {[1, 2, 3, 4]?.map((i) => (
              <div key={i} className="animate-pulse p-3 bg-muted/10 rounded-lg">
                <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-muted rounded w-1/2 mb-2"></div>
                <div className="h-3 bg-muted rounded w-1/4"></div>
              </div>
            ))}
          </div>
        ) : filteredHistory?.length > 0 ? (
          filteredHistory?.map((bet) => (
            <BettingHistoryCard
              key={bet?.id}
              bet={bet}
              onClick={onBetClick}
            />
          ))
        ) : (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <Icon name="FileText" size={32} className="text-muted-foreground mb-3" />
            <h4 className="text-sm font-medium text-foreground mb-1">
              {filter === 'all' ? 'No Betting History' : `No ${filter} bets`}
            </h4>
            <p className="text-xs text-muted-foreground mb-3">
              {filter === 'all' ?'Your betting history will appear here once you place your first bet.'
                : `You don't have any ${filter} bets at the moment.`
              }
            </p>
            {filter !== 'all' && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setFilter('all')}
                iconName="List"
                iconPosition="left"
              >
                View All Bets
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default BettingHistoryList;
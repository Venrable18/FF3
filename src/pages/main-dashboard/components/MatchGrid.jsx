import { useNavigate } from 'react-router-dom';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import MatchCard from './MatchCard';

const MatchGrid = ({ 
  matches = [], 
  isLoading = false, 
  onPlaceBet, 
  onRefresh,
  className = '' 
}) => {
  const navigate = useNavigate();
  
  // Loading skeleton component
  const SkeletonCard = () => (
    <div className="bg-card rounded-lg border border-border p-6 animate-pulse">
      <div className="flex items-center justify-between mb-4">
        <div className="h-4 bg-muted rounded w-20"></div>
        <div className="h-3 bg-muted rounded w-16"></div>
      </div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex flex-col items-center space-y-2 flex-1">
          <div className="w-12 h-12 bg-muted rounded-full"></div>
          <div className="h-4 bg-muted rounded w-16"></div>
        </div>
        <div className="mx-4">
          <div className="h-6 bg-muted rounded w-8"></div>
        </div>
        <div className="flex flex-col items-center space-y-2 flex-1">
          <div className="w-12 h-12 bg-muted rounded-full"></div>
          <div className="h-4 bg-muted rounded w-16"></div>
        </div>
      </div>
      <div className="space-y-2 mb-4">
        <div className="h-3 bg-muted rounded"></div>
        <div className="h-3 bg-muted rounded"></div>
        <div className="h-3 bg-muted rounded w-3/4"></div>
      </div>
      <div className="h-10 bg-muted rounded"></div>
    </div>
  );

  // Empty state component
  const EmptyState = () => (
    <div className="col-span-full flex flex-col items-center justify-center py-16 px-6 text-center">
      <div className="w-24 h-24 bg-muted/20 rounded-full flex items-center justify-center mb-6">
        <Icon name="Calendar" size={48} className="text-muted-foreground" />
      </div>
      <h3 className="text-xl font-semibold text-card-foreground mb-2">
        No Matches Available
      </h3>
      <p className="text-muted-foreground mb-6 max-w-md">
        There are currently no football matches available for betting. Check back later or search for specific matches.
      </p>
      <div className="flex flex-col sm:flex-row gap-3">
        <Button
          variant="outline"
          onClick={onRefresh}
          iconName="RefreshCw"
          iconPosition="left"
          className="cursor-pointer"
        >
          Refresh Matches
        </Button>
        <Button
          variant="success"
          onClick={() => navigate('/match-search-modal')}
          iconName="Search"
          iconPosition="left"
          className="cursor-pointer"
        >
          Search Matches
        </Button>
      </div>
    </div>
  );

  return (
    <div className={`${className} theme-transition`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-semibold text-card-foreground">
            Available Matches
          </h2>
          <p className="text-muted-foreground">
            {isLoading 
              ? 'Loading matches...' 
              : `${matches?.length} match${matches?.length !== 1 ? 'es' : ''} available`
            }
          </p>
        </div>
        {!isLoading && matches?.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onRefresh}
            iconName="RefreshCw"
            iconPosition="left"
            className="cursor-pointer"
          >
            Refresh
          </Button>
        )}
      </div>
      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          // Show skeleton cards while loading
          (Array.from({ length: 6 })?.map((_, index) => (
            <SkeletonCard key={index} />
          )))
        ) : matches?.length > 0 ? (
          // Show actual match cards
          (matches?.map((match) => (
            <MatchCard
              key={match?.id}
              match={match}
              onPlaceBet={onPlaceBet}
            />
          )))
        ) : (
          // Show empty state
          (<EmptyState />)
        )}
      </div>
      {/* Load More Button */}
      {!isLoading && matches?.length > 0 && matches?.length >= 9 && (
        <div className="flex justify-center mt-8">
                  <Button
          variant="outline"
          onClick={onRefresh}
          iconName="Plus"
          iconPosition="left"
          className="cursor-pointer"
        >
          Load More Matches
        </Button>
        </div>
      )}
    </div>
  );
};

export default MatchGrid;
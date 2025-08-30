import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';

const MatchSearchSection = ({ onSearchMatch, className = '' }) => {
  const navigate = useNavigate();
  const [matchId, setMatchId] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSearch = async () => {
    if (!matchId?.trim()) {
      return;
    }

    setIsLoading(true);
    
    try {
      if (onSearchMatch) {
        await onSearchMatch(matchId);
      } else {
        // Navigate to match search modal with the ID
        navigate('/match-search-modal', { state: { matchId } });
      }
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e?.key === 'Enter') {
      handleSearch();
    }
  };

  const openSearchModal = () => {
    navigate('/match-search-modal');
  };

  return (
    <div className={`bg-card rounded-lg border border-border p-6 theme-transition ${className}`}>
      <div className="flex items-center space-x-3 mb-4">
        <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
          <Icon name="Search" size={20} className="text-primary" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-card-foreground">
            Find Match
          </h2>
          <p className="text-sm text-muted-foreground">
            Search for specific matches by ID or browse available matches
          </p>
        </div>
      </div>
      <div className="space-y-4">
        {/* Quick Search */}
        <div className="flex space-x-3  transition-all duration-200 ease-in-out hover:border-primary/50 focus:border-primary">
          <div className="flex-1">
            <Input
              type="text"
              placeholder="Enter Match ID (e.g., EPL2024001)"
              value={matchId}
              onChange={(e) => setMatchId(e?.target?.value)}
              onKeyPress={handleKeyPress}
              disabled={isLoading}
            />
          </div>
          <Button
            variant="success"
            onClick={handleSearch}
            disabled={!matchId?.trim() || isLoading}
            loading={isLoading}
            iconName="ArrowRight"
            iconPosition="right"
            className='p-5'
          >
            Go to Match
          </Button>
        </div>

        {/* Advanced Search Button */}
        <div className="flex items-center justify-center pt-2">
          {/* <Button
            variant="default"
            onClick={openSearchModal}
            iconName="Filter"
            iconPosition="left"
            className="text-sm"
          >
            Advanced Search & Filters
          </Button> */}
        </div>
      </div>
      {/* Quick Access Suggestions */}
      
    </div>
  );
};

export default MatchSearchSection;
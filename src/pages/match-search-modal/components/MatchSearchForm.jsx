import { useState } from 'react';
import Button from '../../../components/ui/Button';

const MatchSearchForm = ({ 
  onSearch, 
  onCancel, 
  isLoading = false, 
  error = null 
}) => {
  const [matchId, setMatchId] = useState('');
  const [validationError, setValidationError] = useState('');

  const validateMatchId = (id) => {
    if (!id?.trim()) {
      return 'Match ID is required';
    }
    
    // Basic format validation for MATCH-YYYY-XXX pattern
    const matchIdPattern = /^MATCH-\d{4}-\d{3}$/;
    if (!matchIdPattern?.test(id?.trim())) {
      return 'Invalid format. Use MATCH-YYYY-XXX (e.g., MATCH-2024-001)';
    }
    
    return '';
  };

  const handleInputChange = (e) => {
    const value = e?.target?.value?.toUpperCase();
    setMatchId(value);
    
    // Clear validation error when user starts typing
    if (validationError) {
      setValidationError('');
    }
  };

  const handleSubmit = (e) => {
    e?.preventDefault();
    
    const validation = validateMatchId(matchId);
    if (validation) {
      setValidationError(validation);
      return;
    }
    
    onSearch(matchId?.trim());
  };

  const handleKeyPress = (e) => {
    if (e?.key === 'Enter') {
      handleSubmit(e);
    }
  };

  const exampleMatchIds = [
    'MATCH-2024-001',
    'MATCH-2024-015', 
    'MATCH-2024-032',
    'EPL2024001',
    'LAL2024002'
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-card-foreground mb-2">
          Search for a Match
        </h2>
        <p className="text-muted-foreground">
          Enter a match ID to find and bet on a specific football match
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="matchId" className="block text-sm font-medium text-card-foreground mb-2">
            Match ID
          </label>
          <input
            id="matchId"
            type="text"
            value={matchId}
            onChange={(e) => setMatchId(e.target.value)}
            placeholder="e.g., MATCH-2024-001"
            className="w-full px-3 py-2 border border-border rounded-md bg-background text-card-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            disabled={isLoading}
          />
        </div>

        {/* Example Match IDs */}
        <div className="bg-muted/20 rounded-lg p-4">
          <h4 className="text-sm font-medium text-card-foreground mb-2">
            Example Match IDs to try:
          </h4>
          <div className="flex flex-wrap gap-2">
            {exampleMatchIds.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => setMatchId(id)}
                className="px-3 py-1 text-xs bg-primary/10 text-primary rounded-full hover:bg-primary/20 transition-colors cursor-pointer"
              >
                {id}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-md">
            {error}
          </div>
        )}

        <div className="flex space-x-3">
          <Button
            type="submit"
            variant="default"
            fullWidth
            disabled={!matchId.trim() || isLoading}
            iconName="Search"
            iconPosition="left"
          >
            {isLoading ? 'Searching...' : 'Search Match'}
          </Button>
          
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isLoading}
          >
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
};

export default MatchSearchForm;
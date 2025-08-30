import React, { useState } from 'react';
import Input from '../../../components/ui/Input';
import Button from '../../../components/ui/Button';
import Icon from '../../../components/AppIcon';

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

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Header */}
      <div className="text-center mb-6">
        <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
          <Icon name="Search" size={24} className="text-primary" />
        </div>
        <h2 className="text-2xl font-semibold text-card-foreground mb-2">
          Find Match
        </h2>
        <p className="text-sm text-muted-foreground">
          Enter the match ID to discover betting opportunities
        </p>
      </div>
      {/* Match ID Input */}
      <div className="space-y-4">
        <Input
          label="Match ID"
          type="text"
          placeholder="MATCH-2024-001"
          value={matchId}
          onChange={handleInputChange}
          onKeyPress={handleKeyPress}
          error={validationError || error}
          required
          disabled={isLoading}
          className="text-center font-mono"
        />

        {/* Helper Text */}
        <div className="text-xs text-muted-foreground text-center">
          Format: MATCH-YYYY-XXX (Year and 3-digit number)
        </div>
      </div>
      {/* Action Buttons */}
      <div className="space-y-3">
        <Button
          type="submit"
          variant="default"
          fullWidth
          loading={isLoading}
          disabled={!matchId?.trim() || isLoading}
          iconName="Search"
          iconPosition="left"
        >
          {isLoading ? 'Searching...' : 'Find Match'}
        </Button>

        <Button
          type="button"
          variant="destructive"
          fullWidth
          onClick={onCancel}
          disabled={isLoading}
        >
          Cancel
        </Button>
      </div>
      {/* Quick Examples */}
      <div className="border-t border-border pt-4">
        <p className="text-xs text-muted-foreground text-center mb-2">
          Quick examples:
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          {['MATCH-2024-001', 'MATCH-2024-015', 'MATCH-2024-032']?.map((example) => (
            <button
              key={example}
              type="button"
              onClick={() => setMatchId(example)}
              disabled={isLoading}
              className="px-2 py-1 text-xs bg-muted/50 hover:bg-muted text-muted-foreground hover:text-card-foreground rounded transition-smooth font-mono"
            >
              {example}
            </button>
          ))}
        </div>
      </div>
    </form>
  );
};

export default MatchSearchForm;
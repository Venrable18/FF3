import { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';

const InsureMatchForm = ({ onInsureMatch, isLoading = false }) => {
  const [matchId, setMatchId] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e?.preventDefault();
    setError('');
    
    if (!matchId?.trim()) {
      setError('Please enter a valid match ID');
      return;
    }
    
    if (matchId?.length < 3) {
      setError('Match ID must be at least 3 characters');
      return;
    }
    
    if (onInsureMatch) {
      onInsureMatch(matchId?.trim());
      setMatchId('');
    }
  };

  const handleInputChange = (e) => {
    setMatchId(e?.target?.value);
    if (error) setError('');
  };

  return (
    <div className="p-4 bg-card border border-border rounded-lg theme-transition">
      <div className="flex items-center space-x-2 mb-4">
        <Icon name="Shield" size={18} className="text-primary" />
        <h3 className="text-sm font-semibold text-card-foreground">
          Insure Match
        </h3>
      </div>
      <form onSubmit={handleSubmit} className="space-y-3">
        <Input
          label="Match ID"
          type="text"
          placeholder="Enter match ID (e.g., MAN001)"
          value={matchId}
          onChange={handleInputChange}
          error={error}
          description="Add insurance to protect your existing bet"
          className="text-sm"
        />
        
        <Button
          type="submit"
          variant="outline"
          fullWidth
          loading={isLoading}
          disabled={!matchId?.trim() || isLoading}
          iconName="Plus"
          iconPosition="left"
        >
          Add Insurance
        </Button>
      </form>
      <div className="mt-3 p-2 bg-muted/10 rounded-md theme-transition">
        <div className="flex items-start space-x-2">
          <Icon name="Info" size={14} className="text-primary mt-0.5" />
          <div className="text-xs text-muted-foreground">
            Insurance costs 0.1 FLARE and protects up to 50% of your stake amount.
          </div>
        </div>
      </div>
    </div>
  );
};

export default InsureMatchForm;
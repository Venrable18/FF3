import React from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const SuccessMessage = ({ 
  title = 'Match Found!', 
  message, 
  matchData,
  onProceed,
  onSearchAgain,
  className = '' 
}) => {
  return (
    <div className={`text-center space-y-4 ${className}`}>
      <div className="w-16 h-16 bg-success/10 rounded-full flex items-center justify-center mx-auto">
        <Icon name="CheckCircle" size={24} className="text-success" />
      </div>
      <div className="space-y-2">
        <h3 className="text-lg font-semibold text-card-foreground">
          {title}
        </h3>
        {message && (
          <p className="text-sm text-muted-foreground">
            {message}
          </p>
        )}
      </div>
      {/* Match Preview */}
      {matchData && (
        <div className="bg-muted/20 rounded-lg p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-card-foreground">
              {matchData?.homeTeam}
            </span>
            <span className="text-xs text-muted-foreground">vs</span>
            <span className="text-sm font-medium text-card-foreground">
              {matchData?.awayTeam}
            </span>
          </div>
          <div className="text-xs text-muted-foreground">
            {matchData?.date} • {matchData?.time}
          </div>
          <div className="text-xs text-primary font-medium">
            {matchData?.league}
          </div>
        </div>
      )}
      <div className="space-y-2">
        <Button
          variant="default"
          fullWidth
          onClick={onProceed}
          iconName="ArrowRight"
          iconPosition="right"
        >
          Go to Match
        </Button>
        
        <Button
          variant="ghost"
          fullWidth
          onClick={onSearchAgain}
          iconName="Search"
          iconPosition="left"
        >
          Search Another Match
        </Button>
      </div>
    </div>
  );
};

export default SuccessMessage;
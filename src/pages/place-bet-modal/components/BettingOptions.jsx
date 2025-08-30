import React from 'react';

import Icon from '../../../components/AppIcon';

const BettingOptions = ({ match, selectedBet, onSelectBet, odds }) => {
  const bettingOptions = [
    {
      id: 'home',
      label: 'Home Win',
      team: match?.homeTeam?.name,
      odds: odds?.home,
      color: 'bg-success hover:bg-success/90',
      icon: 'Home'
    },
    {
      id: 'away',
      label: 'Away Win',
      team: match?.awayTeam?.name,
      odds: odds?.away,
      color: 'bg-destructive hover:bg-destructive/90',
      icon: 'Plane'
    },
    {
      id: 'draw',
      label: 'Draw',
      team: 'Draw',
      odds: odds?.draw,
      color: 'bg-secondary hover:bg-secondary/90',
      icon: 'Equal'
    }
  ];

  return (
    <div className="p-6 space-y-4">
      <div className="text-center mb-6">
        <h3 className="text-lg font-semibold text-card-foreground mb-2">
          Choose Your Bet
        </h3>
        <p className="text-sm text-muted-foreground">
          Select the outcome you want to bet on
        </p>
      </div>
      <div className="grid grid-cols-1 gap-3">
        {bettingOptions?.map((option) => (
          <button
            key={option?.id}
            onClick={() => onSelectBet(option)}
            className={`
              relative p-4 rounded-lg border-2 cursor-pointer transition-all duration-200
              ${selectedBet?.id === option?.id 
                ? 'border-primary bg-primary/10 shadow-lg' 
                : 'border-border hover:border-muted-foreground bg-background hover:bg-muted/20'
              }
            `}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className={`
                  w-10 h-10 rounded-full flex items-center justify-center
                  ${selectedBet?.id === option?.id ? option?.color : 'bg-muted'}
                `}>
                  <Icon 
                    name={option?.icon} 
                    size={18} 
                    className="text-white" 
                  />
                </div>
                <div className="text-left">
                  <div className="font-semibold text-card-foreground">
                    {option?.label}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {option?.team}
                  </div>
                </div>
              </div>
              
              <div className="text-right">
                <div className="text-lg font-bold text-card-foreground">
                  {option?.odds}x
                </div>
                <div className="text-xs text-muted-foreground">
                  odds
                </div>
              </div>
            </div>
            
            {selectedBet?.id === option?.id && (
              <div className="absolute top-2 right-2">
                <div className="w-5 h-5 bg-primary rounded-full flex items-center justify-center">
                  <Icon name="Check" size={12} className="text-white" />
                </div>
              </div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
};

export default BettingOptions;
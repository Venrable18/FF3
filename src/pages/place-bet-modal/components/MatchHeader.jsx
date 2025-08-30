import React from 'react';
import Image from '../../../components/AppImage';
import Icon from '../../../components/AppIcon';

const MatchHeader = ({ match, onClose }) => {
  const formatMatchDate = (dateString) => {
    const date = new Date(dateString);
    return date?.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="flex items-center justify-between p-6 border-b border-border bg-card">
      <div className="flex items-center space-x-4 flex-1">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 rounded-full overflow-hidden bg-muted flex items-center justify-center">
            <Image 
              src={match?.homeTeam?.logo} 
              alt={`${match?.homeTeam?.name} logo`}
              className="w-10 h-10 object-cover"
            />
          </div>
          <div className="text-center">
            <h3 className="font-semibold text-card-foreground text-sm">
              {match?.homeTeam?.name}
            </h3>
          </div>
        </div>
        
        <div className="flex flex-col items-center px-4">
          <span className="text-lg font-bold text-card-foreground">VS</span>
          <span className="text-xs text-muted-foreground mt-1">
            {formatMatchDate(match?.date)}
          </span>
        </div>
        
        <div className="flex items-center space-x-3">
          <div className="text-center">
            <h3 className="font-semibold text-card-foreground text-sm">
              {match?.awayTeam?.name}
            </h3>
          </div>
          <div className="w-12 h-12 rounded-full overflow-hidden bg-muted flex items-center justify-center">
            <Image 
              src={match?.awayTeam?.logo} 
              alt={`${match?.awayTeam?.name} logo`}
              className="w-10 h-10 object-cover"
            />
          </div>
        </div>
      </div>
      <button
        onClick={onClose}
        className="ml-4 p-2 rounded-full hover:bg-muted transition-smooth cursor-pointer"
        title="Close modal"
      >
        <Icon name="X" size={20} className="text-muted-foreground" />
      </button>
    </div>
  );
};

export default MatchHeader;
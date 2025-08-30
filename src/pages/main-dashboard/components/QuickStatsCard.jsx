import Icon from '../../../components/AppIcon';

const QuickStatsCard = ({ 
  totalMatches = 0,
  liveMatches = 0,
  upcomingMatches = 0,
  popularLeagues = [],
  className = ''
}) => {
  
  const stats = [
    {
      label: 'Total Matches',
      value: totalMatches,
      icon: 'Calendar',
      color: 'text-primary',
      bgColor: 'bg-primary/10'
    },
    {
      label: 'Live Now',
      value: liveMatches,
      icon: 'Radio',
      color: 'text-error',
      bgColor: 'bg-error/10'
    },
    {
      label: 'Upcoming',
      value: upcomingMatches,
      icon: 'Clock',
      color: 'text-warning',
      bgColor: 'bg-warning/10'
    }
  ];

  return (
    <div className={`bg-card rounded-lg border border-border p-6 theme-transition ${className}`}>
      <div className="flex items-center space-x-3 mb-6">
        <div className="w-10 h-10 bg-accent/10 rounded-lg flex items-center justify-center">
          <Icon name="BarChart3" size={20} className="text-accent" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-card-foreground">
            Match Statistics
          </h3>
          <p className="text-sm text-muted-foreground">
            Current betting opportunities
          </p>
        </div>
      </div>
      {/* Stats Grid */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {stats?.map((stat, index) => (
          <div key={index} className="text-center">
            <div className={`w-12 h-12 ${stat?.bgColor} rounded-lg flex items-center justify-center mx-auto mb-2`}>
              <Icon name={stat?.icon} size={20} className={stat?.color} />
            </div>
            <div className="text-xl font-bold text-card-foreground">
              {stat?.value}
            </div>
            <div className="text-xs text-muted-foreground">
              {stat?.label}
            </div>
          </div>
        ))}
      </div>
      {/* Popular Leagues */}
      {popularLeagues?.length > 0 && (
        <div className="pt-4 border-t border-border">
          <h4 className="text-sm font-medium text-card-foreground mb-3">
            Popular Leagues
          </h4>
          <div className="space-y-2">
            {popularLeagues?.slice(0, 3)?.map((league, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-6 h-6 bg-muted rounded-sm flex items-center justify-center">
                    <Icon name="Trophy" size={12} className="text-muted-foreground" />
                  </div>
                  <span className="text-sm text-card-foreground">
                    {league?.name}
                  </span>
                </div>
                <span className="text-xs text-muted-foreground">
                  {league?.matchCount} matches
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default QuickStatsCard;
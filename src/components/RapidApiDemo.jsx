import { useState } from 'react';
import { useRapidApi } from '../hooks/useRapidApi';
import Button from './ui/Button';

const RapidApiDemo = () => {
  const [showDemo, setShowDemo] = useState(false);
  const {
    matches,
    isLoading,
    error,
    selectedDate,
    isApiConfigured,
    fetchMatchesByDate,
    fetchLiveMatches,
    fetchUpcomingMatches,
    getAvailableDates
  } = useRapidApi();

  if (!showDemo) {
    return (
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-blue-800 mb-2">
          🚀 RapidAPI Integration Demo
        </h3>
        <p className="text-blue-700 mb-4">
          See how the RapidAPI integration works with real football data
        </p>
        <Button
          onClick={() => setShowDemo(true)}
          variant="outline"
          className="border-blue-300 text-blue-700 hover:bg-blue-100"
        >
          Show Demo
        </Button>
      </div>
    );
  }

  return (
    <div className="bg-card border border-border rounded-lg p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-semibold text-card-foreground">
          🚀 RapidAPI Integration Demo
        </h3>
        <Button
          onClick={() => setShowDemo(false)}
          variant="outline"
          size="sm"
        >
          Hide Demo
        </Button>
      </div>

      {!isApiConfigured ? (
        <div className="text-center py-8">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl">🔑</span>
          </div>
          <h4 className="text-lg font-medium text-card-foreground mb-2">
            API Key Required
          </h4>
          <p className="text-muted-foreground mb-4">
            Configure your RapidAPI key to see real football data
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* API Status */}
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 bg-green-500 rounded-full"></span>
              <span className="text-green-800 font-medium">RapidAPI Connected</span>
            </div>
            <p className="text-green-700 text-sm mt-1">
              Fetching real-time football data from RapidAPI
            </p>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button
              onClick={() => fetchLiveMatches()}
              disabled={isLoading}
              variant="outline"
              className="bg-red-50 border-red-200 text-red-700 hover:bg-red-100"
            >
              🔴 Live Matches
            </Button>
            <Button
              onClick={() => fetchUpcomingMatches()}
              disabled={isLoading}
              variant="outline"
              className="bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100"
            >
              📅 Upcoming
            </Button>
            <Button
              onClick={() => fetchMatchesByDate(selectedDate)}
              disabled={isLoading}
              variant="outline"
              className="bg-green-50 border-green-200 text-green-700 hover:bg-green-100"
            >
              🔄 Refresh
            </Button>
          </div>

          {/* Date Selection */}
          <div>
            <h4 className="font-medium text-card-foreground mb-3">Select Date:</h4>
            <div className="flex flex-wrap gap-2">
              {getAvailableDates().map((dateOption) => (
                <button
                  key={dateOption.value}
                  onClick={() => fetchMatchesByDate(dateOption.value)}
                  disabled={isLoading}
                  className={`px-3 py-2 rounded-md text-sm transition-colors ${
                    selectedDate === dateOption.value
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted hover:bg-muted/80 text-muted-foreground'
                  }`}
                >
                  {dateOption.label}
                </button>
              ))}
            </div>
          </div>

          {/* Current Data */}
          <div>
            <h4 className="font-medium text-card-foreground mb-3">
              Current Data ({selectedDate}):
            </h4>
            {isLoading ? (
              <div className="text-center py-8">
                <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                <p className="text-muted-foreground">Loading matches...</p>
              </div>
            ) : error ? (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
                {error}
              </div>
            ) : matches.length > 0 ? (
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  Found {matches.length} match{matches.length !== 1 ? 'es' : ''}
                </p>
                {matches.slice(0, 3).map((match) => (
                  <div key={match.id} className="bg-muted/20 rounded-lg p-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-card-foreground">
                          {match.homeTeam.name} vs {match.awayTeam.name}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {match.league} • {match.time}
                        </p>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        match.status === 'live' ? 'bg-red-100 text-red-700' :
                        match.status === 'upcoming' ? 'bg-blue-100 text-blue-700' :
                        match.status === 'finished' ? 'bg-green-100 text-green-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {match.status}
                      </span>
                    </div>
                  </div>
                ))}
                {matches.length > 3 && (
                  <p className="text-sm text-muted-foreground text-center">
                    ... and {matches.length - 3} more matches
                  </p>
                )}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                No matches found for this date
              </div>
            )}
          </div>

          {/* API Info */}
          <div className="bg-muted/20 rounded-lg p-4">
            <h4 className="font-medium text-card-foreground mb-2">API Information:</h4>
            <div className="text-sm text-muted-foreground space-y-1">
              <p>• Data source: RapidAPI Live Football Data</p>
              <p>• Auto-refresh: Live matches update every 30 seconds</p>
              <p>• Date format: YYYY-MM-DD</p>
              <p>• Supported: Live scores, match details, team info</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RapidApiDemo;

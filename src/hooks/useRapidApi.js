import { useCallback, useEffect, useState } from 'react';
import rapidApiService from '../services/rapidApiService';

export const useRapidApi = () => {
  const [matches, setMatches] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedDate, setSelectedDate] = useState(rapidApiService.getTodayDate());

  // Check if API is configured
  const isApiConfigured = rapidApiService.isConfigured();

  // Fetch matches by date
  const fetchMatchesByDate = useCallback(async (date = selectedDate) => {
    if (!isApiConfigured) {
      setError('RapidAPI key not configured. Please add your API key to use real data.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const matchesData = await rapidApiService.getMatchesByDate(date);
      setMatches(matchesData);
      setSelectedDate(date);
    } catch (err) {
      setError(err.message || 'Failed to fetch matches');
      console.error('Error fetching matches:', err);
    } finally {
      setIsLoading(false);
    }
  }, [selectedDate, isApiConfigured]);

  // Fetch live matches
  const fetchLiveMatches = useCallback(async () => {
    if (!isApiConfigured) {
      setError('RapidAPI key not configured. Please add your API key to use real data.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const liveMatches = await rapidApiService.getLiveMatches();
      setMatches(liveMatches);
    } catch (err) {
      setError(err.message || 'Failed to fetch live matches');
      console.error('Error fetching live matches:', err);
    } finally {
      setIsLoading(false);
    }
  }, [isApiConfigured]);

  // Fetch upcoming matches
  const fetchUpcomingMatches = useCallback(async () => {
    if (!isApiConfigured) {
      setError('RapidAPI key not configured. Please add your API key to use real data.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const upcomingMatches = await rapidApiService.getUpcomingMatches();
      setMatches(upcomingMatches);
    } catch (err) {
      setError(err.message || 'Failed to fetch upcoming matches');
      console.error('Error fetching upcoming matches:', err);
    } finally {
      setIsLoading(false);
    }
  }, [isApiConfigured]);

  // Search matches by team
  const searchMatchesByTeam = useCallback(async (teamName) => {
    if (!isApiConfigured) {
      setError('RapidAPI key not configured. Please add your API key to use real data.');
      return;
    }

    if (!teamName?.trim()) {
      setError('Team name is required');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const teamMatches = await rapidApiService.searchMatchesByTeam(teamName);
      setMatches(teamMatches);
    } catch (err) {
      setError(err.message || 'Failed to search matches by team');
      console.error('Error searching matches by team:', err);
    } finally {
      setIsLoading(false);
    }
  }, [isApiConfigured]);

  // Get matches for a specific team
  const getMatchesByTeam = useCallback(async (teamId) => {
    if (!isApiConfigured) {
      setError('RapidAPI key not configured. Please add your API key to use real data.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const teamMatches = await rapidApiService.getMatchesByTeam(teamId);
      setMatches(teamMatches);
    } catch (err) {
      setError(err.message || 'Failed to fetch team matches');
      console.error('Error fetching team matches:', err);
    } finally {
      setIsLoading(false);
    }
  }, [isApiConfigured]);

  // Get league standings
  const getLeagueStandings = useCallback(async (leagueId, season) => {
    if (!isApiConfigured) {
      setError('RapidAPI key not configured. Please add your API key to use real data.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const standings = await rapidApiService.getLeagueStandings(leagueId, season);
      return standings;
    } catch (err) {
      setError(err.message || 'Failed to fetch league standings');
      console.error('Error fetching league standings:', err);
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [isApiConfigured]);

  // Set API key
  const setApiKey = useCallback((apiKey) => {
    rapidApiService.setApiKey(apiKey);
    
    // Save to localStorage
    if (apiKey) {
      localStorage.setItem('rapidApiKey', apiKey);
    } else {
      localStorage.removeItem('rapidApiKey');
    }
    
    // Refresh data if we have a current date selected
    if (selectedDate) {
      fetchMatchesByDate(selectedDate);
    }
  }, [selectedDate, fetchMatchesByDate]);

  // Get available dates (today, tomorrow, next few days)
  const getAvailableDates = useCallback(() => {
    const dates = [];
    for (let i = -2; i <= 7; i++) {
      const date = rapidApiService.getDateByOffset(i);
      const dateObj = new Date(date);
      const isToday = i === 0;
      const isTomorrow = i === 1;
      
      dates.push({
        value: date,
        label: isToday ? 'Today' : isTomorrow ? 'Tomorrow' : dateObj.toLocaleDateString('en-US', {
          weekday: 'short',
          month: 'short',
          day: 'numeric'
        }),
        offset: i
      });
    }
    return dates;
  }, []);

  // Auto-refresh live matches every 30 seconds
  useEffect(() => {
    let interval;
    
    if (matches.some(match => match.status === 'live')) {
      interval = setInterval(() => {
        fetchLiveMatches();
      }, 30000); // 30 seconds
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [matches, fetchLiveMatches]);

  // Initial load
  useEffect(() => {
    if (isApiConfigured) {
      fetchMatchesByDate();
    }
  }, [isApiConfigured, fetchMatchesByDate]);

  return {
    // State
    matches,
    isLoading,
    error,
    selectedDate,
    isApiConfigured,
    
    // Actions
    fetchMatchesByDate,
    fetchLiveMatches,
    fetchUpcomingMatches,
    searchMatchesByTeam,
    getMatchesByTeam,
    getLeagueStandings,
    setApiKey,
    
    // Utilities
    getAvailableDates,
    
    // Clear error
    clearError: () => setError(null)
  };
};

// RapidAPI Football Data Service
// Replace 'YOUR_RAPIDAPI_KEY' with your actual API key from https://rapidapi.com/Creativesdev/api/free-api-live-football-data

const RAPIDAPI_KEY = 'YOUR_RAPIDAPI_KEY'; // Replace this with your actual API key
const RAPIDAPI_HOST = 'api-football-v1.p.rapidapi.com';
const BASE_URL = 'https://api-football-v1.p.rapidapi.com/v3';

class RapidApiService {
  constructor() {
    // Try to load API key from localStorage first
    const savedApiKey = localStorage.getItem('rapidApiKey');
    this.apiKey = savedApiKey || RAPIDAPI_KEY;
    this.host = RAPIDAPI_HOST;
  }

  // Get headers for API requests
  getHeaders() {
    return {
      'X-RapidAPI-Key': this.apiKey,
      'X-RapidAPI-Host': this.host,
      'Content-Type': 'application/json'
    };
  }

  // Fetch matches by date (YYYY-MM-DD format)
  async getMatchesByDate(date) {
    try {
      const response = await fetch(`${BASE_URL}/fixtures?date=${date}`, {
        method: 'GET',
        headers: this.getHeaders()
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return this.transformFixturesToMatches(data.response || []);
    } catch (error) {
      console.error('Error fetching matches by date:', error);
      throw error;
    }
  }

  // Fetch live matches
  async getLiveMatches() {
    try {
      const response = await fetch(`${BASE_URL}/fixtures?live=all`, {
        method: 'GET',
        headers: this.getHeaders()
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return this.transformFixturesToMatches(data.response || []);
    } catch (error) {
      console.error('Error fetching live matches:', error);
      throw error;
    }
  }

  // Fetch upcoming matches
  async getUpcomingMatches() {
    try {
      const response = await fetch(`${BASE_URL}/fixtures?next=10`, {
        method: 'GET',
        headers: this.getHeaders()
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return this.transformFixturesToMatches(data.response || []);
    } catch (error) {
      console.error('Error fetching upcoming matches:', error);
      throw error;
    }
  }

  // Search matches by team name
  async searchMatchesByTeam(teamName) {
    try {
      const response = await fetch(`${BASE_URL}/teams?search=${encodeURIComponent(teamName)}`, {
        method: 'GET',
        headers: this.getHeaders()
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.response && data.response.length > 0) {
        const teamId = data.response[0].team.id;
        return this.getMatchesByTeam(teamId);
      }
      
      return [];
    } catch (error) {
      console.error('Error searching matches by team:', error);
      throw error;
    }
  }

  // Get matches for a specific team
  async getMatchesByTeam(teamId) {
    try {
      const response = await fetch(`${BASE_URL}/fixtures?team=${teamId}&last=10&next=10`, {
        method: 'GET',
        headers: this.getHeaders()
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return this.transformFixturesToMatches(data.response || []);
    } catch (error) {
      console.error('Error fetching matches by team:', error);
      throw error;
    }
  }

  // Get league standings
  async getLeagueStandings(leagueId, season) {
    try {
      const response = await fetch(`${BASE_URL}/standings?league=${leagueId}&season=${season}`, {
        method: 'GET',
        headers: this.getHeaders()
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data.response || [];
    } catch (error) {
      console.error('Error fetching league standings:', error);
      throw error;
    }
  }

  // Transform RapidAPI fixture data to match your app's format
  transformFixturesToMatches(fixtures) {
    return fixtures.map(fixture => ({
      id: fixture.fixture.id.toString(),
      homeTeam: {
        name: fixture.teams.home.name,
        logo: fixture.teams.home.logo,
        id: fixture.teams.home.id
      },
      awayTeam: {
        name: fixture.teams.away.name,
        logo: fixture.teams.away.logo,
        id: fixture.teams.away.id
      },
      date: fixture.fixture.date,
      time: new Date(fixture.fixture.date).toLocaleTimeString('en-GB', {
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'GMT'
      }),
      league: fixture.league.name,
      leagueId: fixture.league.id,
      season: fixture.league.season,
      stadium: fixture.fixture.venue?.name || 'TBD',
      status: this.getMatchStatus(fixture.fixture.status.short),
      odds: this.generateMockOdds(), // RapidAPI doesn't provide odds, so we generate mock ones
      isFinished: fixture.fixture.status.short === 'FT' || fixture.fixture.status.short === 'AET',
      score: fixture.goals,
      venue: fixture.fixture.venue,
      referee: fixture.fixture.referee,
      // Additional data from RapidAPI
      rapidApiData: {
        fixtureId: fixture.fixture.id,
        timestamp: fixture.fixture.timestamp,
        timezone: fixture.fixture.timezone,
        status: fixture.fixture.status
      }
    }));
  }

  // Get match status in a user-friendly format
  getMatchStatus(apiStatus) {
    const statusMap = {
      'NS': 'upcoming',      // Not Started
      '1H': 'live',          // First Half
      'HT': 'live',          // Half Time
      '2H': 'live',          // Second Half
      'FT': 'finished',      // Full Time
      'AET': 'finished',     // After Extra Time
      'PEN': 'finished',     // Penalties
      'BT': 'live',          // Break Time
      'SUSP': 'postponed',   // Suspended
      'INT': 'interrupted',  // Interrupted
      'PST': 'postponed',    // Postponed
      'CANC': 'cancelled',   // Cancelled
      'ABD': 'abandoned',    // Abandoned
      'AWD': 'finished',     // Technical Loss
      'WO': 'finished'       // Walkover
    };
    
    return statusMap[apiStatus] || 'unknown';
  }

  // Generate mock odds since RapidAPI doesn't provide them
  generateMockOdds() {
    const homeOdds = (Math.random() * 2 + 1.5).toFixed(2);
    const awayOdds = (Math.random() * 2 + 1.5).toFixed(2);
    const drawOdds = (Math.random() * 1.5 + 2.5).toFixed(2);
    
    return {
      home: parseFloat(homeOdds),
      draw: parseFloat(drawOdds),
      away: parseFloat(awayOdds)
    };
  }

  // Get today's date in YYYY-MM-DD format
  getTodayDate() {
    const today = new Date();
    return today.toISOString().split('T')[0];
  }

  // Get tomorrow's date in YYYY-MM-DD format
  getTomorrowDate() {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  }

  // Get date in YYYY-MM-DD format for a specific offset
  getDateByOffset(offset) {
    const date = new Date();
    date.setDate(date.getDate() + offset);
    return date.toISOString().split('T')[0];
  }

  // Check if API key is configured
  isConfigured() {
    return this.apiKey && this.apiKey !== 'YOUR_RAPIDAPI_KEY';
  }

  // Set API key (useful for user configuration)
  setApiKey(apiKey) {
    this.apiKey = apiKey;
  }
}

// Create and export a singleton instance
const rapidApiService = new RapidApiService();

export default rapidApiService;

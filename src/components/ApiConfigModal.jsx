import { useState } from 'react';
import Button from './ui/Button';

const ApiConfigModal = ({ isOpen, onClose, onApiKeySet, currentApiKey = '' }) => {
  const [apiKey, setApiKey] = useState(currentApiKey);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!apiKey.trim()) {
      setError('API key is required');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      // Test the API key by making a simple request
      const testResponse = await fetch('https://api-football-v1.p.rapidapi.com/v3/fixtures?date=2024-12-01', {
        headers: {
          'X-RapidAPI-Key': apiKey.trim(),
          'X-RapidAPI-Host': 'api-football-v1.p.rapidapi.com'
        }
      });

      if (!testResponse.ok) {
        throw new Error('Invalid API key or API error');
      }

      // API key is valid
      onApiKeySet(apiKey.trim());
      onClose();
    } catch (err) {
      setError('Invalid API key. Please check your key and try again.');
      console.error('API key validation error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setError('');
    setApiKey(currentApiKey);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-background rounded-lg shadow-xl max-w-md w-full p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-card-foreground">
            Configure RapidAPI
          </h2>
          <button
            onClick={handleClose}
            className="text-muted-foreground hover:text-card-foreground transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="mb-4">
          <p className="text-sm text-muted-foreground mb-4">
            To use real football data, you need a RapidAPI key from the{' '}
            <a
              href="https://rapidapi.com/Creativesdev/api/free-api-live-football-data"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              Live Football Data API
            </a>
          </p>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
            <h4 className="font-medium text-blue-800 mb-2">How to get your API key:</h4>
            <ol className="text-sm text-blue-700 space-y-1">
              <li>1. Visit RapidAPI Live Football Data</li>
              <li>2. Sign up for a free account</li>
              <li>3. Subscribe to the API (free tier available)</li>
              <li>4. Copy your API key from the dashboard</li>
            </ol>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="apiKey" className="block text-sm font-medium text-card-foreground mb-2">
              RapidAPI Key
            </label>
            <input
              id="apiKey"
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Enter your RapidAPI key"
              className="w-full px-3 py-2 border border-border rounded-md bg-background text-card-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              disabled={isLoading}
            />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-md text-sm">
              {error}
            </div>
          )}

          <div className="flex gap-3">
            <Button
              type="submit"
              disabled={isLoading || !apiKey.trim()}
              className="flex-1"
            >
              {isLoading ? 'Validating...' : 'Save API Key'}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isLoading}
            >
              Cancel
            </Button>
          </div>
        </form>

        {currentApiKey && (
          <div className="mt-4 pt-4 border-t border-border">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Current API Key:</span>
              <span className="text-sm font-mono text-card-foreground">
                {currentApiKey.substring(0, 8)}...{currentApiKey.substring(currentApiKey.length - 4)}
              </span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onApiKeySet('')}
              className="mt-2 w-full"
            >
              Remove API Key
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ApiConfigModal;

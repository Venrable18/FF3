import { useState } from 'react';
import Button from './ui/Button';

const DateFilter = ({ 
  selectedDate, 
  onDateChange, 
  availableDates = [], 
  isLoading = false,
  showLiveButton = true,
  onLiveClick,
  onUpcomingClick
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleDateSelect = (date) => {
    onDateChange(date);
    setIsExpanded(false);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return 'Tomorrow';
    } else {
      return date.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric'
      });
    }
  };

  const getCurrentDateLabel = () => {
    if (!selectedDate) return 'Select Date';
    return formatDate(selectedDate);
  };

  return (
    <div className="flex flex-wrap items-center gap-3 mb-6">
      {/* Date Filter Dropdown */}
      <div className="relative">
        <Button
          variant="outline"
          onClick={() => setIsExpanded(!isExpanded)}
          disabled={isLoading}
          className="min-w-[140px] justify-between"
        >
          <span>{getCurrentDateLabel()}</span>
          <svg
            className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </Button>

        {isExpanded && (
          <div className="absolute top-full left-0 mt-1 w-48 bg-background border border-border rounded-md shadow-lg z-10 max-h-60 overflow-y-auto">
            {availableDates.map((dateOption) => (
              <button
                key={dateOption.value}
                onClick={() => handleDateSelect(dateOption.value)}
                className={`w-full text-left px-3 py-2 hover:bg-muted transition-colors ${
                  selectedDate === dateOption.value ? 'bg-primary text-primary-foreground' : ''
                }`}
              >
                <div className="flex items-center justify-between">
                  <span>{dateOption.label}</span>
                  {dateOption.offset === 0 && (
                    <span className="text-xs bg-primary/20 text-primary px-2 py-1 rounded-full">
                      Today
                    </span>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Quick Action Buttons */}
      {showLiveButton && (
        <Button
          variant="outline"
          onClick={onLiveClick}
          disabled={isLoading}
          className="bg-red-50 border-red-200 text-red-700 hover:bg-red-100"
        >
          🔴 Live Matches
        </Button>
      )}

      <Button
        variant="outline"
        onClick={onUpcomingClick}
        disabled={isLoading}
        className="bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100"
      >
        📅 Upcoming
      </Button>

      {/* Selected Date Display */}
      {selectedDate && (
        <div className="text-sm text-muted-foreground bg-muted/20 px-3 py-1 rounded-full">
          📅 {formatDate(selectedDate)} ({selectedDate})
        </div>
      )}

      {/* Loading Indicator */}
      {isLoading && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
          Loading matches...
        </div>
      )}

      {/* Click outside to close dropdown */}
      {isExpanded && (
        <div
          className="fixed inset-0 z-0"
          onClick={() => setIsExpanded(false)}
        />
      )}
    </div>
  );
};

export default DateFilter;

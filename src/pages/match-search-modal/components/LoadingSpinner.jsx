import React from 'react';
import Icon from '../../../components/AppIcon';

const LoadingSpinner = ({ 
  size = 24, 
  className = '', 
  message = 'Loading...' 
}) => {
  return (
    <div className={`flex flex-col items-center justify-center space-y-3 ${className}`}>
      <Icon 
        name="Loader2" 
        size={size} 
        className="animate-spin text-primary" 
      />
      {message && (
        <p className="text-sm text-muted-foreground">
          {message}
        </p>
      )}
    </div>
  );
};

export default LoadingSpinner;
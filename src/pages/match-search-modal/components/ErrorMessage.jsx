import React from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const ErrorMessage = ({ 
  title = 'Error', 
  message, 
  onRetry, 
  onCancel,
  className = '' 
}) => {
  return (
    <div className={`text-center space-y-4 ${className}`}>
      <div className="w-16 h-16 bg-error/10 rounded-full flex items-center justify-center mx-auto">
        <Icon name="AlertCircle" size={24} className="text-error" />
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

      <div className="space-y-2">
        {onRetry && (
          <Button
            variant="outline"
            fullWidth
            onClick={onRetry}
            iconName="RefreshCw"
            iconPosition="left"
          >
            Try Again
          </Button>
        )}
        
        {onCancel && (
          <Button
            variant="ghost"
            fullWidth
            onClick={onCancel}
          >
            Cancel
          </Button>
        )}
      </div>
    </div>
  );
};

export default ErrorMessage;
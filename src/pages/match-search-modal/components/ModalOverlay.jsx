import { useEffect } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const ModalOverlay = ({ 
  isOpen = false, 
  onClose, 
  children, 
  className = '' 
}) => {
  useEffect(() => {
    const handleEscape = (e) => {
      if (e?.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm theme-transition"
        onClick={onClose}
      />
      
      {/* Modal Content */}
      <div className={`
        relative w-full max-w-md mx-4 bg-card rounded-lg border border-border shadow-2xl
        transform transition-all duration-300 ease-smooth theme-transition
        max-h-[90vh] overflow-y-auto
        sm:mx-auto
        ${className}
      `}>
        {/* Close Button */}
        <div className="absolute top-4 right-4 z-10">
          <Button
            variant="destructive"
            size="icon"
            onClick={onClose}
            className="w-8 h-8 hover:bg-muted"
            title="Close modal"
          >
            <Icon name="X" size={16} />
          </Button>
        </div>

        {/* Content */}
        <div className="p-6">
          {children}
        </div>
      </div>
    </div>
  );
};

export default ModalOverlay;
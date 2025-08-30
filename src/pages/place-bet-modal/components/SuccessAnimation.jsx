import { motion } from 'framer-motion';
import { useEffect } from 'react';
import Icon from '../../../components/AppIcon';

const SuccessAnimation = ({ isVisible, onComplete, betDetails }) => {
  useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(() => {
        onComplete && onComplete();
      }, 3000);
      
      return () => clearTimeout(timer);
    }
  }, [isVisible, onComplete]);

  if (!isVisible) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 bg-background/98 backdrop-blur-md flex items-center justify-center z-50 theme-transition"
    >
      <div className="text-center p-8 bg-card rounded-2xl border border-border shadow-elevation-3 max-w-md mx-4 theme-transition">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ 
            type: "spring", 
            stiffness: 200, 
            damping: 15,
            delay: 0.2 
          }}
          className="w-20 h-20 bg-success rounded-full flex items-center justify-center mx-auto mb-6"
        >
          <Icon name="Check" size={40} className="text-white" />
        </motion.div>
        
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <h3 className="text-2xl font-bold text-card-foreground mb-2">
            Bet Placed Successfully!
          </h3>
          <p className="text-muted-foreground mb-4">
            Your bet has been confirmed on the blockchain
          </p>
          
          {betDetails && (
            <div className="bg-background/80 rounded-lg p-4 max-w-sm mx-auto border border-border theme-transition">
              <div className="text-sm space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Bet:</span>
                  <span className="font-medium text-card-foreground">
                    {betDetails?.label}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Stake:</span>
                  <span className="font-medium text-card-foreground font-mono">
                    {betDetails?.stake} FLARE
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Potential Win:</span>
                  <span className="font-medium text-success font-mono">
                    {betDetails?.potentialPayout} FLARE
                  </span>
                </div>
              </div>
            </div>
          )}
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="mt-6"
        >
          <div className="flex items-center justify-center space-x-2 text-sm text-muted-foreground">
            <Icon name="Clock" size={14} />
            <span>Closing automatically...</span>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default SuccessAnimation;
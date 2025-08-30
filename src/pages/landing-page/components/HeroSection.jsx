import { useNavigate } from 'react-router-dom';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const HeroSection = () => {
  const navigate = useNavigate();

  const handleBrowseMatches = () => {
    navigate('/match-search-modal');
  };

  const handleGetStarted = () => {
    navigate('/main-dashboard');
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center px-5 py-20 cursor-pointer">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-gradient-to-br from-background via-background to-muted/10 opacity-50"></div>
      {/* Hero Content */}
      <div className="relative z-10 max-w-4xl mx-auto text-center">
        {/* Platform Logo */}
        <div className="flex items-center justify-center mb-8">
          <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center mr-4">
            <Icon name="Zap" size={32} color="white" />
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-foreground">
            Flare<span className="text-primary">Football</span>
          </h1>
        </div>

        {/* Value Proposition */}
        <div className="mb-12">
          <h2 className="text-2xl md:text-4xl font-semibold text-foreground mb-6 leading-tight">
            Decentralized Sports Betting with
            <span className="text-accent block md:inline md:ml-2">Match Insurance</span>
          </h2>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Place insured bets on football matches using Flare tokens. Experience the future of sports betting with Web3 security and blockchain transparency.
          </p>
        </div>

        {/* Trust Indicators */}
        <div className="flex items-center justify-center space-x-6 mb-12">
          <div className="flex items-center space-x-2 text-success">
            <Icon name="Shield" size={20} />
            <span className="text-sm font-medium">Web3 Secured</span>
          </div>
          <div className="flex items-center space-x-2 text-accent">
            <Icon name="Lock" size={20} />
            <span className="text-sm font-medium">Blockchain Verified</span>
          </div>
          <div className="flex items-center space-x-2 text-primary">
            <Icon name="Coins" size={20} />
            <span className="text-sm font-medium">Flare Tokens</span>
          </div>
        </div>

        {/* Call-to-Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-6">
          <Button
            variant="default"
            size="lg"
            onClick={handleGetStarted}
            iconName="ArrowRight"
            iconPosition="right"
            className="w-full sm:w-auto px-8 py-4 text-lg font-semibold cursor-pointer"
          >
            Get Started
          </Button>

          <Button
            variant="outline"
            size="lg"
            onClick={handleBrowseMatches}
            iconName="Search"
            iconPosition="left"
            className="w-full sm:w-auto px-8 py-4 text-lg font-semibold cursor-pointer"
          >
            Browse Insured Matches
          </Button>
        </div>

        {/* Additional Info */}
        <div className="mt-12 text-center">
          <p className="text-sm text-muted-foreground mb-4">
            New to Web3 betting? No problem! Click "Get Started" to begin your journey.
          </p>
          <div className="flex items-center justify-center space-x-4 text-xs text-muted-foreground">
            <span>• 1 FLARE per bet</span>
            <span>• Instant payouts</span>
            <span>• Match insurance included</span>
          </div>
        </div>
      </div>
      {/* Floating Elements */}
      <div className="absolute top-20 left-10 w-20 h-20 bg-primary/10 rounded-full blur-xl animate-pulse"></div>
      <div className="absolute bottom-20 right-10 w-32 h-32 bg-accent/10 rounded-full blur-xl animate-pulse delay-1000"></div>
    </section>
  );
};

export default HeroSection;